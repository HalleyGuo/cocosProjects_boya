/**
 * Name = MatchData
 * URL = db://assets/base/cache/MatchData.ts
 * Time = Fri Mar 29 2024 15:05:03 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../utils/Utils";
import { GConstants } from "../config/GameConstant";
import { Encrypt } from "../framework/crypto/Encrypto";
import { inf_MatchAwardInfo, inf_MatchData, inf_MatchDataFee, inf_MatchDetailData, inf_MatchDetailDataAward, inf_MatchDetailDataAwardItem, inf_MatchReconnectInfo, inf_MatchRecordData, inf_MatchRecordListData, inf_MatchRoundInfo, inf_MatchScoreInfo, inf_MatchStageInfo, inf_MatchStageInfoDingJu, inf_MatchTimeOutInfo, inf_MatchUserBaseScoreInfo, inf_MatchUserRankInfo, inf_MatchUserStageInfo } from "../framework/InterfaceDefines";
import { BaseCache } from "../framework/vc/BaseCache";
import { GCache } from "./GCache";
import { User } from "./User";

export class MatchData extends BaseCache {
	/** 用户类 */
    private __User: User = null;

    /** 比赛列表 */
    private _matchList: inf_MatchData[] = null;    
    private _matchDetail: {[key: number]: inf_MatchDetailData} = null;
    private _matchNotifyId: string = "";

    /** 比赛战绩 */
    private _matchRecord: inf_MatchRecordData = null;
    private _matchRecordList: inf_MatchRecordListData[] = null;

    /** 比赛房间 */
    private _matchRoom: inf_MatchData = null;
    private _matchNotify: inf_MatchData = null;

    /** 比赛积分 */
    private _matchScore: inf_MatchScoreInfo[] = null;
    /** 比赛阶段信息 */
    private _matchStage: inf_MatchStageInfo = null;
    private _matchStageDingJu: inf_MatchStageInfoDingJu = null;

    private _matchUserBaseScore: inf_MatchUserBaseScoreInfo = null;
    private _matchUserRank: inf_MatchUserRankInfo = null;
    private _matchUserStage: inf_MatchUserStageInfo = null;
    private _matchRound: inf_MatchRoundInfo = null;
    private _matchAward: inf_MatchAwardInfo = null;
    private _matchReconnect: inf_MatchReconnectInfo = null;
    private _matchTimeOut: inf_MatchTimeOutInfo = null;
    
	/** 实例化 */
	constructor(superClass) {
        super("MatchData");
        this.__User = superClass;
        this.initData()
	};

    initData() {
        this._matchList = [];
        this._matchDetail = {};
        this._matchRecord = null;
        this._matchRecordList = [];
        
        this._matchRoom = null;
        this._matchScore = [];
        this._matchStage = null;
        this._matchStageDingJu = null;
        this._matchUserBaseScore = null;
        this._matchUserRank = null;
        this._matchUserStage = null;
        this._matchRound = null;
        this._matchAward = null;
        this._matchReconnect = null;
    }

    clearGameCache() {
        this.print("clearGameCache", "清空比赛数据");
        this._matchScore = [];
        this._matchStage = null;
        this._matchStageDingJu = null;
        this._matchUserBaseScore = null;
        this._matchUserRank = null;
        this._matchUserStage = null;
        this._matchRound = null;
        this._matchAward = null;
        this._matchReconnect = null;
    }

    //////////////////////////////////// 比赛列表 ////////////////////////////////
    /** 更新比赛列表 */
    updateMatchList(data: any) {
        this._matchList = [];
        if (!Utils.table_isEmpty(data?.list)) {
            data.list.forEach((value, index, array) => {
                let matchData = this.analyseMatchData(value);
                if (matchData.type == GConstants.MatchType.FIXED_TIME_MATCH && matchData.isfhmatch == 0) {
                    this._matchList.push(matchData);
                }
            });
        }

        if (!Utils.string_isEmpty(data?.tmpl_id)) {
            this._matchNotifyId = data.tmpl_id;
        }
        console.log("updateMatchList", this._matchList);
    }

    /** 获取比赛列表 */
    getMatchList(): inf_MatchData[] {
        let matchList: inf_MatchData[] = [];
        
        this._matchList.forEach((value, index, array) => {
            matchList.push(value);
        });

        matchList.sort((a, b) => {
            if (a.stime == b.stime) {
                if (a.listSort > 0 && b.listSort > 0) {
                    return a.listSort - b.listSort; 
                } else {
                    return b.listSort - a.listSort; 
                }
            } else {
                return a.stime - b.stime;
            }
		});
        return matchList;
    }

    /** 获取比赛 */
    getMatchById(id: number): inf_MatchData {
        return this._matchList.filter(item => item.id === id)[0]
    }

    /** 获取比赛订阅id */
    getMatchNotifyId(): string {
        return this._matchNotifyId;
    }

    private analyseMatchData(data: any): inf_MatchData {
        let dataOut: inf_MatchData = {
            id: 0,
            configid: 0,
            gameid: 0,
            type: 0,
            mname: "",
            sname: "",
            micon: "",
            applynum: 0,
            allapplynum: 0,
            fee: [],
            status: 0,
            stime: 0,
            etime: 0,
            champion: "",
            listSort: 0,
            requestnum: 0,
            allowwaittime: "",
            // matchpartitions: 0,
            isfhmatch: 0,
            looptype: 0,
            loopintervaltime: 0,
            loopendtime: "",
            firstbegintime: 0,
            endtime: 0,
            rewardUrl: "",
            rewardDescribe: "",
            isVideoMatch: 0,
            threshold: 0,
            thresholdType: 0
        }

        let analyseMatchFeeItem = function(data: any): any[] {
            let dataOut = []
            if (data instanceof Array) {
                data.forEach((value, index) => {
                    let item: inf_MatchDataFee = {
                        type: Utils.number_valueOf(value["type"]),
                        num: Utils.number_valueOf(value["num"]),
                        desc: String(value["desc"]),
                    }
                    if (item.num > 0) {
                        dataOut.push(item);
                    }
                });
            }
            return dataOut;
        }

        let analyseMatchFee = function(data: any): any[] {
            let dataOut = []
            if (data instanceof Array) {
                data.forEach((value, index) => {
                    let item = analyseMatchFeeItem(value);
                    if (item.length > 0) {
                        dataOut.push(item);
                    }
                });
            }
            return dataOut;
        }

        for (let key in dataOut) {
            if (Utils.isNotNull(data[key])) {
                let dataType = typeof(dataOut[key])
                
                if (key == "fee") {
                    dataOut[key] = analyseMatchFee(data[key]);
                } else if (dataType == "number") {
                    dataOut[key] = Utils.number_valueOf(data[key], dataOut[key]);
                } else if (dataType == "string") {
                    dataOut[key] = String(data[key]);
                }  
            }
        }
        return dataOut;
    }

    private isSameMatch(a: inf_MatchData, b: inf_MatchData): boolean {
        if (a && b && a.type == b.type) {
            if (a.type == GConstants.MatchType.FIXED_TIME_MATCH && a.configid == b.configid) {
                return true;
            } else if (a.type != GConstants.MatchType.FIXED_TIME_MATCH && a.id == b.id) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    /** 校验比赛时间 */
    checkMatchTime(data: inf_MatchData): boolean {
        if (Utils.isNotNull(data)) {
            let matchListSignUp = this.getMatchSignUpList();
            for (let i = 0; i < matchListSignUp.length; i++) {
                let detal = Math.abs(matchListSignUp[i].stime - data.stime);
                if (detal <= 20 * 60) {
                    return false;
                }
            }
        }
        return true;
    }
    
    /** 校验门槛 */
    checkThreshold(data: inf_MatchData): boolean {
        if (Utils.isNotNull(data)) {
            if (data.threshold > 0) {
                let fee: inf_MatchDataFee = {
                    type: data.thresholdType,
                    num: data.threshold,
                    desc: ""
                }
                return this.checkFee(fee);
            }
        }
        return true;
    }

    /** 校验报名费列表 */
    checkFeeList(data: inf_MatchData): boolean {
        if (Utils.isNotNull(data) && !Utils.table_isEmpty(data.fee)) {
            let ret = false;
            if (!Utils.table_isEmpty(data.fee[0])) {
                if (this.checkFeeItem(data.fee[0])) {
                    ret = true;
                }
            }
            return ret;
        } else {
            return true;
        }
    }

    /**是否为道具报名 */
    checkIsPropSginup(data: inf_MatchData): boolean {
        let ret = false;
        if (Utils.isNotNull(data) && !Utils.table_isEmpty(data.fee)) {
            if (!Utils.table_isEmpty(data.fee[0])) {
                ret = true;
                let temp = data.fee[0]
                for (let i = 0; i < temp.length; i++) {
                    let costType = temp[i].type
                    if (costType == GConstants.PropertyType.SILVER_COIN ||
                        costType == GConstants.PropertyType.GOLD_BAR ||
                        costType == GConstants.PropertyType.DIAMOND) {
                            ret = false;
                    }
                }
            }
        }
        return ret;
    }

    /** 校验报名费选项 */
    checkFeeItem(data: inf_MatchDataFee[]): boolean {
        if (!Utils.table_isEmpty(data)) {
            for (let i = 0; i < data.length; i++) {
                if (!this.checkFee(data[i])) {
                    return false;
                }
            }
        }
        return true;
    }

    /** 校验报名费 */
    checkFee(data: inf_MatchDataFee): boolean {
        if (Utils.isNotNull(data)) {
            let costType = data.type;
            let costNum = data.num;
            if (costType == GConstants.PropertyType.SILVER_COIN ||
                costType == GConstants.PropertyType.GOLD_BAR ||
                costType == GConstants.PropertyType.DIAMOND) {
                if (costNum <= GCache.User.getUserMoneyByID(costType)) {
                    return true;
                }
            } else {
                let dataBag = GCache.BackPack.getDataByBoxItemID(costType)
                if (Utils.isNotNull(dataBag)) {
                    if (dataBag["number"] >= costNum && dataBag["number"] != 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /** 校验循环赛 */
    checkIsLoopMatch(data: inf_MatchData): boolean {
        if (Utils.isNotNull(data) && data.looptype > GConstants.MatchLoopType.NOT && data.looptype < GConstants.MatchLoopType.CUSTOM) {
            return true;
        }
        return false;
    }

    //////////////////////////////////// 比赛详情 ////////////////////////////////

    /** 更新比赛详情 */
    updateMatchDetail(data: any, matchId: number) {
        let matchDataDetail = this.analyseMatchDetail(data, matchId);
        this._matchDetail[matchDataDetail.id] = matchDataDetail;

        console.log("updateMatchDetail", matchDataDetail);
    }

    /** 获取比赛详情 */
    getMatchDetail(matchId: number): inf_MatchDetailData {
        return this._matchDetail[matchId];
    }

    private analyseMatchDetail(data: any, matchId: number): inf_MatchDetailData {
        let dataOut: inf_MatchDetailData = {
            id: matchId,
            award: [],
            awardcount: 0,
            awardsmap: {},
            desc: "",
            estimateduration: 0,
            icon: {},
            stage1flag: 0,
            stage1name: "",
            stagegrouplist: ""
        }

        let analyseMatchDetailAwardList = function(data: any): inf_MatchDetailDataAwardItem[] {
            let dataOut: inf_MatchDetailDataAwardItem[] = []
            if (data instanceof Array) {
                data.forEach((value, index) => {
                    let item: inf_MatchDetailDataAwardItem = {
                        desc: String(value["desc"]),
                        icon: String(value["icon"]),
                        type: Utils.number_valueOf(value["type"]),
                    }
                    dataOut.push(item);
                });
            }
            return dataOut;
        }

        let analyseMatchDetailAward = function(data: any): any[] {
            let dataOut = []
            if (data instanceof Array) {
                data.forEach((value, index) => {
                    let item: inf_MatchDetailDataAward = {
                        sort: Utils.number_valueOf(value["sort"]),
                        rank: String(value["rank"]),
                        desc: String(value["desc"]),
                        awardsList: analyseMatchDetailAwardList(value["awardsList"]),
                    }
                    dataOut.push(item);
                });

                data.sort(function(a, b) {
                    return a.sort - b.sort;
                });
            }
            return dataOut;
        }

        let analyseMap = function(data: any): {[key: string]: string} {
            let dataOut = {}
            if (data instanceof Object) {
                for (let key in data) {
                    dataOut[String(key)] = String(data[key]);
                }
            }
            return dataOut;
        }

        for (let key in dataOut) {
            if (Utils.isNotNull(data[key])) {
                let dataType = typeof(dataOut[key])
                if (dataType == "number") {
                    dataOut[key] = Utils.number_valueOf(data[key], dataOut[key]);
                } else if (dataType == "string") {
                    dataOut[key] = String(data[key]);
                } else if (key == "award") {
                    dataOut[key] = analyseMatchDetailAward(data[key]);
                } else if (key == "awardsmap") {
                    dataOut[key] = analyseMap(data[key]);
                } else if (key == "icon") {
                    dataOut[key] = analyseMap(data[key]);
                } 
            }
        }
        return dataOut;
    }
    //////////////////////////////////// 比赛已报名列表 ////////////////////////////////

    /** 获取比赛已报名列表 */
    getMatchSignUpList(): inf_MatchData[] {
        let matchList: inf_MatchData[] = [];
        
        let serverTime = GCache.User.getServerTime()
        this._matchList.forEach((value, index, array) => {
            if (value.status == GConstants.MatchStatus.HAVE_SIGN_UP || 
                value.status == GConstants.MatchStatus.SIGN_UP_AND_ALLOW_JOIN_IN ||
                value.status == GConstants.MatchStatus.SIGN_UP_BUT_HAVE_START) {
                if (value.stime - serverTime > 0) {
                    matchList.push(value);
                }
            }
        });

        matchList.sort((a, b) => {
            if (a.stime == b.stime) {
                if (a.listSort > 0 && b.listSort > 0) {
                    return a.listSort - b.listSort; 
                } else {
                    return b.listSort - a.listSort; 
                }
            } else {
                return a.stime - b.stime;
            }
		});
        return matchList;
    }

    //////////////////////////////////// 比赛战绩 ////////////////////////////////    
    /** 更新比赛战绩 */
    updateMatchRecord(data: any) {
        this._matchRecord = this.analyseMatchRecord(data);

        console.log("updateMatchRecord", this._matchRecord);
    }

    /** 获取比赛战绩 */
    getMatchRecord(): inf_MatchRecordData {
        return this._matchRecord;
    }

    /** 更新比赛战绩列表 */
    updateMatchRecordList(data: any) {
        if (Utils.isNotNull(data) && !Utils.table_isEmpty(data.list)) {
            let dataList: inf_MatchRecordListData[] = [];
            let maxSize = 20;
            for (let i = 0; i < data.list.length; i++) {
                if (i >= maxSize) {
                    break;
                }
                let value = data.list[i];
                dataList.push(this.analyseMatchRecordItem(value));
            }
            this._matchRecordList = dataList;
        }

        console.log("updateMatchRecordList", this._matchRecordList);
    }

    /** 获取比赛战绩列表 */
    getMatchRecordList(): inf_MatchRecordListData[] {
        return this._matchRecordList;
    }

    private analyseMatchRecord(data: any): inf_MatchRecordData {
        let dataOut: inf_MatchRecordData = {
            champion_total: 0,
            second_place_total: 0,
            third_place_total: 0,
            games_data: [],
            awards_data: []
        }
        
        let analyseMatchGamesData = function(data: any): any[] {
            let dataOut = []
            if (data instanceof Array) {
                data.forEach((value, index) => {
                    let item = {
                        gameid: Utils.number_valueOf(value["gameid"]),
                        play_total: Utils.number_valueOf(value["play_total"]),
                        beat_total: Utils.number_valueOf(value["beat_total"]),
                        awards_total: Utils.number_valueOf(value["awards_total"]),
                    }
                    dataOut.push(item);
                });
            }
            return dataOut;
        }

        // let analyseMatchAwardsListData = function(data: any): any[] {
        //     let dataOut = []
        //     if (data instanceof Array) {
        //         data.forEach((value, index) => {
        //             let item = {
        //                 type: Utils.number_valueOf(value["type"]),
        //                 num: Utils.number_valueOf(value["num"]),
        //             }
        //             dataOut.push(item);
        //         });
        //     }
        //     return dataOut;
        // }

        let analyseMatchAwardsData = function(dataStr: string): any[] {
            let data = Utils.table_verify(Encrypt.JsonDecode(dataStr));
            let dataOut = [];
            for (let key in data) {
                let item = {
                    type: Utils.number_valueOf(key),
                    value: Utils.number_valueOf(data[key]),
                }
                dataOut.push(item);
            }

            dataOut.sort((a, b) => {
                return a.type - b.type;
            })
            return dataOut;
        }

        for (let key in dataOut) {
            if (Utils.isNotNull(data[key])) {
                let dataType = typeof(dataOut[key])
                if (key == "awards_data") {
                    dataOut[key] = analyseMatchAwardsData(String(data[key]));
                } else if (key == "games_data") {
                    dataOut[key] = analyseMatchGamesData(data[key]);
                } else if (dataType == "number") {
                    dataOut[key] = Utils.number_valueOf(data[key], dataOut[key]);
                } else if (dataType == "string") {
                    dataOut[key] = String(data[key]);
                } 
            }
        }

        return dataOut;
    }

    private analyseMatchRecordItem(data: any): inf_MatchRecordListData {
        let dataOut: inf_MatchRecordListData = {
            matchname: "",
            rank: 0,
            playtime: 0,
            outtime: 0,
            beattotal: 0,
            eliminate: 0,
            inmatchcount: 0,
            rewards: []
        }

        let analyseMatchRewards = function(data: any): any[] {
            let dataOut = []
            if (data instanceof Array) {
                data.forEach((value, index) => {
                    let item = {
                        type: Utils.number_valueOf(value["type"]),
                        value: Utils.number_valueOf(value["value"]),
                        stage: Utils.number_valueOf(value["stage"]),
                    }
                    dataOut.push(item);
                });
            }
            return dataOut;
        }

        for (let key in dataOut) {
            if (Utils.isNotNull(data[key])) {
                let dataType = typeof(dataOut[key])
                if (key == "rewards") {
                    dataOut[key] = analyseMatchRewards(data[key]);
                } else if (dataType == "number") {
                    dataOut[key] = Utils.number_valueOf(data[key], dataOut[key]);
                } else if (dataType == "string") {
                    dataOut[key] = String(data[key]);
                }
            }
        }

        return dataOut;
    }

    //////////////////////////////////// 比赛房间 ////////////////////////////////
    setMatchRoom(data: inf_MatchData) {
        this._matchRoom = data;
    }

    getMatchRoom(): inf_MatchData {
        return this._matchRoom;
    }

    setMatchNotify(data: inf_MatchData) {
        this._matchNotify = data;
    }

    getMatchNotify(): inf_MatchData {
        return this._matchNotify;
    }
    
    /** 更新比赛基本数据 */
    updateMatchBasic(data: any) {
        this._matchRoom = this.analyseMatchData(data);
        console.log("updateMatchBasic", this._matchRoom);
    }

    /** 更新比赛超时 */
    updateMatchTimeOut(data: inf_MatchTimeOutInfo) {
        this._matchTimeOut = data;
    }

    getMatchTimeOut(): inf_MatchTimeOutInfo {
        return this._matchTimeOut;
    }


    /** 更新比赛积分 */
    updateMatchScore(data: inf_MatchScoreInfo[]) {
        this._matchScore = data;
    }

    getMatchScore(): inf_MatchScoreInfo[] {
        return this._matchScore;
    }

    /** 更新比赛阶段信息 */
    updateMatchStage(data: inf_MatchStageInfo) {
        this._matchStage = data;
    }

    getMatchStage(): inf_MatchStageInfo {
        return this._matchStage;
    }
    
    /** 更新比赛阶段信息 */
    updateMatchStageDingJu(data: inf_MatchStageInfoDingJu) {
        this._matchStageDingJu = data;
        this._matchUserRank = data.rankInfo;
    }

    getMatchStageDingJu(): inf_MatchStageInfoDingJu {
        return this._matchStageDingJu;
    }

    /** 更新比赛玩家底分信息 */
    updateMatchUserBaseScore(data: inf_MatchUserBaseScoreInfo) {
        this._matchUserBaseScore = data;
    }

    getMatchUserBaseScore(): inf_MatchUserBaseScoreInfo {
        return this._matchUserBaseScore;
    }

    /** 更新比赛玩家排名信息 */
    updateMatchUserRank(data: inf_MatchUserRankInfo) {
        this._matchUserRank = data;
    }

    getMatchUserRank(): inf_MatchUserRankInfo {
        return this._matchUserRank;
    }

    /** 更新比赛玩家阶段信息 */
    updateMatchUserStage(data: inf_MatchUserStageInfo) {
        this._matchUserStage = data;
    }

    getMatchUserStage(): inf_MatchUserStageInfo {
        return this._matchUserStage;
    }

    /** 更新比赛轮信息 */
    updateMatchRound(data: inf_MatchRoundInfo) {
        this._matchRound = data;

        if (Utils.isNotNull(this._matchUserRank)) {
            this._matchUserRank.rank = data.rank;
        }
    }

    getMatchRound(): inf_MatchRoundInfo {
        return this._matchRound;
    }

    /** 更新比赛轮信息 */
    updateMatchAward(data: inf_MatchAwardInfo) {
        this._matchAward = data;

        if (Utils.isNotNull(this._matchUserRank)) {
            this._matchUserRank.rank = data.rank;
        }
        // 同步用户的道具信息
        if(!Utils.table_isEmpty(data.awardInfo)){
            let temp = [];
            data.awardInfo.forEach((item)=>{
                temp.push({boxItemID: item.type, changeNum: item.value});
            })
            GCache.BackPack.updateBagDataByChangeData(temp);
        }
    }

    getMatchAward(): inf_MatchAwardInfo {
        return this._matchAward;
    }

    /** 更新比赛重连信息 */
    updateMatchReconnect(data: inf_MatchReconnectInfo) {
        this._matchReconnect = data;
    }

    getMatchReconnect(): inf_MatchReconnectInfo {
        return this._matchReconnect;
    }
    

    /** 获取下一场比赛 */
    getClosestMatchCanSiginup(data: inf_MatchData): inf_MatchData {
        let matchData:inf_MatchData = null;
        this._matchList.forEach((value, index, array) => {
            if (value.status == GConstants.MatchStatus.NOT_SIGN_UP && value.type == data.type && value.gameid == data.gameid) {
                if (value.type == GConstants.MatchType.FIXED_TIME_MATCH) {
                    if (value.configid == data.configid) {
                        matchData = value;
                    }
                }
            }
        })
        
        console.log("getClosestMatchCanSiginup", data, matchData);
        return matchData;
    }

}

