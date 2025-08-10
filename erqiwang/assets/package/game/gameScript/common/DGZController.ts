/**
 * Name = DGZController
 * URL = db://assets/package/game/core/DGZController.ts
 * Time = Sat May 28 2022 11:23:16 GMT+0800 (中国标准时间)
 * Author = xueya
 * 打滚子游戏管理控制类
 */

import { v3, Vec3 } from "cc";
import { GameSwitchConf } from "../../../../config/GameConfig";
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
import { DGZRes, DGZUIID } from "./DGZRes";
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

	_outCardDelaySchedule = -1;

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
		
		//广播:游戏 开始
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_START, this.receiveGameStart)
		//广播:游戏 开始发牌
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_DEAL_CARDS, this.receiveStartFaPai)
		//广播：某人叫分回应
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_CALL_SCORE, this.receiveCallScore)
		//请求:轮到谁叫分
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_CALL_SCORE_START, this.receiveCallScoreStart)
		//广播:叫分错误
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_CALL_SCORE_ERROR, this.receiveCallScoreError)
		//广播:玩家抢庄成功(提供庄家和花色信息)
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_BANKER, this.receiveBanker)
		//请求:玩家请求对家改主
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_MAIN_COLOR, this.receiveMainColor)
		//广播:有玩家请求了对家改主
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_MAIN_COLOR_ERROR, this.receiveMainColorError)
		//广播:扣底牌结束
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLACE_BASE, this.receivePlaceBaseEnd)
		//广播:玩家扣底了
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLACE_BASE_START, this.receivePlaceBaseStart)
		//广播:广播扣底牌错误
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLACE_BASE_ERROR, this.receivePlayerPlaceBaseError)

		//广播：哪个用户出牌
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD_START, this.receivePlayerOutCardsStart)
		//广播:玩家出牌
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD, this.receivePlayerOutCards)
		//广播:玩家出牌错误
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD_ERROR, this.receivePlayerOutCardsError)
		//广播：一局游戏结束
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_OVER, this.receiveGameOver)
		//广播：游戏上轮信息
		this.addModelListener(DGZEvent.NET_RECEIVE_LAST_TURN_INFO, this.receiveLastTurnInfo)
		//广播：游戏上轮信息
		this.addModelListener(DGZEvent.NET_RECEIVE_GAME_MAIN_CARDS_INFO, this.receivePlayerMainCardsInfo)

		//请求：客户端叫分
		this.addModelListener(DGZEvent.NET_REQ_CALL_SCORE, this.reqCallScore)
		//请求:客户端确定主色
		this.addModelListener(DGZEvent.NET_REQ_MAIN_COLOR, this.reqMainColor)
		//请求:客户端扣底牌
		this.addModelListener(DGZEvent.NET_REQ_PLACE_BASE, this.reqPlaceBase)
		//请求:客户端出牌
		this.addModelListener(DGZEvent.NET_REQ_OUT_CARD, this.reqPlayerDoOutCards)
		//请求:客户端请求上一轮出牌数据
		this.addModelListener(DGZEvent.NET_REQ_LAST_TURN_INFO, this.reqLastTurnInfo)
		
		//请求:表情
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_FACE, this.reqGameUserFace)
		//请求:聊天
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_CHAT, this.reqGameUserChat)
		//请求:下一局
		this.addModelListener(DGZEvent.NET_REQ_GAME_NEXT, this.reqGameNext)
		this.addModelListener(DGZEvent.NET_RECEIVE_LADDER_SCORE_CHANGE, this.receiveLadderScoreChange)
		
        //退出结算
		this.addModelListener(GameEvent.EXITS_SETTLE_VIEW, this.exitsSettleView);
		// 显示子游戏的结算界面
		this.addModelListener(GameEvent.SHOW_SETTLE_VIEW, this.onShowSettleView);
		/** 开始倒计时 */
		this.addModelListener(DGZEvent.START_CLOCK_COUNTDOWN, this.onStartCountdown);
				
        //所有玩家天梯分数据变化
		this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this.updatePlayerLadderInfo);
		this.addModelListener(AppEvent.USER_HAS_READY, this.onUserHasReady);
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




	/** 广播: 游戏 开始 */
	receiveGameStart(event, respData) {
		this.dump(respData, "广播: 游戏 开始==>");
		if (respData) {
		}
	}

	/** 广播: 游戏 开始发牌 */
	receiveStartFaPai(event, respData) {
		this.dump(respData, "广播: 游戏 开始发牌==>");
		if (respData) {
			// GCache.Desk.dumpPlayers()
			GCache.Desk.resetGameData();

			//更新房间状态
			GCache.Desk.setGameStates(DGZConstant.GameStatus.NANCEQW_GAME_DEALCARD)
			this.updateCurGameState(GConstants.GameRoomState.STATUS_START);
			GCache.PrivateData.updateCurRounds();
			//toui:隐藏玩家准备操作
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_REQ_READY);

            EventManager.dispatch(DGZEvent.BROADCAST_GAME_START);

			GCache.Desk.scorerScore = 0;
			GCache.Desk.bankerScore = 0;
			//设置初始CardsMap
			GCache.Desk.originalCardsMap = DGZPokerhHelper.key2LocalList(respData["handCards"])
			this.dump(GCache.Desk.originalCardsMap, "手牌")
			// let timeOut = this.addScheduler(0.5, () => {
				// this.stopScheduler(timeOut);
				//清除准备手势
				EventManager.dispatch(DGZEvent.GAME_CLEAR_PREPARE);
				//toui:通知UI开始发牌
				EventManager.dispatch(DGZEvent.GAME_START_FAPAI, false);
				//toui:通知UI刷新底部状态
				EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);
				//更新房间状态
				this.updateCurGameState(GConstants.GameRoomState.STATUS_PLAYING);
			// })
		}
	}
	/** 广播:某人叫分回应 */
	receiveCallScore(event, respData) {
		this.dump(respData, "某人叫分回应==>")

		if (respData) {
			//toui:叫分提示
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
			EventManager.dispatch(DGZEvent.GAME_SHOW_PLAYER_CALL_SCORE, respData.userId, respData.score);
			
			//播放音效
			let sexType = "M";
			let palyerObj = GCache.Desk.getPlayerByMID(respData.userId)
			if (palyerObj) {
				let sex = palyerObj.Player.sex;
				sexType = sex == 2? "W" : "M";   
			}
			let effectPath = Utils.string_format(DGZRes.Audio_Call_Score.path, respData.score, sexType);
			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.Audio_Call_Score.bundle, path: effectPath });
		}

		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CALL_SCORE)
	}
	/** 广播：轮到谁叫分 */
	receiveCallScoreStart(event, respData, leftTime = 0) {
		this.dump(respData, "轮到谁叫分==>")

		// DGZPokerhHelper.getTipsLoop([[5,18],[3,7],[2,7],[2,12],[2,11],[2,10],[2,5],[1,12],[1,6]] ,[[4,7],[4,7],[3,2],[3,2],[4,2],[4,2],], 3, false);
		// DGZPokerhHelper.getTipsLoop([[3,14],[3,14],[2,14]], [[5,18],[2,7],[4,9]] ,4, false);
		
		//更新房间状态
		GCache.Desk.setGameStates(DGZConstant.GameStatus.NANCEQW_GAME_ASKSCOR)
		if (respData) {
			if(leftTime == 0) {
				leftTime = GCache.Desk.getRoomTimeOutConf().askScoreTime
			}
			let delayTime = 0;
			if(respData.isMuskCall == 1 || respData.maxScore == 80) {
				delayTime = 1.5;
			}

			this.addSchedulerOnce(delayTime, () => {
				//toui:屏幕中间显示底牌
				let data = {
					"mapArray": [[0,3],[0,3],[0,3],[0,3],[0,3],[0,3],[0,3],[0,3]],
				}
				EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data, true);
				
				EventManager.dispatch(DGZEvent.GAME_HIDE_PLAYER_CALL_SCORE, respData.userId);

				if(respData.userId == GCache.User.getUserMid()) {				
					//toui:通知UI请求叫分
					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CALL_SCORE, respData);

					this.StartCountTime(DGZConstant.COUNT_TIME_TYPE.OPT_CALL_SCORE, leftTime);
				}
				else {
					//toui:叫分提示
					EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_OPT_CALL_SCORE);
					let seatid = GCache.Desk.getPlayerLocalSeatIDByMid(respData.userId);
					//toui:通知UI下一位玩家出牌
					let clockData = {
						seatid,
						leftTime: leftTime
					}
					EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
				}
			})
		}
	}
	/** 广播：叫分错误 */
	receiveCallScoreError(event, respData) {
		this.dump(respData, "叫分错误==>")
		
		if (respData) {

			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_OPT_CALL_SCORE);
			//toui:通知UI请求叫分
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CALL_SCORE);
		
			//toui:通知UI下一位玩家出牌
			let clockData = {
				seatid: 0,
				leftTime: respData.leftTime
			}
			EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		}
	}
	/** 广播:广播庄家 */
	receiveBanker(event, respData, leftTime = 0) {
		this.dump(respData, "广播庄家==>")
		if (respData) {
			if(leftTime == 0) {
				leftTime = GCache.Desk.getRoomTimeOutConf().confirmTypeTime
			}
			
			EventManager.dispatch(DGZEvent.GAME_HIDE_PLAYER_CALL_SCORE);
			GCache.Desk.bankerLocalSeatID = GCache.Desk.getPlayerLocalSeatIDByMid(respData.userId);
			

			//设置底牌Map
			GCache.Desk.bottomCardsMap = DGZPokerhHelper.key2LocalList(respData["cards"]);
			GCache.Desk.bankerScore = respData.score;
			//庄家叫分更新
			EventManager.dispatch(DGZEvent.GAME_BANKER_SCORE_CHANGE)
			
			//更新房间状态
			GCache.Desk.setGameStates(DGZConstant.GameStatus.NANCEQW_GAME_CONFIRMTYPE)

			let data = {
				"mapArray": GCache.Desk.bottomCardsMap,
			}
			this.addSchedulerOnce(1.5, () => {
				// 定庄动画
				EventManager.dispatch(DGZEvent.SHOW_BANK_ANIM, GCache.Desk.bankerLocalSeatID);

				if(GCache.Desk.bankerLocalSeatID != 0) {
					//toui:屏幕中间显示底牌
					EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data)
					//toui:庄家选花色
					EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CHOOSE_MAIN_COLOR);
				}
				else {
					//toui:清除屏幕中间显示底牌
					EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
					EventManager.dispatch(DGZEvent.GAME_INSERT_BASE_CARD, GCache.Desk.bottomCardsMap);

					if(leftTime == 0) {
						leftTime = GCache.Desk.getRoomTimeOutConf().confirmTypeTime
					}
					this.addSchedulerOnce(1, () => {
						EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHOOSE_MAIN_COLOR);

						EventManager.dispatch(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, false);
						let pos = new Vec3(-310, 110, 0);
						
						let clockData = {
							pos: pos,
							leftTime: leftTime - 3
						}
						EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
					});
				}
			})
		}
	}
	/** 广播:广播主色 */
	receiveMainColor(event, respData) {
		this.dump(respData, "广播主色==>")
		if (respData) {
			//toui:叫分提示
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
			
			GCache.Desk.mainColor = respData.zhuType + 1;

			EventManager.dispatch(DGZEvent.SHOW_MAIN_COLOR_ANIM, GCache.Desk.mainColor);
	
			//播放音效
			let sexType = "M";
			let palyerObj = GCache.Desk.getPlayerByMID(respData.userId)
			if (palyerObj) {
				let sex = palyerObj.Player.sex;
				sexType = sex == 2? "W" : "M";   
			}
			let effectPath = Utils.string_format(DGZRes.Audio_Choose_Color.path, GCache.Desk.mainColor, sexType);
			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.Audio_Choose_Color.bundle, path: effectPath });
			
			//toui:通知UI更新手牌(无动作)
			EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD, true);
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHOOSE_MAIN_COLOR)
		}
	}
	/** 广播:广播主色错误 */
	receiveMainColorError(event, respData) {
		this.dump(respData, "广播主色错误==>")
		if (respData) {
			//扣底错误
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_chooseMainColor_error });

			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHOOSE_MAIN_COLOR);

			EventManager.dispatch(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, false);
			let pos = new Vec3(-160, 110, 0);
			
			let clockData = {
				pos: pos,
				leftTime: respData.leftTime
			}
			EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		}
	}
	/** 广播:扣底错误 */
	receivePlayerPlaceBaseError(event, respData) {
		this.dump(respData, "扣底错误==>");
		if (respData) {
			let pos = new Vec3(160, 110, 0);
			let clockData = {
				pos: pos,
				leftTime: respData.leftTime
			}
			EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
			//扣底错误
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeBase_error });
			
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_KOUDI);

			EventManager.dispatch(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, false);
		}
	}

	/** 广播：开始扣底牌 */
	receivePlaceBaseStart(event, respData, leftTime = 0) {
		this.dump(respData, "开始扣底牌==>");
		if (respData) {
			if(leftTime == 0) {
				leftTime = GCache.Desk.getRoomTimeOutConf().placeBaseTime
			}
			//更新房间状态
			GCache.Desk.setGameStates(DGZConstant.GameStatus.NANCEQW_GAME_LEAVEBUTTOM)
			if(respData.userId != GCache.User.getUserMid()) {
				let seatId = GCache.Desk.getPlayerLocalSeatIDByMid(respData.userId);
				let clockData = {
					seatid: seatId,
					leftTime: leftTime
				}
				EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
				//toui:等待扣底
				EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_PLACE_BASE);
			}
			else {
				let pos = new Vec3(160, 110, 0);
				let clockData = {
					pos: pos,
					leftTime: leftTime
				}
				EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
				EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_KOUDI);
	
				EventManager.dispatch(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, false);
			}
		}
		// EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_KOUDI)
	}

	/** 广播：扣底牌结束 */
	receivePlaceBaseEnd(event, respData) {
		this.dump(respData, "扣底牌结束==>");
		if (respData) {
			//toui:叫分提示
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
			//toui:清除屏幕中间显示底牌
			EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
			EventManager.dispatch(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, true);

			//播放音效
			let sexType = "M";
			let palyerObj = GCache.Desk.getPlayerByMID(respData.userId)
			if (palyerObj) {
				let sex = palyerObj.Player.sex;
				sexType = sex == 2? "W" : "M";   
			}
			let effectPath = Utils.string_format(DGZRes.Audio_Place_Base.path, sexType);
			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.Audio_Place_Base.bundle, path: effectPath });
			
			if(respData.userId == GCache.User.getUserMid()) {
				GCache.Desk.addOriginalCards(GCache.Desk.bottomCardsMap);
				GCache.Desk.bottomCardsMap = DGZPokerhHelper.key2LocalList(respData.cards);
				GCache.Desk.delOriginalCards(GCache.Desk.bottomCardsMap);
				//toui:通知UI更新手牌(无动作)
				EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD);
			}
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);
		}
	}
	/** 广播:哪个用户出牌 */
	receivePlayerOutCardsStart(event, respData, leftTime = 0) {
		this.dump(respData, "哪个用户出牌 ==>")
		if (respData) {			
			EventManager.dispatch(DGZEvent.GAME_HIDE_PLAYER_CALL_SCORE);

			//toui:清除屏幕中间显示底牌
			EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
			EventManager.dispatch(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, true);

			EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_HIDE);
			
			//更新房间状态
			let delayTime = 0;
			GCache.Desk.setGameStates(DGZConstant.GameStatus.NANCEQW_GAME_OUTCARD)
			if(respData.newTurn == 1) {
				delayTime = 1;
				GCache.Desk.curFirstOutCardMap = null;
				if(leftTime == 0) {
					this.addSchedulerOnce(1, () => {
						//toui:通知UI清理牌桌出的牌
						EventManager.dispatch(DGZEvent.GAME_CLEAR_OUTCARD);
					})
				}
			}

			if(leftTime == 0) {
				leftTime = GCache.Desk.getRoomTimeOutConf().outCardTime
			}

			this.stopOutCardDelaySchedule();
			this._outCardDelaySchedule = this.addSchedulerOnce(delayTime, () => {
				//toui:通知UI玩家出牌错误
				if(respData.userId == GCache.User.getUserMid()) {
					// 出牌提示
					let handCards = Utils.clone(GCache.Desk.originalCardsMap);
					let firstCards = Utils.clone(GCache.Desk.curFirstOutCardMap);
					let mainColor = GCache.Desk.mainColor;
					let outCardTipInfo = DGZPokerhHelper.getTipsLoop(handCards, firstCards, mainColor, respData.newTurn == 1 || (!firstCards || firstCards.length == 0));
					GCache.Desk.outCardTipsInfo = outCardTipInfo;

					EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI, respData)
	
					// 通知刷新可点击牌
					EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_CAN_CLICK, outCardTipInfo.canSelectAll, outCardTipInfo.canSelectCards);
				}
				
				let seatid = GCache.Desk.getPlayerLocalSeatIDByMid(respData.userId);
				let clockData = {
					seatid,
					leftTime: leftTime
				}
				EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
	
			})

			// 播放破动画
			if(respData.scorePo == 1) {
				//特殊分数需要播放动画
				// let aniType = DGZConstant.ANI_TYPE.SCORE_DASUI
				// //toui:通知UI播放特殊分数的动作
				// EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, aniType)
				
				let data = {fromSeatId: -1, resConf: DGZRes.Picture_Po, 
					scale: v3(1, 1, 1), offset: v3(90, -48, 0)};
				EventManager.dispatch(DGZEvent.VIEW_DESK_ANI_PLAY, DGZConstant.AnimNormal.PlayGamePaixing, data);

				//播放音效
				let sexType = "M";
				let palyerObj = GCache.Desk.getPlayerByMID(respData.userId)
				if (palyerObj) {
					let sex = palyerObj.Player.sex;
					sexType = sex == 2? "W" : "M";   
				}
				let effectPath = Utils.string_format(DGZRes.Audio_Score_Po.path, sexType);
				EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.Audio_Score_Po.bundle, path: effectPath });
			}

			let packetInfo = {
				"score": respData["scoreTurnNum"],    //得分者所得的分数
				"cards": respData["cards"],    //
			}

			if(packetInfo.score > 0) {
				let lastScore = GCache.Desk.scorerScore;
				GCache.Desk.scorerScore = respData.scoreTotalNum;
				let localCards = []
				for (let index = 0; index < packetInfo.cards.length; index++) {
					let cardMap = DGZPokerhHelper.key2Local(packetInfo.cards[index])
					if (cardMap && cardMap[0] != 0 && cardMap[1] != 0) {
						localCards.push(cardMap)
					}
				}

				//播放音效
				let sexType = "M";
				let palyerObj = GCache.Desk.getPlayerByMID(respData.getScoreUserId)
				if (palyerObj) {
					let sex = palyerObj.Player.sex;
					sexType = sex == 2? "W" : "M";   
				}
				let effectPath = Utils.string_format(DGZRes.Audio_Get_Score.path, sexType);
				EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.Audio_Get_Score.bundle, path: effectPath });

				let uiData = {
					scorerLastScore: lastScore,
					scorerCurScore: GCache.Desk.scorerScore,
					scoreCards: [].concat(localCards),
					isShowPrevBtn: true,
				}
				// GCache.Desk.scorerScore = lastScore + packetInfo.score
				// uiData.scorerCurScore = GCache.Desk.scorerScore
				//toui:通知UI更新得分情况
				EventManager.dispatch(DGZEvent.GAME_PLAYER_SCORE_UPDATE, uiData)
			}
		}
	}

	/** 广播:有玩家出牌 */
	receivePlayerOutCards(event, respData, isReconnect = false) {
		this.dump(respData, "有玩家出牌了==>")
		if (respData) {
			let packetInfo = {
				mid: respData["userId"],         //出牌者的mid
				cards: respData["cards"],     //出的牌
			}

			this.stopOutCardDelaySchedule();

			let playerObj = GCache.Desk.getPlayerByMID(packetInfo.mid)

			
			// 通知刷新可点击牌
			EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_CAN_CLICK, true);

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
			//是否结束
			let isFinally = false;
			if (seatid == 0 && !isReconnect) {
				GCache.Desk.isCurRoundOutCard = true;
				GCache.Desk.delOriginalCards(cardsMap);
				
				if (GCache.Desk.originalCardsMap.length == 0) {
					isFinally = true;
				}
			}
			//记录出牌
			let outCardData = {
				mid: packetInfo.mid,
				seatid: seatid,
				cardsMap: [].concat(cardsMap),
			};
			let isAddMax =  GCache.Desk.addOutCardMap(outCardData);
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);

			outCardData["isAddMax"] = isAddMax;


			//设置首轮出牌标志(每一圈的首轮出牌)
			let firstOutCards = GCache.Desk.curFirstOutCardMap;
			// 播放出牌音效
			this.playCardEffect(firstOutCards, outCardData.cardsMap, seatid, isAddMax)
			if (Utils.table_isEmpty(firstOutCards)) {
				GCache.Desk.curFirstOutCardMap = cardsMap;
				//此处要清理出的牌
			}
			
			//toui:通知UI请求出牌完成
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHUPAI);

			//toui:通知UI有人出牌了
			EventManager.dispatch(DGZEvent.GAME_PLAYER_OUT_CARDS, outCardData)

			if (GCache.Desk.getLastOutCardData().length == 4) {
				//toui:通知UI刷新底部状态
				EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE)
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
			// 甩牌失败，强制出小
			if(respData.errCode == 6) {
				//tips:当前出牌不符合规则
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_outcard_shuaipai_fail })
			}
			else {
				let clockData = {
					seatid: 0,
					leftTime: respData.leftTime
				}
				EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
				//toui:通知UI玩家出牌错误
				EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI_ERROR)
				//toui:刷新手牌为未选中
				EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
	
				//tips:当前出牌不符合规则
				EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_outcard_resp_fail })
			}
		}
	}
	/** 广播：用户有主、无主情况 */
	receivePlayerMainCardsInfo(event, respData) {
		this.dump(respData, "用户有主、无主情况==>")
		if (respData) {
			//toui:用户有主、无主情况
			EventManager.dispatch(DGZEvent.GAME_SHOW_MAIN_CARD_INFO, respData);
		}
	}
	/** 广播: 游戏结束 */
	receiveGameOver(event, respData) {
		this.dump(respData, "游戏结束==>")
		if (respData) {
			//设置自动退出房间的状态 必须弹出结算界面
			GCache.Desk.canExitGame = false;
			//关闭所有倒计时
			this.StopCountTime();
			GCache.Desk.setGameStates(DGZConstant.GameStatus.NANCEQW_GAME_GAMEOVER)

			
			//玩家
			let playerDataInfo = {};
			for (let i = 0; i < respData.playerInfo.length; i++) {
				let v = respData.playerInfo[i]
				let user = {
					"mid": v["userId"],                      //玩家id
					"totalMoney": v["totalMoney"],        //玩家最终钱数
					"turnMoney": v["turnMoney"],          //玩家当局输赢的钱数
					"turnExp": v["turnExp"],              //玩家当局增加的经验值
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
					let isWin = user.turnMoney >= 0;
					updateData.result = isWin == true ? 1 : -1


					if (playerObj) {
						updateData.exp = updateData.exp + playerObj["Player"].exp
						playerObj["Player"].updateInfo(updateData)
					}
					//同步更新玩家身上的钱币、输赢记录
					if (user.mid == GCache.User.getUserMid()) {
						PlayerMgr.getInstance().updateUserProperty(GCache.Desk.MoneyTypeID, user.totalMoney);
						
						GCache.User.updateGamePlayRecordByKey(GCache.Desk.getCurGameID(), isWin == true ? GConstants.UserGameRecodeKey.Win : GConstants.UserGameRecodeKey.Lose);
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

				playerDataInfo[seatid] = user
			}

			//重置玩家自身的准备状态(改为未准备)
			GCache.Desk.updatePlayerOnReady(GCache.Desk.mySelfPlayer.mid, 0);
			// 显示结算界面时，玩家退出，这里先暂存数据
			respData.playerInfo.forEach(result => {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result?.userId);
				if(playerInfo) {
					result["gameUserInfo"] = playerInfo.gameUserInfo;
					let localSeatId = GCache.Desk.getPlayerLocalSeatIDByMid(playerInfo.userId);
					result["localSeatId"] = localSeatId;
				}
			});

			// 显示结算界面时，玩家退出，这里先暂存数据
			respData.chongguangList.forEach(result => {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result?.userId);
				if(playerInfo) {
					result["gameUserInfo"] = playerInfo.gameUserInfo;
				}
			});

			GCache.Desk.updateRoomSettleInfo(respData);

			this.onShowSettleView(respData);
			//更新房间状态:结算中
			this.updateCurGameState(GConstants.GameRoomState.STATUS_GAMEOVER);
			GCache.Desk.resetGameData();
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);
		}
	}

    showGameOver(body: any) {
		let data = body.baseData;
        let canExit = GCache.Desk.canExitRound;
        // if (data.isContinueGame == false) {
        //     console.log("通知大厅游戏结束了", canExit, data.isContinueGame, data.isAllFinished)
        // } else {//开启一锅场自动准备
        //     this.StartAutoReady();
        // }

		// 显示扣底，保底情况
		
		EventManager.dispatch(DGZEvent.GAME_KOUDI_STATUS, body)

		// 没有保底成功，显示扣底分数
		if(body.winBase !- 1) {
			GCache.Desk.scorerScore = body.getScore;
			let lastScore = body.getScore - body.baseScore * body.baseScoreMul
			let uiData = {
				scorerLastScore: lastScore,
				scorerCurScore: GCache.Desk.scorerScore,
				scoreCards: [],
				isShowPrevBtn: true,
			}
			//toui:通知UI更新得分情况
			EventManager.dispatch(DGZEvent.GAME_PLAYER_SCORE_UPDATE, uiData)
		}

		let cardList = {
			"mapArray": GCache.Desk.bottomCardsMap,
		}
		//toui:屏幕中间显示底牌
		EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, cardList)
        
		let detailCallback = function () {
			//toui:清除屏幕中间显示底牌
			EventManager.dispatch(DGZEvent.GAME_CLEAR_SHOWCARD);
        }
        this.stopScheduler(this._handlerGameOver);
        this._handlerGameOver = null;
        this._handlerGameOver = this.addScheduler(DGZConstant.DgzTimeConfig.ChupaiToJieSuan, () => {
            this.stopScheduler(this._handlerGameOver);
            // console.log("真正结算", canExit, data.isContinueGame, data.isAllFinished)
            // toui: 通知UI结算了
            EventManager.dispatch(DGZEvent.GAME_DO_OVER, body);

            detailCallback();
            this._handlerGameOver = null;
        })
    }

	/** 广播: 游戏上轮信息 */
	receiveLastTurnInfo(event, respData) {
		this.dump(respData, "游戏上轮信息==>")
		if (respData) {
			GCache.Desk.serverLastRoundList = respData.lastCardInfoList;	
			EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.GameLastOutCardPrefab)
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
			

			//toui:通知桌子做些重连的清理工作
			EventManager.dispatch(DGZEvent.GAME_RECONNECT_CLEAR_DESK);

			GCache.Desk.resetGameData();
			GCache.Desk.resertPlayer();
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
			

			//房间进程
			GCache.Desk.setGameStates(respData.gameStatus);
			
			this.updateCurGameState(GConstants.GameRoomState.STATUS_PLAYING);
			GCache.PrivateData.updateCurRounds();
			//toui:隐藏玩家准备操作
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_REQ_READY);

            // EventManager.dispatch(DGZEvent.BROADCAST_GAME_START);

			GCache.Desk.scorerScore = 0;
			GCache.Desk.bankerScore = 0;
			//设置初始CardsMap
			GCache.Desk.originalCardsMap = DGZPokerhHelper.key2LocalList(respData.gameInfo["handCards"])
			this.print(GCache.Desk.originalCardsMap, "手牌")
			//清除准备手势
			EventManager.dispatch(DGZEvent.GAME_CLEAR_PREPARE);
			//toui:通知UI开始发牌
			EventManager.dispatch(DGZEvent.GAME_START_FAPAI, true);
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_UPDATE);


			// let isInMatchRoom = GCache.Desk.isInMatchRoom();
			// let isInPrivateRoom = GCache.Desk.isInPrivateRoom();
			// if (isInMatchRoom && isInMatchRoom != isInPrivateRoom) {
			// 	//此处要重新开启socket
			// 	return;
			// }

			//重连后，默认取消托管状态
			EventManager.dispatch(DGZEvent.NET_REQ_GAME_USER_AI, 0);
			//toui:刷新抓分显示
			EventManager.dispatch(DGZEvent.GAME_CLEAR_SCORE);

			if (GCache.Desk.getGameStates() == DGZConstant.GameStatus.NANCEQW_GAME_NONE) {
				GCache.Desk.canExitGame = true;
				return;
			}
            EventManager.dispatch(DGZEvent.BROADCAST_GAME_START);
			//toui:通知UI清理牌桌出的牌
			EventManager.dispatch(DGZEvent.GAME_CLEAR_OUTCARD);

			////////-游戏状态//////
			let currowGameStates = GCache.Desk.getGameStates();
			console.log(`【重连】游戏状态：${DGZConstant.GameStatusDesc[currowGameStates]}`);

			this.addSchedulerOnce(0.1, () => {
				if (currowGameStates == DGZConstant.GameStatus.NANCEQW_GAME_ASKSCOR) {//叫分状态
					// 叫主历史
					respData.scoreInfo.playerScoreList.forEach(scoreInfo => {
						this.receiveCallScore(event, {
							userId: scoreInfo.userId,
							score: scoreInfo.playerScore
						})
					});
	
					// 开始叫主
					this.receiveCallScoreStart(event, respData.scoreInfo, respData.curLeftTime);
				} else if (currowGameStates == DGZConstant.GameStatus.NANCEQW_GAME_CONFIRMTYPE) { //确定花色
					this.receiveBanker(event, respData.confirmColorInfo, respData.curLeftTime);
				} else if (currowGameStates == DGZConstant.GameStatus.NANCEQW_GAME_LEAVEBUTTOM) { //扣底
					// 庄家
					GCache.Desk.bankerLocalSeatID =  GCache.Desk.getPlayerLocalSeatIDByMid(respData.leaveCardInfo.userId);
					// 定庄动画
					EventManager.dispatch(DGZEvent.SHOW_BANK_ANIM, GCache.Desk.bankerLocalSeatID);
					//设置底牌Map
					GCache.Desk.bottomCardsMap = DGZPokerhHelper.key2LocalList(respData.leaveCardInfo["cards"]);
					GCache.Desk.bankerScore = respData.leaveCardInfo.score;
					//庄家叫分更新
					EventManager.dispatch(DGZEvent.GAME_BANKER_SCORE_CHANGE)
	
					// 确定花色
					this.receiveMainColor(event, respData.leaveCardInfo);
	
					this.receivePlaceBaseStart(event, respData.leaveCardInfo, respData.curLeftTime);
				} else {// 庄家
					GCache.Desk.bankerLocalSeatID =  GCache.Desk.getPlayerLocalSeatIDByMid(respData.outCardInfo.userId);
					// 定庄动画
					EventManager.dispatch(DGZEvent.SHOW_BANK_ANIM, GCache.Desk.bankerLocalSeatID);
					//设置底牌Map
					GCache.Desk.bottomCardsMap = DGZPokerhHelper.key2LocalList(respData.outCardInfo["cards"]);
					GCache.Desk.bankerScore = respData.outCardInfo.score;
					//庄家叫分更新
					EventManager.dispatch(DGZEvent.GAME_BANKER_SCORE_CHANGE)
	
					// 确定花色
					this.receiveMainColor(event, respData.outCardInfo);
	
					// 底牌
					this.receivePlaceBaseEnd(event, respData.outCardInfo)
	
					// 出牌历史
					GCache.Desk.curFirstOutCardMap = null;
					respData.outCardInfo.playerOutCardInfo.forEach((outCardInfo, index) => {
						this.receivePlayerOutCards(event, outCardInfo, true);
					})
	
					// 当前出牌
					this.receivePlayerOutCardsStart(event, {
						userId: respData.outCardInfo.currentOutUid,
						scoreTurnNum: respData.outCardInfo.scoreTotalNum,
						scoreTotalNum: respData.outCardInfo.scoreTotalNum,
						cards: respData.outCardInfo.scoreCardList,
						newTurn: respData.outCardInfo.playerOutCardInfo.lenght > 0 ? 0 : 1
					}, respData.curLeftTime);
				}
			})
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

	/** 请求：客户端叫分 */
	reqCallScore(event, score) {
		let sendMsg = {
			cmd: DGZCMDHead.CLIETN_COMMAND_CALL_SCORE,
			body: {
				score: score
			},
		}

		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
	}

	/** 请求：客户端确定主色 */
	reqMainColor(event, mainColor) {
		
		let sendMsg = {
			cmd: DGZCMDHead.CLIETN_COMMAND_MAIN_COLOR,
			body: {
				color: mainColor
			},
		}
		//玩家操作了抢庄/亮
		GCache.Desk.optRobMain = true;
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
	}

	/** 请求：客户端扣底牌 */
	reqPlaceBase(event, needBaseCardsMap) {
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
		if (serverCards.length < 8) {
			let txt = Utils.string_format(DGZTxt.option_placeBase_card_not_enough, 8 - serverCards.length)
			//扣底的牌不够
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return
		} else if (serverCards.length > 8) {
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

	/** 客户端请求上一轮出牌数据 */
	reqLastTurnInfo(event) {
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_LAST_TURN_INFO,
			body: {},
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
	}
	/**
	 * 请求:玩家出牌
	 * @param event 
	 * @param outCardsMap 选择的队列 [[花色，牌值],...]
	 * @param outCardState 出牌状态0/1/2
	 * @returns 
	 */
	reqPlayerDoOutCards(event, outCardsMap) {
		outCardsMap = Utils.nullToDefault(outCardsMap, [])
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

		// if (DGZPokerhHelper.CheckOutCard(localCards, handCardMap, firstCards, mainColor, cardLevel, isStrong) == false) {
		// 	txt = DGZTxt.option_outcard_not_true_cards
		// 	//选牌不规范
		// 	EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
		// 	//toui:刷新手牌为未选中
		// 	EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
		// 	return
		// }
		let sendMsg = {
			cmd: DGZCMDHead.CLIENT_COMMAND_OUT_CARD,
			body: { cards: serverCards},
		}
		EventManager.dispatch(DGZEvent.NET_SEND_MSG, sendMsg)
		//toui:通知UI请求出牌完成
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHUPAI)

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
			console.log("广播私人房结算////////////////////-", GCache.PrivateData.isLastRounds());
			if(!GCache.PrivateData.isLastRounds() || GCache.PrivateData.getHasDismiss()){
				// 中途解散房间，没有子游戏结算，只弹出总结算
				console.log("广播私人房结算////////-1////////////");
				PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, respData, {});
				this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
			}else{

				if (this._settleDataGame) {
					console.log("广播私人房结算////////-2////////////");
					this._delayShowSettleView(respData)
				}else{
					console.log("广播私人房结算////////-4////////////");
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
		let ladderInfos = []
		for (let i = 0; i < dataLadder.length; i++) {
			const element = dataLadder[i];
			ladderInfos.push({
				userId : element.mid, // 玩家id 
				ladderScore : element.WinPoint, // 当前天梯分
				ladderScoreChange : element.Change, // 天梯分变化
			})
		}
		// 玩家列表里可能有人走了，又有人来了。PlayerMgr的playerList是当前玩家列表。PlayerMgr只记录后端返回的真实数据
		GCache.Desk.updatePlayersLadderInfo(ladderInfos);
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
			console.log("广播私人房结算////////-3////////////");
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
		// throw new Error("Method !implemented.");
	}

	onStartCountdown(event, key, maxTime) {
		this.StartCountTime(key, maxTime);
	}

	/**
	* 播放出牌音效
	 */
	playCardEffect(firstOutHand, cardInfo, seatId, isBiggerLast) {
		let mainColor = GCache.Desk.mainColor;

		let outCardInfo = DGZPokerhHelper.getCardType(cardInfo, mainColor);
		
		let sexStr = "M";
		let palyerObj = GCache.Desk.getPlayerByLocalSeatID(seatId)
		if (palyerObj) {
			let sex = palyerObj.Player.sex;
			sexStr = sex == 2? "W" : "M";   
		}
		let sound = "";
		let sha = false;
		let isBiggerFirst = false;
		// 大王和小王特殊
		if(outCardInfo.cardValue.sumCount == 1 && outCardInfo.cardValue.cardTipValue >=25) {
			// 小王音效
			if(outCardInfo.cardValue.cardTipValue == 25) {
				sound =  Utils.string_format(DGZRes.Audio_Card_Small_Joker.path, sexStr); 
			} else {
				sound =  Utils.string_format(DGZRes.Audio_Card_Big_Joker.path, sexStr); 
			}
			if(sound) {
				EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle:DGZRes.Audio_Card_Sha.bundle, path: sound });
			}
			
			return;
		}
		// 首出
		if(!firstOutHand || firstOutHand.length == 0) {
			if(!outCardInfo.cardValue || !outCardInfo.cardValue.cardTipType) { 
				return; 
			}
			// 出主牌
			if(outCardInfo.cardValue.cardTipType == mainColor) {
				if(outCardInfo.cardType == DGZConstant.Card_Type.Single) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Zhu_Single.path, sexStr); 
				} else if( outCardInfo.cardType == DGZConstant.Card_Type.Double) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Zhu_Double.path, sexStr);  
				} else if( outCardInfo.cardType == DGZConstant.Card_Type.TuoLaJi) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Zhu_Three.path, sexStr); 
				} else if( outCardInfo.cardType == DGZConstant.Card_Type.Line) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Zhu_More.path, sexStr); 
				}
			// 出副牌
			} else {
				let cardTypeStr = ["Fangkuai", "Meihua", "Hongtao", "Heitao"];
				if(outCardInfo.cardType == DGZConstant.Card_Type.Single) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Common_Single.path, cardTypeStr[outCardInfo.cardValue.cardTipType - 1], outCardInfo.cardValue.cardTipValue, sexStr); 
				} else if( outCardInfo.cardType == DGZConstant.Card_Type.Double) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Common_Double.path, cardTypeStr[outCardInfo.cardValue.cardTipType - 1], outCardInfo.cardValue.cardTipValue, sexStr);  
				} else if( outCardInfo.cardType == DGZConstant.Card_Type.TuoLaJi) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Common_Three.path, cardTypeStr[outCardInfo.cardValue.cardTipType - 1], sexStr); 
				}
			}
		// 压牌
		} else {
			let firtOutCardInfo = DGZPokerhHelper.getCardType(firstOutHand, mainColor);
			if(DGZPokerhHelper.isBigger(cardInfo, firstOutHand, mainColor)) {
				isBiggerFirst = true;
			} else {
				isBiggerFirst = false;
			}
			// 判断出牌是否都是跟第一家牌同一花色, 注意判断方式不一样
			let allSameCartType = true;
			let lastOutPokerType = firtOutCardInfo.cardValue.cardTipType;
			if(firtOutCardInfo.cardType == outCardInfo.cardType && firtOutCardInfo.cardType != DGZConstant.Card_Type.Error) {
				allSameCartType = outCardInfo.cardValue.cardTipType == lastOutPokerType ? true : false;
			} else {
				for(let i = 0; i < outCardInfo.cardValue.allCardType.length; ++i){
					if(outCardInfo.cardValue.allCardType[i][0] != lastOutPokerType) {
						allSameCartType = false;
						break;
					}
				}                 
			}
			// 跟牌, 保证 出牌与第一家是同花色
			if(allSameCartType) {
				// 主牌牌跟牌
				if(outCardInfo.cardValue.allCardType[0][0] == mainColor) {
					// 大你
					if(isBiggerLast) {
						sound =  Utils.string_format(DGZRes.Audio_Card_Bigger.path, sexStr); 
					// 跟牌
					} else {
						sound =  Utils.string_format(DGZRes.Audio_Card_Follow.path, sexStr); 
					}
				// 副牌跟牌
				} else {
					// 跟牌
					if(outCardInfo.cardType == DGZConstant.Card_Type.Error) {
						sound =  Utils.string_format(DGZRes.Audio_Card_Follow.path, sexStr); 
					// 副牌音效
					} else {
						let cardTypeStr = ["Fangkuai", "Meihua", "Hongtao", "Heitao"];
						if(outCardInfo.cardType == DGZConstant.Card_Type.Single) {
							sound =  Utils.string_format(DGZRes.Audio_Card_Common_Single.path, cardTypeStr[outCardInfo.cardValue.cardTipType - 1], outCardInfo.cardValue.cardTipValue, sexStr); 
						} else if( outCardInfo.cardType == DGZConstant.Card_Type.Double) {
							sound =  Utils.string_format(DGZRes.Audio_Card_Common_Double.path, cardTypeStr[outCardInfo.cardValue.cardTipType - 1], outCardInfo.cardValue.cardTipValue, sexStr);  
						} else if( outCardInfo.cardType == DGZConstant.Card_Type.TuoLaJi) {
							sound =  Utils.string_format(DGZRes.Audio_Card_Common_Three.path, cardTypeStr[outCardInfo.cardValue.cardTipType - 1], sexStr); 
						}
					}
				}
			// 牌色不一样
			} else {
				// 牌色不一样，还能大，只能是主牌压副牌了
				if(isBiggerFirst) {
					sound =  Utils.string_format(DGZRes.Audio_Card_Sha.path, sexStr);
					sha = true;
				// 牌色不一样
				} else {
					sound =  Utils.string_format(DGZRes.Audio_Card_Tie_Pai.path, sexStr);
				}
			}
		}
		if(sound) {
			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle:DGZRes.Audio_Card_Sha.bundle, path: sound });
		}
		return sha;
	}

	stopOutCardDelaySchedule() {
		if(this._outCardDelaySchedule >= 0) {
			this.stopSchedulerOnce(this._outCardDelaySchedule);
			this._outCardDelaySchedule = -1;
		}
	}

	/**
	 * 获取自己是否已经准备了
	 * @returns 
	 */
	onUserHasReady(){
		return PlayerMgr.getInstance().getMyPlayerInfo().isReady == 1
	}

	/**刷新用户资产 */
	onRefreshPropty(){
		let money = GCache.User.getUserMoneyByID(0)
		GCache.Desk.mySelfPlayer.updateInfo({ "money": money });
		EventManager.dispatch(GameEvent.USER_UPDATE_PROPERTY, GCache.User.getUserMid());
	}
}

