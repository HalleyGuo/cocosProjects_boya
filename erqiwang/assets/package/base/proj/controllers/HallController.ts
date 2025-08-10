/**
 * Name = HallController
 * URL = db://assets/proj/HallController.ts
 * Time = Fri Apr 29 2022 14:08:39 GMT+0800 (中国标准时间)
 * Author = xueya
 * 大厅控制器
 */

import { view } from "cc";
import { ClientInfo } from "../../../../config/ClientInfo";
import { GameSwitchConf } from "../../../../config/GameConfig";
import { GameTxt } from "../../../../config/GameTxt";
import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants, StoreKey } from "../../config/GameConstant";
import { UIConfigData, UIID } from "../../config/UIConfig";
import { Encrypt } from "../../framework/crypto/Encrypto";
import { inf_GameIntoParams, inf_GameSceneType } from "../../framework/InterfaceDefines";
import { LayerManager } from "../../framework/layer/LayerManager";
import { EventManager } from "../../framework/manager/EventManager";
import { Network } from "../../framework/network/NetState";
import { BaseController } from "../../framework/vc/BaseController";
import { GlobalCmdBinding, GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { GPBWriteAndRead } from "../gnet/GPBWriteAndRead";
import { GSocket } from "../gnet/GSocket";
import { PopupController } from "./PopupController";


export class HallController extends BaseController {
	//进房超时检测句柄
	_handlerTimeOutIntoGame = null
	public hasGetConfig: boolean = false; // 当前是否已获取了配置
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
        /**礼包配置更新 */
		this.addModelListener(AppEvent.UPDATE_MODULE_GIFT, this.onUpdateModuleGift)
		/**切换环境 */
		this.addModelListener(AppEvent.SYS_CHANGE_EVN, this.onChangeEvn)
		// 通过链接打开了游戏
        this.addModelListener(AppEvent.APP_NOTIFY_LINK_DATA, this.onCheckLinkData)

		//响应是否需要更新配置
		this.addModelListener(AppEvent.NET_RESP_GOODS_BASE, this.respGoodsBase)
	}

	// 切换环境
    onChangeEvn(){
        this.hasGetConfig = false;
    }

	/**通过链接打开了游戏 */
    onCheckLinkData() {
        this.print("hallcontroller.onCheckLinkData----------通过链接打开了游戏")
        if (GSocket.instance.isConnected()) {
            // 当前网络连接正常，立即处理数据
            let query = GCache.WxShareData.getShareParamCache()
            console.log("hallcontroller.onCheckLinkData---当前网络连接正常，立即处理数据", query);
            if (!Utils.table_isEmpty(query)) {
                GCache.WxShareData.updateWXShareQuery(query);
            }
        }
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
			GCache.User.updateIsRoom(false, true);
			
			if (!LayerManager.has(UIID.HallPrefab) && !LayerManager.isLoading(UIID.HallPrefab)) {
				//关闭网络加载
				EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
				//通知:sys周期变化
				EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING);
				GPBWriteAndRead.Write.initCommonCmd(GlobalCmdBinding, true);
				GPBWriteAndRead.Read.initCommonCmd(GlobalCmdBinding, true);

				EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, GConstants.PkgLoaderTaskList.Hall, () => {
					if (GCache.User.isLoginSuccesed() == false) {
						return;
					}
					LayerManager.clearOther(UIConfigData[UIID.HallPrefab].layer);
					LayerManager.clear(UIConfigData[UIID.HallPrefab].layer);

					Logger.log("打开大厅场景===>")
					EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.Hall_Will_Open);
					EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.HallPrefab, null, {
						onAdded: function () {
							Logger.log("打开大厅场景===>")
							//通知:主场景更换
							EventManager.dispatch(AppEvent.VIEW_UI_MAIN_UPDATE, UIID.HallPrefab);
							//通知:sys周期变化
							EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.Hall_Opened);
							//GCache.setDesk(null);
							EventManager.dispatch(AppEvent.HALL_TODO_SHOW, isByGame);
						},
						onRemoved: function () {
							//通知:sys周期变化
							EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.Hall_Closed);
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
		// EventManager.dispatch(AppEvent.NET_REQ_NEW_PLAYER_CONFIG);
		//判断是否弹出签到
		// if (GCache.Activity.checkTodayIsOpenSign() == false && GCache.Activity.checkHaveSignin() == true) {
		// 	if (GCache.Activity.checkHaveSignin()) {
		// 		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.SigninPrefab);
		// 	}
		// }
		GCache.SelectGame.updateCurGameId(ClientInfo.CurrentGameID);
		//请求基础配置
        console.log("hallController----请求基础配置", isByGame)
        if (isByGame) {//从游戏中返回
            GCache.PrivateData.initPrivateRoomInviteInfo();
			let intoGameData = GCache.SelectGame.intoGameData;
            console.log("hallController----intoGameData=",intoGameData)
            if (Utils.isNotNull(intoGameData) && Utils.isNotNull(intoGameData.Scene)) {
				GCache.SelectGame.updateCurGameId(intoGameData.GameID);
                switch (intoGameData.Scene) {
                    case inf_GameSceneType.Hall:
                        break;
                    case inf_GameSceneType.Select:
                        let data = GCache.SelectGame.getServerGameLevelTabListByGameID(intoGameData.GameID)
                        let tabId = 0;
                        if (!Utils.table_isEmpty(data)) {
                            for (let i = 0; i < data.length; i++) {
                                let itemData = data[i];
                                if (Utils.isNotNull(itemData) && Utils.isNotNull(itemData["data"])) {
                                    let levelData = itemData["data"][String(intoGameData.Level)]
                                    if (Utils.isNotNull(levelData)) {
                                        tabId = itemData["tab_id"];
                                        break;
                                    }
                                }
                            }
                        }
                        let param = {
                            game_id: intoGameData.GameID,
                            tab_id: tabId, // 玩法id
                            callBack: {eventId: AppEvent.LOAD_CALL_BACK, tag: "hall"}
                        }
                        console.log("hallController----toDoHallShow", param);
                        PopupController.getInstance().onOpenView("", UIID.DgzPrefab, param, {});
                        break;
                    case inf_GameSceneType.Private:
                        EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivatePrefab);
                        let _param = {
                            callBack: {eventId: AppEvent.LOAD_CALL_BACK, tag: "hall"}
                        }
                        PopupController.getInstance().onOpenView("", UIID.PrivatePrefab, _param, {});
                        break;
					case inf_GameSceneType.Match:
						EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.MatchHallPrefab);
						PopupController.getInstance().onOpenView("", UIID.MatchHallPrefab, null, {});
						break;
                }
            }
            // 更新排行榜数据
            EventManager.dispatch(AppEvent.NET_CMD_REQ_RANK_DATA, {game_id : ClientInfo.CurrentGameID});//更新排行榜数据
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_BACON);//更新排行榜数据
        } else {
            // 从邀请进来的
            let query = GCache.WxShareData.getShareParamCache()
            console.log("分享---跳转判断", query);
            if (!Utils.table_isEmpty(query)) {
                console.log("分享---检测分享跳转逻辑");
                GCache.WxShareData.updateWXShareQuery(query);
            } else if (GCache.User.getUserJoinRoomCode() != "" && GCache.User.getUserJoinRoomCode() != "0") {
                console.log("重连", GCache.User.getUserJoinRoomCode());
                EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, GCache.User.getUserJoinRoomCode(), "getRoomInfo");
            }
        }
        this._reqActivityConfig(isByGame)
	}

	// 请求活动配置数据
    _reqActivityConfig(isByGame = false) {
        let reqArrs: { id: string, param: any }[] = [
            { id: AppEvent.NET_REQ_SIGNIN_CONFIG, param: null }, //请求签到数据
            { id: AppEvent.NET_CMD_REQ_WATCH, param: null }, //请求邮箱数据
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.limitPack } }, //请求限时折扣礼包数据
            // { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.MarketProp } }, //请求商城道具
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.FisrtPay } }, //请求首充礼包商品数据
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.GiftPack } }, //请求礼包商品，新首充商品数据
            // { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.NoviceGiftPack } }, //请求商城新手礼包
            // { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.ReturnGiftPack } }, //请求商城回归礼包
            { id: AppEvent.NET_CMD_REQ_RANK_DATA, param: { game_id: ClientInfo.deviceInfo.CurrentGameID } }, //更新排行榜数据
            { id: AppEvent.REQ_ACTIVITY_CONFIG, param: { cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_TASK_CONFIG } }, //请求活动中心配置
            // { id: AppEvent.REQ_ACTIVITY_CONFIG, param: { cmd: GlobalCmdHeadPHP.PHP_HALL_SQUARE } }, //请求广场列表配置
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.NoviceGiftPack } }, //请求商城新手礼包
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.LucklySilver } }, //请求幸运银币宝箱数据
            // { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.CashCow } }, //请求摇钱树礼包数据
			{ id: AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG, param: null }, //请求新手/回归用户合集数据
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.WeekCard } }, //请求周卡数据
			// { id: AppEvent.NET_REQ_GOODS_INFO, param: { scene: GConstants.GoodsListID.CardGod } }, //请求牌神令数据
        ]
        console.log("进入大厅获取配置---", this.hasGetConfig);
        if (this.hasGetConfig) {
            // 进入游戏只获取一次，重连不再重新请求配置
            let temp: { id: string, param: any }[] = [
                { id: AppEvent.NET_CMD_REQ_RANK_DATA, param: { game_id: ClientInfo.deviceInfo.CurrentGameID } }, //更新排行榜数据
                { id: AppEvent.REQ_ACTIVITY_CONFIG, param: { cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_TASK_CONFIG } }, //请求活动中心配置
                // { id: AppEvent.REQ_ACTIVITY_CONFIG, param: { cmd: GlobalCmdHeadPHP.PHP_HALL_SQUARE } }, //请求广场列表配置
                { id: AppEvent.RECOMMEND_POP_GET, param: GConstants.PopupPos.POS_LOGIN }, //请求推荐弹窗
            ]
            reqArrs = temp
        } else {
            // this.reqGoodsBase(null);
        }
        let temp;
        let handler = this.addScheduler(0.05, () => {
            if (reqArrs.length > 0) {
                temp = reqArrs.splice(0, 1)
                EventManager.dispatch(temp[0].id, temp[0].param);
            } else {
                this.stopScheduler(handler);
                this.hasGetConfig = true;
                if(!isByGame){
                    if(GCache.BankrupData.isMineBankrupt() && GCache.BankrupData.isBankruptRewardRemain()){
                        // 自动领取破产补助
                        EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT);
                    }
                }
            }
        })
    }

	/** 登录初始化 */
	reqLoginCoreInit(event) {
		let data = {
			w: view.getVisibleSize().width,
			h: view.getVisibleSize().height,
			deviceno: ClientInfo.SignDeviceId,
			networkstate: Network.getInstance().name,
			osversion: `${ClientInfo.PhoneModel},${ClientInfo.SysVer}`,
			macid: ClientInfo.MachineId,
			guid: ClientInfo.Guid,
			config_format: "json",
			api_ver: 2,
		}
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_CORE_INIT,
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

		if (respData["shopFlag"] != null) {
            // 商城入口开关 0-关闭 1-开启
            GameSwitchConf.ShopFlag = Number(respData["shopFlag"]) == 1;
			EventManager.dispatch(AppEvent.EVENT_SHOP_SWITCH);
        }

		//图片配置相关信息
        if (respData["goodsbase_url"]) {
            let conf = respData["goodsbase_url"];
            conf["srvtime"] = respData["srvtime"];
            GCache.PropsConf.setPropsBaseUrlConf(conf);
			this.reqGoodsBase(null);
        }
	}

	//快速开始
	quickStart(event, gameID) {
		this.print("请求了快速开始", gameID)

		if (Utils.isNull(gameID)) {
			return
		}
		if (gameID == ClientInfo.CurrentGameID && GCache.SelectGame.getGameConfigByGameID(gameID) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_game_not_have })
			return
		}
		let allRoomList = GCache.SelectGame.getGameLevelRoomListAll(gameID)
		this.dump(allRoomList)
		if (allRoomList == null || allRoomList.length == 0) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
			return
		}

		//获取最低银币的房间
		let minRoomData = GCache.SelectGame.getGameLevelRoomMinMoney(gameID)
		if (!minRoomData) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_leave_not_data })
			return
		}
		let minMoney = Utils.number_valueOf(minRoomData["min_money"])
		let moneyID = Utils.number_valueOf(minRoomData["base_chip_type"])
		let userGameMoney = GCache.User.getUserMoneyByID(moneyID)
		let userTotalMoney = GCache.User.getUserMoneyByID(moneyID, true)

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

		let data = minRoomData
		GCache.SelectGame.setLastIntoRoomData(data);
		this.reqWillEnterGame(null, gameID)

	}

	//请求更新用户信息
	reqSetUserInfo(event, param) {
		if (!param) {
			return
		}
		param = Utils.table_verify(param)
		let body = {}
        if (param["nick"] != null) {
            body['nick'] = param["nick"];
        }
        if (param["sex"] != null) {
            body['sex'] = param["sex"];
        }
        if (param["city"] != null) {
            body['city'] = param["city"];
        }
        if (param["avatar"] != null) {
            body['avatar'] = param["avatar"];
        }
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_UPDATE_USERINFO,
			body: body,
		}
		console.log('请求更新用户信息 sendMsg',sendMsg);
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

	}

	//更新用户信息返回
	respSetUserInfo(event, isSuccess, respData, reqData) {
		console.log('更新用户信息返回', isSuccess, respData, reqData);
		if (isSuccess) {
			reqData = Utils.table_verify(reqData)
			if (reqData) {
				let body = {
					nick: reqData["nick"] != null ? reqData["nick"] : GCache.User.getUserName(),
					sex: reqData["sex"] != null ? reqData["sex"] : GCache.User.getUserSex(),
					city: reqData["city"] != null ? reqData["city"] : GCache.User.getUserCity(""),
				}
				if (reqData.avatar) {
                    if (respData.icon) {
                        body['avatar_s'] = respData.icon
                        body['avatar_m'] = respData.icon
                        body['avatar_b'] = respData.icon_big
                    }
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
			cmd: GlobalCmdHeadPHP.PHP_LEVEL_MODEL_CONFIG,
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
			cmd: GlobalCmdHeadPHP.PHP_PROPS_INFO,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//自己的道具信息返回
	respPropsInfo(event, isSuccess, respData, reqData) {
		this.dump(respData, "道具信息返回" + isSuccess)
		// this.dump(respData)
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
			cmd: GlobalCmdHeadPHP.PHP_HALLVIEW_CONFIG,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//大厅游戏配置返回
	respHallGameConfig(event, isSuccess, respData, reqData) {
		this.dump(respData, "大厅游戏配置返回" + isSuccess)
		if (isSuccess) {
			GCache.SelectGame.updateServerGameConfig(respData.info)
			EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_CONFIG)
		}
	}
	//请求快速开始配置
	reqHallQuickStartConfig(event) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_GET_FAST_START_CONFIG,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//快速开始配置返回
	respHallQuickStartConfig(event, isSuccess, respData, reqData) {
		this.dump(respData, "快速开始配置返回" + isSuccess)

		if (isSuccess) {
			// GCache.SelectGame.updateServerGameConfig(respData.info)
			// EventManager.dispatch(AppEvent.HALL_UPDATE_GAME_CONFIG)
		}
	}


	//请求大厅在线人数
	reqOnlinePerson(event, param) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_HALL_GAME_PLAYER_NUM,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

	}
	//大厅在线人数回调
	respOnlinePerson(event, isSuccess, respData, reqData) {
		this.print("大厅在线人数返回 ===>" + isSuccess)
		this.dump(respData)
		if (isSuccess) {
			GCache.SelectGame.updateServerGamePersonOnline(respData)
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
		let ver = GCache.SelectGame.getGameVersionByGameID(gameID)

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
			cmd: GlobalCmdHeadPHP.PHP_GAME_LEVEL_LIST,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//子游戏场次中的房间列表返回
	respGameLeaveRoom(event, isSuccess, respData, reqData) {
		console.log(respData, "子游戏场次中的房间列表返回" + isSuccess)

		if (isSuccess) {
			let isReset = true
			if (reqData && reqData["islevel_500"] != 1) {
				isReset = false
			}
			GCache.SelectGame.updateServerGameLevelTabList(respData["gameid"], respData["levels"], isReset)
			this.print("当前保存的游戏房间列表缓存")
			this.dump(GCache.SelectGame.getServerGameLevelTabListByGameID(respData["gameid"]))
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
			cmd: GlobalCmdHeadPHP.PHP_GAME_LEVEL_COUNT,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//子游戏场次中人数返回
	respGameLeavePersonCount(event, isSuccess, respData, reqData) {
		this.dump(respData, "子游戏场次中人数返回" + isSuccess)

		if (isSuccess) {
			GCache.SelectGame.updateServerGameLevelPeson(respData["game_id"], respData["level_cnt"])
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
			let roomList = GCache.SelectGame.getGameLevelRoomListAll(gameID)
			if (!roomList || roomList.length <= 0) {
				this.print(`Error：请求进入房间=>快速开始，获取到的房间列表为空 此时重新请求 ${gameID} 房间数据信息`)
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_levelList })
				EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, gameID)
				return
			}
			isDelay = true
		} else {   //正常点击进入房间
			let roomList = GCache.SelectGame.getGameRoomInfoByRoomLevelID(gameID, roomLevel)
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
		GCache.SelectGame.intoGameData = body;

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

    onUpdateModuleGift(event, param){
        if(GCache.User.IsRoom){
            return;
        }
		if(param?.module == "RoolLevelGift"){
			// 升降场礼
            if(param.reqData.type == 0){
                if(param.isSuccess){
					EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GameLevelDownGift, param.reqData);
                }else{
					if (GCache.Activity.checkHaveHolidaysGiftPackage() == false) {
						EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_money_not_enough })
						return
					}
					EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.LimitGiftPrefab);
                }
            }
        }
	}

	/**
     * 请求是否需要更新物品配置
     * @param event 
     */
    reqGoodsBase(event) {
        this.print("基础配置请求")
        let baseConfTime = GCache.PropsConf.getPropsConfTime(StoreKey.PROPS_BASE_CONF);
        let unionConfTime = GCache.PropsConf.getPropsConfTime(StoreKey.PROPS_UNION_CONF);
        let obj = {
            1: baseConfTime,
            2: unionConfTime,
        }
        let type = Encrypt.JsonEncode(obj)
        let param = {
            type: type
        }
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GOODS_BASE,
            body: param,
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

	/**
     * 返回是否更新配置 
     * @param event 
     * @param isSuccess 
     * @param respData 
     * @param reqData 
     */
    respGoodsBase(event, isSuccess, respData, reqData) {
        console.log("基础配置返回", isSuccess, respData, reqData)
        if (isSuccess) {
            if (!Utils.table_isEmpty(respData)) {
                this.print("数据不为空,需要下载");
                let propsUrlConf = GCache.PropsConf.getPropsBaseUrlConf();
                let iconPre = propsUrlConf["icon_pre"]
                if (Utils.string_isEmpty(iconPre)) {
                    return;
                }
                let time = propsUrlConf["srvtime"];
                let filepre = propsUrlConf["file_pre"];
                let filename = propsUrlConf['file_name'];
                let coreGoodsBaseUrl = filepre + filename[4] + "?v=" + time;
                let unionGoodsBaseUrl = filepre + filename[5] + "?v=" + time;
                console.log("goodsurl:", coreGoodsBaseUrl, unionGoodsBaseUrl);
                //飞小鸡没有地区性道具
                GCache.PropsConf.downloadAndSavePropsConf(coreGoodsBaseUrl, StoreKey.PROPS_BASE_CONF);
                GCache.PropsConf.downloadAndSavePropsConf(unionGoodsBaseUrl, StoreKey.PROPS_UNION_CONF);
            } else {
                this.print("数据为空")
            }
        } else {
            this.print("hehe请求失败")
        }
    }
}