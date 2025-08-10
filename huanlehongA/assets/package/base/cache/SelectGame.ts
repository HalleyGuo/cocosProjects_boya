/**
 * Name = HGame
 * URL = db://assets/cache/HGame.ts
 * Time = Wed May 25 2022 10:12:25 GMT+0800 (中国标准时间)
 * Author = xueya
 * GameLevel Config
 */

import { ClientInfo } from "../../../config/ClientInfo";
import { GameTxt } from "../../../config/GameTxt";
import { Logger } from "../../../utils/Logger";
import { Utils } from "../../../utils/Utils";
import { SubGameConfig } from "../../subGames/SubGameConfig";
import { AppEvent } from "../config/AppEvent";
import { GConstants, StoreKey } from "../config/GameConstant";
import { inf_GameIntoParams, inf_GameSceneType, inf_MatchData, inf_PrivateRoomData, inf_RoolLevelGiftPack, inf_RoonPropConfig } from "../framework/InterfaceDefines";
import { LocalStorage } from "../framework/LocalStorage";
import { Encrypt } from "../framework/crypto/Encrypto";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { GCache } from "./GCache";
import { User } from "./User";

export interface ILastLoginInfo {
    gameId?: number | null
    level?: number | null
    playMode?: number | null
    base_chip_type?: number | null
	tab_id?: number
}

export class SelectGame extends BaseCache {
	/** 用户类 */
	private __User: User = null;

	/** 游戏位配置 */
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
    /**升降场礼包 */
    _roomLevelGiftData: inf_RoolLevelGiftPack = null;
    // 房间互动道具配置
    _roomPropConfig:inf_RoonPropConfig = null;

	/** 进入房间的数据缓存 */
	_intoGameData: inf_GameIntoParams = null;

	/**当前选择的游戏ID */
	private _curGameId = ClientInfo.CurrentGameID;

	//实例化
	constructor(superClass) {
		super("SelectGame");
		this.__User = superClass;
	};
	/** set 进入房间的数据缓存 */
	set intoGameData(param: inf_GameIntoParams) {
		this._intoGameData = param || null;
		if(param.GameID){
			this.updateCurGameId(param.GameID);
		}
	}
	/** get 进入房间的数据缓存 */
	get intoGameData(): inf_GameIntoParams | null {
		return this._intoGameData;
	}

	/** 设置房间的level */
    updateIntoGameLevel(level) {
        if(this._intoGameData){
            this._intoGameData.Level = level;
            this._intoGameData.Scene = this.isInMatchRoom() ? inf_GameSceneType.Match : (this.isInPrivateRoom() ? inf_GameSceneType.Private : inf_GameSceneType.Select)
        }
	}

    /**是否在普通场 */
    isNormalRoom():boolean{
        if(this.isInMatchRoom() || this.isInPrivateRoom()){
            return false;
        }
        return true;
    }
	/**
     * 获取当前最合适的玩法和场次名称
     * @param gameId  游戏id
     * @param tagId  玩法标签ID
     * @returns 
     */
    getBestLevelPlayModeName(gameId, tagId = null){
        let info = this.getBestLevelByTabId(gameId,tagId) || {};
        let data = this.getGameLevelTabInfo(gameId,info["tab_id"])
        if(data && data["tab_name"]){
			let str = data["tab_name"] || "";
			if(info["levelname"]){
				str += " · " + info["levelname"];
			}
			return str;
        }
    }

