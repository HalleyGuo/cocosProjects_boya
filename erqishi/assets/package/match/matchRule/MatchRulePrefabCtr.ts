/**
 * Name = MatchRulePrefabCtr
 * URL = db://assets/package/match/matchRule/MatchRulePrefabCtr.ts
 * Time = Tue Apr 02 2024 10:06:01 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, ScrollView, ToggleContainer, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import ListView from '../../base/framework/gui/tableView/ListView';
import { inf_MatchDetailData } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchRulePrefabCtr')
@menu('prefab/match/matchRule/MatchRulePrefabCtr')
export class MatchRulePrefabCtr extends BaseComponent {
    /** 分页标签 */
    @property({ tooltip: "分页标签", type: ToggleContainer })
    toggleGroup: ToggleContainer = null!;
    
    /** 奖励详情分页内容 */
    @property({ tooltip: "奖励详情分页内容", type: Node })
    private tabContentAward: Node | null = null;

    /** 规则详情分页内容 */
    @property({ tooltip: "规则详情分页内容", type: Node })
    private tabContentRule: Node | null = null;

    /** 奖励列表 */
    @property({ tooltip: "奖励列表", type: ListView })
    private listViewAward: ListView | null = null;

    /** 规则列表 */
    @property({ tooltip: "规则列表", type: ScrollView })
    private scrollViewRule: ScrollView | null = null;

    /** 规则文字 */
    @property({ tooltip: "规则文字", type: Label })
    private labelRule: Label | null = null;

    //内容列表
    private _contentList: Node[] = null;
    
    //当前选择tab
    private _curSeletedTab: number = 0;

    //比赛详细数据
    private _data: inf_MatchDetailData = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.initData();
        this.initView();
        this.updateView();
    };


    start() {

    };

    initData() {
        let comp = this.node.getComponent(DelegateComponent);
		if (comp) {
            let data = comp.getParams()
            if (!Utils.table_isEmpty(data)) {
                this._data = data["matchDetail"];
                this._curSeletedTab = data["tab"];
            }
		}
    };

    /** 初始化界面 */
    initView() {
        this._contentList = [this.tabContentAward, this.tabContentRule];

        if (!Utils.table_isEmpty(this._data)) {
            this.initViewAward();
            this.intViewRule();
        }
    };
    
    initViewAward() {
        this.listViewAward.setData(this._data.award);
    }

    intViewRule() {
        this.labelRule.string = this._data.desc;
    }

    /** 更新界面 */
    updateView() {
        this._contentList.forEach((value, index, array) => {
            value.active = (index == this._curSeletedTab);
        });

        this.toggleGroup.toggleItems.forEach((value, index, array) => {
            value.isChecked = (index == this._curSeletedTab);
        });
        
        this.listViewAward.node.getComponent(ScrollView).scrollToTop(0.01, false);
        this.scrollViewRule.scrollToTop(0.01, false);
    };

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

    /** 销毁 */
    onDestroy() {

    };
}