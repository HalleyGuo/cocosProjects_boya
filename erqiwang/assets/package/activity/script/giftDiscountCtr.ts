
import { _decorator, Color, EventTouch, instantiate, Label, LabelComponent, Layout, Node, ScrollView, Sprite } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import ButtonSimple from '../../base/framework/gui/button/ButtonSimple';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
const { ccclass, property } = _decorator;

/**
 * Name = giftDiscountCtr
 * URL = db://assets/package/giftbag/scripts/giftDiscountCtr.ts
 * Time = Sun Jan 29 2023 14:47:26 GMT+0800 (中国标准时间)
 * Author = xueya
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 每日特价礼包，支持RMB看视频分享购买
 */

@ccclass('giftDiscountCtr')
export class giftDiscountCtr extends BaseComponent {

    //礼包克隆节点
    @property({ tooltip: "礼包克隆节点", type: Node })
    private nodeItem: Node | null = null;

    //礼包box容器节点
    @property({ tooltip: "礼包滚动容器", type: ScrollView })
    private scrollowView: ScrollView | null = null;

    //礼包box容器节点
    @property({ tooltip: "礼包box容器节点", type: Node })
    private itemPanel: Node | null = null;
    //关闭节点
    @property({ tooltip: "关闭节点", type: Node })
    private btnClose: Node | null = null;
    //购买节点
    @property({ tooltip: "购买节点", type: Node })
    private btnBuy: Node | null = null;

    //背景节点
    @property({ tooltip: "背景节点", type: Node })
    private bgNode: Node | null = null;

    @property({ tooltip: "内容节点", type: Node })
    private panelNode: Node | null = null;

    /** 基本配置 */
    private _holidayConf : any = {}
    /** 当前选中的Item索引 （-1：未选择 0 1 2） */
    private _selectedIndex = -1;
    /** 当前选中的Item背景图片 */
    private _currowSelectItem = null;

    private _cloneBtnBuyicon = null;
    /** 上一个跳转过来的付费场景 */
    private _FowardPayScene: string = null;
    /** 发送的看广告的数据 */
    private _sendCheckWatchADsData = null;
    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        /** 请求分享领奖返回 */
        this.addModelListener(AppEvent.NET_RESP_SHARE_AWARD, this.respShareAndAdsAward)
        /** 请求看视频领奖返回 */
        this.addModelListener(AppEvent.NET_RESP_ADS_AWARD, this.respShareAndAdsAward);

        //限时礼包活动更新
        this.addModelListener(AppEvent.ACTIVITY_UPDATE_HOLIDAYSGIFTPACKAGE, this.updateView)

