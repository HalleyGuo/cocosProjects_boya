
import { EventTouch, Label, Node, Sprite, SpriteFrame, _decorator } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';

const { ccclass, property, menu } = _decorator;

/**
 * 新手好礼、首次礼包模块
 * Name = giftFirstPayPrefabCtr
 * URL = db://assets/package/activity/script/giftFirstPayPrefabCtr.ts
 * Time = Tue Aug 01 2023 16:31:29 GMT+0800 (中国标准时间)
 * Author = flychenliuwang
 *
 * Life: onLoad-->onInitModuleEvent-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */
@ccclass('giftFirstPayPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/activity/giftFirstPayPrefabCtr')
export class giftFirstPayPrefabCtr extends BaseComponent {

    @property({ tooltip: "背景", type: Node })
    private bgNode: Node | null = null;

    @property({ tooltip: "购买按钮", type: Node })
    private buyBtn: Node | null = null;

    @property({ tooltip: "购买类型图标", type: Sprite })
    private icon: Sprite | null = null;

    @property({ tooltip: "购买文案", type: Label })
    private buy_tx: Label | null = null;

    @property({ tooltip: "分享图标", type: SpriteFrame })
    private tagShareFrame: SpriteFrame | null = null;

    @property({ tooltip: "视频图标", type: SpriteFrame })
    private tagVedioFrame: SpriteFrame | null = null;

    @property({ tooltip: "第一个商品文字", type: Label })
    private topText: Label | null = null;

    @property({ tooltip: "第二个商品文字", type: Label })
    private bottomText: Label | null = null;

    /** 首充配置 */
    private _firstPayConf = null;

    private goodsId = 0; // 支付商品id
    private cur_payID = 0; // 支付方式

    /** override 初始化模块事件 */
    protected onInitModuleEvent() {
        //首充数据更新则更新界面
        this.addModelListener(AppEvent.ACTIVITY_UPDATE_FIRSTPAY_CONF, this.updateView);
        /** 请求分享领奖返回 */
        this.addModelListener(AppEvent.NET_RESP_SHARE_AWARD, this.respShareAndAdsAward);
        /** 请求看视频领奖返回 */
        this.addModelListener(AppEvent.NET_RESP_ADS_AWARD, this.respShareAndAdsAward);
        //rmb支付回调
        // this.addModelListener(AppEvent.NET_FORWARD_REPORT_PAY_ORDER, this.respPayOrder);
        //支付成功回调
        this.addModelListener(AppEvent.NOTIFY_PAY_SUCCESS, this.respPaySuccess);
    };

    onLoad() {
        this.initView();
        this.detailData();
        this.updateView();
        //请求限时折扣配置数据
        EventManager.dispatch(AppEvent.NET_REQ_FIRST_PAY_CONFIG);
    };

    /** 处理数据 */
    detailData() {
        this._firstPayConf = GCache.Activity.getFirstPayPackage();
        // if(this._firstPayConf.openCallBack){
        //     this._firstPayConf.openCallBack(); // 通知活动今日已经打开了
        // }
    }

    start() {

    };

    /** 初始化界面 */
    initView() {
        this.buyBtn.active = false;

    };

    /** 更新界面 */
    updateView() {
        this.detailData();
        console.log("数据更新了", this._firstPayConf)
        if (Utils.table_isEmpty(this._firstPayConf?.giftpack)) {
            this.buyBtn.active = false;
            // AppControler.getInstance().showToast("该礼包已领取！")
            this.scheduleOnce(() => {
                this.node.destroy();
            });
            return;
        }
        let giftpack = this._firstPayConf.giftpack
        this.topText.string = giftpack[0].gnum+giftpack[0].gname;
        this.bottomText.string = giftpack[1].gnum+giftpack[1].gname;
        this.refreshImageBgAndButton();
        this.buyBtn.active = true;
    };

    //更新背景
    refreshImageBgAndButton() {
        this.updatePayBtnStatus();
    }

