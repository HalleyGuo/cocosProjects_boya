
import { ClientInfo } from "../../../config/ClientInfo";
import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { GConstants, StoreKey } from "../config/GameConstant";
import { inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomData, inf_PrivateRoomInviteInfo, inf_PrivateRoomInviteRoomInfo, inf_PrivateRoomInviteUserInfo, inf_PrivateRoomMasterInfo, inf_PrivateRoomSettleInfo, inf_PrivateRoomTableConfig, inf_PrivateRoomTableInfo, inf_PrivateRounds } from "../framework/InterfaceDefines";
import { LocalStorage } from "../framework/LocalStorage";
import { Encrypt } from "../framework/crypto/Encrypto";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { User } from "./User";
import { PrivateDGZ } from "./game/private/PrivateDGZ";
import { PrivateDefault } from "./game/private/PrivateDefault";
import { PrivateFXJ } from "./game/private/PrivateFXJ";
import { PrivateGJ } from "./game/private/PrivateGJ";
import { PrivateHA } from "./game/private/PrivateHA";
import { PrivateHS } from "./game/private/PrivateHS";
import { PrivateInterface, PrivateInterfaceGameInfo, PrivateInterfaceOptionInfo } from "./game/private/PrivateInterface";
import { PrivateJN } from "./game/private/PrivateJN";
import { PrivateJNGJ } from "./game/private/PrivateJNGJ";
import { PrivateKXW } from "./game/private/PrivateKXW";
import { PrivatePE } from "./game/private/PrivatePE";
import { PrivateQH } from "./game/private/PrivateQH";

/**
 * Name = PrivateData
 * URL = db://assets/cache/PrivateData.ts
 * Time = Tue Oct 10 2023 15:32:37 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */
export class PrivateData extends BaseCache {
	/** 用户类 */
    private __User: User = null;

    /** 私人房配置 */
    private _priateRoomConfig = null;

    /** 私人房战绩 */
    private _privateRecordList = null;

    /** 私人房战绩详情 */
    private _privatePokerInfo = null;

    /** 私人房数据 */
    recordMaxLen: number = 20;

    /** 私人房数据 */
    private _roomData: inf_PrivateRoomData = null;

    /** 私人房房间配置 */
    private _roomTableConfig: inf_PrivateRoomTableConfig = null;

    /** 私人房房间信息 */
    private _roomTableInfo: inf_PrivateRoomTableInfo = null;

    /** 私人房房主信息 */
    private _roomMasterInfo: inf_PrivateRoomMasterInfo = null;

    /** 私人房换座申请列表 */
    private _roomChangeSeatInfoList: inf_PrivateRoomChangeSeatInfo[] = [];

    /** 私人房结算信息 */
    private _roomSettleInfo: inf_PrivateRoomSettleInfo = null;

    /** true：当前轮是否已经结束或者是未开始，false：当前轮未结束 */
    private _isRoundFinish: boolean = true;
    /** 是否已经解散 */
    private _hasDismiss: boolean = true;

    /** 私人房游戏对象 */
    private _privateGame: Map<number, PrivateInterface> = new Map();

    /** 私人房邀请信息 */
    private _inviteInfo: inf_PrivateRoomInviteInfo = null;

    /** 私人房邀请信息 供大厅使用 */
    private _inviteInfoHall: inf_PrivateRoomInviteInfo = null;

    /** 私人房语音队列 */
    private _voiceList = [];

    /**局数信息 */
	roundsInfo:inf_PrivateRounds = {
        total: 0,
        current:0
    };

    /** 私人房聊天记录 */
    private _chatHistoryUser = {}
    private _chatHistoryData = [];
    private _gameRecordList: any;
    
