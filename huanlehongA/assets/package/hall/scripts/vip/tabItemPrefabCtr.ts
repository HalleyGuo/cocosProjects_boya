/**
 * Name = tabItemPrefabCtr
 * URL = db://assets/package/hall/scripts/halltabItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, Node, _decorator } from 'cc';
import { AppEvent } from '../../../base/config/AppEvent';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../../base/framework/manager/EventManager';

const { ccclass, property, menu } = _decorator;
 
@ccclass('tabItemPrefabCtr')
@menu('prefab/hall/modules/tabItemPrefabCtr')
export class tabItemPrefabCtr extends TableCell {

    @property({ tooltip: "tab文本", type: Label })
    private text: Label | null = null;

    @property({ tooltip: "tab激活背景", type: Node })
    private activeTab: Node | null = null;

    @property({ tooltip: "tab激活文本", type: Label })
    private activeText: Label | null = null;

    _data: any = null;
    _activeTabIndex: number = -1;

    onLoad() {
        EventManager.addListener(AppEvent.EVENT_TAB_CLICK, this.onSelectTabChange, this);
    };

    updateData(data : any) {
        this._data = data;
        this.text.string = `贵族${data?.level}`;
        this.activeText.string = `贵族${data?.level}`;
        this.updateStatus();
    };

    updateStatus(){
        this.activeTab.active = this._data?.index == this._activeTabIndex;
    }

    onSelectTabChange(event, cuscom){
        this._activeTabIndex = Number(cuscom);
        this.updateStatus();
    };

    onClickTab() {
        EventManager.dispatch(AppEvent.EVENT_TAB_CLICK, this._data?.index);
    };

    onDestroy() {
        EventManager.removeListener(AppEvent.EVENT_TAB_CLICK, this);
    }
}