/**
 * Name = Desk
 * URL = db://assets/cache/Desk.ts
 * Time = Sat May 28 2022 12:10:40 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏桌子 子类需扩展实现
 */

import { Utils } from "../../../utils/Utils";
import { Player } from "../../game/gameScript/cache/Player";
import { AppEvent } from "../config/AppEvent";
import { GConstants } from "../config/GameConstant";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { GCache } from "./GCache";

export interface in_RoomLevelChange {
	level?: number | null//目标场次level
	flag?: number | null//降级=-1   升级=1
	exp?: number | null//经验值，目前不送经验
	msg?: number | null//信息
	baseChip?: number | null//目标场次的底注
	dis?: number | null//flag==-1时表示持有银币与原场次银币的差额   flag==1时暂时为0
}

export interface RoomInfo {
    basechiptype: number
    gameId: number
    gameversion?: number
	level?: number
	playmode?: number
	tid?: number
	upMoney?: number
	levelId?: number
}

export class Desk extends BaseCache {
	ROOM_TYPE = {
		NORMAL_ROOM_RECONNECT: 100 + 10,//普通房间重连
		ROOM_NORMAL: 100 + 0,//普通房间
		PRIVATE_ROOM: 100 + 1,//私人房
		PRIVATE_ROOM_RECONNECT: 100 + 2,//私人房重连
		PRIVATE_ROOM_STATUS_CHECK: 100 + 3,
		NORMAL_ROOM_FRIEND_INVITE: 100 + 4,//普通房间好友邀请进房间

	}
	// 比赛类型
	NORMAL_IMMEDIATE_MATCH = 0; // 一般快速赛
	FIXED_TIME_MATCH = 3; // 定时赛
	JJ_MATCH = 7; // JJ模式
	BET_MATCH = 8; // 投注赛

	MATCH_RECONNECT = 1000 + 1;     // 比赛重连
	MATCH_RECONNECT_INGAME = 1000 + 2;     // 比赛游戏中重连
	MATCH_NONE = 1000 + 3;
	//当前房间id
	protected _levelID: number = 0;
	//桌子ID
	protected _tableID: number = 0;
	//当前游戏ID
	protected _gameID: number = 0;
	//当前房间状态
	protected _roomStates: number = -1;
	//房间状态记录(非重复)
	protected _roomStatesList = [];
	//踢人状态
	protected _kickUserStatus: number = 0;

	//是否可以退出游戏
	protected _isCanExitGame: boolean = true;
	//是否检查破产
	protected _isCheckBankrupt: boolean = true;
	//钱币类型
	protected _moneyTypeID: number = 0;
	//玩家列表
	protected _playerList: Array<Player> = new Array<Player>()
	//我自己
	protected _mySelfPlayer: Player = null;
	//准备的时间
	protected _readyTime: number = 15;
	// 升降场信息
	protected _roomLevelChange:in_RoomLevelChange = null;

	protected _curLevel: number = 0;//当前场次

	roomInfo: RoomInfo; //房间信息

	//实例化
	constructor(name = "") {
		super(name)
		this.canExitGame = true;
	};

	//钱币类型
	set MoneyTypeID(state: number) {
		this._moneyTypeID = state;
	}
	//获取钱币类型
	get MoneyTypeID() {
		return this._moneyTypeID;
	}

	//设置踢人状态 （true 被踢出 9001 server升级踢出）
	set KickUserStatus(state: number) {
		this._kickUserStatus = state;
	}
	//获取踢人状态
	get KickUserStatus() {
		return this._kickUserStatus;
	}

	//设置检查破产开关
	set switchCheckBankrupt(state: boolean) {
		this._isCheckBankrupt = state;
	}
	//获取是否检查破产
	get switchCheckBankrupt() {
		return this._isCheckBankrupt;
	}

	/** set 我自己 */
	set mySelfPlayer(obj: Player) {
		this._mySelfPlayer = obj;
		this._mySelfPlayer.isMySelf = true;
	}
	/** get 我自己 */
	get mySelfPlayer(): Player {
		return this._mySelfPlayer
	}
	/** set 准备的时间配置 */
	set readyTime(num: number) {
		this._readyTime = num;
	}
	/** get 准备的时间配置 */
	get readyTime(): number {
		return this._readyTime || 15;
	}


