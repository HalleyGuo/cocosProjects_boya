/**
 * Name = Desk
 * URL = db://assets/cache/Desk.ts
 * Time = Sat May 28 2022 12:10:40 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏桌子
 */

import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { Desk } from "../../../base/cache/Desk";
import { GCache } from "../../../base/cache/GCache";
import { Encrypt } from "../../../base/framework/crypto/Encrypto";
import { EventManager } from "../../../base/framework/manager/EventManager";
import { DGZConstant } from "../common/DGZConstant";
import { DGZEvent } from "../common/DGZEvent";
import { DGZPokerhHelper } from "../common/DGZPokerhHelper";
import { Player } from "./Player";



export class GameDesk extends Desk {

	//房间信息
	private _roomInfo = {};
	//玩家列表(按顺序插入)
	_playerList: Array<Player> = new Array<Player>();

	//玩家准备状态<Mid-boolean>
	private _playerOnReadyList = {};

	//当前游戏状态
	private _gameStatus = DGZConstant.GameStatus.NANCEQW_GAME_NONE;
	//庄家方的级别(庄家未确定时为3)
	private _bankerLevel = 3;
	//抓分方的级别
	private _scorerLevel = 3;
	//庄家方的分数
	private _bankerScore = 0;
	//抓分方的分数
	private _scorerScore = 0;

	//进贡数目
	private _tributeCount = 0;
	//庄家本地座位号 - 1时表明庄家还未确定
	private _bankerLocalSeat = -1;
	//主花色
	private _mainCardColor = null;
	//抢主亮牌个数
	private _robMainCardNum = 0;
	//进贡的牌列表
	private _tributeCards = [];
	//返回的牌列表
	private _returnCards = [];
	//原始手牌
	private _originalCardsMap = [];
	//原始手牌
	private _outCardTipsInfo = [];
	//底牌列表
	private _bottomCardsMap = [];
	//结算数据
	private _clearDatas = {};
	//抢主数据队列
	private _robMainData = [];
	//我方抢主牌临时缓存(二进制牌值)
	private _robMainServerCard = null;

	//出牌记录列表([[一圈],[二圈],...])
	private _outCardMapData = [];
	//每轮首次出牌列表
	private _firstOutCardMap = null;
	//每轮首次出牌列表
	private _roundOutCardMaxMap = [];
	serverLastRoundList = [];
	//是否轮到我出牌
	private _isCurRoundOutCard = false;
	//当前操作方位置
	private _curOptSeat = null;
	//是否是干锅
	private _isGanGuo = false;
	//是否是暴动
	private _isBaoDong = false;
	//是否是活棒
	private _isHuoBang = false;
	//是否一局可退
	private _canExit = false;
	//是否存在中途换人
	private _isChangePlayer = false;
	//当前局是否可以点击和显示重新匹配
	private _isHaveChangeTable = true;

    public roomSettleInfo = null;

	//本轮是否有人已操作了抢主或改主
	private _isOptRobMain = false;
	//本轮是否玩家扣王
	private _isPlayerKouWang = false;
	//本轮是否玩家抢庄状态；
	private _isPlayerDoRobMain = false;

	//超时配置
	private _timeOutConfig = {
		outCardTimeOut: 25,
		placeBaseTimeOut: 25,
		placeKingTimeOut: 30,
		robTimeOut: 3,
		tributeTimeOut: 25,
	};

	// 是否是新的一轮
	private _isNewWheel = true;