	/**
     * 获取当前游戏指定玩法的最佳场次信息
     * @param gameId 游戏id
     * @param tab_id  玩法标签ID
     * @returns 
     */
    getBestLevelByTabId(gameId, tab_id = null){
        let allRoomList = this.getGameLevelRoomListAll(gameId)
        let data = null
        if(allRoomList){
            if(tab_id == null){
                let data = this.getLastIntoRoomData();
                this.print("checkQuickGame", "data", data)
                if (data && data.gameId && data.gameId == gameId) {
                    tab_id = data.tab_id; //// 玩法
                }
                tab_id = tab_id || 0; // 默认玩法为0标准玩法
            }

            allRoomList.sort((a,b)=>{
                if(a && b && a["min_money"] != null && b["min_money"] != null){
                    return b["min_money"] - a["min_money"]
                }
            })
			for(let i = 0; i < allRoomList.length; i++){
				let element = allRoomList[i];
				let money = this.__User.getUserMoneyByID(Utils.number_valueOf(element["base_chip_type"]));
                if(Number(element["tab_id"]) == Number(tab_id)){
                    if(money >= element["min_money"]){
                        data = element;
                        break;
                    }                  
                }
			}
        }
        if(data){
			return data;
		}else if(allRoomList?.length > 0){
			return allRoomList[allRoomList.length - 1]
		}
        return {}; // 默认最低场次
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
		Logger.dump(this._serverGameConfig)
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
            "force_quit_tax",      //强制退出税率
            "force_quit_switch",      //强制退出开关：1：允许；0：不允许
        ]
        //单个游戏的tab
        let gameLevelTab = []
        for (let index = 0; index < body.length; index++) {
            let _level = body[index];
            _level = this.mergeArray(levels, _level)
            let isSupport = false;

            if (_level) {
				let nedIgnore = SubGameConfig.ignoreGameLevels(gameID,_level["tab_id"]);
				if(!nedIgnore){
					let roomDataArray = {}
					if (_level["data"]) {
						for (let leaveID in _level["data"]) {
							if (Object.prototype.hasOwnProperty.call(_level["data"], leaveID)) {
								let _roomData = _level["data"][leaveID];
								_roomData = this.mergeArray(roomData, _roomData)
								if (_roomData) {
									if(_roomData.base_chip_type == GConstants.PropertyType.SILVER_COIN){
										isSupport = true;
										_roomData["tab_name"] = _level["tab_name"]
										_roomData["tab_id"] = Utils.number_valueOf(_level["tab_id"])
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
										if(_roomData["extra_info"]){
											_roomData["force_quit_tax"] = Utils.number_valueOf(_roomData["extra_info"]["force_quit_tax"])
											_roomData["force_quit_switch"] = Utils.number_valueOf(_roomData["extra_info"]["force_quit_switch"],1)
										}    
										roomDataArray[leaveID] = _roomData
									}
								}
							}
						}
					}
					if(isSupport){
						_level["data"] = roomDataArray
						gameLevelTab.push(_level)
					}
				}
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
		gameID = Utils.number_valueOf(gameID)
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
            return ClientInfo.deviceInfo.GameVersions[ClientInfo.CurrentGameID]
        }
        let game = this.getGameConfigByGameID(gameID)
        if (game && Utils.number_valueOf(game["version"]) > 0) {
            return game["version"]
        }else{
            if(ClientInfo.deviceInfo.GameVersions[gameID]){
                return ClientInfo.deviceInfo.GameVersions[gameID];
            }
        }

        return ClientInfo.deviceInfo.GameVersions[ClientInfo.CurrentGameID]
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
	 * @param gameID 游戏id
	 * @param leaveID 场次id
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
	 * @param tabId 玩法分类标签id，不传则获取该游戏的所有场次
	 * @param level 场次id，玩法分类id为null时，获取到所有的场次列表，根据筛选包含level的玩法分类下的场次列表
	 * @returns 
	 */
	getGameLevelTabInfo(gameID: number, tabId: number = null, level = null) {
		if (Utils.isNull(gameID)) {
			return null
		}
		let levelTabList = this.getServerGameLevelTabListByGameID(gameID)
		let len = levelTabList?.length
		if (len > 0) {
			if (Utils.isNull(tabId)) {
				if(!Utils.isNull(level)){
					// 校验包含当前场次id的场次列表
					for (let index = 0; index < len; index++) {
						let info = levelTabList[index]?.data;
						if(info.hasOwnProperty(level)){
							return info
						}
					}
				}else{
					return levelTabList
				}
			}
			for (let index = 0; index < len; index++) {
				let leaveRoom = levelTabList[index];
				if (leaveRoom["tab_id"] == tabId) {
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
	 * @param tabId 玩法分类标签id，场次标签id
	 * @param level 场次id
	 * @returns 
	 */
	getGameLevelRoomSortList(gameID: number, tabId: number, level = null) {
		if (Utils.isNull(gameID) || Utils.isNull(tabId)) {
			return null
		}
		let leaveTabData = this.getGameLevelTabInfo(gameID, tabId, level)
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
	 * @param tabId 玩法分类标签id，不传则获取当前游戏所有房间的最小银币值
	 * @returns 
	 */
	getGameLevelRoomMinMoney(gameID: number, tabId: number = null) {
		if (Utils.isNull(gameID)) {
			return null
		}
		tabId = Utils.number_valueOf(tabId, null)
		let roomList
		if (tabId) {
			roomList = this.getGameLevelRoomSortList(gameID, tabId)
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

    /**升降场礼包配置 */
    updateRoomLevelGift(info: inf_RoolLevelGiftPack, reqData){
        if(info && info.packArr && info.packArr.length > 0){
            // 返回礼包配置
            this._roomLevelGiftData = info;
        }else{
            this._roomLevelGiftData = null;
        }
    }

    getRoomLevelGiftData(){
        return this._roomLevelGiftData;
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


    /**
     * 房间互动道具配置
     * @param config 
     */
    updatePopConfig(config:inf_RoonPropConfig){
		this._roomPropConfig = config;
	}

    /**更新道具数量 */
    updateUsePops(data){
        if(data && data.propType != null && data.propUseNum != null){
            if(data.mid == GCache.User.getUserMid()){
                if(this._roomPropConfig){
                    this._roomPropConfig.free?.forEach((element,index)=>{
                        if(element.type == data.propType){
                            let left = this._roomPropConfig.free[index].free_num - data.propUseNum
                            this._roomPropConfig.free[index].free_num = left >= 0 ? left : 0;                        
                            this._roomPropConfig.free[index].allow_num = left > 0 ? this._roomPropConfig.free[index].allow_num : this._roomPropConfig.free[index].allow_num + left
                        }
                    })
                    this._roomPropConfig.notfree?.forEach((element,index)=>{
                        if(element.type == data.propType){
                            let left = this._roomPropConfig.notfree[index].free_num - data.propUseNum
                            this._roomPropConfig.notfree[index].free_num = left >= 0 ? left : 0;                        
                            this._roomPropConfig.notfree[index].allow_num = left > 0 ? this._roomPropConfig.notfree[index].allow_num : this._roomPropConfig.notfree[index].allow_num + left
                        }
                    })
                }
            }
        }
	}
    /**获取房间互动道具配置 */
    getPopConfig(){
		return this._roomPropConfig;
	}

	/** 设置上次进入房间的数据(必须是已经进入成功了)) */
    setLastIntoRoomData(data) {
        let uid = this.__User.getUserMid();
        if (uid == null) {
            return;
        }
        let realData = Encrypt.JsonEncode2(data);
        let key = Utils.string_format(StoreKey.USER_INTO_GAME_RECORD, uid);
        LocalStorage.set(key, realData);
    }

    /** 获取上次进入房间的数据(必须是已经进入成功了)) */
    getLastIntoRoomData(){
        let uid = this.__User.getUserMid();
        if (uid == null) {
            return null;
        }
        let key = Utils.string_format(StoreKey.USER_INTO_GAME_RECORD, uid);
        let data = LocalStorage.get(key, null);
        let lastLoginInfo = Encrypt.JsonDecode(data);
        return lastLoginInfo;
    }

    /**获取当前的房间信息 */
    getCurRoomInfo() {
        if(this.intoGameData && Utils.number_valueOf(this.intoGameData.Level,0) > 0){
            let roomInfo = this.getGameRoomInfoByRoomLevelID(GCache.SelectGame.getCurGameId(), this.intoGameData.Level);
            if(roomInfo){
                return roomInfo;
            }
        }
    }

	/**获取游戏最近的玩法标签id */
    getLastGameTabId(gameId: number){
        let tabId = 0;
        let data = this.getLastIntoRoomData();
        if (data && data.gameId && Number(data.gameId) == gameId) {
            tabId = data.tab_id; // 玩法标签id
        }else{
            tabId = this.getDefaultTabId(gameId)
        }
        return Utils.number_valueOf(tabId); // 默认0标准玩法
    }

	/**获取游戏默认的玩法标签id */
    getDefaultTabId(gameId: number) {
        let list = this.getServerGameLevelTabListByGameID(gameId)
        if(!Utils.table_isEmpty(list) && list[0] && list[0]["tab_id"] != null){
            return list[0]["tab_id"]; // 玩法
        }
        return 0
    }

	/**获取游戏默认的玩法 */
    getDefaultPlayMode(gameId: number) {
        let playMode = 0;
        let list = this.getServerGameLevelTabListByGameID(gameId)
        if(!Utils.table_isEmpty(list) && list[0] && list[0]["tab_id"] != null){
            for (let leaveID in list[0]["data"]) {
                if (Object.prototype.hasOwnProperty.call(list[0]["data"], leaveID)) {
                    let _roomData = list[0]["data"][leaveID];
                    if (_roomData) {
                        playMode = _roomData.play_mode;
                        break;
                    }
                }
            }
        }
        return playMode
    }
	
    /**
     * 校验玩法标签，返回合法的tabid
     * @param gameId 
     * @param tabId 
     * @returns 
     */
    checkGameTabId(gameId: number, tabId: number){
        let list = this.getServerGameLevelTabListByGameID(gameId);
        for(let i = 0; i < list?.length; i ++){
            if(list[i]["tab_id"] == tabId){
                return tabId;
            }
        }
        return this.getLastGameTabId(gameId)
    }

    /**
	 * 查询当前玩法下能继续游戏的最适合的场次信息
	 * @param gameId 
	 * @param tabId 玩法分类标签id
	 * @param level 场次id
	 * @returns 
	 */
    getBestLevelByLevel(gameId,tabId,level){
        if(tabId == null){
            let data = this.getLastIntoRoomData();
            this.print("getBestLevelByLevel", "data", data)
            if (data && data.gameId && data.gameId == gameId) {
                tabId = data.tab_id; //// 玩法
            }
            tabId = tabId || 0; // 默认一个玩法分类第
        }
        if(gameId && level){
            let allRoomList = this._getAllValidLevels(gameId,tabId,level)
            let bestInfo = null;
            if(!Utils.table_isEmpty(allRoomList)){
                let length = allRoomList.length
                for (let i = 0; i < length; i++) {
                    bestInfo = allRoomList[i];
                    if(Number(bestInfo["level"]) == Number(level)){
                        break;
                    }
                }
                bestInfo = bestInfo || allRoomList[length]
            }else{
                bestInfo = this.getGameLevelRoomMinMoney(gameId,tabId)
            }            
            return bestInfo
        }
    }

    /**
	 * 根据当前资产，查询游戏指定玩法下所有符合的场次信息
	 * @param gameId 
	 * @param tabId 场次分类标签id
	 * @returns 
	 */
    _getAllValidLevels(gameId,tabId,level){
        let allRoomList = this.getGameLevelRoomSortList(gameId,tabId,level)
        let data = []
        if(allRoomList){
            allRoomList.forEach((element)=>{
                let money = this.__User.getUserMoneyByID(Utils.number_valueOf(element["base_chip_type"]));
                if( money >= Number(element["min_money"]) && (Number(element["max_money"]) == -1 || money <= Number(element["max_money"]))){
                    data.push(element);
                }
            })
            // 场次从底到高排序
            data.sort((a,b)=>{
                if(a && b && a["level"] && b["level"]){
                    return a["level"] - b["level"]
                }
            }) 
        }
        return data;
    }
    
    /**更新最近的游戏场次信息 */
    updateLastIntoRoomData(info: ILastLoginInfo) {
        let data = this.getLastIntoRoomData();
        if(data && data.gameId){
            data.base_chip_type = info.base_chip_type || data.base_chip_type;
            data.level = info?.level || data.level;
            data.playMode = info.playMode || data.playMode;
            data.tab_id = info.tab_id || data.tab_id;
            data.gameId = info.gameId || data.gameId;
        }else{
            data = info || {}
        }
        this.setLastIntoRoomData(data);
        if(info && info.level){
            // 更新场次信息
            this.intoGameData.Level = info.level
        }
    }

	/**获取游戏最近的玩法 */
    getLastPlayMode(gameId: number){
        let playMode = 0;
        let data = this.getLastIntoRoomData();
        this.print("getLastPlayMode", "data", data)
        if (data && data.gameId && Number(data.gameId) == gameId) {
            playMode = data.playMode; //// 玩法
        }
        return playMode || 0; // 默认玩法为0标准玩法
    }

	/** 检查进入房间 */
    checkIntoRoom(gameId, roomData = null, scene: inf_GameSceneType = null) {
        this.print("checkIntoRoom", roomData)
        let level = roomData.level;
        let min = roomData.min_money;
        let playMode = roomData.play_mode;
        let max = roomData.max_money;
        let moneyId = Utils.number_valueOf(roomData.base_chip_type)
        let userGold = this.__User.getUserMoneyByID(moneyId);
        if(userGold < min){
            // 资产不足，请求入场礼包
            let param = {
                diff: min - userGold,
                level: level,
                type: 0
            }
            EventManager.dispatch(AppEvent.NET_RESQ_ROOM_LEVEL_GIFT,param)
        }else if(max != -1 && userGold > max){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_too_money })
        }else{
            //入房
            let lastIntoRoomData: ILastLoginInfo = {
                gameId: gameId,
                playMode: playMode,
                level: level,
                base_chip_type: roomData.base_chip_type || 0, // 货币类型0：银币；1：金条
				tab_id: roomData.tab_id,
            };
            this.setLastIntoRoomData(lastIntoRoomData)
            this.willEnterGame(gameId, level, scene);
        }
    }

	/** 检查进入私人房 */
    checkIntoPrivateRoom(gameId, roomData: inf_PrivateRoomData = null, scene: inf_GameSceneType) {
        if (Utils.isNull(gameId)) {
            return
        }
        gameId = Utils.number_valueOf(gameId, 0)
        if (gameId <= 0) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_gameid })
            return
        }
        //设置缓存数据
        let body: inf_GameIntoParams = {
            GameID: gameId,
            Level: roomData.roomLevel,
            TableID: 0,
            isReconn: false,
            Scene: scene,
        };
        this.intoGameData = body;

        //加载游戏场景
        EventManager.dispatch(AppEvent.GAME_GOTO_SHOW)
    }
    
    /** 检查进入比赛房 */
    checkIntoMatchRoom(gameId, roomData: inf_MatchData = null, scene: inf_GameSceneType) {
        if (Utils.isNull(gameId)) {
            return
        }
        gameId = Utils.number_valueOf(gameId, 0)
        if (gameId <= 0) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_gameid })
            return
        }
        //设置缓存数据
        let body: inf_GameIntoParams = {
            GameID: gameId,
            Level: GConstants.GameRoomLevelConf.MATCH_DINGJU_ROOMID,
            TableID: 0,
            MatchID: roomData.id,
            isReconn: false,
            Scene: scene,
        };
        this.intoGameData = body;

        //加载游戏场景
        EventManager.dispatch(AppEvent.GAME_GOTO_SHOW)
    }

	//即将请求进入房间
    willEnterGame(gameID: number = null, roomLevel: number = null, scene: inf_GameSceneType = null) {
        if (Utils.isNull(gameID)) {
            return
        }
        gameID = Utils.number_valueOf(gameID, 0)
        if (gameID <= 0) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_gameid })
            return
        }
        roomLevel = Utils.number_valueOf(roomLevel, 0)

        //是否延迟
        let isDelay = false
        if (roomLevel == 0) { //快速开始
            let roomList = this.getGameLevelRoomListAll(gameID)
            if (!roomList || roomList.length <= 0) {
                this.print(`Error：请求进入房间=>快速开始，获取到的房间列表为空 此时重新请求 ${gameID} 房间数据信息`)
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
                EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, gameID)
                return
            }
            isDelay = true
        } else {   //正常点击进入房间
            let roomList = this.getGameRoomInfoByRoomLevelID(gameID, roomLevel)
            if (!roomList || roomList.length <= 0) {
                this.print(`Error：请求进入房间=>正常点击，获取到的房间列表为空 此时重新请求 ${gameID} 房间数据信息`)
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
                EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, gameID)
                return
            }
        }

        //设置缓存数据
        let body: inf_GameIntoParams = {
            GameID: gameID, // 游戏id
            Level: roomLevel, // 场次id
            TableID: 0, // 桌子id
            isReconn: false, // 是否重连进入
            Scene: scene, // 从哪个场景进入游戏的
        };
        this.intoGameData = body;
		////暂未有私人房，，先注释掉
        let inviteKey = this.__User.PrivateData.getPrivateRoomInviteInfoKey()
        if (!Utils.string_isEmpty(inviteKey)) {
            // 进入房间了通知清空登录记录的上一次私人房信息
            let midList  = GCache.PrivateData.getPrivateRoomInviteUserIdList();
            if(midList && midList.length > 1){
                EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
                GCache.PrivateData.clearPrivateRoomInviteInfo();
            }else{
                EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "clear")
                GCache.PrivateData.clearPrivateRoomInviteInfo();
            }
        }

        //加载游戏场景
        EventManager.dispatch(AppEvent.GAME_GOTO_SHOW)
    }

	/**
     * 检查快速开始
     * @param gameId = 游戏Id
     * @param tabId = 标签Id
     */
    checkQuickGame(gameId: number, tabId: number = null, scene: inf_GameSceneType) {
        this.print("checkQuickGame", gameId, tabId)
        if (Utils.isNull(gameId)) {
            return
        }
        if (gameId == ClientInfo.CurrentGameID && this.getGameConfigByGameID(gameId) == null) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_game_not_have })
            EventManager.dispatch(AppEvent.NET_REQ_HALL_GAME_CONFIG);
            return
        }
        let result = this.getBestLevelByTabId(gameId,tabId)
        Logger.dump(result)
        if (Utils.table_isEmpty(result)) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
            return
        }
        if (result) {
            this.checkIntoRoom(gameId,result,scene)
        } else {
            console.warn("进入房间失败,未找到房间", result);
            //进入房间失败,未找到房间
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
        }
    }

	/** 初始化游戏配置 */
    initHallGameConfigByLocal() {
        this.getServerGameConfig();
    }

    /** 判断是否是在定局/定时 比赛房间中 */
	isInMatchRoom(): boolean {
        if(this._intoGameData){
            return this._intoGameData.Level == GConstants.GameRoomLevelConf.MATCH_DINGJU_ROOMID
        }
        return false;
	}

    /** 判断是否是在私人房间中 */
	isInPrivateRoom(): boolean {
        if(this._intoGameData){
            return this._intoGameData.Level == GConstants.GameRoomLevelConf.PRIVATE_ROOMID_JIFEN ||
                this._intoGameData.Level == GConstants.GameRoomLevelConf.PRIVATE_ROOMID || 
                this._intoGameData.Level == GConstants.GameRoomLevelConf.PRIVATE_ROOMID_CRYSTAL
        }
	}

    /**
     * 更新当前的游戏ID
     * @param gameId 
     */
    updateCurGameId(gameId){
        this._curGameId = gameId
    }

    /**
     * 获取当前选择的游戏ID
     * @returns 
     */
    getCurGameId(){
        return this._curGameId || ClientInfo.CurrentGameID;
    }

    /**获取当前选择的游戏名称 */
	getCurGameName(gameId = null){
        gameId = Utils.number_valueOf(gameId || ClientInfo.CurrentGameID)
		return GConstants.GameNameEnum[gameId];
	}
}