/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EditBox, EventTouch, instantiate, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { GConstants } from '../../../base/config/GameConstant';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
import { UserController } from '../../../base/proj/controllers/UserController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('BagExchangeView')
@menu('prefab/temp/BagExchangeView')
export class BagExchangeView extends BaseComponent {
    @property(SpriteLoad)
    icon:SpriteLoad = null;
    @property(Label)
    nameLbl:Label = null;
    @property(Label)
    numLbl:Label = null;
    
    
    @property(EditBox)
    inputEdit:EditBox = null;
    @property(Node)
    outputItem:Node = null;

    @property(Node)
    selectIcon:Node = null;
    @property(Node)
    selectView:Node = null;
    @property(Node)
    selectLayout:Node = null;
    @property(Node)
    addBtnGrey:Node = null;
    @property(Node)
    redBtnGrey:Node = null;

    private _data: any;
    inputNum: number = 1;
    selectData: any;
    
    onLoad() {
        this._data = this.node.getComponent(DelegateComponent)?.getParams() || {}
        
        this.initView();
        this.setItemInfo();
    };

    setItemInfo(){
        this.nameLbl.string = this._data.name;
        if (this._data.clientType === GCache.BackPack.BagTypeAdapter.s_offline 
            || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineEntity
            || this._data.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual)
        {
            this.numLbl.string = "有效期:" + Utils.getTimeString(this._data.expiresSec)
        }else{
            this.numLbl.string = "数量:" + this._data.number;
        }
        let iconPath = GCache.PropsConf.getPropIconUrlByID(this._data.boxItemID)
        this.icon.setRemoteUrl(iconPath)
    }

    initView() {
        this.inputEdit.string = this.inputNum.toString();
        this.redBtnGrey.active = true;
        this.addBtnGrey.active = this._data.number <= 1;
        this.selectIcon.active = this._data.reverse[0].length > 0
        this.selectData = this._data.reverse[0];
        this.setItemData(this.outputItem, this.selectData)


        for (let i = 0; i < this._data.reverse.length; i++) {
            let item = instantiate(this.outputItem)
            item.setSiblingIndex(i)
            item.setPosition(0,0)
            this.setItemData(item, this._data.reverse[i])
            this.selectLayout.addChild(item);
        }
    };

    setItemData(item: Node, data){
        let config = GCache.PropsConf.getPropsInfoById(data.moneytype)
        let url = GCache.PropsConf.getPropIconUrlByID(data.moneytype)
        item.getChildByName("icon").getComponent(SpriteLoad).setRemoteUrl(url);
        item.getChildByName("outputNum").getComponent(Label).string = (Utils.number_valueOf(data.num) * this.inputNum).toString();
        if (item == this.outputItem){
            item.name = config.item_name
        }
    }

    onClickMinus(event: EventTouch){
        this.inputNum = Math.max(this.inputNum - 1, 1)
        this.inputNum = Math.min(this.inputNum, this._data.number)
        this.redBtnGrey.active = this.inputNum <= 1;
        this.addBtnGrey.active = this.inputNum >= this._data.number;
        this.inputEdit.string = this.inputNum.toString();
        this.outputItem.getChildByName("outputNum").getComponent(Label).string = (Utils.number_valueOf(this.selectData?.num) * this.inputNum).toString();
    }
    
    onClickAdd(event: EventTouch){
        this.inputNum = Math.max(this.inputNum + 1, 1)
        this.inputNum = Math.min(this.inputNum, this._data.number)
        this.redBtnGrey.active = this.inputNum <= 1;
        this.addBtnGrey.active = this.inputNum >= this._data.number;
        this.inputEdit.string = this.inputNum.toString();
        this.outputItem.getChildByName("outputNum").getComponent(Label).string = (Utils.number_valueOf(this.selectData?.num) * this.inputNum).toString();
    }

    onEditDidEnd(edit: EditBox, custom: string){
        let num = parseInt(edit.string)
        num = Math.max(num, 1)
        num = Math.min(num, this._data.number)
        this.inputEdit.string = num.toString();
        this.inputNum = num
        this.outputItem.getChildByName("outputNum").getComponent(Label).string = (Utils.number_valueOf(this.selectData?.num) * this.inputNum).toString();
    }

    showSelectView(){
        this.selectView.active = true
        this.selectLayout.children.forEach(item => {
            let data = this._data.reverse[item.getSiblingIndex()]
            item.getChildByName("outputNum").getComponent(Label).string = (Utils.number_valueOf(data.num) * this.inputNum).toString();
        })
    }

    onClickItem(event: EventTouch){
        let item = event.target
        if (item === this.outputItem){
            if (this._data.reverse[0].length > 0){
                this.showSelectView()
            }
        }else{
            this.selectData = this._data.reverse[item.getSiblingIndex()]
            this.setItemData(this.outputItem, this.selectData)
            this.selectView.active = false
        }
    }

    onClickConfirm(event: EventTouch){
        let param = {
            boxItemID : this._data.boxItemID,
            gatherId : this._data.gatherId,
            itemNum : this.inputNum,
            moneytype : this.selectData.moneytype,
            name: this.outputItem.name
        }
        
        let popCfg = {
            txt_desc: `是否消耗【${this._data.name}×${this.inputNum}】兑换【${param.name}×${this.selectData.num * this.inputNum}】？`, //正文内容
            alignLeftTop: false,   //正文是否从左上开始
            buttonsMap: [{
                label: GConstants.BtnConf.Label_Confirm,
                click: () => {
                    PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
                    UserController.getInstance().reqBagPackPropExchange(param);
                    this.node.destroy();
                }
            },
            {
                label: GConstants.BtnConf.Label_Cancel,
                click: () => {
                    PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
                }
            }],
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, popCfg)
    }

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    onClickSelectView(){
        this.selectView.active = false
    }

    onDestroy() {

    };
}