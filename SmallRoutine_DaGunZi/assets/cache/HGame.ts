/**
 * Name = HGame
 * URL = db://assets/cache/HGame.ts
 * Time = Wed May 25 2022 10:12:25 GMT+0800 (中国标准时间)
 * Author = xueya
 * GameLevel Config
 */

import { inf_GameIntoParams } from "../framework/InterfaceDefines";
import { Utils } from "../framework/Utils";
import { BaseCache } from "../framework/vc/BaseCache";
import { User } from "./User";


export class HGame extends BaseCache {
	/** 用户类 */
	private __User: User = null;

	/** 服务端游戏配置 */
	_serverGameConfig = [];
	/** 服务端游戏实时在线人数 */
	_serverGamePersonOnline = {};
	/** 服务端单个游戏的场次标签栏信息 */
	_serverGameLevelTabList = {};
	/** 服务端单个游戏的场次人数信息 */
	_serverGameLevelPersonList = {};

	/** 降场数据 */
	_degradeRoomInfo = null;
	/** 升场数据 */
	_upLevelRoomInfo = null;

	/** 进入房间的数据缓存 */
	_intoGameData: inf_GameIntoParams = null;

	//实例化
	constructor(superClass) {
		super("HGame");
		this.__User = superClass;
	};
	/** set 进入房间的数据缓存 */
	set intoGameData(param: inf_GameIntoParams) {
		this._intoGameData = param || null;
	}
	/** get 进入房间的数据缓存 */
	get intoGameData(): inf_GameIntoParams | null {
		return this._intoGameData;
	}