	/**
	 * 登录成功
	 * @param param 
	 */
	onSaveLoginSuccess(param = null) {

	}

	/** 更新房间信息 */
	updateRoomInfo(body) {
		this.roomInfo = { ...body };
		if(body?.level){
			GCache.SelectGame.updateLastIntoRoomData({level: body?.level, gameId: GConstants.GameID.DouDiZhu})
		}
	}
	/** 获取房间信息 */
	getRoomInfo() {
		return this.roomInfo;
	}

	/** 重置玩家列表玩家 */
	resertPlayer() {
		this._playerList.splice(0, this._playerList.length);
		this._mySelfPlayer = null;
	}

	/** 新增一位玩家 */
	insertPlayer(body) {

	}
	/** 根据Mid获取玩家类 */
	getPlayerByMID(mid: number): Object | null {
		return null
	}
	/**
	 * 更新玩家的准备状态
	 * @param mid 玩家Mid
	 * @param readyNum 0未准备 1已准备
	 * @returns 
	 */
	updatePlayerOnReady(mid: number, readyNum: number = null) {

	}
	/**
	 * 根据Mid获取玩家准备状态
	 * @param mid 
	 * @returns 
	 */
	getPlayerReadyStateByMid(mid: number): boolean {
		return false
	}
	/** 根据座位号获取玩家类 */
	getPlayerByLocalSeatID(seatid: number): any | null {
		return null
	}
	/** 根据座位号获取下一位玩家 */
	getNextPlayerBySeatID(seatid: number): any | null {
		return null
	}
	/** 获取玩家排序后的数组 从小到大获取玩家类 */
	getPlayerSortSeat(): any[] {
		return null
	}
	/** 输出所有玩家信息 */
	dumpPlayers() {

	}
	/** 输出所有玩家准备信息 */
	dumpPlayersReadyState() {

	}
	/** 重置游戏数据 */
	resetGameData() {

	}
	/**更新房间状态 */
	setRoomStates(state) {
		this._roomStates = state;

		if (this._roomStatesList.length == 0) {
			this._roomStatesList.push(this._roomStates);
		} else {
			if (this._roomStatesList[this._roomStatesList.length - 1] != this._roomStates) {
				this._roomStatesList.push(this._roomStates);
			};
		};

	}
	/** 获取房间状态 */
	getRoomStates(): any | null {
		return this._roomStates;
	}
    /** 当前是否在游戏中 */
	isPlayIng(){
		return GConstants.GameRoomState.STATUS_PLAYING == this._roomStates
	}
	/** 获取上一个房间状态 */
	getLastRoomStates(): any | null {
		if (this._roomStatesList.length == 0) {
			return -1;
		}
		return this._roomStatesList[this._roomStatesList.length - 1];
	}
	/** 获取上上一个房间状态 */
	getLastLastRoomStates(): any | null {
		if (this._roomStatesList.length < 2) {
			return -1;
		}
		return this._roomStatesList[this._roomStatesList.length - 2];
	}


	/**更新游戏状态 */
	setGameStates(state) {

	}
	/** 获取游戏状态 */
	getGameStates(): any | null {
		return null
	}
	/** 设置当前房间ID */
	setCurLevelID(levelID) {
		this._levelID = levelID
	}
	/** 获取当前房间ID */
	getCurLevelID() {
		return this._levelID
	}

	/** 设置当前桌子ID */
	setCurTableID(tableID) {
		this._tableID = tableID
	}
	/** 获取当前桌子ID */
	getCurTableID() {
		return this._tableID
	}

	/** 设置当前游戏ID */
	setCurGameID(gameID) {
		this._gameID = gameID
	}
	/** 获取当前游戏ID */
	getCurGameID() {
		return this._gameID
	}
	/** 是否可以退出房间 */
	set canExitGame(state: boolean) {
		if (state == null || state == undefined) {
			state = true;
		}
		this._isCanExitGame = state;
	}
	/** 是否可以退出房间 */
	get canExitGame() {
		return this._isCanExitGame;
	}