        //rmb支付回调
        this.addModelListener(AppEvent.NOTIFY_PAY_SUCCESS, this.respPayOrder);
    }

    onLoad() {
        //获取上一个付费场景
        let param = this.getComponent(DelegateComponent).getParams();
        console.log(param, 'param');
        this._FowardPayScene = param ? param["pay_scene"] : null;
        this.initView();
        this.updateView();
        //请求限时折扣配置数据
        EventManager.dispatch(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE);
    };

    start() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_holiday_2 });
    };

    /** 请求看视频领奖和分享领奖返回 */
    respShareAndAdsAward(event, isSuccess, respData, reqData) {
        console.log("respShareAndAdsAward", isSuccess, respData, reqData)
        if (isSuccess == false) {
            return;
        }
        EventManager.dispatch(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE);
    }


    /** 支付订单返回 */
    respPayOrder(event, param) {
        console.log('支付订单成功', param)
        EventManager.dispatch(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE);
    }

    /** 初始化界面 */
    initView() {
        this.detailData();
        this.updateView();
    }

    /** 处理数据 */
    detailData() {
        this._holidayConf = GCache.Activity.getHolidaysGiftPackage()
    }

    /** 更新界面 */
    updateView() {
        //当有更新时，重新获取一次礼包缓存数据
        this.detailData();
        let maxDataItem = Utils.table_verify(this._holidayConf?.giftpack, true).length
        if(maxDataItem > 0){
            this._selectedIndex = 1;
            for (let i = 0; i < maxDataItem; i++) {
                let data = this.getItemData(i);
                if (data) {
                    if (data.hadNum < data.maxNum || data.maxNum == 0) {
                        this._selectedIndex = i;
                        break;
                    }
                }
            }
            let currowNum = this.itemPanel.children.length;
            if (currowNum < maxDataItem) {
                for (let i = currowNum; i < maxDataItem; i++) {
                    let node = instantiate(this.nodeItem);
                    node.active = true
                    this.itemPanel.addChild(node);
                }
            } else if (currowNum > maxDataItem) {
                for (let i = (currowNum - 1); i >= maxDataItem; i--) {
                    let node = this.itemPanel.children[i];
                    if (node) {
                        node.removeFromParent();
                    }
                }
            }
            this._currowSelectItem = null;
            let count = 0;
            for (let i = 0; i < this.itemPanel.children.length; i++) {
                let nodeItem = this.itemPanel.children[i];
                count = count + 1;
                this.updateItemBox(nodeItem, i);
            }
            let self = this;
            let layout = self.itemPanel.getComponent(Layout);
            layout.spacingX = (count == 2 ? 100 : 0);
            layout.updateLayout();
            this.updateButton()
        }
    }

    /** 更新按钮 */
    updateButton() {
        let self = this;
        if (this._holidayConf?.giftpack) {
            let item = this._holidayConf['giftpack'][this._selectedIndex];
            if(!item){
                return;
            }
            this.btnBuy.active = true;
            let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.limitPack, item['gid']);
            if(payData && payData["price"]){
                if(payData["payID"] == GConstants.PayType.VIDEO){
                    // 视频
                    this.btnBuy.getChildByName("price").getComponent(Label).string = "看视频";
                }else if(payData["payID"] == GConstants.PayType.SHARE){
                    // 分享       
                    this.btnBuy.getChildByName("price").getComponent(Label).string = "立即分享";
                }else{
                    this.btnBuy.getChildByName("price").getComponent(Label).string = "¥ " + payData["price"];
                }
                // 校验限购次数
                if(Number(payData["limitNum"] > 0)){
                    this.btnBuy.getComponent(Sprite).grayscale = (Number(item.num) >= Number(payData["limitNum"]));
                    this.btnBuy.getComponent(ButtonSimple).Interactable = !(Number(item.num) >= Number(payData["limitNum"]));
                    if(Number(item.num) >= Number(payData["limitNum"])){
                        this.btnBuy.getChildByName('price').getComponent(Label).color = new Color(255, 255, 255);
                    }
                }else{
                    this.btnBuy.getComponent(Sprite).grayscale = false;
                    this.btnBuy.getComponent(ButtonSimple).Interactable = true;
                }
            }
        } else {
            this.btnBuy.active = false;
        }
    }

    /**
     * 获取单个item的数据
     * @param idx 数据下标 0 1 2
     * @returns {}
     */
    getItemData(idx) {
        if (this._holidayConf == null || this._holidayConf['giftpack'] == null) {
            return null;
        }
        let item = this._holidayConf['giftpack'][idx]
        if (Utils.table_isEmpty(item)) {
            return null;
        }
        let goodsId = Utils.number_valueOf(item['gid'], 0)

        if (goodsId <= 0) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品数据" });
            return;
        }
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.limitPack, goodsId);
        let maxNum = Utils.number_valueOf(payData['limitNum'], 0); // 限购次数
        let isLimit = Utils.number_valueOf(payData['limit_buy_way'], 0);//限购类型
        maxNum = isLimit > 0 ? maxNum : 0;
        return {
            maxNum: maxNum, // 限购次数
            hadNum: item.num, // 当前已经购买的次数
            icon: item.icon,
            goodsUrl: payData["icon"],
            name: payData["name"],
            price: payData["price"],
            payID: payData["payID"],
            original_price: Utils.number_valueOf(payData["original_price"]),
        }
    }


    /**
     * 
     * @param node 节点
     * @param idx 索引
     * @returns 
     */
    updateItemBox(node: Node, idx) {
        let select = node.getChildByName("select"); // 选中
        let imgLabel = node.getChildByName("imgLabel");
        let labelNum = imgLabel.getChildByName("labelNum"); // 限购描述
        let name = node.getChildByName("name"); // 商品名称
        let price = node.getChildByName("price"); // 商品价格
        let original_price = node.getChildByName("original_price"); // 商品原价
        let icon = node.getChildByName("icon"); // 商品图标
        let shiled_bg = node.getChildByName("shiled_bg"); // 遮罩
        let discount_tx = node.getChildByName("tag").getChildByName("discount_tx"); // 折扣价格
        let data = this.getItemData(idx);
        if (!data) {
            node.active = false;
            return;
        }
        node.getChildByName("tag").active = false
        original_price.active = false;
        name.getComponent(Label).string = data.name || ""
        if(data.payID == GConstants.PayType.VIDEO){
            // 视频
            price.getComponent(Label).string = "看视频后获得";
        }else if(data.payID == GConstants.PayType.SHARE){
            // 分享       
            price.getComponent(Label).string = "分享后获得";
            
        }else{
            price.getComponent(Label).string = (data.price || "") + "元";
            if(data.original_price > 0 ){
                original_price.active = true;
                node.getChildByName("tag").active = true
                original_price.getComponent(Label).string = "原价" + (data.original_price || "") + "元";
                if(data.price < data.original_price){
                    let discount = Utils.number_valueOf((data.price/data.original_price).toFixed(2))*10;                    
                    discount_tx.getComponent(Label).string = `${discount.toFixed(1)}折`;
                    discount_tx.parent.active = true;
                }       
            }
        }
        
        //初始化
        node.active = true;
        select.active = false;

        node["Index"] = idx;
        let iconUrl = data.goodsUrl || "";
        console.log("_selectedIndex:updateItemBox:", this._selectedIndex)
        if (data.hadNum < data.maxNum || data.maxNum == 0) {
            if (this._selectedIndex == idx) {
                this._currowSelectItem = node;
                select.active = true;
            }
        } else {
            // 判断是否已经达到限购次数，加上遮罩
            shiled_bg.active = true;
        }

        // 商品图标
        this.getPreLoaderRemoteRes(iconUrl, '.jpg', (imageAsset) => {
            if (!imageAsset) { //资源可能还在加载中
                return
            }
            if (!icon || icon.isValid == false) {
                return;
            }
            let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
            if (spriteFrame) {
                let spriteComponent = icon.getComponent(Sprite);
                spriteComponent.spriteFrame = spriteFrame;
                icon.active = true;
            }
        })

        let buttonSimple = node.getComponent(ButtonSimple);
        if (data.maxNum > 0) {
            buttonSimple.Interactable = (data.hadNum < data.maxNum);
            labelNum.getComponent(LabelComponent).string = data.hadNum + "/" + data.maxNum;
        }else {
            // 无限购次数
            imgLabel.active = false;
            labelNum.active = false;
        }
    }

    /**
     * 点击了单个Item
     * @param event 
     * @returns 
     */
    onClickChooseItem(event: EventTouch) {
        if (event.currentTarget["Index"] == null) {
            return;
        }
        let idx = event.currentTarget["Index"];
        if (this._selectedIndex == idx) {
            // 点击了当前选中的商品，并且为RMB支付时，直接购买
            let payData = this._getPayInfo()
            if(payData != null){
                let payID = Utils.number_valueOf(payData['payID'], 0)
                if (payID <= 0) {
                    return;
                }
                if(payID == GConstants.PayType.RMB){
                    this._buyItem(this._selectedIndex);
                }
            }
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let conf = this._holidayConf['giftpack'][idx]
        let goodsId = Utils.number_valueOf(conf.gid, 0)
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_holiday_3, body: { gsubname: goodsId } });
        //让当前选的进入选中状态,让老的选中进入未选中状态
        let _currowSelectItem = this._currowSelectItem;
        //老的成为未选中
        _currowSelectItem.getChildByName("select").active = false;
        let oldSelect = _currowSelectItem.getChildByName("select");
        oldSelect.active = false;
        this._currowSelectItem = event.currentTarget;
        this._currowSelectItem.getChildByName("select").active = true;
        let newSelect = this._currowSelectItem.getChildByName("select");
        newSelect.active = true;
        this._selectedIndex = idx;
        console.log("_selectedIndex:onClickChooseItem:", this._selectedIndex);
        this.updateButton();
    }


    /** 点击了购买 */
    onClickBuyButton(event: EventTouch) {
        if (this._selectedIndex == -1) {
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this._buyItem(this._selectedIndex);
    }

    _getPayInfo(){
        if(this._holidayConf && this._holidayConf['giftpack']){
            let conf = this._holidayConf['giftpack'][this._selectedIndex]
            let goodsId = Utils.number_valueOf(conf.gid, 0)
            if (Utils.table_isEmpty(conf) || goodsId <= 0) {
                return ;
            }
            return GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.limitPack, goodsId);
        }
    }

    /**
     * 点击购买每日特价礼包
     * @param idx 索引
     * @returns 
     */
    _buyItem(idx) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        let payData = this._getPayInfo()
        
        console.log("paydata:", payData)
        let payID = Utils.number_valueOf(payData['payID'], 0)
        if (payID <= 0) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:找不到商品支付方式，支付失败" });
            return;
        }
        let conf = this._holidayConf['giftpack'][idx]
        let goodsId = Utils.number_valueOf(conf.gid, 0)
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_holiday_12, body: { gsubname: goodsId } });
        let boughtNum = Utils.number_valueOf(conf["num"], 0);
        let maxNum = Utils.number_valueOf(payData["limitNum"], 0)
        let isLimit = Utils.number_valueOf(payData['limit_buy_way'], 0);
        maxNum = isLimit > 0 ? maxNum : 0;
        if (boughtNum >= maxNum && maxNum > 0) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "已超过最大次数上限" })
            return;
        }
        switch (payID) {
            case GConstants.PayType.RMB: //rmb 1
                GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.KHolidayGifg;                
                EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.limitPack, goodsId);
                break;
            case GConstants.PayType.SHARE://分享支付
                let self = this
                let _allowShareMsg = GCache.ShareInfo.shareTimeAllowed(goodsId, GConstants.ShareSceneConf.shopshare);
                if (_allowShareMsg['allowShare']) {
                    EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _allowShareMsg, goodsId, this.shareResult.bind(this));
                } else {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `请勿在短时间内重复分享` });
                }
                break;
            case GConstants.PayType.VIDEO://看视频
                Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), goodsId)
                break;
            default:
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:不支持的支付方式 code=" + payID });
                break;
        }
    }

    /**
     * 分享结果回调
     * @param state 
     * @param isSuccess 
     * @param reqData 
     * @returns 
     */
    shareResult(state, isSuccess, goodsID){
        console.log("分享------每日特价礼包礼包分享-------shareResult----", state, isSuccess, goodsID)
        if(state == GConstants.ShareStateType.START){
            // 开始分享
        }else if(state == GConstants.ShareStateType.RESULT){
            // 分享结束 
            if (isSuccess == true ) {
                EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, goodsID, GConstants.ReqUrl.shareType.shop, true)
            }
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




    /** 点击了关闭 */
    onClickClose(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    }

    //销毁
    onDestroy() {

    };
}