	//实例化
	constructor() {
		super("GameDesk")
	};
	/*************game数据 ****************/
	resetGameData() {
		//当前游戏状态
		this._gameStatus = DGZConstant.GameStatus.NANCEQW_GAME_NONE;
		//庄家方的级别(庄家未确定时为3)
		this._bankerLevel = 3;
		//抓分方的级别
		this._scorerLevel = 3;
		//进贡数目
		this._tributeCount = 0;
		//庄家座位号 - 1时表明庄家还未确定
		this._bankerLocalSeat = -1;
		//主花色
		this._mainCardColor = null;
		//抢主亮牌个数
		this._robMainCardNum = 0;
		//进贡的牌列表
		this._tributeCards = []
		//返回的牌列表
		this._returnCards = []
		//原始手牌列表
		this._originalCardsMap = []
		//底牌列表
		this._bottomCardsMap = []
		//结算数据
		this._clearDatas = {};
		//抢主数据队列
		this._robMainData = [];
		//我方抢主牌临时缓存(二进制牌值)
		this._robMainServerCard = null;

		//出牌记录列表([[一圈],[二圈],...])
		this._outCardMapData = [];
		//首次出牌列表
		this._firstOutCardMap = [];
		//是否轮到出牌
		this._isCurRoundOutCard = false;
		//当前可操作的位置
		this._curOptSeat = null;
		//是否是干锅
		this._isGanGuo = false;
		//是否是暴动
		this._isBaoDong = false;

		//当前局可以操作退出
		this.canExitGame = true;

		//本轮是否有人已操作了抢主或改主
		this._isOptRobMain = false;

		//是否存在中途换人
		this._isChangePlayer = false;
		//当前局是否可以点击和显示重新匹配
		this._isHaveChangeTable = true;
		//本轮是否玩家扣王
		this._isPlayerKouWang = false;
		//本轮是否玩家抢庄状态
		this._isPlayerDoRobMain = false;


	}


	/** set 抓分方的级别 */
	set gameRoomInfo(param) {
		this._roomInfo = param
	}
	/** get 抓分方的级别 */
	get gameRoomInfo() {
		return this._roomInfo
	}
	/** set 本轮我是否扣王 */
	set isPlayerKouWang(state: boolean) {
		this._isPlayerKouWang = state || false;
	}
	/** get 本轮我是否扣王 */
	get isPlayerKouWang(): boolean {
		return this._isPlayerKouWang
	}
	/** set 是否为系统抢庄（0为系统，1为玩家） */
	set isPlayerDoRobMain(state: boolean) {
		this._isPlayerDoRobMain = state || false;
	}
	/** get 是否为系统抢庄（0为系统，1为玩家） */
	get isPlayerDoRobMain(): boolean {
		return this._isPlayerDoRobMain
	}

	/** set 庄家方的级别(庄家未确定时为3) */
	set bankerLevel(param: number) {
		param = Utils.number_valueOf(param, 3)
		this._bankerLevel = param
	}
	/** get 庄家方的级别(庄家未确定时为3) */
	get bankerLevel() {
		return this._bankerLevel
	}

	/** set 抓分方的级别 */
	set scorerLevel(param: number) {
		param = Utils.number_valueOf(param)
		this._scorerLevel = param
	}
	/** get 抓分方的级别 */
	get scorerLevel() {
		return this._scorerLevel
	}
	/** set 庄家方的分数 */
	set bankerScore(param: number) {
		param = Utils.number_valueOf(param)
		this._bankerScore = param
	}
	/** get 庄家方的分数 */
	get bankerScore() {
		return this._bankerScore
	}
	/** set 抓分方的分数 */
	set scorerScore(param: number) {
		param = Utils.number_valueOf(param)
		this._scorerScore = param
	}
	/** get 抓分方的分数 */
	get scorerScore() {
		return this._scorerScore
	}
	/** set 进贡数目 */
	set tritbuteCount(param: number) {
		param = Utils.number_valueOf(param)
		this._tributeCount = param
	}
	/** get 进贡数目 */
	get tritbuteCount() {
		return this._tributeCount
	}
	/** set 庄家本地座位号 */
	set bankerLocalSeatID(bankerLocalSeatID) {
		bankerLocalSeatID = Utils.number_valueOf(bankerLocalSeatID, -1)
		if (!Utils.isNull(bankerLocalSeatID) && bankerLocalSeatID != -1) {
			this._bankerLocalSeat = bankerLocalSeatID;
		}
	}
	/** get 庄家本地座位号 */
	get bankerLocalSeatID() {
		return this._bankerLocalSeat
	}
	/** set 主花色 */
	set mainColor(cardColor) {
		this._mainCardColor = cardColor
	}
	/** get 主花色 */
	get mainColor() {
		return this._mainCardColor
	}
	/** set 抢主亮牌个数 */
	set robMainCardNum(num) {
		this._robMainCardNum = num;
	}
	/** get 抢主亮牌个数 */
	get robMainCardNum() {
		return this._robMainCardNum;
	}
	/** set 进贡牌 */
	set tributeCards(cardsMap) {
		this._tributeCards = cardsMap || []
	}
	/** get 进贡牌 */
	get tributeCards() {
		return this._tributeCards
	}
	/** set 进贡返还的牌 */
	set returnCards(cardsMap) {
		this._returnCards = cardsMap || []
	}
	/** get 进贡返还的牌 */
	get returnCards() {
		return this._returnCards
	}