	/** 获取货币名称  0:银币，1：金条 2：兑换券 */
	getMoneyNameByID(moneyID) {
		switch (moneyID) {
			case 0:
				return "银币";
			case 1:
				return "金条";
			case 2:
				return "兑换券";

			default:
				return "";
		}
	}
	/** 判断是否是在定局/定时 比赛房间中 */
	isInMatchRoom(): boolean {
		let roomLevelId = this.getCurLevelID();
		if (roomLevelId == this.NORMAL_IMMEDIATE_MATCH
			|| roomLevelId == this.FIXED_TIME_MATCH
			|| roomLevelId == this.JJ_MATCH
			|| roomLevelId == this.BET_MATCH
			|| roomLevelId == this.MATCH_RECONNECT
			|| roomLevelId == this.MATCH_RECONNECT_INGAME) {
			return true;
		} else {
			return this.checkIsMatchRoomLevel(roomLevelId);
		}

	}
	/** 判断是否是在私人房间中 */
	isInPrivateRoom(): boolean {
		let roomLevelId = this.getCurLevelID();
		return this.checkIsPrivateRoomLevel(roomLevelId);
	}
	/** 判断是不是在私人房积分场 */
	isInJiFenRoom(): boolean {
		let roomLevelId = this.getCurLevelID();
		return roomLevelId == GConstants.GameRoomLevelConf.privateRoomLevel[2];
	}



	/** 是否是比赛房间 */
	checkIsMatchRoomLevel(roomLevel): boolean {
		roomLevel = Utils.number_valueOf(roomLevel);
		for (let i = 0; i < GConstants.GameRoomLevelConf.matchRoomLevel.length; i++) {
			if (GConstants.GameRoomLevelConf.matchRoomLevel[i] == roomLevel) {
				return true;
			}
		}
		return false;
	}
	/** 是否是私人房间 */
	checkIsPrivateRoomLevel(roomLevel): boolean {
		roomLevel = Utils.number_valueOf(roomLevel);

		for (let i = 0; i < GConstants.GameRoomLevelConf.privateRoomLevel.length; i++) {
			if (GConstants.GameRoomLevelConf.privateRoomLevel[i] == roomLevel) {
				return true;
			}
		}
		return false;

	}

	/**
	 * 点击再来一局、开始游戏时校验升降场和资产
	 * @returns true:可以继续当前场次玩牌；false：不能在当前场次继续玩牌
	 */
	public checkLevelValid(){
		if(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
			//比赛私人房忽略资产校验
			return true;
		}
		if(!Utils.table_isEmpty(this._roomLevelChange)){
			if(this._roomLevelChange.flag == 1){ 
				// 升级，换桌操作
				console.log("RoomLogic----checkIsLevelUp", "升级");
				this._checkLevel();
				this._jumpUpLevel();
				return false
			}else if(this._roomLevelChange.flag == -1){
				// 降级,调用支付
				console.log("RoomLogic----checkIsLevelUp", "降级");
				// 修正数据
				this._checkLevel();
				this._showRoomLevelGift(1, this._curLevel || this._roomLevelChange.level)
				return false
			}
		}else{
			return !this._checkLevelChange();
		}
	}

	// 跨多级场次，svr返回的数据异常，客户端修正数据
	_checkLevel(){
		let tabId = GCache.SelectGame.getCurRoomInfo()?.tab_id;
		let roomInfo = GCache.SelectGame.getBestLevelByLevel(GCache.SelectGame.intoGameData.GameID,tabId,this._roomLevelChange.level)
		if(roomInfo){
			let bestLevel = roomInfo.level; // 当前游戏下，最佳场次
			if(this._roomLevelChange.level != bestLevel){
				this._updateLevel(bestLevel)
				this._roomLevelChange.level = bestLevel
			}
		}
	}

	/**升场 */
	_jumpUpLevel(){
		EventManager.dispatch(AppEvent.NET_REQ_GAME_CHANGE_DESK, true);
		this.setRoomChangeLevelInfo({});
	}

