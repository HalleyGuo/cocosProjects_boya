/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 兑换商城, 实物+话费使用确认弹窗
 */

import { EditBox, EventTouch, Label, Node, UITransform, _decorator } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { inf_DiamondShopConfig, inf_DiamondTabConfig } from '../../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { LocalStorage } from '../../../base/framework/LocalStorage';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ExchangeAddressView')
@menu('prefab/exchange/ExchangeAddressView')
export class ExchangeAddressView extends BaseComponent {
    @property(Label)
    item1Lbl:Label = null;
    @property(EditBox)
    item1Edit:EditBox = null;
    @property(Label)
    item2Lbl:Label = null;
    @property(EditBox)
    item2Edit:EditBox = null;
    @property(Label)
    item3Lbl:Label = null;
    @property(EditBox)
    item3Edit:EditBox = null;

    @property(Node)
    item3:Node = null;

    @property(Node)
    tipsNode:Node = null;
    @property(Node)
    tips2Scroll:Node = null;

    @property(Label)
    tipsLbl1:Label = null;
    @property(Node)
    tipsLbl2:Node = null;
    //本地记录的地址信息
    private local_data = {};
    /**兑换商品信息 */
    _data:inf_DiamondShopConfig = null;
    /**兑换商品的tab标签信息 */
    private _curTabData: inf_DiamondTabConfig = null
    private _exchangeNum: number = 1;
    
    onLoad() {
        this.initAddress();
        let data = this.node.getComponent(DelegateComponent)?.getParams() || {};
        this._data = data?.goods;
        this._curTabData = data?.tabData
        this._exchangeNum = data?.num || 1;
        this.initView();
    };

    initAddress(){
        let data = LocalStorage.get("exchangeAddress");
        if (data){
            this.local_data = JSON.parse(data);
        }
    }

    saveAddress(){
        LocalStorage.set("exchangeAddress", JSON.stringify(this.local_data));
    }
    
    initView() {
        if (this._data.type === GCache.ExchangeShop.eGoodsType.TelCharge 
            || this._data.type === GCache.ExchangeShop.eGoodsType.FlowPack
            || this._data.type === GCache.ExchangeShop.eGoodsType.JDCare){
            //线上虚拟
            this.item3.active = false;
            this.tipsNode.setPosition(0, 31)
            this.tips2Scroll.getComponent(UITransform).height = 240
            this.tipsLbl1.string = "温馨提示";
            this.tipsLbl2.getComponent(Label).string = "1.请您注意查收，兑换可能延时，请耐心等待。\n2.若超过7天未发放，请联系客服。\n3.客服电话:0755-86166169";
            
            this.item1Lbl.string = "输入手机号";
            this.item2Lbl.string = "确认手机号";
            this.item1Edit.inputMode = EditBox.InputMode.PHONE_NUMBER;
            if(this.local_data && this.local_data["phone"]){
                this.item1Edit.string = this.local_data["phone"]
                this.item2Edit.string = this.local_data["phone"]
            }
        }else{
            if(this.local_data && this.local_data["phone"]){
                this.item1Edit.string = this.local_data["name"];
                this.item2Edit.string = this.local_data["phone"];
                this.item3Edit.string = this.local_data["address"];
            }
            //实物
            this.tipsLbl2.getComponent(Label).string = "1.请确保填写信息的真实性，经过审核后我们将在30个工作日内发货。\n2.可在【物品】的兑换记录中查看进展。\n3.如有问题，请联系客服:0755-86166169";
        }
    };

    checkInput(){
        if (this._data.type === GCache.ExchangeShop.eGoodsType.TelCharge 
            || this._data.type === GCache.ExchangeShop.eGoodsType.FlowPack
            || this._data.type === GCache.ExchangeShop.eGoodsType.JDCare){
            if (this.isPhoneNumber(this.item1Edit.string) === false){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入正确的手机号" })
                return false
            }else if (this.item1Edit.string !== this.item2Edit.string){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "两次输入的手机号不一致" })
                return false
            }
        }else{
            if (this.item1Edit.string.trim() === ""){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入收件人" })
                return false
            }else if (this.isPhoneNumber(this.item2Edit.string) === false){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入正确的联系电话" })
                return false
            }else if (this.item3Edit.string.trim() === ""){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入详细地址" })
                return false
            }
        }
        return true
    }

    isPhoneNumber(str: string): boolean {
        // 一个简单的电话号码正则表达式，只匹配11位数字
        const regex = /^1\d{10}$/;
        return regex.test(str);
      }

    onClickconfirm(event: EventTouch, custom: string) {
        if (this.checkInput()){
            let param = {
                name : "",        //姓名
                addr : "",   //地址
                phone : "",      //线上实物发货时玩家的联系方式
                gid: this._data.gid,  
                num: this._exchangeNum          
            };
            if (this._data.type === GCache.ExchangeShop.eGoodsType.TelCharge 
                || this._data.type === GCache.ExchangeShop.eGoodsType.FlowPack
                || this._data.type === GCache.ExchangeShop.eGoodsType.JDCare){
                param.phone = this.item1Edit.string;
                this.local_data["phone"] = param.phone;
            }else{
                param.name = this.item1Edit.string;
                param.phone = this.item2Edit.string;
                param.addr = this.item3Edit.string;
                this.local_data["name"] = param.name;
                this.local_data["phone"] = param.phone;
                this.local_data["address"] = param.addr;
            }
            param["tabData"] = JSON.stringify(this._curTabData);
            // 记录保存的地址信息
            this.saveAddress();
            EventManager.dispatch(AppEvent.NET_DIAMOND_BUY, param);
            this.node.destroy();
        }
    };

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    onDestroy() {

    };
}