	/** set 干锅 */
	set isGanGuo(state: boolean) {
		this._isGanGuo = state != null ? state : false
	}
	/** get 干锅 */
	get isGanGuo() {
		return this._isGanGuo
	}
	/** set 暴动 */
	set isBaoDong(state: boolean) {
		this._isBaoDong = state != null ? state : false
	}
	/** get 暴动 */
	get isBaoDong() {
		return this._isBaoDong
	}

	/** set 活棒 */
	set isHuoBang(state: boolean) {
		this._isHuoBang = state != null ? state : false
	}
	/** get 活棒 */
	get isHuoBang() {
		return this._isHuoBang
	}
	/** set 一局可退 */
	set canExitRound(state: boolean) {
		this._canExit = state != null ? state : false
	}
	/** get 一局可退 */
	get canExitRound() {
		return this._canExit
	}
	/** set 是否易操作改主或抢主 */
	set optRobMain(state: boolean) {
		this._isOptRobMain = state;
	}
	/** get 是否易操作改主或抢主 */
	get optRobMain() {
		return this._isOptRobMain;
	}
	/** set 轮到我出牌状态 */
	set isCurRoundOutCard(state: boolean) {
		this._isCurRoundOutCard = state != null ? state : false
	}
	/** get 轮到我出牌状态 */
	get isCurRoundOutCard() {
		return this._isCurRoundOutCard
	}
	/** set 当前操作方座位号 */
	set curOptSeat(seat: number) {
		this._curOptSeat = seat
	}
	/** get 当前操作方座位号 */
	get curOptSeat() {
		return this._curOptSeat
	}

	/** set 当前轮首次出的牌 */
	set curFirstOutCardMap(cardsMap) {
		cardsMap = Utils.nullToDefault(cardsMap, [])
		this._firstOutCardMap = cardsMap
	}
	/** get 当前轮首次出的牌 */
	get curFirstOutCardMap() {
		return this._firstOutCardMap
	}

	/** set 原始手牌 */
	set originalCardsMap(cardsList) {
		this._originalCardsMap = cardsList
	}
	/** get 原始手牌 */
	get originalCardsMap() {
		return this._originalCardsMap || []
	}

	/** set 原始手牌 */
	set outCardTipsInfo(tipsInfo) {
		this._outCardTipsInfo = tipsInfo;
	}
	/** get 原始手牌 */
	get outCardTipsInfo() {
		return this._outCardTipsInfo || null;
	}
	/** set 底牌 */
	set bottomCardsMap(cardsList) {
		this._bottomCardsMap = cardsList
	}

	/** get 底牌 */
	get bottomCardsMap() {
		return this._bottomCardsMap
	}
	/** set 结算数据 */
	set clearDatas(data) {
		this._clearDatas = data || {}
	}
	/** get 结算数据 */
	get clearDatas() {
		return this._clearDatas
	}

