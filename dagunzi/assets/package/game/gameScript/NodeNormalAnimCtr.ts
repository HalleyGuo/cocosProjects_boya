
import { Node, NodePool, Vec3, _decorator, instantiate, sp, tween } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';
import { userPrefabCtr } from './userPrefabCtr';
const { ccclass, property, menu } = _decorator;

@ccclass('NodeNormalAnimCtr')
@menu('prefab/game/NodeNormalAnimCtr')
export class NodeNormalAnimCtr extends BaseComponent {

    //玩家节点
    @property({ tooltip: "玩家节点", type: Node })
    private allUserNode: Node | null = null;

    /** 飞机预备 */
    private hudongAnimNodePool: NodePool = new NodePool();

    @property({ tooltip: "互动道具", type: Node })
    private hudongAnimNode: Node;

    protected onInitModuleEvent() {
        //播放动画
        this.addModelListener(DGZEvent.VIEW_DESK_ANI_PLAY, this.startPlayAnim);
    }

    onLoad() {
        console.log("动画节点出现了")
        this.node.active = true;
        this.hudongAnimNodePool.put(this.hudongAnimNode)
    };

    start() {
    };
    /** 开始播放动画 */
    startPlayAnim(event, animType, pData, uid) {
        switch (animType) {
            case DGZConstant.AnimNormal.HudongProp:
                this.__showHuDongDaoju(pData);
                break;
            case DGZConstant.AnimNormal.common:   // 炸弹提示
                this._showCommonSpine(pData, uid);
                break;
            default:
                break;
        }
    }

