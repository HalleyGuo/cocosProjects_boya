/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EditBox, EventTouch, Label, Node, UITransform, _decorator } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { UserController } from '../../../base/proj/controllers/UserController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('BagUseView')
@menu('prefab/temp/BagUseView')
export class BagUseView extends BaseComponent {
    private _data: any;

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
    item1:Node = null;
    @property(Node)
    item2:Node = null;
    @property(Node)
    item3:Node = null;
    @property(Node)
    item4:Node = null;
    @property(Label)
    item4BtnLbl:Label = null;
    @property(EditBox)
    item4Edit:EditBox = null;

    @property(Node)
    tipsNode:Node = null;
    @property(Node)
    tips2Scroll:Node = null;

    @property(Label)
    tipsLbl1:Label = null;
    @property(Node)
    tipsLbl2:Node = null;
    @property(Node)
    getCodeBtn:Node = null;
    
    private _countDown = null;
    private _timer = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NOTICE_RESP_USER_BACKPACK_CODE]: "updateCodeStatus",
    }

    onLoad() {
        this._data = this.node.getComponent(DelegateComponent)?.getParams() || {}
        this.initView();
    };

    initView() {
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
            if (this._data.jd_new_ver && this._data.jd_new_ver < ClientInfo.HallVer){
                // 京东卡
                this.item1.active = false;
                this.item2Lbl.string = "输入手机号";
                this.item2.setPosition(0, 170);
                this.item3.active = false;
                this.item4.setPosition(0, 86);
                this.item4.active = true;
                this.tipsNode.setPosition(0, -35);
                this.tips2Scroll.getComponent(UITransform).height = 140;
                this.tipsLbl1.string = "温馨提示";
                this.tipsLbl2.getComponent(Label).string = "1.请您注意查收，兑换可能延时，请耐心等待。\n2.若超过7天未发放，请联系客服。\n3.客服电话:0755-86166169";
            }else{
                //线上虚拟
                this.item3.active = false;
                this.tipsNode.setPosition(0, 31)
                this.tips2Scroll.getComponent(UITransform).height = 240
                this.tipsLbl1.string = "温馨提示";
                this.tipsLbl2.getComponent(Label).string = "1.请您注意查收，兑换可能延时，请耐心等待。\n2.若超过7天未发放，请联系客服。\n3.客服电话:0755-86166169";

                this.item1Lbl.string = "输入手机号";
                this.item1Edit.inputMode = EditBox.InputMode.PHONE_NUMBER;
                this.item2Lbl.string = "确认手机号";
            }
        }else{
            //实物
            this.tipsLbl2.getComponent(Label).string = "1.请确保填写信息的真实性，经过审核后我们将在30个工作日内发货。\n2.可在【物品】的兑换记录中查看进展。\n3.如有问题，请联系客服:0755-86166169";
        }
    };

    checkInput(){
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
            if(this._data.jd_new_ver && this._data.jd_new_ver < ClientInfo.HallVer){
                if (this.isPhoneNumber(this.item2Edit.string) === false){
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入正确的手机号" })
                    return false
                }
                if (this.item4Edit.string.trim().length == 0){
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入验证码" })
                    return false
                }
            }else if (this.isPhoneNumber(this.item1Edit.string) === false){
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
                boxItemID : this._data.boxItemID,
                gatherId : this._data.gatherId,
                itemNum : this._data.number,
                name : "",        //姓名
                address : "",   //地址
                phone : "",      //线上实物发货时玩家的联系方式
                clientType : this._data.clientType
            };
            if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
                if(this._data.jd_new_ver && this._data.jd_new_ver < ClientInfo.HallVer){
                    param['code'] = this.item4Edit.string;
                    param['phone'] = this.item2Edit.string;
                }else {
                    param.phone = this.item1Edit.string;
                }
            }else{
                param.name = this.item1Edit.string;
                param.phone = this.item2Edit.string;
                param.address = this.item3Edit.string;
            }
            UserController.getInstance().reqBagPackPropUse(param);
            this.node.destroy();
        }
    };

    onClickGetCode(event: EventTouch, custom: string) {
        if (this.isPhoneNumber(this.item2Edit.string) === false){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请输入正确的电话号码" })
            return false;
        }
        EventManager.dispatch(AppEvent.NET_CMD_REQ_USER_BACKPACK_CODE, {boxItemID : this._data.boxItemID, phone: this.item2Edit.string});
        this.setCodeBtnCountDown();
    }

    setCodeBtnCountDown(){
        this._countDown = 60;
        this._timer = setInterval(()=>{
            this._countDown--;
            if(this._countDown <= 0){
                clearInterval(this._timer);
                this._timer = null;
                this.getCodeBtn.getComponent(Button).interactable = true;
                this.item4BtnLbl.string = "获取验证码";
                return;
            }
            this.getCodeBtn.getComponent(Button).interactable = false;
            this.item4BtnLbl.string = `${this._countDown}s`;
        }, 1000);
    }

    updateCodeStatus(event, isSuccess: boolean = false){
        if (isSuccess){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "验证码发送成功" })
        }else{
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "验证码发送失败" });
            // clearInterval(this._timer);
            // this._timer = null;
            // this.getCodeBtn.getComponent(Button).interactable = true;
            // this.item4BtnLbl.string = "获取验证码";
        }
    }

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    onDestroy() {
        clearInterval(this._timer);
    };
}