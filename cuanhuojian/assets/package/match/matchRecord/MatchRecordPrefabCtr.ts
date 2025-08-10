/**
 * Name = MatchRecordPrefabCtr
 * URL = db://assets/package/match/matchRecord/MatchRecordPrefabCtr.ts
 * Time = Tue Apr 02 2024 10:03:51 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, ScrollView, ToggleContainer, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import ListView from '../../base/framework/gui/tableView/ListView';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchRecordPrefabCtr')
@menu('prefab/match/matchRecord/MatchRecordPrefabCtr')
export class MatchRecordPrefabCtr extends BaseComponent {
    /** 分页标签 */
    @property({ tooltip: "分页标签", type: ToggleContainer })
    toggleGroup: ToggleContainer = null!;
    
    /** 战绩统计分页内容 */
    @property({ tooltip: "战绩统计分页内容", type: Node })
    private tabContentRecordNum: Node | null = null;

    /** 历史战绩分页内容 */
    @property({ tooltip: "历史战绩分页内容", type: Node })
    private tabContentRecordList: Node | null = null;

    ///////////////////////////////// 历史战绩 ////////////////////////////////////

    /** 历史战绩 */
    @property({ tooltip: "历史战绩", type: Node })
    private recordView: Node | null = null;
    
    /** 历史战绩列表 */
    @property({ tooltip: "历史战绩列表", type: ListView })
    private listViewRecord: ListView | null = null;

    /** 奖励累历史战绩空提示计空提示 */
    @property({ tooltip: "历史战绩空提示", type: Node })
    private emptyViewRecord: Node | null = null;

    ///////////////////////////////// 战绩统计 ////////////////////////////////////

    /** 奖励累计 */
    @property({ tooltip: "奖励累计", type: ListView })
    private listViewAward: ListView | null = null;

    /** 奖励累计空提示 */
    @property({ tooltip: "奖励累计空提示", type: Node })
    private emptyViewAward: Node | null = null;
    
    /** 冠军次数 */
    @property({ tooltip: "冠军次数", type: Label })
    private labelNumRank1: Label | null = null;

    /** 亚军次数 */
    @property({ tooltip: "亚军次数", type: Label })
    private labelNumRank2: Label | null = null;

    /** 季军次数 */
    @property({ tooltip: "季军次数", type: Label })
    private labelNumRank3: Label | null = null;

    /** 总场次 */
    @property({ tooltip: "总场次", type: Label })
    private labelNumMatch: Label | null = null;

    /** 获奖次数 */
    @property({ tooltip: "获奖次数", type: Label })
    private labelNumAward: Label | null = null;

    /** 获奖率 */
    @property({ tooltip: "获奖率", type: Label })
    private labelNumAwardRate: Label | null = null;
    
    //////////////////////////////////////////////////////////////////////////////////
    //内容列表
    private _contentList: Node[] = null;

    //当前选择tab
    private _curSeletedTab: number = 0;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_MATCH_RECORD]: "updateMatchRecord",
        [AppEvent.UPDATE_MATCH_RECORD_LIST]: "updateMatchRecordList",
    }

    onLoad() {
        this.initView();
        this.updateView();
    };


    start() {
        EventManager.dispatch(AppEvent.NET_REQ_MATCH_RECORD);
        EventManager.dispatch(AppEvent.NET_REQ_MATCH_RECORD_LIST);
    };

    /** 初始化界面 */
    initView() {
        this._contentList = [this.tabContentRecordNum, this.tabContentRecordList];

        // this.detailView.active = false;
        this.emptyViewRecord.active = false;
        this.listViewRecord.node.active = false;
    };

    /** 更新界面 */
    updateView() {
        this._contentList.forEach((value, index, array) => {
            value.active = (index == this._curSeletedTab);
        });

        this.toggleGroup.toggleItems.forEach((value, index, array) => {
            value.isChecked = (index == this._curSeletedTab);
        });
        this.listViewRecord.node.getComponent(ScrollView).scrollToTop(0.01, false);
        this.listViewAward.node.getComponent(ScrollView).scrollToTop(0.01, false);
    };

    updateMatchRecord(event) {
        let data = GCache.MatchData.getMatchRecord();

        if (Utils.table_isEmpty(data.awards_data)) {
            this.emptyViewAward.active = true;
            this.listViewAward.node.active = false;
        } else {
            this.emptyViewAward.active = false;
            this.listViewAward.node.active = true;
            this.listViewAward.setData(data.awards_data);
        }

        this.labelNumRank1.string = Utils.string_format("{0}次", data.champion_total);
        this.labelNumRank2.string = Utils.string_format("{0}次", data.second_place_total);
        this.labelNumRank3.string = Utils.string_format("{0}次", data.third_place_total);

        data.games_data.forEach((value, index, array) => {
            if (value.gameid == ClientInfo.CurrentGameID) {
                let rate = Math.floor(value.awards_total / Math.max(value.play_total, 1) * 100);
                this.labelNumMatch.string = String(value.play_total);
                this.labelNumAward.string = String(value.awards_total);
                this.labelNumAwardRate.string = Utils.string_format("{0}%", rate);
            }
        })
    }

    updateMatchRecordList(event) {
        let data = GCache.MatchData.getMatchRecordList();
        if(data.length > 0) {
            this.emptyViewRecord.active = false;
            this.listViewRecord.node.active = true;

            this.listViewRecord.setData(data)
        } else {
            this.emptyViewRecord.active = true;
            this.listViewRecord.node.active = false;
        }
    }

    onClickTab(event: Event, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        
        this._curSeletedTab = Utils.number_valueOf(custom, 0)
        this.updateView();
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    };


    ///////////////////////////////////////////////////////////////////////////////////
    /** 销毁 */
    onDestroy() {

    };
}