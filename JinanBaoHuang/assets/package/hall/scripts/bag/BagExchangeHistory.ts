/**
 * Name = Bag
 * URL = db://assets/package/hall/modules/bag/Bag.ts
 * Time = Thu Mar 07 2024 10:41:09 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, Widget, _decorator } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { UserController } from '../../../base/proj/controllers/UserController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('BagExchangeHistory')
@menu('prefab/temp/BagExchangeHistory')
export class BagExchangeHistory extends BaseComponent {
    @property(Widget)
    topNode:Widget = null;
    @property(Widget)
    content:Widget = null;
    
    @property(ListView)
    listView:ListView = null;

    @property(Node)
    noHistoryIcon:Node = null;
    
    

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NET_CMD_RESP_USER_BACKPACK_RECORD]: "updateView",
    }

    onLoad() {
        UserController.getInstance().reqExchangeHistory()
        this.scheduleOnce(()=>{
            this.updateView();
        }, 0)
    };
    
    updateView() {
        this.noHistoryIcon.active = GCache.BackPack.exchangeHistory.length <= 0
        this.listView.setData(GCache.BackPack.exchangeHistory)
    };

    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy()
    };

    onDestroy() {

    };
}