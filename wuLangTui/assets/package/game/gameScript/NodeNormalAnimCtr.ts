
import { Node, NodePool, Sprite, SpriteFrame, Tween, Vec3, _decorator, instantiate, sp, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { userPrefabCtr } from './userPrefabCtr';
const { ccclass, property, menu } = _decorator;

@ccclass('NodeNormalAnimCtr')
@menu('prefab/game/NodeNormalAnimCtr')
export class NodeNormalAnimCtr extends BaseComponent {

    //玩家节点
    @property({ tooltip: "玩家头像节点", type: Node })
    private allUserNode: Node | null = null;

    /** 飞机预备 */
    private hudongAnimNodePool: NodePool = new NodePool();

    @property({ tooltip: "互动道具", type: Node })
    private hudongAnimNode: Node;
    
    private spriteAnimNodePool: NodePool = new NodePool();
    @property({ tooltip: "图片动画", type: Node })
    private spriteAnimNode: Node;

    @property({ tooltip: "动画节点", type: Node })
    private animNode: Node;

    _rankNodeList: Node[] = [];

    protected onInitModuleEvent() {
        //播放动画
        this.addModelListener(GJEvent.VIEW_DESK_ANI_PLAY, this.startPlayAnim);
        this.addModelListener(GJEvent.GAME_START_FAPAI, this.onGameStart);
        this.addModelListener(GJEvent.GAME_OVER, this.onGameOver);
        this.addModelListener(GJEvent.GAME_INIT_DESK, this.onGameInitDesk);
    }

    onLoad() {
        console.log("动画节点出现了")
        this.node.active = true;
        this.hudongAnimNodePool.put(this.hudongAnimNode)
        this.spriteAnimNodePool.put(this.spriteAnimNode)
    };

    start() {
    };

    onGameStart(event) {
        if (this.animNode && this.animNode.isValid) {
            this.animNode.destroyAllChildren();
        }
        this._rankNodeList = [];
    }

    onGameOver(event) {
        if (this.animNode && this.animNode.isValid) {
            this.animNode.destroyAllChildren();
        }
        this._rankNodeList = [];
    }

    onGameInitDesk(event) {
        if (this.animNode && this.animNode.isValid) {
            this.animNode.destroyAllChildren();
        }
        this._rankNodeList = [];
    }

    /** 开始播放动画 */
    startPlayAnim(event, animType, pData, uid) {
        switch (animType) {
            case GJConstant.AnimNormal.HudongProp:
                this.__showHuDongDaoju(pData);
                break;
            case GJConstant.AnimNormal.common:   // 炸弹提示
                this._showCommonSpine(pData, uid);
                break;
            case GJConstant.AnimNormal.PlayGame:   // 玩牌动画
                this._showPlayGameSpine(pData, uid);
                break;
            case GJConstant.AnimNormal.PlayGameHudong:   // 炸弹动画
                this._showPlayGameHuDongSpine(pData, uid);
                break;
            case GJConstant.AnimNormal.PlayGamePaixing:   // 牌型动画
                this._showPlayGamePaixingSpine(pData, uid);
                break;
            case GJConstant.AnimNormal.PlayGameManTianXing:   // 满天星动画
                this._showPlayGameManTianXingSpine(pData, uid);
                break;
            case GJConstant.AnimNormal.PlayGameRank: // 排行动画
                this._showPlayGameRankSpine(pData, uid);
                break;
            default:
                break;
        }
    }

    _showPlayGameRankSpine(pData, uid = null) {
        let isFast = pData.isFast;
        let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(pData.fromUid)
        let posMap = {
			[0]: new Vec3(0, 60, 0),
			[1]: new Vec3(0, 60, 0),
			[2]: new Vec3(0, 60, 0),
			[3]: new Vec3(0, 60, 0),
		}

        let posHead = new Vec3(0, 0, 0)
        for (let i = 0; i < this.allUserNode.children.length; i++) {
            let userNode = this.allUserNode.children[i];
            let NodeUserCtr = userNode.getComponent(userPrefabCtr);
            if (NodeUserCtr.mid == pData.fromUid) {
                posHead = userNode.getPosition()
            }
        }


        let posMapEnd = {
            [0]: new Vec3(0, -215, 0),
			[1]: new Vec3(0, -60, 0).add(GJConstant.outPutCardPos[1]),
			[2]: new Vec3(0, 50, 0).add(GJConstant.outPutCardPos[2]),
			[3]: new Vec3(0, -60, 0).add(GJConstant.outPutCardPos[3]),
        }

        let pos = posMap[seatId] || new Vec3(0, 0, 0)
        let posEnd = posMapEnd[seatId] || new Vec3(0, 0, 0)
        if(pData.rank && pData.rank > 1) {
            pos = posEnd;
        }
        
        let resConf = pData.resConf;
		let aniName = pData.aniName;
        // 删除原来的名次节点
        if(this._rankNodeList[pData.fromUid]) {
            this._rankNodeList[pData.fromUid].removeFromParent();
            this._rankNodeList[pData.fromUid] = null;
        }
		let cb = (err, data) => {
			if (!err){
                let parentNode = pData?.parentNode || this.animNode;
				let node = SpineAniUtils.createSpineNode(parentNode, data, aniName, 0, pData.isLoop)
                this._rankNodeList[pData.fromUid] = node;
                if(parentNode && parentNode.isValid){
                    if(node){
                        if (isFast) {
                            node.setPosition(posEnd)
                        } else {
                            node.setPosition(pos)
                        }
                        let spine = node.getComponent(sp.Skeleton)
                        spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
                            if(pData.eventId){
                                EventManager.dispatch(pData.eventId);
                            }

                            if (pData.pauseComplete) {
                                spine.timeScale = 0;

                                if (isFast) {

                                } else {
                                    if (node && node.isValid) {
                                        Tween.stopAllByTarget(node)
                                        tween(node)
                                            .to(0.3, { position: posEnd })
                                            .start()
                                    }
                                }
                            } else {
                                node.destroy()
                            }
                        })

                    }
                }
			}
		}
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
    }

    _showPlayGameManTianXingSpine(pData, uid = null) {
        let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(pData.fromUid)
        let posMap = GJConstant.outPutCardPos;
        let pos = posMap[seatId] || new Vec3(0, 0, 0)
        let resConf = pData.resConf;
		let aniName = pData.aniName;
		let cb = (err, data) => {
			if (!err){
                let parentNode = pData?.parentNode || this.animNode;
				let node = SpineAniUtils.createSpineNode(parentNode, data, aniName, 0, pData.isLoop)
                if(parentNode && parentNode.isValid){
                    if(node){
                        node.setPosition(new Vec3(0, 0, 0))
                        let spine = node.getComponent(sp.Skeleton)
                        spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
                            if(pData.eventId){
                                EventManager.dispatch(pData.eventId);
                            }
                            node.destroy()
                        })

                        // tween(node)
                        //     .to(0.2, { position: pos })
                        //     .start();
                    }
                }
			}
		}
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
    }

    _showPlayGamePaixingSpine(pData, uid = null) {
        let resConf = pData.resConf;
        this.getPreLoaderRes(resConf.bundle, resConf.path, SpriteFrame, (res) => {
            if (this.node && this.node.isValid) {
                let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(pData.fromUid)
                let posMap = GJConstant.outPutCardPos;
                if(pData.toHead) {
                    posMap = GJConstant.playerHeadPos;
                }
                let pos = posMap[seatId] || new Vec3(0, 0, 0)
                pos = v3(pos);
                let node = this.getSpriteNode()
                node.active = true
                if (pData?.scale) {
                    node.setScale(pData.scale)
                }

                
                if (pData?.offset) {
                    let offsetXMap = {
                        [0]: 0,
                        [1]: -1,
                        [2]: -1,
                        [3]: 1,
                    }
                    let offsetX = offsetXMap[seatId] || 0
                    pData.offset.x = pData.offset.x * offsetX
                    node.setPosition(pData.offset.add(pos));
                } else {
                    node.setPosition(pos);
                }

                this.node.addChild(node);
                node.getComponent(Sprite).spriteFrame = res;
                Tween.stopAllByTarget(node)
                tween(node)
                    .delay(1) 
                    .call(() => {
                        if (node && node.isValid) {
                            // animNode.active = false
                            this.spriteAnimNodePool.put(node)
                        }
                    })
                    .start();
            }
        })
    }

    _showPlayGameHuDongSpine(pData, uid = null) {
        let formPos = new Vec3(0, 0, 0);
        let toPos = new Vec3(0, 0, 0);
        for (let i = 0; i < this.allUserNode.children.length; i++) {
            let userNode = this.allUserNode.children[i];
            let NodeUserCtr = userNode.getComponent(userPrefabCtr);
            if (NodeUserCtr.mid == pData.fromUid) {
                formPos = userNode.getPosition()
            } else if (NodeUserCtr.mid == pData.toUid) {
                toPos = userNode.getPosition()
            }
        }

        let resConf = pData.resConf;
		let aniName = pData.aniName;
		let cb = (err, data) => {
			if (!err){
                let parentNode = pData?.parentNode || this.animNode;
				let node = SpineAniUtils.createSpineNode(parentNode, data, aniName, 0, pData.isLoop);
                if(parentNode && parentNode.isValid){
                    if(node){
                        node.setPosition(formPos)
                        let spine = node.getComponent(sp.Skeleton)
                        spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
                            if(pData.eventId){
                                EventManager.dispatch(pData.eventId);
                            }
                            node.destroy()
                        })

                        tween(node)
                            .to(0.5, { position: toPos })
                            .start();
                    }
                }
			}
		}
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
    }

    _showPlayGameSpine(pData, uid = null) {
        let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(pData.fromUid)
        let posMap = GJConstant.outPutCardPos;
        let pos = posMap[seatId] || new Vec3(0, 0, 0)
        let resConf = pData.resConf;
		let aniName = pData.aniName;

		let cb = (err, data) => {
			if (!err){
                let parentNode = pData?.parentNode || this.animNode;
				let node = SpineAniUtils.createSpineNode(parentNode, data, aniName, 0, pData.isLoop)
                if(parentNode && parentNode.isValid){
                    if(node){
                        if (pData?.offset) {
                            let offsetXMap = {
                                [0]: 0,
                                [1]: -1,
                                [2]: 0,
                                [3]: 1,
                            }
                            let offsetX = offsetXMap[seatId] || 0
                            pData.offset.x = pData.offset.x * offsetX
                            node.setPosition(pData.offset.add(pos));
                        } else {
                            node.setPosition(pos);
                        }
                        let spine = node.getComponent(sp.Skeleton)
                        spine.setCompleteListener((trackEntry: sp.spine.TrackEntry)=>{
                            if(pData.eventId){
                                EventManager.dispatch(pData.eventId);
                            }

                            if (pData.pauseComplete) {
                                spine.timeScale = 0;
                            } else {
                                node.destroy()
                            }
                        })
                    }
                }
			}
		}
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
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
                let parentNode = pData?.parentNode || this.animNode;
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
        
        let animConf = GJConstant.HuDongPropConf.anim[Utils.number_valueOf(pData["prop_id"], -1)];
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
            if (NodeUserCtr.mid == pData["userId"]) {
                fromNode = userNode;
                fromPos = NodeUserCtr.getLocalSeatId();
            }
            if (NodeUserCtr.mid == pData["to_uid"]) {
                toNode = userNode;
                toPos = NodeUserCtr.getLocalSeatId();
            }
        }

        if (fromNode && toNode && fromNode != toNode) {
            let startPos = fromNode.getPosition(); // 起始位置
            let endPos = toNode.getPosition(); // 结束位置

            let direction = GJConstant.HuDongPropConf["direction"][toPos];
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
                                bundle: GJRes.InteractProp.bundle,
                                path: Utils.string_format(GJRes.InteractProp.path, animConf["sound"])
                            }
			                EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, info);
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

    getSpriteNode():Node
    { 
        let node = this.spriteAnimNodePool.get();
        if (!node)
        {
            node = instantiate(this.spriteAnimNode);
        }
        node.scale = new Vec3(1, 1, 1);
        return node
    }
    
    //销毁
    onDestroy() {
        this.hudongAnimNodePool.clear()
        this.spriteAnimNodePool.clear()
    };

}

