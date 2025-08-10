/**
 * Name = SuperPayGift
 * URL = db://assets/package/activity/superPayGift/SuperPayGift.ts
 * Time = Wed Apr 16 2025 14:31:17 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 超级狂欢充值礼包
 */

import { _decorator, EventTouch, Label, Prefab, ScrollView, Vec3 } from 'cc';
import { Utils } from 'db://assets/utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { UIID } from '../../../base/config/UIConfig';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { in_SuperPayConfig, inf_PopWindowParams } from '../../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { CountdownTimeCtr } from '../../../base/module/CountdownTimeCtr';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('SuperPayGift')
@menu('prefab/activity/SuperPayGift')
export class SuperPayGift extends BaseComponent {
     
    @property({ tooltip: "倒计时描述", type: Label })
    private desc: Label | null = null;

    @property({ tooltip: "活动容器", type: ScrollView })
    private scrollview: ScrollView | null = null;
    @property({ tooltip: "活动item", type: Prefab })
    private item: Prefab | null = null;

    @property({ tooltip: "活动列表", type: ListView })
    private content: ListView | null = null;

    private dataConfig:in_SuperPayConfig = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NET_SUPER_PAY_REWARD]: {call: "updateView", property: 0},
        [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",
    }

    onLoad() {
        let param = this.getComponent(DelegateComponent).getParams();
        if(param && param["scale"]){
            this.node.scale = new Vec3(param["scale"], param["scale"], param["scale"])
        }
    };


    start() {
        this.content.node.getComponent(ScrollView).enabled = false;
        this.updateView();
    };

    /** 更新活动界面 */
    updateView() {
        this.dataConfig = GCache.Activity.getSuperPayConf();
        if(this.dataConfig?.gifts?.length > 0){
            this.refreshView();
        }else{
            this.scheduleOnce(()=>{
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "活动已过期，请下次再来" });
                this.onClickClose(null,null);
            })
        }
    };

    refreshView(){
        if(this.dataConfig?.gifts?.length > 0){
            this.content.setData(this.dataConfig.gifts);
            this.scrollview.scrollToTopLeft()
        }
        if(this.dataConfig){            
            this.desc.string = "倒计时：" + Utils.calculateTimeDifference(this.dataConfig.etime - GCache.User.getServerTime())
            this.desc.node.getComponent(CountdownTimeCtr).startClock(this.dataConfig.etime - GCache.User.getServerTime(), (time)=>{
                return "倒计时：" + Utils.calculateTimeDifference(time)
            },()=>{
                this.desc.string = "活动已结束"
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "活动已过期，请下次再来" });
                GCache.Activity.updateSuperPayConf(null); // 过期了，清空活动数据
                EventManager.dispatch(AppEvent.UPDATE_ACTIVITY_MENU); // 通知广场更新菜单数据
                // 关闭当前活动页面
                this.onClickClose(null,null);
            })
        }
    }
    
 
    /** 支付订单成功 */
    respPaySuccess(event, param){
        if(param?.type == 26){
            console.log('支付订单成功', param)
            this.updateView();
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 查看规则 */
    onClickRules() {
        let tipParam: inf_PopWindowParams = {
            title: "活动规则",
            alignLeftTop: false,
            notshowClose: true,
            txt_desc: this.dataConfig.rule,//正文内容
            dec_fontSize: 28,
            buttonsMap: [
                {
                    label: GConstants.BtnConf.Label_Confirm,
                    click: () => {
                        
                    }
                },

            ],
        }
        //增加弹窗异地登录
        PopupController.getInstance().onOpenView("", UIID.SysPopWindow, tipParam);
    };
}