	/** set 中途换人 */
	set isChangePlayer(state: boolean) {
		this._isChangePlayer = state || false;
	}
	/** get 中途换人 */
	get isChangePlayer() {
		return this._isChangePlayer
	}
	/** set 重新匹配 */
	set isHaveChangeTable(state: boolean) {
		this._isHaveChangeTable = state == true ? true : false;
	}
	/** get 重新匹配 */
	get isHaveChangeTable() {
		return this._isHaveChangeTable
	}
	/** set 是否是新的一轮 */
	set isNewWheel(isNew: boolean) {
		this._isNewWheel = isNew;
	}
	/** get 是否是新的一轮 */
	get isNewWheel() {
		return this._isNewWheel
	}


	/** 添加抢主数据 */
	addRobMainData(body) {
		if (body) {
			this._robMainData.push(body)
		}
	}
	/** 获取抢主数据 */
	getRobMainData() {
		return this._robMainData
	}
	/** 设置抢主牌(二进制牌) */
	setRobMainServerCard(serverKey) {
		if (serverKey) {
			this._robMainServerCard = serverKey;
		}
	}
	/** 获取抢主牌(二进制牌) */
	getRobMainServerCard() {
		return this._robMainServerCard;
	}

	/** 获取最后一组抢主数据 */
	getLastRobMainData() {
		let size = this._robMainData.length
		if (size == 0) {
			return null
		}
		return this._robMainData[size - 1]
	}

	/** 添加一个出牌记录 */
	addOutCardMap(outCardsMap) {
		if (Utils.table_isEmpty(this._outCardMapData)) {
			this._outCardMapData.push([]);
			this._roundOutCardMaxMap = [];
		}
		//上一圈的记录
		let lastRoundData = this._outCardMapData[this._outCardMapData.length - 1];
		if (lastRoundData.length >= 3) {
			this._outCardMapData.push([]);
			this._roundOutCardMaxMap = [];
			lastRoundData = this._outCardMapData[this._outCardMapData.length - 1];
		}
		lastRoundData.push(outCardsMap);
		this._outCardMapData[this._outCardMapData.length - 1] = lastRoundData;

		let isAddMax = false;
		if(this._roundOutCardMaxMap.length > 0) {
			if(DGZPokerhHelper.isBigger(outCardsMap.cardsMap, this._roundOutCardMaxMap, this.mainColor)) {
				this._roundOutCardMaxMap = outCardsMap.cardsMap;
				isAddMax = true;
			}
		}
		else {
			this._roundOutCardMaxMap = outCardsMap.cardsMap;
			isAddMax = true;
		}

		return isAddMax;
	}
	/** 清理出牌记录 */
	clearOutCardData() {
		this._outCardMapData = [];
	}
	/** 获取出牌记录 */
	getOutCardMap() {
		return this._outCardMapData
	}
	/** 获取上一圈的出牌记录 */
	getLastOutCardData() {
		if (this._outCardMapData.length > 0) {
			let data = this._outCardMapData[this._outCardMapData.length - 1];
			return [].concat(data);
		}

		return []
	}
	/** 获取上上圈的出牌记录 */
	getLastLastOutCardData() {
		if (this._outCardMapData.length > 1) {
			let data = this._outCardMapData[this._outCardMapData.length - 2];
			return [].concat(data);
		}
		return []
	}


	/**设置游戏状态 */
	setGameStates(state) {
		if (state != null) {
			this._gameStatus = state
		}
	}
	/** 获取游戏状态 */
	getGameStates() {
		return this._gameStatus
	}



