/**
 * Name = MatchHallPrefabCtr
 * URL = db://assets/package/match/matchHall/MatchHallPrefabCtr.ts
 * Time = Mon Apr 01 2024 15:16:18 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, _decorator, macro } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_MatchData } from '../../base/framework/InterfaceDefines';
import ListView from '../../base/framework/gui/tableView/ListView';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchHallPrefabCtr')
@menu('prefab/match/matchHall/MatchHallPrefabCtr')
export class MatchHallPrefabCtr extends BaseComponent {
    /** 比赛列表 */
    @property({ tooltip: "比赛列表", type: ListView })
    private matchHallListView: ListView | null = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.USER_UPDATE_PROPERTY]: "updateMatchList",
        [AppEvent.UPDATE_MATCH_LIST]: "updateMatchList",
        [AppEvent.SIGNUP_MATCH]: "signUpMatch",
        [AppEvent.UPDATE_MATCH_SIGNUP]: "updateMatchSignUp",
        [AppEvent.UPDATE_MATCH_UNSIGNUP]: "updateMatchSignUp",
        [AppEvent.UPDATE_BROADCAST_MATCH_ENTER]: "updateBroadcastMatchEnter",
        [AppEvent.NOTIFY_MATCH_TIPS]: "notifyMatchTips",
    }

    onLoad() {
        this.initView();
        this.updateView();

        EventManager.dispatch(AppEvent.NET_REQ_MATCH_LIST);

        let matchData = GCache.MatchData.getMatchNotify();
        this.print("比赛通知弹框", matchData);
        if (Utils.isNotNull(matchData)) {
            if (matchData.type == GConstants.MatchType.FIXED_TIME_MATCH) {
                if (matchData.stime > GCache.User.getServerTime()) {
                    this.notifyMatchTipsJump("", matchData);
                }
            }
            GCache.MatchData.setMatchNotify(null);
        }
    };


    start() {
    };

    onEnable() {
        this.print("启动比赛每3分钟更新定时器")
        this.unscheduleAllCallbacks();
        this.schedule(() => {
            this.print("执行比赛每3分钟更新定时器")
            EventManager.dispatch(AppEvent.NET_REQ_MATCH_LIST);
        }, 3 * 60, macro.REPEAT_FOREVER, 0);
    };

    onDisable() {
        this.print("关闭比赛每3分钟更新定时器")
        this.unscheduleAllCallbacks();
    };

    // // dirty的写法：由于大厅逻辑丢失调用路径，需要加入中间层逻辑恢复调用路径
    // onSetParams() {
    //     let params = this.params;
    //     console.log("MatchHallPrefabCtr.onSetParams", params);
    //     let showType = params["showType"];

    //     if (showType == "click") {
    //         EventManager.dispatch(AppEvent.NET_REQ_MATCH_LIST);
    //     } else if (showType == "room") {
    //         EventManager.dispatch(AppEvent.NET_REQ_MATCH_LIST);

    //         let matchData = GCache.MatchData.getMatchNotify();
    //         this.print("比赛通知弹框", matchData);
    //         if (Utils.isNotNull(matchData)) {
    //             if (matchData.type == GConstants.MatchType.FIXED_TIME_MATCH) {
    //                 if (matchData.stime > GCache.User.getServerTime()) {
    //                     this.notifyMatchTipsJump("", matchData);
    //                 }
    //             }
    //             GCache.MatchData.setMatchNotify(null);
    //         }
    //     } else if (showType == "jump") {
    //         EventManager.dispatch(AppEvent.NET_REQ_MATCH_LIST);
    //     }
    // }


    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView() {
        this.updateMatchList();
    };

    updateMatchList(event: string = null) {
        let matchList = GCache.MatchData.getMatchList();
        this.matchHallListView.setData(matchList);
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    };

    /** 战绩 */
    onClickRecord(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        PopupController.getInstance().onOpenView("", UIID.MatchRecordPrefab, null, null, null, true);
    };

    /** 处理报名 */
    signUpMatch(event: string, data: inf_MatchData) {
        console.log("signUpMatch", data)
        
        if (Utils.table_isEmpty(data)) {
            return;
        }

        let matchType = data.type;
        let matchStatus = data.status;
        if (matchType == GConstants.MatchType.FIXED_TIME_MATCH) {
            if (matchStatus == GConstants.MatchStatus.ALLOW_JOIN_IN || matchStatus == GConstants.MatchStatus.SIGN_UP_AND_ALLOW_JOIN_IN) {
                // 进入房间
                EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, data);
            } else if (matchStatus == GConstants.MatchStatus.HAVE_SIGN_UP) {
                
            } else if (matchStatus == GConstants.MatchStatus.NOT_SIGN_UP) {
                if (GCache.MatchData.checkMatchTime(data)) {
                    if (data.isVideoMatch == 1) {
                        Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), data)
                    } else if (GCache.MatchData.checkThreshold(data)) {
                        let canSignUp = GCache.MatchData.checkFeeList(data);
                        if (canSignUp) {
                            EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, data);
                        } else {
                            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 2, title: "报名费不足", data: data}, null, null, true)
                        }
                    } else {
                        let str = "<color=#808080>您的资产低于报名门槛，无法报名成功！</color>";
                        PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str}, null, null, true)
                    }
                } else {
                    let str = "<color=#808080>您已报名同时间内其他比赛</color>";
                    PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str}, null, null, true)
                }

            }
        } else {
        }
    }

    /**
     * 看完视频广告发奖励
     * @param status 是否成功
     * @returns 
     */
    __doCallBackWatchADs(status: boolean, matchData: inf_MatchData) {
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:看广告失败" });
            return;
        }

        let data = GCache.MatchData.getMatchById(matchData.id)
        if (Utils.isNull(data)) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "比赛已经开始" });
            return;
        }

        EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, data);
    }

    /** 报名更新 */
    updateMatchSignUp(event: string, data: inf_MatchData) {
        console.log("updateMatchSignUp", data)
        
        if (Utils.table_isEmpty(data)) {
            return;
        }

        this.updateMatchList();       
    }

    /** 通知进场更新 */
    updateBroadcastMatchEnter(event: string, data: inf_MatchData) {
        console.log("updateMatchEnter", data)
        
        
        if (Utils.table_isEmpty(data)) {
            return;
        }

        this.updateMatchList();       
    }

    /** 通知比赛提示 */
    notifyMatchTips(event: string, data: inf_MatchData) {
        this.print("notifyMatchTips", data);
        
        if (Utils.table_isEmpty(data)) {
            return;
        }

        let str = Utils.string_format("<color=#808080>您报名的</color><color=#FF3434> {0} </color><color=#808080>将于10分钟后开始比赛。</color>", data.mname)
        PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "开赛提醒", data: str}, null, null, true)
    }

    /** 通知比赛提示 */
    notifyMatchTipsJump(event: string, data: inf_MatchData) {
        this.print("notifyMatchTipsJump", data);
        
        if (Utils.table_isEmpty(data)) {
            return;
        }

        let callback = function(ret) {
            if (ret == "confirm") {
                EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, data);
            }
        }
        
        let str = Utils.string_format("<color=#808080>您报名的</color><color=#FF3434> {0} </color><color=#808080>即将开始比赛。</color>", data.mname)
        PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str, callback: callback}, null, null, true)
    }

    /** 销毁 */
    onDestroy() {
        EventManager.dispatch(AppEvent.EXIT_MATCH_HALL);
    };
}