/**
 * Name = MatchStateMechine
 * URL = db://assets/proj/controllers/match/MatchStateMechine.ts
 * Time = Wed Apr 17 2024 11:17:39 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../utils/Utils";
import { GCache } from "../../../cache/GCache";
import { GConstants } from "../../../config/GameConstant";
import { UIID } from "../../../config/UIConfig";
import { PopupController } from "../PopupController";

/** 状态事件 */
export const MatchStateAction = {
    MatchLoad: "MatchLoad",
    MatchStart: "MatchStart",
    MatchWait: "MatchWait",
    MatchContinue: "MatchContinue",
    MatchEnd: "MatchEnd",
    MatchSettle: "MatchSettle",
    MatchReset: "MatchReset",
}

enum MatchState {
    None,
    MatchLoad,
    MatchGamePlay,
    MatchWait,
    MatchOver,
    MatchSettle,
};

const MatchStateName = {
    [MatchState.None]: "None",
    [MatchState.MatchLoad]: "MatchLoad",
    [MatchState.MatchGamePlay]: "MatchGamePlay",
    [MatchState.MatchWait]: "MatchWait",
    [MatchState.MatchOver]: "MatchOver",
    [MatchState.MatchSettle]: "MatchSettle",
};

const MatchStateViewConfig: { [key: number]: {[key: number]: number} } = {
    [MatchState.MatchLoad] : {
        [GConstants.MatchType.FIXED_TIME_MATCH] : UIID.GameMatchLoadPrefab,
    },
    [MatchState.MatchGamePlay] : {
    },
    [MatchState.MatchWait] : {
        [GConstants.MatchType.FIXED_TIME_MATCH] : UIID.GameMatchWaitPrefab,
    },
    [MatchState.MatchOver] : {
    },
    [MatchState.MatchSettle] : {
        [GConstants.MatchType.FIXED_TIME_MATCH] : UIID.GameMatchSettlePrefab,
    }
} 

const MatchStateEventConfig: { [key: number]: {[key: string]: number} } = {
    [MatchState.None] : {
        [MatchStateAction.MatchLoad] : MatchState.MatchLoad,
    },
    [MatchState.MatchLoad] : {
        [MatchStateAction.MatchStart] : MatchState.MatchGamePlay,
        [MatchStateAction.MatchContinue] : MatchState.MatchGamePlay,
    },
    [MatchState.MatchGamePlay] : {
        [MatchStateAction.MatchWait] : MatchState.MatchWait,
        [MatchStateAction.MatchEnd] : MatchState.MatchOver,
    },
    [MatchState.MatchWait] : {
        [MatchStateAction.MatchWait] : MatchState.MatchWait,
        [MatchStateAction.MatchContinue] : MatchState.MatchGamePlay,
        [MatchStateAction.MatchEnd] : MatchState.MatchOver,
    },
    [MatchState.MatchOver] : {
        [MatchStateAction.MatchEnd] : MatchState.MatchOver,
        [MatchStateAction.MatchSettle] : MatchState.MatchSettle,
    },
    [MatchState.MatchSettle] : {
        [MatchStateAction.MatchReset] : MatchState.None,
    }
}

export class MatchStateMechine {
    private _state: MatchState = MatchState.None;

    private static _instance = null;

    public static get instance(): MatchStateMechine {
        if (!this._instance || this._instance == null) {
            this._instance = new MatchStateMechine();
        }
        return this._instance;
    }

    /** 实例化 */
    constructor() {
    };
    
    init() {
        this._state = MatchState.None;
    }

    execute(action: string, data: any = null) {
        console.log("比赛状态执行action", action)
        let eventConfig = MatchStateEventConfig[this._state];
        if (Utils.isNotNull(eventConfig)) {
            if (Utils.isNotNull(eventConfig[action])) {
                console.log("比赛状态执行action完成", MatchStateName[this._state], MatchStateName[eventConfig[action]])
                
                this.clear()
                this._state = eventConfig[action]
                this.addMatchStateView(this._state);
            } else {
                console.log("比赛状态配置异常：缺少事件配置", MatchStateName[this._state], action)
            }
        } else {
            console.log("比赛状态配置异常：缺少状态配置", this._state)
        }
    }

    reconnect() {
        console.log("比赛状态重连", this._state)
        this.clear()
        if (MatchStateViewConfig[this._state]) {
            this.addMatchStateView(this._state);
        }
    }

    addMatchStateView(status: MatchState) {
        let matchData = GCache.MatchData.getMatchRoom();
        if (Utils.table_isEmpty(matchData)) {
            console.log("比赛界面显示异常：缺少房间数据")
            return;
        }
        
        let matchGameStateViewConfig = MatchStateViewConfig[status];
        if (Utils.isNull(matchGameStateViewConfig)) {
            console.log("比赛界面显示异常：缺少界面状态配置")
            return;
        }
        
        let view = matchGameStateViewConfig[matchData.type];
        if (Utils.isNull(view)) {
            console.log("比赛界面显示异常：缺少界面类型配置")
            return;
        }

        if (!GCache.User.IsRoom) {
            console.log("比赛界面显示异常：不在房间中")
            return;
        }

        PopupController.getInstance().onOpenView("", view, {}, {});
    }

    removeMatchStateView(status: MatchState) {
        let matchData = GCache.MatchData.getMatchRoom();
        if (Utils.table_isEmpty(matchData)) {
            console.log("比赛界面关闭异常：缺少房间数据")
            return;
        }
        
        let matchGameStateViewConfig = MatchStateViewConfig[status];
        if (Utils.isNull(matchGameStateViewConfig)) {
            console.log("比赛界面关闭异常：缺少界面状态配置")
            return;
        }
        

        let view = matchGameStateViewConfig[matchData.type];
        if (Utils.isNull(view)) {
            console.log("比赛界面显示异常：缺少界面类型配置")
            return;
        }
        
        PopupController.getInstance().onCloseView("", view);
    }

    clear() {
        this.removeMatchStateView(MatchState.MatchLoad)
        this.removeMatchStateView(MatchState.MatchWait)
        this.removeMatchStateView(MatchState.MatchSettle)
    }
}
