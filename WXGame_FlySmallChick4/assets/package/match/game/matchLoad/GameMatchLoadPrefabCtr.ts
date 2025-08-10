/**
 * Name = GameMatchLoadPrefabCtr
 * URL = db://assets/package/match/game/matchLoad/GameMatchLoadPrefabCtr.ts
 * Time = Mon Apr 15 2024 11:35:30 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, ProgressBar, Sprite, SpriteFrame, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GConstants } from '../../../base/config/GameConstant';
import { UIID } from '../../../base/config/UIConfig';
import { inf_MatchData } from '../../../base/framework/InterfaceDefines';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameMatchLoadPrefabCtr')
@menu('prefab/match/game/GameMatchLoadPrefabCtr')
export class GameMatchLoadPrefabCtr extends BaseComponent {
    /** 比赛名称 */
    @property({ tooltip: "比赛名称", type: Label })
    private labelMatchName: Label | null = null;

    /** 人数 */
    @property({ tooltip: "人数", type: Label })
    private labelPeople: Label | null = null;

    /** 人数提示 */
    @property({ tooltip: "人数提示", type: Label })
    private labelPlayerNumTips: Label | null = null;

    /** 奖励提示 */
    @property({ tooltip: "奖励提示", type: Label })
    private labelAwardTips: Label | null = null;

    /** 时间提示 */
    @property({ tooltip: "时间提示", type: Label })
    private labelTime: Label | null = null;

    /** 进度条 */
    @property({ tooltip: "进度条", type: ProgressBar })
    private progressBar: ProgressBar | null = null;

    /** 奖励列表 */
    @property({ tooltip: "奖励列表", type: ListView })
    private awardListView: ListView | null = null;

    /** 倒计时节点 */
    @property({ tooltip: "倒计时节点", type: Node })
    private nodeTimeCount: Node | null = null;

    /** 倒计时图片 */
    @property({ tooltip: "倒计时图片", type: Sprite })
    private spriteTimeCount: Sprite | null = null;

    /** 倒计时图片资源 */
    @property({ tooltip: "倒计时图片资源", type: SpriteFrame })
    private spriteFrameTime0: SpriteFrame | null = null;

    /** 倒计时图片资源 */
    @property({ tooltip: "倒计时图片资源", type: SpriteFrame })
    private spriteFrameTime1: SpriteFrame | null = null;

    /** 倒计时图片资源 */
    @property({ tooltip: "倒计时图片资源", type: SpriteFrame })
    private spriteFrameTime2: SpriteFrame | null = null;

    /** 倒计时图片资源 */
    @property({ tooltip: "倒计时图片资源", type: SpriteFrame })
    private spriteFrameTime3: SpriteFrame | null = null;

    /** 计时 */
    private _timeHandler: number = 0;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_MATCH_UNSIGNUP]: "updateMatchUnSignup",
        [AppEvent.UPDATE_MATCH_UPDATE_PEOPLE]: "updateMatchPeople",
        [AppEvent.UPDATE_MATCH_DETAIL]: "updateMatchDetail",
        [AppEvent.UPDATE_MATCH_START_TIMEOUT]: "updateMatchStartTimeout",
    }

    onLoad() {
        this.initView();
        this.updateView();
        this.updateMatchStartTimeout("")
    };


    start() {
    };

    /** 初始化界面 */
    initView() {
        this.nodeTimeCount.active = false;
    };

    /** 更新界面 */
    updateView() {
        let matchData = GCache.MatchData.getMatchRoom();
        this.updateViewBase(matchData);
        this.updateViewAward(matchData);
        this.updateViewPeople(matchData);
        this.updateViewTime(matchData);
    };

    updateViewBase(data: inf_MatchData) {
        this.labelMatchName.string = data.mname;
        this.labelPlayerNumTips.string = Utils.string_format("最低开赛人数：{0}", data.requestnum);
    };

    updateViewAward(data: inf_MatchData) {
        let matchDetail = GCache.MatchData.getMatchDetail(data.id);
        if (Utils.isNull(matchDetail))  {
            return;
        }
        
        this.awardListView.setData(matchDetail.award);
        this.labelAwardTips.string = Utils.string_format("奖圈：{0}", matchDetail.awardcount)
    };
    
    updateViewPeople(data: inf_MatchData) {
        this.labelPeople.string = Utils.string_format("已加入：{0}", data.allapplynum);


        if (data.allapplynum > 0 && data.requestnum > 0) {
            this.progressBar.progress = Math.max(0.16, data.allapplynum / data.requestnum);
        } else {
            this.progressBar.progress = 0;
        }
    };

    updateViewTime(data: inf_MatchData) {
        let stime = data.stime;
        let serverTime = GCache.User.getServerTime();
        this.setDataTimeCount(stime - serverTime);
        this.stopScheduler(this._timeHandler);
        this._timeHandler = this.addScheduler(1, () => { 
            let serverTime = GCache.User.getServerTime();
            this.setDataTimeCount(stime - serverTime);
        });
    }

    setDataTimeCount(detal: number) {
        if (detal == 0) {
            this.spriteTimeCount.spriteFrame = this.spriteFrameTime0;
            this.nodeTimeCount.active = true;
        } else if (detal == 1) {
            this.spriteTimeCount.spriteFrame = this.spriteFrameTime1;
            this.nodeTimeCount.active = true;
        } else if(detal == 2) {
            this.spriteTimeCount.spriteFrame = this.spriteFrameTime2;
            this.nodeTimeCount.active = true;
        } else if(detal == 3) {
            this.spriteTimeCount.spriteFrame = this.spriteFrameTime3;
            this.nodeTimeCount.active = true;
        }

        this.setTimeString(detal);
    }

    setTimeString(detal: number) {
        let time = Math.max(detal, 0);
        let min = Math.floor(time % 3600 / 60);
        let sec = time % 60
        let minStr = min >= 10? "" + min : "0" + min;
        let secStr = sec >= 10? "" + sec : "0" + sec;
        this.labelTime.string = Utils.string_format("{0}:{1}", minStr, secStr)
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        
        let matchData = GCache.MatchData.getMatchRoom();
        
        let str = Utils.table_isEmpty(matchData.fee)? "马上就开赛了，现在退出等于退赛。" : "马上就开赛了，现在退出等于退赛，报名费退还。"

        let param = {
            txt_desc: str,
            alignLeftTop: false,
            notshowClose: true,
            buttonsMap: [
                {
                    label: "确定退出",
                    click: () => {
                        EventManager.dispatch(AppEvent.NET_REQ_MATCH_UNSIGNUP, matchData);
                    }
                },
                {
                    label: GConstants.BtnConf.Label_Cancel,
                    click: () => {
                    }
                },
            ],
            title: ""
        }
        PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
    };

    /** 退赛更新 */
    updateMatchUnSignup(event) {
        EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
    }

    /** 更新人数 */
    updateMatchPeople(event, data: inf_MatchData) {
        this.updateViewPeople(data);
    }

    /** 更新比赛详情 */
    updateMatchDetail(event) {
        let matchData = GCache.MatchData.getMatchRoom();
        this.updateViewAward(matchData);
    }

    /** 更新比赛超时 */
    updateMatchStartTimeout(event) {
        let timeOutData = GCache.MatchData.getMatchTimeOut();
        let matchData = GCache.MatchData.getMatchRoom();
    
        if (Utils.table_isEmpty(timeOutData) || Utils.table_isEmpty(matchData) || matchData.id != timeOutData.id) {
            return;
        }

        let calback = function() {
            EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
        }
        
        let errorType = timeOutData.errorType;
        if (errorType == GConstants.MatchStartTimeoutError.WAIT_LONG_TIME) {
            let str = Utils.string_format("<color=#808080>您报名的</color><color=#FF3434> {0} </color><color=#808080>因长时间未开始比赛，比赛无法开始，请重新报名。</color>", matchData.mname)
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "比赛取消", data: str, callback: calback, isShowClose: false}, null, null, true)
        } else if (errorType == GConstants.MatchStartTimeoutError.MATCH_START_ERROR) {
            let str = Utils.string_format("<color=#808080>您报名的</color><color=#FF3434> {0} </color><color=#808080>因系统问题，比赛无法开始，请重新报名。</color>", matchData.mname)
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "比赛取消", data: str, callback: calback, isShowClose: false}, null, null, true)
        } else if (errorType == GConstants.MatchStartTimeoutError.MATCH_CONTINUE_ERROR || 
            errorType == GConstants.MatchStartTimeoutError.MATCH_LONG_TIME_NOT_END || 
            errorType == GConstants.MatchStartTimeoutError.UNKOWN_REASON) {
            let str = Utils.string_format("<color=#808080>您报名的</color><color=#FF3434> {0} </color><color=#808080>因比赛异常，无法继续游戏，请重新报名。</color>", matchData.mname)
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "比赛取消", data: str, callback: calback, isShowClose: false}, null, null, true)
        } else {
            let str = Utils.string_format("<color=#808080>您报名的</color><color=#FF3434> {0} </color><color=#808080>因报名人数未满最低报名人数要求，遗憾取消，谢谢您的参与。</color>", matchData.mname)
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "比赛取消", data: str, callback: calback, isShowClose: false}, null, null, true)
        }

        GCache.MatchData.updateMatchTimeOut(null);
    }

    /** 奖励 */
    onClickAward(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        let matchData = GCache.MatchData.getMatchRoom();
        let matchDetail = GCache.MatchData.getMatchDetail(matchData.id);
        if (Utils.table_isEmpty(matchDetail)) {
            return;
        }
        PopupController.getInstance().onOpenView("", UIID.MatchRulePrefab, {tab: 0, matchDetail: matchDetail}, null, null, true);
    };

    /** 销毁 */
    onDestroy() {

    };
}