	/** 登录成功的数据保存 */
	onSaveLoginSuccess(body?: any): void {

		let info = {
			"level": 0,
			"baseChip": 0,
			"seatid": -1,
			"money": 0,
			"playerInfo": [],
			"timeOutInfo": {
				"askScoreTime": 0,
				"confirmTypeTime": 25,
				"placeBaseTime": 25,
				"outCardTime": 25,
			},
		}
		this._roomInfo = this.mergeArrayDefault(info, body)
		this._roomInfo["levelId"] = this._roomInfo["level"]

		this._timeOutConfig = this._roomInfo["timeOutInfo"]
		this.setCurLevelID(this._roomInfo["levelId"])
		this.setCurTableID(this._roomInfo["tid"])

		let playerInfo = {
			"mid": 0,
			"seatid": -1,
			"isReady": 0,   //0未准备 1准备
			"userInfo": "",
			"money": 0
		}
		for (let i = 0; i < this._roomInfo["playerInfo"].length; i++) {
			let onePlayer = this.mergeArrayDefault(playerInfo, this._roomInfo["playerInfo"][i]);
			this.updatePlayerOnReady(onePlayer["mid"], onePlayer["isReady"]);
			this.insertPlayer(onePlayer);
			EventManager.dispatch(DGZEvent.GAME_PLAYER_PREPARE, onePlayer["mid"]);
		}
	}
	/** 更新房间信息 */
	updateRoomInfo(body) {
		let info = {
			"basechiptype": 0,
			"gameId": 0,
			"gameversion": 0,
			"level": 0,
			"levelId": 0,
			"playmode": 0,
			"tid": 0,
			"upMoney": 0,
		}
		let _roomInfo = this.mergeArrayDefault(info, body)
		this._roomInfo = Utils.mergeObject(this._roomInfo, _roomInfo)
		this.setCurLevelID(this._roomInfo["levelId"])
		this.setCurTableID(this._roomInfo["tid"])

		console.log("输出合并后的表")
		Logger.dump(this._roomInfo)
		console.log("更新房间信息 当前桌子ID:" + this.getCurTableID());

	}

	/** 更新房间信息 */
	updateRoomInfoByKey(key, value) {
		if (!this._roomInfo) {
			this._roomInfo = {};
		}
		this._roomInfo[key] = value;
		return this._roomInfo[key];
	}

	/** 获取超时配置 */
	setRoomTimeOutConf(conf) {
		this._timeOutConfig = Utils.table_verify(conf);
		return
	}
	/** 获取超时配置 */
	getRoomTimeOutConf() {
		return Utils.table_verify(this._timeOutConfig)
	}

	/**
	 * 校验用户头像信息
	 * @param gameUserInfo 
	 */
	checkUserAvatarInfo(gameUserInfo){
		if(gameUserInfo){
			if(gameUserInfo?.platform == "miniGame"){
				// 小游戏用户
			}else{
				// app用户，用户头像清空，使用默认头像
				gameUserInfo.avatar_b = "";
				gameUserInfo.avatar_s = "";
				gameUserInfo.avatar_m = "";
			}
		}else{
			gameUserInfo = {
				appid: 0,
				avatar_b: "",
				avatar_m: "",
				avatar_s: "",
				cid: 0,
				city: "",
				crystal: 0,
				diamond: 0,
				drawCount: 0,
				exp: 0,
				gold: 0,
				headBox: "",
				ladderScore: 0,
				level: "",
				loseCount: 0,
				m_identity: 0,
				money: 0,
				nickName: "",
				sex: 0,
				userId: 0,
				winCount: 0
			}
		}
		return gameUserInfo;
	}

