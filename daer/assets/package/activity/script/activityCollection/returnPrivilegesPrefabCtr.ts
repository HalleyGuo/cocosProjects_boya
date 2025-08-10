/**
 * Name = returnPrivilegesPrefabCtr
 * URL = db://assets/package/giftbag/script/activityCollection/returnPrivilegesPrefabCtr.ts
 * Time = Mon Mar 18 2024 17:28:15 GMT+0800 (中国标准时间)
 * Author = Assppwe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Node, Sprite, _decorator } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { GameTxt } from '../../../../config/GameTxt';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { inf_GameSceneType } from '../../../base/framework/InterfaceDefines';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

@ccclass('returnPrivilegesPrefabCtr')
@menu('prefab/temp/returnPrivilegesPrefabCtr')
export class returnPrivilegesPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "跳转按钮", type: Button })
    private skipGame: Button | null = null;

    @property({ tooltip: "特权图片", type: Sprite })
    private privilegeImg: Sprite | null = null;

    @property({ tooltip: "新人标题", type: Node })
    private title1: Node | null = null;

    @property({ tooltip: "回归标题", type: Node })
    private title2: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };


    start() {
        this.initView();
    };

    /** 初始化界面 */
    initView() {
        let data = GCache.Activity.getActivityCollectionConf()

        let giftType = data['u_type'] || 1;

        if(giftType == 1){
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_4 });
            this.title1.active = true;
        }else{
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_8 });
            this.title2.active = true;
        }

        data.data.forEach((item, index) => {
            if (item['tab'] == 4) {
                let privilegesData = item || {};
                // 更新特权图片
                this.privilegeImg.getComponent(SpriteLoad).setRemoteUrl(privilegesData['img']);
                this.skipGame.getComponent(SpriteLoad).setRemoteUrl(privilegesData['btn']);
            }
        })
    };

    /** 更新界面 */
    updateView() {

    };

    /**按钮点击事件（跳转游戏） */
    onSkipClick() {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let currowGameID = ClientInfo.CurrentGameID
        GCache.SelectGame.checkQuickGame(currowGameID, null, inf_GameSceneType.Hall);
        PopupController.getInstance().onCloseView("", UIID.ActivityCollectionPrefab);
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {

    };

    /** 销毁 */
    onDestroy() {

    };
}