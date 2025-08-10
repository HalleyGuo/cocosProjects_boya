/**
 * Name = MatchController
 * URL = db://assets/proj/controllers/MatchController.ts
 * Time = Fri Mar 29 2024 15:01:00 GMT+0800 (中国标准时间)
 * Author = harvyson
 * 控制器
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { inf_GameSceneType, inf_MatchAwardInfo, inf_MatchData, inf_MatchReconnectInfo, inf_MatchRoundInfo, inf_MatchScoreInfo, inf_MatchStageInfo, inf_MatchStageInfoDingJu, inf_MatchTimeOutInfo, inf_MatchUpdatePeopleInfo, inf_MatchUserBaseScoreInfo, inf_MatchUserRankInfo, inf_MatchUserStageInfo } from "../../framework/InterfaceDefines";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdHead, GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { MatchStateAction, MatchStateMechine } from "./match/MatchStateMechine";
import { PopupController } from "./PopupController";

export class MatchController extends BaseController {
    /** 报名数据 */
    private _matchDataSignUp: inf_MatchData = null;
    /** 订阅数据 */
    private _matchDataNotify: inf_MatchData = null;

    /** 退赛数据 */
    private _matchDataUnSignUp: inf_MatchData = null;

    /** 比赛重连标记 */
    private _matchReconnect: boolean = false;

    // 定义需要监听的事件
    event_defents = {
        // php
        [AppEvent.NET_REQ_MATCH_LIST]: "reqMatchList",
        [AppEvent.NET_RESP_MATCH_LIST]: "respMatchList",
        [AppEvent.NET_REQ_MATCH_DETAIL]: "reqMatchDetail",
        [AppEvent.NET_RESP_MATCH_DETAIL]: "respMatchDetail",
        [AppEvent.NET_REQ_MATCH_BASIC]: "reqMatchBasic",
        [AppEvent.NET_RESP_MATCH_BASIC]: "respMatchBasic",
        [AppEvent.NET_REQ_MATCH_RECORD]: "reqMatchRecord",
        [AppEvent.NET_RESP_MATCH_RECORD]: "respMatchRecord",
        [AppEvent.NET_REQ_MATCH_RECORD_LIST]: "reqMatchRecordList",
        [AppEvent.NET_RESP_MATCH_RECORD_LIST]: "respMatchRecordList",

        // server
        [AppEvent.NET_REQ_MATCH_SIGNUP]: "reqMatchSignUp",
        [AppEvent.NET_RESP_MATCH_SIGNUP]: "respMatchSignUp",
        [AppEvent.NET_RESP_MATCH_SIGNUP_ENTER]: "respMatchSignUpEnter",
        [AppEvent.NET_RESP_MATCH_SIGNUP_FAIL]: "respMatchSignUpFail",
        [AppEvent.BROADCAST_MATCH_ENTER]: "broadcastMatchEnter",
        [AppEvent.NET_REQ_MATCH_UNSIGNUP]: "reqMatchUnSignUp",
        [AppEvent.NET_RESP_MATCH_UNSIGNUP]: "respMatchUnSignUp",
        [AppEvent.NET_RESP_MATCH_UNSIGNUP_FAIL]: "respMatchUnSignUpFail",
        [AppEvent.NET_REQ_MATCH_UPDATE_PEOPLE]: "reqMatchUpdatePeople",
        [AppEvent.NET_RESP_MATCH_UPDATE_PEOPLE]: "respMatchUpdatePeople",
        [AppEvent.BROADCAST_MATCH_START_TIMEOUT]: "broadcastMatchStartTimeout",
        [AppEvent.BROADCAST_MATCH_START]: "broadcastMatchStart",

        [AppEvent.BROADCAST_MATCH_SCORE]: "broadcastMatchScore",
        [AppEvent.BROADCAST_MATCH_STAGE]: "broadcastMatchStage",
        [AppEvent.BROADCAST_MATCH_DINGJU_STAGE]: "broadcastDingJuMatchStage",
        [AppEvent.BROADCAST_MATCH_USER_BASE_SCORE]: "broadcastMatchUserBaseScore",
        [AppEvent.BROADCAST_MATCH_USER_RANK]: "broadcastMatchUserRank",
        [AppEvent.BROADCAST_MATCH_USER_STAGE]: "broadcastMatchUserStage",
        
        [AppEvent.BROADCAST_MATCH_WAIT_TABLE]: "broadcastMatchWaitTable",
        [AppEvent.BROADCAST_MATCH_ROUND_OVER]: "broadcastMatchRoundOver",
        [AppEvent.BROADCAST_MATCH_ROUND_OVER_PROMOTION]: "broadcastMatchRoundOverPromotion",
        [AppEvent.BROADCAST_MATCH_CONTINUE]: "broadcastMatchContinue",
        [AppEvent.BROADCAST_MATCH_OVER]: "broadcastMatchOver",
        [AppEvent.BROADCAST_MATCH_AWARD]: "broadcastMatchAward",
        [AppEvent.BROADCAST_MATCH_RECONNECT]: "broadcastMatchReconnect",
        
        [AppEvent.SHOW_MATCH_NOTIFY]: "showMatchNotify",

        [AppEvent.EXIT_MATCH_HALL]: "exitMatchHall",
        
        [AppEvent.TEST_MATCH]: "test",
    }

    private static _instance = null;
    public static getInstance(): MatchController {
        if (!this._instance || this._instance == null) {
            this._instance = new MatchController("MatchController");
        }
        return this._instance;
    }

    public static init(): MatchController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		MatchController.getInstance()
		return
	}

    /** 实例化 */
    constructor(name:string) {
        super(name)
        this.registerListeners();
    };


    ////////////////////////////// 比赛定时器 ////////////////////////////////////
    private _matchUpdateTimeList: number[] = [];
    private _matchUpdateTimeMap: {[key: number]: {[key: string]: any[]}} = {};
    private _matchUpdateTimehandler = null;
    updateMatchTimeList() {
        let matchList = GCache.MatchData.getMatchList();

        this.stopScheduler(this._matchUpdateTimehandler);
        this._matchUpdateTimeList = [];
        this._matchUpdateTimeMap = {};
        
        let serverTime =  GCache.User.getServerTime();
        matchList.forEach((value, index, array) => {
            if (value.type == GConstants.MatchType.FIXED_TIME_MATCH) {
                if (value.stime > serverTime) {
                    this.addMatchTimeListItem(value.stime + 3, AppEvent.NET_REQ_MATCH_LIST, null);
                }

                if (value.status == GConstants.MatchStatus.HAVE_SIGN_UP) {
                    let timeTips = value.stime - 10*60
                    if (timeTips > serverTime) {
                        this.addMatchTimeListItem(timeTips, AppEvent.NOTIFY_MATCH_TIPS, value);
                    }
                }
            }
        })
        this._matchUpdateTimeList.sort((a, b) => {
            return b - a;
        });
        
        this.print("比赛定时器启动", this._matchUpdateTimeList);

        this._matchUpdateTimehandler = this.addScheduler(1, () => { 
            if (this._matchUpdateTimeList.length > 0) {
                let serverTime = GCache.User.getServerTime();
                
                let eventMap: {[key: string]: any[]} = {}
                for (let i = this._matchUpdateTimeList.length -1; i >= 0; i--) {
                    let time = this._matchUpdateTimeList[i];
                    if (time <= serverTime) {
                        for (let key in this._matchUpdateTimeMap[time]) {
                            if (eventMap[key]) {
                                eventMap[key] = eventMap[key].concat(this._matchUpdateTimeMap[time][key]);
                            } else {
                                eventMap[key] = this._matchUpdateTimeMap[time][key]
                            }
                        }
                        this._matchUpdateTimeList.pop();
                        this._matchUpdateTimeMap[time] = null;
                    }
                }

                for (let key in eventMap) {
                    this.print("比赛定时器触发事件", key, eventMap[key]);

                    let hasNullData = false;
                    if (eventMap[key]) {
                        for (let i = 0; i < eventMap[key].length; i++) {
                            if (eventMap[key][i]) {
                                this.print("比赛定时器处理有参事件", key, eventMap[key][i]);
                                EventManager.dispatch(key, eventMap[key][i]);
                            } else {
                                hasNullData = true;
                            }
                        }
                    }
                    
                    if (hasNullData) {
                        this.print("赛定时器处理无参事件", key);
                        EventManager.dispatch(key);
                    }
                }
            }
        })
    }

    addMatchTimeListItem(time: number, event: string, data: any) {
        if (!this._matchUpdateTimeMap[time]) {
            this._matchUpdateTimeMap[time] = {[event]: [data]};
            this._matchUpdateTimeList.push(time);
        } else if (this._matchUpdateTimeMap[time][event]) {
            this._matchUpdateTimeMap[time][event].push(data);
        } else {
            this._matchUpdateTimeMap[time][event] = [data];
        }
    }

    removeMatchTimeListItemByEvent(event: string) {
        if (this._matchUpdateTimeList.length > 0) {
            for (let i = this._matchUpdateTimeList.length -1; i >= 0; i--) {
                let time = this._matchUpdateTimeList[i];
                let eventMap = this._matchUpdateTimeMap[time];
                if (eventMap[event]) {
                    eventMap[event] = null;
                }
            }
        }
    }

    exitMatchHall(event) {
        this.removeMatchTimeListItemByEvent(AppEvent.NET_REQ_MATCH_LIST);
    }

    showMatchNotify(event: string, matchId: string) {
        this.print("showMatchNotify", matchId);
        let id = Utils.number_valueOf(matchId, 0);
        if (id > 0) {
            this.reqMatchBasic("", id, "hall");
        }  
    }

    ////////////////////////////// 比赛列表 ////////////////////////////////////
    /**
     * 请求比赛列表
     * @param event 
     */
    reqMatchList(event: string = null) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_REQUEST_MATCH_LIST,
            body: {
                ids: {},
            },
        }
        this.print("请求比赛列表", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求比赛列表返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respMatchList(event, isSuccess, respData, reqData) {
        this.print("请求比赛列表返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNotNull(respData)) {
                GCache.MatchData.updateMatchList(respData)
                this.updateMatchTimeList();
                EventManager.dispatch(AppEvent.UPDATE_MATCH_LIST);
            }
        }
    }

    ////////////////////////////// 比赛详情 ////////////////////////////////////
    /**
     * 请求比赛详情
     * @param event 
     */
    reqMatchDetail(event: string, matchId: number, groupId: number = 0) {
        if (Utils.isNull(matchId)) {
            return;
        }

        let matchstatus = groupId > 0 ? 1 : 0;
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_REQUEST_MATCH_DETAIL,
            body: {
                matchid: matchId,
                matchstatus: matchstatus,
                groupId: groupId,
            },
        }
        this.print("请求比赛详情", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求比赛详情返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respMatchDetail(event, isSuccess, respData, reqData) {
        this.print("请求比赛详情返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNotNull(respData) && Utils.isNotNull(reqData) && Utils.isNotNull(reqData["matchid"])) {
                GCache.MatchData.updateMatchDetail(respData, reqData["matchid"]);
                EventManager.dispatch(AppEvent.UPDATE_MATCH_DETAIL);
            }
        }
    }

    ////////////////////////////// 比赛基本数据 ////////////////////////////////////
    /**
     * 请求比赛基本数据
     * @param event 
     */
    reqMatchBasic(event: string, matchId: number, scene: string) {
        if (Utils.isNull(matchId)) {
            return;
        }
        
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_REQUEST_MATCH_BASIC,
            body: {
                matchid: matchId,
                scene: scene,
            },
        }
        this.print("比赛基本数据", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求比赛基本数据返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respMatchBasic(event, isSuccess, respData, reqData) {
        this.print("请求比赛基本数据返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNotNull(reqData) && Utils.isNotNull(respData)) {
                if (reqData?.scene == "hall") {
                    GCache.MatchData.updateMatchBasic(respData)
                    let matchData = GCache.MatchData.getMatchRoom();
                    let callback = function(ret) {
                        if (ret == "confirm") {
                            EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, matchData);
                        }
                    }
                    
                    let detal = matchData.stime - GCache.User.getServerTime();
                    let time = Math.max(detal, 0);
                    let min = Math.floor(time % 3600 / 60);
                    // let sec = time % 60
                    // let minStr = min >= 10? "" + min : "0" + min;
                    // let secStr = sec >= 10? "" + sec : "0" + sec;
                    let str = Utils.string_format("<color=#808080>您报名的比赛将于</color><color=#FF3434> {0} </color><color=#808080>分钟后开赛。</color>", min)
                    PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str, callback: callback}, null, null, true)
            
                } else if (reqData?.scene == "reconnect") {
                    GCache.MatchData.updateMatchBasic(respData)
                    EventManager.dispatch(AppEvent.UPDATE_MATCH_BASIC);
                    
                    this.onMatchReconnnect();
                }
            }

        }
    }
    
    ////////////////////////////// 比赛战绩 ////////////////////////////////////
    /**
     * 请求比赛战绩
     * @param event 
     */
    reqMatchRecord(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_MATCH_RECORD_STATISTICS,
            body: {
                mid: GCache.User.getUserMid(),
            },
        }
        this.print("请求比赛战绩", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求比赛战绩返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respMatchRecord(event, isSuccess, respData, reqData) {
        this.print("请求比赛战绩返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNotNull(respData)) {
                GCache.MatchData.updateMatchRecord(respData)
                EventManager.dispatch(AppEvent.UPDATE_MATCH_RECORD);
            }
        }
    }

    /**
     * 请求比赛战绩列表
     * @param event 
     */
    reqMatchRecordList(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_MATCH_RECORD_MATCH_LIST,
            body: {
                page: 1,
            },
        }
        this.print("请求比赛战绩列表", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求比赛战绩列表返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respMatchRecordList(event, isSuccess, respData, reqData) {
        this.print("请求比赛战绩列表返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNotNull(respData)) {
                GCache.MatchData.updateMatchRecordList(respData)
                EventManager.dispatch(AppEvent.UPDATE_MATCH_RECORD_LIST);
            }
        }
    }

    ////////////////////////////// 比赛房间 ////////////////////////////////////
    /**
     * 请求比赛报名
     * @param event 
     */
    reqMatchSignUp(event, data: inf_MatchData) {
        this.print("请求比赛报名", data);

        if (Utils.isNull(data)) {
            return;
        }

        let sendMsg = {
			cmd: GlobalCmdHead.MATCH_DINGJU_RQUEST_SIGHUP,
			body: { 
                mid: GCache.User.getUserMid(),
                userInfo: GCache.User.getUserLoginInfoByIntoGame(ClientInfo.CurrentGameID),
                id: data.id,
            },
		}

		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

        this._matchDataSignUp = data;
        
        if (this._matchDataSignUp.status == GConstants.MatchStatus.NOT_SIGN_UP) {
            if (Platform.isWXPlatform()){
                this._matchDataNotify = this._matchDataSignUp;
                let matchNotifyId = GCache.MatchData.getMatchNotifyId();
                Platform.requestSubscribeMessage([matchNotifyId], this.onSuccessSubscribeMessage.bind(this), this.onFailSubscribeMessage.bind(this))
            }
        }
    }

    /**
     * 请求比赛报名成功
     * @param event 
     */
    respMatchSignUp(event, respData) {
        this.print("请求比赛报名成功", respData);
        
        if (!Utils.table_isEmpty(respData.userInfo)) {
            let money = Utils.number_valueOf(respData.userInfo["money"], -1);
            let diamond = Utils.number_valueOf(respData.userInfo["diamond"], -1);
            let silver = Utils.number_valueOf(respData.userInfo["silver"], -1);

            if (money >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.SILVER_COIN, money);
            }

            // if (diamond >= 0) {
            //     GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND, diamond);
            // }

            if (silver >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.GOLD_BAR, silver);
            }
        }

        if (Utils.isNotNull(this._matchDataSignUp)) {
            this._matchDataSignUp.status = GConstants.MatchStatus.HAVE_SIGN_UP;
            this._matchDataSignUp.applynum = this._matchDataSignUp.applynum + 1;
            this._matchDataSignUp.allapplynum = this._matchDataSignUp.allapplynum + 1;

            this.print("报名比赛成功 ", this._matchDataSignUp)
            EventManager.dispatch(AppEvent.UPDATE_MATCH_SIGNUP, this._matchDataSignUp);
            
            if (this._matchReconnect) {
                if (GCache.User.IsRoom) { 
                    this.reqMatchUnSignUp("", this._matchDataSignUp);
                }
            } else {
                if (this._matchDataSignUp.type == GConstants.MatchType.FIXED_TIME_MATCH) {
                    let str = Utils.string_format("<color=#808080>您报名的比赛将于</color><color=#FF3434> {0} </color><color=#808080>开赛，请准时来参赛。</color>", 
                        Utils.timeParse(this._matchDataSignUp.stime, "{1}月{2}日\n{3}:{4}", true))
                    PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "报名成功", data: str}, null, null, true)
                }
            }
        }

        this._matchDataSignUp = null;
    }

    /**消息订阅成功回调 */
    onSuccessSubscribeMessage(res){
        //如果用户自己手动去设置修改了权限，回调里的权限也会是修改后的
        this.print("订阅比赛消息成功", res)
        let matchNotifyId = GCache.MatchData.getMatchNotifyId();
        let status = res[matchNotifyId]
        
        if (status == "accept"){
            if (Utils.isNotNull(this._matchDataNotify)) {
                EventManager.dispatch(AppEvent.NET_REQ_APPIONTMENT_SUB, 5, this._matchDataNotify.id, this._matchDataNotify.stime);
            }
        }else if (status == "reject"){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请点击右上角‘···’图标，进入设置界面，打开订阅消息的接收通知" })
        }else{
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "订阅失败" });
        }

        this._matchDataNotify = null;
    }

    /**消息订阅失败回调 */
    onFailSubscribeMessage(res){
        this.print("订阅比赛消息失败", res)
        this._matchDataNotify = null;
    }

    /**
     * 请求比赛报名成功
     * @param event 
     */
    respMatchSignUpEnter(event, respData) {
        this.print("请求比赛报名成功 进入等待", respData);

        if (!Utils.table_isEmpty(respData.userInfo)) {
            let money = Utils.number_valueOf(respData.userInfo["money"], -1);
            let diamond = Utils.number_valueOf(respData.userInfo["diamond"], -1);
            let silver = Utils.number_valueOf(respData.userInfo["silver"], -1);

            if (money >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.SILVER_COIN, money);
            }

            // if (diamond >= 0) {
            //     GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND, diamond);
            // }

            if (silver >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.GOLD_BAR, silver);
            }
        }

        if (respData.type > 0) {
            let temp = [];
            let data = GCache.BackPack.getDataByBoxItemID(respData.type)
            if(data){
                temp.push({boxItemID:respData.type, changeNum: respData.num - data.number});
            }else{
                temp.push({boxItemID:respData.type, changeNum: respData.num});
            }
            GCache.BackPack.updateBagDataByChangeData(temp);
        }

        if (Utils.isNotNull(this._matchDataSignUp)) {
            this._matchDataSignUp.status = GConstants.MatchStatus.SIGN_UP_AND_ALLOW_JOIN_IN;
            // this._matchDataSignUp.applynum = this._matchDataSignUp.applynum + 1;
            // this._matchDataSignUp.allapplynum = this._matchDataSignUp.allapplynum + 1;
            EventManager.dispatch(AppEvent.UPDATE_MATCH_SIGNUP, this._matchDataSignUp);
            
            if (this._matchReconnect) {
                if (GCache.User.IsRoom) { 
                    this.reqMatchUnSignUp("", this._matchDataSignUp);
                } 
            } else {
                if (GCache.User.IsRoom) {
                    GCache.MatchData.setMatchRoom(this._matchDataSignUp);
                    this.onMatchReset();
                } else {
                    GCache.MatchData.setMatchRoom(this._matchDataSignUp);
                    
                    MatchStateMechine.instance.init();
                    MatchStateMechine.instance.execute(MatchStateAction.MatchLoad);
                    
                    GCache.SelectGame.checkIntoMatchRoom(this._matchDataSignUp.gameid, this._matchDataSignUp, inf_GameSceneType.Match);
                }
            }
        }
        
        this._matchDataSignUp = null;
    }

    /**
     * 请求比赛报名失败
     * @param event 
     */
    respMatchSignUpFail(event, respData) {
        this.print("请求比赛报名失败", respData);

        this._matchDataSignUp = null;
        
        let errorType = respData.errorType;
        let errorMsg = respData.errorMsg;

        if (this._matchReconnect) {
            if (errorType == GConstants.MatchSignUpError.ALREADY_SIGN_UP) {
                MatchStateMechine.instance.init();
                MatchStateMechine.instance.execute(MatchStateAction.MatchLoad);
            } else {
                EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
            }
            this._matchReconnect = false;
        } else {
            if (!Utils.string_isEmpty(errorMsg)) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: errorMsg });
            } else if (errorType == GConstants.MatchSignUpError.FATAL_ERROR) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "服务器信息获取失败" });
            } else if (errorType == GConstants.MatchSignUpError.MATCH_NOT_EXSITS) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "比赛信息获取失败，请重试" });
            } else if (errorType == GConstants.MatchSignUpError.NOT_ENOUGH_ENTRY_FEE) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "老板，赚够钱再来吧！土豪请随意充值~" });
            } else if (errorType == GConstants.MatchSignUpError.MATH_IS_PLAYING) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "老板，比赛都快结束了你才来！" });
            } else if (errorType == GConstants.MatchSignUpError.ALREADY_SIGN_UP) {
            } else if (errorType == GConstants.MatchSignUpError.NOT_REACH_TIME) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "老板，时间未到,稍安勿躁~" });
            } else if (errorType == GConstants.MatchSignUpError.SIGN_UP_ERROR) {
    
            } else if (errorType == GConstants.MatchSignUpError.MATCH_OVER_MAX_USER) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "老板，比赛太火爆了，已经没有位置了！下场请您提前光临！" });
            }
        }

    }

    /**
     * 广播比赛进入
     * @param event 
     */
    broadcastMatchEnter(event, respData) {
        this.print("广播比赛进入", respData);

        if (Utils.table_isEmpty(respData)) {
            return;
        }
        
        let matchData = GCache.MatchData.getMatchById(respData.id);
        
        if (Utils.table_isEmpty(matchData)) {
            return;
        }

        matchData.status = GConstants.MatchStatus.SIGN_UP_AND_ALLOW_JOIN_IN; 
        
        // 房间内
        if (GCache.User.IsRoom) {
            EventManager.dispatch(AppEvent.NOTIFY_MATCH_TIPS, matchData);
        } else {
            let callback = function(ret) {
                if (ret == "confirm") {
                    EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, matchData);
                }
            }
            
            let str = Utils.string_format("<color=#808080>您报名的比赛将于</color><color=#FF3434> {0} </color><color=#808080>分钟后开赛。</color>", respData.min)
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str, callback: callback}, null, null, true)
    
            EventManager.dispatch(AppEvent.UPDATE_BROADCAST_MATCH_ENTER, matchData);
        }
        
    }

    /**
     * 请求退赛
     * @param event 
     */
    reqMatchUnSignUp(event, data: inf_MatchData) {
        this.print("请求比赛退赛", data);

        if (Utils.isNull(data)) {
            return;
        }

        let sendMsg = {
			cmd: GlobalCmdHead.MATCH_DINGJU_MATCH_WITHDRAW_REQUEST,
			body: { 
                id: data.id,
            },
		}

		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

        this._matchDataUnSignUp = data;
    }


    /**
     * 请求退赛成功
     * @param event 
     */
    respMatchUnSignUp(event, respData) {
        this.print("请求比赛退赛成功", respData);

        if (!Utils.table_isEmpty(respData.userInfo)) {
            let money = Utils.number_valueOf(respData.userInfo["money"], -1);
            let diamond = Utils.number_valueOf(respData.userInfo["diamond"], -1);
            let silver = Utils.number_valueOf(respData.userInfo["silver"], -1);

            if (money >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.SILVER_COIN, money);
            }

            // if (diamond >= 0) {
            //     GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND, diamond);
            // }

            if (silver >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.GOLD_BAR, silver);
            }
        }

        if (respData.hasProp == 1) {
            let temp = [];
            let data = GCache.BackPack.getDataByBoxItemID(respData.type)
            if(data){
                temp.push({boxItemID:respData.type, changeNum: respData.num - data.number});
            }else{
                temp.push({boxItemID:respData.type, changeNum: respData.num});
            }
            GCache.BackPack.updateBagDataByChangeData(temp);
        }

        if (Utils.isNotNull(this._matchDataUnSignUp)) {
            if (this._matchReconnect) {
                EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
                this._matchReconnect = false;
            } else {
                this._matchDataUnSignUp.status = GConstants.MatchStatus.NOT_SIGN_UP;
                this._matchDataUnSignUp.applynum = Math.max(this._matchDataUnSignUp.applynum - 1, 0);
                this._matchDataUnSignUp.allapplynum = Math.max(this._matchDataUnSignUp.allapplynum - 1, 0);
                EventManager.dispatch(AppEvent.UPDATE_MATCH_UNSIGNUP, this._matchDataUnSignUp);
            }
        } else {
            this.reqMatchList();
        }

        this._matchDataUnSignUp = null;
    }

    /**
     * 请求退赛失败
     * @param event 
     */
    respMatchUnSignUpFail(event, respData) {
        this.print("请求比赛退赛失败", respData);

        this._matchDataUnSignUp = null;
        this._matchReconnect = false;

        let errorType = respData.errorType;
        if (errorType == GConstants.MatchUnSignUpError.MATCH_PLAYING) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "游戏已经开始，退赛失败!" });
        } else if (errorType == GConstants.MatchUnSignUpError.MATCH_UNSIGNUP) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "您未报名或已经被淘汰，退赛失败!" });
        } else if (errorType == GConstants.MatchUnSignUpError.MATCH_UNKNOW) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "退赛失败!" });
        } else if (errorType == GConstants.MatchUnSignUpError.USER_NOT_EXSITS) {
            // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "您的网络不给力，退赛失败，请稍后重试" });
            if (GCache.User.IsRoom) {
                EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
            }
        } else if (errorType == GConstants.MatchUnSignUpError.MATCH_START) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "比赛即将开始，不允许退赛" });
        } else {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "退赛失败" });
        }
    }
    
    /**
     * 请求实时报名人数
     * @param event 
     */
    reqMatchUpdatePeople(event, data: inf_MatchData) {
        this.print("请求比赛实时报名人数", data);
        
        if (Utils.isNull(data)) {
            return;
        }
        
        let sendMsg = {
			cmd: GlobalCmdHead.MATCH_DINGJU_MATCH_UPDATEPEOPLE_REQUEST,
			body: { 
                mid: GCache.User.getUserMid(),
                id: data.id,
            },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 回复实时报名人数
     * @param event 
     */
    respMatchUpdatePeople(event: string, respData: inf_MatchUpdatePeopleInfo) {
        this.print("回复比赛实时报名人数", respData);
        
        let matchData = GCache.MatchData.getMatchRoom();

        if (Utils.table_isEmpty(matchData)) {
            return;
        }

        matchData.allapplynum = respData.playerNum;
        matchData.requestnum = respData.playerNumRequest;
        // matchData.matchpartitions = respData.matchpartitions;

        EventManager.dispatch(AppEvent.UPDATE_MATCH_UPDATE_PEOPLE, matchData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
    }

    /**
     * 广播比赛开始超时
     * @param event 
     */
    broadcastMatchStartTimeout(event, respData: inf_MatchTimeOutInfo) {
        this.print("广播比赛开始超时", respData);
        
        if (!Utils.table_isEmpty(respData.userInfo)) {
            let money = Utils.number_valueOf(respData.userInfo["money"], -1);
            let diamond = Utils.number_valueOf(respData.userInfo["diamond"], -1);
            let silver = Utils.number_valueOf(respData.userInfo["silver"], -1);

            if (money >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.SILVER_COIN, money);
            }

            // if (diamond >= 0) {
            //     GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND, diamond);
            // }

            if (silver >= 0) {
                GCache.User.updateUserMoneyByID(GConstants.PropertyType.GOLD_BAR, silver);
            }
        }

        GCache.MatchData.updateMatchTimeOut(respData);
        
        if (GCache.User.IsRoom) {
            EventManager.dispatch(AppEvent.UPDATE_MATCH_START_TIMEOUT);
        } else {
            // 容错处理：由于进房间的逻辑是异步的，需要在进房间之后处理解散消息
        }

    }

    /**
     * 广播比赛开始
     * @param event 
     */
    broadcastMatchStart(event) {
        this.print("广播比赛开始");
        MatchStateMechine.instance.execute(MatchStateAction.MatchStart);

        let matchData = GCache.MatchData.getMatchRoom();
        EventManager.dispatch(AppEvent.NET_REQ_MATCH_UPDATE_PEOPLE, matchData)
    }

    /**
     * 广播比赛积分
     * @param event 
     */
    broadcastMatchScore(event: string, respData: inf_MatchScoreInfo[]) {
        this.print("广播比赛积分信息", respData);
        GCache.MatchData.updateMatchScore(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_SCORE_INFO, respData);
    }

    /**
     * 广播比赛阶段信息
     * @param event 
     */
    broadcastMatchStage(event: string, respData: inf_MatchStageInfo) {
        this.print("广播比赛阶段信息", respData);
        GCache.MatchData.updateMatchStage(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
    }

    /**
     * 广播比赛阶段信息
     * @param event 
     */
    broadcastDingJuMatchStage(event: string, respData: inf_MatchStageInfoDingJu) {
        this.print("广播比赛定局阶段信息", respData);
        GCache.MatchData.updateMatchStageDingJu(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
    }

    /**
     * 广播比赛当前底分
     * @param event 
     */
    broadcastMatchUserBaseScore(event: string, respData: inf_MatchUserBaseScoreInfo) {
        this.print("广播比赛当前底分", respData);
        GCache.MatchData.updateMatchUserBaseScore(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
    }

    /**
     * 广播比赛当前排名
     * @param event 
     */
    broadcastMatchUserRank(event: string, respData: inf_MatchUserRankInfo) {
        this.print("广播比赛当前排名", respData);
        GCache.MatchData.updateMatchUserRank(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
    }

    /**
     * 广播比赛当前阶段
     * @param event 
     */
    broadcastMatchUserStage(event: string, respData: inf_MatchUserStageInfo) {
        this.print("广播比赛当前阶段", respData);
        GCache.MatchData.updateMatchUserStage(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
    }

    /**
     * 广播比赛配桌
     * @param event 
     */
    broadcastMatchWaitTable(event) {
        this.print("广播比赛配桌");
        EventManager.dispatch(AppEvent.UPDATE_MATCH_WAIT_TABLE, true);
    }

    /**
     * 广播比赛轮结束
     * @param event 
     */
    broadcastMatchRoundOver(event: string, respData: inf_MatchRoundInfo) {
        this.print("广播比赛轮结束", respData);
        GCache.MatchData.updateMatchRound(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);

        MatchStateMechine.instance.execute(MatchStateAction.MatchWait);
    }

    /**
     * 广播比赛晋级
     * @param event 
     */
    broadcastMatchRoundOverPromotion(event: string, respData: inf_MatchRoundInfo) {
        this.print("广播比赛轮结束晋级", respData);
        GCache.MatchData.updateMatchRound(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);

        MatchStateMechine.instance.execute(MatchStateAction.MatchWait);
    }

    /**
     * 广播比赛继续
     * @param event 
     */
    broadcastMatchContinue(event) {
        this.print("广播比赛继续");
        MatchStateMechine.instance.execute(MatchStateAction.MatchContinue);
    }

    /**
     * 广播比赛结束
     * @param event 
     */
    broadcastMatchOver(event) {
        this.print("广播比赛结束");

        MatchStateMechine.instance.execute(MatchStateAction.MatchEnd);
    }

    /**
     * 广播比赛发奖
     * @param event 
     */
    broadcastMatchAward(event: string, respData: inf_MatchAwardInfo) {
        this.print("广播比赛发奖", respData);
        GCache.MatchData.updateMatchAward(respData);
        EventManager.dispatch(AppEvent.UPDATE_MATCH_GAME_INFO);
        
        MatchStateMechine.instance.execute(MatchStateAction.MatchEnd);
        MatchStateMechine.instance.execute(MatchStateAction.MatchSettle);
    }

    /**
     * 广播比赛重连
     * @param event 
     */
    broadcastMatchReconnect(event: string, respData: inf_MatchReconnectInfo) {
        this.print("广播比赛重连", respData);
        this._matchReconnect = false;
        
        GCache.MatchData.updateMatchReconnect(respData);
        MatchStateMechine.instance.init();
        MatchStateMechine.instance.execute(MatchStateAction.MatchLoad);
        MatchStateMechine.instance.execute(MatchStateAction.MatchStart);
    }

    /////////////////////////////////////////// 房间控制逻辑 ////////////////////////////////////////////
    /** 比赛加载 */
    onViewLoad() {
        this.print("onViewLoad");

        let intoGameData = GCache.SelectGame.intoGameData;
		if (intoGameData.isReconn) {
            this._matchReconnect = true;
            this.reqMatchBasic("", intoGameData.MatchID, "reconnect")
            this.reqMatchDetail("", intoGameData.MatchID)
        } else {
            this.reqMatchDetail("", intoGameData.MatchID)
        }

        MatchStateMechine.instance.reconnect();
    }

    onClearGameCache() {
        MatchStateMechine.instance.clear();
        GCache.MatchData.clearGameCache();
    }

    /** 比赛重置（报名下一场） */
    onMatchReset() {
        MatchStateMechine.instance.execute(MatchStateAction.MatchReset);
        
        let matchData = GCache.MatchData.getMatchRoom();
        this.reqMatchBasic("", matchData.id, "1")
        this.reqMatchDetail("", matchData.id)
        
        GCache.MatchData.clearGameCache();
        
        MatchStateMechine.instance.execute(MatchStateAction.MatchLoad);
    }

    /** 比赛重连 */
    onMatchReconnnect() {
        this.print("onMatchReonnnect");
        
        let matchData = GCache.MatchData.getMatchRoom();
        if (!Utils.table_isEmpty(matchData)) {
            this.reqMatchUpdatePeople("", matchData)
            
            let intoGameData = GCache.SelectGame.intoGameData;
            this.print("onMatchReconnnectSignUp intoGameData ", intoGameData);
            if (intoGameData.TableID > 0) {
                this.reqMatchSignUp("", matchData);   
            } else {
                this.reqMatchSignUp("", matchData);   
            }
        } else {
            EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);    
            this._matchReconnect = false;
        }
    }

    /** 比赛测试 */
    test(event: string, custom: string) {
        if (custom == "room") {
            this.testMatchRoom();
        } else if (custom == "notify") {
            this.testMatchNotify();
        }
    }
    
    testMatchNotify() {
        let matchList = GCache.MatchData.getMatchList();
        if (matchList.length > 0) {
            EventManager.dispatch(AppEvent.NOTIFY_MATCH_TIPS, matchList[0]);
        }

    }

    testMatchRoom() {
        // 比赛开始
        this.broadcastMatchStart("");

        let dataStage: inf_MatchStageInfo = {
            stageInfo: [
                {name: '打立出局', number: 12, rounds: [0]},
                {name: '半决赛', number: 4, rounds: [1]},
                {name: '决赛', number: 1, rounds: [2]},
            ],
            daliInfo: {
                weedoutNum: 20,
                promotionNum: 20
            },
            roundInfo: [
                { number: 16 },
                { number: 16 },
                { number: 12 },
                { number: 8 },
                { number: 4 },
                { number: 1 },
            ]
        }
        // 比赛阶段数据
        this.broadcastMatchStage("", dataStage);
        
        let dataRound: inf_MatchRoundInfo = {
            stage: 2,
            stageName: 3,
            notFinishTable: 2,
            rank: 4,
            rankList: [],
            roundIndex: 2,
            playerNum: 28,
            roundNum: 6,
            roundInfo: [
                { number: 16 },
                { number: 16 },
                { number: 12 },
                { number: 8 },
                { number: 4 },
                { number: 1 },
            ]
        }

        // 比赛等待
        this.broadcastMatchRoundOver("", dataRound);

        // // 比赛结束
        // this.broadcastMatchOver("");
        
        // let dataAward: inf_MatchAwardInfo = {
        //     configid: "1245",
        //     hasAward: 1,
        //     rank: 12,
        //     playerNum: 24,
        //     awardInfo: [
        //         {
        //             type: 0,
        //             value: 100,
        //         },
        //         {
        //             type: 0,
        //             value: 100,
        //         }
        //     ]
        // }

        // // 比赛结算
        // this.broadcastMatchAward("", dataAward);
    }
}