/**
 * Name = BagItem
 * URL = db://assets/package/hall/modules/bag/BagItem.ts
 * Time = Thu Mar 07 2024 10:42:03 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 */

import { Label, Node, Sprite, _decorator } from "cc";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { AppEvent } from "../../../base/config/AppEvent";
import SpriteLoad from "../../../base/framework/gui/sprite/SpriteLoad";
import { TableCell } from "../../../base/framework/gui/tableView/TableCell";
import { EventManager } from "../../../base/framework/manager/EventManager";
const { property, ccclass, menu } = _decorator

@ccclass("BagItem")
@menu('hall/modules/BagItem')
export class BagItem extends TableCell {
    @property(Label)
    nameLbl:Label = null;
    @property(Node)
    activeBg:Node = null;

    @property(Label)
    numLbl:Label = null;

    @property(Node)
    leftTimeBg:Node = null;
    @property(Label)
    leftTimeLbl:Label = null;

    @property(Sprite)
    icon:Sprite = null;
    @property(SpriteLoad)
    iconLoad:SpriteLoad = null;

    private _itemData = null;

    onLoad(){
        EventManager.addListener(AppEvent.USER_CLICK_BACKPACK_ITEM, this.setBgActive, this)
    }

    updateData(data){
        this._data = data;
        this._itemData = data;
        this.nameLbl.string = Utils.string_subString(data.name, 12)
        this.numLbl.string = "数量:" + data.number;
        this.icon.spriteFrame = null;
        let iconPath = GCache.PropsConf.getPropIconUrlByID(this._data.boxItemID)
        this.iconLoad.setRemoteUrl(iconPath)

        if (data.day == -1 || data.day > 10){
            this.leftTimeBg.active = false;
        } else{
            this.leftTimeBg.active = true;
            let day = data.day - 1 ;
            let str = day + "天到期";
            let nowTime = new Date().getTime()/1000
            if (data.expiresTime - nowTime <= 86400){
                if (data.expiresTime - nowTime <= 0){
                    str = "已过期";
                }else if (data.expiresTime - nowTime <= 3600){
                    str = "不足1小时";
                }else{
                    str = "不足1天";
                }
            }
            this.leftTimeLbl.string = str;
        }
    }

    setBgActive(event, data){
        if(!this._itemData || !data){
            return;
        }
        if(this._itemData?.boxItemID == data.boxItemID){
            this.activeBg.active = true;
        }else{
            this.activeBg.active = false;
        }
    }

    onClick(){
        this.activeBg.active = true;
        EventManager.dispatch(AppEvent.USER_CLICK_BACKPACK_ITEM, this._itemData)
        // PopupController.getInstance().onOpenView("", UIID.BagItemInfoPrefab, this._data, null, null, true);
    }
}