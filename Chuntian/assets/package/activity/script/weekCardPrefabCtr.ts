/**
 * Name = weekCardPrefabCtr
 * URL = db://assets/package/activity/scripts/weekCardPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, EventTouch, Label, Layout, Node, Sprite, SpriteAtlas, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
@ccclass('weekCardPrefabCtr')
@menu('prefab/activity/weekCardPrefabCtr')
export class weekCardPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "关闭按钮", type: Node })
    private closeBtn: Node | null = null;

    @property({ tooltip: "超值周卡节点", type: Node })
    private nodeCard1: Node | null = null;

    @property({ tooltip: "超值周卡未购买节点", type: Node })
    private nodeCard1Status0: Node | null = null;

    @property({ tooltip: "超值周卡已购买节点", type: Node })
    private nodeCard1Status1: Node | null = null;

    @property({ tooltip: "超值卡立得奖励数量", type: Node })
    private card1Count1: Node | null = null;

    @property({ tooltip: "超值卡每次奖励数量", type: Label })
    private card1Count2: Label | null = null;

    @property({ tooltip: "超值卡每次奖励数量", type: Label })
    private card1Count3: Label | null = null;

    @property({ tooltip: "超值卡总奖励数量", type: Label })
    private card1TotalCount: Label | null = null;

    @property({ tooltip: "超值卡按钮节点", type: Node })
    private card1Btns: Node | null = null;

    @property({ tooltip: "超值卡当天可领取次数", type: Label })
    private card1Remain1: Label | null = null;

    @property({ tooltip: "超值卡剩余天数", type: Label })
    private card1Remain2: Label | null = null;

    @property({ tooltip: "豪华周卡节点", type: Node })
    private nodeCard2: Node | null = null;

    @property({ tooltip: "豪华周卡未购买节点", type: Node })
    private nodeCard2Status0: Node | null = null;

    @property({ tooltip: "豪华周卡已购买节点", type: Node })
    private nodeCard2Status1: Node | null = null;

    @property({ tooltip: "豪华卡立得奖励数量", type: Node })
    private card2Count1: Node | null = null;

    @property({ tooltip: "豪华卡每次奖励数量", type: Label })
    private card2Count2: Label | null = null;

    @property({ tooltip: "豪华卡每次奖励数量", type: Label })
    private card2Count3: Label | null = null;

    @property({ tooltip: "豪华卡按钮节点", type: Node })
    private card2Btns: Node | null = null;

    @property({ tooltip: "豪华卡当天可领取次数", type: Label })
    private card2Remain1: Label | null = null;

    @property({ tooltip: "豪华卡总奖励数量", type: Label })
    private card2TotalCount: Label | null = null;

    @property({ tooltip: "豪华卡剩余天数", type: Label })
    private card2Remain2: Label | null = null;

    @property(SpriteAtlas)
	public atlas1: SpriteAtlas | null = null;

    @property(SpriteAtlas)
	public atlas2: SpriteAtlas | null = null;

   

    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_WEEKCARD_CONFIG]: "updateViewData",
        //rmb支付回调
        // [AppEvent.NET_FORWARD_REPORT_PAY_ORDER]: "respPayOrder",
        //支付成功回调
        [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",
    }

    // 活动数据
    private _activityData = null;


    onLoad() {
        // 上报打开活动来源
        let param = this.getComponent(DelegateComponent).getParams();
        let form = param?.form || ""
        if(form == 'suqare'){
            AppControler.getInstance().reportClickEvent("active_weekCard_6");
        }else{
            AppControler.getInstance().reportClickEvent("active_weekCard_7");
        }
        this.initView();
    };

    start() {
    };

    /** 初始化界面 */
    initView() {
        // 请求配置数据
        EventManager.dispatch(AppEvent.NET_REQ_WEEKCARD_CONFIG);
    };

    /** 更新界面 */
    updateViewData() {
        this._activityData = GCache.Activity.getWeekCardConf();
        if(Utils.table_isEmpty(this._activityData) || Utils.table_isEmpty(this._activityData['cfg'])){
            this.node.destroy();
            return;
        }
        if(this._activityData?.openCallBack){
            // 通知活动今日已经打开了
            this._activityData.openCallBack();
        }
        this.rederView();
    };

    // 渲染界面
    rederView() {
        let currentTime = new Date().getTime() / 1000;
        /** 设置周卡1数据 */
        let card1Data = this._activityData['cfg'][0];
        // 背景图片
        this.nodeCard1.active = true;
        this.nodeCard1.getComponent(SpriteLoad).setRemoteUrl(card1Data['appimg'], () => {});
        this.card1Btns.children.forEach((btn: Node) => {
            btn.active = false;
        })
        if(card1Data['status'] == 0 || (card1Data['status'] == 3)){
            // 未购买状态
            this.nodeCard1Status0.active = true;
            this.nodeCard1Status1.active = false;
            // 总奖励数
            this.card1TotalCount.string = this.setScoreFormat(card1Data['good_num'] + (card1Data['cycle'] * card1Data['num'] * card1Data['prop_num']));
            // 立得奖励
            // this.card1Count1.getChildByName('num').getComponent(Label).string = this.setScoreFormat(card1Data['good_num'], false);
            // this.card1Count1.getChildByName('wan').active = card1Data['good_num'] > 10000;
            this.createNumSprImg(this.card1Count1, {atlas: this.atlas1, str: this.setScoreFormat(card1Data['good_num'], true), prefix: ''});
            // 每次可领奖励数量
            this.card1Count2.string = this.setScoreFormat(card1Data['prop_num']);
            // 按钮状态
            if(card1Data['status'] == 0){
                let payBtn = this.card1Btns.getChildByName('payBtn');
                payBtn.getChildByName('Label').getComponent(Label).string = `${card1Data['good_price']}元`;
                payBtn.active = true;
            }else{
                // 已过期
                this.card1Btns.getChildByName('expireBtn').active = true;
            }
        }else if(card1Data['status'] == 1 || card1Data['status'] == 2){
            // 已购买状态
            this.nodeCard1Status0.active = false;
            this.nodeCard1Status1.active = true;
            // 每次可领奖励数量
            this.card1Count3.string = this.setScoreFormat(card1Data['prop_num']);
            // 当天可领取次数
            this.card1Remain1.string = `${card1Data['rcv_num']}/${card1Data['num']}`;
            // 剩余天数
            this.card1Remain2.string = String(Math.ceil((card1Data['expire_time'] - currentTime) / 86400));
            // 按钮状态
            if(card1Data['status'] == 1){
                // 有可领取次数
                this.card1Btns.getChildByName('getBtn').active = true;
            }else{
                // 无可领取次数
                this.card1Btns.getChildByName('gotBtn').active = true;
            }
        }

        /** 设置周卡2数据 */
        let card2Data = this._activityData['cfg'][1];
        // 背景图片
        this.nodeCard2.active = true;
        this.nodeCard2.getComponent(SpriteLoad).setRemoteUrl(card2Data['appimg'], () => {});
        this.card2Btns.children.forEach((btn: Node) => {
            btn.active = false;
        })
        if(card2Data['status'] == 0 || card2Data['status'] == 3){
            // 未购买状态
            this.nodeCard2Status0.active = true;
            this.nodeCard2Status1.active = false;
            // 总奖励数
            this.card2TotalCount.string = this.setScoreFormat(card2Data['good_num'] + (card2Data['cycle'] * card2Data['num'] * card2Data['prop_num']));
            // 立得奖励
            // this.card2Count1.getChildByName('num').getComponent(Label).string = this.setScoreFormat(card2Data['good_num'], false);
            // this.card2Count1.getChildByName('wan').active = card2Data['good_num'] > 10000;
            this.createNumSprImg(this.card2Count1, {atlas: this.atlas2, str: this.setScoreFormat(card2Data['good_num'], true), prefix: ''});
            // 每次可领奖励数量
            this.card2Count2.string = this.setScoreFormat(card2Data['prop_num']);
            // 按钮状态
            if(card2Data['status'] == 0){
                let payBtn = this.card2Btns.getChildByName('payBtn');
                payBtn.getChildByName('Label').getComponent(Label).string = `${card2Data['good_price']}元`;
                payBtn.active = true;
            }else{
                // 已过期
                this.card2Btns.getChildByName('expireBtn').active = true;
            }
        }else if(card2Data['status'] == 1 || card2Data['status'] == 2){
            // 已购买状态
            this.nodeCard2Status0.active = false;
            this.nodeCard2Status1.active = true;
            // 每次可领奖励数量
            this.card2Count3.string = this.setScoreFormat(card2Data['prop_num']);
            // 当天可领取次数
            this.card2Remain1.string = `${card2Data['rcv_num']}/${card2Data['num']}`;
            // 剩余天数
            this.card2Remain2.string = String(Math.ceil((card2Data['expire_time'] - currentTime) / 86400));
            // 按钮状态
            if(card2Data['status'] == 1){
                // 有可领取次数
                this.card2Btns.getChildByName('getBtn').active = true;
            }else{
                // 无可领取次数
                this.card2Btns.getChildByName('gotBtn').active = true;
            }
        }
    }

    // 设置数量格式,保留一位小数
    setScoreFormat(score: number, defalutWan: boolean=false) {
        let text = '0';
        if(score > 10000 || defalutWan){
            let a = Math.floor(score / 10000);
            let b = Math.floor((score % 10000) / Math.pow(10, 3));
            if (score % 10000 == 0) {
                text = `${a}万`
            } else {
                text = `${a}.${b}万`
            }
        }else{
            text = String(score);
        }
        return text;
    }

    /** 点击支付 */
    onClickPay(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("active_weekCard_" + custom);
        this.payOrder(Number(custom) - 1);
    };

    /** 点击领取 */
    onClickReward(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("active_weekCard_" + (2 + Number(custom)));
        let id = this._activityData['cfg'][Number(custom) - 1]['id'];
        EventManager.dispatch(AppEvent.NET_REQ_WEEKCARD_REWARD, {id: id});
    };

    /** 调起支付 */
    payOrder(idx) {
        let {payData, goodsId} = this.getPayInfo(idx)
        console.log("paydata:", payData)
        if(payData){
            let payID = Utils.number_valueOf(payData['payID'], 0)
            if (payID <= 0) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品支付方式，支付失败" });
                return;
            }
            switch (payID) {
                case GConstants.PayType.RMB: //rmb 1
                    GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.WeekCard;
                    EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.WeekCard, goodsId);
                    break;
                default:
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:不支持的支付方式 code=" + payID });
                    break;
            }
        }else{
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品，支付失败" });
        }
    }

    /** 获得当前要支付的商品数据 */
    getPayInfo(idx){
        let data = this._activityData['cfg'][idx];
        let goodsId = Utils.number_valueOf(data.gid, 0);
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.WeekCard, goodsId);
        return {payData, goodsId};
    }

    /** 支付订单成功 */
    respPaySuccess(event, param){
        console.log('支付订单成功', param)
        if(param?.type == 19){
            // 重新请求活动数据
            EventManager.dispatch(AppEvent.NET_REQ_WEEKCARD_CONFIG);
        }
        // // 重新请求活动数据
        // EventManager.dispatch(AppEvent.NET_REQ_WEEKCARD_CONFIG);
    }

    /** 支付订单返回 */
    respPayOrder(event, isSuccess, respData, reqData) {
        console.log("respPayOrder:weekCard", isSuccess, respData, reqData)
        if (isSuccess == false) {
            console.log("respPayOrder:weekCard return", GCache.CurrowPaySceneType, GConstants.GoodsListID.WeekCard)
            return;
        }
        // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "购买成功"});
        // 重新请求活动数据
        EventManager.dispatch(AppEvent.NET_REQ_WEEKCARD_CONFIG);
    }
    
    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        // 直接关闭页面
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("active_weekCard_5");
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