	/** 新增一位玩家 */
	insertPlayer(body, isMySelf: boolean = false): Player {
		if (!body) {
			return
		}
		let param = {
			"mid": 0,
			"seatid": 0,
			"userInfo": "",
			"money": 0,
			"hp": 0,
			"exp": 0,
			//输赢平记录
			"loseCount": 0,
			"winCount": 0,
			"drawCount": 0,
			"ladderScore": 0,
			"friendTotal": -1,
			"friendWin": -1,
			"vipLevel": -1
		}
		let newBody = this.mergeArrayDefault(param, body)
		if (!newBody) {
			return null
		}
		newBody["userInfo"] = Encrypt.JsonDecode(newBody["userInfo"])
		let commnInfo = {
			platform: "",
			userId: 0,
			cid: 0,
			nickName: "",
			sex: 1,
			city: "",
			gold: 0,
			money: 0, //根据货币类型取得的资产数据,游戏重启马上重连时levelId不正确故此时资产类型不准
			diamond: 0,
			crystal: 0,
			m_identity: 0,
			avatar_s: "",
			avatar_m: "",
			avatar_b: "",
			headBox: "",
			level: 0,
			exp: 0,
			//输赢平记录
			loseCount: 0,
			winCount: 0,
			drawCount: 0,
			ladderScore: 0,
			appid: 0,
			friendTotal: -1,
			friendWin: -1,
			vipLevel: -1
		}
		let newUserInfo = this.mergeArrayDefault(commnInfo, newBody["userInfo"])
		newUserInfo = this.checkUserAvatarInfo(newUserInfo)
		let playerList = this.getPlayerByMID(newBody["mid"])
		let player = null
		if (playerList) {
			player = playerList["Player"]
		} else {
			player = new Player()
			this._playerList.push(player)
		}
		player.mid = newBody["mid"]
		player.serverSeatID = newBody["seatid"]
		player.seatID = (isMySelf == true ? 0 : this.getPlayerLocalSeatIDByServerID(player.serverSeatID))
		player.money = newBody["money"]
		player.hp = newBody["hp"]
		player.exp = newUserInfo["exp"]
		player.loseCount = newUserInfo["loseCount"]
		player.winCount = newUserInfo["winCount"]
		player.drawCount = newUserInfo["drawCount"]
		player.ladderScore = newUserInfo["ladderScore"]
		player.sex = newUserInfo["sex"]
		player.nickname = Utils.string_subNameString(newUserInfo["nickName"], 6, 10);
		player.publicInfo = newUserInfo
		player.head = newUserInfo["avatar_s"];
		player.friendTotal = newUserInfo["friendTotal"];
		player.friendWin = newUserInfo["friendWin"];
		player.vipLevel = newUserInfo["vipLevel"];


		// player.dump()
		//设置玩家准备状态
		if (Utils.isNull(this._playerOnReadyList[player.mid])) {
			this.updatePlayerOnReady(player.mid, null)
		}
		if (isMySelf) {//设置我自己
			this._mySelfPlayer = player
		}

		return player
	}

	/** 删除玩家 */
	deletePlayerByMid(mid: number) {
		if (!mid) {
			return
		}
		let playerList = this.getPlayerByMID(mid)
		if (playerList) {
			this._playerList.splice(playerList["Index"], 1)
			if (this._mySelfPlayer && this._mySelfPlayer.mid == mid) {
				this._mySelfPlayer = null;
			}
			this.updatePlayerOnReady(mid, 0);
		}
	}
	
    /**
     * 删除其它玩家的信息
     */
    public removeOtherPlayers(): void {
        this._playerList = this._playerList.filter(item => item.mid == GCache.User.getUserMid());
    }


	/** 重置玩家 */
	resertPlayer() {
		super.resertPlayer();
		this._playerOnReadyList = {};
	}
	/**
	 * 重置玩家的准备状态
	 * @param mid 玩家Mid
	 * @param readyNum 0未准备 1已准备
	 * @returns 
	 */
	resetPlayerOnReady() {
		for (let mid in this._playerOnReadyList) {
			if (Object.prototype.hasOwnProperty.call(this._playerOnReadyList, mid)) {
				mid = Utils.number_valueOf(mid);
				this._playerOnReadyList[mid] = false;
			}
		}
	}

