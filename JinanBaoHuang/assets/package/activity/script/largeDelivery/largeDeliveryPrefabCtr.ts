/**
 * Name = largeDeliveryPrefabCtr
 * URL = db://assets/package/activity/scripts/largeDeliveryPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator, find } from 'cc';
import { GameTxt } from '../../../../config/GameTxt';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GConstants } from '../../../base/config/GameConstant';
import { GameRes } from '../../../base/config/GameRes';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { Platform } from '../../../base/platform/Platform';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('largeDeliveryPrefabCtr')
@menu('prefab/activity/largeDeliveryPrefabCtr')
export class largeDeliveryPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "关闭按钮", type: Node })
    private btnClose: Node | null = null;

    @property({ tooltip: "规则按钮", type: Node })
    private btnRule: Node | null = null;

    @property({ tooltip: "邀请列表按钮", type: Node })
    private btnInviteList: Node | null = null;

    @property({ tooltip: "任务列表节点", type: Node })
    private nodeTaskList: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_GIFT_LARGE_DELIVERY_CONFIG]: "updateView",
    }

    private _activityData = null;

    onLoad() {
        this.initView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_1});
        //请求配置数据
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_CONFIG);
    };

    /** 处理关闭按钮位置 */
    dealCloseBtn(){
        let MenuButton = Platform.getMenuButtonBoundingClientRect();
        let closeButton = this.node.getChildByName("btnClose");
    };

    /** 更新界面 */
    updateView() {
        this._activityData = Utils.nullToDefault(GCache.Activity.getGiftLargeDeliveryConf(), {});
        if(this._activityData.openCallBack){
            this._activityData.openCallBack(); // 通知活动今日已经打开了
        }
        this.dealInviteView();
    };

    /** 处理邀请界面 */
    dealInviteView(){
        for(let i = 0; i < 4; i++){
            let currentItem = this.nodeTaskList.getChildByName('taskListItem'+(i + 1));
            let itemTask = Utils.nullToDefault(this._activityData['task'][i], null);
            if(itemTask){
                find('taskName/label2', currentItem).getComponent(Label).string = itemTask.newerNum;
                find('taskProgress/label2', currentItem).getComponent(Label).string = itemTask.user.length;
                find('taskProgress/label3', currentItem).getComponent(Label).string = Utils.string_format("/{0})", itemTask.newerNum);
                if(itemTask.icon){
                    find('taskReward/spriteReward', currentItem).getComponent(SpriteLoad).setRemoteUrl(itemTask.icon);
                }
                if(itemTask.maxNum){
                    find('taskReward/labelReward/label2', currentItem).getComponent(Label).string = Utils.string_moneyToShortNumber(itemTask.maxNum);
                }
                let operBtns = currentItem.getChildByName('operBtns');
                operBtns.getChildByName('btn_invite').active = itemTask.status == 1;
                operBtns.getChildByName('btn_get').active = itemTask.status == 2;
                operBtns.getChildByName('btn_got').active = itemTask.status == 3;
                let nodeUserList = currentItem.getChildByName('nodeUserList');
                for(let j = 0; j < itemTask['newerNum'] ; j++){
                    let userItem = itemTask['user'][j];
                    let currentUserItem = nodeUserList.getChildByName('nodeUserItem'+(j + 1));
                    currentUserItem.active = true;
                    if(userItem){
                        find('spriteBg/spriteInvite', currentUserItem).active = false;
                        let headBox = find('spriteBg/nodeHeadBox', currentUserItem);
                        headBox.active = true;
                        let userHead = find('mask/userHead', headBox);
                        this.updateUserHead(userHead, userItem['sex'], userItem['icon']);
                        currentUserItem.getChildByName('labelUserNick').getComponent(Label).string = Utils.string_subString(userItem['nick'], 4);
                    }else{
                        find('spriteBg/nodeHeadBox', currentUserItem).active = false;
                        find('spriteBg/spriteInvite', currentUserItem).active = true;
                        currentUserItem.getChildByName('labelUserNick').active = false;
                    }
                }
            }else{
                currentItem.active = false
            }
        }
    }

    /** 更新用户头像 */
    updateUserHead(head: Node, sex: number, url: string) {
        let spriteLoad = head.getComponent(SpriteLoad);
        if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
                } else {
                    spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
            }
        }
    }

    /** 邀请好友 */
    inviteFriends(){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let _shareOptions = {};
        let data = {shareType: GConstants.ShareType.LargeDelivery, shareMid: GCache.User.getUserMid()}
        let queryData = Utils.obj2str(data);
        console.log('queryData', queryData);
        _shareOptions = {
            title: this._activityData?.sharetext || GameTxt.share_wx_friends_txt,
            imageUrl: this._activityData?.sharebg || GameRes.AppCommon_Share_Friend_Comm.path,
            query: queryData
        }
        _shareOptions["scene"] = GConstants.ActivityRedToAcId[GConstants.RedDotConf.LargeDelivery] || 0;
        EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions);
    }

    /** 点击邀请好友 */
    onClickInvite(){
        console.log('点击+')
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_6});
        this.inviteFriends();
    }

    /** 点击邀请好友 */
    onClickInviteBtn(){
        console.log('点击邀请好友按钮')
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_5});
        this.inviteFriends();
    }

    /** 领取奖励 */
    onClickReward(event: EventTouch, custom: string){
        console.log('点击领取奖励按钮=>', custom)
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_7});
        if(this._activityData != null && this._activityData['task'] != null){
            let taskInfo = this._activityData['task'][custom];
            if(taskInfo){
                EventManager.dispatch(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_REWARD, {taskid: taskInfo.taskId, cycle: taskInfo.cycle});
            }
        }
    }

    /** 打开规则界面 */
    onClickRule(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_3});
        PopupController.getInstance().onOpenView("", UIID.GiftLargeDeliveryRulePrefab, null, null, null, true);
    };

    /** 打开邀请列表界面 */
    onClickInviteList(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_8});
        PopupController.getInstance().onOpenView("", UIID.GiftlargeDeliveryInviteListPrefab, null, null, null, true);
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_largeDelivery_4});
        this.node.destroy()
    };

    /** 销毁 */
    onDestroy() {

    };
}