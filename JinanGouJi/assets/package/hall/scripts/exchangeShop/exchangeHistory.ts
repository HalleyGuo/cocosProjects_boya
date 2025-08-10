/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, ScrollView, Widget, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ExchangeHistory')
@menu('prefab/exchange/ExchangeHistory')
export class ExchangeHistory extends BaseComponent {
   
    @property(Widget)
    content:Widget = null;
    
    @property(Node)
    scrollView:Node = null;
    // @property(ListView)
    // listView:ListView = null;

    @property(Node)
    noHistoryIcon:Node = null;
    
    

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.NET_CMD_RESP_USER_BACKPACK_RECORD]: "updateView",
        [AppEvent.VIEW_DIAMOND_REFRESH]: "refreshView",
    }

    onLoad() {
        this.scheduleOnce(()=>{
            this.updateView();
        }, 0)
    };
    

    initRecordList() {
        this.scrollView.on("bounce-bottom", this.OnScrollEnd, this);
        let data = GCache.ExchangeShop.getRecordList();
        if(Utils.table_isEmpty(data)){
            this.noHistoryIcon.active = true;
            return;
        }
        this.noHistoryIcon.active = false;
        let offset = this.scrollView.getComponent(ScrollView).getMaxScrollOffset();
        this.scrollView.getComponent(ListView).setData(data)
        this.scrollView.getComponent(ScrollView).scrollTo(offset);
    }

    /**底部回弹，获取下一页的数据 */
    OnScrollEnd(){
        GCache.ExchangeShop.getNextPageRecord();
    }

    updateView() {
        this.initRecordList();
    }
    
    refreshView(event, param) {
        if(param?.tag == "refreshRecord"){
            this.initRecordList();
        }
    }

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    }

    onDestroy() {

    }
}