	/**
	 * 更新玩家的准备状态
	 * @param mid 玩家Mid
	 * @param readyNum 0未准备 1已准备
	 * @returns 
	 */
	updatePlayerOnReady(mid: number, readyNum: number = null) {
		if (Utils.isNull(mid)) {
			return
		}
		if (Utils.isNull(readyNum)) {
			this._playerOnReadyList[mid] = false
		} else {
			this._playerOnReadyList[mid] = (readyNum == 1)
		}
	}
	/**
	 * 根据Mid获取玩家准备状态
	 * @param mid 
	 * @returns 
	 */
	getPlayerReadyStateByMid(mid: number): boolean {
		if (Utils.isNull(mid) || Utils.isNull(this._playerOnReadyList[mid])) {
			return false
		}

		return this._playerOnReadyList[mid]
	}
	/** 根据Mid获取玩家类 */
	getPlayerByMID(mid: number){
		if (mid == null) {
			return null
		}
		for (let index = 0; index < this._playerList.length; index++) {
			let player = this._playerList[index]
			if (player.mid == mid) {
				return { "Player": player, "Index": index }
			}
		}
		return null
	}
	/** 根据服务端下发的serverSeatID获取玩家本地座位号 */
	getPlayerLocalSeatIDByServerID(serverSeatID) {
		if (!this._mySelfPlayer || this._mySelfPlayer.serverSeatID == -1) { // 如果我没有坐下，那就使用玩家在server端的id
			return serverSeatID
		}

		let myServerSeatID = this._mySelfPlayer.serverSeatID
		let myLocalSeat = this._mySelfPlayer.seatID;
		let maxPersonCount = DGZConstant.DgzPlayerMaxNum;

		serverSeatID = Utils.number_valueOf(serverSeatID, -1);

		let localSeat = (serverSeatID - myServerSeatID + maxPersonCount) % maxPersonCount + myLocalSeat;

		return localSeat;

	}
	/** 根据用户Mid获取本地座位号 */
	getPlayerLocalSeatIDByMid(mid: number) {
		if (Utils.isNull(mid)) {
			return null
		}
		let playerObj = this.getPlayerByMID(mid)
		if (playerObj) {
			return playerObj["Player"].seatID
		}
		return null
	}
	/** 根据座位号获取玩家类 */
	getPlayerByLocalSeatID(seatid: number) {
		if (seatid == null) {
			return null
		}
		for (let index = 0; index < this._playerList.length; index++) {
			let player = this._playerList[index]
			if (player.seatID == seatid) {
				return { "Player": player, "Index": index }
			}
		}
		return null
	}
	/** 根据座位号获取玩家类 */
	getPlayerByServerSeatID(seatid: number) {
		if (seatid == null) {
			return null
		}
		for (let index = 0; index < this._playerList.length; index++) {
			let player = this._playerList[index]
			if (player.serverSeatID == seatid) {
				return player
			}
		}
		return null
	}
	/** 根据座位号获取下一位玩家 */
	getNextPlayerBySeatID(seatid: number): Player | null {
		if (seatid == null) {
			return null
		}
		let myPlayerObj = this.getPlayerByLocalSeatID(seatid)
		if (!myPlayerObj) {
			return null
		}
		let nextIndex = -1
		let sortPlayers = this.getPlayerSortSeat()
		if (sortPlayers && sortPlayers.length > 0) {
			for (let index = 0; index < sortPlayers.length; index++) {
				if (myPlayerObj["Player"] == sortPlayers[index]) {
					if (index == sortPlayers.length - 1) {
						nextIndex = 0;
					} else {
						nextIndex = index + 1;
					}
					break;
				}
			}
		}
		if (nextIndex != -1) {
			return sortPlayers[nextIndex]
		}
		return null
	}

