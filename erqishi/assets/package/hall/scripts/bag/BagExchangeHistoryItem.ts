/**
 * Name = BagExchangeHistoryItem
 * URL = db://assets/package/hall/modules/bag/BagExchangeHistoryItem.ts
 * Time = Thu Mar 07 2024 10:42:03 GMT+0800 (中国标准时间)
 *
 */

import { Color, Label, _decorator } from "cc";
import { Utils } from "../../../../utils/Utils";
import { GConstants } from "../../../base/config/GameConstant";
import { UIID } from "../../../base/config/UIConfig";
import { TableCell } from "../../../base/framework/gui/tableView/TableCell";
import { PopupController } from "../../../base/proj/controllers/PopupController";
const { property, ccclass, menu } = _decorator

@ccclass("BagExchangeHistoryItem")
@menu('hall/modules/BagExchangeHistoryItem')
export class BagExchangeHistoryItem extends TableCell {
    @property(Label)
    nameLbl:Label = null;

    @property(Label)
    timeLbl:Label = null;

    @property(Label)
    statusLbl:Label = null;

    // 状态定义
    _statusConfig = {
        ["审核中"]: {color: "#FF8E33", str: "您的资料已提交，通过审核后，奖品将于30个工作日内为您发货！"},
        ["已发货"]: {color: "#07BB75", str: "兑换成功，奖品已发放！"},
        ["已充值"]: {color: "#07BB75", str: "兑换成功，奖品已发放！"},
        ["充值中"]: {color: "#FF8E33", str: "物品兑换可能有延迟，请耐心等待！"},
        ["充值失败"]: {color: "#6C6C6C", str: "兑换失败，已返还原物品！"},
    }
    
    updateData(data){
        this._data = data;
        this.nameLbl.string = Utils.string_subString(data.name, 7);
        this.timeLbl.string = data.date;
        this.statusLbl.string = data.status;
        if (this._statusConfig[data.status] != null){
            this.statusLbl.color = new Color(this._statusConfig[data.status].color);
        }else{
            this.statusLbl.color = new Color("#FF8E33");
        }
    }

    onClick(){
        let numberStr = '';
        // if(this._data.recordId.length > 36){
        //     numberStr = this._data.recordId.slice(0, 36) + "\n" + this._data.recordId.slice(36);
        // }else{
        //     numberStr = this._data.recordId;
        // }
        numberStr = this._data.recordId;
        let str = "兑换成功，奖品已发放！";
        let alignLeftTop = false;
        if(this._statusConfig[this._data.status] != null){
            str = this._statusConfig[this._data.status].str
        }
        str += "\n单号：" + numberStr
        if(!Utils.string_isEmpty(this._data.express_no)){
            // 快递信息
            str += `${this._data.express_name}：${this._data.express_no}`;
        }
        if(!Utils.string_isEmpty(this._data.contact_name)){
            str += "\n联系人：" + this._data.contact_name
        }
        if(!Utils.string_isEmpty(this._data.phone)){
            alignLeftTop = true;
            str += "\n联系电话：" + this._data.phone
        }
        if(!Utils.string_isEmpty(this._data.address)){
            str += "\n地址：" + this._data.address
        }

        let popCfg = {
            txt_title: this._data.status, //正文内容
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