    updatePayBtnStatus(){
        let goodsId = Utils.number_valueOf(this._firstPayConf['gid'], 0)
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.GiftPack, goodsId);
        let payID = Utils.number_valueOf(payData['payID'], null)
        this.cur_payID = payID;
        this.goodsId = goodsId;
        if (!payID) {
            return;
        }
        this.icon.node.active = false;
        this.buy_tx.string = "";
        switch (payID) {
            case GConstants.PayType.RMB: //rmb 1
                this.buy_tx.string = payData["price"] + "元";
                break;
                case GConstants.PayType.SHARE://分享支付
                this.icon.node.active = true;
                this.buy_tx.string = "分享";
                this.icon.spriteFrame = this.tagShareFrame;
                break;
                case GConstants.PayType.VIDEO://看视频
                this.icon.node.active = true;
                this.buy_tx.string = "看视频";   
                this.icon.spriteFrame = this.tagVedioFrame;             
                break;
            default: 
                break;
        }
    }

    /** 点击了购买 */
    onClickBuyButton(event: EventTouch) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        console.log("点击购买")
        this._buyItem();
    }

    /**
     * 点击购买每日特价礼包
     */
    _buyItem() {
        if (!this.cur_payID) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:首充礼包找不到商品支付方式，支付失败" });
            return;
        }
        let payId = Number(this.cur_payID)
        switch (payId) {
            case GConstants.PayType.RMB: //rmb 1
                GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.kFirstPay_2;
                EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.GiftPack, this.goodsId);
                break;
            case GConstants.PayType.SHARE://分享支付
                let self = this;
                let _allowShareMsg = GCache.ShareInfo.shareTimeAllowed(this.goodsId, GConstants.ShareSceneConf.shopshare)
                if (_allowShareMsg['allowShare']) {
                    _allowShareMsg["scene"] = GConstants.ActivityRedToAcId[GConstants.RedDotConf.FirstPay] || 0;
                    EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _allowShareMsg['shareParams'], this.goodsId, this.shareResult.bind(this));
                } else {
                    // 请勿在短时间内重复分享
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `请勿在短时间内重复分享` });
                }
                break;
            case GConstants.PayType.VIDEO://看视频
                Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), this.goodsId)
                break;
            default:
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:不支持的支付方式 code=" + this.cur_payID });
                break;
        }
    }

    /**
     * 看完视频广告发奖励
     * @param status 是否成功
     * @param goodsID 商品ID
     * @returns 
     */
    __doCallBackWatchADs(status: boolean, goodsID) {
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:看广告失败" });
            return;
        }
        EventManager.dispatch(AppEvent.NET_REQ_ADS_AWARD, goodsID, GConstants.ReqUrl.shareType.shop, true)
    }

    /**
     * 分享结果回调
     * @param state 
     * @param isSuccess 
     * @param goodsID 
     * @returns 
     */
    shareResult(state, isSuccess, goodsID){
        console.log("分享------首充包分享-------shareResult----", state, isSuccess, goodsID)
        if(state == GConstants.ShareStateType.START){
            // 开始分享
        }else if(state == GConstants.ShareStateType.RESULT){
            // 分享结束 
            if (isSuccess == true ) {
                EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, goodsID, GConstants.ReqUrl.shareType.shop, true);
            }
        }
    }


    /** 请求看视频领奖和分享领奖返回 */
    respShareAndAdsAward(event, isSuccess, respData, reqData) {
        console.log("首充看视频领奖和分享领奖返回", isSuccess, respData, reqData)
        if (isSuccess == false) {
            return;
        }
        EventManager.dispatch(AppEvent.NET_REQ_FIRST_PAY_CONFIG);
    }

    // /** 支付订单返回 */
    // respPayOrder(event, isSuccess, respData, reqData) {
    //     console.log("respPayOrder:firstpay", isSuccess, respData, reqData)
    //     if (isSuccess == false) {
    //         return;
    //     }
    //     EventManager.dispatch(AppEvent.NET_REQ_FIRST_PAY_CONFIG);
    // }

    /** 支付订单返回 */
    respPaySuccess(event, param) {
        console.log('支付订单成功', param)
        if(param?.type == 8){
            // 重新请求活动数据
            EventManager.dispatch(AppEvent.NET_REQ_FIRST_PAY_CONFIG);
        }
    }


    /**
     * 点击了关闭
     * @param event 
     */
    onClickClose(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    };

    //销毁
    onDestroy() {

    };
}