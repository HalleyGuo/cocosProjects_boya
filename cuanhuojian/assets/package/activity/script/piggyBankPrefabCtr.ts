/**
 * Name = piggyBankPrefabCtr
 * URL = db://assets/package/activity/scripts/piggyBankPrefabCtr.ts
 * Time = Tue May 07 2024 19:53:22 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 存钱罐活动，
 *  准备后： 按钮置灰
    准备前：可以购买
    游戏结束到准备前：可以购买
 */

import { Button, Color, EventTouch, Label, Layout, Node, RichText, Sprite, SpriteAtlas, _decorator } from 'cc';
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
 
@ccclass('piggyBankPrefabCtr')
@menu('prefab/activity/piggyBankPrefabCtr')
export class piggyBankPrefabCtr extends BaseComponent {

    @property({ tooltip: "关闭按钮", type: Node })
    private closeBtn: Node | null = null;
    @property({ tooltip: "规则按钮", type: Node })
    private ruleBtn: Node | null = null;
    @property({ tooltip: "气泡节点", type: Node })
    private bubbleNode: Node | null = null;
    @property({ tooltip: "气泡内容", type: RichText })
    private bubbleText: RichText | null = null;
    @property({ tooltip: "存钱罐状态一节点", type: Node })
    private status1Node: Node | null = null;
    @property({ tooltip: "存钱罐状态二节点", type: Node })
    private status2Node: Node | null = null;
    @property({ tooltip: "银币数量节点", type: Node })
    private ybNode: Node | null = null;
    @property({ tooltip: "支付按钮", type: Node })
    private payBtn: Node | null = null;
    @property({ tooltip: "原价", type: Node })
    private originPrice: Node | null = null;
    @property({ tooltip: "现价", type: Label })
    private price: Label | null = null;
    @property({ tooltip: "图集", type: SpriteAtlas })
    private imageAsset: SpriteAtlas | null = null;

    TEXT = {
        0: '<color=#ffffff>再累计</color><color=#ffef99>@</color><color=#ffffff>银币\n即可开启！</color>',
        1: '<color=#ffffff>再累计</color><color=#ffef99>@</color><color=#ffffff>银币\n即可存满！</color>',
        2: '<color=#ffef99>已存满\n快开启吧</color>',
        3: '<color=#ffef99>明日再来吧</color>',
    }

    // 定义需要监听的事件
    event_defents = {
        // 活动数据更新
        [AppEvent.UPDATE_PIGGY_BANK_CONFIG]: "updateView",
        // 支付成功回调
        [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",
    }

    _data = null;

    onLoad() {
        // 上报打开活动来源
        let param = this.getComponent(DelegateComponent).getParams();
        let form = param?.from || ""
        if(form == 'suqare'){
            AppControler.getInstance().reportClickEvent("activity_piggyBank_6");
        }else if(form == 'actEntrance'){
            AppControler.getInstance().reportClickEvent("activity_piggyBank_7");
        }
        EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG);
    };


    start() {
        AppControler.getInstance().reportClickEvent("activity_piggyBank_1");
    };