	/** 更新游戏配置 */
	updateServerGameConfig(body) {
		if (!body) {
			this._serverGameConfig = [];
			return
		}
		//单个游戏的配置
		let oneGameConf = [
			"desc",       //游戏下载描述
			"name",       //游戏名称
			"id",         //唯一ID
			"game_pkg",   //包名
			"display",    //显示位置(0为大厅 1为更多游戏  2为固定游戏位 3为推荐游戏)
			"has_free",
			"hash",
			"icon",       //游戏图标
			"icon_more",
			"iconcomming", //游戏图标(黑白)
			"isCartoon",   //是否显示icon动画；1：显示；0：不显示
			"isMatch",     //是否有比赛
			"isPrivate",   //是否有私人房
			"isnew",       //是否新游戏（0为否 1为是）
			"play_model_labels",  //游戏玩法
			"pushdate",
			"size",
			"url",
			"version",
		]
		//游戏玩法
		let play_model_labels = [
			"pushdate",
			"size",
			"url",
			"version",
			"gpm"         //场次
		]
		//场次
		let gpm = [
			"sort",
			"gpid",  //也是leaveID
			"icon",
			"label",
		]
		this._serverGameConfig = [];

		for (let index = 0; index < body.length; index++) {
			let game = body[index];
			if (game) {
				let newGameConf = this.mergeArray(oneGameConf, game)
				if (newGameConf) {
					if (newGameConf["play_model_labels"]) {
						newGameConf["play_model_labels"] = this.mergeArray(play_model_labels, newGameConf["play_model_labels"])
						if (newGameConf["play_model_labels"]["gpm"]) {
							let gpmArray = []
							for (let index = 0; index < newGameConf["play_model_labels"]["gpm"].length; index++) {
								let _gpmValue = newGameConf["play_model_labels"]["gpm"][index];
								if (_gpmValue) {
									let gpmValue = this.mergeArray(gpm, _gpmValue)
									if (gpmValue) {
										gpmArray.push(gpmValue)
									}
								}
							}
							newGameConf["play_model_labels"]["gpm"] = gpmArray
						}
					}
					this._serverGameConfig.push(newGameConf)
				}
			}
		}
		Utils.dump(this._serverGameConfig)
		return this._serverGameConfig
	}
	//更新游戏实时在线人数
	updateServerGamePersonOnline(body) {
		if (Utils.isNull(body)) {
			return
		}
		this._serverGamePersonOnline = body
	}
	/**
	 * 更新服务端配置的游戏场次标签信息
	 * @param gameID 游戏ID
	 * @param body 
	 * @param isReset 是否重置缓存
	 * @returns 
	 */
	updateServerGameLevelTabList(gameID: number, body, isReset: boolean = false) {
		if (Utils.isNull(gameID) || Utils.isNull(body)) {
			return
		}
		if (!this._serverGameLevelTabList[gameID]) {
			this._serverGameLevelTabList[gameID] = []
		}
		//级别
		let levels = [
			"data",   //房间数据 参照 roomData
			"img_off",
			"img_on",
			"tab_desc",
			"tab_id",  //标签id（唯一）
			"tab_name",
			"tab_sort",
		]
		//级别内的房间
		let roomData = [
			"anti_cheating",
			"base_chip",           //底注
			"base_chip_type",      //底注类型 0银币，1金条
			"canExit",             //是否一局可退
			"defense_cfg",         //防作弊时间段配置
			"desc",                //比赛场描述
			"descend_seconds",    //配桌等待的时间
			"descend_switch",     //配桌降场开关', 0关， 1开
			"exchangedrop",       //兑换任务描述
			"extra_info",
			"icon",               //场次图片
			"is_silver",
			"is_team",
			"is_zuan",            //是否为钻石房
			"level",              //房间级别
			"levelname",          //房间名称
			"lowest_version",
			"match",               //是否为比赛场 1:是 0:否
			"max_money",           //银币上限
			"min_money",           //银币下限
			"play_mode",           //玩法 0标准玩法，>=1 其他玩法
			"require_chips_continue",  //退场下限(比银币下限低)
			"high_limit_exit",     //退场上限(比银币上限高)
			"sort",                //位置排序
			"times",
			"broken_stat_in",      //是否需要检查破产 0要  1 不要
		]
		//单个游戏的tab
		let gameLevelTab = []
		for (let index = 0; index < body.length; index++) {
			let _level = body[index];
			_level = this.mergeArray(levels, _level)


			if (_level) {
				let roomDataArray = {}
				if (_level["data"]) {
					for (let leaveID in _level["data"]) {
						if (Object.prototype.hasOwnProperty.call(_level["data"], leaveID)) {
							let _roomData = _level["data"][leaveID];
							_roomData = this.mergeArray(roomData, _roomData)
							if (_roomData) {
								//此处做一些处理
								_roomData["max_money"] = Utils.number_valueOf(_roomData["max_money"])
								_roomData["min_money"] = Utils.number_valueOf(_roomData["min_money"])
								_roomData["require_chips_continue"] = Utils.number_valueOf(_roomData["require_chips_continue"])
								if (_roomData["require_chips_continue"] < 0) {
									_roomData["require_chips_continue"] = _roomData["min_money"]
								}
								_roomData["high_limit_exit"] = Utils.number_valueOf(_roomData["high_limit_exit"])
								if (_roomData["high_limit_exit"] < 0) {
									_roomData["high_limit_exit"] = _roomData["max_money"]
								}

								_roomData["level"] = Utils.number_valueOf(_roomData["level"], null)
								_roomData["sort"] = Utils.number_valueOf(_roomData["sort"])

								_roomData["broken_stat_in"] = Utils.number_valueOf(_roomData["broken_stat_in"])

								roomDataArray[leaveID] = _roomData
							}
						}
					}
				}
				_level["data"] = roomDataArray
				gameLevelTab.push(_level)
			}
		}
		if (isReset) {
			this._serverGameLevelTabList[gameID] = gameLevelTab
		} else {
			if (gameLevelTab.length > 0) {
				if (this._serverGameLevelTabList[gameID].length == 0) {
					this._serverGameLevelTabList[gameID] = gameLevelTab
				} else {
					for (let index = 0; index < gameLevelTab.length; index++) {
						let onLevelTab = gameLevelTab[index];
						if (onLevelTab["tab_id"] != null) {
							let isFind = false
							for (let i = 0; i < this._serverGameLevelTabList[gameID].length; i++) {
								let oldOneLevelTab = this._serverGameLevelTabList[gameID][i];
								if (onLevelTab["tab_id"] == oldOneLevelTab["tab_id"]) {
									this._serverGameLevelTabList[gameID][i] = gameLevelTab[index]
									isFind = true
								}
							}
							if (isFind == false) {
								this._serverGameLevelTabList[gameID].push(gameLevelTab[index])
							}
						}
					}
				}
			}
		}
		return this._serverGameLevelTabList[gameID]
	}
	/**
	 * 更新场次中的人数
	 * @param gameID 
	 */
	updateServerGameLevelPeson(gameID: number, body) {
		if (Utils.isNull(gameID)) {
			return
		}
		this._serverGameLevelPersonList[gameID] = body
		return this._serverGameLevelPersonList[gameID]
	}
	/**获取游戏配置 */
	getServerGameConfig() {
		return this._serverGameConfig
	}
	/**获取游戏在线人数配置 */
	getServerGamePersonOnline() {
		return this._serverGamePersonOnline
	}
	/**
	 * 根据游戏ID获取游戏的场次级别房间信息
	 * @param gameID 
	 * @returns 
	 */
	getServerGameLevelTabListByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		if (this._serverGameLevelTabList[gameID]) {
			return this._serverGameLevelTabList[gameID]
		}
		return null
	}
	/**
	 * 根据游戏ID获取游戏场次内所有房间的人数集合
	 * @param gameID 
	 */
	getServerGameLevelPersonListByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		if (this._serverGameLevelPersonList[gameID]) {
			return this._serverGameLevelPersonList[gameID]
		}
		return null
	}
	/**
	 * 获取游戏的单个房间人数
	 * @param gameID 游戏id
	 * @param leaveID 场次ID
	 */
	getServerGameLevelRoomPersonNum(gameID: number, leaveID: number) {
		if (Utils.isNull(gameID) || Utils.isNull(leaveID)) {
			return null
		}
		if (Utils.number_valueOf(leaveID, null) == null) {
			return null
		}
		let leavePersonArray = this.getServerGameLevelPersonListByGameID(gameID)
		if (leavePersonArray && leavePersonArray[leaveID]) {
			return leavePersonArray[leaveID]
		}
		return null
	}
	/**
	 * 根据游戏ID获取游戏配置
	 * @param gameID 
	 * @returns 
	 */
	getGameConfigByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		for (let index = 0; index < this._serverGameConfig.length; index++) {
			let game = this._serverGameConfig[index];
			if (game && game["id"] == gameID) {
				return game
			}

		}
		return null
	}
	/**
	 * 根据游戏ID获取游戏版本
	 * @param gameID 
	 * @returns 
	 */
	getGameVersionByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		let game = this.getGameConfigByGameID(gameID)
		if (game) {
			return game["version"]
		}
		return null
	}

	/**
	 * 根据游戏ID获取大厅配置里面的游戏玩法列表
	 * @param gameID 
	 * @returns 
	 */
	getGameConfigLevelListByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		let game = this.getGameConfigByGameID(gameID)
		if (game && game["play_model_labels"]) {
			if (game["play_model_labels"]["gpm"]) {
				return game["play_model_labels"]["gpm"]
			}
		}
		return null
	}
	/**
	 * 根据游戏ID获取游戏玩法列表
	 * @param gameID 
	 * @returns 
	 */
	getGameLevelListByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		let levelTab = this.getServerGameLevelTabListByGameID(gameID)
		if (levelTab && levelTab["data"]) {
			return levelTab["data"]
		}
		return null
	}

	/**
	 * 根据游戏ID、游戏玩法 获取具体玩法
	 * @param gameID 
	 * @param leaveID 
	 * @returns 
	 */
	getGameLevelRule(gameID: number, leaveID: number) {
		if (Utils.isNull(gameID) || Utils.isNull(leaveID)) {
			return null
		}
		let playModelList = this.getGameConfigLevelListByGameID(gameID)

		if (playModelList && playModelList.length > 0) {
			for (let index = 0; index < playModelList.length; index++) {
				let gpm = playModelList[index];
				if (gpm["gpid"] == leaveID) {
					return gpm
				}
			}
		}
		return null
	}
	/**
	 * 根据游戏ID、场次id 获取场次内的所有信息
	 * @param gameID 
	 * @param levelTabID 不传则获取该游戏的所有场次
	 * @returns 
	 */
	getGameLevelTabInfo(gameID: number, levelTabID: number = null) {
		if (Utils.isNull(gameID)) {
			return null
		}
		let levelTabList = this.getServerGameLevelTabListByGameID(gameID)
		if (Utils.isNull(levelTabID)) {
			return levelTabList
		}
		if (levelTabList) {
			for (let index = 0; index < levelTabList.length; index++) {
				let leaveRoom = levelTabList[index];
				if (leaveRoom["tab_id"] == levelTabID) {
					return leaveRoom
				}

			}
		}
		return null
	}

	/**
	 * 根据游戏ID 获取游戏内所有房间
	 * @param gameID 
	 */
	getGameLevelRoomListAll(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		let levelTabList = this.getServerGameLevelTabListByGameID(gameID)
		if (levelTabList) {
			let roomListArray = []
			for (let index = 0; index < levelTabList.length; index++) {
				let oneLevelTab = levelTabList[index];
				if (oneLevelTab && oneLevelTab["data"]) {
					for (let levelID in oneLevelTab["data"]) {
						if (Object.prototype.hasOwnProperty.call(oneLevelTab["data"], levelID)) {
							let roomData = oneLevelTab["data"][levelID];
							if (roomData != null) {
								roomListArray.push(roomData)
							}
						}
					}
				}
			}
			return roomListArray
		}
		return null
	}
	/**
	 * 根据游戏ID、场次标签id 获取场次内排序后的房间列表
	 * @param gameID 游戏ID
	 * @param levelTabID 场次标签id
	 * @returns 
	 */
	getGameLevelRoomSortList(gameID: number, levelTabID: number) {
		if (Utils.isNull(gameID) || Utils.isNull(levelTabID)) {
			return null
		}
		let leaveTabData = this.getGameLevelTabInfo(gameID, levelTabID)
		if (Utils.isNull(leaveTabData)) {
			return null
		}
		let map = new Map()
		for (let _levelID in leaveTabData["data"]) {
			if (Object.prototype.hasOwnProperty.call(leaveTabData["data"], _levelID)) {
				let roomData = leaveTabData["data"][_levelID]
				if (roomData) {
					roomData["sort"] = Utils.number_valueOf(roomData["sort"])
					map.set(_levelID, roomData)
				}
			}
		}
		if (map.size > 0) {
			let resultArray = []
			let arrayLike = Array.from(map)
			//得到的array中索引0为map中的key,索引1为map中的value
			arrayLike.sort(function (a, b) {
				return a[1]["sort"] - b[1]["sort"]
			})
			for (let index = 0; index < arrayLike.length; index++) {
				resultArray.push(arrayLike[index][1])
			}
			return resultArray
		} else {
			return null;
		}
	}
	/**
	 * 场次是否存在
	 * @param gameID 
	 * @param levelID 
	 */
	isLevelExist(gameID: number, levelID: number) {
		let roomList = this.getGameLevelRoomSortList(gameID, levelID)
		if (roomList) {
			return true;
		}
		return false;
	}
	/**
	 * 根据游戏ID、场次级别获取最小银币房间
	 * @param gameID 
	 * @param levelID 不传则获取当前游戏所有房间的最小银币值
	 * @returns 
	 */
	getGameLevelRoomMinMoney(gameID: number, levelID: number = null) {
		if (Utils.isNull(gameID)) {
			return null
		}
		levelID = Utils.number_valueOf(levelID, null)
		let roomList
		if (levelID) {
			roomList = this.getGameLevelRoomSortList(gameID, levelID)
		} else {
			roomList = this.getGameLevelRoomListAll(gameID)
		}
		if (roomList && roomList.length > 0) {
			let index = 0
			let minMoney = roomList[index]["min_money"]
			for (let i = 0; i < roomList.length; i++) {
				let roomData = roomList[i]
				if (roomData["min_money"] < minMoney) {
					minMoney = roomData["min_money"]
					index = i
				}
			}
			return roomList[index]
		}
		return null
	}

	/**
	 * 根据游戏ID、房间Level 获取房间信息
	 * @param gameID 
	 * @param roomLevel 
	 */
	getGameRoomInfoByRoomLevelID(gameID: number, roomLevel: number) {
		roomLevel = Utils.number_valueOf(roomLevel, null)
		if (Utils.isNull(gameID) || Utils.isNull(roomLevel)) {
			return null
		}
		let levelTabList = this.getServerGameLevelTabListByGameID(gameID)
		if (levelTabList) {
			for (let index = 0; index < levelTabList.length; index++) {
				let oneLevelTab = levelTabList[index];
				if (oneLevelTab && oneLevelTab["data"]) {
					if (oneLevelTab["data"][roomLevel] != null) {
						return oneLevelTab["data"][roomLevel]
					}
				}
			}
		}
		return null
	}
	/**
	 * 根据游戏ID获取在线人数
	 * @param gameID 
	 * @returns 
	 */
	getGamePersonOnlineByGameID(gameID: number) {
		if (Utils.isNull(gameID)) {
			return null
		}
		return this._serverGamePersonOnline[gameID]
	}
	//设置降场数据
	setDegradeInfo(data) {
		this._degradeRoomInfo = data;
	}
	//获取降场数据
	getDegradeInfo() {
		return this._degradeRoomInfo
	}

	//设置升场数据
	setRoomUpLevelInfo(data) {
		this._upLevelRoomInfo = data;
	}
	//获取升场数据
	getRoomUpLevelInfo() {
		return this._upLevelRoomInfo
	}

	/**
	 * 根据名字来取对应的level属性的方法不需要一个属性对应一个接口
	 * @param gameID 
	 * @param levelID 
	 * @param propName =
	 * -- "min_money"          --进入房间的下限  没拿到返回null
	 * -- "max_money"          --进入房间的上限  没拿到返回null
	 * -- "exitMinMoney"       --退出房间的下限  没拿到返回null
	 * -- "exitMaxMoney"       --退出房间的上限  没拿到返回null
	 * -- "readyDegradeSwitch" --配桌降场开关,返回true和false,没拿到返回false
	 * -- "readyDegradeTime"   --配桌降场等待的时间，没拿到返回null
	 * -- "base_chip"           --底注 没拿到返回0
	 * -- "broken_stat_in"     --1:不检查破产，0：检查破产
	 * -- "levelname"          --场次名称
	 */
	getPropByLevelPropName(gameID: number, levelID: number, propName: string) {
		let roominfo = this.getGameRoomInfoByRoomLevelID(gameID, levelID);
		if (!roominfo) {
			return null;
		}
		if (propName == "broken_stat_in") {
			if (levelID == 0) { //快速开始时的破产状态。
				return roominfo["broken_stat_in"] == 0;
			} else {
				return roominfo["broken_stat_in"] == 0;
			}
		}
		if (propName == "min_money") {
			return Utils.number_valueOf(roominfo["min_money"]);
		}
		if (propName == "max_money") {
			return Utils.number_valueOf(roominfo["max_money"]);
		}
		if (propName == "levelname") {
			return roominfo["levelname"] || "";
		}
		if (propName == "base_chip") {
			return Utils.number_valueOf(roominfo["base_chip"]);
		}
		if (propName == "base_chip_type") {
			return Utils.number_valueOf(roominfo["base_chip_type"]);
		}
		return null;
	}

}