	/** 获取玩家排序后的数组 从小到大获取玩家类 */
	getPlayerSortSeat(): Player[] {
		if (this._playerList.length < 1) {
			return []
		}
		let playerSortlist = []
		let map = new Map()
		for (let index = 0; index < this._playerList.length; index++) {
			let player = this._playerList[index]
			if (player) {
				map.set(player.seatID, player)
			}
		}

		if (map.size > 0) {
			let arrayLike = Array.from(map)
			//得到的array中索引0为map中的key,索引1为map中的value
			arrayLike.sort(function (a, b) {
				return a[0] - b[0]
			})
			for (let index = 0; index < arrayLike.length; index++) {
				playerSortlist.push(arrayLike[index][1])
			}
			return playerSortlist
		}
		return playerSortlist
	}
	/** 输出所有玩家信息 */
	dumpPlayers() {
		console.log("***************输出所有玩家信息***************")
		for (let index = 0; index < this._playerList.length; index++) {
			let player = this._playerList[index];
			player.dump()
		}
	}
	/** 输出所有玩家准备信息 */
	dumpPlayersReadyState() {
		console.log("***************输出所有玩家准备信息***************")
		Logger.dump(this._playerOnReadyList)
	}

	addOriginalCards(cardsMap) {
		this.originalCardsMap = this.originalCardsMap.concat(cardsMap)
	}

	delOriginalCards(cardsMap) {
		let originalCardsMap = this.originalCardsMap;
		for (let i = 0; i < cardsMap.length; i++) {
			let outCard = cardsMap[i];
			let sign = true;
			let hasMap = false;
			for (let m = 0; m < originalCardsMap.length; m++) {
				let handCard = originalCardsMap[m];
				hasMap = true;
				if (outCard[0] == handCard[0] && outCard[1] == handCard[1]) {
					originalCardsMap.splice(m, 1);
					sign = false;
					break;
				}
			}
			if (sign == true || hasMap == false) {
				console.error("Error:outCards 收到玩家出牌广播时，我的手牌数据有误，要请求重连")
			}
		}
		this.originalCardsMap = originalCardsMap
	}

    updateRoomSettleInfo(data: any[]) {
        this.roomSettleInfo = data;
    }

    getRoomSettleInfo(): any[] {
        return this.roomSettleInfo;
    }

    getRoomSettleInfoBySeatId(userId: number): any {
        return this.roomSettleInfo?.playerInfo?.filter(item => item.userId === userId)[0];
    }

     /**更新用户天梯信息 */
     updatePlayersLadderInfo(ladderInfos:any[]){
		ladderInfos.forEach((info)=>{
			for (let i = 0; i < this._playerList.length; i++) {
				const element = this._playerList[i];
				if (info.userId === element.mid){
					if (info.ladderScore !== undefined && info.ladderScore !== null){
						element.ladderScore = info.ladderScore;
					}
					element["ladderScoreChange"] = info.ladderScoreChange;
					break
				}
			}

			for (let i = 0; i < this.roomSettleInfo?.playerInfo?.length; i++) {
				const element = this.roomSettleInfo.playerInfo[i];
				if (info.userId == element.userId){
					if (info.ladderScore !== undefined && info.ladderScore !== null){
						element.gameUserInfo.ladderScore = info.ladderScore;
					}
					element.gameUserInfo["ladderScoreChange"] = info.ladderScoreChange;
					break
				}
			}
		})

        this.roomSettleInfo?.playerInfo.forEach((player)=>{            
            if (player.gameUserInfo["ladderScoreChange"] === undefined || player.gameUserInfo["ladderScoreChange"] === null){
                let ladderScoreChange
                let winMoney = player?.turnMoney
                if (!winMoney){
                    ladderScoreChange = 0
                }else{
                    if (winMoney == 0){
                        ladderScoreChange = 0
                    }else if (winMoney > 0){
                        ladderScoreChange = GCache.LadderData.getLadderWinScore(GCache.SelectGame.getCurGameId());
                    }else{
                        ladderScoreChange = 0 - GCache.LadderData.getLadderLoseScore(GCache.SelectGame.getCurGameId())
                    }
                }
                player.gameUserInfo["ladderScoreChange"] = ladderScoreChange
                player.gameUserInfo.ladderScore = Math.max( (player.gameUserInfo.ladderScore || 0) + ladderScoreChange, 0)
            }
        })
	}

}

