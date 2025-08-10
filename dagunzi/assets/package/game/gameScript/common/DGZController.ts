/**
 * Name = DGZController
 * URL = db://assets/package/game/core/DGZController.ts
 * Time = Sat May 28 2022 11:23:16 GMT+0800 (中国标准时间)
 * Author = xueya
 * 打滚子游戏管理控制类
 */

import { GameSwitchConf } from "../../../../config/GameConfig";
import { GameTxt } from "../../../../config/GameTxt";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { AppEvent } from "../../../base/config/AppEvent";
import { GConstants } from "../../../base/config/GameConstant";
import { UIID } from "../../../base/config/UIConfig";
import { Encrypt } from "../../../base/framework/crypto/Encrypto";
import { inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomDissmissInfo, inf_PrivateRoomSettleInfo } from "../../../base/framework/InterfaceDefines";
import { EventManager } from "../../../base/framework/manager/EventManager";
import { Platform } from "../../../base/platform/Platform";
import { PopupController } from "../../../base/proj/controllers/PopupController";
import { RoomController } from "../../../base/proj/controllers/RoomController";
import { GameRoomHelper } from "../../../base/proj/GameRoomHelper";
import { PlayerMgr } from "../../cache/PlayerMgr";
import { RoomMgr } from "../../cache/RoomMgr";
import { GameEvent } from "../../common/GameEvent";
import { GameDesk } from "../cache/GameDesk";
import { GameWriteAndRead } from "../core/GameWriteAndRead";
import { DGZCMDHead, DGZHeadCmdBinding } from "./DGZCmd";
import { DGZConstant } from "./DGZConstant";
import { DGZEvent } from "./DGZEvent";
import { DGZPokerhHelper } from "./DGZPokerhHelper";
import { DGZUIID } from "./DGZRes";
import { DGZTxt } from "./DGZTxt";


export class DGZController extends RoomController {
    private _settleDataGame: any;
    private _settleData: inf_PrivateRoomSettleInfo;
	// private _shouldShowSettle: boolean;
    
	public static getInstance(): DGZController {
		if (!this._instance || this._instance == null) {
			this._instance = new DGZController("DGZController");
		}
		return this._instance;
	}
	public static init(): DGZController {
		if (this._instance) {
			this._instance.clear();
		}
		this._instance = null
		DGZController.getInstance();
		return
	}
	public clear() {
		console.log("[ DGZController ]clear 清理 重置所有定时器");
		super.clear()
		DGZController._instance = null;
	}
	constructor(name) {
		super(name)
	}
	//是否是请求了换桌
	_isChangeDesk: boolean = false;
	//是否需要自动准备
	_isAutoReady: boolean = false;

	//结算显示句柄
	_handlerGameOver = null;

	//中途退出显示弹窗句柄
	_handlerStopPlayShowDialog = null;

	//升降场显示弹窗句柄
	_handlerLevelChangeShowDialog = null;

	//一锅场自动计时句柄
	_handlerAutoReady = null;

	//退出成功后下一把界面显示的句柄
	_handlerExitSuccessToNext = null;

