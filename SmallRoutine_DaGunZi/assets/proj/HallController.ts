/**
 * Name = HallController
 * URL = db://assets/proj/HallController.ts
 * Time = Fri Apr 29 2022 14:08:39 GMT+0800 (中国标准时间)
 * Author = xueya
 * 大厅控制器
 */

import { view } from "cc";
import { GCache } from "../cache/GCache";
import { AppEvent } from "../config/AppEvent";
import { ClientInfo } from "../config/GameConfig";
import { AppRunLife, PkgLoaderTaskList } from "../config/GameConstant";
import { GameTxt } from "../config/GameTxt";
import { UIConfigData, UIID } from "../config/UIConfig";
import { inf_GameIntoParams } from "../framework/InterfaceDefines";
import { LayerManager } from "../framework/layer/LayerManager";
import { EventManager } from "../framework/manager/EventManager";
import { Network } from "../framework/network/NetState";
import { Utils } from "../framework/Utils";
import { BaseControll } from "../framework/vc/BaseController";
import { GlobalCMD } from "./gnet/GlobalCMD";


export class HallController extends BaseControll {
	//进房超时检测句柄
	_handlerTimeOutIntoGame = null
	private static _instance = null;
	public static getInstance(): HallController {
		if (!this._instance || this._instance == null) {
			this._instance = new HallController("HallController");
		}
		return this._instance;
	}
	public static init(): HallController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		HallController.getInstance()
		return
	}

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//显示大厅界面
		this.addModelListener(AppEvent.HALL_GOTO_SHOW, this.showHall)
		//显示大厅界面
		this.addModelListener(AppEvent.HALL_TODO_SHOW, this.toDoHallShow)

		//快速开始
		this.addModelListener(AppEvent.HALL_QUICK_START, this.quickStart)
		//进入指定房间
		this.addModelListener(AppEvent.HALL_INTO_GAME, this.reqWillEnterGame)
		//请求登录初始化
		this.addModelListener(AppEvent.NET_REQ_USER_LOGIN_CORE_INIT, this.reqLoginCoreInit)
		//登录初始化返回
		this.addModelListener(AppEvent.NET_FORWARD_USER_LOGIN_CORE_INIT, this.respLoginCoreInit)

		//请求更新用户信息
		this.addModelListener(AppEvent.NET_REQ_SET_USERINFO, this.reqSetUserInfo)
		//更新用户信息返回
		this.addModelListener(AppEvent.NET_FORWARD_SET_USERINFO, this.respSetUserInfo)
		//请求经验等级配置
		this.addModelListener(AppEvent.NET_REQ_LEVEL_MODEL_CONFIG, this.reqLevelModelConfig)
		//经验等级配置返回
		this.addModelListener(AppEvent.NET_FORWARD_LEVEL_MODEL_CONFIG, this.respLevelModelConfig)
		//请求自己的道具信息
		this.addModelListener(AppEvent.NET_REQ_PROPS_INFO, this.reqPropsInfo)
		//自己的道具信息返回
		this.addModelListener(AppEvent.NET_FORWARD_PROPS_INFO, this.respPropsInfo)

		//请求大厅游戏位配置
		this.addModelListener(AppEvent.NET_REQ_HALL_GAME_CONFIG, this.reqHallGameConfig)
		//大厅游戏位配置返回
		this.addModelListener(AppEvent.NET_FORWARD_HALL_GAME_CONFIG, this.respHallGameConfig)
		//请求快速开始配置
		this.addModelListener(AppEvent.NET_REQ_HALL_QUICK_START_CONFIG, this.reqHallQuickStartConfig)
		//快速开始配置返回
		this.addModelListener(AppEvent.NET_FORWARD_HALL_QUICK_START_CONFIG, this.respHallQuickStartConfig)

		//请求大厅在线人数
		this.addModelListener(AppEvent.NET_REQ_ONLINE_PERSON, this.reqOnlinePerson)
		//大厅在线人数回调
		this.addModelListener(AppEvent.NET_FORWARD_ONLINE_PERSON, this.respOnlinePerson)
		//请求子游戏场次中的房间列表
		this.addModelListener(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, this.reqGameLeaveRoom)
		//子游戏场次中的房间列表回调
		this.addModelListener(AppEvent.NET_FORWARD_GAME_LEVEL_ROOM_TAB, this.respGameLeaveRoom)

		//请求子游戏场次中人数
		this.addModelListener(AppEvent.NET_REQ_GAME_LEVEL_PERSON_COUNT, this.reqGameLeavePersonCount)
		//子游戏场次中人数回调
		this.addModelListener(AppEvent.NET_FORWARD_GAME_LEVEL_PERSON_COUNT, this.respGameLeavePersonCount)
	}

	/**
	 * 显示大厅
	 * @param event 
	 * @param isByGame boolean是否从游戏中来
	 * @returns 
	 */
	showHall(event, isByGame: boolean = false) {
		//此处要判断用户是否登录成功
		if (GCache.User.isLoginSuccesed()) {
			if (!LayerManager.has(UIID.HallPrefab) && !LayerManager.isLoading(UIID.HallPrefab)) {
				LayerManager.clearOther(UIConfigData[UIID.HallPrefab].layer);
				LayerManager.clear(UIConfigData[UIID.HallPrefab].layer);
				EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, PkgLoaderTaskList.Hall, () => {
					if (GCache.User.isLoginSuccesed() == false) {
						return;
					}
					//通知:sys周期变化
					EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.Hall_Will_Open);
					EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.HallPrefab, null, {
						onAdded: function () {
							//通知:主场景更换
							EventManager.dispatch(AppEvent.VIEW_UI_MAIN_UPDATE, UIID.HallPrefab);
							//通知:sys周期变化
							EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.Hall_Opened);
							GCache.setDesk(null);
							EventManager.dispatch(AppEvent.HALL_TODO_SHOW, isByGame);
						},
						onRemoved: function () {
							//通知:sys周期变化
							EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.Hall_Closed);
						}
					})
				})
			} else {//存在大厅 判断是否在游戏中
				this.print("存在大厅 判断是否在游戏中");
				this.toDoHallShow(null, false);
			}
		} else {
			//正在登录中
			if (GCache.User.isLogining()) {
				return
			}
			//重新登录
			LayerManager.clear(null);
			EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN);
		}

	}
	/** 大厅显示完成后的操作 */
	toDoHallShow(event, isByGame = false) {
		//请求新手活动
		EventManager.dispatch(AppEvent.NET_REQ_NEW_PLAYER_CONFIG);
		//判断是否弹出签到
		if (GCache.Activity.checkTodayIsOpenSign() == false && GCache.Activity.checkHaveSignin() == true) {
			if (GCache.Activity.checkHaveSignin()) {
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.SigninPrefab);
			}
		}
	}

	/** 登录初始化 */
	reqLoginCoreInit(event) {
		let data = {
			w: view.getVisibleSize().width,
			h: view.getVisibleSize().height,
			deviceno: ClientInfo.SignDeviceId,
			networkstate: Network.instance.name,
			osversion: `${ClientInfo.PhoneModel},${ClientInfo.SysVer}`,
			macid: ClientInfo.MachineId,
			guid: ClientInfo.Guid,
			config_format: "json",
			api_ver: 2,
		}
		let sendMsg = {
			cmd: GlobalCMD.PHP_CORE_INIT,
			body: data,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	/** 登录初始化返回 */
	respLoginCoreInit(event, isSuccess, respData, reqData) {
		this.dump(respData, "登录初始化返回" + isSuccess)
		if (isSuccess == false) {
			EventManager.dispatch(AppEvent.NET_REQ_USER_LOGIN_CORE_INIT);
			return;
		}
		respData = Utils.table_verify(respData);
		//结算破产开关
		if (respData["bankrupt_pay"]) {
			GCache.BankrupData.setBankruptPaySceneSatus(respData["bankrupt_pay"]);
		}
	}

	//快速开始
	quickStart(event, gameID) {
		this.print("请求了快速开始", gameID)

		if (Utils.isNull(gameID)) {
			return
		}
		if (GCache.HGame.getGameConfigByGameID(gameID) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_game_not_have })
			return
		}
		let allRoomList = GCache.HGame.getGameLevelRoomListAll(gameID)
		Utils.dump(allRoomList)
		if (allRoomList == null || allRoomList.length == 0) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
			return
		}

		//获取最低银币的房间
		let minRoomData = GCache.HGame.getGameLevelRoomMinMoney(gameID)
		if (!minRoomData) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_leave_not_data })
			return
		}
		let level = Utils.number_valueOf(minRoomData["level"]);
		let minMoney = Utils.number_valueOf(minRoomData["min_money"])
		let maxMoney = Utils.number_valueOf(minRoomData["max_money"])
		let moneyId = Utils.number_valueOf(minRoomData["base_chip_type"])

		let userGameMoney = GCache.User.getUserMoneyByID(moneyId)
		let userTotalMoney = GCache.User.getUserMoneyByID(moneyId, true)

		this.print(`至少要:${minMoney}  身上只有: ${userGameMoney}`)
		if (userGameMoney < minMoney && userTotalMoney >= minMoney) {
			//需要取出银币才能进入房间
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_money_not_enough })
			return
		} else if (userTotalMoney < minMoney) {
			//需要购买银币才能进入房间，入场礼包
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_money_not_enough })
			return
		}

		this.reqWillEnterGame(null, gameID)

	}

	//请求更新用户信息
	reqSetUserInfo(event, param) {
		if (!param) {
			return
		}
		param = Utils.table_verify(param)
		let body = {
			nick: param["nick"] != null ? param["nick"] : GCache.User.getUserName(),
			sex: param["sex"] != null ? param["sex"] : GCache.User.getUserSex(),
			city: param["city"] != null ? param["city"] : GCache.User.getUserCity(""),
		}
		let sendMsg = {
			cmd: GlobalCMD.PHP_UPDATE_USERINFO,
			body: body,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

	}

	//更新用户信息返回
	respSetUserInfo(event, isSuccess, respData, reqData) {
		if (isSuccess) {
			reqData = Utils.table_verify(reqData)
			if (reqData) {
				let body = {
					nick: reqData["nick"] != null ? reqData["nick"] : GCache.User.getUserName(),
					sex: reqData["sex"] != null ? reqData["sex"] : GCache.User.getUserSex(),
					city: reqData["city"] != null ? reqData["city"] : GCache.User.getUserCity(""),
				}
				for (let key in body) {
					if (Object.prototype.hasOwnProperty.call(body, key)) {
						let value = body[key];
						if (value != null && value != undefined) {
							GCache.User.updateDataUserKey(key, value)
						}

					}
				}
				//用户信息有更新
				EventManager.dispatch(AppEvent.USER_UPDATE_INFO, body)
			}
		}
	}
	//请求经验等级配置
	reqLevelModelConfig(event) {
		let sendMsg = {
			cmd: GlobalCMD.PHP_LEVEL_MODEL_CONFIG,
			body: {
				cli_ver: -1
			},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//经验等级配置返回
	respLevelModelConfig(event, isSuccess, respData, reqData) {
		this.dump(respData, "经验等级配置返回" + isSuccess)
		if (isSuccess) {
			GCache.User.updateLevelExpConfig(respData["level"])
			//经验等级有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_LEVEL)
		}
	}
	//请求自己的道具信息
	reqPropsInfo(event) {
		let sendMsg = {
			cmd: GlobalCMD.PHP_PROPS_INFO,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//自己的道具信息返回
	respPropsInfo(event, isSuccess, respData, reqData) {
		this.dump(respData, "道具信息返回" + isSuccess)
		Utils.dump(respData)
		if (isSuccess) {
			//更新道具信息
			GCache.User.updatePropsInfo(respData);
			//道具信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_PROPS)
		}
	}

	//请求大厅游戏配置
	reqHallGameConfig(event) {
		let param = {
			hall_version: ClientInfo.HallVer,   //hall_version 与 cli_ver不同则重新拉取数据
			cli_ver: -1,
			enable_special_game: 1,                        //此位标识特殊游戏位，1为返回，0为不返回--包括私人房，比赛场
			guid: GCache.User.getUserGuid(),
			lastLoginMid: GCache.User.getLastlocalMid(),  //用户上次登录的Mid, 用于游戏列表白名单控制
		}
		let sendMsg = {
			cmd: GlobalCMD.PHP_HALLVIEW_CONFIG,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//大厅游戏配置返回
	respHallGameConfig(event, isSuccess, respData, reqData) {
		this.dump(respData, "大厅游戏配置返回" + isSuccess)
		if (isSuccess) {
			GCache.HGame.updateServerGameConfig(respData.info)
			EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_CONFIG)
		}
	}
	//请求快速开始配置
	reqHallQuickStartConfig(event) {
		let sendMsg = {
			cmd: GlobalCMD.PHP_GET_FAST_START_CONFIG,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//快速开始配置返回
	respHallQuickStartConfig(event, isSuccess, respData, reqData) {
		this.dump(respData, "快速开始配置返回" + isSuccess)

		if (isSuccess) {
			// GCache.HGame.updateServerGameConfig(respData.info)
			// EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_CONFIG)
		}
	}


	//请求大厅在线人数
	reqOnlinePerson(event, param) {
		let sendMsg = {
			cmd: GlobalCMD.PHP_HALL_GAME_PLAYER_NUM,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

	}
	//大厅在线人数回调
	respOnlinePerson(event, isSuccess, respData, reqData) {
		// this.print("大厅在线人数返回 ===>" + isSuccess)
		// Utils.dump(respData)
		if (isSuccess) {
			GCache.HGame.updateServerGamePersonOnline(respData)
			EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_ONLINE_PERSON)
		}
	}
	//请求子游戏场次中的房间列表
	reqGameLeaveRoom(event, gameID = null, islevel_500: number = 1) {
		if (Utils.isNull(gameID)) {
			return
		}
		if (Utils.isNull(islevel_500)) {
			islevel_500 = 1
		}
		let ver = GCache.HGame.getGameVersionByGameID(gameID)

		if (!ver) {
			ver = 0
		}
		let param = {

			hall_version: ClientInfo.HallVer,
			current_ver: 0,
			game_id: gameID,
			islevel_500: islevel_500,        //是否返回包含快速场数据，不传或0不返回，1返回
			gameVer: ver,

		}
		let sendMsg = {
			cmd: GlobalCMD.PHP_GAME_LEVEL_LIST,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//子游戏场次中的房间列表返回
	respGameLeaveRoom(event, isSuccess, respData, reqData) {
		this.dump(respData, "子游戏场次中的房间列表返回" + isSuccess)

		if (isSuccess) {
			let isReset = true
			if (reqData && reqData["islevel_500"] != 1) {
				isReset = false
			}
			GCache.HGame.updateServerGameLevelTabList(respData["gameid"], respData["levels"], isReset)
			this.print("当前保存的游戏房间列表缓存")
			Utils.dump(GCache.HGame.getServerGameLevelTabListByGameID(respData["gameid"]))
			EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_LEVEL_TAB, respData["gameid"])
		}
	}
	//请求子游戏场次中人数
	reqGameLeavePersonCount(event, gameID = null) {
		if (Utils.isNull(gameID)) {
			return
		}
		let param = {
			game_id: gameID,
		}
		let sendMsg = {
			cmd: GlobalCMD.PHP_GAME_LEVEL_COUNT,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//子游戏场次中人数返回
	respGameLeavePersonCount(event, isSuccess, respData, reqData) {
		this.dump(respData, "子游戏场次中人数返回" + isSuccess)

		if (isSuccess) {
			GCache.HGame.updateServerGameLevelPeson(respData["game_id"], respData["level_cnt"])
			EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_LEVEL_PERSON, respData["game_id"])
		}
	}
	//即将请求进入房间
	reqWillEnterGame(event, gameID: number = null, roomLevel: number = null) {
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
			let roomList = GCache.HGame.getGameLevelRoomListAll(gameID)
			if (!roomList || roomList.length <= 0) {
				this.print(`Error：请求进入房间=>快速开始，获取到的房间列表为空 此时重新请求 ${gameID} 房间数据信息`)
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
				EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, gameID)
				return
			}
			isDelay = true
		} else {   //正常点击进入房间
			let roomList = GCache.HGame.getGameRoomInfoByRoomLevelID(gameID, roomLevel)
			if (!roomList || roomList.length <= 0) {
				this.print(`Error：请求进入房间=>正常点击，获取到的房间列表为空 此时重新请求 ${gameID} 房间数据信息`)
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
				EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, gameID)
				return
			}
		}
		//设置缓存数据
		let body: inf_GameIntoParams = {
			GameID: gameID,
			Level: roomLevel,
			TableID: 0,
			isReconn: false,
		};
		GCache.HGame.intoGameData = body;

		//加载游戏场景
		EventManager.dispatch(AppEvent.GAME_GOTO_SHOW)
		// //显示网络loading
		// EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING)
	}
	//当前类日志输出
	public print = function (...args: any[]) {
	}
	//当前类日志输出
	// public dump = function (arg1, args2 = null) {
	// }
}