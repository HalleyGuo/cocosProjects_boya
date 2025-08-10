/**
 * Name = exchangeViewCtr
 * URL = db://assets/package/hall/modules/exchange/exchangeViewCtr.ts
 * Time = Wed May 08 2024 19:29:14 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { inf_DiamondShopConfig, inf_DiamondTabConfig } from '../../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('exchangeViewCtr')
@menu('prefab/exchange/exchangeViewCtr')
export class exchangeViewCtr extends BaseComponent {
    @property({ tooltip: "物品名称", type: Label })
    private goodsName: Label | null = null;
    @property({ tooltip: "限购节点", type: Node })
    private limitNode: Node | null = null;
    @property({ tooltip: "限购描述", type: Label })
    private limitNum: Label | null = null;
    @property({ tooltip: "兑换券数量", type: Label })
    private exchange_num: Label | null = null;
    @property({ tooltip: "兑换券的物品名称", type: Label })
    private exchange_name: Label | null = null;
    @property({ tooltip: "下一步按钮", type: Button })
    private nextBtn: Button | null = null;
    @property({ tooltip: "取消按钮", type: Button })
    private cancelBtn: Button | null = null;
    @property({ tooltip: "商品图标", type: SpriteLoad })
    private icon: SpriteLoad | null = null;
    /**兑换商品信息 */
    _data:inf_DiamondShopConfig = null;
    /**兑换商品的tab标签信息 */
    private _curTabData: inf_DiamondTabConfig = null
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }
    onEnable() {
        
    }

    onLoad() {

    };


    start() {
        let data = this.node.getComponent(DelegateComponent)?.getParams() || {};
        this._data = data?.goods;
        this._curTabData = data?.tabData

        this.initView();
    };

    /** 初始化界面 */
    initView() {
        this.goodsName.string = this._data.gname;
        // 今日限兑 0/5 件
        if(this._data.limit_per_user > 0){
            this.limitNum.string = `${this._data.exchange}/${this._data.limit_per_user}`;
        }
        this.limitNode.active = this._data.limit_per_user > 0;
        let price = this._data.is_limit_time == 1 ? this._data.limit_time_diamond : this._data.diamond;
        this.exchange_num.string = `${price}`;
        this.exchange_name.string = `${this._data.gname}？`;
 
        if(Utils.string_isHttp(this._data.url)){
            this.icon.setRemoteUrl(this._data.url);
        }

        this._updateBtnState();
    };

    _updateBtnState() {
        this.nextBtn.clickEvents[0].customEventData = this._data.type.toString();
        if (this._data.type === GCache.ExchangeShop.eGoodsType.TelCharge 
            || this._data.type === GCache.ExchangeShop.eGoodsType.FlowPack
            || this._data.type === GCache.ExchangeShop.eGoodsType.RealGoods
            || this._data.type === GCache.ExchangeShop.eGoodsType.JDCare){
                // 实物 + 花费 + 京东卡
        }else{
            this.cancelBtn.node.active = false;
            this.nextBtn.node.getChildByName("tx").getComponent(Label).string = "兑  换";
        }
    }

    /** 更新界面 */
    updateView() {

    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };
    /** 确认 */
    onClickComfirm(event: EventTouch, custom: string) {
        if (this._data.type === GCache.ExchangeShop.eGoodsType.TelCharge 
            || this._data.type === GCache.ExchangeShop.eGoodsType.FlowPack
            || this._data.type === GCache.ExchangeShop.eGoodsType.RealGoods
            || this._data.type === GCache.ExchangeShop.eGoodsType.JDCare){
                PopupController.getInstance().onOpenView("", UIID.ExchangeAddressView, {goods: this._data, tabData: this._curTabData}, null, null, true);
                this.node.destroy();
        }else{
            EventManager.dispatch(AppEvent.NET_DIAMOND_BUY, {gid: this._data.gid, tabData: JSON.stringify(this._curTabData)});
            this.node.destroy();
        }
    };

    /** 取消 */
    onClickCancel(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };
}