	/** 设置换桌状态 */
	public setChangeDesk(state: boolean = false) {
		this._isChangeDesk = state;
	}
	/** override:加载模块 */
	protected onInit(): void {
		super.onInit();
		GCache.setDesk(GameDesk);
		GCache.Desk.setCurGameID(GConstants.GameDefault.DAGUNZI);
		GameWriteAndRead.init();
		EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING, DGZHeadCmdBinding.WRITE)
		EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING, DGZHeadCmdBinding.READE)
		this._deskCache = GCache.Desk;
	}
	/**override:初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		super.onInitModuleEvent();
		// //游戏房间登录成功
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS, this.receiveLoginRoomSuccess)
		// //游戏房间登录失败
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_LOGIN_FAIL, this.receiveLoginRoomFail)
		// //下发房间信息
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_ROOM_INFO, this.receiveRoomInfo)
		// //server通知准备相关信息
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_READY_INFO, this.receiveReadyInfo)
		// //广播:玩家进入
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_INTO, this.receivePlayerInto)
		// //广播:玩家退出
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_LOGOUT, this.receivePlayerLogOut)
		// //请求:玩家准备请求
		// this.addModelListener(DGZEvent.NET_REQ_PLAYER_READY, this.reqPlayerReady)
		// //广播:玩家准备
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_READY, this.receivePlayerReady)
		//广播:游戏 开始发牌
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_START_CARDS, this.receiveStartFaPai)
		//广播：系统自动抢主/抢亮
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_AUTO_ROB_MAIN, this.receiveAutoRobMain)
		//请求:玩家抢庄
		this.addModelListener(DGZEvent.NET_REQ_PLAYER_DO_BANK, this.reqPlayerDoBank)
		//广播:玩家抢庄成功(提供庄家和花色信息)
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_DO_BANK_SUCCESS, this.receiveDoBankerSuccess)
		//请求:玩家抢主(加固)或反主
		this.addModelListener(DGZEvent.NET_REQ_PLAYER_DO_ROB_MAIN, this.reqPlayerDoRobMain)
		//广播:玩家抢主成功
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_DO_ROB_MAIN_SUCCESS, this.receiveDoRobMainSuccess)
		//请求:玩家请求对家改主
		this.addModelListener(DGZEvent.NET_REQ_PLAYER_DO_ROB_MAIN_CHANGE, this.reqPlayerDoRobMainChange)
		//广播:有玩家请求了对家改主
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_DO_ROB_MAIN_CHANGE, this.receiveDoRobMainChange)
		//请求：玩家请求扣底
		this.addModelListener(DGZEvent.NET_REQ_DO_PLACE_BASE, this.reqPlayerDoPlaceBase)
		//广播:玩家扣底了
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_PLACE_BASE, this.receivePlayerPlaceBase)
		//广播:扣底错误了
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_PLACE_BASE_ERROR, this.receivePlayerPlaceBaseError)

		//广播：扣王进度
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_CTRL_PLACE_KING, this.receiveCtrlPlaceKing)
		//请求：玩家提醒改变扣王进度
		this.addModelListener(DGZEvent.NET_REQ_REMINDER_PLACE_KING, this.reqReminderPlaceKing)
		//请求：玩家扣王
		this.addModelListener(DGZEvent.NET_REQ_DO_PLACE_KING, this.reqPlayerDoPlaceKing)
		//广播:玩家扣王了
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_PLACE_KING, this.receivePlayerPlaceKing)
		//广播:扣王错误
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLACE_KING_ERROR, this.receivePlaceKingError)

		//广播:提示进贡方进贡
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_TOAST_TRIBUTE, this.receivePlayerTribute)
		//广播:提醒吃贡方返回相同数量的牌
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_TOAST_TRIBUTE_RETURN, this.receivePlayerTributeReturn)
		//请求:玩家进贡
		this.addModelListener(DGZEvent.NET_REQ_PLAYER_DO_TIIBUTE, this.reqPlayerDoTribute)
		//广播:玩家进贡/吃贡/超时通知
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_TRIBUTE, this.receivePlayerDoTribute)
		//广播:进贡错误
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_TRIBUTE_ERROR, this.receivePlayerDoTributeError)
		//广播:进贡方选择暴动成功
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_RIOTRIBUTE_SUCCESS, this.receivePlayerDoRioTributeSuccess)

		//广播:阶段信息(客户端根据阶段信息执行不同的操作)
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_STATE_INFO, this.receiveGameStateInfo)
		//广播:游戏真正开始了
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_REAL_START, this.receiveGameRealStart)
		//请求:玩家出牌
		this.addModelListener(DGZEvent.NET_REQ_PLAYER_DO_OUT_CARD, this.reqPlayerDoOutCards)
		//请求:玩家甩牌
		this.addModelListener(DGZEvent.NET_REQ_PLAYER_DO_SHUAI_CARD, this.reqPlayerDoShuaiCards)
		//广播:玩家出牌
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD, this.receivePlayerOutCards)
		//广播:玩家出牌错误
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD_ERROR, this.receivePlayerOutCardsError)
		//广播:玩家分数更新
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_SCORE, this.receivePlayerScoreUpdate)
		//广播：一局游戏结束
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_OVER_ROUND, this.receiveGameOverRound)
		//广播:游戏结算数据
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_CLEAR_DATA, this.receiveGameClearData)

		//请求：玩家请求发牌完成
		this.addModelListener(DGZEvent.NET_REQ_FAPAI_FINISH, this.reqFaPaiFinish)

		// //请求:玩家请求退出
		// this.addModelListener(DGZEvent.NET_REQ_LOGOUT_IN_GAME_TRY, this.reqTryLogOutInGame)
		// //响应:Server回应退出请求(游戏中退出)
		// this.addModelListener(DGZEvent.NET_RESP_LOGOUT_IN_GAME, this.respTryLogOutInGame)
		// //请求:玩家确定要退出房间
		// this.addModelListener(DGZEvent.NET_REQ_LOGOUT_IN_GAME, this.reqLogOutInGame)


		//广播:比赛规则
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_RULE, this.receiveGameRuleData)
		//请求:表情
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_FACE, this.reqGameUserFace)
		// //广播:表情
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_USER_FACE, this.receiveGameUserFace)
		//请求:聊天
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_CHAT, this.reqGameUserChat)
		// //广播:聊天
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_USER_CHAT, this.receiveGameUserChat)
		// //请求:玩家请求托管或取消托管
		// this.addModelListener(DGZEvent.NET_REQ_GAME_USER_AI, this.reqGamePlayerAI)
		// //广播:玩家托管
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_AI, this.receiveGamePlayerAI)
		//返回:重连成功
		// this.addModelListener(DGZEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS, this.receiveReConnectSuccess)
		// //请求:换桌
		// this.addModelListener(DGZEvent.NET_REQ_GAME_CHANGE_DESK, this.reqGameChangeTable)
		//请求:下一局
		this.addModelListener(DGZEvent.NET_REQ_GAME_NEXT, this.reqGameNext)
		this.addModelListener(DGZEvent.NET_RECEIVE_LADDER_SCORE_CHANGE, this.receiveLadderScoreChange)
		//广播:升降场信息
		// this.addModelListener(DGZEvent.NET_RECEIVE_ROOM_LEVEL_UP, this.receiveRoomLevelUp)

        //退出结算
		this.addModelListener(GameEvent.EXITS_SETTLE_VIEW, this.exitsSettleView);
		// 显示子游戏的结算界面
		this.addModelListener(GameEvent.SHOW_SETTLE_VIEW, this.onShowSettleView);
	}
	/** override:场景加载/界面强制重新刷新 */
	public onViewLoad(event = null) {
		//更新房间状态(匹配)
		if (this._gameValid == false) {
			this.updateCurGameState(GConstants.GameRoomState.STATUS_NORMAL);
		}
		super.onViewLoad(event);
	}
	/** override:房间登录成功 */
	protected receiveLoginRoomSuccess(event, respData) {
		super.receiveLoginRoomSuccess(event, respData);
		if (respData) {
			//新增自己信息
			let userIntoGameInfo = GCache.User.getUserLoginInfoByIntoGame(GCache.Desk.getCurGameID());
			let myself = {
				"mid": GCache.User.getUserMid(),
				"seatid": respData["seatid"],
				"userInfo": Encrypt.JsonEncode2(userIntoGameInfo),
				"money": respData["money"],
				"hp": 0,
			}
			//先保存自己的信息
			GCache.Desk.insertPlayer(myself, true);
			//保存房间信息（可能存在玩家）
			GCache.Desk.onSaveLoginSuccess(respData);
			//toui:通知UI更新玩家信息
			EventManager.dispatch(DGZEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);

			//更新房间状态(准备)
			this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);

		}
	}

	/** override: 游戏房间登录失败 */
	protected receiveLoginRoomFail(event, respData) {
		super.receiveLoginRoomFail(event, respData);
		//tips:房间登录失败
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: DGZTxt.room_login_fail });
	}
	/** override:下发房间信息 */
	protected receiveRoomInfo(event, respData) {
		super.receiveRoomInfo(event, respData);
		if (respData) {
			GCache.Desk.updateRoomInfo(respData)
		}
	}
	/** override:server通知准备相关配置信息 */
	protected receiveReadyInfo(event, respData) {
		super.receiveReadyInfo(event, respData);
	}
	/** 显示匹配的相关界面和操作 */
	protected startShowMathChing(isReconn: boolean = false) {
		super.startShowMathChing();
		//toui:刷新级牌庄家显示
		EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER, true);
		//刷新抓分显示
		EventManager.dispatch(DGZEvent.GAME_CLEAR_SCORE);

		//清理玩家操作提示
		EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		EventManager.dispatch(DGZEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, null, false);
		//隐藏闹钟
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_HIDE);
		//停止所有计时
		this.StopCountTime();

        let money = 0;
        if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {

        } else {
            money = GCache.User.getUserGameGold(0);
        }

		//新增自己信息
		let userIntoGameInfo = GCache.User.getUserLoginInfoByIntoGame(GCache.Desk.getCurGameID());
		let myself = {
			"mid": GCache.User.getUserMid(),
			"seatid": 0,
			"userInfo": Encrypt.JsonEncode2(userIntoGameInfo),
			"money": money,
			"hp": 0,
		}
		//先保存自己的信息
		GCache.Desk.insertPlayer(myself, true);
		//toui:通知UI更新玩家界面
		EventManager.dispatch(DGZEvent.GAME_PLAYER_INTO);
		//toui:用户信息有更新
		EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

		if (isReconn == false) {
			if (GCache.User.isLoginSuccesed() == true && GCache.User.LoginRoomState == false) {
				//toui:通知ui显示匹配
				EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_MATCHING);
			}
		}

	}
	/** 显示准备的相关界面和操作 */
	protected startShowReady(param = null) {
		console.log("显示准备的相关界面和操作===>", param);
		super.startShowReady();
		//toui:刷新级牌庄家显示
		EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER, true);
		//刷新抓分显示
		EventManager.dispatch(DGZEvent.GAME_CLEAR_SCORE);
		//清理玩家操作提示
		EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		EventManager.dispatch(DGZEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, null, false);

		//隐藏闹钟
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_HIDE);
		//停止所有计时
		this.StopCountTime();

		if (this._isAutoReady) {//自动准备
			this._isAutoReady = false;
			super.reqPlayerReady();
			return;
		}
		//toui:通知ui显示准备
		EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_READY);
		if (param == null) {
			//开始准备倒计时
			this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.READY, GCache.Desk.readyTime);
		}
	}
	/** override:请求玩家请求准备 */
	protected reqPlayerReady(event) {

		if (GCache.Desk.getRoomStates() != GConstants.GameRoomState.STATUS_READY) {
			console.log("请求玩家请求准备 当前非准备状态 直接返回 不处理", GCache.Desk.getRoomStates())
			return;
		}

        if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {

        } else {
            if (GameRoomHelper.checkIsBankrupt(GCache.Desk.getCurGameID(), GCache.Desk.getCurLevelID()) == true) {//破产了,弹出破产界面
                console.log("请求玩家请求准备 : 破产了 弹出破产界面");
                // GameRoomHelper.checkIsBankruptAfterGameOver();
                //检查破产礼包
				this.onShowBankruptGift();
                // GameRoomHelper.checkShowBankruptView(GCache.Desk.getCurGameID(), GCache.Desk.getCurLevelID(), GCache.Desk.MoneyTypeID);
                return;
            }
        }
        
		//停止准备倒计时
		super.StopCountTime(DGZConstant.COUNT_TIME_TYPE.READY);

		if (GCache.User.LoginRoomState == false) {
			this._isAutoReady = true;
			this.reqEnterGameLogin();
		} else {
			super.reqPlayerReady();
		}
		//toui:隐藏玩家准备操作
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_REQ_READY);

	}
	/** override:广播:玩家准备 */
	protected receivePlayerReady(event, respData) {
		super.receivePlayerReady(event, respData);
		if (respData) {
			GCache.Desk.updatePlayerOnReady(respData["userId"], 1)
			//toui:通知UI玩家准备了
			EventManager.dispatch(DGZEvent.GAME_PLAYER_PREPARE, respData.userId);
			//toui:通知UI玩家刷新准备操作状态
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.REFRESH_READY)

		}
	}

	/** override:广播:玩家进入 */
	protected receivePlayerInto(event, respData) {
		super.receivePlayerInto(event, respData);
		if (respData) {
			if (!GCache.Desk) {
				return;
			}
			GCache.Desk.insertPlayer(respData)
			//toui:通知UI更新玩家界面
			EventManager.dispatch(DGZEvent.GAME_PLAYER_INTO);
            //toui:通知UI有人退出
			EventManager.dispatch(DGZEvent.GAME_PLAYER_ENTER, respData["userId"]);
			if (GCache.Desk.mySelfPlayer && respData["userId"] == GCache.Desk.mySelfPlayer.mid) {
				//toui:刷新级牌庄家显示
				EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
			}

		}
	}

	// 是否满人
	public isFullUser(){
		if(Utils.table_length(PlayerMgr.getInstance().playerList) == DGZConstant.DgzPlayerMaxNum){
			return true;
		}
		return false;
	}

	/** override:广播:玩家退出 */
	protected receivePlayerLogOut(event, respData) {

		super.receivePlayerLogOut(event, respData);
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"]
			}
			let playerObj = GCache.Desk.getPlayerByMID(packetInfo.mid);
			if (playerObj) {
				//tips:用户退出了房间
				let txt = Utils.string_format(DGZTxt.user_tips_out_room, playerObj["Player"].nickname);
				// EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt });
				console.log(txt);
			}
			//toui:通知UI有人退出
			EventManager.dispatch(DGZEvent.GAME_PLAYER_EXIT, packetInfo["mid"]);

			GCache.Desk.deletePlayerByMid(packetInfo.mid);
			
			//toui:通知UI玩家列表
			EventManager.dispatch(DGZEvent.GAME_PLAYER_INTO);

			GCache.Desk.isChangePlayer = true;

			//玩家退出本局重新有匹配了
			GCache.Desk.isHaveChangeTable = true;
			//toui:通知UI刷新准备操作按钮
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.REFRESH_READY);
		}
	}
	//开始显示退出成功
	protected startShowExitSuccess() {
		if (!GCache.Desk) {
			return;
		}
		this.stopScheduler(this._handlerExitSuccessToNext);

		// GCache.Desk.resertPlayer();
		GCache.Desk.removeOtherPlayers();

		//toui:通知UI更新玩家信息
		EventManager.dispatch(DGZEvent.GAME_PLAYER_INTO);

		let lastLastRoomStates = GCache.Desk.getLastLastRoomStates();

		let time = 0;
		if (lastLastRoomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
			time = DGZConstant.DgzTimeConfig.ChupaiToJieSuan;
			this._handlerExitSuccessToNext = this.addSchedulerOnce(time, () => {
				this.stopScheduler(this._handlerExitSuccessToNext);
				if (!GCache.Desk) {
					return;
				}
				if (!GCache.Desk.mySelfPlayer) {
					//更新房间状态
					this.updateCurGameState(GConstants.GameRoomState.STATUS_NORMAL);
				}
				//更新房间状态
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY, true);
			})
		} else {
			console.log("玩家退出 不执行结算延迟操作 ");
			if (!GCache.Desk) {
				return;
			}
			if (!GCache.Desk.mySelfPlayer) {
				//更新房间状态
				this.updateCurGameState(GConstants.GameRoomState.STATUS_NORMAL);
			}
			//更新房间状态
			this.updateCurGameState(GConstants.GameRoomState.STATUS_READY, true);
		}
		console.log("收到了退出成功的消息并开始对应展示===>RoomState:", GCache.Desk.getRoomStates(), "lastLastRoomState:", lastLastRoomStates, "CountTime:", time)

		//更新我的信息数据
		// this.refreshMySelfInfo();
	}


	/** 广播: 游戏 开始发牌 */
	receiveStartFaPai(event, respData) {
		this.dump(respData, "广播: 游戏 开始发牌==>");
		if (respData) {
			// GCache.Desk.dumpPlayers()
			GCache.Desk.resetGameData();

			GCache.Desk.isNewWheel = respData["newWheel"] == 1;
			//更新房间状态
			this.updateCurGameState(GConstants.GameRoomState.STATUS_START);
			GCache.PrivateData.updateCurRounds();
			//toui:隐藏玩家准备操作
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_REQ_READY);

            EventManager.dispatch(GameEvent.VIEW_BROADCAST_GAME_START,{});

			GCache.Desk.bankerLevel = respData["bankerLevel"];
			GCache.Desk.scorerLevel = respData["scorerLevel"];
			GCache.Desk.scorerScore = 0;
			GCache.Desk.bankerScore = 0;
			GCache.Desk.tritbuteCount = respData["tributeNum"];
			//设置庄家的本地座位号
			GCache.Desk.bankerLocalSeatID = respData["bankerSeatId"];
			//设置初始CardsMap
			let handlerCards = []
			if (respData["handCards"]) {
				for (let index = 0; index < respData["handCards"].length; index++) {
					let ServersCardKey = respData["handCards"][index];
					handlerCards.push(DGZPokerhHelper.key2Local(ServersCardKey))
				}
			}
			GCache.Desk.originalCardsMap = handlerCards
			//设置底牌Map
			let bottomCards = []
			if (respData["bottomCards"]) {
				for (let index = 0; index < respData["bottomCards"].length; index++) {
					let ServersCardKey = respData["bottomCards"][index];
					bottomCards.push(DGZPokerhHelper.key2Local(ServersCardKey))
				}
			}
			GCache.Desk.bottomCardsMap = bottomCards
			//设置当前游戏状态
			if (respData["newWheel"] == 1) {
				GCache.Desk.setGameStates(DGZConstant.GameStatus.GAME_STATUS_HOG);
			} else {
				GCache.Desk.setGameStates(DGZConstant.GameStatus.GAME_STATUS_ROB_MAIN);
			}
			this.dump(handlerCards, "手牌")
			this.dump(bottomCards, "底牌");
			let timeOut = this.addScheduler(0.5, () => {
				this.stopScheduler(timeOut);
				//清除准备手势
				EventManager.dispatch(DGZEvent.GAME_CLEAR_PREPARE);
				//toui:通知UI开始发牌
				EventManager.dispatch(DGZEvent.GAME_START_FAPAI, respData);
				//toui:通知UI刷新底部状态
				EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);
				//更新房间状态
				this.updateCurGameState(GConstants.GameRoomState.STATUS_PLAYING);

				if (GCache.Desk.bankerLocalSeatID != -1 && respData["newWheel"] != 1) {//庄家已定 只有改主
					// this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_GAIZHU);
					// toui:通知UI显示改主操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_GAIZHU);
				}
			})
		}
	}
	/** 广播: 系统抢亮(无人抢庄或抢主时) */
	receiveAutoRobMain(event, respData) {
		this.dump(respData, "系统抢亮(无人抢庄或抢主时)==>")

		if (respData) {
			//类型：0为抢庄 1为抢主
			let robBankType = respData["robBankType"]
			if (robBankType == 0) { //抢庄 
				let robBankInfo = {
					"rob_type": robBankType,
					"bankerSeatId": -1,
					"extractInfo": [],
				}
				let bankerLocalSeatID = GCache.Desk.getPlayerLocalSeatIDByServerID(respData["bankerSeatId"])
				//设置庄家的本地座位号
				GCache.Desk.bankerLocalSeatID = respData["bankerSeatId"];
				robBankInfo.bankerSeatId = GCache.Desk.bankerLocalSeatID

				//默认:玩家操作了抢庄
				GCache.Desk.optRobMain = true;

				for (let seatid in respData["cards"]) {
					if (Object.prototype.hasOwnProperty.call(respData["cards"], seatid)) {
						let tmp = {
							"seatid": GCache.Desk.getPlayerLocalSeatIDByServerID(seatid),
							"cardmap": DGZPokerhHelper.key2Local(respData["cards"][seatid])
						};
						robBankInfo.extractInfo.push(tmp)
						if (tmp.seatid == GCache.Desk.bankerLocalSeatID) {
							//设置主花色
							if (tmp.cardmap) {
								GCache.Desk.mainColor = tmp.cardmap[0]
							}

							let robInfo = {
								"localSeatID": GCache.Desk.bankerLocalSeatID,
								"card": [tmp.cardmap[0], GCache.Desk.bankerLevel],
								"num": 1,
							}
							GCache.Desk.addRobMainData(robInfo)
							GCache.Desk.isPlayerDoRobMain = false;
							let showCards = [];
							showCards.push(robInfo.card)
							let param = {
								seat: GCache.Desk.bankerLocalSeatID,  //亮主的本地座位号
								mapArray: showCards,                  //亮主显示的牌
							};
							//默认:玩家操作了抢庄
							GCache.Desk.optRobMain = true;
							//toui:通知UI抢庄成功
							EventManager.dispatch(DGZEvent.GAME_DO_BANK_SUCCESS, param, true, respData);
							//toui: 左上级牌花色
							EventManager.dispatch(DGZEvent.GAME_TIMEPANEL_MAINCARD, param.seat);
							//刷新级牌与庄家信息
							EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
							//toui:发牌完成
							EventManager.dispatch(DGZEvent.GAME_FINISH_FAPAI);
						}
					}
				}
			} else if (robBankType == 1) { //抢主
				console.log("系统改主");
				//tips: 系统随机改主提示
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { conten: DGZTxt.option_sys_gaizhu });
				let robInfo = {
					"num": 1,
					"card": DGZPokerhHelper.key2Local(respData["card"]),
					"localSeatID": GCache.Desk.bankerLocalSeatID,
				};
				//设置主花色
				if (robInfo.card) {
					GCache.Desk.mainColor = robInfo.card[0]
				}

				let lastRobInfo = GCache.Desk.getLastRobMainData();
				if (lastRobInfo) {
					let cardMap = lastRobInfo["card"];
					if (cardMap && cardMap[0] == DGZConstant.CardColor.JokerKing) {
						robInfo.localSeatID = lastRobInfo["localSeatID"]
					}
				}
				robInfo.card = [robInfo.card[0], GCache.Desk.bankerLevel]

				GCache.Desk.addRobMainData(robInfo)
				//默认:玩家操作了抢庄
				GCache.Desk.optRobMain = true;

				//关闭改主操作倒计时
				this.StopCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_GAIZHU);
				//toui：通知UI隐藏改主界面
				EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_GAIZHU);
				//toui: 左上级牌花色
				EventManager.dispatch(DGZEvent.GAME_TIMEPANEL_MAINCARD);
				//刷新级牌与庄家信息
				EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
				//toui:发牌完成
				EventManager.dispatch(DGZEvent.GAME_FINISH_FAPAI);
				//toui:显示改主牌
				EventManager.dispatch(DGZEvent.GAME_GAIZHU_CARD, robInfo);
				//tips:系统随机主花色
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_sys_gaizhu });
			}
		}
	}
	/** 请求:发牌完成(提示Server进行下一动作) */
	reqFaPaiFinish(event, respData) {
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_DEAL_FINISH,
			body: null,
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

	}
	/** 请求：玩家抢庄/亮 */
	reqPlayerDoBank(event) {
		let handlerCards = GCache.Desk.originalCardsMap
		let isHaveBigKing = false
		let robMap = null
		for (let index = 0; index < handlerCards.length; index++) {
			let cardsMap = handlerCards[index]
			if (cardsMap[0] == DGZConstant.CardColor.JokerKing && cardsMap[1] == 2) {
				isHaveBigKing = true
			}
			if (isHaveBigKing && cardsMap[0] != DGZConstant.CardColor.JokerKing) {
				robMap = cardsMap
				break
			}

		}
		if (!robMap) {
			//手牌中没有大王，不能抢亮
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_rob_error_no_king })
			return
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_HOG,
			body: DGZPokerhHelper.key2Server(robMap[0], robMap[1]),
		}
		//玩家操作了抢庄/亮
		GCache.Desk.optRobMain = true;
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
	}


	/** 广播:玩家抢/亮庄成功(提供庄家和花色信息) */
	receiveDoBankerSuccess(event, respData) {
		this.dump(respData, "玩家抢庄/亮主成功==>")
		if (respData) {
			//设置庄家的本地座位号
			GCache.Desk.bankerLocalSeatID = respData["bankerSeatId"];

			//设置主花色
			let cardMap = DGZPokerhHelper.key2Local(respData["card"]);
			if (cardMap) {
				GCache.Desk.mainColor = cardMap[0]
			}
			//亮主操作
			let showCards = [];
			showCards.push([DGZConstant.CardColor.JokerKing, 2]);
			showCards.push(cardMap);
			GCache.Desk.isPlayerDoRobMain = true;
			let param = {
				seat: GCache.Desk.bankerLocalSeatID,  //亮主的本地座位号
				mapArray: showCards,                  //亮主显示的牌
			};
			//默认:玩家操作了抢庄
			GCache.Desk.optRobMain = true;
			//toui:隐藏抢亮/庄操作
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_BANKED);
			//toui:通知抢亮/庄成功
			EventManager.dispatch(DGZEvent.GAME_DO_BANK_SUCCESS, param)
			//toui:左上级牌花色
			EventManager.dispatch(DGZEvent.GAME_TIMEPANEL_MAINCARD, param.seat);
			//toui:发牌完成
			EventManager.dispatch(DGZEvent.GAME_FINISH_FAPAI, true);
			//刷新级牌与庄家信息
			EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);

		}
	}
	/**
	 * 请求：玩家抢主(加固)或反主
	 * @param event 
	 * @param robMainType 玩家抢主(加固)或反主类型 详见 ROB_MAIN_TYPE 定义
	 * @returns 
	 */
	reqPlayerDoRobMain(event, robMainType) {
		robMainType = Utils.number_valueOf(robMainType, -1)
		if (robMainType == -1) {
			return
		}
		let cardMap = null;
		let cardValue = 0;
		let bankerLevel = GCache.Desk.bankerLevel
		switch (robMainType) {
			case DGZConstant.ROB_MAIN_TYPE.BigKing:
				cardMap = [DGZConstant.CardColor.JokerKing, 2];
				cardValue = 3;
				break;
			case DGZConstant.ROB_MAIN_TYPE.SmallKing:
				cardMap = [DGZConstant.CardColor.JokerKing, 1];
				cardValue = 3;
				break;
			case DGZConstant.ROB_MAIN_TYPE.Spades:
				cardMap = [DGZConstant.CardColor.BlackHeart, bankerLevel];
				break;
			case DGZConstant.ROB_MAIN_TYPE.Hearts:
				cardMap = [DGZConstant.CardColor.RedHeart, bankerLevel];
				break;
			case DGZConstant.ROB_MAIN_TYPE.Clubs:
				cardMap = [DGZConstant.CardColor.BlackFlower, bankerLevel];
				break;
			case DGZConstant.ROB_MAIN_TYPE.Diamonds:
				cardMap = [DGZConstant.CardColor.RedBlock, bankerLevel];
				break;
			default:
				break;
		}
		if (cardMap) {
			let lastRobInfo = GCache.Desk.getLastRobMainData();
			let card = (lastRobInfo == null ? [] : lastRobInfo["card"])
			let num = (lastRobInfo == null ? 0 : lastRobInfo["num"])
			if (cardValue == 0) {
				if (card[0] == DGZConstant.CardColor.JokerKing) {
					cardValue = 1;
				} else {
					cardValue = Utils.number_valueOf(num) + 1;
				}
			}
			if (cardValue > 0 && cardValue <= 3) {
				let param = {
					num: cardValue,
					card: DGZPokerhHelper.key2Server(cardMap[0], cardMap[1]),
				}
				let sendMsg = {
					cmd: DGZCMDHead.CLIENT_COMMAND_ROB_MAIN,
					body: param,
				}
				GCache.Desk.setRobMainServerCard(param.card);
				console.log("请求抢主：====》", param);
				EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

			}
		}
	}
	/** 广播:抢主成功 */
	receiveDoRobMainSuccess(event, respData) {
		this.dump(respData, "抢主成功==>")
		if (respData) {
			let robInfo = {
				"localSeatID": GCache.Desk.getPlayerLocalSeatIDByServerID(respData["seatid"]),
				"card": DGZPokerhHelper.key2Local(respData["serverCard"]),
				"num": Utils.number_valueOf(respData["num"]),
			}
			GCache.Desk.robMainCardNum = robInfo.num;
			//toui:发牌信息
			// EventManager.dispatch(DGZEvent.GAME_DEAL_HANDCARD_MAP);

			console.log(robInfo);
			if (robInfo.localSeatID != 0) {
			}
			if (DGZPokerhHelper.isLocalPokerLegal(robInfo.card[0], robInfo.card[1]) == false) {
				robInfo.card = DGZPokerhHelper.key2Local(GCache.Desk.getRobMainServerCard())
			}
			GCache.Desk.addRobMainData(robInfo);
			if (robInfo.card[0] != 0) {
				GCache.Desk.mainColor = robInfo.card[0];
			} else {
				alert("抢主花色有误")
			}
			console.log(robInfo, "改主")
			//默认:玩家操作了抢庄
			GCache.Desk.optRobMain = true;
			//停止改主操作倒计时
			this.StopCountTime();
			//toui:抢主
			EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_OPT_QIANGZHU, respData["localSeatID"]);
	
			//toui:通知UI更新手牌(无动作)
			EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD);
			//toui:左上级牌花色
			EventManager.dispatch(DGZEvent.GAME_TIMEPANEL_MAINCARD, robInfo["localSeatID"])
			//toui:刷新级牌与庄家信息
			EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
			if(robInfo.num >= 3) {
				//toui:发牌完成
				EventManager.dispatch(DGZEvent.GAME_FINISH_FAPAI, true);
				//toui:通知UI请求改主完成
				EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_GAIZHU);
			}
			//toui:显示改主牌
			EventManager.dispatch(DGZEvent.GAME_GAIZHU_CARD, robInfo);
		}
	}
	/** 请求:玩家请求对家改主 */
	reqPlayerDoRobMainChange(event) {
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_PARTNER_CHANGE_MAIN,
			body: null,
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

	}
	/** 广播:有玩家请求了对家改主 */
	receiveDoRobMainChange(event, respData) {
		this.dump(respData, "有玩家请求了对家改主==>")
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"],  //用户Mid
			}
			let localSeatID = GCache.Desk.getPlayerLocalSeatIDByMid(packetInfo.mid)
			if (localSeatID == 2) {
				//tips:对家请求我改主
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_other_need_self_gaizhu })
			}
		}
	}

	/** 请求:玩家扣底 */
	reqPlayerDoPlaceBase(event, needBaseCardsMap) {
		needBaseCardsMap = Utils.nullToDefault(needBaseCardsMap, [])

		let serverCards = []
		for (let index = 0; index < needBaseCardsMap.length; index++) {
			if (needBaseCardsMap[index] && needBaseCardsMap[index]?.length == 2 && needBaseCardsMap[index][0] != 0 && needBaseCardsMap[index][1] != 0) {
				let serverKey = DGZPokerhHelper.key2Server(needBaseCardsMap[index][0], needBaseCardsMap[index][1])
				if (serverKey) {
					serverCards.push(serverKey)
				}
			}
		}
		if (serverCards.length < 6) {
			let txt = Utils.string_format(DGZTxt.option_placeBase_card_not_enough, 6 - serverCards.length)
			//扣底的牌不够
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return
		} else if (serverCards.length > 6) {
			let txt = DGZTxt.option_placeBase_card_too_maney
			//扣底的牌太多
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIETN_COMMAND_PLACE_BASE,
			body: { cards: serverCards },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

	}
	/** 广播:扣底完成(为兼容超时系统自动扣底) */
	receivePlayerPlaceBase(event, respData) {
		this.dump(respData, "扣底完成(为兼容超时系统自动扣底)==>");
		if (respData) {
			let packetInfo = {
				"cards": respData["cards"]   //扣底的牌
			}
			let flickerIndex = [];  //存放底牌索引的数组
			let bottomCardsMap = [];
			let isHaveJoker = false;

			for (let index = 0; index < packetInfo.cards.length; index++) {
				let cardKey = packetInfo.cards[index];
				let cardMap = DGZPokerhHelper.key2Local(cardKey);
				if (cardMap) {
					bottomCardsMap.push(cardMap);
					if (cardMap[0] == DGZConstant.CardColor.JokerKing) {
						isHaveJoker = true;
						flickerIndex.push(bottomCardsMap.length - 1);
					}
				}
			}
			GCache.Desk.bottomCardsMap = bottomCardsMap
			//庄家id
			let bankerSeatId = GCache.Desk.bankerLocalSeatID
			let data = {
				mapArray: [].concat(GCache.Desk.bottomCardsMap), //存放底牌索引的数组
				faceType: 1,
			}
			if (isHaveJoker) {//有大小王

			}
			if (bankerSeatId == 0) {//我是庄家则移除手牌中的底牌
				let bottomCards = GCache.Desk.bottomCardsMap
				this.dump(GCache.Desk.originalCardsMap)
				for (let i = 0; i < bottomCards.length; i++) {
					let bottomCard = bottomCards[i];
					let handerCards = GCache.Desk.originalCardsMap
					for (let m = 0; m < handerCards.length; m++) {
						if (bottomCard[0] == handerCards[m][0] && bottomCard[1] == handerCards[m][1]) {
							handerCards.splice(m, 1)
							break;
						}
					}
					GCache.Desk.originalCardsMap = handerCards
				}
				this.dump(GCache.Desk.originalCardsMap)

				//toui:通知UI刷新手牌
				EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, data);

			}
			//toui:隐藏扣底界面
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_KOUDI)
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE)
			//toui:手牌可操作
			EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_ISCLICK, true);
	
			//toui:通知UI更新手牌(无动作)
			EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD);
			//toui:刷新级牌庄家显示
			EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
		}
	}
	/** 广播:扣底错误 */
	receivePlayerPlaceBaseError(event, respData) {
		this.dump(respData, "扣底错误==>");
		if (respData) {
			let packetInfo = {
				"errorCode": respData["errorCode"],  //错误码
			}
			//扣底错误
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeBase_error });
		}
	}

	/** 广播：扣王进度 */
	receiveCtrlPlaceKing(event, respData) {
		this.dump(respData, "扣王进度==>");
		if (respData) {
			let placeKingInfo = {
				"seatid": GCache.Desk.getPlayerLocalSeatIDByServerID(respData["seatid"]),  //本地座位号
				"opeCode": respData["opeCode"],
				"playerState": respData["playerState"],
			}
			let tips = null;
			let isShow = true;
			switch (placeKingInfo.opeCode) {
				case DGZConstant.PlaceKingOpeCode.SELF_NOT_PLACE_KING_NEW: //玩家不扣王
					console.log("SELF_NOT_PLACE_KING_NEW", 9)
					EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, respData.seatid);
					isShow = false
					break;

				case DGZConstant.PlaceKingOpeCode.SELF_SHOULD_PLACE_KING_SECOND: //请求对家扣王
					let seat = null;
					if (placeKingInfo["seatid"] == 0) {
						seat = 2;
					} else if (placeKingInfo["seatid"] == 1) {
						seat = 3;
					}
					else if (placeKingInfo["seatid"] == 2) {
						seat = 0;
					}
					else if (placeKingInfo["seatid"] == 3) {
						seat = 1;
					}
					//toui:扣令
					EventManager.dispatch(DGZEvent.GAME_OTHER_OPT, 0, seat, false);
					tips = null;
					break;
				case DGZConstant.PlaceKingOpeCode.PARTNER_SHOULD_PLACE_KING_NEW: //收到对家让自己扣王;
					break;
				case DGZConstant.PlaceKingOpeCode.PARTNER_REQUEST_SELF_PLACE_KING: //玩家被对家要求扣王，用于让其他玩家取消玩家不扣的状态显示

					tips = null;
					break;
				case DGZConstant.PlaceKingOpeCode.SELF_SHOULD_PLACE_KING_NEW: //玩家自己扣王
					tips = null;
					break;


				case DGZConstant.PlaceKingOpeCode.USER_PLACE_KING_COMPLETE: //扣王完成
					console.log("USER_PLACE_KING_COMPLETE", 17)
					EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, placeKingInfo.seatid, false)

					break;


				default:
					break;
			}
			if (tips) {
				//toui:显示操作提示
				EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, tips, placeKingInfo.seatid, isShow);
			}
		}
	}
	/**
	 * 请求：玩家提醒改变扣王进度
	 * @param event 
	 * @param opeCode 扣王操作码详见 PlaceKingOpeCode
	 * @returns 
	 */
	reqReminderPlaceKing(event, opeCode: number) {
		if (Utils.isNull(opeCode)) {
			return
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_CONTROL_PLACE_KING,
			body: {
				opeCode: opeCode,
			},
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
	}
	/** 请求:玩家扣王 */
	reqPlayerDoPlaceKing(event, needKingCardsMap) {
		if (Utils.isNull(needKingCardsMap) || needKingCardsMap?.length == 0) {
			//请先选择要扣的王
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_no_cards })
			return
		}
		let isAllJoker = true;  //是否全是大小王
		let bigJokerNum = 0;    //大王数量
		let littleJokerNum = 0; //小王数量
		for (let index = 0; index < needKingCardsMap.length; index++) {
			let card = needKingCardsMap[index];
			if (card) {
				if (card[0] != DGZConstant.CardColor.JokerKing) {
					isAllJoker = false;
					break;
				} else {
					if (card[1] == 1) {
						littleJokerNum = littleJokerNum + 1
					} else {
						bigJokerNum = bigJokerNum + 1
					}
				}
			}
		}
		if (!isAllJoker) {
			//选的牌中，有非王的牌
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_have_normal_card })
			return
		}
		let handCardMap = GCache.Desk.originalCardsMap;  //手牌
		let mainColor = GCache.Desk.mainColor;           //主花色
		let bankLevel = GCache.Desk.bankerLevel;         //庄家级别

		let sortCardsList = DGZPokerhHelper.SortCards(handCardMap, mainColor, bankLevel)
		if (littleJokerNum > 0 && bigJokerNum != sortCardsList["JokerKingNum"]["Big"]) {
			//需要把大王扣完，才能扣小王
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_have_bigJoker_card })
			return
		}
		let serverCards = DGZPokerhHelper.keyLocalMap2ServerMap(needKingCardsMap)
		if (!serverCards) {
			return
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_PLACE_KING_NEW,
			body: { cards: serverCards },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

	}
	/** 广播:玩家扣王了 */
	receivePlayerPlaceKing(event, respData) {
		this.dump(respData, "玩家扣王了==>");
		if (respData) {
			//设置本轮玩家扣王
			GCache.Desk.isPlayerKouWang = true;
			let packetInfo = {
				"seatid": GCache.Desk.getPlayerLocalSeatIDByServerID(respData["seatid"]),  //本地座位号
				"userCards": respData["userCards"],  //玩家扣王所用的牌
				"baseCards": respData["baseCards"]   //底牌替换所用的牌
			}
			let userRemoveMap = []; //玩家需要移除的牌
			let baseRemoveMap = []; //被移除的底牌
			for (let index = 0; index < packetInfo.baseCards.length; index++) {
				let localCardMap = DGZPokerhHelper.key2Local(packetInfo.baseCards[index]);
				if (localCardMap && localCardMap[0] != 0 && localCardMap[1] != 0) {
					baseRemoveMap.push(localCardMap)
					let bottomCardsMap = GCache.Desk.bottomCardsMap
					for (let i = 0; i < bottomCardsMap.length; i++) {
						if (localCardMap[0] == bottomCardsMap[i][0] && localCardMap[1] == bottomCardsMap[i][1]) {
							bottomCardsMap.splice(i, 1);
							GCache.Desk.bottomCardsMap = bottomCardsMap;
							break;
						}

					}
				}
			}

			let flickerIndex = [];  //存放底牌索引的数组
			let bottomCardsMap = GCache.Desk.bottomCardsMap
			for (let index = 0; index < packetInfo.userCards.length; index++) {
				let cardKey = packetInfo.userCards[index];
				let cardMap = DGZPokerhHelper.key2Local(cardKey);
				if (cardMap) {
					userRemoveMap.push(cardMap);
					bottomCardsMap.push([].concat(cardMap));
					flickerIndex.push(bottomCardsMap.length - 1);
				}
			}
			GCache.Desk.bottomCardsMap = bottomCardsMap

			//需要处理自己的手牌
			if (packetInfo.seatid == 0) {
				let originalMap = GCache.Desk.originalCardsMap;
				userRemoveMap.forEach((cardMap, index) => {
					for (let index = 0; index < originalMap.length; index++) {
						if (cardMap[0] == originalMap[index][0] && cardMap[1] == originalMap[index][1]) {
							originalMap.splice(index, 1);
							break;
						}
					}
				})
				for (let index = 0; index < baseRemoveMap.length; index++) {
					let cardMap = baseRemoveMap[index];
					if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
						originalMap.push(cardMap)
					}

				}
				GCache.Desk.originalCardsMap = originalMap;
				//toui:移除手牌、插入手牌
				EventManager.dispatch(DGZEvent.GAME_DO_PLACE_KING_MYSELF)
			}
			let data = {
				mapArray: [].concat(GCache.Desk.bottomCardsMap), //存放底牌索引的数组
				faceType: 1,
			}

			if (packetInfo["seatid"] == 0) {

				//toui:刷新手牌
				EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD);
				EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE);
				//toui：在屏幕中间显示牌的信息
				// 自己是庄家才更新底牌显示
				if(GCache.Desk.bankerLocalSeatID == 0) {
					EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data);
					let time = this.addScheduler(2, () => {
						this.stopScheduler(time);
						EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
					})
				}
			}
			//扣令
			EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_OPT_KOULING, packetInfo["seatid"]);
		}
	}
	/** 广播:扣王错误 */
	receivePlaceKingError(event, respData) {
		this.dump(respData, "扣王错误==>")
		if (respData) {
			let packetInfo = {
				"errorCode": respData["errorCode"],  //错误码
			}
			if (packetInfo.errorCode == 0) {
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_error })
			} else {
				//toui:弹出退出弹窗
			}
		}
	}

	/** 广播:提醒进贡方进贡 */
	receivePlayerTribute(event, respData) {
		this.dump(respData, "提醒进贡方进贡==>")
		if (respData) {
			let packetInfo = {
				"seatid": GCache.Desk.getPlayerLocalSeatIDByServerID(respData["seatid"]),  //提示的进贡方本地座位号
				"num": respData["num"],       //进贡张数
				"code": respData["code"],     //暴动信息
			}

			let timeoutConf = GCache.Desk.getRoomTimeOutConf()
			let tributeOutTime = timeoutConf["tributeTimeOut"]

			let data = {
				"seatid": packetInfo.seatid,
				"leftTime": tributeOutTime,
				"num": packetInfo.num
			}
			//开始操作倒计时
			this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_JINGGONG);
			//toui:通知UI显示进贡的相关操作(其他人进贡显示倒计时和提示 自己则显示倒计时和操作)
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_TRIBUTE, data)
		}
	}
	/** 广播:提醒吃贡方返回相同数量的牌 */
	receivePlayerTributeReturn(event, respData) {
		this.dump(respData, "提醒吃贡方返回相同数量的牌==>")
		if (respData) {
			let packetInfo = {
				"seatid": GCache.Desk.getPlayerLocalSeatIDByServerID(respData["seatid"]),  //提示的吃贡方本地座位号
				"num": respData["num"],       //吃贡张数
			}

			let timeoutConf = GCache.Desk.getRoomTimeOutConf()
			let tributeOutTime = timeoutConf["tributeTimeOut"]

			let data = {
				"seatid": packetInfo.seatid,
				"leftTime": tributeOutTime,
				"num": packetInfo.num
			}
			//开始操作倒计时
			this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_FANGONG);
			//toui:通知UI显示吃贡的相关操作(其他人吃贡显示倒计时和提示 自己则显示倒计时和操作)
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_EAT_TRIBUTE, data)
		}
	}

	/**请求：玩家请求进贡 */
	reqPlayerDoTribute(event, cardsMap) {
		cardsMap = Utils.nullToDefault(cardsMap, [])
		let serverCards = []
		let localCards = []
		for (let index = 0; index < cardsMap.length; index++) {
			if (cardsMap[index] && cardsMap[index]?.length == 2 && cardsMap[index][0] != 0 && cardsMap[index][1] != 0) {
				let serverKey = DGZPokerhHelper.key2Server(cardsMap[index][0], cardsMap[index][1])
				if (serverKey) {
					localCards.push(cardsMap[index])
					serverCards.push(serverKey)
				}
			}
		}
		let txt = null
		if (serverCards.length < GCache.Desk.tritbuteCount) {
			//选少了 您需要进贡{0}张牌，请再选{1}张
			txt = Utils.string_format(DGZTxt.option_tribute_too_little_cards, GCache.Desk.tritbuteCount, GCache.Desk.tritbuteCount - serverCards.length)
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
		} else if (serverCards.length > GCache.Desk.tritbuteCount) {
			//选多了 您需要进贡{0}张牌，请放下{1}张
			txt = Utils.string_format(DGZTxt.option_tribute_too_many_cards, GCache.Desk.tritbuteCount, serverCards.length - GCache.Desk.tritbuteCount)
		}
		if (txt) {
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return;
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_TRIBUTE,
			body: { cards: serverCards },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
	}
	/** 广播:有玩家进贡 */
	receivePlayerDoTribute(event, respData) {
		this.dump(respData, "玩家进贡/吃贡/超时通知==>")
		if (respData) {
			let packetInfo = {
				"oneMid": respData["oneMid"],
				"oneOpeCode": respData["oneOpeCode"],       //操作类型(兼容超时)
				"otherMid": respData["otherMid"],
				"otherOpeCode": respData["otherOpeCode"],
				"cardNum": respData["cardNum"],           //牌数目
				"cards": respData["cards"]
			}
			//操作的手牌列表
			let optCardsMap = [];
			for (let i = 0; i < packetInfo.cards.length; i++) {
				let serverKey = packetInfo.cards[i];
				let localCardMap = DGZPokerhHelper.key2Local(serverKey);
				if (localCardMap && localCardMap[0] != 0 && localCardMap[1] != 0) {
					optCardsMap.push(localCardMap)
				}
			}
			if (GCache.Desk.tributeCards.length == 0) {//进贡结束
				GCache.Desk.tributeCards = optCardsMap
				//toui：进贡完成
				EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_TRIBUTE);
			} else if (GCache.Desk.returnCards.length == 0) {//返还手牌结束
				GCache.Desk.returnCards = optCardsMap
				//toui：反贡完成
				EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_EAT_TRIBUTE);
				//tips:返还手牌结束
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_return_card_over })
			}
			let oneLocalSeatID = GCache.Desk.getPlayerLocalSeatIDByMid(packetInfo.oneMid)
			let otherLocalSeatID = GCache.Desk.getPlayerLocalSeatIDByMid(packetInfo.otherMid)

			if (oneLocalSeatID == 0) {
				if (packetInfo.oneOpeCode == DGZConstant.DgzTributeOpeInfo.TRIBUTE_CARDS_INSERT) {
					//增加手牌
					for (let i = 0; i < optCardsMap.length; i++) {
						GCache.Desk.originalCardsMap.push([].concat(optCardsMap[i]))
					}
				} else if (packetInfo.oneOpeCode == DGZConstant.DgzTributeOpeInfo.TRIBUTE_CARDS_DELETE) {
					//删除手牌
					for (let i = 0; i < optCardsMap.length; i++) {
						let handlerCards = GCache.Desk.originalCardsMap;
						for (let m = 0; m < handlerCards.length; m++) {
							if (optCardsMap[i][0] == handlerCards[m][0] && optCardsMap[i][1] == handlerCards[m][1]) {
								handlerCards.splice(m, 1);
								break;
							}
						}
						GCache.Desk.originalCardsMap = handlerCards;
					}
				}
			} else if (otherLocalSeatID == 0) {
				if (packetInfo.otherOpeCode == DGZConstant.DgzTributeOpeInfo.TRIBUTE_CARDS_INSERT) {
					//增加手牌
					for (let i = 0; i < optCardsMap.length; i++) {
						GCache.Desk.originalCardsMap.push([].concat(optCardsMap[i]))
					}
				} else if (packetInfo.otherOpeCode == DGZConstant.DgzTributeOpeInfo.TRIBUTE_CARDS_DELETE) {
					//删除手牌
					for (let i = 0; i < optCardsMap.length; i++) {
						let handlerCards = GCache.Desk.originalCardsMap;
						for (let m = 0; m < handlerCards.length; m++) {
							if (optCardsMap[i][0] == handlerCards[m][0] && optCardsMap[i][1] == handlerCards[m][1]) {
								handlerCards.splice(m, 1);
								break;
							}
						}
						GCache.Desk.originalCardsMap = handlerCards;
					}
				}
			}
			if (otherLocalSeatID == 0 || oneLocalSeatID == 0) {
				//手牌刷新
				EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD);
			}
			let data = {
				mapArray: optCardsMap,
				faceType: 1,
			}
			//toui:显示进贡（反贡）牌
			EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data)
		}
	}
	/** 广播: 进贡错误 */
	receivePlayerDoTributeError(event, respData) {
		this.dump(respData, "进贡错误==>")
		if (respData) {
			let packetInfo = {
				"errorCode": respData["errorCode"],  //错误码
			}
			let tributeCards = GCache.Desk.tributeCards;
			let isTribute = true;
			let optType = null;
			if (tributeCards.length == 0) {//进贡
				isTribute = true;
				optType = DGZConstant.OPT_STATE.START_TRIBUTE;
			} else { //吃贡
				isTribute = false;
				optType = DGZConstant.OPT_STATE.START_EAT_TRIBUTE;
			}
			let txt = null;
			if (packetInfo.errorCode == DGZConstant.ErrCode.CARD_NUM_ERROR) {
				//牌的数量不正确
				txt = Utils.string_format(DGZTxt.option_tribute_error_notTrueCardsNum, isTribute == true ? "进贡" : "返还")
			} else if (packetInfo.errorCode == DGZConstant.ErrCode.RULES_ERROR || packetInfo.errorCode == DGZConstant.ErrCode.CARD_TYPE_ERROR) {
				if (isTribute == true) {
					//进贡的牌型不正确，请选择最大的手牌
					txt = DGZTxt.option_tribute_error_card_type
				} else {
					//返还的牌型不正确，不能返还分牌
					txt = DGZTxt.option_tribute_return_error_card_type
				}
			}
			if (txt) {
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			}
			//toui:通知UI显示进贡或者吃贡操作(不对倒计时进行额外操作)
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, optType, { error: true })
		}
	}
	/** 广播:进贡方选择暴动成功 */
	receivePlayerDoRioTributeSuccess(event, respData) {
		this.dump(respData, "进贡方选择暴动成功==>")
		if (respData) {
			GCache.Desk.isBaoDong = true;
			//tips:暴动
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_baodong })
			//toui:刷新底部ui 并播放暴动动画
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE, true)
		}
	}

	/** 广播:阶段信息(客户端根据阶段信息执行不同的操作 只发开始) */
	receiveGameStateInfo(event, respData) {
		// this.dump(respData, "阶段信息(客户端根据阶段信息执行不同的操作)==>")
		if (respData) {
			let packetInfo = {
				"gameStatus": respData["gameStatus"],
			}
			let lastGameState = GCache.Desk.getGameStates()
			let gameStatus = packetInfo.gameStatus
			GCache.Desk.setGameStates(gameStatus)
			this.print(`游戏状态广播: 【Last】${DGZConstant.GameStatusDesc[lastGameState]} 【Next】${DGZConstant.GameStatusDesc[gameStatus]} `)

			let timeoutConf = GCache.Desk.getRoomTimeOutConf()

			switch (gameStatus) {
				case DGZConstant.GameStatus.GAME_STATUS_STOP://结束状态
					//清理手牌
					EventManager.dispatch(DGZEvent.GAME_CLEAR_OUTCARD)
					break;
				case DGZConstant.GameStatus.GAME_STATUS_READY_START://干锅
					GCache.Desk.isGanGuo = true
					//toui:通知UI刷新底部状态
					EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);
					break;

				case DGZConstant.GameStatus.GAME_STATUS_HOG://抢庄状态
					break;

				case DGZConstant.GameStatus.GAME_STATUS_ROB_MAIN://抢主状态（包括反主、加固）
					break;

				case DGZConstant.GameStatus.GAME_STATUS_TRIBUTE://进贡状态
					break;
				case DGZConstant.GameStatus.GAME_STATUS_PLACE_BASE://扣底状态
					let mainColor = GCache.Desk.mainColor;
					let bankerCardLevel = GCache.Desk.bankerLevel;
					let _bottomMap = GCache.Desk.bottomCardsMap;
					let originalMap = GCache.Desk.originalCardsMap;
					let sortCardsObj = DGZPokerhHelper.SortCards(originalMap, mainColor, bankerCardLevel);

					let data = {
						bottomMap: [].concat(_bottomMap),         //底牌
						handlerCards: sortCardsObj["SortCards"],  //排序后的手牌
						leftTime: timeoutConf["placeBaseTimeOut"] //扣底超时时间
					}
					let bankerLocalSeatID = GCache.Desk.bankerLocalSeatID;
					//开始操作倒计时
					this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_KOUDI);

					let optTime = 0;
					if (lastGameState == DGZConstant.GameStatus.GAME_STATUS_TRIBUTE) {
						optTime = DGZConstant.DgzTimeConfig.FanGongToKouDi;
					}
					if (lastGameState == DGZConstant.GameStatus.GAME_STATUS_HOG && GCache.Desk.isPlayerDoRobMain == false) {
						optTime = DGZConstant.DgzTimeConfig.LiangzhuToKouDi;
					}
					let timeout = this.addScheduler(optTime, () => {
						this.stopScheduler(timeout);
						if (bankerLocalSeatID == 0) {
							for (let i = 0; i < _bottomMap.length; i++) {
								originalMap.push(_bottomMap[i]);
							}
							GCache.Desk.originalCardsMap = originalMap;
							GCache.Desk.bottomCardsMap = [];
							EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
							//toui:显示扣底界面
							EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_KOUDI, data)
						} else {
							if (lastGameState == DGZConstant.GameStatus.GAME_STATUS_TRIBUTE) {
								let data = {
									"mapArray": GCache.Desk.bottomCardsMap,
								}
								//toui:屏幕中间显示底牌
								EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data)
							}
							//toui:庄家正在扣底
							EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_PLAYER_KOUDI);
						}
					})
					let time = this.addScheduler(optTime + 2, () => {
						this.stopScheduler(time);
						//toui:清理展示牌
						EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
					})
					break;
				case DGZConstant.GameStatus.GAME_STATUS_PLACE_KING://扣王状态	
					//toui:清理展示牌
					EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
					let kouwangTimeout = this.addScheduler(DGZConstant.DgzTimeConfig.KouDiToKouWang, () => {
						this.stopScheduler(kouwangTimeout);
						let param = {
							"mapArray": GCache.Desk.bottomCardsMap,
						}
						//开始操作倒计时
						this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_KOUWANG);
						//toui:开始扣王
						EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_KOUWANG)
						//toui:屏幕中间显示牌背
						EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, param, true)
					})
					break;
				case DGZConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS://玩家出牌
					GCache.Desk.isCurRoundOutCard = false;
					if (lastGameState == DGZConstant.GameStatus.GAME_STATUS_PLACE_KING) {//扣王结束
						//隐藏扣王状态不扣了标识
						EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, null, false);
						//toui:隐藏扣王
						EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_KOUWANG)
						//toui:隐藏玩家操作提示
						EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_HIDE);
					}
					//toui:清理展示牌
					EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
					GCache.Desk.curOptSeat = GCache.Desk.bankerLocalSeatID;

					let timeOutConf = GCache.Desk.getRoomTimeOutConf()
					let outCardTimeOut = timeOutConf["outCardTimeOut"]

					let outCardData = {
						seatid: GCache.Desk.curOptSeat,
						canThrow: false,
						leftTime: outCardTimeOut,
						isNewTurn: true,
					}
					//toui:通知UI刷新底部状态
					EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE)
					//开始操作计时
					this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD);
					//toui:开始出牌
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI, outCardData)

					break;
				default:
					break;
			}
		}
	}
	/** 游戏真正开始了 */
	receiveGameRealStart(event, respData) {
		this.dump(respData, "游戏真正开始了 先将牌桌整理下==>")
		//toui:隐藏玩家准备操作
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_REQ_READY);
		//toui:隐藏玩家抢主操作
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_QIANGZHU);
		//toui:隐藏玩家抢主操作
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_GAIZHU);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, null, false)
		//toui:游戏真正开始了 将牌桌整理下(刷新主牌 底牌 分数 隐藏准备状态)
		//toui:清理手牌
		EventManager.dispatch(DGZEvent.GAME_CLEAR_OUTCARD);
		EventManager.dispatch(DGZEvent.GAME_REAL_START);
		//toui:刷新抓分
		EventManager.dispatch(DGZEvent.GAME_CLEAR_SCORE);
	}
	/**
	 * 请求:玩家出牌
	 * @param event 
	 * @param outCardsMap 选择的队列 [[花色，牌值],...]
	 * @param outCardState 出牌状态0/1/2
	 * @returns 
	 */
	reqPlayerDoOutCards(event, outCardsMap, outCardState) {
		outCardsMap = Utils.nullToDefault(outCardsMap, [])
		outCardState = Utils.number_valueOf(outCardState)
		let serverCards = []
		let localCards = []
		for (let index = 0; index < outCardsMap.length; index++) {
			if (outCardsMap[index] && outCardsMap[index]?.length == 2 && outCardsMap[index][0] != 0 && outCardsMap[index][1] != 0) {
				let serverKey = DGZPokerhHelper.key2Server(outCardsMap[index][0], outCardsMap[index][1])
				if (serverKey) {
					localCards.push(outCardsMap[index])
					serverCards.push(serverKey)
				}
			}
		}
		let txt = DGZTxt.option_outcard_no_cards
		if (serverCards.length < 1) {
			//请选择要出的牌
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return
		}
		let handCardMap = GCache.Desk.originalCardsMap;
		let firstCards = GCache.Desk.curFirstOutCardMap;
		let mainColor = GCache.Desk.mainColor;
		let cardLevel = GCache.Desk.bankerLevel;
		let isStrong = GCache.Desk.isHuoBang == false;

		if (DGZPokerhHelper.CheckOutCard(localCards, handCardMap, firstCards, mainColor, cardLevel, isStrong) == false) {
			txt = DGZTxt.option_outcard_not_true_cards
			//选牌不规范
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			//toui:刷新手牌为未选中
			EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
			return
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_OUT_CARD,
			body: { cards: serverCards, state: outCardState },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
		//toui:通知UI请求出牌完成
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHUPAI)

	}
	/** 请求：玩家甩牌 */
	reqPlayerDoShuaiCards(event) {
		let handerCardsMap = GCache.Desk.originalCardsMap;
		let serverCards = [];
		let localCards = [];
		for (let index = 0; index < handerCardsMap.length; index++) {
			let serverKey = DGZPokerhHelper.key2Server(handerCardsMap[index][0], handerCardsMap[index][1])
			if (serverKey) {
				localCards.push(handerCardsMap[index])
				serverCards.push(serverKey)
			}
		}
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_OUT_CARD_SHUAIPAI,
			body: { cards: serverCards },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
		//toui:通知UI请求甩牌完成
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHUPAI)
	}

	/** 广播:有玩家出牌 */
	receivePlayerOutCards(event, respData) {
		this.dump(respData, "有玩家出牌了==>")
		if (respData) {
			let packetInfo = {
				mid: respData["mid"],         //出牌者的mid
				cards: respData["cards"],     //出的牌
				isThrow: respData["isThrow"] == 1, //打出的牌是否甩牌 1:true 0:false
				state: respData["state"]
			}

			let playerObj = GCache.Desk.getPlayerByMID(packetInfo.mid)

			if (!playerObj) {
				console.error(`数据有误,找不到玩家 mid =${packetInfo.mid}`)
				this.dump(packetInfo)
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.room_playe_err })
				return
			}

			//当前出牌玩家的本地座位号
			let seatid = playerObj["Player"].seatID
			//当前出牌的队列
			let cardsMap = []
			for (let i = 0; i < packetInfo.cards.length; i++) {
				let localCard = DGZPokerhHelper.key2Local(packetInfo.cards[i])
				if (localCard) {
					cardsMap.push(localCard)
				}
			}

			//设置首轮出牌标志(每一圈的首轮出牌)
			let firstOutCards = GCache.Desk.curFirstOutCardMap;
			if (Utils.table_isEmpty(firstOutCards)) {
				GCache.Desk.curFirstOutCardMap = cardsMap;
				//此处要清理出的牌
			}
			//是否结束
			let isFinally = false;
			if (seatid == 0) {
				GCache.Desk.isCurRoundOutCard = true;
				let originalCardsMap = GCache.Desk.originalCardsMap;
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
						//此处要请求重连
						return;
					}
				}
				GCache.Desk.originalCardsMap = originalCardsMap
				if (originalCardsMap.length == 0) {
					isFinally = true;
				}
			}
			//记录出牌
			let outCardData = {
				mid: packetInfo.mid,
				seatid: seatid,
				cardsMap: [].concat(cardsMap),
				outState: packetInfo.state
			};
			let isAddMax =  GCache.Desk.addOutCardMap(outCardData)

			outCardData["isAddMax"] = isAddMax;
			
			//toui:通知UI请求出牌完成
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHUPAI)

			//toui:通知UI有人出牌了
			EventManager.dispatch(DGZEvent.GAME_PLAYER_OUT_CARDS, outCardData)

			if (packetInfo["isThrow"] == true) {
				//toui:通知ui显示操作提示(甩牌)
				EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_OPT_SHUAI);
			}

			if (GCache.Desk.getLastOutCardData().length == 4) {
				//toui:通知UI刷新底部状态
				EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE)
			}
			let laseOutCardsMap = GCache.Desk.getLastOutCardData()
			if (laseOutCardsMap.length < 4) {
				let nextPlayer = GCache.Desk.getNextPlayerBySeatID(seatid);
				if (nextPlayer) {
					GCache.Desk.curOptSeat = nextPlayer.seatID

					let timeOutConf = GCache.Desk.getRoomTimeOutConf()
					let outCardTimeOut = timeOutConf["outCardTimeOut"]

					let nextOutCardData = {
						seatid: GCache.Desk.curOptSeat,
						canThrow: false,
						leftTime: outCardTimeOut,
						isNewTurn: false,
					}
					//开始操作计时
					this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD);
					//toui:通知UI下一位玩家出牌
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI, nextOutCardData)
				}
			}
			//即将结束 刷新托管状态
			if (isFinally == true) {
				GCache.Desk.curOptSeat = -1
			}
		}
	}
	/** 广播:玩家出牌错误 */
	receivePlayerOutCardsError(event, respData) {
		this.dump(respData, "玩家出牌错误 ==>")
		if (respData) {
			//tips:当前出牌不符合规则
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_outcard_resp_fail })
			//toui:通知UI玩家出牌错误
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI_ERROR)
			//toui:刷新手牌为未选中
			EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
		}
	}
	/** 广播：玩家得分更新 */
	receivePlayerScoreUpdate(event, respData) {
		this.dump(respData, "玩家得分更新==>")
		if (respData) {
			let packetInfo = {
				"seatid": GCache.Desk.getPlayerLocalSeatIDByServerID(respData["seatid"]),  //得分者的本地座位号 即出牌最大者
				"camp": respData["camp"],      //得分者所属的一方 0为庄家方 1为抓分方
				"score": respData["score"],    //得分者所得的分数
				"cards": respData["cards"],    //记录的分牌
				"canThrow": respData["canThrow"] == 1,  //能否甩牌 1:true 0:false
			}
			let localCards = []
			for (let index = 0; index < packetInfo.cards.length; index++) {
				let cardMap = DGZPokerhHelper.key2Local(packetInfo.cards[index])
				if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
					localCards.push(cardMap)
				}
			}
			GCache.Desk.isCurRoundOutCard = false;
			GCache.Desk.curFirstOutCardMap = [];

			let lastScore = GCache.Desk.scorerScore;
			let uiData = {
				scorerLastScore: lastScore,
				scorerCurScore: packetInfo.score,
				scoreCamp: packetInfo.camp,
				scoreCards: [].concat(localCards),
				isShowPrevBtn: true,
			}
			if (packetInfo.camp == 1) {
				GCache.Desk.scorerScore = lastScore + packetInfo.score
				uiData.scorerCurScore = GCache.Desk.scorerScore
			}
			//toui:通知UI更新得分情况
			EventManager.dispatch(DGZEvent.GAME_PLAYER_SCORE_UPDATE, uiData)

			//特殊分数需要播放动画
			let tipType = null
			let aniType = null
			if (lastScore < 110 && uiData.scorerCurScore == 110) {
				tipType = DGZConstant.ANI_TYPE.SCORE_110
			} else if (lastScore < 115 && uiData.scorerCurScore == 115) {
				tipType = DGZConstant.ANI_TYPE.SCORE_115
			}
			if (lastScore < 120 && uiData.scorerCurScore >= 120 && uiData.scorerCurScore < 160) {//打碎
				aniType = DGZConstant.ANI_TYPE.SCORE_DASUI
			}
			if (lastScore < 160 && uiData.scorerCurScore >= 160 && uiData.scorerCurScore < 300) {//出血
				aniType = DGZConstant.ANI_TYPE.SCORE_CHUXUE
			}

			if (tipType) {
				//toui:通知UI播放特殊分数的动作
				EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, tipType, 0);
			}
			if (aniType) {
				//toui:通知UI播放特殊分数的动作
				EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, aniType)
			}
			//当前手牌
			let originalCardsMap = GCache.Desk.originalCardsMap;
			if (originalCardsMap.length > 0) {
				GCache.Desk.curOptSeat = packetInfo.seatid;

				let timeOutConf = GCache.Desk.getRoomTimeOutConf()
				let outCardTimeOut = timeOutConf["outCardTimeOut"]

				let outCardData = {
					seatid: GCache.Desk.curOptSeat,
					canThrow: packetInfo.canThrow,
					leftTime: outCardTimeOut,
					isNewTurn: true,
				}
				//开始操作计时
				this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD);
				//toui:开始出牌
				EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI, outCardData)
			}

		}
	}
	/** 广播: 一局游戏结束 */
	receiveGameOverRound(event, respData) {
		this.dump(respData, "一局游戏结束==>")
		if (respData) {
			//设置自动退出房间的状态 必须弹出结算界面
			GCache.Desk.canExitGame = false;
			//关闭所有倒计时
			this.StopCountTime();

			let packetInfo = {
				"bankerLevel": respData["bankerLevel"],        //庄家方的级别 
				"scorerLevel": respData["scorerLevel"],        //抓分方的级别(下一局的级别)
				"bankerScore": respData["bankerScore"],        //庄家方的分数
				"scorerScore": respData["scorerScore"],        //抓分方的分数
				"placeBaseSeatID": respData["placeBaseSeatID"],//抠底的一方座位号 不单独展示抠底分数
				"diScore": respData["diScore"],                //底分
				"nextBankerSeatID": respData["nextBankerSeatID"],  //下一局庄家座号(若为-1 表示将开始新的一轮)
				"nextTributeNum": respData["nextTributeNum"],  //下一局进贡牌的数量
				"playerInfo": respData["playerInfo"],          //玩家信息
			}
			GCache.Desk.setGameStates(DGZConstant.GameStatus.GAME_STATUS_STOP)

			let data = {
				"zhuangLevel": packetInfo.bankerLevel,
				"scorerLevel": packetInfo.scorerLevel,
				"zhuangScore": packetInfo.bankerScore,
				"scorerScore": packetInfo.scorerScore,
				"diScore": packetInfo.diScore,
				"curZhuangSeat": GCache.Desk.bankerLocalSeatID,
				"curMeLevel": 3,                       //我方等级
				"curPartnerLevel": 3,                  //对方等级
				"placeBaseSide": 0,                    //扣底方(0我方 1其它方)
				"placeBaseSeatId": 0,                  //扣底方本地座位号
				"nextBankerSeatId": 0,                 //下一局庄家座位号
				"isAllFinished": false,                //是否开始新的一轮
				"isOurPartZhuang": false,              //是否是我方庄
				"nextTributeNum": packetInfo.nextTributeNum,      //进贡数
				"baseCardData": GCache.Desk.bottomCardsMap,  //底牌
				"ownScore": 0,                         //我自己的分数
				"isContinueGame": false,                 //是否打完一锅 true 需要打完一锅
			};
			if ((data.curZhuangSeat + 1) % 2 == 1) {
				data["curMeLevel"] = GCache.Desk.bankerLevel;
				data["curPartnerLevel"] = GCache.Desk.scorerLevel;
			} else {
				data["curMeLevel"] = GCache.Desk.scorerLevel;
				data["curPartnerLevel"] = GCache.Desk.bankerLevel;
			}

			GCache.Desk.bankerLevel = data["zhuangLevel"];
			GCache.Desk.scorerLevel = data["scorerLevel"]

			//扣底
			let placeBaseSeatId = GCache.Desk.getPlayerLocalSeatIDByServerID(packetInfo.placeBaseSeatID)
			data.placeBaseSide = (data.curZhuangSeat % 2) == (placeBaseSeatId % 2) ? 0 : 1;
			data.placeBaseSeatId = placeBaseSeatId;

			//是否需要开启下一轮
			data.isAllFinished = packetInfo.nextBankerSeatID == -1;  //若为-1 表示将开始新的一轮
			//庄家
			data.nextBankerSeatId = GCache.Desk.getPlayerLocalSeatIDByServerID(packetInfo.nextBankerSeatID)
			data.isOurPartZhuang = ((data.nextBankerSeatId + 1) % 2) == 1;
			let canExit = GCache.Desk.canExitRound;
			// 是否打完一锅 true 需要打完一锅
			data.isContinueGame = (canExit == false && data.isAllFinished == false)

			//玩家
			let playerDataInfo = {};
			for (let i = 0; i < packetInfo.playerInfo.length; i++) {
				let v = packetInfo.playerInfo[i]
				let user = {
					"mid": v["mid"],                      //玩家id
					"totalMoney": v["totalMoney"],        //玩家最终钱数
					"turnMoney": v["turnMoney"],          //玩家当局输赢的钱数
					"turnExp": v["turnExp"],              //玩家当局增加的经验值
					"winMoneyTotalInTable": v["winMoneyTotalInTable"],      //玩家在本桌总的赢钱数目
					"lastOutCard": v["lastOutCard"],      //最后一手出的牌
				}
				let seatid = GCache.Desk.getPlayerLocalSeatIDByMid(user.mid)
				let playerObj = GCache.Desk.getPlayerByMID(user.mid)

				if (GCache.Desk.isInMatchRoom() == false) {
					let updateData = {
						"money": user.totalMoney,
						"exp": user.turnExp,
						"result": -1,            //输赢结果
                        "mid": user.mid,
					}
					let isWin = false
					if ((seatid + 1) % 2 == 1) {//自己方
						isWin = (data.isAllFinished == true && v.turnMoney > 0) || data.isOurPartZhuang == true;
					} else {
						isWin = (data.isAllFinished == true && v.turnMoney > 0) || data.isOurPartZhuang == false;
					}
					updateData.result = isWin == true ? 1 : -1


					if (playerObj) {
						updateData.exp = updateData.exp + playerObj["Player"].exp
						playerObj["Player"].updateInfo(updateData)
					}
					//同步更新玩家身上的钱币、输赢记录
					if (user.mid == GCache.User.getUserMid()) {
						PlayerMgr.getInstance().updateUserProperty(GCache.Desk.MoneyTypeID, user.totalMoney);
						if (data.isContinueGame == false) {
							GCache.User.updateGamePlayRecordByKey(GCache.Desk.getCurGameID(), isWin == true ? GConstants.UserGameRecodeKey.Win : GConstants.UserGameRecodeKey.Lose);
						} else {
							GCache.User.updateGamePlayRecordByKey(GCache.Desk.getCurGameID(), GConstants.UserGameRecodeKey.Draw);
						}
						//toui:通知UI更新用户玩局信息
						EventManager.dispatch(DGZEvent.USER_UPDATE_GAMERECORD);
					}
					//toui:通知UI更新用户信息
					EventManager.dispatch(DGZEvent.USER_UPDATE_INFO, updateData);

				}


				//改变玩家托管状态
				if (playerObj) {
					let oldState = playerObj["Player"].isAI;
					playerObj["Player"].isAI = false;

					let body = {
						"seatid": playerObj["Player"].seatID,
						"mid": playerObj["Player"].mid,
						"isAi": playerObj["Player"].isAI
					}
					//toui:玩家托管状态更新
					EventManager.dispatch(DGZEvent.GAME_USER_AI_CHANGE, body)
				}
				if (GCache.Desk.mySelfPlayer.mid == user.mid) {
					data.ownScore = user.turnMoney;
				}
				let outCardsMap = []
				for (let m = 0; m < user.lastOutCard.length; m++) {
					let serverKey = user.lastOutCard[m];
					let cardMap = DGZPokerhHelper.key2Local(serverKey);
					if (cardMap) {
						outCardsMap.push(cardMap)
					}
				}
				user.lastOutCard = outCardsMap

				playerDataInfo[seatid] = user
			}

			//重置玩家自身的准备状态(改为未准备)
			GCache.Desk.updatePlayerOnReady(GCache.Desk.mySelfPlayer.mid, 0);

            let body = {
                baseData: data,
                playerData: playerDataInfo,
            };

			this.onShowSettleView(body);
		}
		//更新房间状态:结算中
		this.updateCurGameState(GConstants.GameRoomState.STATUS_GAMEOVER);
	}

    showGameOver(body: any) {
		let data = body.baseData;
        let canExit = GCache.Desk.canExitRound;
        if (data.isContinueGame == false) {
            console.log("通知大厅游戏结束了", canExit, data.isContinueGame, data.isAllFinished)
        } else {//开启一锅场自动准备
            this.StartAutoReady();
        }

		// 显示扣底，保底情况
		
		let placeBaseSide = body.baseData.placeBaseSide; //扣底方(0我方 1其它方)
		let placeBaseSeatId = body.baseData.placeBaseSeatId; //扣底方本地座位号
		EventManager.dispatch(DGZEvent.GAME_KOUDI_STATUS, {
			placeBaseSide,
			placeBaseSeatId
		})
        
		let detailCallback = function () {
            // if (true) {//破产了,弹出破产界面 //GameRoomHelper.checkIsBankrupt(GCache.Desk.getCurGameID(), GCache.Desk.getCurLevelID()) == true
            //     return;
            // }

            // let roomState = GCache.Desk.getGameStates();
            // console.log("结算时处理下一局逻辑：==> roomState = " + roomState)
            // if (GCache.Desk.mySelfPlayer) {
            //     let myReadyState = GCache.Desk.getPlayerReadyStateByMid(GCache.Desk.mySelfPlayer.mid);
            //     if (myReadyState == true) {
            //         console.log("即将显示结算，将我的房间状态改为已经准备");
            //         if (roomState != GConstants.GameRoomState.STATUS_READED) {
            //             //更新房间状态
            //             EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READED);
            //         }
            //     } else {
            //         console.log("即将显示结算， 将我的房间状态改为开始准备 不显示倒计时");
            //         if (roomState != GConstants.GameRoomState.STATUS_READY) {
            //             //更新房间状态
            //             EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
            //         }
            //     }
            // } else {
            //     //更新房间状态
            //     EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
            //     //更新房间状态
            //     EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
            // }

        }
        this.stopScheduler(this._handlerGameOver);
        this._handlerGameOver = null;
        this._handlerGameOver = this.addScheduler(DGZConstant.DgzTimeConfig.ChupaiToJieSuan, () => {
            this.stopScheduler(this._handlerGameOver);
            console.log("真正结算", canExit, data.isContinueGame, data.isAllFinished)
            // toui: 通知UI结算了
            EventManager.dispatch(DGZEvent.GAME_DO_OVER, body);

            detailCallback();
            this._handlerGameOver = null;
        })
    }

	/** 广播: 游戏结算数据 */
	receiveGameClearData(event, respData) {
		this.dump(respData, "游戏结算数据==>")
		if (respData) {
			let packetInfo = {
				"nSettlementStatus": respData["nSettlementStatus"],     //结算展示状态 0正常输赢 1托管赢 2托管输 3输且对家托管 4降段保护
				"nWinPointBaseScore": respData["nWinPointBaseScore"],   //基础得分
				"nRecordReward": respData["nRecordReward"],             //连胜奖励
				"nPunishmentScore": respData["nPunishmentScore"],       //托管惩罚扣分
				"nGainReward": respData["nGainReward"],                 //抠底或者保底得分
				"nTributeScore": respData["nTributeScore"],             //进贡计分
				"nUpGradeScore": respData["nUpGradeScore"],             //升级计分
				"nAllDatas": respData["nAllDatas"],
				"vipProtect": respData["vipProtect"],
			}
			GCache.Desk.clearDatas = packetInfo
			//toui:通知UI 在结算界面显示数据
			EventManager.dispatch(DGZEvent.GAME_DO_OVER_DATA_UPDATE, GCache.Desk.clearDatas)
			if(respData["nAllDatas"] !== undefined){
				let score:number = GCache.User.getGamePlayRecordByKey(GCache.SelectGame.intoGameData.GameID, GConstants.UserGameRecodeKey.LadderScore) || 0
				score += respData["nAllDatas"];
				Platform.setPlatformCloudStorage([{
					key: 'ttScoreRank',
					value: score || 0
				}], (res)=>{
					console.log('设置天梯分数=>', respData["nAllDatas"] || 0, score);
					// 更新游戏好友数据
					if(Platform.isWXPlatform() && Platform.WxAuthSettingFriends == 1){
						let data = {}
						data["reLoad"] = true;
						GCache.SubContext.postMessage(data);
					}
				})
				GCache.User.setVipProtectionCount(packetInfo.vipProtect || 0);
				GCache.User.updateGamePlayRecordByKey(GCache.SelectGame.intoGameData.GameID, GConstants.UserGameRecodeKey.LadderScore, score || 0);
			}
		}
	}
	/**广播: 比赛规则 */
	receiveGameRuleData(event, respData) {
		this.dump(respData, "比赛规则==>")
		if (respData) {
			let packetInfo = {
				"ruleString": respData["ruleString"],     //比赛规则
			}
		}
	}
	/**请求: 发送表情 */
	reqGameUserFace(event, page, faceIndex, vipType) {
		if (Utils.isNull(page) || Utils.isNull(faceIndex) || Utils.isNull(faceIndex)) {
			return;
		}
		let faceValue = DGZConstant.ServerFaceEncode(page, Utils.number_valueOf(faceIndex, 0));
		let sendMsg = {
			cmd: DGZCMDHead.ROOM_USER_FACE_REQ,
			body: { faceValue: faceValue, vipType: 1 },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

		//toui:通知UI播放表情
		let body = {
			"seatid": 0,
			"type": page,
			"index": faceIndex,
			"vipType": 1,
            "mid": GCache.User.getUserMid(),
            "sex": GCache.User.getUserSex(),
		}
		EventManager.dispatch(DGZEvent.GAME_USER_FACE_SHOW, body)
        EventManager.dispatch(GameEvent.VIEW_PLAYER_EMOJ_SHOW, body);
	}

	/**广播: 表情 */
	protected receiveGameUserFace(event, respData) {
		super.receiveGameUserFace(event, respData);
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"],    //用户ID
				"faceValue": respData["faceValue"],
				"vipType": respData["vipType"]
			}
            let faceMap = DGZConstant.ServerFaceDecode(Utils.number_valueOf(packetInfo.faceValue, 0))
			//玩家本地座位号
			let localSeatID = GCache.Desk.getPlayerLocalSeatIDByMid(packetInfo.mid);
			let playerObj = GCache.Desk.getPlayerByMID(packetInfo.mid);
			if (localSeatID != null) {
				let mySelf = GCache.Desk.mySelfPlayer;
				if (!mySelf || mySelf?.seatID != localSeatID) { //自己发的不用在播了 在发之前已经播过一次了
					let faceMap = DGZConstant.ServerFaceDecode(packetInfo.faceValue)
					if (faceMap[0] != null && faceMap[1] != null) {
						//alert(`玩家${ playerObj["Player"].nickname }发送了表情: [TYPE: ${ faceMap[0]} ID: ${ faceMap[1]}]！！！`);
						//toui:通知UI播放表情
						let body = {
							"seatid": localSeatID,
							"type": faceMap[0],
							"index": faceMap[1],
							"vipType": packetInfo.vipType,
                            "mid": packetInfo.mid,
                            "sex": playerObj.Player.sex,
						}
						EventManager.dispatch(DGZEvent.GAME_USER_FACE_SHOW, body)
                        EventManager.dispatch(GameEvent.VIEW_PLAYER_EMOJ_SHOW, body);
					}
				}
			}
		}
	}
	/**请求: 发送聊天消息 */
	reqGameUserChat(event, body) {

		body = Utils.table_verify(body);
		if (Utils.isNull(body["text"])) {
			return;
		}

		let sendMsg = {
			cmd: DGZCMDHead.ROOM_USER_CHAT_REQ,
			body: { msg: body["text"], index: Utils.number_valueOf((Number(body["index"]) + 2000), -1) },
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)

		//toui:通知UI播放聊天信息
		let data = {
			"seatid": 0,
			"msg": body["text"],
			"index": (Number(body["index"]) + 2000) || -1,
            "mid": GCache.User.getUserMid(),
            "sex": GCache.User.getUserSex(),
		}
		console.log("请求: 发送聊天消息=====>>>", data)
		EventManager.dispatch(DGZEvent.GAME_USER_CHAT_SHOW, data)
        EventManager.dispatch(GameEvent.VIEW_PLAYER_CHAT_SHOW, data);

	}
	/**广播: 聊天 */
	protected receiveGameUserChat(event, respData) {
		console.log("广播: 发送聊天消息=====>>>111", respData)
		super.receiveGameUserChat(event, respData)
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"],    //用户ID
				"msg": respData["msg"],
				"index": respData["index"]
			}
			if (packetInfo.index == -1 && packetInfo.msg != "你扣") {
				if (GameSwitchConf.CustomizeChatSwitch) {
					//自定义聊天屏蔽，不接受自定义聊天消息
					return;
				}
			}
			//玩家本地座位号
			let localSeatID = GCache.Desk.getPlayerLocalSeatIDByMid(packetInfo.mid);
			let playerObj = GCache.Desk.getPlayerByMID(packetInfo.mid);
			if (localSeatID != null) {
				let mySelf = GCache.Desk.mySelfPlayer;
				if (!mySelf || mySelf?.seatID != localSeatID) { //自己发的不用在播了 在发之前已经播过一次了
					// console.log(`玩家${playerObj["Player"].nickName}发送了消息: [${packetInfo.msg}]`);
					console.log("广播: 发送聊天消息=====>>>111", respData)
					//toui:通知UI播放聊天信息
					let body = {
						"seatid": localSeatID,
						"msg": packetInfo.msg,
						"index": packetInfo.index,
                        "mid": packetInfo.mid,
                        "sex": playerObj.Player.sex,
					}
					EventManager.dispatch(DGZEvent.GAME_USER_CHAT_SHOW, body)
                    EventManager.dispatch(GameEvent.VIEW_PLAYER_CHAT_SHOW, body);
					
					//toui:扣令,服务器不发别人的，在这里发送别人的
					if(packetInfo.msg == "你扣") {
						EventManager.dispatch(DGZEvent.GAME_OTHER_OPT, 0, localSeatID, false);
					}
				}
			}
		}
	}
	/** 广播:玩家托管 */
	protected receiveGamePlayerAI(event, respData) {
		super.receiveGamePlayerAI(event, respData);
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"],
				"ai": respData["ai"],        //0表示取消托管，非0表示托管
			}
			let playerObj = GCache.Desk.getPlayerByMID(packetInfo.mid);
			if (playerObj != null) {
				let oldState = playerObj["Player"].isAI
				playerObj["Player"].isAI = (packetInfo.ai != 0);

				let body = {
					"seatid": playerObj["Player"].seatID,
					"mid": packetInfo.mid,
					"isAi": playerObj["Player"].isAI
				}
				//toui:玩家托管状态更新
				EventManager.dispatch(DGZEvent.GAME_USER_AI_CHANGE, body)
			} else {
				console.error(`托管-数据有误,找不到玩家 mid =${packetInfo.mid}`)
			}
		}
	}

	/** 请求:玩家请求中途退出游戏 */
	protected reqTryLogOutInGame(event) {
		if (GCache.Desk.isInMatchRoom() == true) {
			//正在比赛中,不能退出房间
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.exit_fail_in_game })
			return;
		}else if (GCache.SelectGame.isInPrivateRoom()) {
			// 退出私人房房间记录
            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
            if (!Utils.string_isEmpty(inviteKey)) {
                EventManager.dispatch(DGZEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
            }
			super.reqTryLogOutInGame();
			return;
        }
		if (GCache.User.isLoginSuccesed() == false || GCache.User.LoginRoomState == false) {
			console.log("用户未登录成功，直接退出游戏场景");
			//退出游戏场景
			this.detailExitGame(false);
			return;
		}
		let roomState = GCache.Desk.getRoomStates();
		if (roomState == GConstants.GameRoomState.STATUS_START || roomState == GConstants.GameRoomState.STATUS_PLAYING || roomState == GConstants.GameRoomState.STATUS_GAMEOVER) {
			super.reqTryLogOutInGame();
		} else if (roomState == GConstants.GameRoomState.STATUS_READY || roomState == GConstants.GameRoomState.STATUS_READED) {//待准备和已准备状态
			this.reqLogOutGame()
			return;
		} else {
			this.reqLogOutGame()
			return;
		}
	}
	
	/** 响应:玩家请求中途退出游戏 */
	protected respTryLogOutInGame(event, respData) {
		super.respTryLogOutInGame(event, respData);
		if (respData) {
			let packetInfo = {
				"compensation": respData["compensation"], //退出游戏，需要扣除的银币数
			}
			let code = packetInfo.compensation + GCache.Desk.getMoneyNameByID(0)
			let content = Utils.string_format(DGZTxt.exit_dailog_content, code);
			let param = {
				title: DGZTxt.exit_dailog_title,
				txt_title: DGZTxt.exit_dailog_content_title,
				txt_desc:  content,         //正文内容
				buttonsMap: [
					{
						label: DGZTxt.exit_dailog_btn_1,
						click: () => {
							EventManager.dispatch(DGZEvent.NET_REQ_LOGOUT_IN_GAME);
						}
					},
					{
						label: DGZTxt.exit_dailog_btn_2,
						click: null
					}
				],
			}

			//toui:通知UI弹出二次确认对话框
			EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, UIID.PopWindow, param)
		}
	}

	/** 返回:重连成功 */
	protected receiveReConnectSuccess(event, respData) {
		super.receiveReConnectSuccess(event, respData);

		this.dump(respData, "重连成功==>")

		if (respData) {
			this.print("====>" + respData["gameStatus"]);
			let packetInfo: any = {};
			if (respData["gameStatus"] == DGZConstant.GameStatus.GAME_STATUS_STOP) {
				packetInfo = {
					"level": respData["level"],
					"baseChip": respData["baseChip"],
					"seatid": respData["seatid"],
					"isReady": respData["isReady"],
					"userAi": respData["userAi"],
					"money": respData["money"],
					"playerInfo": respData["playerInfo"],
					"timeOutInfo": {
						"robTimeOut": respData["timeOutInfo"]["robTimeOut"],           //抢主超时
						"tributeTimeOut": respData["timeOutInfo"]["tributeTimeOut"],      //进贡超时
						"placeBaseTimeOut": respData["timeOutInfo"]["placeBaseTimeOut"],    //扣底超时
						"outCardTimeOut": respData["timeOutInfo"]["outCardTimeOut"],      //出牌超时
						"placeKingTimeOut": respData["timeOutInfo"]["placeKingTimeOut"],    //扣王超时
					},
					"gameStatus": respData["gameStatus"],  //游戏状态 详见 DGZConstant.GameStatus
				}
			} else {
				packetInfo = {
					"level": respData["level"],
					"baseChip": respData["baseChip"],
					"seatid": respData["seatid"],
					"isReady": respData["isReady"],
					"userAi": respData["userAi"],
					"money": respData["money"],
					"playerInfo": respData["playerInfo"],
					"timeOutInfo": {
						"robTimeOut": respData["timeOutInfo"]["robTimeOut"],           //抢主超时
						"tributeTimeOut": respData["timeOutInfo"]["tributeTimeOut"],      //进贡超时
						"placeBaseTimeOut": respData["timeOutInfo"]["placeBaseTimeOut"],    //扣底超时
						"outCardTimeOut": respData["timeOutInfo"]["outCardTimeOut"],      //出牌超时
						"placeKingTimeOut": respData["timeOutInfo"]["placeKingTimeOut"],    //扣王超时
					},
					"gameStatus": respData["gameStatus"],  //游戏状态 详见 DGZConstant.GameStatus
					"gameInfo": {
						"bankerSeatId": respData["gameInfo"]["bankerSeatId"],    //庄家座位号
						"mainColor": respData["gameInfo"]["mainColor"],        //主花色
						"robInfo": {   //抢主信息
							"serverSeatId": respData["gameInfo"]["robInfo"]["serverSeatId"],
							"serverCard": respData["gameInfo"]["robInfo"]["serverCard"],
							"num": respData["gameInfo"]["robInfo"]["num"],
						},
						"tributeNum": respData["gameInfo"]["tributeNum"],       //进贡数
						"isGanGuo": respData["gameInfo"]["isGanGuo"],         //是否是干锅场
						"bankerLevel": respData["gameInfo"]["bankerLevel"],      //庄家方级别
						"scorerLevel": respData["gameInfo"]["scorerLevel"],      //抓分方的级别
						"bankerScore": respData["gameInfo"]["bankerScore"],      //庄家方分数
						"scorerScore": respData["gameInfo"]["scorerScore"],      //抓分方的分数
						"handCards": respData["gameInfo"]["handCards"],  //手牌
						"bottomCards": respData["gameInfo"]["bottomCards"],//底牌
						"scoreCards": respData["gameInfo"]["scoreCards"], //分牌
						"leftTime": respData["gameInfo"]["leftTime"],
						"tributeCards": respData["gameInfo"]["tributeCards"],    //进贡牌
						"returnCards": respData["gameInfo"]["returnCards"],
						"outCardInfo": respData["gameInfo"]["outCardInfo"],      //注:可能为空
						"tributeInfo": respData["gameInfo"]["tributeInfo"],      //注:可能为空
						"placeKingInfo": respData["gameInfo"]["placeKingInfo"],  //注:可能为空
					},
					"isHuoBang": respData["isHuoBang"],            //是否活棒
					"isYiJu": respData["isYiJu"],               //是否一局
					"currentInning": respData["currentInning"],
					"placeKingInfo": {         //扣王信息
						"seatid": respData["placeKingInfo"]["seatid"],
						"opeCode": respData["placeKingInfo"]["opeCode"],
						"playerState": respData["placeKingInfo"]["playerState"],
						"playerUidOne": respData["placeKingInfo"]["playerUidOne"],
						"playerUidTwo": respData["placeKingInfo"]["playerUidTwo"],
						"playerUidThree": respData["placeKingInfo"]["playerUidThree"],
						"playerUidFour": respData["placeKingInfo"]["playerUidFour"],
					}
				};
			}

			let myMid = GCache.User.getUserMid();
			let playerList = [];
			let mySelf = null;

			if (packetInfo.playerInfo) {
				for (let i = 0; i < packetInfo.playerInfo.length; i++) {
					let onePlayer = packetInfo.playerInfo[i];
					let player = {
						"mid": onePlayer["mid"],
						"seatid": onePlayer["seatid"],
						"isReady": onePlayer["isReady"],
						"isAi": onePlayer["userAi"] != 0,
						"userInfo": onePlayer["userInfo"],
						"money": onePlayer["money"] || 0
					}
					if (player.mid != 0 && player.seatid != -1) {
						if (myMid != player.mid) {
							playerList.push(player);
						} else {
							mySelf = player;
						}
					}
				}
			}
			//保存玩家信息(先保存我的)
			if (mySelf == null) {
				//新增自己信息
				let userIntoGameInfo = GCache.User.getUserLoginInfoByIntoGame(GCache.Desk.getCurGameID());
				mySelf = {
					"mid": GCache.User.getUserMid(),
					"seatid": packetInfo.seatid,
					"userInfo": Encrypt.JsonEncode2(userIntoGameInfo),
					"money": packetInfo.money,
					"hp": 0,
				}
			}
			GCache.Desk.updatePlayerOnReady(mySelf.mid, packetInfo.isReady);
			//先保存自己的信息
			let insertPlayer = GCache.Desk.insertPlayer(mySelf, true);

			let body = {
				"seatid": insertPlayer.seatID,
				"mid": insertPlayer.mid,
				"isAi": insertPlayer.isAI
			}
			//toui:玩家托管状态更新
			EventManager.dispatch(DGZEvent.GAME_USER_AI_CHANGE, body)

			for (let i = 0; i < playerList.length; i++) {
				let one = playerList[i];
				let mineInfo = {
					"mid": one["mid"],
					"seatid": one["seatid"],
					"userInfo": one["userInfo"],
					"money": one["money"]
				}
				GCache.Desk.updatePlayerOnReady(mineInfo.mid, one["isReady"]);
				let insertPlayer = GCache.Desk.insertPlayer(mineInfo);
				insertPlayer.isAI = one["isAi"];

				let body = {
					"seatid": insertPlayer.seatID,
					"mid": insertPlayer.mid,
					"isAi": insertPlayer.isAI
				}
				//toui:玩家托管状态更新
				EventManager.dispatch(DGZEvent.GAME_USER_AI_CHANGE, body)
			}


			//toui:通知桌子做些重连的清理工作
			EventManager.dispatch(DGZEvent.GAME_RECONNECT_CLEAR_DESK);

			GCache.Desk.resetGameData();

			GCache.Desk.setCurLevelID(packetInfo.level);
			GCache.Desk.setCurTableID(this._intoGameData.TableID);
			GCache.Desk.setCurGameID(this._intoGameData.GameID);

			GCache.Desk.isHuoBang = Utils.nullToDefault(packetInfo.isHuoBang, 0) == 1;
			GCache.Desk.canExitRound = Utils.nullToDefault(packetInfo.isYiJu, 0) == 1;
			GCache.Desk.isGanGuo = Utils.nullToDefault(packetInfo.gameInfo, {})["isGanGuo"] == 1;

			//房间进程
			let gameRoomState = GConstants.GameRoomState.STATUS_NORMAL;


			// let isInMatchRoom = GCache.Desk.isInMatchRoom();
			// let isInPrivateRoom = GCache.Desk.isInPrivateRoom();
			// if (isInMatchRoom && isInMatchRoom != isInPrivateRoom) {
			// 	//此处要重新开启socket
			// 	return;
			// }
			GCache.Desk.updateRoomInfoByKey("levelId", packetInfo.level);
			GCache.Desk.updateRoomInfoByKey("baseChip", packetInfo.baseChip);

			if (packetInfo.isReady == 1) {
				gameRoomState = GConstants.GameRoomState.STATUS_READED;
			} else {
				gameRoomState = GConstants.GameRoomState.STATUS_READY;
			}

			//重连后，默认取消托管状态
			EventManager.dispatch(DGZEvent.NET_REQ_GAME_USER_AI, 0);
			//toui:通知UI更新玩家信息
			EventManager.dispatch(DGZEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(DGZEvent.USER_UPDATE_INFO);
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);
			//toui:刷新抓分显示
			EventManager.dispatch(DGZEvent.GAME_CLEAR_SCORE);
			//设置当前游戏状态
			GCache.Desk.setGameStates(packetInfo.gameStatus);

			if (GCache.Desk.getGameStates() == DGZConstant.GameStatus.GAME_STATUS_STOP) {
				GCache.Desk.canExitGame = true;
				return;
			}
			//处理重连数据
			let gameInfo = packetInfo.gameInfo;
			GCache.Desk.bankerLevel = (gameInfo.bankerLevel);
			GCache.Desk.scorerLevel = (gameInfo.scorerLevel);
			GCache.Desk.bankerScore = (gameInfo.bankerScore);
			GCache.Desk.scorerScore = (gameInfo.scorerScore);
			GCache.Desk.tritbuteCount = (gameInfo.tributeNum);
			let bankerSeatId = gameInfo.bankerSeatId;
			if (bankerSeatId != -1) {
				GCache.Desk.bankerLocalSeatID = bankerSeatId;
			}
			let mainColor = Utils.number_valueOf(gameInfo.mainColor, -1) + 1;
			if (mainColor != 0) {
				GCache.Desk.mainColor = mainColor;
			}
			//设置手牌 底牌 进贡牌 反贡牌
			let handerCards = Utils.nullToDefault(gameInfo.handCards, []);
			let bottomCards = Utils.nullToDefault(gameInfo.bottomCards, []);
			let tributeCards = Utils.nullToDefault(gameInfo.tributeCards, []);
			let returnCards = Utils.nullToDefault(gameInfo.returnCards, []);

			let originalMap = [];
			for (let i = 0; i < handerCards.length; i++) {
				let cardMap = DGZPokerhHelper.key2Local(handerCards[i]);
				if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
					originalMap.push(cardMap);
				}
			}
			GCache.Desk.originalCardsMap = originalMap;
			let bottomMap = [];
			for (let i = 0; i < bottomCards.length; i++) {
				let cardMap = DGZPokerhHelper.key2Local(bottomCards[i]);
				if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
					bottomMap.push(cardMap);
				}
			}
			GCache.Desk.bottomCardsMap = bottomMap;

			let tributeMap = [];
			for (let i = 0; i < tributeCards.length; i++) {
				let cardMap = DGZPokerhHelper.key2Local(tributeCards[i]);
				if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
					tributeMap.push(cardMap);
				}
			}
			GCache.Desk.tributeCards = tributeMap;

			let returnMap = [];
			for (let i = 0; i < returnCards.length; i++) {
				let cardMap = DGZPokerhHelper.key2Local(returnCards[i]);
				if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
					returnMap.push(cardMap);
				}
			}
			GCache.Desk.returnCards = returnMap;
			//设置超时配置
			GCache.Desk.setRoomTimeOutConf(packetInfo.timeOutInfo);

			if (GCache.Desk.originalCardsMap.length > 0) {
				gameRoomState = GConstants.GameRoomState.STATUS_PLAYING;
			}
			//更新房间进程
			this.updateCurGameState(gameRoomState);

			if (gameRoomState < GConstants.GameRoomState.STATUS_START) {
				let playerObj = GCache.Desk.getPlayerSortSeat();
				for (let i = 0; i < playerObj.length; i++) {
					//toui:通知UI更新玩家准备状态
					EventManager.dispatch(DGZEvent.GAME_PLAYER_PREPARE, playerObj[i].mid);
				}
			} else {
				//toui:通知UI去除所有准备状态
				EventManager.dispatch(DGZEvent.GAME_CLEAR_PREPARE);
			}
            EventManager.dispatch(GameEvent.VIEW_BROADCAST_GAME_START,{isReconn: true});
			//toui:通知UI清理牌桌出的牌
			EventManager.dispatch(DGZEvent.GAME_CLEAR_OUTCARD, true);

			let handCardMap = GCache.Desk.originalCardsMap;  //手牌
			mainColor = GCache.Desk.mainColor;               //主花色
			let bankLevel = GCache.Desk.bankerLevel;         //庄家级别
			let sortCardsList = DGZPokerhHelper.SortCards(handCardMap, mainColor, bankLevel);
			
			//-------游戏状态------
			let currowGameStates = GCache.Desk.getGameStates();
			console.log(`【重连】游戏状态：${DGZConstant.GameStatusDesc[currowGameStates]}`);

			//检查抢主
			let dealRobMainInfo = function (info) {
				if(currowGameStates != DGZConstant.GameStatus.GAME_STATUS_ROB_MAIN) {
					//toui:隐藏抢主操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_QIANGZHU);
					//toui:隐藏抢主操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_GAIZHU);
				}
				let robInfo = null;
				if (info["serverSeatId"] != -1) {
					robInfo = {
						"localSeatID": GCache.Desk.getPlayerLocalSeatIDByServerID(info["serverSeatId"]),
						"card": DGZPokerhHelper.key2Local(info["serverCard"]),
						"num": Utils.number_valueOf(info["num"]),
					}
				} else if (Utils.isNull(mainColor) == false) {
					robInfo = {
						"localSeatID": GCache.Desk.bankerLocalSeatID,
						"card": [GCache.Desk.mainColor, GCache.Desk.bankerLevel],
						"num": 1,
					}
				}
				if (!robInfo) {
					//toui:通知UI更新手牌(无动作)
					EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
					return false;
				}
				GCache.Desk.addRobMainData(robInfo);
				//默认:玩家操作了抢庄
				GCache.Desk.optRobMain = true;
				//toui:通知UI更新手牌(无动作)
				EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
				//toui:左上级牌花色
				EventManager.dispatch(DGZEvent.GAME_TIMEPANEL_MAINCARD, robInfo["localSeatID"])
				//刷新级牌与庄家信息
				EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
				return true;
			}
			//检查暴动
			let checkRiot = function () {
				let tributeNum = GCache.Desk.tritbuteCount;
				let tributeCards = GCache.Desk.tributeCards;
				if (tributeNum > 0 && tributeCards.length == 0) {
					GCache.Desk.isBaoDong = true;
				}
				//toui:刷新底部ui
				EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE)
			}
			// if (true) {
			// 	return;
			// }
			if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_READY_START) {//干锅
				checkRiot();
				dealRobMainInfo(gameInfo.robInfo);

			} else if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_HOG) {//抢庄
				let bankerSeatId = GCache.Desk.bankerLocalSeatID;
				if (bankerSeatId != -1) {
					//亮主操作
					let showCards = [];
					showCards.push([DGZConstant.CardColor.JokerKing, 2]);
					showCards.push([mainColor, bankLevel]);

					let param = {
						seat: GCache.Desk.bankerLocalSeatID,  //亮主的本地座位号
						mapArray: showCards,                  //亮主显示的牌
					};
					let robInfo = {
						"localSeatID": GCache.Desk.bankerLocalSeatID,
						"card": [mainColor, bankLevel],
						"num": 1,
					}
					GCache.Desk.addRobMainData(robInfo);
					//默认:玩家操作了抢庄
					GCache.Desk.optRobMain = true;
					//toui:通知UI更新手牌(无动作)
					EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
					//toui:隐藏抢亮/庄操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_BANKED);
					//toui:隐藏抢主操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_QIANGZHU);
					//toui:隐藏抢主操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_GAIZHU);
					//toui:左上级牌花色
					EventManager.dispatch(DGZEvent.GAME_TIMEPANEL_MAINCARD, param.seat);
					//刷新级牌与庄家信息
					EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);

				} else {
					//toui:通知UI更新手牌(无动作)
					EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
					if (sortCardsList.JokerKingNum.Big >= 1) {
						//toui:通知ui显示亮主
						EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_LIANGZHU);
					}
				}
				//toui:定庄
				EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_PLAYER_LIANGZHU_KING, GCache.Desk.bankerLocalSeatID);

			} else if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_ROB_MAIN) {//抢主
				if (packetInfo.currentInning != 1) {
					dealRobMainInfo(gameInfo.robInfo);
				}
			} else if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_TRIBUTE) { //进贡与返贡
				checkRiot();
				dealRobMainInfo(gameInfo.robInfo);

				let tributeInfo = Utils.table_verify(gameInfo.tributeInfo);
				let localSeatID = GCache.Desk.getPlayerLocalSeatIDByServerID(tributeInfo["seatid"]);
				//开始操作倒计时
				this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_JINGGONG);

				if (tributeInfo["flag"] == 0) { //进贡

					let tributeBody = {
						"seatid": localSeatID,  //提示的进贡方本地座位号
						"num": tributeInfo["num"],       //进贡张数
						"code": tributeInfo["code"],     //暴动信息
					}
					//toui:通知UI更新手牌(无动作)
					EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
					//刷新级牌与庄家信息
					EventManager.dispatch(DGZEvent.GAME_UPDATE_BANKER);
					//toui:通知UI显示进贡的相关操作(其他人进贡显示倒计时和提示 自己则显示倒计时和操作)
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_TRIBUTE, tributeBody)
				} else if (tributeInfo["flag"] == 1) {//返贡
					let timeoutConf = GCache.Desk.getRoomTimeOutConf();
					let tributeBody = {
						"seatid": localSeatID,
						"num": tributeInfo["num"],
						"leftTime": timeoutConf["tributeTimeOut"],
					}
					//toui:通知UI显示吃贡的相关操作(其他人吃贡显示倒计时和提示 自己则显示倒计时和操作)
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_EAT_TRIBUTE, tributeBody)
				}
			} else if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_PLACE_BASE) { //扣底
				checkRiot();
				dealRobMainInfo(gameInfo.robInfo);

				let timeoutConf = GCache.Desk.getRoomTimeOutConf();
				let _bottomMap = GCache.Desk.bottomCardsMap;

				let data = {
					bottomMap: [].concat(_bottomMap),         //底牌
					handlerCards: sortCardsList["SortCards"],  //排序后的手牌
					leftTime: timeoutConf["placeBaseTimeOut"] //扣底超时时间
				}
				let bankerLocalSeatID = GCache.Desk.bankerLocalSeatID;
				if (bankerLocalSeatID == 0) {
					for (let i = 0; i < _bottomMap.length; i++) {
						originalMap.push(_bottomMap[i]);
					}
					GCache.Desk.originalCardsMap = originalMap;
					GCache.Desk.bottomCardsMap = [];
					//toui:通知UI更新手牌(无动作)
					EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
					//开始操作倒计时
					this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_KOUDI);
					//toui:显示扣底界面
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_KOUDI, data)
				} else {
					//toui:庄家正在扣底
					EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_PLAYER_KOUDI);
				}
			} else if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_PLACE_KING) { //扣王
				checkRiot();
				dealRobMainInfo(gameInfo.robInfo);

				let placeKingInfo = Utils.table_verify(gameInfo.placeKingInfo);
				let placeKingBody = {
					seatId: GCache.Desk.getPlayerLocalSeatIDByServerID(placeKingInfo["seatid"]),
					opeCode: placeKingInfo["opeCode"],
					playerState: placeKingInfo["playerState"],
					playerUidOne: placeKingInfo["playerUidOne"],
					playerUidTwo: placeKingInfo["playerUidTwo"],
					playerUidThree: placeKingInfo["playerUidThree"],
					playerUidFour: placeKingInfo["playerUidFour"],

				}
				console.log("重连：扣王操作码", placeKingBody.opeCode);
				let timeout = Utils.number_valueOf(gameInfo.leftTime);
				if (timeout == 0) {
					timeout = null;
				}
				//隐藏扣王状态不扣了标识
				EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, null, false)
				//toui:隐藏玩家操作提示
				EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_HIDE, GCache.Desk.mySelfPlayer.seatID);
				//开始操作倒计时
				this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_KOUWANG, timeout);

				let isTrueOpt = false;
				let optConf = null;
				if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.PARTNER_WHETHER_PLACE_KING) {//客户端显示：对家是否扣王
					isTrueOpt = true;
				} else if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.PARTNER_SHOULD_PLACE_KING_NEW) {//收到对家让自己扣王
					isTrueOpt = true;
					optConf = { opt: "kouOrbukou" };

				} else if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.SELF_NOT_PLACE_KING_SECOND) {//玩家不扣王
					if (placeKingBody.playerState == 1) {//等于1的时候 对家让玩家扣王
						isTrueOpt = true;
						let firstPoker = Utils.table_verify(sortCardsList.SortCards[1]);
						if (firstPoker[0] != DGZConstant.CardColor.JokerKing) {
							//只显示不扣按钮
							optConf = { opt: "onlyBukou" };
						} else {
							//只显示扣或不扣按钮
							optConf = { opt: "kouOrbukou" };
						}
					} else {
						isTrueOpt = false;
						//toui:显示玩家操作提示
						EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CANCEL_KOUWANG, GCache.Desk.mySelfPlayer.seatID, false);
						//toui 等待其它玩家扣王
						EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_OTHER_KOUWANG);
					}
				} else if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.USER_PLACE_KING_COMPLETE) {//扣王完成
					isTrueOpt = false;
					//toui:显示玩家操作提示
					EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CANCEL_KOUWANG, GCache.Desk.mySelfPlayer.seatID, false);
					//toui 等待其它玩家扣王
					EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_OTHER_KOUWANG);

				} else if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.WHETHER_PARTNER_PLACE_KING) {//对家扣
					isTrueOpt = true;
					//只显示对家扣按钮
					optConf = { opt: "duijiakou" };
				} else if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.SELF_SHOULD_PLACE_KING_SECOND) {//对家让玩家扣 玩家选择不扣
					isTrueOpt = false;
					//toui:显示玩家操作提示
					EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CANCEL_KOUWANG, GCache.Desk.mySelfPlayer.seatID, false);
					//toui 等待其它玩家扣王
					EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_OTHER_KOUWANG);

				} else if (placeKingBody.opeCode == DGZConstant.PlaceKingOpeCode.SELF_SHOULD_PLACE_KING) {//玩家扣
					isTrueOpt = true;
					//toui:请选择是否扣王
					EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CHOOSE_PLAYER_ISKOUWANG);
				}

				if (isTrueOpt) {
					//toui:通知UI发送扣王操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_KOUWANG, optConf);
				} else {
					//toui:隐藏所有操作
					EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, null);
				}

				let data = {
					mapArray: [].concat(GCache.Desk.bottomCardsMap), //存放底牌索引的数组
					faceType: 1,
				}
				//toui：在屏幕中间显示牌的信息
				EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data, GCache.Desk.bankerLocalSeatID != 0)

			} else if (currowGameStates == DGZConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS) { //出牌
				dealRobMainInfo(gameInfo.robInfo);
				//分牌
				let trueScoreCards = [];
				let scoreCards = Utils.table_verify(gameInfo.scoreCards);
				for (let index = 0; index < scoreCards.length; index++) {
					let serverKey = scoreCards[index];
					let card = DGZPokerhHelper.key2Local(serverKey);
					if (DGZPokerhHelper.isLocalPokerLegal(card[0], card[1])) {
						trueScoreCards.push(card);
					};
				}
				let uiData = {
					scorerLastScore: GCache.Desk.scorerScore,
					scorerCurScore: GCache.Desk.scorerScore,
					scoreCamp: 1,
					scoreCards: [].concat(trueScoreCards),
					isShowPrevBtn: false,
				}

				//toui:通知UI更新得分情况
				EventManager.dispatch(DGZEvent.GAME_PLAYER_SCORE_UPDATE, uiData);
				//toui:隐藏玩家操作提示
				EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_HIDE);

				let outCardInfo = Utils.table_verify(gameInfo.outCardInfo);
				for (let key = 0; key < outCardInfo["cardInfo"].length; key++) {
					let oneOutCard = outCardInfo["cardInfo"][key];

					let data = {
						seatid: GCache.Desk.getPlayerLocalSeatIDByServerID(oneOutCard["seatid"]),
						cards: []
					};
					let currowPlayer = GCache.Desk.getPlayerByLocalSeatID(data.seatid);

					for (let index = 0; index < oneOutCard["cards"].length; index++) {
						let serverKey = oneOutCard["cards"][index];
						let card = DGZPokerhHelper.key2Local(serverKey);
						if (DGZPokerhHelper.isLocalPokerLegal(card[0], card[1])) {
							data.cards.push(card);
						};
					}
					//记录出牌
					let outCardData = {
						mid: currowPlayer["Player"].mid,
						seatid: currowPlayer["Player"].seatID,
						cardsMap: [].concat(data.cards),
						outState: 0
					};
					GCache.Desk.addOutCardMap(outCardData);

					//toui:通知UI有人出牌了
					EventManager.dispatch(DGZEvent.GAME_PLAYER_OUT_CARDS, outCardData)
					//更新当前轮首次出牌
					if (GCache.Desk.curFirstOutCardMap.length == 0) {
						GCache.Desk.curFirstOutCardMap = data.cards;
					}
					if (outCardData.seatid == GCache.Desk.mySelfPlayer.seatID) {
						GCache.Desk.isCurRoundOutCard = true;
					}
				}
				checkRiot();
				//toui:隐藏所有操作
				EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, null);
				//下一个出牌玩家
				let nextSeatId = GCache.Desk.getPlayerLocalSeatIDByServerID(outCardInfo["seatid"]);
				let nextPlayer = GCache.Desk.getPlayerByLocalSeatID(nextSeatId);
				if (nextPlayer) {
					GCache.Desk.curOptSeat = nextPlayer["Player"].seatID
					let timeOutConf = GCache.Desk.getRoomTimeOutConf()
					let outCardTimeOut = timeOutConf["outCardTimeOut"]

					let nextOutCardData = {
						seatid: GCache.Desk.curOptSeat,
						canThrow: false,
						leftTime: outCardTimeOut,
						isNewTurn: false,
					}
					//开始操作计时
					this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD);
					//toui:通知UI下一位玩家出牌
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI, nextOutCardData)
				}
				
				EventManager.dispatch(DGZEvent.GAME_REAL_START);
			} else {
				//toui:通知UI更新手牌(无动作)
				EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
			}

		}
	}

	/** override 请求：换桌 */
	protected reqGameChangeTable(event, isNeedLogout: boolean = false) {
		let roomStates = GCache.Desk.getRoomStates();
		let currowGameStates = GCache.Desk.getGameStates();
		console.log("请求换桌：===>>>>>>>roomStates = " + roomStates + " currowGameStates = " + currowGameStates)

		if (roomStates >= GConstants.GameRoomState.STATUS_START && roomStates <= GConstants.GameRoomState.STATUS_PLAYING) {
			return;
		}
		if (GCache.User.LoginRoomState == true) {
			//请求一次后本局不在有重新匹配了
			GCache.Desk.isHaveChangeTable = false;
			if (isNeedLogout) {
				console.log("请求换桌 roomStates = " + roomStates + " 已登录 走退出再重新登录流程");
				this._isChangeDesk = true;
				this._deskCache.canExitGame = false;
				this.onReqLogOutInGame();
			} else {
				console.log("请求换桌 roomStates = " + roomStates + " 已登录 直接发送换桌命令");
				this._deskCache.canExitGame = false;
				super.reqGameChangeTable();
			}
			//toui:通知UI刷新准备操作按钮
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.REFRESH_READY);

		} else {
			console.log("请求换桌 roomStates = " + roomStates + " 未登录 先切换成匹配状态 再请求登录");
			this._isChangeDesk = false;
			if (roomStates != GConstants.GameRoomState.STATUS_NORMAL) {
				this.updateCurGameState(GConstants.GameRoomState.STATUS_NORMAL);
			}
			this.reqEnterGameLogin();
		}
	}
	/** 返回：换桌失败 */
	protected receiveChangeTableError(event = null, respData = null) {
		super.receiveChangeTableError(event, respData);
		GCache.Desk.setRoomChangeLevelInfo({}); // 清空升降场信息
		if (respData) {
			let txt = DGZTxt.desk_change_success;
			if (respData["errorCode"] != 0) {
				txt = Utils.string_format(DGZTxt.desk_change_fail, respData["errorCode"]);
			}
			//吐司:换桌失败
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt });
		}
	}

	/** 广播:退出游戏房间成功 */
	protected receiveExitRoomSuccess(event = null, respData = null) {
		GCache.Desk.setRoomChangeLevelInfo({}); // 清空升降场信息
		if (this._isChangeDesk == true) {
			GCache.Desk.canExitGame = false;
		}
		super.receiveExitRoomSuccess();

        if (GCache.SelectGame.isInPrivateRoom()) {
            this.detailExitGame(false);
        } else {
            //换桌模式自动登录
            if (this._isChangeDesk == true) {
                this._isChangeDesk = false;
                this.reqEnterGameLogin();
            }

			// 清空其它玩家信息
			let players = PlayerMgr.getInstance().playerList
			players.forEach((value, index, array) => {
				if(RoomMgr.getInstance().mySeatId != value?.seatId){
					EventManager.dispatch(DGZEvent.GAME_PLAYER_EXIT, value?.userId);
				}
			})
			GCache.Desk.removeOtherPlayers();
        }
	}
	/** 广播:中途退出游戏房间 */
	protected receiveStopPlaying(event = null, respData = null) {
		GCache.Desk.setGameStates(DGZConstant.GameStatus.GAME_STATUS_STOP);
		let packetInfo = {
			"logoutMid": respData["logoutMid"],   //离开的玩家id
			"playerList": respData["playerList"], //玩家信息列表
		};
		let myPlayerInfo = null;
		for (let i = 0; i < packetInfo.playerList.length; i++) {
			let userInfo = packetInfo.playerList[i];
			let temp = {
				"ai": false,
				"money": userInfo["totalmoney"]
			}
			let playerObj = GCache.Desk.getPlayerByMID(userInfo["mid"])
			if (playerObj) {
				playerObj["Player"].updateInfo(temp);
				//取消托管
				EventManager.dispatch(DGZEvent.NET_REQ_GAME_USER_AI, 0);

				let body = {
					"seatid": playerObj["Player"].seatID,
					"mid": playerObj["Player"].mid,
					"isAi": playerObj["Player"].isAI
				}
				//toui:玩家托管状态更新
				EventManager.dispatch(DGZEvent.GAME_USER_AI_CHANGE, body)


			}
			//同步更新玩家身上的钱币
			if (userInfo["mid"] == GCache.User.getUserMid()) {
				myPlayerInfo = userInfo;
				PlayerMgr.getInstance().updateUserProperty(GCache.Desk.MoneyTypeID, userInfo["totalmoney"]);
			}
		}
		if (packetInfo.logoutMid != GCache.User.getUserMid()) {//需要弹出惩罚弹窗
			GCache.Desk.canExitGame = false;

			this.stopScheduler(this._handlerStopPlayShowDialog);
			this._handlerStopPlayShowDialog = this.addScheduler(3, () => {
				this.stopScheduler(this._handlerStopPlayShowDialog);
				GCache.Desk.canExitGame = true;
				if (GCache.Desk.getRoomStates() == GConstants.GameRoomState.STATUS_EXITSUCCESS) {
					//退出游戏场景
					this.detailExitGame(false);
				}
			})

			let nickname = "[ 玩家 ]";
			let turnMoney = 0;
			let moneyName = "";

			let playerInfo = GCache.Desk.getPlayerByMID(packetInfo.logoutMid);
			if (playerInfo && playerInfo["Player"]) {
				nickname = playerInfo["Player"].nickname;
			}
			if (myPlayerInfo) {
				turnMoney = myPlayerInfo["turnMoney"];
			}
			moneyName = GCache.Desk.getMoneyNameByID(GCache.Desk.MoneyTypeID);

			let content = Utils.string_format(DGZTxt.exit_dailog_player_exit, nickname, turnMoney, moneyName);

			let param = {
				txt_title: "  ",
				txt_desc: content,
				notshowClose: true,
				buttonsMap: [
					{
						label: GameTxt.common_btn_queding,
					},
				],
			}
			//隐藏扣王状态不扣了标识
			EventManager.dispatch(DGZEvent.GAME_PALYER_NOPLACEKING, null, false)
			//toui:通知UI弹出对话框
			EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.PopWindow, param);
			//更新我的信息数据
			this.refreshMySelfInfo();

		}

		super.receiveStopPlaying(event, respData);
	}

	/** 请求：下一局 */
	reqGameNext(event) {
		let roomStates = GCache.Desk.getRoomStates();
		console.log("请求下一局（两种状态：退出登录再准备 自动准备）:当前房间状态:" + roomStates);

		if (GCache.User.LoginRoomState == true) {
			if (roomStates == GConstants.GameRoomState.STATUS_READY) {
				console.log("请求下一局 登录成功了 当前已经是准备状态 开启自动准备")
				this._isAutoReady = true;
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
			} else if (roomStates == GConstants.GameRoomState.STATUS_NORMAL) {
				console.log("请求下一局 登录成功了 当前匹配状态 开启为显示准备")
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
			} else if (roomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
				console.log("请求下一局 登录成功了 当前结算状态 开启自动准备")
				this._isAutoReady = true;
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
			} else {
				console.error("请求下一局 登录成功了 未处理的操作: roomStates = " + roomStates + " getGameStates = " + GCache.Desk.getGameStates());
			}
		} else {
			console.error("请求下一局 登录失败了 先切换为匹配模式 再开启登录");
			this._isAutoReady = false;
			this.resetIntoGameDataToLogin();
			this.updateCurGameState(GConstants.GameRoomState.STATUS_NORMAL);
			this.reqEnterGameLogin();
		}
	}

	/** 广播:收到升降场信息 */
	protected receiveRoomLevelUp(event, respData) {
		super.receiveRoomLevelUp(event, respData);
		if (respData) {
			console.log("广播:收到升降场信息");
			let packetInfo = {
				"level": respData["level"],        //目标场次level
				"flag": respData["flag"],         //降级=-1   升级=1
				"exp": respData["exp"],          //经验值，目前不送经验
				"msg": respData["msg"],          //信息
				"baseChip": respData["baseChip"],     //目标场次的底注
				"dis": respData["dis"],          //flag==-1时表示持有银币与原场次银币的差额   flag==1时暂时为0
			}


			let contentTxt = "";
			let moneyName = GCache.Desk.getMoneyNameByID(GCache.Desk.MoneyTypeID);

			if (packetInfo.flag == -1) {//设置降场数据
				contentTxt = Utils.string_format(DGZTxt.exit_dailog_level_change_bottom, moneyName);
			} else {
				contentTxt = Utils.string_format(DGZTxt.exit_dailog_level_change_top, moneyName);
			}
			if (GCache.SelectGame.isLevelExist(GCache.Desk.getCurGameID(), packetInfo.level) == true) {
				packetInfo["degradeInfo"] = {};

				if (packetInfo.flag == -1) {//设置降场数据
					let degradeInfo = {
						"disMoney": packetInfo.dis,       //还缺多少钱
						"curGameId": GCache.Desk.getCurGameID(),  //当前游戏id
						"tarLevelId": GCache.Desk.getCurLevelID(),   //被踢到的场次id
					}
					GCache.SelectGame.setDegradeInfo(degradeInfo);
					packetInfo["degradeInfo"] = degradeInfo;

				}
				let exp = GCache.User.getUserGameExp() + packetInfo.exp;
				GCache.User.updateDataGameKey("exp", exp)
				GCache.SelectGame.setRoomUpLevelInfo(packetInfo);

				// 更新经验值
				GCache.Desk.mySelfPlayer.exp = GCache.User.getUserGameExp();
			}

			// if (packetInfo.flag == -1) {//降场数据
			// 	// this._showRoomLevelGift(1, packetInfo.level);
			// 	return;
			// }

		// 	GCache.Desk.canExitGame = false;
		// 	this.stopScheduler(this._handlerLevelChangeShowDialog);
		// 	let time = 3;
		// 	if (GCache.Desk.getRoomStates() == GConstants.GameRoomState.STATUS_GAMEOVER) {
		// 		time = time + DGZConstant.DgzTimeConfig.ChupaiToJieSuan;
		// 	}
		// 	this._handlerLevelChangeShowDialog = this.addScheduler(time, () => {
		// 		this.stopScheduler(this._handlerLevelChangeShowDialog);
		// 		if (GCache.Desk) {
		// 			console.log("升降场定时器回调>>>>");
		// 			GCache.Desk.canExitGame = true;
		// 			//强行退出游戏场景
		// 			EventManager.dispatch(DGZEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
		// 		}
		// 	})
		// 	const self = this;

		// 	let param = {
		// 		txt_title: "  ",
		// 		txt_desc: contentTxt,
		// 		notshowClose: true,
		// 		buttonsMap: [
		// 			{
		// 				label: GameTxt.common_btn_queding,
		// 				click: () => {
		// 					//强行退出游戏场景
		// 					EventManager.dispatch(DGZEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
		// 				}
		// 			},
		// 		],
		// 	}
		// 	//toui:通知UI弹出对话框
		// 	EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.PopWindow, param);

		}
	}
	/** 同步更新我的数据 */
	refreshMySelfInfo() {
		if (!GCache.Desk) {
			return;
		}
		if (!GCache.Desk.mySelfPlayer) {
			return;
		}
		console.log("refreshMySelfInfo:更新我的信息数据===>")
		let moneyID = GCache.Desk.MoneyTypeID;
		let money = GCache.User.getUserMoneyByID(moneyID);

        if (GCache.SelectGame.isInMatchRoom()) {

        } else if (GCache.SelectGame.isInPrivateRoom()) {

        } else {
            GCache.Desk.mySelfPlayer.updateInfo({ "money": money });
        }

		//用户信息有更新
		EventManager.dispatch(DGZEvent.USER_UPDATE_INFO);
	}
	/** 破产结果通知 */
	protected receiveBankUpBack(event, isSuccess, param) {
		super.receiveBankUpBack(event, isSuccess, param)
		this.refreshMySelfInfo();
	}

	/** 开启自动准备 */
	public StartAutoReady(isSend: boolean = false) {
		console.log("[ StartAutoReady ]开启自动准备>>>", isSend);
		this.StopAutoReady();
		if (isSend == true) {
			console.log("自动准备倒计时：人为提前操作 关闭结算界面 并发送继续:>>>");
			GCache.Desk.canExitGame = true;
			//请求一次后本局不在有重新匹配了
			GCache.Desk.isHaveChangeTable = false;
			//toui:通知UI刷新准备操作按钮
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.REFRESH_READY);
			//关闭结算
			EventManager.dispatch(DGZEvent.GAME_DO_OVER_CLOSE);
			EventManager.dispatch(DGZEvent.NET_REQ_GAME_NEXT);
			return;
		} else {
			this._handlerAutoReady = this.addScheduler(DGZConstant.DgzTimeConfig.AutoReadyCount, () => {
				console.log("自动准备倒计时：关闭结算界面 并开始发送继续:>>>");
				GCache.Desk.canExitGame = true;
				//请求一次后本局不在有重新匹配了
				GCache.Desk.isHaveChangeTable = false;
				//toui:通知UI刷新准备操作按钮
				EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.REFRESH_READY);
				//关闭结算
				EventManager.dispatch(DGZEvent.GAME_DO_OVER_CLOSE);
				EventManager.dispatch(DGZEvent.NET_REQ_GAME_NEXT);
				DGZController.getInstance().StopAutoReady();
			});
			console.log("[ StartAutoReady ]开启自动准备>>>是否开启倒计时成功了 ", this._handlerAutoReady);
		}
	}
	/** 关闭自动准备 */
	public StopAutoReady() {
		this.stopScheduler(this._handlerAutoReady);
		this._handlerAutoReady = null;
	}
	/** 检测是否发送了自动准备 */
	public CheckAutoReady(): boolean {
		return this._handlerAutoReady == null;
	}


	/**
	 * 开始一个倒计时
	 * @param key 关键字
		
	 */
	StartCountTime(key, time = null) {
		let isClearAll = true;
		let timeoutConf = GCache.Desk.getRoomTimeOutConf()
		switch (key) {
			case DGZConstant.COUNT_TIME_TYPE.READY:
				break;

			case DGZConstant.COUNT_TIME_TYPE.OPT_KOUDI:
				time = timeoutConf["placeBaseTimeOut"];
				break;
			case DGZConstant.COUNT_TIME_TYPE.OPT_KOUWANG:
				if (Utils.isNull(time)) {
					time = timeoutConf["placeKingTimeOut"];
				}
				break;
			case DGZConstant.COUNT_TIME_TYPE.OPT_JINGGONG:
				time = timeoutConf["tributeTimeOut"];
				break;
			case DGZConstant.COUNT_TIME_TYPE.OPT_FANGONG:
				time = timeoutConf["tributeTimeOut"];
				break;
			case DGZConstant.COUNT_TIME_TYPE.OPT_GAIZHU:
				time = timeoutConf["robTimeOut"];
				break;
			case DGZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD:
				time = timeoutConf["outCardTimeOut"];
				break;
			default:
				break;
		}
		time = Number(time);
		if (Number.isNaN(time)) {
			console.error("倒计时数子转Number失败" + key);
			console.log("timeoutConf=",timeoutConf)
			return;
		}
		super.StartCountTime(key, time - 1, (time, key) => {
			//toui:通知ui更新定时器
			EventManager.dispatch(DGZEvent.GAME_TOAST_CLOCK_UPDATE, time, key);
		}, (time, key) => {
			//toui:通知ui停止定时器
			EventManager.dispatch(DGZEvent.GAME_TOAST_CLOCK_STOP, time, key);
		}, isClearAll);
	}

	/**
	 * 广播互动道具使用结果
	 * @param event 
	 * @param info 
	 */
	protected onBroadUseProps(event: string, info){
		super.onBroadUseProps(event, info);
		if(info && info.propTarget){
			let quesArr = info.propTarget.split(',');
			if(quesArr && quesArr[0] && quesArr[1]){
				let splayer = GCache.Desk.getPlayerByServerSeatID(Number(quesArr[0]))
				let tplayer = GCache.Desk.getPlayerByServerSeatID(Number(quesArr[1]))
				let config = DGZConstant.HuDongPropConf.anim[info.propType]
				if(config && splayer && tplayer){

					let fromUid = Utils.number_valueOf(splayer.mid, 0);
					let toUid = Utils.number_valueOf(tplayer.mid, 0);
					let data = { uid: fromUid, prop_id: info.propType, to_uid: toUid};
					console.log("有玩家发互动道具了==>DGZ", info);
					for(let i = 0; i < info.propUseNum; i ++){
						// 每隔0.1s播放一次动画
						this.addSchedulerOnce(0.1 * i, () => {
							EventManager.dispatch(DGZEvent.VIEW_DESK_ANI_PLAY, DGZConstant.AnimNormal.HudongProp, data);
						})
					}
				}
			}
		}
	}

	/**显示结算破产礼包 */
	onShowBankruptGift(){
		if(GCache.BankrupData.isMineBankrupt()){
			EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.BankupGift);
		}
	}

	/**
     * 游戏降场支付礼包
     * 子游戏需要重写！！！
     */
	onShowGameLevelDownGift(param){
	    EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GameLevelDownGift, param);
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
	/**广播: 天梯分变化 */
	receiveLadderScoreChange(event, respData) {
		console.log(respData, "天梯分变化==>")
		if (respData) {
			let dataLadder = respData.userList;
			for (let i = 0; i < dataLadder.length; i++) {
				const element = dataLadder[i];
				if (element.mid == GCache.User.getUserMid()){
					Platform.setPlatformCloudStorage([{
						key: 'ttScoreRank',
						value: element.ladderScore || 0
					}], (res)=>{
						console.log('设置天梯分数=>', element.ladderScore || 0);
						// 更新游戏好友数据
						if(Platform.isWXPlatform() && Platform.WxAuthSettingFriends == 1){
							let data = {}
							data["reLoad"] = true;
							// GCache.SubContext.postMessage(data);
						}
					})
					GCache.User.updateGamePlayRecordByKey(GCache.SelectGame.intoGameData.GameID, GConstants.UserGameRecodeKey.LadderScore, element.ladderScore)
					EventManager.dispatch(AppEvent.LADDER_SCORE_CHANGE, element.ladderScore, element.ladderScoreChange);
				}
			}
		}
	}
    
    /////////////////////////////////////////////私人房/////////////////////////////////////////
    /**
     * 通知换座
     * @param event 
     * @param respData 换座信息
    */
    notifyPrivateRoomChangeSeat(event, respData: inf_PrivateRoomChangeSeatInfo = null) {
        // console.log("通知换座", respData);
    }

    /**
     * 广播换座结果
     * @param event 
     * @param respData 换座信息
    */
    broadcastPrivateRoomChangeSeatResult(event, respData: inf_PrivateRoomChangeSeatResultInfo = null) {
        // console.log("广播换座结果", respData);
                                         
    }

    /**
     * 广播私人房结算
     * @param event 
     * @param respData 私人房结算数据
    */
    broadcastPrivateRoomSettle(event, respData: inf_PrivateRoomSettleInfo = null) {
		
        console.log("广播私人房结算,0x8001：", respData);
        if (Utils.isNull(respData)) {
			return;
        }
		let lastSettleInfo = GCache.PrivateData.getPrivateRoomSettleInfo();
		if(lastSettleInfo != null && (lastSettleInfo.state == 2 || lastSettleInfo.state == 4)){
			// 当前游戏已经结束了，并且存在总结算数据了
			return;
		}
        respData.recordList.forEach((value, index, array) => {
            let player = PlayerMgr.getInstance().findPlayerWithUserId(value.userId);
            if (!Utils.isNull(player)) {
                value.userInfo.nickName = player.gameUserInfo.nickName;
                value.userInfo.sex = player.gameUserInfo.sex;
                value.userInfo.avatar = player.gameUserInfo.avatar_s;
            } else {
                // 容错逻辑：结算时有可能玩家已经退出，没有玩家数据了，拿上一次数据显示
                if (lastSettleInfo != null && !Utils.table_isEmpty(lastSettleInfo.recordList)) {
                    let lastData = lastSettleInfo.recordList[index]
                    if (Utils.isNotNull(lastData)) {
                        value.userInfo.nickName = lastData.userInfo.nickName;
                        value.userInfo.sex = lastData.userInfo.sex;
                        value.userInfo.avatar = lastData.userInfo.avatar;
                    }
                }
            }
			PlayerMgr.getInstance().updatePlayerReadyStatus(value.userId,0);// 取消准备状态
        })

		/** 状态(1 正常结算； 2 总结算； 3 重连； 4中途离开； 5 重置数据) */
		let state = respData.state;
		if(state == 3){
			if(respData?.recordList?.length > 0 ){
				respData.roundsCurrent = respData?.recordList[0].roundsCount
			}else if(respData.roundsCurrent > 0){
				respData.roundsCurrent = respData.roundsCurrent - 1;
			}
		}
		GCache.PrivateData.updateCurRounds({
            current:respData.roundsCurrent,
            total: respData.roundsTotal
        });
        GCache.PrivateData.setPrivateRoomSettleInfo(respData); // 更新结算数据

        if (state == 1) {
			this.onGameOver(); // 更新游戏状态
            this._delayShowSettleView(respData, ()=>{
				
			})
        } else if (state == 4) {
			this.onGameOver(); // 更新游戏状态
            if (!Utils.table_isEmpty(respData.recordList)) {
                if (respData.leaveUserId == GCache.User.getUserMid()) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "你提前离开，牌局结束！" })
                } else {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "有玩家离开，牌局结束！" })
                }
                PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, respData, {});
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
            }
        } else if (state == 2) {
			// /**先显示子游戏结算，再显示总结算*/
			this.onGameOver(); // 更新游戏状态
			console.log("广播私人房结算---------------------", GCache.PrivateData.isLastRounds());
			if(!GCache.PrivateData.isLastRounds() || GCache.PrivateData.getHasDismiss()){
				// 中途解散房间，没有子游戏结算，只弹出总结算
				console.log("广播私人房结算---------1------------");
				PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, respData, {});
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
			}else{

				if (this._settleDataGame) {
					console.log("广播私人房结算---------2------------");
					this._delayShowSettleView(respData)
				}else{
					console.log("广播私人房结算---------4------------");
					PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, respData, {});
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
				}
			}
        }else if(state == 3) {
			// let player = PlayerMgr.getInstance().getMyPlayerInfo()
			// if(player && Utils.table_isEmpty(player.handCards)){
			// 	// 重连，无手牌，说明游戏未开始
			// } else{
			// 	// 游戏进行中
			// 	this.onGamePlaying(); // 重连
			// }
		}
		EventManager.dispatch(AppEvent.UPDATE_PRIVATE_SETTLE_INFO)
    }

	/**
     * 通知解散操作结果
     * @param event 
     * @param respData 解散信息
    */
    onDismissResult(event, respData: inf_PrivateRoomDissmissInfo = null) {
        console.log("通知解散操作结果", respData);
		respData.myUserId = GCache.User.getUserMid()
		PlayerMgr.getInstance().playerList.forEach(player => {
			respData.players.push({
				uid: player.gameUserInfo.userId, // 用户id
				avatar: player.gameUserInfo.avatar_s, // 头像地址
				nickName: player.gameUserInfo.nickName, // 昵称
				sex: player.gameUserInfo.sex, // 性别
				order: player.gameUserInfo.userId == respData.applyUserId ? 1 : 2, // 排序 操作人排序到第一位
			})
		});		
		if(respData.isReqDismiss){
			// 有玩家发起了解散操作
			PopupController.getInstance().onOpenView("", UIID.PrivateDismissPrefab, respData, null, null, true);
		}else{
			// 更新数据
			EventManager.dispatch(AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_OPT, respData);
		}
    }

	/**
     * 广播玩家取消准备状态
     * @param event 
     * @param respData 解散信息
    */
    onPrivateRoomCancelReady(event: string, respData = null) {
		PlayerMgr.getInstance().updatePlayerReadyStatus(respData!.userId,0); // 取消准备状态
		EventManager.dispatch(GameEvent.PRIVATE_CACEL_READY,respData!.userId)
	}
	
	/**
	 * 广播私人房请求再来一轮的操作结果
	 * @param event 
	 * @param info 
	 * @returns 
	 */
    onPrivateRoomContinue(event: string, info: inf_PrivateRoomContinue[] = null) {
		this.onPrivateNextRound();
		if(info == null){ return;}
		PlayerMgr.getInstance().playerList.forEach(player => {
			info.forEach(data =>{
				if(player.userId == data.mid){
					player.isReady = data.isReady; // 同步准备状态
					player.money = data.money; // 同步资产
					GCache.Desk.updatePlayerOnReady(data.mid,data.isReady)
					EventManager.dispatch(DGZEvent.GAME_PLAYER_PREPARE, data.mid);
				}
			});
		});	
		//toui:用户信息有更新
		EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
		let myMid = GCache.User.getUserMid()
		let data = GCache.PrivateData.getPrivateRoomMasterInfo();
		if(data.userId != myMid){
			// 非房主并且未准备的玩家，提示点击准备可以再来一轮
			let player = PlayerMgr.getInstance().findPlayerWithUserId(myMid);
			if(!player.isReady){
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "房主已开启新的一轮，点击准备继续游戏！" })
			}
		}
		EventManager.dispatch(GameEvent.PRIVATE_PLAY_AGAIN)
    }

	/**
	 * 当前轮已经结束，重置房主的准备状态
	 */
	onPrivateMasterInfoUpdate(){
		// if(GCache.PrivateData.getPrivateRoundFinish()){
		// 	let data = GCache.PrivateData.getPrivateRoomMasterInfo();
		// 	let player = PlayerMgr.getInstance().findPlayerWithUserId(data.userId);
		// 	if(player){
        //         if(data.reconnectFlag == 0){
        //             if (player.isReady == 1) {
		// 				if(GCache.PrivateData.isLastRounds()){
		// 					player.isReady = 0; 
		// 				}
		// 				EventManager.dispatch(GameEvent.PRIVATE_CACEL_READY,{userId:data.userId})// 通知取消准备状态
        //             }
		// 		}
		// 	}
		// }
	}

    updatePlayerLadderInfo(event, dataLadder){
		// let ladderInfos = []
		// for (let i = 0; i < dataLadder.length; i++) {
		// 	const element = dataLadder[i];
		// 	ladderInfos.push({
		// 		uid : element.mid, // 玩家id 
		// 		ladderScore : element.WinPoint, // 当前天梯分
		// 		ladderScoreChange : element.Change, // 天梯分变化
		// 	})
		// }
		// // 玩家列表里可能有人走了，又有人来了。PlayerMgr的playerList是当前玩家列表。PlayerMgr只记录后端返回的真实数据
		// PlayerMgr.getInstance().updatePlayersLadderInfo(ladderInfos);
		// // SettleMgr的playerList是结束时的玩家列表。后端没给的是机器人，就由客户端随机生成数据
		// SettleMgr.getInstance().updatePlayersLadderInfo(ladderInfos);

		// if (this._shouldShowSettle){
		// 	this._delayShowSettleView()
		// }
	}
    
    /**
	 * 显示结算界面
	 */
	private onShowSettleView(settleData: any){
		if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
            this._settleDataGame = settleData;
		} else {
            this.showGameOver(settleData)
            this._settleDataGame = null;
        }
	}

	/** 延迟显示结算 */
	private _delayShowSettleView(data: inf_PrivateRoomSettleInfo = null, callBack: Function = null){
		let handler = this.addSchedulerOnce(0.5,()=>{
			console.log("广播私人房结算---------3------------");
			this.showSettleView(data)
			if(callBack){
				callBack()
			}
		})
	}

	private showSettleView(data: inf_PrivateRoomSettleInfo = null){
        this._settleData = data;
        
        if (this._settleDataGame) {
            this.showGameOver(this._settleDataGame);
            this._settleDataGame = null;
        }

		// this._settleData = data;
		// this._shouldShowSettle = true;
		// if (GCache.SelectGame.isInPrivateRoom()  || !ClientInfo.deviceInfo.ladderFeature) {
		// 	if (SettleMgr.getInstance().daPaixing && SettleMgr.getInstance().daPaixing[RoomMgr.getInstance().mySeatId]){
		// 		EventManager.dispatch(FXJEvent.GAME_OPEN_POPUP, FXJUIID.GameSettleDaPaixingPrefab, data);
		// 	}else{
		// 		EventManager.dispatch(FXJEvent.GAME_OPEN_POPUP, FXJUIID.GameSettlePrefab, data);
		// 	}
		// 	this._settleData = null
		// 	this._shouldShowSettle = false;
		// }else{
		// 	let userInfo = PlayerMgr.getInstance().getMyPlayerInfo()
		// 	if (typeof(userInfo.gameUserInfo.ladderScore) == "number"){
		// 		if (SettleMgr.getInstance().daPaixing && SettleMgr.getInstance().daPaixing[RoomMgr.getInstance().mySeatId]){
		// 			EventManager.dispatch(FXJEvent.GAME_OPEN_POPUP, FXJUIID.GameSettleDaPaixingPrefab, this._settleData);
		// 		}else{
		// 			EventManager.dispatch(FXJEvent.GAME_OPEN_POPUP, FXJUIID.GameSettlePrefab, this._settleData);
		// 		}
		// 		this._settleData = null
		// 		this._shouldShowSettle = false;
		// 	}
		// }
		// if (GCache.SelectGame.isNormalRoom()) {
		// 	// 普通场
		// 	if(GCache.BankrupData.isMineBankrupt()){
		// 		// 请求破产礼包			
		// 		EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_GIFT_CONF, this._intoGameData.GameID)
		// 	}
		// }
	}

    exitsSettleView(event: string) {
        // 关闭子游戏结算再弹出私人房结算
        if (GCache.SelectGame.isInPrivateRoom()) {
            if (Utils.isNull(this._settleData)) {
                return
            }

            if (this._settleData.state == 2) {
                PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, this._settleData, {});
            }
        }
    }

	
	onGetLoseAdConfig(event: string, isSuccess: any, info: any, reqData: any) {
		// throw new Error("Method not implemented.");
	}
}

