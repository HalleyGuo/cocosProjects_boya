/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, Widget, _decorator } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { UIID } from '../../../base/config/UIConfig';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('BagCtr')
@menu('prefab/temp/BagCtr')
export class BagCtr extends BaseComponent {
    @property(Node)
    bg:Node = null;
    @property(Widget)
    content:Widget = null;
    
    @property(Node)
    exchangeNode:Node = null;
    @property(Label)
    quanNum:Label = null;

    @property(Node)
    noGoodsLbl:Node = null;
    @property(ListView)
    listView:ListView = null;

    @property(Node)
    tab1:Node = null;

    @property(Node)
    tab2:Node = null;
    
    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NET_CMD_RESP_USER_BACKPACK_CHANGE]: "updateCurList",
        [AppEvent.NET_CMD_RESP_USER_BACKPACK_END]: "onBackpackData",
    }
    
    curType = '';
    data: { commonProp: any[]; entity: any[]; };

    isFristLoad = true;

    onLoad() {
        //更新背包配置数据
		EventManager.dispatch(AppEvent.NET_CMD_REQ_USER_BACKPACK);
        
    };
    
    initView() {
        this.data = GCache.BackPack.BagData
        this.scheduleOnce(()=>{
            this.onClickTab(null, "1");
        }, 0)
    };

    onClickTab(event: EventTouch, custom: string) {
        if(this.curType == custom){
            return;
        }
        this.curType = custom;
        this.tab1.getChildByName('Checkmark').active = custom == "1";
        this.tab2.getChildByName('Checkmark').active = custom == "2";
        this.updateContent();
    };

    updateContent(){
        GCache.BackPack.filterExpireProp()
        if (!this.data) return
        if (this.curType == "1"){
            this.listView.setData(this.data.commonProp)
            EventManager.dispatch(AppEvent.USER_CLICK_BACKPACK_ITEM, this.data.commonProp[0])
            this.noGoodsLbl.active = this.data.commonProp.length <= 0
            this.bg.active = this.data.commonProp.length > 0
        }else if (this.curType == "2"){
            this.listView.setData(this.data.entity)
            EventManager.dispatch(AppEvent.USER_CLICK_BACKPACK_ITEM, this.data.entity[0])
            this.noGoodsLbl.active = this.data.entity.length <= 0
            this.bg.active = this.data.entity.length > 0
        }
    }

    updateCurList(data: any = null) {
        if (!this.data) return
        if (this.curType == "1"){
            this.listView.setData(this.data.commonProp)
            EventManager.dispatch(AppEvent.USER_CLICK_BACKPACK_ITEM, this.data.commonProp[0])
            this.noGoodsLbl.active = this.data.commonProp.length <= 0
            this.bg.active = this.data.commonProp.length > 0
        }else if (this.curType == "2"){
            this.listView.setData(this.data.entity)
            EventManager.dispatch(AppEvent.USER_CLICK_BACKPACK_ITEM, this.data.entity[0])
            this.noGoodsLbl.active = this.data.entity.length <= 0
            this.bg.active = this.data.entity.length > 0
        }
    }

    onBackpackData(){
        if(this.isFristLoad){
            this.isFristLoad = false;
            this.initView();
        }else{
            GCache.BackPack.filterExpireProp()
            this.data = GCache.BackPack.BagData
            this.updateCurList()
        }
        
    }

    onClickExchangeHistory(event: EventTouch, custom: string) {
        PopupController.getInstance().onOpenView("", UIID.BagExchangeHistoryPrefab, null, null, null, true);
    };

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    onDestroy() {

    };
}