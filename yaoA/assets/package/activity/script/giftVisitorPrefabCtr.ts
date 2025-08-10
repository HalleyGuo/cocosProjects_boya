/**
 * Name = giftVisitorPrefabCtr
 * URL = db://assets/package/giftbag/script/giftVisitorPrefabCtr.ts
 * Time = Mon Dec 04 2023 11:11:35 GMT+0800 (中国标准时间)
 * Author = flychenliuwang
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, EventTouch, Node, SpriteAtlas } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import ListView from '../../base/framework/gui/tableView/ListView';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;

/**
 * 新游体验活动
 */
@ccclass('giftVisitorPrefabCtr')
@menu('prefab/activity/giftVisitorPrefabCtr')
export class giftVisitorPrefabCtr extends BaseComponent {

    @property({ tooltip: "克隆节点", type: Node })
    private cloneItem: Node | null = null;

    @property({ tooltip: "礼包图集", type: SpriteAtlas })
    private giftAtlas: SpriteAtlas | null = null;

    @property({ tooltip: "数字图集", type: SpriteAtlas })
    private numberAtlas: SpriteAtlas | null = null;

    @property({ tooltip: "任务Layout", type: Node })
    private taskLayoutNode: Node | null = null;

    @property({ tooltip: "背景节点", type: Node })
    private bgNode: Node | null = null;

    @property({ tooltip: "背景节点", type: ListView })
    private listView: ListView | null = null;

    private _giftVisitorConf = {}

    event_defents = {
        [AppEvent.ACTIVITY_UPDATE_VISITOR]: "onUpdateView",
        //网络变化事件
        // [AppEvent.SYS_NET_CHANGE_STATE]: 'networkChange',
        //重连成功
        [AppEvent.LOGIN_STATE_CHANGE]: 'networkChange',
    }

    onLoad() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_visitor_1 })
        this.initView();
        this.updateView();
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_VISITOR);
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this.cloneItem.active = false
    };

    /** 处理数据 */
    detailData() {
        this._giftVisitorConf = GCache.Activity.getGiftVisitorData();
    }

    private onUpdateView(event, data){
        this.detailData();
        if (Utils.table_isEmpty(this._giftVisitorConf)) {
            if(data && Number(data["errorType"]) == 610){
                AppControler.getInstance().showToast("活动已过期")
            }
            this.onClickClose(null,"");
            return;
        }
        this.updateView();
    }

    /** 更新界面 */
    updateView() {
        console.log("新游体验有数据更新");
        this.detailData();
        if (Utils.table_isEmpty(this._giftVisitorConf)) {
            return;
        }
        for (let i in this._giftVisitorConf["tasks"]) {
            this._giftVisitorConf["tasks"][i]['idx'] = i;
        }
        console.log("新游体验有数据更新", this._giftVisitorConf);
        
        this.listView.setData(this._giftVisitorConf["tasks"]);
    };


    /**网络变化*/
    networkChange(event: string, state) {
        let region = GCache.User.getCompleteTaskReqData()
        console.log("新游体验网络变化", event, state, "flag:", region)
        if (state == GConstants.UserLoginState.LoginSuccess) {
            console.log("新游体验登录成功了开始:", region)
            if (region > 0) {
                console.log("新游体验登录成功了开始:", region)
                EventManager.dispatch(AppEvent.NET_REQ_GIFT_VISITOR_COMPLETE, region)
            }
        } else {
            console.log("新游体验断开登录了暂停===>")
        }
        return
    }


    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };
}