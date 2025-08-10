/**
 * Name = NodeHeadChatPrefabCtr
 * URL = db://assets/package/private/scripts/NodeHeadChatPrefabCtr.ts
 * Time = Tue Jan 02 2024 18:45:27 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, EventTouch, Label, Node, sp } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomInviteBroadcastInfo } from '../../base/framework/InterfaceDefines';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('NodeHeadChatPrefabCtr')
@menu('prefab/private/NodeHeadChatPrefabCtr')
export class NodeHeadChatPrefabCtr extends BaseComponent {
    /** 快捷语Node节点 */
    @property({ tooltip: "快捷语Node节点", type: Node })
    private nodeQuickMsg: Node | null = null;

    /** 快捷语Label节点 */
    @property({ tooltip: "快捷语Node节点", type: Label })
    private labelQuickMsg: Label | null = null;

    /** 表情节点 */
    @property({ tooltip: "表情节点", type: Node })
    private nodeEmoji: Node | null = null;

    /** 延迟发送文字聊天的句柄 */
    private _handlerCanSendChat = null;

    /** 延迟发送表情的句柄 */
    private _handlerCanSendEmoji = null;

    /** 定时间隔 */
    private _time = 3;

    /** 用户mid */
    private _mid = 3;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_PRIVATE_ROOM_INVITE_BROADCAST]: "onPrivateRoomBroadcast",
    }

    onLoad() {

    };


    start() {

    };

    /** 初始化界面 */
    initView() {

    };

    /** 设置mid */
    setUserMid(mid) {
        this._mid = mid;
    };


    /** 监听私人房广播 */
    onPrivateRoomBroadcast(event, key: string, data: {}, info: inf_PrivateRoomInviteBroadcastInfo){
        if (Utils.isNull(info.param) || Utils.isNull(info.mid)) {
            return;
        }
        
        if(this._mid != info.mid){
            return;
        }
        console.log('infoinfo',info)
        let param = info.param;
        if (info.operate == "quickMsg") {
            if(this._handlerCanSendChat){
                this.stopScheduler(this._handlerCanSendChat);
            }
            
            this.labelQuickMsg.string = param["text"] || '';
            this.nodeQuickMsg.active = true;

            this._handlerCanSendChat = this.addScheduler(this._time, () => { 
                this.nodeQuickMsg.active = false;
                this.stopScheduler(this._handlerCanSendChat);
                this._handlerCanSendChat = null;
            })
        }else if(info.operate == "emoji"){
            let aniName = GConstants.ChatEmojiAniConf[param["index"] || 0]
            if (aniName) {
                //表情
                this.nodeEmoji.active = true;
                let movex = 0;
                let emojiSpine = this.nodeEmoji.getChildByName("emojiSpine");
                if (!emojiSpine) {
                    let resConf = GameRes.Spine_Emoji
                    let cb = (err, data) => {
                        if (!err && this.nodeEmoji && this.nodeEmoji.isValid){
                            let node = SpineAniUtils.createSpineNode(this.nodeEmoji, data, aniName, null, false)
                            if(node){
                                node.name = "emojiSpine"
                                let spine = node.getComponent(sp.Skeleton)
                                spine.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
                                    this.nodeEmoji.active = false;
                                });
                            }
                        }
                    }
                    SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
                }else {
                    let spine = emojiSpine.getComponent(sp.Skeleton)
                    spine.setAnimation(0, aniName, false)
                }
            } else {
                console.warn("Err:不支持的快捷表情")
            }
        }
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {

    };

    /** 销毁 */
    onDestroy() {

    };
}