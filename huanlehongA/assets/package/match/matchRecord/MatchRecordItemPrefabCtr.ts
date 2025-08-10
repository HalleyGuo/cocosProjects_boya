/**
 * Name = MatchRecordItemPrefabCtr
 * URL = db://assets/package/match/matchRecord/MatchRecordItemPrefabCtr.ts
 * Time = Mon Apr 08 2024 18:38:41 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, Label, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { inf_MatchRecordListData } from '../../base/framework/InterfaceDefines';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchRecordItemPrefabCtr')
@menu('prefab/match/matchRecord/MatchRecordItemPrefabCtr')
export class MatchRecordItemPrefabCtr extends TableCell {
    /** 比赛时间 */
    @property({ tooltip: "比赛时间", type: Label })
    private labelTime: Label | null = null;

    /** 比赛名称 */
    @property({ tooltip: "比赛名称", type: Label })
    private labelName: Label | null = null;

    /** 比赛排名 */
    @property({ tooltip: "比赛排名", type: SpriteLabel })
    private labelRank: SpriteLabel | null = null;

    /** 奖励Icon */
    @property({ tooltip: "奖励Icon", type: SpriteLoad })
    private iconAward: SpriteLoad | null = null;

    /** 奖励数量 */
    @property({ tooltip: "奖励数量", type: Label })
    private labelNum: Label | null = null;
     
    /** 比赛数据 */
    _data: inf_MatchRecordListData = null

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

    updateData(data: inf_MatchRecordListData, allData: inf_MatchRecordListData[]){
        this._data = data;

        this.labelTime.string = Utils.timeParse(data.playtime, "{0}年{1}月{2}日");;
        this.labelName.string = Utils.string_subString(data.matchname,9);    
        if (data.rewards.length > 0) {
            this.labelRank.string = Utils.string_format("d{0}m", data.rank);

            this.iconAward.node.parent.active = true;

            let url = GCache.PropsConf.getPropIconUrlByID(data.rewards[0].type);
            this.iconAward.setRemoteUrl(url);
            this.labelNum.color = new Color("#FF8E33");
            this.labelNum.string = Utils.string_format("x{0}", data.rewards[0].value);
        } else {
            this.labelRank.string = "w";
            
            this.iconAward.node.parent.active = false;
            this.labelNum.color = new Color("#87B2FF");
            this.labelNum.string = "-";
        }
    }

    // /** 详情 */
    // onClickItem(event: EventTouch, custom: string) {
    //     EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
    //     EventManager.dispatch(AppEvent.SHOW_MATCH_RECORD_DETAIL, this._data);
    // };

    /** 销毁 */
    onDestroy() {

    };
}