    _showCommonSpine(pData, uid = null) {
        if (uid) {
            for (let i = 0; i < this.allUserNode.children.length; i++) {
                let userNode = this.allUserNode.children[i];
                let NodeUserCtr = userNode.getComponent(userPrefabCtr);
                if (NodeUserCtr.mid == uid) {
                    pData.toPos = userNode.getPosition()
                }
            }
        }

        let resConf = pData.resConf;
		let aniName = pData.aniName;
		let cb = (err, data) => {
			if (!err){
                let parentNode = pData?.parentNode || this.node;
				let node = SpineAniUtils.createSpineNode(parentNode, data, aniName, 0, pData.isLoop)
                if(parentNode && parentNode.isValid){
                    if(node){
                        node.setPosition(pData.toPos || new Vec3(0, 0, 0))
                        let spine = node.getComponent(sp.Skeleton)
                        spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
                            if(pData.eventId){
                                EventManager.dispatch(pData.eventId);
                            }
                            node.destroy()
                        })
                    }
                }
			}
		}
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
    }

    /** 显示互动道具 */
    __showHuDongDaoju(pData) {
        console.log("动画节点出现了:__showHuDongDaoju")
        //uid: 10086089, prop_id: 3, to_uid: 10086845
        if (this.allUserNode.children.length == 0) {
            return;
        }
        pData = Utils.table_verify(pData);
        
        let animConf = DGZConstant.HuDongPropConf.anim[Utils.number_valueOf(pData["prop_id"], -1)];
        if (!animConf) {
            return;
        }
        let fromNode: Node = null;
        let toNode: Node = null;
        let fromPos = null;
        let toPos = null;

        for (let i = 0; i < this.allUserNode.children.length; i++) {
            let userNode = this.allUserNode.children[i];
            let NodeUserCtr = userNode.getComponent(userPrefabCtr);
            if (NodeUserCtr.mid == pData["uid"]) {
                fromNode = userNode;
                fromPos = NodeUserCtr._seatid;
            }
            if (NodeUserCtr.mid == pData["to_uid"]) {
                toNode = userNode;
                toPos = NodeUserCtr.seatId;
            }
        }

        if (fromNode && toNode && fromNode != toNode) {
            let startPos = fromNode.getPosition(); // 起始位置
            let endPos = toNode.getPosition(); // 结束位置

            let direction = DGZConstant.HuDongPropConf["direction"][toPos];
            let aniNameStart = Utils.string_format(animConf["action"], direction);
            let self = this;

            let animNode = self.getHudongNode()
            animNode.active = true
            animNode.setPosition(new Vec3(startPos.x, startPos.y, startPos.z));
            self.node.addChild(animNode);
            let spine = animNode.getComponent(sp.Skeleton)

            let cb2 = (err, skinData) => {
                if (!err && animNode && animNode.isValid){
                    let aniNameEnd = aniNameStart
                    // animNode.setPosition(new Vec3(startPos.x, startPos.y, startPos.z));
                    animNode.active = true
                    spine.skeletonData = skinData;
                    spine.setAnimation(0, aniNameStart, false);
                    let delay = animConf["delay"] || 0;
                    if(animConf["actions"] != null){
                        animConf["actions"].forEach((item) => {
                            spine.addAnimation(0, item["ac"], false, delay); // 延迟delay时间执行改动作
                            delay = delay + item["delay"] || 0;
                            aniNameEnd = item["ac"]
                        })
                    }
                    if (animConf["action_end"]) {
                        aniNameEnd = Utils.string_format(animConf["action_end"], direction);
                        spine.addAnimation(0, aniNameEnd, false, delay); // 延迟delay时间执行最后的动作
                    }
                    // 用来设置动画播放一次循环结束后的事件监听
                    spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
                        console.log("动画---播放完成------2", trackEntry.animation?.name)
                        if(trackEntry.animation?.name == aniNameEnd){
                            animNode.active = false
                            self.hudongAnimNodePool.put(animNode);
                            spine.clearTracks();
                        }
                    })
        
                    let diff = animConf["diff"] || {x:0, y:0}
                    tween(animNode)
                    .delay(animConf["delay"] || 0) // 延迟时间调用位移动画
                    .to(animConf["time"], { position: new Vec3(endPos.x + diff.x, endPos.y + diff.y, endPos.z), })
                    .call(() => {
                        // 动画结束播放音效
                        if(animConf["sound"] != null){
                            let info = {
                                bundle: DGZRes.InteractProp.bundle,
                                path: Utils.string_format(DGZRes.InteractProp.path, animConf["sound"])
                            }
			                EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, info);
                        }
                    })
                    .start();
                }
            }
            SpineAniUtils.loadSkeleDataInBundle(animConf.bundle.bundle, animConf.bundle.path, this, null, cb2.bind(this))

            // let startPlayerAnim = function (actionName, aniName, toPos: Vec3, loop: boolean = false, move: boolean = false, actios: [] = null) {
            //     let animNode = self.getHudongNode()
            //     animNode.active = true
            //     animNode.setPosition(toPos);
            //     self.node.addChild(animNode);
            //     let spine = animNode.getComponent(sp.Skeleton)

            //     spine.setAnimation(0, aniName, false)
            //     spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
            //         animNode.active = false
            //         self.hudongAnimNodePool.put(animNode);
            //     })
            //     if (actionName == "action") {
            //         tween(animNode)
            //             .to(animConf["time"], { position: new Vec3(endPos.x, endPos.y + 54, endPos.z), })
            //             .call(() => {
            //                 // -- 音效
            //                 GameSound.getInstance().playEffect({ bundle: FXJSound.InteractProp.bundle, path: Utils.string_format(FXJSound.InteractProp.path, pData["prop_id"]) });
            //             })
            //             .start();
            //     }
            // }
            // console.log("开始位置：===", startPos, endPos)
            // startPlayerAnim("action", aniNameStart, new Vec3(startPos.x, startPos.y + 150, startPos.z),false,false,animConf["actions"])
            // if(animConf["actions"]){
            //     startPlayerAnim("actions", animConf["actions"], new Vec3(startPos.x, startPos.y + 150, startPos.z), false, true)
            // }
            // if (animConf["action_end"]) {
            //     let aniNameEnd = Utils.string_format(animConf["action_end"], direction);
            //     startPlayerAnim("action_end", aniNameEnd, new Vec3(endPos.x, endPos.y + 150, endPos.z))
            // }
        }
    }

    getHudongNode():Node
    { 
        let hudongNode = this.hudongAnimNodePool.get();
        if (!hudongNode)
        {
            hudongNode = instantiate(this.hudongAnimNode);
        }
        return hudongNode
    }
    //销毁
    onDestroy() {
        this.hudongAnimNodePool.clear()
    };

}