	/**根据当前资产校验是否需要升降场 */
	_checkLevelChange(){
		// if(GCache.BankrupData.isMineBankrupt()){
		// 	return false; // 破产了
		// }
		let info = GCache.SelectGame.getCurRoomInfo();
		if(info){
			let level = info.level; // 进入房间时的场次id
			let roomInfo = GCache.SelectGame.getBestLevelByLevel(GCache.SelectGame.intoGameData.GameID,info.tab_id,level);
			if(roomInfo){
				let bestLevel = roomInfo.level; // 当前游戏下，最佳场次
				if(level < bestLevel){
					// 需要升场
					console.log("RoomLogic----_checkLevelChange", "升级");
					// this._showRoomLevelGift(0,bestLevel)
					this._updateLevel(bestLevel)
					this._jumpUpLevel();
					return true;
				}else if(level > bestLevel){
					// 降场
					console.log("RoomLogic----_checkLevelChange", "降级");
					this._updateLevel(bestLevel)
					this._showRoomLevelGift(1,level)
					return true;
				}else{
					// 可以继续当前场次，判断是否破产了
					if(GCache.BankrupData.isMineBankrupt()){
						EventManager.dispatch(AppEvent.VIEW_SHOW_BANKRUPT)
					    return true;
					}
					this.setRoomChangeLevelInfo({});
				}
			}
		}
		return false;
	}

	/**升降场调用升降场礼包 
	 * 0: 升场
	 * 1：降场
	*/
	_showRoomLevelGift(_type:number, level: number){
		let data = GCache.SelectGame.getGameRoomInfoByRoomLevelID(GCache.SelectGame.intoGameData.GameID,level)
		let money = GCache.User.getUserMoneyByID(data.base_chip_type)
		let param = {
			diff: (money > data.min_money) ? (money - data.min_money) : (data.min_money - money),
			level: level,
			type: _type
		}
		EventManager.dispatch(AppEvent.NET_RESQ_ROOM_LEVEL_GIFT,param)
	}

	public setRoomChangeLevelInfo(info){
		this._roomLevelChange = info;
	}

	public getRoomChangeLevelInfo(){
		return this._roomLevelChange;
	}

	/**更新当前最新的场次信息 */
	_updateLevel(bestLevel:number){
		GCache.SelectGame.updateLastIntoRoomData({
			level: bestLevel,
		})
		//通知刷新场次数据
		EventManager.dispatch(AppEvent.NOTIFY_UPDATE_LEVEL)
	}

	/**更新当前记录的游戏场次 */
	public updateLastIntoRoomData(respData){
		this.setRoomChangeLevelInfo(respData)
		// 记录当前的场次id
		let info = GCache.SelectGame.getCurRoomInfo()
		if(info){
			this._curLevel = info.level; // 进入房间时的场次id
			if(respData && respData["level"] != null){
				GCache.SelectGame.updateLastIntoRoomData({
					level: respData["level"],
				})
			}
		}
	}

	/**校验当前场次的资产是否足够 */
	checkCurLevelMoney(){
		let info = GCache.SelectGame.getCurRoomInfo();
		if(info){
			let level = info.level; // 进入房间时的场次id
			let roomInfo = GCache.SelectGame.getGameRoomInfoByRoomLevelID(GCache.SelectGame.intoGameData.GameID,level)
			if(roomInfo){
				let moneyId = Utils.number_valueOf(roomInfo["base_chip_type"])
				let minMoney = Utils.number_valueOf(roomInfo["min_money"])
				let currowMoney = Utils.number_valueOf(GCache.User.getUserMoneyByID(moneyId))
				if(currowMoney < minMoney){
					// 当前资产小于入场限制
					return false;
				}
			}
		}
		return true;
	}

	
    hasReady(){
        // 用户是否已经准备
        if(this.isPlayIng()){
            return true
        }
        if(!GCache.User.LoginRoomState){
            return false;
        }
        return EventManager.dispatch(AppEvent.USER_HAS_READY)
    }

}

