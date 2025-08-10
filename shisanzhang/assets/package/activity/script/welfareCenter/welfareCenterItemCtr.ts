import { Node, _decorator } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { JumpHelper } from '../../../base/framework/manager/JumpHelper';
const { ccclass, property } = _decorator;
/**
 *  活动item
 */
@ccclass('welfareCenterItemCtr')
export class welfareCenterItemCtr extends TableCell {
    
    @property(Node)
    icon:Node = null;
    
    @property(Node)
    reddot:Node = null;
    
    private _itemData: any;

    start() {
        // 监听红点刷新
		EventManager.addListener(AppEvent.NOTIFY_UPDATE_RED_DOT, this.updateRedDot, this)
    }

    updateRedDot(event = null, keyType = null, params = null) {
        console.log('红点刷新this._itemData', this._itemData)
        if(this._itemData && this._itemData.act_id){
            if(keyType){
                let actKey = GConstants.ActivityIDMap[this._itemData.act_id]
                if(actKey == keyType){
                    this.refreshRedDot();
                }
            }else{
                this.refreshRedDot();
            }
        }
    }
    
    refreshRedDot(){
        let actKey = GConstants.ActivityIDMap[this._itemData.act_id]
        if(actKey){
            // 刷新红点
            this.reddot.active = GCache.Activity.hasRedDot(actKey);
            // 控制活动显隐
            let hide = GCache.Activity._checkActivityRemove(this._itemData);
            this.node.active = !hide;
        }
    }


    updateData(data : any) {
        this._itemData = data;
        this.icon.getComponent(SpriteLoad).setRemoteUrl(data.img)
        this.reddot.active = data.hasReddot;
        this.refreshRedDot()
    }

    onClickItem() {
        JumpHelper.getInstance().jumpToViewByActID(this._itemData.act_id, {param: this._itemData}, this._itemData)
    }

    onDestroy(): void {
    }
}


