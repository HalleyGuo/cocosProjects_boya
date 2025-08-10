/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
import { UserController } from '../../../base/proj/controllers/UserController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('BagItemInfo')
@menu('prefab/temp/BagItemInfo')
export class BagItemInfo extends BaseComponent {
    @property(SpriteLoad)
    icon:SpriteLoad = null;
    @property(Label)
    nameLbl:Label = null;
    @property(Label)
    numLbl:Label = null;

    @property(Label)
    tipsLbl:Label = null;
    @property(Node)
    descNode:Node = null;
    @property(Label)
    descLbl:Label = null;

    @property(Label)
    btnLbl1:Label = null;
    @property(Label)
    btnLbl2:Label = null;
    @property(Label)
    btnLbl3:Label = null;
    @property(Label)
    btnLbl4:Label = null;
    
    @property(Node)
    btn1:Node = null;
    @property(Node)
    btn2:Node = null;
    @property(Node)
    btn3:Node = null;
    @property(Node)
    btn4:Node = null;

    private _data: any;
    stage: number;
    
    // 定义需要监听的事件
    event_defents = {
        [AppEvent.USER_CLICK_BACKPACK_ITEM]: "updateView",
    }
    
    onLoad() {
        this.node.active = false;
    };

    updateView(event, data: any = null){
        console.log('updateView', data)
        this._data = data || null;
        if(this._data){
            this.node.active = true;
            this.initView();
            this.setItemInfo()
        }else{
            this.node.active = false;
        }
    }

    setItemInfo(){
        this.nameLbl.string = this._data.name;
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_offline 
            || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineEntity
            || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual)
        {
            if (this._data.expiresSec == -1){
                this.numLbl.string = "有效期: 永久"
            }else{
                let nowTime = new Date().getTime()/1000
                let leftTime = this._data.expiresTime ? this._data.expiresTime - nowTime : this._data.expiresSec
                if (leftTime <= 3600){
                    this.numLbl.string = "有效期:不足1小时"
                }else{
                    this.numLbl.string = "有效期:" + Utils.getTimeString(leftTime)
                }
            }
        }else{
            this.numLbl.string = "数量:" + this._data.number;
        }
        this.descLbl.string = this._data.desc;
        let iconPath = GCache.PropsConf.getPropIconUrlByID(this._data.boxItemID)
        this.icon.setRemoteUrl(iconPath)
    }

    initView() {
        this.btn1.active = false
        this.btn2.active = false
        this.btn3.active = false
        this.btn4.active = false
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_general){
            //普通道具
            this.showCommonView()
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_shard){
            //碎片
            if (!this._data.canExchange){
                this.btnLbl2.string = "合 成"
                this.btn2.active = true
            }else{
                this.btnLbl3.string = "兑 换"
                this.btnLbl4.string = "合 成"
                this.btn3.active = true
                this.btn4.active = true
            }
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
            //线上虚拟
            if (!this._data.canExchange){
                this.btnLbl2.string = "使 用"
                this.btn2.active = true
            }else{
                this.btnLbl3.string = "兑 换"
                this.btnLbl4.string = "使 用"
                this.btn3.active = true
                this.btn4.active = true
            }
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_offline || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineEntity){
            //实物
            this.btnLbl1.string = "使 用"
            this.btn1.active = true
        }
    };

    onClickBtn1(event: EventTouch, custom: string) {
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_general){
            //普通道具
            if (this.stage === 1){
                this.showCommonDiscardConfirmView()
            }else if (this.stage === 2){
                let param = {
                    boxItemID : this._data.boxItemID,
                    gatherId : this._data.gatherId,
                    itemNum : this._data.number,
                    clientType : this._data.clientType
                };
                UserController.getInstance().reqBagPackPropUse(param);
                // this.node.destroy();
                this.showCommonView()
            }
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_shard){
            //碎片
            PopupController.getInstance().onOpenView("", UIID.BagExchangeViewPrefab, this._data, null, null, true);
            // this.node.destroy();
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
            //线上虚拟
            PopupController.getInstance().onOpenView("", UIID.BagExchangeViewPrefab, this._data, null, null, true);
            // this.node.destroy();
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_offline || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineEntity){
            //线上、线下实物
            PopupController.getInstance().onOpenView("", UIID.BagUseViewPrefab, this._data, null, null, true);
            // this.node.destroy();
        }
    };

    onClickBtn2(event: EventTouch, custom: string) {
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_general){
            //普通道具
            if (this.stage === 2){
                this.showCommonView()
                // this.node.destroy()
            }
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_shard){
            //碎片
            PopupController.getInstance().onOpenView("", UIID.BagCompositeViewPrefab, this._data, null, null, true);
            // this.node.destroy();
            // this.showCommonView()
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
            //线上虚拟
            PopupController.getInstance().onOpenView("", UIID.BagUseViewPrefab, this._data, null, null, true);
            // this.node.destroy();
            // this.showCommonView()
        }else if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_offline || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineEntity){
            //啥都不干
        }
    };

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    /***********************普通道具*************************** */
    showCommonView(){
        this.stage = 1
        this.descNode.active = true;
        this.tipsLbl.node.active = false;
        //丢弃
        this.btnLbl1.string = "丢 弃"
        this.btn1.active = true
    }

    //普通道具丢弃确认框
    showCommonDiscardConfirmView(){
        this.stage = 2
        // this.descNode.active = false;
        // this.tipsLbl.node.active = true;
        // this.tipsLbl.string = "物品丢弃后无法恢复，是否丢弃？";
        // this.btn2.active = true
        // this.btnLbl1.string = "确认丢弃"
        // this.btnLbl2.string = "取消"

        let popCfg = {
            txt_desc: `物品丢弃后无法恢复，是否丢弃？`, //正文内容
            alignLeftTop: false,   //正文是否从左上开始
            notshowClose: true,
            notAutoClickClose: false,   //点击后不自动关闭
            buttonsMap: [{
                label: "确认丢弃",
                click: () => {
                    this.onClickBtn1(null, null);
                }
            },
            {
                label: "取消",
                click: () => {
                    this.onClickBtn2(null, null);
                }
            }],
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, popCfg)


    }



    onDestroy() {

    };
}