    /** 更新界面 */
    updateView() {
        this._data = GCache.Activity.getPiggyBankConf();
        if(Utils.table_isEmpty(this._data)){
            PopupController.getInstance().onCloseView("", UIID.PiggyBankPrefab);
            return;
        }
        if(this._data?.openCallBack){
            // 通知活动今日已经打开了
            this._data.openCallBack();
        }

        // 设置银币数量
        this.createNumSprImg(this.ybNode, {atlas: this.imageAsset, str: this.setScoreFormat(this._data.money), prefix: "num_"});

        // 根据状态设置界面 0：未开启  1:已存钱但未满足开启条件  2:满足开启条件  3:已存满  4:所有档位已充完
        let status = this._data.status; 
        if(status == 0){
            this.status1Node.active = false;
            this.status2Node.active = false;
            this.bubbleText.string = this.TEXT[0].replace("@", this.setScoreFormat(this._data.need_money));
            Utils.setGray(this.payBtn, true);
            this.price.string = `${ this._data.good_price }元`;
            this.payBtn.getComponents(Button)[0].interactable = false;
            this.originPrice.active = false;
            // 设置银币数量
            this.createNumSprImg(this.ybNode, {atlas: this.imageAsset, str: '0', prefix: "num_"});
        }else if(status == 1){
            this.status1Node.active = true;
            this.status2Node.active = false;
            this.bubbleText.string = this.TEXT[0].replace("@", this.setScoreFormat(this._data.need_money - this._data.money));
            Utils.setGray(this.payBtn, true);
            this.price.string = `${ this._data.good_price }元`;
            this.payBtn.getComponents(Button)[0].interactable = false;
            this.originPrice.active = false;
            // 设置银币数量
            this.createNumSprImg(this.ybNode, {atlas: this.imageAsset, str: this.setScoreFormat(this._data.money), prefix: "num_"});
        }else if(status == 2){
            this.status1Node.active = true;
            this.status2Node.active = false;
            this.bubbleText.string = this.TEXT[1].replace("@", this.setScoreFormat(this._data.total_money - this._data.money));
            Utils.setGray(this.payBtn, false);
            this.price.string = `${ this._data.good_price }元`;
            this.payBtn.getComponents(Button)[0].interactable = true;
            this.originPrice.getComponent(Label).string = `原价：${Math.floor(this._data.money / 10000 * 10) / 10}元`;
            this.originPrice.active = true;
            // 设置银币数量
            this.createNumSprImg(this.ybNode, {atlas: this.imageAsset, str: this.setScoreFormat(this._data.money), prefix: "num_"});
        }else if(status == 3){
            this.status1Node.active = false;
            this.status2Node.active = true;
            this.bubbleText.string = this.TEXT[2];
            Utils.setGray(this.payBtn, false);
            this.price.string = `${ this._data.good_price }元`;
            this.payBtn.getComponents(Button)[0].interactable = true;
            this.originPrice.getComponent(Label).string = `原价：${Math.floor(this._data.money / 10000 * 10) / 10}元`;
            this.originPrice.active = true;
            // 设置银币数量
            this.createNumSprImg(this.ybNode, {atlas: this.imageAsset, str: this.setScoreFormat(this._data.money), prefix: "num_"});
        }else if(status == 4){
            this.status1Node.active = false;
            this.status2Node.active = false;
            this.bubbleText.string = this.TEXT[3];
            this.price.string = `今日已售罄`;
            Utils.setGray(this.payBtn, true);
            this.payBtn.getComponents(Button)[0].interactable = false;
            this.originPrice.active = false;
            // 设置银币数量
            this.createNumSprImg(this.ybNode, {atlas: this.imageAsset, str: '0', prefix: "num_"});
        }
    };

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

    /** 创建数字图片集合 */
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

    /** 点击支付 */
    onClickPay(event: EventTouch, custom: string) {
        if(Utils.table_isEmpty(this._data)){
            EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PiggyBankPrefab);
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        let roomState = GCache.Desk?.getRoomStates();
        if(roomState >= 2 && roomState <= 4){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "游戏准备后，不可购买" });
            return;
        }
        // if(GCache.Desk?.isPlayIng()){
        //     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "游戏准备后，不可购买" });
        //     return;
        // }
        AppControler.getInstance().reportClickEvent("activity_piggyBank_2");
        if(this._data && (this._data.status == 2 || this._data.status == 3)){
            this.payOrder();
        }
    };

    /** 调起支付 */
    payOrder() {
        let goodsId = Utils.number_valueOf(this._data.gid, 0);
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.PiggyBankNew, goodsId);
        if(payData){
            let payID = Utils.number_valueOf(payData['payID'], 0)
            if (payID <= 0) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品支付方式，支付失败" });
                return;
            }
            switch (payID) {
                case GConstants.PayType.RMB: //rmb 1
                    GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.PiggyBank;
                    EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.PiggyBankNew, goodsId);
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
        if(param?.type == 25){
            AppControler.getInstance().reportClickEvent("activity_piggyBank_3");
            EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG, null);
        }
    }

    /** 规则按钮 */
    onClickRule(event: EventTouch, custom: string) {
        let param = {
            title: '规则说明',
            txt_desc: this._data?.rule, //正文内容
            notshowClose: false,
            alignLeftTop: true,
        }
        AppControler.getInstance().reportClickEvent("activity_piggyBank_4");
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param);
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        AppControler.getInstance().reportClickEvent("activity_piggyBank_5");
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
    };
}