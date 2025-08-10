/**
 * Name = lucklySilverPrefabCtr
 * URL = db://assets/package/activity/scripts/lucklySilverPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, Color, EventTouch, Label, Layout, Node, sp, Sprite, SpriteAtlas, tween, Vec3 } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
@ccclass('lucklySilverPrefabCtr')
@menu('prefab/activity/lucklySilverPrefabCtr')
export class lucklySilverPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "关闭按钮", type: Node })
    private closeBtn: Node | null = null;

    @property({ tooltip: "背景", type: Node })
    private dialogNode: Node | null = null;

    @property({ tooltip: "折扣比例节点", type: Node })
    private discountNode: Node | null = null;

    @property({ tooltip: "最低折扣节点", type: Node })
    private lowestDiscountNode: Node | null = null;

    @property({ tooltip: "最低折扣动画节点", type: Node })
    private lowestDiscountAnim: Node | null = null;

    @property({ tooltip: "银币数量节点", type: Node })
    private ybNode: Node | null = null;

    @property({ tooltip: "原价节点", type: Node })
    private yjNode: Node | null = null;

    @property({ tooltip: "原价1节点", type: Label })
    private yjNode1: Label | null = null;

    @property({ tooltip: "原价2节点", type: Label })
    private yjNode2: Label | null = null;

    @property({ tooltip: "现价节点", type: Node })
    private xjNode: Node | null = null;

    @property({ tooltip: "现价1节点", type: Label })
    private xjNode1: Label | null = null;

    @property({ tooltip: "现价2节点", type: Label })
    private xjNode2: Label | null = null;

    @property({ tooltip: "抽取折扣按钮", type: Node })
    private lotteryBtn: Node | null = null;

    @property({ tooltip: "购买按钮", type: Node })
    private payBtn: Node | null = null;

    @property({ tooltip: "已购买按钮", type: Node })
    private gotBtn: Node | null = null;

    @property({ tooltip: "每日限购文本", type: Label })
    private limitText: Label | null = null;

    @property(SpriteAtlas)
	public atlas: SpriteAtlas | null = null;

    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_LUCKLY_SILVER_CONFIG]: "updateViewData",
        //支付成功回调
        [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",
    }

    // 活动数据
    private _activityData = null;
    // 上次原价
    private _oldOriginPrice = null;
    // 上次折扣价
    private _oldDiscountPrice = null;
    // 是否在动画中
    private _animing = false;
    // 是否显示价格动画  每次打开第一次不显示
    private _showPriceAnim = false;  


    onLoad() {
        // 上报打开活动来源
        let param = this.getComponent(DelegateComponent).getParams();
        let from = param?.from || ""
        if(from == 'suqare'){
            AppControler.getInstance().reportClickEvent("activity_lucklySilver_1");
        }else{
            AppControler.getInstance().reportClickEvent("activity_lucklySilver_2");
        }
        this.initView();
    };

    start() {
        
    };

    /** 初始化界面 */
    initView() {
        this.node.active = false;
        AppControler.getInstance().reportClickEvent("activity_lucklySilver_5");
        if(this._activityData?.openCallBack){
            // 通知活动今日已经打开了
            this._activityData.openCallBack();
        }
        
        // 请求配置数据
        EventManager.dispatch(AppEvent.NET_REQ_LUCKLY_SILVER_CONFIG, {refresh : 0});
    };

    /** 更新界面 */
    updateViewData() {
        this._activityData = GCache.Activity.getLucklySilverConf();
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

    // 渲染界面
    renderView() {
        // 设置背景图
        // this.dialogNode.getComponent(SpriteLoad).setRemoteUrl(this._activityData['wxbg'], () => {});
        // 设置折扣
        this.createNumSprImg(this.discountNode, {atlas: this.atlas, str: (this._activityData.discount * 10).toFixed(1), prefix: 'num_'});
        // 设置银币数量
        this.createNumSprImg(this.ybNode, {atlas: this.atlas, str: this.setScoreFormat(this._activityData.total), prefix: 'num_'});
        // 是否是最低折扣
        this.showLowestDiscountAnim();
        // 设置价格
        this.setPrice();
        // 价格动画
        this.discountAnim();
        // 设置按钮状态
        this.setBtnState();
        // 限购文本
        this.limitText.string = this._activityData.limit ? `该档每日限购${this._activityData.limit}次` : ``;
        this._showPriceAnim = true;
        this.node.active = true;
    }

    // 最低折扣动画
    showLowestDiscountAnim(){
        if(this._activityData.discount == this._activityData.min_discount){
            AppControler.getInstance().reportClickEvent("activity_lucklySilver_7");
            this.lowestDiscountNode.active = false;
            this.lowestDiscountAnim.active = true;
            this.lowestDiscountAnim.getComponent(sp.Skeleton).setAnimation(0, "defalut", true);
            let spine = this.lowestDiscountAnim.getComponent(sp.Skeleton);
            spine.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
                this.lowestDiscountNode.active = true;
                this.lowestDiscountAnim.active = false;
            });
        }else{
            this.lowestDiscountNode.active = false;
            this.lowestDiscountAnim.active = false;
        }
    }

    // 设置价格
    setPrice(){
        // 设置原价
        let originPrice = Number(this._activityData.total / 10000).toFixed(1);
        if(this._oldOriginPrice){
            this.yjNode2.string = this._oldOriginPrice; // 旧价格
            let pos1 = this.yjNode.position
            this.yjNode.setPosition(pos1.x, 0);
            this.yjNode1.string = originPrice; // 新价格
            this._oldOriginPrice = originPrice;
        }else{
            this._oldOriginPrice = originPrice;
            this.yjNode1.string = this._oldOriginPrice;
            this.yjNode2.string = this._oldOriginPrice;
        }
        
        // 设置现价
        if(this._oldDiscountPrice){
            this.xjNode2.string = this._oldDiscountPrice; // 旧价格
            let pos2 = this.xjNode.position
            this.xjNode.setPosition(pos2.x, 0);
            this.xjNode1.string = (Number(this._activityData.goods.item_price)).toFixed(1); // 新价格
            this._oldDiscountPrice = (Number(this._activityData.goods.item_price)).toFixed(1);
        }else{
            this._oldDiscountPrice = (Number(this._activityData.goods.item_price)).toFixed(1);
            this.xjNode1.string = this._oldDiscountPrice;
            this.xjNode2.string = this._oldDiscountPrice;
        }
        
    }

    // 设置按钮状态
    setBtnState(){
        this.lotteryBtn.active = true;
        if(this._activityData.buy_num >= this._activityData.limit){
            // 该礼包已购买达到限制
            this.payBtn.active = false;
            this.gotBtn.active = true;
        }else{
            this.payBtn.active = true;
            this.gotBtn.active = false;
        }
    }

    // 折扣动画
    discountAnim(){
        if(this._showPriceAnim){
            this._animing = true;
            let tweenDuration: number = 1.0;
            // 原价动画
            let pos1 = this.yjNode.position
            this.yjNode.setPosition(pos1.x, 0);
            tween(this.yjNode.position).to( tweenDuration, new Vec3(pos1.x, -62 , 0), {
                onUpdate : (target:Vec3, ratio:number)=>{
                    if(this.yjNode && this.yjNode.isValid){
                        this.yjNode.position = target;
                    }
                }
            }).start();
            // 现价动画
            let pos2 = this.xjNode.position
            this.xjNode.setPosition(pos2.x, 0);
            tween(this.xjNode.position).to( tweenDuration, new Vec3(pos2.x, -62 , 0), {
                onUpdate : (target:Vec3, ratio:number)=>{
                    if(this.xjNode && this.xjNode.isValid){
                        this.xjNode.position = target;
                    }
                }
            }).call( ()=>{
                console.log("折扣动画 call");
                this._animing = false;
            }).start();
        }
        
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
                text = showUnit ? `${a}.${b}万` : `${a}.${b}`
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
        if(this._animing){
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_lucklySilver_6");
        this.payOrder();
    };

    /** 点击重新抽取折扣 */
    onClickLottery(event: EventTouch, custom: string) {
        if(this._animing){
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_lucklySilver_4");
        // 请求配置数据
        EventManager.dispatch(AppEvent.NET_REQ_LUCKLY_SILVER_CONFIG, {refresh : 1});
    };

    /** 调起支付 */
    payOrder() {
        let goodsId = Utils.number_valueOf(this._activityData.goods.item_id, 0);
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.LucklySilver, goodsId);
        if(payData){
            let payID = Utils.number_valueOf(payData['payID'], 0)
            if (payID <= 0) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品支付方式，支付失败" });
                return;
            }
            switch (payID) {
                case GConstants.PayType.RMB: //rmb 1
                    GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.LucklySilver;
                    EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.LucklySilver, goodsId);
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
        if(param?.type == 21){
            // 判断购买次数是否到达上限
            if(this._activityData.buy_num + 1 >= this._activityData.limit){
                this.payBtn.active = false;
                this.gotBtn.active = true;
            }else{
                // 否则，已购买数量+1
                this._activityData.buy_num += 1;
            }
        }
    }
    
    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        // 直接关闭页面
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_lucklySilver_3");
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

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
	}
}