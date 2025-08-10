/**
 * Name = ExchangeHistoryItem
 * URL = db://assets/package/hall/modules/bag/ExchangeHistoryItem.ts
 * Time = Thu Mar 07 2024 10:42:03 GMT+0800 (中国标准时间)
 *
 */

import { Color, Label, _decorator } from "cc";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { GConstants } from "../../../base/config/GameConstant";
import { UIID } from "../../../base/config/UIConfig";
import { TableCell } from "../../../base/framework/gui/tableView/TableCell";
import { inf_DiamondRecord } from "../../../base/framework/InterfaceDefines";
import { PopupController } from "../../../base/proj/controllers/PopupController";
const { property, ccclass, menu } = _decorator

@ccclass("ExchangeHistoryItem")
@menu('hall/exchange/ExchangeHistoryItem')
export class ExchangeHistoryItem extends TableCell {
    @property(Label)
    nameLbl:Label = null;

    @property(Label)
    timeLbl:Label = null;

    @property(Label)
    numLblLbl:Label = null;
    @property(Label)
    statusLbl:Label = null;

    // 状态定义
    _statusConfig = {
        ["审核中"]: {str: "您的资料已提交，通过审核后，奖品将于30个工作日内为您发货！"},
        ["待发货"]: {str: "兑换成功，请耐心等待！"},
        ["已发货"]: {str: "兑换成功，奖品已发放！"},
        ["已充值"]: {str: "兑换成功，奖品已发放！"},
        ["已领奖"]: {str: "兑换成功，奖品已发放！"},
        ["充值中"]: {str: "物品兑换可能有延迟，请耐心等待！"},
        ["充值失败"]: {str: "兑换失败，已返还原物品！"},
    }

    updateData(data){
        this._data = data as inf_DiamondRecord;
        this.nameLbl.string = Utils.string_subString(this._data.gname, 7); // 商品名称
        this.timeLbl.string = this._data.time;// 兑换时间
        this.numLblLbl.string = this._data.diamond; // 兑换券消耗的数量

        this.statusLbl.string = this._data.status_name; // 发货状态

        if (this._data.status_name == "已领奖" || this._data.status_name == "已发货" || this._data.status_name == "已充值"){
            this.statusLbl.color = new Color("#3A8F55");
        }else if (this._data.status_name == "审核中" || this._data.status_name == "充值中"){
            this.numLblLbl.color = new Color("#D25C5C");
        }else{
            this.numLblLbl.color = new Color("#5888EB");
        }
    }

    onClick(){
        // 订单号、快递号、联系人、联系电话、地址
        let str = "兑换成功，奖品已发放！";
        let alignLeftTop = false;
        if(this._statusConfig[this._data.status_name] != null){
            str = this._statusConfig[this._data.status_name].str
        }
        if(this._data.type == GCache.ExchangeShop.eGoodsType.Gold || this._data.type == GCache.ExchangeShop.eGoodsType.GoldBar){
            // 银币、金条，
        }else if(this._data.type == GCache.ExchangeShop.eGoodsType.TelCharge 
            || this._data.type == GCache.ExchangeShop.eGoodsType.FlowPack
            || this._data.type == GCache.ExchangeShop.eGoodsType.JDCare ){
                // 话费、流量、京东卡等
                str += `\n订单号：${this._data.orderid}\n联系电话：${this._data.phone}`;
                alignLeftTop = true;
        }else{
            // 实物
            alignLeftTop = true;
            str += `\n订单号：${this._data.orderid}`;
            if(!Utils.string_isEmpty(this._data.express_no)){
                str += `\n${this._data.express_name}：${this._data.express_no}`;
            }
            str += `\n联系人：${this._data.name}\n联系电话：${this._data.phone}\n地址：${this._data.addr}`;
            alignLeftTop = true;
        }
        
        let popCfg = {
            txt_title: this._data.status_name, //正文内容
            txt_desc: str,
            alignLeftTop: alignLeftTop,
            buttonsMap: [{
                label: GConstants.BtnConf.Label_Confirm,
                click: () => {
                    PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
                }
            }],
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, popCfg)
    }
}