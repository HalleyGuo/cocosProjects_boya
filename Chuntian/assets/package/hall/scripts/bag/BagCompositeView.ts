/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, Color, EventTouch, instantiate, Label, Node, _decorator } from 'cc';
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
 
@ccclass('BagCompositeView')
@menu('prefab/temp/BagCompositeView')
export class BagCompositeView extends BaseComponent {
    @property(SpriteLoad)
    icon:SpriteLoad = null;
    @property(Label)
    nameLbl:Label = null;
    @property(Label)
    numLbl:Label = null;


    @property(Node)
    content:Node = null;

    @property(Node)
    item:Node = null;

    private _data: any;
    
    
    
    onLoad() {
        this._data = this.node.getComponent(DelegateComponent)?.getParams() || {}
        this.setItemInfo();
        this.initView();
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
        this._data.compoundTable.forEach((data: any, idx) => {
            let node
            if (idx === 0){
                node = this.item
            }else{
                node = instantiate(this.item)
                this.content.addChild(node)
            }
            node.setSiblingIndex(idx)
            let propInfo = GCache.PropsConf.getPropsInfoById(data.target_id)

            let compoundNum = Math.floor(this._data.number / data.debris_num);
            let lbl = node.getChildByName("lbl").getComponent(Label)
            if (compoundNum >= 1){
                let leftNum = this._data.number % data.debris_num
                lbl.string = `合成${propInfo.item_name}×${compoundNum}（剩余${leftNum}碎片）`
                lbl.color = Color.WHITE
            }else{
                lbl.string = `合成${propInfo.item_name}（碎片数量不足）` 
                lbl.color = new Color("#808080")
                node.getComponent(Button).interactable = false
            }
        })
    };

    onClickItem(event: EventTouch, custom: string) {
        let idx = event.target.getSiblingIndex()
        let param = {
            boxItemID : this._data.boxItemID,
            gatherId : this._data.gatherId,
            itemNum : this._data.number,
            target_id : this._data.compoundTable[idx].target_id,
            clientType : this._data.clientType
        };

        let propInfo = GCache.PropsConf.getPropsInfoById(this._data.compoundTable[idx].target_id)
        let price = this._data.compoundTable[idx].debris_num
        let compoundNum = Math.floor(this._data.number / price);
        let popCfg = {
            txt_desc: `是否消耗【${this._data.name}×${compoundNum * price}】合成【${propInfo.item_name}×${compoundNum}】？`, //正文内容
            alignLeftTop: false,   //正文是否从左上开始
            buttonsMap: [{
                label: GConstants.BtnConf.Label_Confirm,
                click: () => {
                    PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
                    UserController.getInstance().reqBagPackPropUse(param);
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
        
        
    };

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    onDestroy() {

    };
}