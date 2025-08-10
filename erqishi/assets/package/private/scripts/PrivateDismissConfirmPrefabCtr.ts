/**
 * Name = GamePrivateDismissPrefabCtr
 * URL = db://assets/package/private/scripts/GamePrivateDismissPrefabCtr.ts
 * Time = Fri Nov 10 2023 18:39:46 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * 申请解散确认弹窗
 * 
 */

import { EventTouch, Label, Toggle, _decorator } from 'cc';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GlobalCmdHead } from '../../base/proj/gnet/GlobalCmd';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GamePrivateDismissPrefabCtr')
@menu('prefab/private/GamePrivateDismissPrefabCtr')
export class GamePrivateDismissPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "选择第一个条件", type: Toggle })
    private nodeToggle1: Toggle | null = null;
    @property({ tooltip: "选择第一个条件文本", type: Label })
    private nodeLabel: Label | null = null;

    private _conditionTx: string = "";
    // 定义需要监听的事件
    event_defents = {
        [AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_OPT]: "onDismissResult",
    }

    onLoad() {

    };


    start() {
        this.initView();
    };
    
    /** 初始化界面 */
    initView() {
        this.nodeToggle1.isChecked = true;
        this._conditionTx = this.nodeLabel.string;
    };


    onClickToggle(event: EventTouch, custom: string) {
        if(event.target.getParent()){
            let toggle = event.target.getParent().getComponent(Toggle)
            if(toggle){
                toggle.isChecked = true;
            }
        }
        this._conditionTx = custom;
    }

    /** 关闭 */
    onClickClose(event: EventTouch) {
        this.node.destroy()
    };

    /** 申请解散 */
    onClickDismiss(event: EventTouch){
        let sendMsg = {
            cmd: GlobalCmdHead.CLIENT_COMMAND_JIFEN_DISMISS_OPT,
            body: {
                param:{
                    applyUserId: GCache.User.getUserMid(), // 当前用户
                    reason: this._conditionTx,
                },
                optType: 1 // 解散操作码
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /** 申请解散结果返回，关闭当前弹窗 */
    onDismissResult(){
        this.onClickClose(null)
    }

    /** 销毁 */
    onDestroy() {

    };
}