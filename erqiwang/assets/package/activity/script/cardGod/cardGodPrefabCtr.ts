/**
 * Name = cardGodPrefabCtr
 * URL = db://assets/package/activity/scripts/cardGodPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, Button, EventTouch, instantiate, Label, Node, Prefab, ProgressBar, ScrollView, UITransform, Vec2 } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GConstants } from '../../../base/config/GameConstant';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { JumpHelper } from '../../../base/framework/manager/JumpHelper';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../base/proj/controllers/AppControler';

 const { ccclass, property, menu } = _decorator;
  
 @ccclass('cardGodPrefabCtr')
 @menu('prefab/activity/cardGodPrefabCtr')
 export class cardGodPrefabCtr extends BaseComponent {
     
     @property({ tooltip: "关闭按钮", type: Node })
     private closeBtn: Node | null = null;
 
     @property({ tooltip: "规则按钮", type: Node })
     private ruleBtn: Node | null = null;
 
     @property({ tooltip: "当前等级", type: Label })
     private currentLevel: Label | null = null;
 
     @property({ tooltip: "获得经验按钮", type: Node })
     private getScoreBtn: Node | null = null;
 
     @property({ tooltip: "去领奖按钮", type: Node })
     private getRewardBtn: Node | null = null;
 
     @property({ tooltip: "活动倒计时", type: Label })
     private countDown: Label | null = null;
 
     @property({ tooltip: "经验进度条", type: ProgressBar })
     private LevelProgressBar: ProgressBar | null = null;
 
     @property({ tooltip: "当前经验进度", type: Label })
     private currentScore: Label | null = null;
 
     @property({ tooltip: "周经验上限文本", type: Label })
     private limitText: Label | null = null;
 
     @property({ tooltip: "奖励列表头部节点", type: Node })
     private headerNode: Node | null = null;
 
     @property({ tooltip: "奖励列表克隆节点", type: Prefab })
     private rewardCloneNode: Prefab | null = null;
 
     @property({ tooltip: "任务列表克隆节点", type: Node })
     private taskCloneNode: Node | null = null;
 
     @property({ tooltip: "列表内容节点", type: Node })
     private listNode: Node | null = null;
 
     @property({ tooltip: "奖励列表节点", type: ListView })
     private rewardList: ListView | null = null;
 
     @property({ tooltip: "奖励列表内容节点", type: Node })
     private rewardContent: Node | null = null;
 
     @property({ tooltip: "每日任务列表节点", type: ScrollView })
     private dailyList: ScrollView | null = null;
 
     @property({ tooltip: "每日任务列表内容节点", type: Node })
     private dailyContent: Node | null = null;
 
     @property({ tooltip: "每周任务列表节点", type: ScrollView })
     private weeklyList: ScrollView | null = null;
 
     @property({ tooltip: "每周任务列表内容节点", type: Node })
     private weeklyContent: Node | null = null;
 
     @property({ tooltip: "购买按钮", type: Node })
     private payBtn: Node | null = null;
 
     @property({ tooltip: "一键领取奖励按钮", type: Node })
     private getAllRewardBtn: Node | null = null;
 
     @property({ tooltip: "一键领取经验按钮", type: Node })
     private getAllLevelBtn: Node | null = null;
 
     @property({ tooltip: "活动规则弹窗", type: Node })
     private ruleDialog: Node | null = null;
 
     @property({ tooltip: "活动规则内容", type: Label })
     private ruleText: Label | null = null;
 
     @property({ tooltip: "tabs", type: Node })
     private tabs: Node | null = null;
 
     @property({ tooltip: "等级奖励tab", type: Node })
     private tab1: Node | null = null;
 
     @property({ tooltip: "每日任务tab", type: Node })
     private tab2: Node | null = null;
 
     @property({ tooltip: "每周任务tab", type: Node })
     private tab3: Node | null = null;

     @property({ tooltip: "main", type: Node })
     private main: Node | null = null;
 
 
     // 定义需要监听的事件
     event_defents = {
         // 返回配置数据
         [AppEvent.UPDATE_CARD_GOD_CONFIG]: "updateViewData",
         // 支付成功回调
         [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",
         
     }
 
     // 活动数据
     private _activityData = null;
     // 当前tab
     private _currentTab = 1;
     // 更新类型  0：默认（全部界面更新）  1：等级奖励界面  2：每日任务界面  3：每周任务界面
     private _updateType = 0;
     // 缓存当前等级
     private _currentLevel = 0;
     
     onLoad() {
         // 上报打开活动来源
         let param = this.getComponent(DelegateComponent).getParams();
         let form = param?.form || ""
         if(form == 'suqare'){
             AppControler.getInstance().reportClickEvent("activity_cardGod_17");
         }
         this.initView();
     };
 
     start() {
         
     };
 
     /** 初始化界面 */
     initView() {
         AppControler.getInstance().reportClickEvent("activity_cardGod_18");
         // 请求配置数据
         EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_CONFIG);
     };
 
     /** 更新界面 */
     updateViewData() {
         this._activityData = GCache.Activity.getCardGodConf();
         if(Utils.table_isEmpty(this._activityData)){
             // 如果活动不存在，则关闭页面
             this.node.destroy();
             return;
         }
         this.node.getChildByName('bg').active = true;
         if(this._activityData?.openCallBack){
             // 通知活动今日已经打开了
             this._activityData.openCallBack();
         }
         this.renderBottomBtnsView();
         this.scheduleOnce(()=>{
             switch (this._updateType) {
                 case 0:  // 全部更新
                     this.renderLevelView();
                     this.renderRewardView();
                     this.renderDailyTaskView();
                     this.renderWeeklyTaskView();
                     break;
                 case 1:  // 等级奖励界面更新
                     this.renderRewardView();
                     break;
                 case 2:  // 每日任务界面更新
                     this.renderDailyTaskView();
                     this.renderLevelView();
                     this.renderRewardView();
                     break;
                 case 3:  // 每周任务界面更新
                     this.renderWeeklyTaskView();
                     this.renderLevelView();
                     this.renderRewardView();
                     break;
             }
             this._updateType = 0;
             this.main.active = true;
         }, 0.1)
     };
 
     // 渲染经验等级内容
     renderLevelView() {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         this.currentLevel.string = this._activityData.my_level;
         let endTime = Utils.timeRemaining(this._activityData.etime * 1000 - Utils.timeEx());
         this.countDown.string = `本期剩余时间：${endTime['day']}天${endTime['hours']}小时`;
         this.LevelProgressBar.progress = this._activityData.my_expr / this._activityData.level_expr;
         this.currentScore.string = `还差${Math.max(this._activityData.level_expr - this._activityData.my_expr, 0)}升级`;
         this.limitText.string = `每周经验上限：${this._activityData.my_week_expr}/${this._activityData.week_limit_expr}`;
 
         if(this._updateType >= 2){
             if(this._currentLevel < this._activityData.my_level){
                 // 显示等级提升toast
                 EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `恭喜升至${this._activityData.my_level}级!`});   
             }else if(this._activityData.my_week_expr >= this._activityData.week_limit_expr){
                 // 显示周获取经验上限toast
                 EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '已达每周经验上限，经验不再增加'});
             }  
         }
         
         this._currentLevel = this._activityData.my_level;
     }
 
     // 渲染奖励列表内容
     renderRewardView() {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
        
         this.rewardList.setData(this._activityData.level_awards);

         // 检查是否显示红点
         this.tab1.getChildByName('redDot').active = this._activityData.checkCanRewardLevel();
 
         // 列表滚动到对应的位置
         this.scheduleOnce(()=>{
             this.dealRewardShowPos();
         }, 0)
     }
 
     // 渲染每日任务列表内容
     renderDailyTaskView() {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         this.dailyContent.destroyAllChildren();
         this._activityData.day_tasks.forEach((item, index) => {
             let taskNode = instantiate(this.taskCloneNode);
             taskNode.getChildByName('reward').getChildByName('count').getComponent(Label).string = this.setScoreFormat(item.expr);
             taskNode.getChildByName('taskDesc').getComponent(Label).string = `${item.name}`;
             taskNode.getChildByName('text').getComponent(Label).string = `${item.finish_num}/${item.num}`;
             taskNode.getChildByName('progressBar').getComponent(ProgressBar).progress = item.finish_num / item.num;
             let btns = taskNode.getChildByName('btns');
             let btn;
             if(item.status == 1){
                 btn = btns.getChildByName('get');
                 btn.getComponent(Button).clickEvents[0].customEventData = 'daily_' + index;
             }else if(item.status == 2){
                 btn = btns.getChildByName('got');
             }else{
                 btn = btns.getChildByName('jump');
                 btn.getComponent(Button).clickEvents[0].customEventData = 'daily_' + index;
             }
             btn.active = true;
             taskNode.active = true;
             this.dailyContent.addChild(taskNode);
         });
 
         // 检查是否显示红
         this.tab2.getChildByName('redDot').active = this._activityData.checkCanRewardDaily();
     }
 
     // 渲染每周任务列表内容
     renderWeeklyTaskView() {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         this.weeklyContent.destroyAllChildren();
         this._activityData.week_tasks.forEach((item, index) => {
             let taskNode = instantiate(this.taskCloneNode);
             taskNode.getChildByName('reward').getChildByName('count').getComponent(Label).string = this.setScoreFormat(item.expr);
             taskNode.getChildByName('taskDesc').getComponent(Label).string = `${item.name}`;
             taskNode.getChildByName('text').getComponent(Label).string = `${item.finish_num}/${item.num}`;
             taskNode.getChildByName('progressBar').getComponent(ProgressBar).progress = item.finish_num / item.num;
             let btns = taskNode.getChildByName('btns');
             let btn;
             if(item.status == 1){
                 btn = btns.getChildByName('get');
                 btn.getComponent(Button).clickEvents[0].customEventData = 'weekly_' + index;
             }else if(item.status == 2){
                 btn = btns.getChildByName('got');
             }else{
                 btn = btns.getChildByName('jump');
                 btn.getComponent(Button).clickEvents[0].customEventData = 'weekly_' + index;
             }
             btn.active = true;
             taskNode.active = true;
             this.weeklyContent.addChild(taskNode);
         });
 
         // 检查是否显示红
         this.tab3.getChildByName('redDot').active = this._activityData.checkCanRewardWeekly();
     }
 
     // 渲染底部按钮
     renderBottomBtnsView() {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         // 解锁按钮
         this.payBtn.active = this._activityData?.is_buy == 0 ? true : false;
         if(this._activityData?.img){
             let tipsNode = this.payBtn.getChildByName('tip');
             tipsNode.active = true;
             tipsNode.getComponent(SpriteLoad).setRemoteUrl(this._activityData.img);
         }
         // 一键领取等级奖励按钮
         this.getAllLevelBtn.active = this._currentTab == 1 && this._activityData.checkCanRewardLevel() ? true : false;
         this.getAllLevelBtn.setPosition(this._activityData.is_buy == 0 ? -150 : 150, 0 );
         // 解锁按钮
         this.payBtn.active = this._currentTab == 1 && this._activityData.is_buy == 0 ? true : false;
         // 一键领取任务奖励按钮
         this.getAllRewardBtn.active = this._currentTab != 1 && (this._activityData.checkCanRewardDaily() || this._activityData.checkCanRewardWeekly()) ? true : false;
     }
 
     // 设置数量格式,保留一位小数
     setScoreFormat(score: number, showUnit: boolean=true) {
         let text = '0';
         if(score > 10000){
             let a = Math.floor(score / 10000);
             let b = Math.floor((score % 10000) / Math.pow(10, 3));
             if (score % 10000 == 0) {
                 text = showUnit ? `${a}万` : `${a}`
             } else {
                 if(b == 0){
                     text = showUnit ? `${a}万` : `${a}`
                 }else{
                     text = showUnit ? `${a}.${b}万` : `${a}.${b}`
                 }
             }
         }else{
             text = String(score);
         }
         return text;
     }
 
     /** 获取经验按钮 */
     onClickGetScore(event: EventTouch, custom: string) {
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
         AppControler.getInstance().reportClickEvent("activity_cardGod_1");
         this.onClickTab(null, '2');
     };
 
     /** 去领奖按钮 */
     onClickReward(event: EventTouch, custom: string) {
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
         AppControler.getInstance().reportClickEvent("activity_cardGod_2");
         this.onClickTab(null, '1');
     };
 
     /** 点击切换tab */
     onClickTab(event: EventTouch, custom: string) {
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
         if(this._currentTab == Number(custom)){
             return;
         }
         this._currentTab = Number(custom);
         // tab
         this.tabs.children.forEach(item => {
             item.getChildByName('active').active = false;
         })
         // list
         this.listNode.children.forEach((item, index) => {
             item.active = false;
         })
         if(this._currentTab == 1){
             AppControler.getInstance().reportClickEvent("activity_cardGod_3");
             // 切换按钮
             this.getScoreBtn.active = true;
             this.getRewardBtn.active = false;
             this.tab1.getChildByName('active').active = true;
             this.rewardList.node.active = true;
             // 列表滚动到对应的位置
             // this.dealRewardShowPos();
         }else{
             this.getScoreBtn.active = false;
             this.getRewardBtn.active = true;
             if(this._currentTab == 2){
                 AppControler.getInstance().reportClickEvent("activity_cardGod_4");
                 this.tab2.getChildByName('active').active = true;
                 // this.dailyList.scrollToTop(0);
                 this.dailyList.node.active = true;
             }else{
                 AppControler.getInstance().reportClickEvent("activity_cardGod_5");
                 this.tab3.getChildByName('active').active = true;
                 // this.weeklyList.scrollToTop(0);
                 this.weeklyList.node.active = true;
             }
         }
         this.renderBottomBtnsView();
     };
 
     /** 点击领取等级奖励 */
     onClickLevelReward(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
            return;
        }
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
         AppControler.getInstance().reportClickEvent("activity_cardGod_7");
         let arr = custom.split('_');
         if(arr[0] == 'free'){
             if(this._activityData['level_awards'][Number(arr[1]) - 1]['free_status'] == 1){
                 this._updateType = 1;
                 EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_LEVEL_REWARD, {level: Number(arr[1]), type: 0});
             }
         }else{
             if(this._activityData['level_awards'][Number(arr[1]) - 1]['active_status'] == 1){
                 this._updateType = 1;
                 EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_LEVEL_REWARD, {level: Number(arr[1]), type: 1});
             }
         }
     };
 
     /** 点击领取任务奖励 */
     onClickTaskReward(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
         let arr = custom.split('_');
         let taskInfo;
         if(arr[0] == 'daily'){
             taskInfo = this._activityData['day_tasks'][arr[1]];
             if(taskInfo.status == 1){
                 // 领取
                 AppControler.getInstance().reportClickEvent("activity_cardGod_10");
                 this._updateType = 2;
                 EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_TASK_REWARD, {id: taskInfo.id, type: 0});
             }else if(taskInfo.status == 0){
                 // 跳转
                if(GCache.User.isInRoom()){
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_jump });
                    return;
                }
                if(GCache.User.isInRoom()){
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_jump });
                    return;
                }
                AppControler.getInstance().reportClickEvent("activity_cardGod_9");
                JumpHelper.getInstance().jumpToViewByCode(taskInfo.jump_code, () => {
                    this.node.destroy();
                });
             }
         }else{
            taskInfo = this._activityData['week_tasks'][arr[1]];
            if(taskInfo.status == 1){
                // 领取
                AppControler.getInstance().reportClickEvent("activity_cardGod_13");
                this._updateType = 3;
                EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_TASK_REWARD, {id: taskInfo.id, type: 1});
            }else if(taskInfo.status == 0){
                // 跳转
                if(GCache.User.isInRoom()){
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_jump });
                    return;
                }
                AppControler.getInstance().reportClickEvent("activity_cardGod_12");
                JumpHelper.getInstance().jumpToViewByCode(taskInfo.jump_code, () => {
                    this.node.destroy();
                });
            }
         }
     };
 
     /** 点击支付 */
     onClickPay(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_cardGod_6");
        this.payOrder();
     };
 
     /** 一键领取经验奖励 */
     onClickGetAllLevel(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_cardGod_8");
        this._updateType = 1;
        EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_LEVEL_REWARD, {level: -1, type: 0});
     }
 
     /** 一键领取任务奖励 */
     onClickGetAllReward(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        if(this._currentTab == 2){
            AppControler.getInstance().reportClickEvent("activity_cardGod_11");
            this._updateType = 2;
            EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_TASK_REWARD, {id: -1, type: 0});
            return;
        }else if(this._currentTab == 3){
            AppControler.getInstance().reportClickEvent("activity_cardGod_14");
            this._updateType = 3;
            EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_TASK_REWARD, {id: -1, type: 1});
        }
     };
 
     /**
     * 点击规则按钮
     * @param event 
     */
     onClickRule(event: EventTouch) {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         this.ruleText.string = this._activityData.rule;
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
         this.ruleDialog.active = true;
         AppControler.getInstance().reportClickEvent("activity_cardGod_15");
     }
 
     /**
     * 点击关闭规则按钮
     * @param event 
     */
     onClickCloseRule(event: EventTouch) {
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
         this.ruleDialog.active = false;
     }
  
     /** 调起支付 */
     payOrder() {
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         let goodsId = Utils.number_valueOf(this._activityData.gid, 0);
         let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.CardGod, goodsId);
         if(payData){
             let payID = Utils.number_valueOf(payData['payID'], 0)
             if (payID <= 0) {
                 EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品支付方式，支付失败" });
                 return;
             }
             switch (payID) {
                 case GConstants.PayType.RMB: //rmb 1
                     GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.CardGod;
                     EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.CardGod, goodsId);
                     break;
                 default:
                     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:不支持的支付方式 code=" + payID });
                     break;
             }
         }else{
             EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品，支付失败" });
         }
     }
 
     /** 支付订单成功 */
     respPaySuccess(event, param){
         console.log('支付订单成功', param)
         if(param?.type == 23){
             EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "解锁成功" });
             // 更新页面
             this._updateType = 0;
             EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_CONFIG, null);
         }
     }
 
     /** 处理等级奖励显示的位置 */
     dealRewardShowPos(){
         if(Utils.table_isEmpty(this._activityData)){
             return;
         }
         // let headHeight = this.headerNode.getComponent(UITransform).height + 2;
         let itemWidth = this.rewardCloneNode.data.getComponent(UITransform).width + 2;
         let pos = itemWidth * (this._activityData.my_level - 2);
         this.rewardList.getComponent(ScrollView).scrollToOffset(new Vec2(pos, 0), 0);
     }
     
     /** 关闭 */
     onClickClose(event: EventTouch, custom: string) {
         EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
         AppControler.getInstance().reportClickEvent("activity_cardGod_16");
         this.node.destroy();
     };
 
     /** 销毁 */
     onDestroy() {
         this._activityData?.openCallBack();
         this.unscheduleAllCallbacks();
     };
 }