/**
 * Name = MatchDetailAwardItemPrefabCtr
 * URL = db://assets/package/match/matchDetail/MatchDetailAwardItemPrefabCtr.ts
 * Time = Mon Jul 01 2024 16:54:43 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, _decorator } from 'cc';
import { inf_MatchDetailDataAward } from '../../base/framework/InterfaceDefines';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchDetailAwardItemPrefabCtr')
@menu('prefab/match/matchDetail/MatchDetailAwardItemPrefabCtr')
export class MatchDetailAwardItemPrefabCtr extends TableCell {
    /** 排名文字 */
    @property({ tooltip: "排名文字", type: Label })
    private labelRank: Label | null = null;

    /** 奖励文字 */
    @property({ tooltip: "奖励文字", type: Label })
    private labelAward: Label | null = null;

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

    updateData(data: inf_MatchDetailDataAward, allData: inf_MatchDetailDataAward[]){
        this._data = data;

        this.labelAward.string = data.desc;
        this.labelRank.string = data.rank;
    }

    /** 销毁 */
    onDestroy() {

    };
}