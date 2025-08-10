/**
 * Name = MatchRecordAwardItemPrefabCtr
 * URL = db://assets/package/match/matchRecord/MatchRecordAwardItemPrefabCtr.ts
 * Time = Tue Apr 09 2024 10:25:27 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchRecordAwardItemPrefabCtr')
@menu('prefab/match/matchRecord/MatchRecordAwardItemPrefabCtr')
export class MatchRecordAwardItemPrefabCtr extends TableCell {
    /** 奖励图片 */
    @property({ tooltip: "奖励图片", type: SpriteLoad })
    private spriteAward: SpriteLoad | null = null;

    /** 奖励数量 */
    @property({ tooltip: "奖励数量", type: Label })
    private labelText: Label | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };


    start() {

    };

    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView() {

    };

    updateData(data: any, allData: any[]){
        this._data = data;

        if (Utils.isNotNull(data["type"]) && Utils.isNotNull(data["value"])) {
            let url = GCache.PropsConf.getPropIconUrlByID(data["type"]);
            this.spriteAward.getComponent(SpriteLoad).setRemoteUrl(url);
    
            this.labelText.string = String(data["value"]);
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}