	/** 实例化 */
	constructor(superClass) {
        super("PrivateData");
        this.__User = superClass;
        if(ClientInfo.CurrentGameID == GConstants.GameID.FXJ || ClientInfo.CurrentGameID == GConstants.GameID.DanDongMJ){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateFXJ());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.GeJiuMJ){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateGJ());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.JNMJ){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateJN());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.KXW){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateKXW());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.PUERMJ){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivatePE());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.QiongHuMJ){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateQH());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.DaGunZi){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateDGZ());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.JNGJ){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateJNGJ());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.HS){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateHS());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.HLHA){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateHA());
        } else if(ClientInfo.CurrentGameID == GConstants.GameID.YAOA){
            this._privateGame.set(ClientInfo.CurrentGameID, new PrivateDefault());
        }
	};

    clearGameCache() {
        this._roomChangeSeatInfoList = [];
        this._roomMasterInfo = null;
        this._roomTableInfo =  null;
        this._roomTableConfig = null;
        this._roomSettleInfo = null;
        this.roundsInfo = {
            total: 0,
            current:0
        };
    }

    /** 设置上次创建房间的参数 */
    setLastCreateParam(gameId: number, param: string) {
        let uid = this.__User.getUserMid();
        if (uid == null) {
            return;
        }
        let key = Utils.string_format(StoreKey.USER_PRIAVATE_ROOM_CREATE, uid, gameId);
        LocalStorage.set(key, param);
    }

    /** 获取上次创建房间的参数 */
    getLastCreateParam(gameId: number): string {
        let uid = this.__User.getUserMid();
        if (uid == null) {
            return null;
        }
        let key = Utils.string_format(StoreKey.USER_PRIAVATE_ROOM_CREATE, uid, gameId);
        let param = LocalStorage.get(key, null);
        return param;
    }

    /** 获取游戏玩法信息 不同子游戏逻辑可能不一样 */
    getPrivateRoomOptionInfo(gameId: number, config: any): PrivateInterfaceOptionInfo[] {
        this.print("getPrivateRoomOptionInfo", gameId, config)
        gameId = Utils.number_valueOf(gameId);
        let lastParam = {};
        let lastParamStr = this.getLastCreateParam(gameId);
        if (!Utils.string_isEmpty(lastParamStr)) {
            lastParam = Utils.table_verify(Encrypt.JsonDecode(lastParamStr), false);
        }

        this.print("getPrivateRoomOptionInfo lastParam ", lastParam);
        
        let optionList: PrivateInterfaceOptionInfo[] = [];
        
        let privateGame = this._privateGame.get(gameId);
        if (Utils.isNotNull(privateGame)) {
            optionList = privateGame.getPrivateRoomOptionInfo(gameId, config);
        }

        optionList.forEach((value, index, array) => {
            value.itemDefault = lastParam[value.itemKey];
        })
        
        this.print("getPrivateRoomOptionInfo result", gameId, optionList)
        return optionList;
    }

    /** 获取游戏玩法信息 不同子游戏逻辑可能不一样 */
    getPrivateRoomGameInfo(gameId: number, config: any, param: string): PrivateInterfaceGameInfo[] {
        this.print("getPrivateRoomGameInfo", config, param)
        gameId = Utils.number_valueOf(gameId);
        
        let gameInfo: PrivateInterfaceGameInfo[] = [];

        let privateGame = this._privateGame.get(gameId);
        if (Utils.isNotNull(privateGame)) {
            gameInfo = privateGame.getPrivateRoomGameInfo(gameId, config, param);
        }

        this.print("getPrivateRoomGameInfo result", gameInfo)
        return gameInfo;
    }

    /** 游戏开始 */
    onGameStart() {
        console.log("onGameStart");
        this.setPrivateRoundFinish(false); // 游戏已经开始，重置游戏一轮是否结束的标记
        this.setHasDismiss(false); // 标记是否解散

        let inviteKey = this.getPrivateRoomInviteInfoKey()
        if (!Utils.string_isEmpty(inviteKey)) {
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "clear")
        }
    }

    /** 设置私人房结算信息 */
    setPrivateRoomSettleInfo(info: inf_PrivateRoomSettleInfo = null) {
        this._roomSettleInfo = info;
        if(Utils.isNotNull(info)){
            if((info!.state == 2 || info!.state == 4)){
                this.setPrivateRoundFinish(true); // 总结算了标记可以开始下一轮
                this._roomSettleInfo.roundsTotal = this._roomSettleInfo.roundsCurrent
            }else{
                this.setPrivateRoundFinish(false); // 总结算了标记可以开始下一轮
            }
        }
        if(this._roomMasterInfo != null){
            this._roomMasterInfo.reconnectFlag = 0; // 牌局结束时重置重连状态
        }
    }

    /** 获取私人房结算信息 */
    getPrivateRoomSettleInfo(): inf_PrivateRoomSettleInfo  {
        return this._roomSettleInfo;
    }

    /** 重置私人房换座申请 */
    resetPrivateRoomChangeSeatInfo() {
        this._roomChangeSeatInfoList = [];
    }

    /** 添加私人房换座申请 */
    addPrivateRoomChangeSeatInfo(info: inf_PrivateRoomChangeSeatInfo = null) {
        this._roomChangeSeatInfoList.push(info);
    }

    /** 私人房换座申请列表 */
    getPrivateRoomChangeSeatInfoList(): inf_PrivateRoomChangeSeatInfo[]  {
        return this._roomChangeSeatInfoList;
    }

    /** 设置私人房房主 */
    setPrivateRoomMasterInfo(info: inf_PrivateRoomMasterInfo = null) {
        this._roomMasterInfo = info;
    }

    /** 获取私人房房主 */
    getPrivateRoomMasterInfo(): inf_PrivateRoomMasterInfo  {
        return this._roomMasterInfo;
    }

    /** 更新私人房tableKey */
    updatePrivateRoomTableKey(tableKey:string)  {
        if(this._roomMasterInfo == null){
            let info: inf_PrivateRoomMasterInfo = {
                userId: 0,
                reconnectFlag: 0,
                tableKey: ""
            }
            this._roomMasterInfo = info;
        }
        this._roomMasterInfo.tableKey = tableKey;
    }

    /** 设置私人房房间信息 */
    setPrivateRoomTalbeInfo(info: inf_PrivateRoomTableInfo = null) {
        this._roomTableInfo = info;
    }

    /** 获取私人房房间信息 */
    getPrivateRoomTableInfo(): inf_PrivateRoomTableInfo {
        return this._roomTableInfo;
    }

    /** 设置私人房房间配置 */
    setPrivateRoomTalbeConfig(info: inf_PrivateRoomTableConfig = null) {
        this._roomTableConfig = info;
    }

    /** 获取私人房房间配置 */
    getPrivateRoomTableConfig(): inf_PrivateRoomTableConfig {
        return this._roomTableConfig;
    }

    /** 设置私人房数据 */
    setPrivateRoomData(roomData: inf_PrivateRoomData = null) {
        this._roomData = roomData;
        this.roundsInfo.total = roomData.rounds;
        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_SETTLE_INFO)
    }

    /** 获取私人房数据 */
    getPrivateRoomData(): inf_PrivateRoomData {
        return this._roomData;
    }

    /** 更新私人房配置 */
    updatePrivateRoomConfig(body: any) {
        this._priateRoomConfig = body;
    }

    /** 获取私人房配置 */
    getPrivateRoomConfig(): any {
        return this._priateRoomConfig;
    }

    /** 获取私人房游戏列表 */
    getPrivateRoomGameList() : any[] {
        let list = [];
        if (Utils.isNotNull(this._priateRoomConfig)) {
            for (let key in this._priateRoomConfig) {
                let item = {
                    gameKey : key,
                    gameName : this._priateRoomConfig[key]["name"] || "",
                }
                list.push(item)
            }
        }
        return list;
    }

    /** 获取指定游戏私人房配置 */
    getPrivateRoomConfigByGameId(gameId: number) : any {
        let data = null;
        let gameKey = String(gameId);
        let tableType = String(GConstants.PrivateTableType.Score);
        if (Utils.isNotNull(this._priateRoomConfig) && 
            Utils.isNotNull(this._priateRoomConfig[gameKey]) && 
            Utils.isNotNull(this._priateRoomConfig[gameKey]["data"]) && 
            Utils.isNotNull(this._priateRoomConfig[gameKey]["data"][tableType])) {
            data = this._priateRoomConfig[gameKey]["data"][tableType];
        }
        return data;
    }

    /** 获取指定私人房类型的场次id */
    getPrivateRoomLevelByTableType(tableType: number): number {
        if (tableType == GConstants.PrivateTableType.Money) {
            return GConstants.GameRoomLevelConf.PRIVATE_ROOMID;
        } else if (tableType == GConstants.PrivateTableType.Crystal) {
            return GConstants.GameRoomLevelConf.PRIVATE_ROOMID_CRYSTAL;
        } else if (tableType == GConstants.PrivateTableType.Score) {
            return GConstants.GameRoomLevelConf.PRIVATE_ROOMID_JIFEN;
        }
    }

    /** 私人房约牌记录（战绩） */
    updatePrivateRecordList(body = []){
        this._privateRecordList = body;
    }
    
    getPriveteRecordList(){
        return Utils.nullToDefault(this._privateRecordList, []);
    }
    
    getGameRecordList(){
        return Utils.nullToDefault(this._gameRecordList, []);
    }

    updateGameRecordList(body = []){
        this._gameRecordList = body;
    }

    /** 私人房战绩详情 */
    updatePrivatePokerInfo(body){
        this._privatePokerInfo = Utils.table_verify(body);
    }

    getPrivetePokerInfo(){
        return Utils.table_verify(this._privatePokerInfo);
    }
    // 当前轮是否已经结束或者是未开始
    setPrivateRoundFinish(isRoundFinish:boolean){
        this._isRoundFinish = isRoundFinish
    }
    getPrivateRoundFinish(){
        return this._isRoundFinish
    }

    // 是否已经解散
    setHasDismiss(isDismiss:boolean){
        this._hasDismiss = isDismiss
    }
    getHasDismiss(){
        return this._hasDismiss
    }

    /** 当前是否为最后一局 */
    isLastRounds(): boolean{
        let privateInfo = this.getPrivateRoomSettleInfo();
		if (!Utils.isNull(privateInfo)) {
            let roundsTotal = privateInfo.roundsTotal
            let roundsCurrent = privateInfo.roundsCurrent
			if(roundsTotal > 0 && roundsCurrent>0 && roundsCurrent >= roundsTotal){
                return true;
			}
		}
        return false;
    }

    //////////////////////////////////////////////////// 私人房邀请 //////////////////////////////////////////////////
    /** 初始化私人房邀请数据 供大厅使用 */
    initPrivateRoomInviteInfoHall() {
        let inviteInfo: inf_PrivateRoomInviteInfo = {
            key: Utils.string_format("{0}_{1}", this.__User.getUserMid(), Utils.time()),
            userList: {},
            roomInfo: {
                tableId: 0,
                param: {}
            }
        }
        this._inviteInfoHall = inviteInfo;
    }
    
    /** 获取私人房邀请关键字 供大厅使用 */
    getPrivateRoomInviteInfoKeyHall() {
        if (Utils.isNull(this._inviteInfoHall)) {
            return ""
        }
        return this._inviteInfoHall.key;
    }


    /** 初始化私人房邀请数据 */
    initPrivateRoomInviteInfo(key: string = null) {
        console.log("initPrivateRoomInviteInfo", key);
        if (Utils.isNull(key)) {
            key = Utils.string_format("{0}_{1}", this.__User.getUserMid(), Utils.time());
        }
        let inviteInfo: inf_PrivateRoomInviteInfo = {
            key: key,
            userList: {},
            roomInfo: {
                tableId: 0,
                param: {}
            }
        }
        this._inviteInfo = inviteInfo;
    }
    
    /** 获取私人房邀请关键字 */
    getPrivateRoomInviteInfoKey(): string {
        if (Utils.isNull(this._inviteInfo)) {
            return ""
        }
        return this._inviteInfo.key;
    }

    /** 获取私人房邀请玩家列表 */
    getPrivateRoomInviteUserList(): inf_PrivateRoomInviteUserInfo[] {
        let userList: inf_PrivateRoomInviteUserInfo[] = [];
        if (Utils.isNull(this._inviteInfo)) {
            return userList;
        }
        for (const key in this._inviteInfo.userList) {
            if (Utils.isNotNull(this._inviteInfo.userList[key])) {
                if (userList.length <= 4) {
                    userList.push(this._inviteInfo.userList[key]);
                }
            }
        }
        userList.sort((a, b) => {return a.time - b.time})
        return userList;
    }

    /** 获取私人房邀请玩家列表 */
    getPrivateRoomInviteUserIdList(filter: number = null): number[] {
        let userList = [];
        if (Utils.isNull(this._inviteInfo)) {
            return userList;
        }
        for (const key in this._inviteInfo.userList) {
            if (Utils.isNotNull(this._inviteInfo.userList[key])) {
                if (userList.length <= 4) {
                    if (filter && filter == this._inviteInfo.userList[key].userInfo.mid) {
                        // 过滤
                    } else {
                        userList.push(this._inviteInfo.userList[key].userInfo.mid);
                    }
                }
            }
        }
        return userList;
    }

    /** 添加私人房邀请数据 */
    addPrivateRoomInviteInfo(mid: number, param: inf_PrivateRoomInviteUserInfo) {
        if (Utils.isNull(this._inviteInfo)) {
            return
        }
        this._inviteInfo.userList[String(mid)] = param;
    }

    /** 移除私人房邀请数据 */
    removePrivateRoomInviteInfo(mid: number) {
        if (Utils.isNull(this._inviteInfo)) {
            return
        }
        this._inviteInfo.userList[String(mid)] = null;
    }

    /** 设置私人房邀请房间数据 */
    setPrivateRoomInviteRoomInfo(param: inf_PrivateRoomInviteRoomInfo) {
        if (Utils.isNull(this._inviteInfo)) {
            return
        }
        this._inviteInfo.roomInfo = param;
    }

    /** 获取私人房邀请房间数据 */
    getPrivateRoomInviteRoomInfo(): inf_PrivateRoomInviteRoomInfo {
        if (Utils.isNull(this._inviteInfo)) {
            return
        }
        return this._inviteInfo.roomInfo;
    }

    /** 获取私人房邀请数据 */
    getPrivateRoomInviteInfo(mid: number): inf_PrivateRoomInviteUserInfo {
        if (Utils.isNull(this._inviteInfo)) {
            return
        }
        return this._inviteInfo.userList[String(mid)]
    }

    /** 获取私人房用户列表数据 */
    getPrivateRoomUserList(){
        if (Utils.isNull(this._inviteInfo)) {
            return {}
        }
        return this._inviteInfo.userList;
    }

    // /** 更新私人房邀请数据 */
    // updatePrivateRoomInviteInfo(mid: number, tableId: number) {
    //     if (Utils.isNull(this._inviteInfo)) {
    //         return
    //     }

    //     if (this._inviteInfo.userList[String(mid)]) {
    //         this._inviteInfo.userList[String(mid)].tableId = tableId;
    //     }
    // }

    /** 清空私人房邀请数据 */
    clearPrivateRoomInviteInfo() {
        this._inviteInfo = null;
    }

    updateInviteInfo(param){
        let inviteKey = this.getPrivateRoomInviteInfoKey();
        if (!Utils.string_isEmpty(inviteKey) && inviteKey != param["key"]){
            console.log("checkParam", "在其他房间中")
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
        }
        // 邀请或重连进房间
        this.initPrivateRoomInviteInfo(param["key"]);
        
        if (Utils.isNotNull(param["data"])) {
            for (const key in param["data"]) {
                let str = Encrypt.JsonDecode(param["data"][key] || "")
                
                if (key == "com") {
                    this.setPrivateRoomInviteRoomInfo(str);
                    // let roomInfo = this.getPrivateRoomInviteRoomInfo();
                    // this.nodeCreateView.updateViewByParam(roomInfo?.param)
                } else {
                    let mid = Utils.number_valueOf(key)
                    this.addPrivateRoomInviteInfo(mid, str)
                }
            }
        }
    }

    /** 储存私人房语音数据 */
    setPrivateRoomChatVoiceList(data){
        console.log('储存私人房语音数据', data)
        this._voiceList.push(data);
    }

    /** 获取私人房单条语音数据 */
    getPrivateRoomChatVoiceList(index=0){
        if(this._voiceList.length == 0){
            return null;
        }
        return this._voiceList[index];
    }

    // 获取并删除队列首条私人房单条语音数据
    shiftPrivateRoomChatVoiceList(){
        if(this._voiceList.length == 0){
            return null;
        }
        let data = this._voiceList.shift();
        console.log('私人房语音队列', data, this._voiceList, this._voiceList.length)
        return data;
    }

    /** 清空私人房语音数据 */
    clearPrivateRoomChatVoiceList(){
        this._voiceList = [];
    }

    /** 清空私人房聊天记录 */
    clearChatHistoryData(){
        this._chatHistoryData = [];
    }

    /** 储存私人房聊天人员信息 */
    setChatHistoryUserData(data){
        if(!data || !data["mid"]){
            return
        }
        if(!this._chatHistoryUser[data["mid"]]){
            this._chatHistoryUser[data["mid"]] = data;
        }
        
    }

    /** 储存私人房聊天记录 */
    setChatHistoryMsgData(msg){
        if(!msg){
            return;
        }
        this._chatHistoryData.push(msg);
    }

    /** 获取私人房聊天记录 */
    getChatHistoryMsgData(){
        return this._chatHistoryData;
    }

    /** 获取私人房聊天人员 */
    getChatHistoryUserData(){
        return this._chatHistoryUser;
    }

    /** 获取私人房聊天记录最新一条 */
    getLastChatHistoryMsgData(){
        return this._chatHistoryData[this._chatHistoryData.length - 1];
    }

    resetPrivateRounds() {
        if (this.roundsInfo) {
            this.roundsInfo.current = 0;
        }
    }

    /** 获取私人房数据 */
    getPrivateRounds() {
        // let roomData = this.getPrivateRoomData();
        let info = {}
        // if(roomData != null && roomData.rounds != null){
        //     // 总局数
        //     info["total"] = roomData.rounds;
        //     info["current"] = 0;
        //     let privateInfo = this.getPrivateRoomSettleInfo();
        //     if (privateInfo?.roundsTotal != null && privateInfo?.roundsCurrent != null) {
        //         return {
        //             total: privateInfo.roundsTotal,
        //             current: privateInfo.roundsCurrent,
        //         };
        //     }
        // }
        // return info;
        if(this.roundsInfo.total > 0 ){
            return this.roundsInfo;
        }
    }

    
    /** 游戏开始后更新当前的局数 */
    updateCurRounds(data:inf_PrivateRounds = null){
        if(data == null){
            this.roundsInfo.current = this.roundsInfo.current + 1;
        }else{
            this.roundsInfo = data;
        }
        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_ROUNDS_INFO ,this.roundsInfo);
    }
}