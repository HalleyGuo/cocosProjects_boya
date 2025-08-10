/**
 * Name = cashCowPrefabCtr
 * URL = db://assets/package/activity/scripts/cashCowPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, Button, Color, EventTouch, Label, Layout, Node, sp, Sprite, SpriteAtlas, tween, Vec3 } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('cashCowPrefabCtr')
@menu('prefab/activity/cashCowPrefabCtr')
export class cashCowPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "关闭按钮", type: Node })
    private closeBtn: Node | null = null;

    @property({ tooltip: "背景1", type: Node })
    private bg1: Node | null = null;

    @property({ tooltip: "背景2", type: Node })
    private bg2: Node | null = null;

    @property({ tooltip: "动画节点", type: Node })
    private animNode: Node | null = null;

    @property({ tooltip: "折扣比例节点", type: Label })
    private discountNode: Label | null = null;

    @property({ tooltip: "银币数量节点", type: Node })
    private ybNode: Node | null = null;

    @property({ tooltip: "摇一摇文案", type: Label })
    private lotteryText: Label | null = null;
   
    @property({ tooltip: "摇一摇按钮", type: Node })
    private lotteryBtn: Node | null = null;

    @property({ tooltip: "购买按钮", type: Node })
    private payBtn: Node | null = null;

    @property({ tooltip: "放弃按钮", type: Node })
    private giveUpBtn: Node | null = null;

    @property({ tooltip: "原价文本", type: Label })
    private originPrice: Label | null = null;

    @property({ tooltip: "现价文本", type: Label })
    private currentPrice: Label | null = null;

    @property({ tooltip: "限制文本", type: Label })
    private limitText: Label | null = null;

    @property({ tooltip: "活动规则弹窗", type: Node })
    private ruleDialog: Node | null = null;

    @property({ tooltip: "活动规则内容", type: Label })
    private ruleText: Label | null = null;

    @property({ tooltip: "最低折扣文字", type: Node })
    private minNode: Node | null = null;

    // 假设你在组件类里定义了一个 Tween 引用
    private tweenHandle = null;

    @property(SpriteAtlas)
	public atlas: SpriteAtlas | null = null;

    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_CASH_COW_CONFIG]: "updateViewData",
        // 支付成功回调
        [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",
        // 监听关闭恭喜获得弹窗
        [AppEvent.CLOSE_GXHD_DIALOG]: "onCloseGxhdDialog",
    }

    // 活动数据
    private _activityData = null;
    // 当前操作
    private _currentStatus = -1;  // 1:初始页面 2:结果页面 3:放弃后回到首页
    // 是否上报过了
    private _reported = false;
    // 是否支付成功
    private _paySucc = false;
    
    onLoad() {
        // 上报打开活动来源
        let param = this.getComponent(DelegateComponent).getParams();
        let from = param?.from || ""
        if(from == 'suqare'){
            AppControler.getInstance().reportClickEvent("activity_cashCow_1");
        }
        this.initView();
    };

    start() {
        
    };

    /** 初始化界面 */
    initView() {
        this.node.active = false;
        AppControler.getInstance().reportClickEvent("activity_cashCow_3");
        if(this._activityData?.openCallBack){
            // 通知活动今日已经打开了
            this._activityData.openCallBack();
        }
        
        // 请求配置数据
        EventManager.dispatch(AppEvent.NET_REQ_CASH_COW_CONFIG, {refresh : 0});
    };

    /** 更新界面 */
    updateViewData() {
        this._activityData = GCache.Activity.getCashCowConf();
        if(Utils.table_isEmpty(this._activityData)){
            this.node.destroy();
            return;
        }
        if(this._activityData?.openCallBack){
            // 通知活动今日已经打开了
            this._activityData.openCallBack();
        }
        this.renderView();
    };

    // 渲染首页界面
    renderView() {
        if(!Utils.table_isEmpty(this._activityData.goods)){
            this.renderResultView();
        }else{
            this._currentStatus = 1;
            this.renderInitView();
            this.bg1.active = true;
            this.bg2.active = false;
        }
    }

    renderInitView() {
        // 免费摇/玩牌摇 提示文案
        if(this._activityData.extra > 0){
            this.lotteryText.string =  `剩余摇奖${this._activityData.extra}次`;
            Utils.setGray(this.lotteryBtn, false);
            this.lotteryBtn.getComponent(Button).interactable = true;
        }else{
            this.lotteryText.string =  `再对局${this._activityData.pokerNum - this._activityData.play_num}局可以摇奖1次`;
            Utils.setGray(this.lotteryBtn, true);
            this.lotteryBtn.getComponent(Button).interactable = false;
        }
        this.node.active = true;
    }

    // 渲染抽奖结果页面
    renderResultView() {
        // 设置摇出的银币数量
        this.createNumSprImg(this.ybNode, {atlas: this.atlas, str: this.setScoreFormat(this._activityData.total), prefix: 'num_'});
        // 设置加赠比例文案
        this.discountNode.string = `${(this._activityData.discount * 10).toFixed(1)}折`;
        if(this._activityData.discount <= this._activityData.min_discount){
            // 当前是最低折扣
            this.minNode.active = true;
            this.discountNode.node.setPosition(-1, 5);
        }else{
            this.minNode.active = false;
            this.discountNode.node.setPosition(-8.5, -7);
        }
        // 设置原价
        this.originPrice.string = `原价${Number(this._activityData.goods.original_price == 0 ? this._activityData.total / 10000 : this._activityData.goods.original_price)}元`;
        // 设置现价
        this.currentPrice.string = `${Number(this._activityData.goods.item_price)}元购买`;
        // 倒计时
        this.setCountDown();
        if(this._currentStatus == -1){
            this.bg1.active = false;
            this.bg2.active = true;
        }
    }

    // 设置倒计时
    setCountDown(){
        Utils.setGray(this.payBtn, false);
        this.payBtn.getComponent(Button).interactable = true;
        let remainTime = this._activityData.shake_end - Utils.time();
        this.countDown(remainTime, ()=>{
            this.limitText.string = `已过期，请重摇`;
            Utils.setGray(this.payBtn, true);
            // this.payBtn.getComponent(Button).interactable = false;
        })
    }

    // 摇钱树动画
    discountAnim(){
        this._currentStatus = 2;
        let spComp = this.animNode.getComponent(sp.Skeleton);
        this.bg1.active = false;
        this.animNode.active = true;
        spComp.setAnimation(0, "animation2", false);
        // spComp.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {});
        this._stopTween();
        this.scheduleOnce(()=>{
            this.animNode.active = false;
            this.bg2.setScale(0.6, 0.6, 0.6);
            this.bg2.active = true;
            this.tweenHandle = tween(this.bg2.scale).to( 0.3, new Vec3(1, 1, 1), {
                onUpdate : (target:Vec3, ratio:number)=>{
                    this.node.scale = target;
                }
            }).start();
            if(!this._reported){
                AppControler.getInstance().reportClickEvent("activity_cashCow_5");
                this._reported = true;
            }
        }, 2.5)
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

    /** 点击支付 */
    onClickPay(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        let currentTime = Utils.time();
        // 倒计时间到，点击无效
        if(this._activityData.shake_end - currentTime <= 0){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "已过期，请重摇" });
            return;
        }
        if(this._activityData.etime - currentTime <= 0){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "活动已过期" });
            this.node.destroy();
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_cashCow_7");
        this.payOrder();
    };

    /** 点击放弃 */
    onClickGiveUp(event: EventTouch, custom: string) {
        this._currentStatus = 3;
        this.unscheduleAllCallbacks();
        EventManager.dispatch(AppEvent.NET_REQ_CASH_COW_CONFIG, {refresh : 2});
        AppControler.getInstance().reportClickEvent("activity_cashCow_6");
    }

    /** 点击摇一摇 */
    onClickLottery(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_cashCow_2");
        this._currentStatus = 2;
        // 请求配置数据
        EventManager.dispatch(AppEvent.NET_REQ_CASH_COW_CONFIG, {refresh : 1});
        this.discountAnim();
    };

    /**
    * 点击规则按钮
    * @param event 
    */
    onClickRule(event: EventTouch) {
        // this.ruleText.string = this._activityData.rule;
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        // this.ruleDialog.active = true;
        AppControler.getInstance().reportClickEvent("activity_cashCow_4");

        let param = {
            title: '规则说明',
            txt_desc: this._activityData?.rule, //正文内容
            notshowClose: false,
            alignLeftTop: true,
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param);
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
        let goodsId = Utils.number_valueOf(this._activityData.goods.item_id, 0);
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.CashCow, goodsId);
        if(payData){
            let payID = Utils.number_valueOf(payData['payID'], 0)
            if (payID <= 0) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品支付方式，支付失败" });
                return;
            }
            switch (payID) {
                case GConstants.PayType.RMB: //rmb 1
                    GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.CashCow;
                    EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.CashCow, goodsId);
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
        if(param?.type == 22){
            this._paySucc = true;
        }
    }

    /** 监听关闭弹窗，更新数据 */
    onCloseGxhdDialog(){
        if(this._paySucc){
            this._paySucc = false;
            this._currentStatus = 3;
            this.unscheduleAllCallbacks();
            EventManager.dispatch(AppEvent.NET_REQ_CASH_COW_CONFIG, {refresh : 2});
        }
    }
    
    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        if(this.animNode.active){
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_lucklySilver_3");
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
        this._stopTween();
        this.unscheduleAllCallbacks();
    };

    createNumSprImg(parent: Node, param:{atlas: SpriteAtlas, str: string, prefix?:string, color?: Color, diff?: number}) {
		parent.removeAllChildren();
		let numList = String(param.str).split("");
		if(parent.getComponent(Layout) && param.diff){
			parent.getComponent(Layout).spacingX = param.diff; // 设置间隔
		}
		for (let i = 0; i < numList.length; i++) {
			if(numList[i] == ","){
				numList[i] = "dou";
			}else if(numList[i] == "."){
				numList[i] = "dian";
			}else if(numList[i] == "万"){
				numList[i] = "wan";
			}
			let prefix = param.prefix || ""  	//精灵帧名字前缀。如果名字为 "win_1"，"win_2"等，则prefix为"win_"
			let sprNode = Utils.create_2DSprite(param.atlas.getSpriteFrame(prefix + numList[i]), numList[i]);
			// 设置颜色
			if(param.color){
				sprNode.getComponent(Sprite).color = param.color;
			}
			parent.addChild(sprNode);
		}
	};

    countDown(time: number, callBack) {
        // this.unscheduleAllCallbacks();
        this.formatStr(time);
        if(time > 0){
            this.schedule(()=>{
                time--;
                this.formatStr(time);
                if(time <= 0){
                    this.unscheduleAllCallbacks();
                    callBack && callBack();
                }
            }, 1)
        }
    }

    formatStr(time){
        let minutes = Math.floor(time / 60);
        let minutesStr = minutes < 10 ? "0" + minutes : minutes;
        let seconds = time % 60;
        let secondsStr = seconds < 10 ? "0" + seconds : seconds;
        this.limitText.string =  `限时抢购 ${minutesStr}:${secondsStr}`;
    }

    _stopTween(){
        // 在需要停止时调用 stop 方法
        if (this.tweenHandle) {
            this.tweenHandle.stop();
            this.tweenHandle = null;  // 可选：清理引用
        }
    }
}