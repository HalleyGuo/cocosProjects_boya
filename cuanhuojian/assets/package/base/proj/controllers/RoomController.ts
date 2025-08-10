/**
 * Name = RoomController
 * URL = db://assets/proj/RoomController.ts
 * Time = Fri Jun 17 2022 15:51:55 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏控制器的基类 通用游戏事件（此类存在的前提是:游戏场景已存在）
 * 房间控制器的生命周期: constructor -> onInitModuleEvent -> onInit ->clear
 * 附属场景的生命周期: onViewLoad->onViewStart->onViewDestroy
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { GameTxt } from "../../../../config/GameTxt";
import { Utils } from "../../../../utils/Utils";
import { Game } from "../../../game/gameScript/common/idl/Game";
import { Desk } from "../../cache/Desk";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { inf_GameIntoParams, inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomDissmissInfo, inf_PrivateRoomSettleInfo } from "../../framework/InterfaceDefines";
import { Encrypt } from "../../framework/crypto/Encrypto";
import { CountTime } from "../../framework/extend/CountTime";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { GameRoomHelper } from "../GameRoomHelper";
import { GSocket } from "../gnet/GSocket";
import { GlobalCmdHead, GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { MatchController } from "./MatchController";

export abstract class RoomController extends BaseController {
	protected _className = "";
	/**当前使用的桌子缓存数据 */
	protected _deskCache: Desk = null;
	/**重连时资源延时加载时间 秒 */
	protected _reconnResLoadTime = 3;
	/**重连时加载定时器句柄 */
	protected _handlerReconnResLoad = null;

	/** 游戏场景是否被激活 */
	protected _gameValid: boolean = false;
	/**发送登录请求超时的超时检测句柄 */
	protected _handlerTimeOutLoginGame = null;
	/**发送登录次数最大的次数 */
	protected _sendLoginMaxCount = 2;
	/**当前发送登录请求的次数 */
	protected _sendLoginCurrowNum = 0;

	/**发送登录请求超时的时间 */
	protected _sendLoginTimeout = 15;
	/**请求登录时发送的数据 */
	protected _sendLoginData = null;
	/** 是否重连 */
	protected _isReconn: boolean = false;
    /** 是否重连中 */
	protected _isReconnecting: boolean = false;
	/**进入房间发送的参数 */
	protected _intoGameData: inf_GameIntoParams = null;
	/** 游戏内倒计时的句柄队列 */
	protected _handlerCountTimeMap: Map<string, CountTime> = new Map();

	/** 中途退出房间的数据 */
	protected _halfwayExitRoomData = null;
	/** 是否换桌 */
	protected _isChangeTable: boolean = false;
	/** 是否正在等待退出房间 */
	private _waitLogout = false;
	protected static _instance = null;
	//实例化
	constructor(name: string) {
		super(name);
		this._className = name;
		this._intoGameData = GCache.SelectGame?.intoGameData;
		GameRoomHelper.intoRoomInit();
		this.onInit();
		EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG, param: {}}); 

	};

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		/************************登录相关************************/
		this.addModelListener(AppEvent.ROOM_REQ_RECONNECT, this.reqReconnect)
		//房间界面再次加载(一般用于重连)
		this.addModelListener(AppEvent.ROOM_VIEW_ONLOAD, this.onViewLoad)

		//登录游戏房间(一键或重连)
		this.addModelListener(AppEvent.NET_REQ_ROOM_LOGIN, this.reqEnterGameLogin)
		//开启检测登录超时
		this.addModelListener(AppEvent.NET_CHECK_OUT_TIME_ROOM_JOIN, this.loginRoomOutTime)
		//停止检测登录超时
		this.addModelListener(AppEvent.NET_STOP_CHECK_OUT_TIME_ROOM_JOIN, this.stopcheckLoginCheckTimeOut)

		//游戏房间登录成功
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS, this.receiveLoginRoomSuccess)
		//游戏房间重连成功
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS, this.receiveReConnectSuccess)

		//游戏房间登录失败
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_LOGIN_FAIL, this.receiveLoginRoomFail)
		//下发房间信息
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_ROOM_INFO, this.receiveRoomInfo)
		//server通知准备相关信息
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_READY_INFO, this.receiveReadyInfo)
		//请求:玩家准备请求
		this.addModelListener(AppEvent.NET_REQ_PLAYER_READY, this.reqPlayerReady)
		//广播:玩家准备
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_PLAYER_READY, this.receivePlayerReady)
		//广播:玩家进入
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_PLAYER_INTO, this.receivePlayerInto)
		//广播:玩家退出
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_PLAYER_LOGOUT, this.receivePlayerLogOut)

		//请求:玩家请求退出
		this.addModelListener(AppEvent.NET_REQ_LOGOUT_IN_GAME_TRY, this.reqTryLogOutInGame)
		//响应:Server回应退出请求(游戏中退出)
		this.addModelListener(AppEvent.NET_RESP_LOGOUT_IN_GAME, this.respTryLogOutInGame)
		//请求:玩家确定要退出房间
		this.addModelListener(AppEvent.NET_REQ_LOGOUT_IN_GAME, this.reqLogOutGame)
		//请求:玩家确定要退出房间
		this.addModelListener(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE, this.reqLogOutInGameForce)
		//退出游戏房间成功
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_EXIT_ROOM_SUCCESS, this.receiveExitRoomSuccess)
		//广播:游戏强制结束（游戏中有玩家退出）
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_STOP_PLAYING, this.receiveStopPlaying)

		/************************其它相关************************/
		//广播:表情
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_USER_FACE, this.receiveGameUserFace)
		//广播:聊天
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_USER_CHAT, this.receiveGameUserChat)
		//请求:玩家请求托管或取消托管
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_AI, this.reqGamePlayerAI)
		//广播:玩家托管
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_PLAYER_AI, this.receiveGamePlayerAI)

		//广播:升降场信息
		this.addModelListener(AppEvent.NET_RECEIVE_ROOM_LEVEL_UP, this.receiveRoomLevelUp)

		//请求:换桌
		this.addModelListener(AppEvent.NET_REQ_GAME_CHANGE_DESK, this.reqGameChangeTable)
		//广播:换桌失败
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_CHANGE_DESK_ERROR, this.receiveChangeTableError)
		//房间状态有改变
		this.addModelListener(AppEvent.GAME_ROOM_STATE_CHANGE, this.receiveRoomStateChange)
		//破产结果通知
		this.addModelListener(AppEvent.ACTIVITY_BANKUP_BACK, this.receiveBankUpBack)
		/** 显示破产弹窗 */
        this.addModelListener(AppEvent.VIEW_SHOW_BANKRUPT, this.onShowBankruptGift);

        // 通知换座
        this.addModelListener(AppEvent.NOTIFY_PRIVATE_ROOM_CHANGE_SEAT, this.notifyPrivateRoomChangeSeat)
        // 广播换座结果
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_CHANGE_SEAT_RESULT, this.broadcastPrivateRoomChangeSeatResult)

		//通知私人房解散操作结果
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_RESULT, this.onDismissResult)
		// 广播解散了私人房0X80A3
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_GAME, this.onDismissGame)
		// 广播解散了私人房0X80A2
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_GAME_OLD, this.onDismissGameOld)
		// 广播私人房玩家在线状态
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_ONLINE_STATU, this.onPrivateRoomOnlineStatu)
		/**熟人积分房等待再开一轮过程中，玩家在成为房主前已准备，在他变为房主后准备状态取消 */
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_CANCEL_READY, this.onPrivateRoomCancelReady)
		/** 广播私人房tablekey */
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_TABLE_KEY, this.onPrivateRoomTableKey)
		/**广播私人房房主信息 */
        this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_MASTER_INFO, this.onPrivateMasterInfoUpdate);
		/** 私人房总结算请求界面:请求再来一局/一轮 */
		this.addModelListener(AppEvent.NET_REQ_PLAYER_AGAIN, this.onPrivateSettlePlayerAgain)
		/** 私人房总结算请求界面:请求准备 */
		this.addModelListener(AppEvent.NET_PRIVATE_REQ_PLAYER_READY, this.onPrivateSettlePlayerReady)
		/** 广播私人房再来一轮操作结果 */
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_CONTINUE, this.onPrivateRoomContinue);
        /** 广播私人房结算 */
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_SETTLE, this.broadcastPrivateRoomSettle);
		// 广播使用道具结果
        this.addModelListener(AppEvent.NET_BROAD_USE_PROPS, this.onBroadUseProps);

		/**请求使用互动道具 */
        // this.addModelListener(AppEvent.REQ_USE_CONSUME_PROPS, this.reqUseConsumeProps);
		// php使用道具结果
        this.addModelListener(AppEvent.NET_INTERACTIVE_PROP_USE, this.repUseConsumeProps);
		/** 礼包模块更新 */
        this.addModelListener(AppEvent.UPDATE_MODULE_GIFT, this.onUpdateModuleGift);
		
		//玩家资产有更新
		this.addModelListener(AppEvent.USER_UPDATE_PROPERTY, this.updateUserCoin);

	}
	/** override:下发给个控制器做一些专属操作 */
	protected onInit(): void {

	}

    // /** 游戏开始 */
	// protected onGamePlaying(){
	// 	EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
	// }

	/** 游戏结束 */
	protected onGameOver(){
		if(this._deskCache){
			this._deskCache.canExitGame = false; // 防止结算后被自动退出了
		}
		this.updateCurGameState(GConstants.GameRoomState.STATUS_GAMEOVER);
	}
	
	/**更新游戏状态 */
	protected updateCurGameState(state, param = null){
		this.receiveRoomStateChange(null, state, param)
	}

	/** override:场景加载/界面强制重新刷新 */
	public onViewLoad(event = null): void {
		this._gameValid = true;
		this._intoGameData = GCache.SelectGame?.intoGameData;
		if (this._intoGameData) {
			if (GCache.User.LoginRoomState != true) {
				this._sendLoginCurrowNum = 0;

				if (this._handlerReconnResLoad) {
					this.stopScheduler(this._handlerReconnResLoad);
					this._handlerReconnResLoad = null;
				}
				/** 界面是否已经存在了 */
				let isHaveView = (event != null);
				if (this._intoGameData.isReconn == true) {
					/** 重连 */
					this.__reConnection(isHaveView);
				} else { /** 推荐入场 */
					this.__connection(isHaveView);
				}
			}
		}

        if (GCache.SelectGame.isInMatchRoom()) {
            MatchController.getInstance().onViewLoad();
        }
	}
	/** 重连加载界面 */
	private __reConnection(isHaveView: boolean = false) {
		this.print("重新连接，游戏场景状态:" + `${isHaveView == true ? "存在" : "不存在"}`)
		//--重连--
		this._isReconn = true;
        this._isReconnecting = true;
		this.stopScheduler(this._handlerReconnResLoad);
		this._handlerReconnResLoad = null;

		if (isHaveView == false) {
			//重连时先预加载资源
			EventManager.dispatch(AppEvent.GAME_RECONNECT_RESLOAD);
			//吐司:场景加载中
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.login_goto_room });

			this._handlerReconnResLoad = this.addScheduler(this._reconnResLoadTime, () => {
				this.stopScheduler(this._handlerReconnResLoad);
				this._handlerReconnResLoad = null;
				//清空本次登录请求数据
				this._sendLoginData = null;
				//发送登录请求
				EventManager.dispatch(AppEvent.NET_REQ_ROOM_LOGIN);
			})
		} else {
			this.stopScheduler(this._handlerReconnResLoad);
			this._handlerReconnResLoad = null;
			//清空本次登录请求数据
			this._sendLoginData = null;
			//发送登录请求
			EventManager.dispatch(AppEvent.NET_REQ_ROOM_LOGIN);
		}
	}
	/** 正常连接 */
	private __connection(isHaveView: boolean = false) {
		this.print("推荐入场，游戏场景状态:" + `${isHaveView == true ? "存在" : "不存在"}`)
		//--非重连--
		this._isReconn = false;
        this._isReconnecting = false;
		this.stopScheduler(this._handlerReconnResLoad);
		this._handlerReconnResLoad = null;

		if (isHaveView == false) {
			//吐司:场景加载中
			// EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.login_goto_room });
			// this._handlerReconnResLoad = this.addScheduler(this._reconnResLoadTime, () => {
			// 	this.stopScheduler(this._handlerReconnResLoad);
			// 	this._handlerReconnResLoad = null;
			// 	//清空本次登录请求数据
			// 	this._sendLoginData = null;
			// 	//发送登录请求
			// 	EventManager.dispatch(AppEvent.NET_REQ_ROOM_LOGIN);
			// })
		}
		//清空本次登录请求数据
		this._sendLoginData = null;
		//发送登录请求
		EventManager.dispatch(AppEvent.NET_REQ_ROOM_LOGIN);
	}

	/** override:场景显示 */
	public onViewStart(): void {
	}
	/** override:游戏场景被销毁 */
	public onViewDestroy(): void {
	}
	/** 重置登录请求数据为登录非重连 */
	protected resetIntoGameDataToLogin(event = null) {
		if (GCache.SelectGame.intoGameData) {
			GCache.SelectGame.intoGameData.TableID = 0;
		}
		if (this._intoGameData) {
			this._intoGameData.TableID = 0;

		}
	}

	/** 请求登录进入房间 */
	protected reqEnterGameLogin(event = null) {
		if (GCache.User.LoginRoomState == true) {
			this.print("Error:已经登录成功了，不需要再次登录")
			return;
		}
		this.stopcheckLoginCheckTimeOut();
		this.StopCountTime();
		if (this._sendLoginCurrowNum >= this._sendLoginMaxCount) {
			this.print("Error:超出登录的最大次数 直接退出游戏场景")
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_out_time })
			this.detailExitGame();
			return;
		}
		if (!this._intoGameData) {
			this.print("Error:进入房间的缓存参数有误 直接退出游戏场景")
			this.detailExitGame(false);
			return;
		}
		this.print("请求登录进入房间===>当前登录次数:" + this._sendLoginCurrowNum)

		let gameID = Utils.number_valueOf(this._intoGameData.GameID, 0)
		let roomLevel = Utils.number_valueOf(this._intoGameData.Level, 0)
		let tableID = Utils.number_valueOf(this._intoGameData.TableID, 0);

		if (gameID <= 0) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_no_gameid })
			this.detailExitGame();
			return
		}
		//先请求更新子游戏场次信息
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, gameID, 1)
		//登录时请求的数据
		let loginParam = null;
		//登录发送的数据
		let loginSendCMD = null;
		//吐司文本
		let tips_txt = null;

		if (tableID > 0) {
			this.print(`请求重连进入游戏房间 gameID = ${gameID} roomLevel = ${roomLevel} tableID = ${tableID}`);
			let infoData = {
				version: ClientInfo.AppVer,
				api: 1,
			};
			loginParam = {
				mid: GCache.User.getUserMid(),
				roomId: tableID,
				userInfo: GCache.User.getUserLoginInfoByIntoGame(gameID),
				key: "55ff85e777d50680fb52935076d7e55b",
				plateInfo: Encrypt.JsonEncode2(infoData),
			}
			loginSendCMD = GlobalCmdHead.ROOM_SEND_LOGIN;

			tips_txt = GameTxt.login_room_reconnect;
		} else {
			this.print(`请求一键进入游戏房间 gameID = ${gameID} roomLevel = ${roomLevel} tableID = ${tableID}`);
			
            if (GCache.SelectGame.isInMatchRoom()) {
                return;
            } else if (GCache.SelectGame.isInPrivateRoom()) {
                let roomData = GCache.PrivateData.getPrivateRoomData();

                if (Utils.isNotNull(roomData) && Utils.isNotNull(roomData.creator) && roomData.creator == GCache.User.getUserMid()) {
                    loginParam = {
                        gameId: gameID,
                        levelId: roomLevel,
                        userInfo: GCache.User.getUserLoginInfoByIntoGame(gameID),
                        baseChip: roomData.baseChip,
                        param: roomData.param,
                        tableType: roomData.tableType,
                        times: roomData.times,
                        rounds: roomData.rounds,
                    }
    
                    loginSendCMD = GlobalCmdHead.CREATE_PRIVATE_ROOM_REQUEST;
                } else {
                    loginParam = {
                        gameId: gameID,
                        levelId: roomLevel,
                        serverId: roomData.serverId,
                        tableId: roomData.tableId,
                        mid: GCache.User.getUserMid(),
                        userInfo: GCache.User.getUserLoginInfoByIntoGame(gameID),
                        baseChip: roomData.baseChip,
                        param: roomData.param,
                        tableType: roomData.tableType,
                        times: roomData.times,
                        rounds: roomData.rounds,
                    }
                    
                    loginSendCMD = GlobalCmdHead.ENTER_PRIVATE_ROOM_REQUEST;
                }
                
            } else {
                let roomData = null;
                if (roomLevel == 0) {
                    roomData = GCache.SelectGame.getGameLevelRoomMinMoney(gameID)
                } else {
                    roomData = GCache.SelectGame.getGameRoomInfoByRoomLevelID(gameID, roomLevel)
                }
                roomData = Utils.table_verify(roomData)
    
                let moneyId = Utils.number_valueOf(roomData["base_chip_type"])
                let minMoney = Utils.number_valueOf(roomData["min_money"])
                let currowMoney = Utils.number_valueOf(GCache.User.getUserMoneyByID(moneyId))
    
                loginParam = {
                    gameId: gameID,
                    levelId: roomLevel,
                    userInfo: GCache.User.getUserLoginInfoByIntoGame(gameID),
                    key: "55ff85e777d50680fb52935076d7e55b",
                    flag: 1,
                    changeTableType: 0,  //1或者0
                    extParam: {},
                    gameVersion: Utils.number_valueOf(GCache.SelectGame.getGameVersionByGameID(gameID)),      //游戏版本号
                    playType: Utils.number_valueOf(roomData["play_mode"]),        //玩法类型
                    propertyId: moneyId,  //货币类型：0银币，1元宝
                }
                loginSendCMD = GlobalCmdHead.ROOM_LOGIN_GAME_ONE_KEY;
    
                if (currowMoney < minMoney) {
                    //触发降场
                    console.warn("应该触发降场,但是并未处理")
                    // return
                }
            }
		}
		//吐司:重连独有
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: tips_txt });
		//显示网络loading
		EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING);
		//保存请求登录时的数据
		this._sendLoginData = loginParam;
		//登录次数计次
		this._sendLoginCurrowNum = this._sendLoginCurrowNum + 1;

		let sendMsg = {
			cmd: loginSendCMD,
			body: this._sendLoginData,
		}
		//先修改心跳间隔
		EventManager.dispatch(AppEvent.SYS_UPDATE_HEART_TIME, 6000)
		//请求命令
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
		//开启超时检测
		this.stopcheckLoginCheckTimeOut()
		this._handlerTimeOutLoginGame = this.addScheduler(this._sendLoginTimeout, () => {
			//开启登录超时检测
			EventManager.dispatch(AppEvent.NET_CHECK_OUT_TIME_ROOM_JOIN)
		})

	}

	/** 主动请求重连 */
	private reqReconnect(event,isHaveView: boolean = false){
		// this.__reConnection(isHaveView,{forceReconnect: true});
		GSocket.instance.closeConnect(true);
	}
	
	/** 停止检测登录房间超时 */
	protected stopcheckLoginCheckTimeOut(event = null) {
		this.stopScheduler(this._handlerTimeOutLoginGame)
		this._handlerTimeOutLoginGame = null;
	}
	/** 登录游戏房间超时 */
	private loginRoomOutTime(event = null) {
		if (!this._handlerTimeOutLoginGame) {
			return
		}
		this.print("请求登录超时" + this._sendLoginCurrowNum);
		this.stopcheckLoginCheckTimeOut()
		if (this._sendLoginCurrowNum >= this._sendLoginMaxCount) {
			this.print("Error:超出登录的最大次数 直接退出游戏场景")
			//关闭网络loading
			EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
			//修改心跳间隔
			EventManager.dispatch(AppEvent.SYS_UPDATE_HEART_TIME, 10000)
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_out_time })
			this.detailExitGame();
			return;
		}
		if (GCache.User.LoginRoomState != true) {
			//发送登录请求
			EventManager.dispatch(AppEvent.NET_REQ_ROOM_LOGIN)
		}
	}
	/** 房间登录成功 */
	protected receiveLoginRoomSuccess(event = null, respData = null) {
		this.print("房间登录成功==>", respData)
		this._isChangeTable = false;
		this._waitLogout = false;
		//关闭网络loading
		EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
		//重置登录次数
		this._sendLoginCurrowNum = 0;
		//更新用户登录游戏房间的状态
		GCache.User.LoginRoomState = true;
		//停止检测进房超时
		EventManager.dispatch(AppEvent.NET_STOP_CHECK_OUT_TIME_ROOM_JOIN)
		//重置中途退出的数据
		this._halfwayExitRoomData = null;

		//请求等级配置
		EventManager.dispatch(AppEvent.NET_REQ_LEVEL_MODEL_CONFIG);
		//请求道具信息
		EventManager.dispatch(AppEvent.NET_REQ_PROPS_INFO);
		//请求大厅游戏配置
		EventManager.dispatch(AppEvent.NET_REQ_HALL_GAME_CONFIG);
		//请求游戏房间信息
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, this._intoGameData.GameID);
		//请求破产配置
		EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_CONFIG);
        if(GCache.SelectGame.isInPrivateRoom()){
			//请求私人房配置
			EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_CONFIG);
		}

		if (this._deskCache) {
			// this._deskCache.resertPlayer();
			this._deskCache.canExitGame = true;
			this._deskCache.setCurGameID(this._intoGameData.GameID);
		}
	}
	/** 房间重连成功 */
	protected receiveReConnectSuccess(event = null, respData: Game.LoginRequest) {
        this.print("房间重连成功==>", respData)
        this._isReconnecting = false;
		this._waitLogout = false;
		GCache.PrivateData.setPrivateRoundFinish(false);
		GCache.PrivateData.setHasDismiss(false); // 标记是否解散
		//关闭网络loading
		EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
		//吐司:重连成功
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.login_reconnect_success });
		//重置登录次数
		this._sendLoginCurrowNum = 0;
		//更新用户登录游戏房间的状态
		GCache.User.LoginRoomState = true;
		//停止检测进房超时
		EventManager.dispatch(AppEvent.NET_STOP_CHECK_OUT_TIME_ROOM_JOIN);
		//重置中途退出的数据
		this._halfwayExitRoomData = null;

		//请求等级配置
		EventManager.dispatch(AppEvent.NET_REQ_LEVEL_MODEL_CONFIG);
		//请求道具信息
		EventManager.dispatch(AppEvent.NET_REQ_PROPS_INFO);
		//请求大厅游戏配置
		EventManager.dispatch(AppEvent.NET_REQ_HALL_GAME_CONFIG);
		//请求游戏房间信息
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, this._intoGameData.GameID);
		//请求破产配置
		EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_CONFIG);

		if (this._deskCache) {
			// this._deskCache.resertPlayer();
			this._deskCache.canExitGame = true;
			this._deskCache.MoneyTypeID = this._sendLoginData["propertyId"];
			this._deskCache.setCurGameID(this._intoGameData.GameID);
		}

	}
	/** 游戏房间登录失败 */
	protected receiveLoginRoomFail(event = null, respData = null) {
		this.dump(respData, "游戏房间登录失败==>" + this._sendLoginCurrowNum)
        this._isReconnecting = false;
		//更新用户登录游戏房间的状态
		GCache.User.LoginRoomState = false;
		if (this._sendLoginCurrowNum >= this._sendLoginMaxCount) {
			//关闭网络loading
			EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
		}
		//发送登录请求
		EventManager.dispatch(AppEvent.NET_REQ_ROOM_LOGIN)
	}
	/** 下发房间信息 */
	protected receiveRoomInfo(event = null, respData = null) {
		// this._deskCache.updateRoomInfo(respData);
		this.dump(this._deskCache.getRoomInfo(), "下发房间信息==>")
		EventManager.dispatch(AppEvent.GAME_ROOM_INFO_CHANGE);
	}
	/** server通知准备相关信息 */
	protected receiveReadyInfo(event = null, respData = null) {
		this.dump(respData, "server通知准备相关信息==>")
		if (respData) {
			if (this._deskCache) {
				this._deskCache.readyTime = respData["readyTime"];
			}
		}
		// //更新房间状态
		// EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GameRoomState.STATUS_READY);
		// //请求破产配置
		// EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_CONFIG);
	}

	/** 请求:玩家请求准备 */
	protected reqPlayerReady(event = null) {
		this.print("请求:玩家请求准备====>")
		let sendMsg = {
			cmd: GlobalCmdHead.USER_READY_REQUEST,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	/** 广播:玩家准备 */
	protected receivePlayerReady(event = null, respData = null) {
		this.dump(respData, "广播:玩家准备==>")
		if (respData) {
			if (respData["userId"] == GCache.User.getUserMid() && this._deskCache) {
				//更新房间状态
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READED);
			};
		};

	}

	/** 广播:玩家进入 */
	protected receivePlayerInto(event = null, respData = null) {
		this.dump(respData, "广播:玩家进入==>")
	}
	/** 广播:玩家退出 */
	protected receivePlayerLogOut(event = null, respData = null) {
		this.dump(respData, "广播:玩家退出==>")
	}
	/** 广播:退出游戏房间成功 */
	protected receiveExitRoomSuccess(event = null, respData = null) {
		this.dump(respData, "退出房间成功==>")
		this.resetIntoGameDataToLogin();
		GCache.PrivateData.setPrivateRoundFinish(true); 
		//更新用户登录游戏房间的状态
		GCache.User.LoginRoomState = false;
		if (this._deskCache) {

			//更新房间状态
			this.updateCurGameState(GConstants.GameRoomState.STATUS_EXITSUCCESS);

			this._deskCache.dumpPlayers()
			this._deskCache.dumpPlayersReadyState()
			if (this._deskCache.canExitGame == false) {
				return;
			}
		}
		if (this._isChangeTable) {
			console.log("receiveExitRoomSuccess--------",this._isChangeTable)
			this.reqEnterGameLogin();
			this._isChangeTable = false;
			return;
		}
		if(GCache.SelectGame.isInPrivateRoom()){
			//退出游戏场景
			this.detailExitGame(false);
		}else{
			if(this._waitLogout){
				// 等待退出过程中收到退出成功的消息时，立即退出房间
				this.detailExitGame(false);
			}
		}
	}
	/** 广播:中途退出房间 */
	protected receiveStopPlaying(event = null, respData = null) {
		this.dump(respData, "中途退出房间成功 强制结束游戏==>")
		this._halfwayExitRoomData = respData;
		//更新房间状态
		this.updateCurGameState(GConstants.GameRoomState.STATUS_EXITSUCCESS);
	}

	/** 请求:玩家请求中途退出游戏 */
	protected reqTryLogOutInGame(event = null) {
        if(!this._checkCanExiRoom()){
			return;
		}

        if (GCache.SelectGame.isInPrivateRoom()) {
            this.onReqLogOutInGame();
        } else {
            let sendMsg = {
                cmd: GlobalCmdHead.CLIENT_COMMAND_LOGOUT_IN_GAME,
                body: null,
            }
            EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        }
	}

	/**
	 * 用户点击退出，请求退出房间
	 * @param event 
	 */
	protected reqLogOutGame(event = null) {
		this.onReqLogOutInGame();
		this._waitLogout = true;
		this.detailExitGame(true);
	}

	/** 请求:玩家确定要退出房间 */
	protected onReqLogOutInGame() {
		let sendMsg = {
			cmd: GlobalCmdHead.ROOM_SEND_LOGOUT,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	/** 强制踢人 */
	protected reqLogOutInGameForce(event = null) {
		if (GCache.User.isLoginSuccesed() == false || GCache.User.LoginRoomState == false) {
			//退出游戏场景
			this.detailExitGame(false);
			return;
		}
		if (!this._deskCache) {
			return;
		}
		this.onReqLogOutInGame();
	}
	/** 响应:玩家请求中途退出游戏 */
	protected respTryLogOutInGame(event = null, respData = null) {
		this.dump(respData, "玩家请求中途退出游戏==>")
	}

	/**广播: 表情 */
	protected receiveGameUserFace(event = null, respData = null) {
		this.dump(respData, "有玩家发表情了==>")
	}
	/**广播: 聊天 */
	protected receiveGameUserChat(event = null, respData = null) {
		this.dump(respData, "有玩家发聊天消息了==>")
	}
	/** 请求:玩家请求托管或取消托管 */
	protected reqGamePlayerAI(event = null, state: number) {
		//0表示取消托管，非0表示托管
		state = Utils.number_valueOf(state, 0)
		let sendMsg = {
			cmd: GlobalCmdHead.CLIENT_COMMAND_REQUEST_AI,
			body: { ai: state },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	/** 广播:玩家托管 */
	protected receiveGamePlayerAI(event = null, respData = null) {
		this.dump(respData, "有玩家托管了==>")
	}

	// "level": 0,        //目标场次level
	// "flag": 0,         //降级=-1   升级=1
	// "exp": 0,          //经验值，目前不送经验
	// "msg": 0,          //信息
	// "baseChip": 0,     //目标场次的底注
	// "dis": 0,          //flag==-1时表示持有银币与原场次银币的差额   flag==1时暂时为0
	/** 广播: 收到升降场信息 **/
	protected receiveRoomLevelUp(event = null, respData = null) {
		this.dump(respData, "广播:收到升降场信息==>")
		GCache.Desk.updateLastIntoRoomData(respData)
		this._intoGameData = GCache.SelectGame.intoGameData
	}
	/** 请求：换桌 */
	protected reqGameChangeTable(event = null, isNeedLogout: boolean = false) {
		if (GCache.User.LoginRoomState == true){
			if (isNeedLogout) {
				this._isChangeTable = true;
				let sendMsg = {
					cmd: GlobalCmdHead.ROOM_SEND_LOGOUT,
					body: null,
				}
				EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
			} else {
				let sendMsg = {
					cmd: GlobalCmdHead.CLIENT_COMMAND_CHANGE_TABLE,
					body: {},
				}
				EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
			}
		}else{
			// 当前已经退出游戏了，重新发送进入游戏消息
			this.reqEnterGameLogin();
		}
	}

	/** 返回：换桌失败 */
	protected receiveChangeTableError(event = null, respData = null) {
		this.dump(respData, "返回：换桌失败==>")
	}
	/** 房间状态改变 */
	protected receiveRoomStateChange(event = null, currowRoomState, param = null) {
		if (this._deskCache && currowRoomState !== null) {
            let roomStateLast = this._deskCache.getRoomStates();
			this.print("房间状态改变>>>: 上一个:", roomStateLast, " 更新为:", currowRoomState)
			this._deskCache.setRoomStates(currowRoomState)
			let roomState = this._deskCache.getRoomStates();
			switch (roomState) {
				case GConstants.GameRoomState.STATUS_NORMAL://开始匹配
                    if (roomStateLast == GConstants.GameRoomState.STATUS_START || roomStateLast == GConstants.GameRoomState.STATUS_PLAYING) {
                        // 状态异常
                        this.print("状态异常: 上一个:", roomStateLast, " 更新为:", currowRoomState)
                    } 
					let isReconnected = false;
					if (this._intoGameData && Utils.number_valueOf(this._intoGameData.TableID) > 0) {
						isReconnected = true;
					}
					this.startShowMathChing(isReconnected);
					break;
				case GConstants.GameRoomState.STATUS_READY://开始显示准备状态
                    if (roomStateLast == GConstants.GameRoomState.STATUS_START || roomStateLast == GConstants.GameRoomState.STATUS_PLAYING) {
                        // 状态异常
                        this.print("状态异常: 上一个:", roomStateLast, " 更新为:", currowRoomState)
                    } else {
                        this.startShowReady(param);
                    }
					break;
				case GConstants.GameRoomState.STATUS_START:
					//请求破产礼包的配置
					EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_GIFT_CONF, this._deskCache.getCurGameID(), this.getCurLevelId());
					break;

				case GConstants.GameRoomState.STATUS_GAMEOVER:
					this.print("=======切换成游戏结束状态:===");

					if (!this._deskCache) {
						return;
					}

					// 是中途退出，不显示破产礼包
					if(this._halfwayExitRoomData) {
						return;
					}

					this.print("是否在私人房间或比赛房间:", this._deskCache.isInMatchRoom(), this._deskCache.isInPrivateRoom());
					if (this._deskCache.isInMatchRoom() || this._deskCache.isInPrivateRoom()) {
						return;
					}
					this.print("检查破产礼包===>>>>", GameRoomHelper.checkIsBankrupt(this._deskCache.getCurGameID(), this.getCurLevelId()))

					if (GameRoomHelper.checkIsBankrupt(this._deskCache.getCurGameID(), this.getCurLevelId()) == true) {//破产了,弹出破产界面
						this.print("破产结果: 破产了 弹出破产界面");
						//检查破产礼包
						this.onShowBankruptGift()
						return;
					} else {
						this.print("破产结果: 没有破产");
					}
					break;

				case GConstants.GameRoomState.STATUS_EXITSUCCESS:
					this.print("=======切换成退出状态:===");

					if (!this._deskCache) {
						return;
					}
					this.startShowExitSuccess();
					break;
				default:
					break;
			}
		}
	}

	/** 破产结果通知 */
	protected receiveBankUpBack(event, isSuccess, param) {
		this.dump(param, "破产结果通知:===>" + isSuccess)
	}
	//开始匹配
	protected startShowMathChing(isReconn: boolean = false) {

	}
	//开始显示准备
	protected startShowReady(param = null) {

	}
	//开始显示退出成功
	protected startShowExitSuccess(param = null) {

	}


	/** 延迟退出游戏 */
	protected detailExitGame(isDetail: boolean = true) {
        if(!this._checkCanExiRoom()){
			return;
		}
        
		if (isDetail) {
			this.StopCountTime();
			this.stopAllScheduler();
			this.addScheduler(2, () => {
				this._waitLogout = false;
				this.StopCountTime();
				this.stopAllScheduler();
				if (this._gameValid == true) {
					this._sendLoginCurrowNum = 0
					EventManager.dispatch(AppEvent.GAME_GOTO_EXIT);
				}
			})
		} else {
			if (this._gameValid == true) {
				this.StopCountTime();
				this.stopAllScheduler();
				this._waitLogout = false;
				this._sendLoginCurrowNum = 0
				EventManager.dispatch(AppEvent.GAME_GOTO_EXIT);
			}
		}

	}

	/**
	 * 开始一个倒计时
	 * @param key 关键字
	 * @param maxTime 最大时间
	 * @param updateCallback 更新回调
	 * @param stopCallback 停止回调
	 * @param isClearAll 是否先关闭所有 停止回调
	 */
	protected StartCountTime(key, maxTime, updateCallback, stopCallback, isClearAll = false) {
		if (!key) {
			return;
		}
		if (isClearAll) {
			this.StopCountTime();
		}
		let countTime = this._handlerCountTimeMap.get(key);
		if (!countTime) {
			countTime = new CountTime();
		}
		countTime.EndTime = 0;
		countTime.StartTime = maxTime;
		countTime.UpdateCallback = updateCallback;
		countTime.StopCallback = stopCallback;
		countTime.CallbackParam = key;
		this._handlerCountTimeMap.set(key, countTime);
		countTime.Start();
	}
	/** 停止一个倒计时(不传则停止所有) */
	protected StopCountTime(key = null) {
		if (!key) {
			this._handlerCountTimeMap.forEach((countTime) => {
				countTime.Stop();
			});
			return;
		}
		let countTime = this._handlerCountTimeMap.get(key);
		if (countTime) {
			countTime.Stop();
		}
	}
	/** 检测倒计时的开启关闭状态*/
	public CheckCountTimeState(key): boolean {
		if (!key) {
			return false;
		}
		let countTime = this._handlerCountTimeMap.get(key);
		if (countTime) {
			return countTime.isStart();
		}
		return false;
	}

	/** 显示破产界面 */
	protected showBankUpView(event) {
		let isInMatchRoom = GCache.Desk.isInMatchRoom();
		let isInPrivateRoom = GCache.Desk.isInPrivateRoom();
		if (isInMatchRoom || isInPrivateRoom) {
			//此处要重新开启socket
			return;
		}
	}
	public clear() {
		super.clear();
		this._gameValid = false;
		this._deskCache = null;
		GCache.PrivateData.setPrivateRoundFinish(true)
		GCache.PrivateData.setHasDismiss(false)
        GCache.PrivateData.clearGameCache();
        GCache.PrivateData.clearChatHistoryData();
		GCache.User.LoginRoomState = false;
        
        let isInMatchRoom = GCache.SelectGame.isInMatchRoom();
        if (isInMatchRoom) {
            MatchController.getInstance().onClearGameCache();
        }
	}

	private _checkCanExiRoom(): boolean {
		return this._checkPrivareRoomExit();
	}

	public isFullUser(){
		return true;
	}
    /////////////////////////////////////////////私人房/////////////////////////////////////////
	/**
	 * 自己是否为私人房的房主
	 */
	private _isMaster(){
		let myMid = GCache.User.getUserMid()
		let data = GCache.PrivateData.getPrivateRoomMasterInfo();
		if(data != null && data.userId == myMid){
			return true;
		}
		return false;
	}
	
	private _checkPrivareRoomExit(): boolean {
        if (GCache.SelectGame.isInPrivateRoom()) {
            // 私人房，并且解散开关开启时
            console.log("private---检查是否可以退出游戏：",GCache.PrivateData.getPrivateRoundFinish())
            if(GCache.PrivateData.getPrivateRoundFinish() || GCache.PrivateData.isLastRounds()){
                // 一轮一局结束了，可以正常退出
                return true;
            }else{
                this.print("private------校验解散房间", GCache.User.LoginRoomState, this.isFullUser())
                if(GCache.User.LoginRoomState && this.isFullUser()){
                    let tableConfig = GCache.PrivateData.getPrivateRoomTableConfig();
                    if(Utils.isNotNull(tableConfig) && tableConfig.dismissFlag == 1){
                        // 调用解散确认弹窗
                        // PopupController.getInstance().onOpenView("", UIID.PrivateDismissConfirmPrefab, null, null, null, true);
                    } else {
						EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "正在对局中，不能中途退场哦！" });
                    }
                    return false;
                }
            }
        }
        return true;
    }
	/** 私人房总结算请求界面:请求准备*/
	protected onPrivateSettlePlayerReady(event = null) {
		if (GCache.SelectGame.isInMatchRoom()) {

        } else if (GCache.SelectGame.isInPrivateRoom()) {
			if(GCache.PrivateData.getPrivateRoundFinish() || GCache.PrivateData.isLastRounds()){
				this.reqPlayerAgain();
			}else{
				this.reqPlayerReady()
			}
        }
	}

	/** 私人房总结算请求界面:请求再来一局/一轮*/
	protected onPrivateSettlePlayerAgain(event = null) {
		if(this._isMaster()){
			// 房主，请求再来一轮
			this.reqPlayerAgain();
		}else{
			// 非房主，请求准备
			this.reqPlayerReady();
		}
	}
	
	/** 请求:再来一轮 */
	protected reqPlayerAgain(event = null) {
		GCache.PrivateData.setPrivateRoomSettleInfo()//清空结算数据
		let sendMsg = {
			cmd: GlobalCmdHead.CLIENT_COMMAND_JIFEN_ROOM_CONTINUE_PLAY,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/** 广播私人房tablekey */
	private onPrivateRoomTableKey(event, respData:{}){
		if(respData != null && respData["tableKey"] != null){
			GCache.PrivateData.updatePrivateRoomTableKey(respData["tableKey"]);
		}
	}
    /**
     * 通知换座
     * @param event 
     * @param respData 换座信息
    */
    notifyPrivateRoomChangeSeat(event, respData: inf_PrivateRoomChangeSeatInfo = null) {
        // 由于玩家信息在game中，逻辑由game实现
    }

    /**
     * 广播换座结果
     * @param event 
     * @param respData 换座信息
    */
    broadcastPrivateRoomChangeSeatResult(event, respData: inf_PrivateRoomChangeSeatResultInfo = null) {
        // 由于玩家信息在game中，逻辑由game实现
    }

    /**
     * 广播私人房结算
     * @param event 
     * @param respData 私人房结算数据
    */
    broadcastPrivateRoomSettle(event, respData: inf_PrivateRoomSettleInfo = null) {
        // 由于玩家信息在game中，逻辑由game实现
    }

	private _privateIsFinish(){
		// 标记当前轮已经结束了
		GCache.PrivateData.setPrivateRoundFinish(true);
		GCache.PrivateData.setHasDismiss(true); // 标记已经解散
		EventManager.dispatch(AppEvent.NOTIFY_DISMISS_GAME);		
	}
	/**
	 * 广播解散私人房成功
	 * @param event 
	 * @param respData 
	 */
	onDismissGame(event, respData: any) {
		this._privateIsFinish();
	}
	/**
	 * 广播解散私人房成功 0x80A2
	 * @param event 
	 * @param respData 
	 */
	onDismissGameOld(event, respData: any) {
		this._privateIsFinish();
		let status = respData["status"]
		if(status != null){
			let tips = "房间已解散";
			if (status == 1){
				tips = "房间长时间无操作，游戏已自动解散";
			} else if (status == 2) {
				tips = "裁判已经解散游戏";
			}else if (status == 3){
				tips = "服务器更新，本局自动结算。请稍后重新创建";
			}
			let msg = Encrypt.JsonDecode(respData['ext'])
			if(Utils.table_isEmpty(msg) && !Utils.string_isEmpty(msg["reason"])){
				tips = msg["reason"]
			}
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: tips });
		}
	}

	/**
     * 通知解散操作结果(子游戏需要重写！！！)
     * @param event 
     * @param respData 解散信息
    */
	abstract onDismissResult(event, respData: inf_PrivateRoomDissmissInfo);
	
	/**
     * 广播玩家在线状态
     * @param event 
     * @param respData 
    */
    onPrivateRoomOnlineStatu(event: string, respData: any) {
		EventManager.dispatch(AppEvent.ROOM_ONLINE_STATU,respData)
	}
	/**
     * 广播玩家取消准备状态(子游戏需要重写！！！)
     * @param event 
     * @param respData
    */
	abstract onPrivateRoomCancelReady(event: string, respData);

	/**
	 * 广播私人房请求再来一轮的操作结果(子游戏需要重写！！！)
	 * @param event 
	 * @param info 
	 */
	abstract onPrivateRoomContinue(event: string, info: inf_PrivateRoomContinue[]);
	
	// 再来一轮
	onPrivateNextRound(){
		GCache.PrivateData.setPrivateRoomSettleInfo()//清空结算数据
		GCache.PrivateData.setHasDismiss(false); // 标记是否解散
        GCache.PrivateData.resetPrivateRounds(); // 重置轮数
	}
	
    /**
     * 当前轮已经结束，重置房主的准备状态(子游戏需要重写！！！)
     */
	abstract onPrivateMasterInfoUpdate();

	protected onBroadUseProps(event: string, info){
		console.log("广播互动道具使用结果：", info)
		// 刷新互动道具配置
		GCache.SelectGame.updateUsePops(info)
	}

	// 请求使用房间互动道具
	reqUseConsumeProps(event, param){
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_USE,
			body: param,
		}
		//请求命令
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	// 互动道具使用结果
	repUseConsumeProps(event, isSuccess, info){
		console.log("互动道具使用结果：", isSuccess, info)
		if(isSuccess){
		}else{
			// 使用失败，刷新配置
			EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG, param: {}}); 
		}
	}	

	/**
	 * 游戏降场支付礼包(子游戏需要重写！！！)
	 */
	onShowGameLevelDownGift(param) {

	}
	
	/**
	 * 获取当前的场次ID
	 * @returns 
	 */
	getCurGameLevelId(){
		let levelId = Utils.number_valueOf(this._deskCache.getCurLevelID());
		if(levelId == 0){
			let info = GCache.SelectGame.getCurRoomInfo();
			levelId = info?.level;
		}
		return levelId;
	}

	/**
	 * 结算检查破产
	 */
	onGameOverCheckBankrupt(){
		// 普通场
		if(GCache.SelectGame.isNormalRoom() && GCache.BankrupData.isMineBankrupt()){
			this.onShowBankruptGift();
		}
	}
	
	/**监听模块礼包配置返回 */
	onUpdateModuleGift(event, param){
		if(param?.module == "bankruptGift"){
            // 获取到破产礼包配置
            if  (GCache.BankrupData.isMineBankrupt()) {
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.BankupGift);
            }
        }else if(param?.module == "RoolLevelGift"){
			if(param.isSuccess){
				if(param.reqData.type == 1){
					// 升降场礼包		
					this.onShowGameLevelDownGift(param.reqData);
				}
			}else{
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_money_not_enough});
			}
		}
	}

	/**检查当前场次的破产礼包配置是存在 */
	checkBankruptGift(){
		let giftConfig = GameRoomHelper.getBankruptGifts(GCache.Desk.getCurGameID(), this.getCurLevelId());
		console.log("checkBankruptGift破产礼包配置=",giftConfig)
		if(!Utils.table_isEmpty(giftConfig)){
			// 破产礼包配置存在
			return true;
		}
		return false;
	}

	/**显示结算破产礼包 */
	onShowBankruptGift(){
		if(GCache.BankrupData.isMineBankrupt()){
			if(this.checkBankruptGift()){
				// 破产礼包配置存在，打开页面
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.BankupGift);
				return true;
			}else{
				this._requestBankGiftConfig();
			}
		}
	}

	/**请求破产礼包配置 */
	private _requestBankGiftConfig(){
		console.log("onShowBankruptGift----------破产礼包配置为空，请求配置")
		EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_GIFT_CONF, this._deskCache.getCurGameID(), this.getCurLevelId());
	}

	/**获取当前的场次 */
	getCurLevelId(){
		let levelId = this._deskCache?.getCurLevelID();
		if(Utils.isNull(levelId)){
			let info = GCache.SelectGame.getCurRoomInfo();
			if(info){
				levelId = info.level; // 进入房间时的场次id
			}
		}
		return levelId;
	}

	
    updateUserCoin(event = null, data = null) {
        // if (data && data.mid == GCache.User.getUserMid()) {
        //     let isPrivateRoom = GCache.SelectGame.isInPrivateRoom();
        //     let isMatchRoom = GCache.SelectGame.isInMatchRoom();
        //     let roomState = GCache.Desk?.getRoomStates();
        //     if(!isPrivateRoom && !isMatchRoom && (roomState == 1 || roomState == 5)){
        //         if(this._deskCache){
        //             this._deskCache.canExitGame = false; // 防止被自动退出了
        //         }
        //         let sendMsg = {
        //             cmd: GlobalCmdHead.ROOM_SEND_LOGOUT,
        //             body: null,
        //         }
        //         EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        //     }
        // }
    }
}

