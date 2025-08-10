/**
 * Name = DDZController
 * URL = db://assets/package/subGame/ddz/gameScripts/core/DDZController.ts
 * Time = Sat May 28 2022 11:23:16 GMT+0800 (中国标准时间)
 * Author = xueya
 * 斗地主游戏管理控制类
 */

import { GameSwitchConf } from "../../../../../config/GameConfig";
import { GameTxt } from "../../../../../config/GameTxt";
import { Utils } from "../../../../../utils/Utils";
import { GCache } from "../../../../base/cache/GCache";
import { AppEvent } from "../../../../base/config/AppEvent";
import { GConstants } from "../../../../base/config/GameConstant";
import { UIID } from "../../../../base/config/UIConfig";
import { inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomDissmissInfo, inf_PrivateRoomSettleInfo, inf_PrivateRoomUserInfo } from "../../../../base/framework/InterfaceDefines";
import { EventManager } from "../../../../base/framework/manager/EventManager";
import { GameRoomHelper } from "../../../../base/proj/GameRoomHelper";
import { PopupController } from "../../../../base/proj/controllers/PopupController";
import { RoomController } from "../../../../base/proj/controllers/RoomController";
import { SubGameConfig } from "../../../SubGameConfig";
import { CardCount } from "../cache/CardCount";
import { PlayerMgr } from "../cache/PlayerMgr";
import { Room } from "../cache/Room";
import { RoomMgr } from "../cache/RoomMgr";
import { GameWriteAndRead } from "../core/GameWriteAndRead";
import { DDZCMDHead, DDZCmdBinding } from "./DDZCmd";
import { DDZConstant } from "./DDZConstant";
import { DDZEvent } from "./DDZEvent";
import { DDZRes, DDZUIID } from "./DDZRes";
import { DDZTxt } from "./DDZTxt";
import { GameEvent } from "./GameEvent";
import { inf_ReconnectCardNumData, inf_UseCardNumData } from "./InterfaceDefines";
import { PokerHelper } from "./PokerHelper";
import { AiManager, SortStateType } from "./ai/AiManager";
import { Card } from "./ai/Card";
import { GameAiCardCheckInfo, GameAiCardInfo } from "./ai/CardConfig";


export class DDZController extends RoomController {

    private _settleDataGame: any;
    private _settleData: inf_PrivateRoomSettleInfo;
    
	public static getInstance(): DDZController {
		if (!this._instance || this._instance == null) {
			this._instance = new DDZController("DDZController");
		}
		return this._instance;
	}
	public static init(): DDZController {
		if (this._instance) {
			this._instance.clear();
		}
		this._instance = null
		DDZController.getInstance();
		return
	}
	public clear() {
		console.log("[ DDZController ]clear 清理 重置所有定时器");
		super.clear()
		PlayerMgr.getInstance().clear();
        RoomMgr.getInstance().clear(true);
		DDZController._instance = null;
	}
	constructor(name) {
		super(name)
	}
	//是否是请求了换桌
	_isChangeDesk: boolean = false;
	//是否需要自动准备
	_isAutoReady: boolean = false;
	//本轮发牌次数，用于必叫牌提示
	_dealCardTimes: number = 0;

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

	//下一个出牌开始倒计时
	_nextPlayStartSchedule = -1;

	/** 设置换桌状态 */
	public setChangeDesk(state: boolean = false) {
		this._isChangeDesk = state;
	}
	/** override:加载模块 */
	protected onInit(): void {
		super.onInit();
		GCache.setDesk(Room);
		GCache.Desk.setCurGameID(GConstants.GameID.DouDiZhu);

		// GameWriteAndRead.getInstance().initPB();
		GameWriteAndRead.init();
		EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING, DDZCmdBinding.REQ)
		EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING, DDZCmdBinding.RESP)
		this._deskCache = GCache.Desk;
	}
	/**override:初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		super.onInitModuleEvent();
        //////////////////////////////////////////// 丹东红十 /////////////////////////////////////////
        //广播游戏开始
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_START, this.receiveGameStart);
        //广播游戏结束
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_OVER, this.receiveGameSettle);
        //广播发牌信息
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO, this.receiveGameDealCardInfo);
        //用户叫分
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_CALL_SCORE, this.receiveGameCallScore);
        //用户叫抢地主
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_LANDLORD, this.receiveGameLandLord);
        //必叫地主
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_MUST_CALLLORD, this.receiveGameMustCallLord);
        //重连返回的记牌器数据
        this.addModelListener(DDZEvent.NET_RECEIVE_BROADCAST_RECONNECTED_CARDS, this.receiveReconnectCardNum);
        //重连看牌器
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_RECONNECTED_BOTTOM_CARDS_PROP, this.receiveReconnectBottomCardsProp);
		//缓慢出牌提示
		this.addModelListener(DDZEvent.NET_RECEIVE_GAME_SLOW_OUT_CARD_HINT, this.receiveGameSlowOutCardHint);
		//广播明牌
		this.addModelListener(DDZEvent.NET_RECEIVE_GAME_SHOW_CARDS, this.receiveGameShowCards);
		//玩家不出
		this.addModelListener(DDZEvent.NET_RECEIVE_GAME_USER_PASS, this.receiveGamePass);
		//出牌错误
		this.addModelListener(DDZEvent.NET_RECEIVE_GAME_OUTCARD_ERROR, this.receiveGameOutCardError);
		//服务端通知加倍
		this.addModelListener(DDZEvent.NET_RECEIVE_GAME_NOTIFY_MULTIPLE, this.receiveGameNotifyMultiple);


        //广播玩牌开始
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_PLAY_CARD_START, this.receiveGamePlayCardStart);
        //广播玩牌结果
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT, this.receiveGamePlayCardResult);
       	//广播加倍
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_BROADCAST_MULTIPLE, this.receiveGameBroadcastMultiple);
        //广播地主牌
        this.addModelListener(DDZEvent.NET_RECEIVE_GAME_LANDLORD_CARDS, this.receiveGameBroadcastLandLordCards);
        //请求:Client请求
        //请求出牌
        this.addModelListener(DDZEvent.NET_REQ_PLAY_CARD, this.reqGamePlayCard);
		//请求出牌
        this.addModelListener(DDZEvent.NET_REQ_PLAY_CARD_PASS, this.reqGamePlayCardPass);
		//发送叫分
		this.addModelListener(DDZEvent.NET_REQ_CALL_SCORE, this.reqCallScore);
		//叫抢地主
		this.addModelListener(DDZEvent.NET_REQ_LANDLORD, this.reqLandLord);
		//托管
		this.addModelListener(DDZEvent.NET_REQ_AI, this.reqAi);
		//客户端请求明牌
		this.addModelListener(DDZEvent.NET_REQ_SHOW_CARDS, this.reqShowCards);
		//请求加倍
		this.addModelListener(DDZEvent.NET_REQ_ROOM_MULTIPLE, this.reqRoomMultiple);


        /////////////////////////////////////////////////////////////////////////////////////

		// //广播:游戏 开始发牌
		// this.addModelListener(DDZEvent.NET_RECEIVE_GAME_START_CARDS, this.receiveStartFaPai)
		// //广播:阶段信息(客户端根据阶段信息执行不同的操作)
		// this.addModelListener(DDZEvent.NET_RECEIVE_GAME_STATE_INFO, this.receiveGameStateInfo)
		// //广播:游戏真正开始了
		// this.addModelListener(DDZEvent.NET_RECEIVE_GAME_REAL_START, this.receiveGameRealStart)
		// //广播出牌开始
		// this.addModelListener(DDZEvent.NET_BROADCAST_PLAY_START, this.receivePlayStart)
		// //广播现在该哪个用户出牌
		// this.addModelListener(DDZEvent.NET_RECEIVE_GAME_USER_PLAY_START, this.receiveUserPlayStart)
		// //广播:玩家出牌
		// this.addModelListener(DDZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD, this.receivePlayerOutCards)
		//请求:聊天
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_CHAT, this.reqGameUserChat)
		//请求:下一局
		this.addModelListener(DDZEvent.NET_REQ_GAME_NEXT, this.reqGameNext)
		// this.addModelListener(DDZEvent.NET_RECEIVE_LADDER_SCORE_CHANGE, this.receiveLadderScoreChange)
        //所有玩家天梯分数据变化
		this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this.updatePlayerLadderInfo);

		//请求:表情
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_FACE, this.reqGameUserFace)
		/** 开始倒计时 */
        this.addModelListener(DDZEvent.START_CLOCK_COUNTDOWN, this.onStartCountdown);
		//隐藏玩家操作提示
		this.addModelListener(DDZEvent.GAME_PLAYER_OPT_TIPS_HIDE, this.hidePlayerTips)

        //退出结算
		this.addModelListener(GameEvent.EXITS_SETTLE_VIEW, this.exitsSettleView);
		// 显示子游戏的结算界面
		this.addModelListener(GameEvent.SHOW_SETTLE_VIEW, this.onShowSettleView);
		// 使用记牌器道具结果
		this.addModelListener(DDZEvent.NET_RECEIVE_USE_CARDS, this.onUseCardCountProp);
		
		this.addModelListener(DDZEvent.NET_REQ_USE_CARDS, this.onReqUseCardCountProp);

		this.addModelListener(AppEvent.USER_UPDATE_PROPERTY, this.onRefreshPropty);

		
	}
	/** override:场景加载/界面强制重新刷新 */
	public onViewLoad(event = null) {
		//更新房间状态(匹配)
		if (this._gameValid == false) {
			EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
		}
		super.onViewLoad(event);
	}
	/** override:房间登录成功 */
	protected receiveLoginRoomSuccess(event, respData) {
		GCache.Desk.enterRoomUpdate(respData);
		super.receiveLoginRoomSuccess(event, respData);
		if (respData) {
			//保存房间信息（可能存在玩家）
			GCache.Desk.onSaveLoginSuccess(respData);
			//toui:通知UI更新玩家信息
			EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
			//toui:通知UI刷新底部状态
			EventManager.dispatch(DDZEvent.GAME_VIEW_BOTTOM_UPDATE);
			//toui:通知UI刷新连打信息
			// EventManager.dispatch(DDZEvent.GAME_REFRESH_CON_INFO);
			//toui:清理手牌
			EventManager.dispatch(DDZEvent.GAME_CLEAR_OUTCARD);

			//更新房间状态(准备)
			EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);

			if(GCache.Desk.isReadyBeforeChangeTable) {
				this.reqPlayerReady();
				GCache.Desk.isReadyBeforeChangeTable = false;
			}

			// 连炸场火箭不是最大
			let roomInfo = GCache.SelectGame.getCurRoomInfo();
			if(roomInfo) {
				let tabId = roomInfo.tab_id;
				// 6是连炸场
				AiManager.getInstance().isRocketMax = tabId != 6;

				// 0和1是叫抢场和叫分场
				let isCanUseStraightBomb = tabId != 0 && tabId != 1 && tabId != 2;
				AiManager.getInstance().isCanUseStraightBomb = isCanUseStraightBomb;
			}
			EventManager.dispatch(DDZEvent.GAME_LOGIN_ROOM_SUCCESS);// 通知登录房间成功
		}
	}
	/** override: 游戏房间登录失败 */
	protected receiveLoginRoomFail(event, respData) {
		super.receiveLoginRoomFail(event, respData);
		//tips:房间登录失败
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: DDZTxt.room_login_fail });
	}
	// /** override:下发房间信息 */
	// protected receiveRoomInfo(event, respData) {
	// 	super.receiveRoomInfo(event, respData);
	// 	if (respData) {
	// 		GCache.Desk.updateRoomInfo(respData)
	// 	}
	// }
	/** override:server通知准备相关配置信息 */
	protected receiveReadyInfo(event, respData) {
		super.receiveReadyInfo(event, respData);
	}
	/** 显示匹配的相关界面和操作 */
	protected startShowMathChing(isReconn: boolean = false) {
        super.startShowMathChing();
        RoomMgr.getInstance().clear();
		//toui:刷新级牌庄家显示
		EventManager.dispatch(DDZEvent.GAME_UPDATE_BANKER, true);
		//刷新抓分显示
		EventManager.dispatch(DDZEvent.GAME_CLEAR_SCORE);

		//清理玩家操作提示
		EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		EventManager.dispatch(DDZEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(DDZEvent.GAME_OPT_TIPS_HIDE);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(DDZEvent.GAME_PALYER_NOPLACEKING, null, false);
		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
		//停止所有计时
		this.StopCountTime();

		//先保存自己的信息
		// GCache.Desk.insertPlayer(myself, true);
		//toui:通知UI更新玩家界面
		EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
		//toui:用户信息有更新
		EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

		if (isReconn == false) {
			if (GCache.User.isLoginSuccesed() == true && GCache.User.LoginRoomState == false) {
				//toui:通知ui显示匹配
			}
		}

	}
	/** 显示准备的相关界面和操作 */
	protected startShowReady(param = null) {
		console.log("显示准备的相关界面和操作===>", param);
		super.startShowReady();
        RoomMgr.getInstance().clear();
        //toui:刷新级牌庄家显示
		EventManager.dispatch(DDZEvent.GAME_UPDATE_BANKER, true);
		//刷新抓分显示
		EventManager.dispatch(DDZEvent.GAME_CLEAR_SCORE);
		//清理玩家操作提示
		EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		EventManager.dispatch(DDZEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(DDZEvent.GAME_OPT_TIPS_HIDE);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(DDZEvent.GAME_PALYER_NOPLACEKING, null, false);

		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
		//停止所有计时
		this.StopCountTime();

		if (this._isAutoReady) {//自动准备
			this._isAutoReady = false;
			super.reqPlayerReady();
			return;
		}
		//toui:通知ui显示准备
		EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_READY);
		if (param == null) {
			//开始准备倒计时
			this.StartCountTime(DDZConstant.COUNT_TIME_TYPE.READY, GCache.Desk.readyTime);
		}
	}
	/** override:请求玩家请求准备 */
	protected reqPlayerReady() {
		if (GCache.Desk.getRoomStates() != GConstants.GameRoomState.STATUS_READY) {
			console.log("请求玩家请求准备 当前非准备状态 直接返回 不处理")
			return;
		}

        if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {

        } else {
            if (GameRoomHelper.checkIsBankrupt(GCache.Desk.getCurGameID(), GCache.Desk.getCurLevelID()) == true) {//破产了,弹出破产界面
                console.log("请求玩家请求准备 : 破产了 弹出破产界面");
                // GameRoomHelper.checkIsBankruptAfterGameOver();
                //检查破产礼包
                GameRoomHelper.checkShowBankruptView(GCache.Desk.getCurGameID(), GCache.Desk.getCurLevelID(), GCache.Desk.MoneyTypeID);
                return;
            }
        }
		//停止准备倒计时
		super.StopCountTime(DDZConstant.COUNT_TIME_TYPE.READY);

		if (GCache.User.LoginRoomState == false) {
			this._isAutoReady = true;
			this.reqEnterGameLogin();
		} else {
			super.reqPlayerReady();
		}
		//toui:隐藏玩家准备操作
		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_REQ_READY);

	}
	/** override:广播:玩家准备 */
	protected receivePlayerReady(event, respData) {
		super.receivePlayerReady(event, respData);
		if (respData) {
			this._dealCardTimes = 0;
			PlayerMgr.getInstance().updatePlayerReadyStatus(respData.userId, 1);
			//toui:通知UI玩家准备了
			EventManager.dispatch(DDZEvent.GAME_PLAYER_PREPARE, respData.userId);
			//toui:通知UI玩家刷新准备操作状态
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.REFRESH_READY)

		}
	}

	/** override:广播:玩家进入 */
	protected receivePlayerInto(event, respData) {
		super.receivePlayerInto(event, respData);
		if (respData) {
			if (!GCache.Desk) {
				return;
			}
			respData.userId = respData.mid;
			respData.seatId = respData.seatid;
			PlayerMgr.getInstance().addPlayerList(respData);
			//toui:通知UI更新玩家界面
			EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
            //toui:通知UI有人退出
			EventManager.dispatch(DDZEvent.GAME_PLAYER_ENTER, respData.userId);
		}
	}

	// 是否满人
	public isFullUser(){
		if(Utils.table_length(PlayerMgr.getInstance().playerList) == DDZConstant.GjPlayerMaxNum){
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
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid);
			if (playerObj) {
				//tips:用户退出了房间				
				let txt = Utils.string_format(DDZTxt.user_tips_out_room, PlayerMgr.getInstance().getUserNick(playerObj.gameUserInfo));
				// EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: txt });
				console.log(txt);
			}
			//toui:通知UI有人退出
			EventManager.dispatch(DDZEvent.GAME_PLAYER_EXIT, packetInfo["mid"]);

			PlayerMgr.getInstance().deletePlayerLeave(packetInfo.mid);

			// GCache.Desk.isChangePlayer = true;
            GCache.Desk.setIsChangePlayer(true);
			
			//玩家退出本局重新有匹配了
			GCache.Desk.isHaveChangeTable = true;
			//toui:通知UI刷新准备操作按钮
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.REFRESH_READY);
		}
	}
	//开始显示退出成功
	protected startShowExitSuccess() {
		if (!GCache.Desk) {
			return;
		}
		// this.stopScheduler(this._handlerExitSuccessToNext);

		// PlayerMgr.getInstance().clear();

		//toui:通知UI更新玩家信息
		EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);

        if (!GCache.Desk) {
            return;
        }
        if (!PlayerMgr.getInstance().myPlayerInfo) {
            //更新房间状态
            EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
        }
        //更新房间状态
        EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);

		// let lastLastRoomStates = GCache.Desk.getLastLastRoomStates();

		// let time = 0;
		// if (lastLastRoomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
		// 	time = 5;
		// 	this._handlerExitSuccessToNext = this.addSchedulerOnce(time, () => {
		// 		this.stopScheduler(this._handlerExitSuccessToNext);
		// 		if (!GCache.Desk) {
		// 			return;
		// 		}
		// 		if (!PlayerMgr.getInstance().myPlayerInfo) {
		// 			//更新房间状态
		// 			EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
		// 		}
		// 		//更新房间状态
		// 		EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
		// 	})
		// } else {
		// 	console.log("玩家退出 不执行结算延迟操作 ");
		// 	if (!GCache.Desk) {
		// 		return;
		// 	}
		// 	if (!PlayerMgr.getInstance().myPlayerInfo) {
		// 		//更新房间状态
		// 		EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
		// 	}
		// 	//更新房间状态
		// 	EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
		// }
		// console.log("收到了退出成功的消息并开始对应展示===>RoomState:", GCache.Desk.getRoomStates(), "lastLastRoomState:", lastLastRoomStates, "CountTime:", time)

		//更新我的信息数据
		this.refreshMySelfInfo();
	}

    /** 广播游戏开始 */
    receiveGameStart(event, respData) {
        this.print("广播游戏开始", respData);
        
        RoomMgr.getInstance().clear();
		GCache.Desk.resetOpData();

		PlayerMgr.getInstance().initPlayerState();

		RoomMgr.getInstance().addRoomInfoConfig(respData);

        AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
        
        // RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
        
        //toui:隐藏玩家准备操作
		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_REQ_READY);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(DDZEvent.GAME_PALYER_NOPLACEKING, null, false)
		//toui:游戏真正开始了 将牌桌整理下(刷新主牌 底牌 分数 隐藏准备状态)
		//toui:清理手牌
		EventManager.dispatch(DDZEvent.GAME_CLEAR_OUTCARD);
		EventManager.dispatch(DDZEvent.GAME_REAL_START);
		//toui:刷新抓分
		EventManager.dispatch(DDZEvent.GAME_CLEAR_SCORE);
    }

    /** 广播发牌信息 */
    receiveGameDealCardInfo(event, respData) {
        this.print("广播发牌信息", respData);
        if (respData) {
			// 必叫牌提示
			++this._dealCardTimes;
            // RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
            // GCache.Desk.dumpPlayers()
            // AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
            GCache.Desk.resetGameData();

            GCache.PrivateData.updateCurRounds();
            
            //更新房间状态
            EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_START);
            //toui:隐藏玩家准备操作
            EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_REQ_READY);
            
            // 显示发牌
            PlayerMgr.getInstance().updateLeftCards(respData);
            
            // let timeOut = this.addScheduler(0.5, () => {
                // this.stopScheduler(timeOut);
                //清除准备手势
                EventManager.dispatch(DDZEvent.GAME_CLEAR_PREPARE);
                //toui:通知UI开始发牌
                EventManager.dispatch(DDZEvent.GAME_START_FAPAI, true);
                //toui:通知UI刷新底部状态
                EventManager.dispatch(DDZEvent.GAME_VIEW_BOTTOM_UPDATE);
                //更新房间状态
                EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
            
            // })

			// 显示亮牌按钮
			if(RoomMgr.getInstance().roomCfg.multipleShowCards > 0) {
				EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_SHOW_CARDS);
			}
				
        }
    }

    /** 广播用户叫分 */
    receiveGameCallScore(event, respData) {
        this.print("广播用户叫分", respData);

		EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP);
		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
        if(respData) {
			EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
			let leftTime = RoomMgr.getInstance().roomCfg.outCardTimeout;
			RoomMgr.getInstance().setMultipleTimes(respData.multipleTotal);

			if(respData.userId > 0) {
				EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, DDZConstant.PlayCardStateShowCode.STATE_CALLSCORE0 + respData.score);

				if(respData.score > 0) {
					EventManager.dispatch(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, respData);
				}

				// 播放叫牌音效
				let audioList = [
					DDZRes.Audio_CallLandlord_BJDZ,
					DDZRes.Audio_CallScore_1,
					DDZRes.Audio_CallScore_2,
					DDZRes.Audio_CallScore_3,
				]
				let audio = audioList[respData.score];
				if(audio) {	//播放音效
					let sexType = "M";
					let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
					if (palyerObj) {
						let sex = palyerObj.gameUserInfo.sex;
						sexType = sex == 2? "W" : "M";   
					}
					let audioEffect = Utils.string_format(audio.path, sexType);
					EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: audioEffect});
				}

				EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_CALL_SCORE);
			}

			if(respData.nextUserId) {
				this.addSchedulerOnce(respData.userId <= 0 ? 0.7 : 0, () => {
					if (respData.nextUserId == GCache.User.getUserMid()) {
						// respData.time = leftTime;
						let data = {
							time: leftTime,
							userId: respData.nextUserId,
							isMustCall: respData.isMustCall
						}
						EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.nextUserId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
						EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_CALL_SCORE, data);
					} else {
						EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DDZConstant.PlayTipTextConfig.WAIT_CALL_SCORE, leftTime);
		
						let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.nextUserId)
						let clockData = {
							seatId: seatId,
							countdown: leftTime
						}
						EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, clockData)
					}
				})
			}
        }
    }

    /** 广播用户叫抢地主 */
    receiveGameLandLord(event, respData) {
        this.print("广播用户叫抢地主", respData);

		let multipleTotal = RoomMgr.getInstance().getMultipleTimes();
		if(respData.multipleTotal <= 1 || (respData.multipleTotal == respData.multiple) ||
		multipleTotal <= 1) {
			respData.actionStatus = 1;
		}

		if(respData.multiple == 0) {
			respData.multiple = respData.multipleTotal / multipleTotal;
		}

		EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP);
		if(this._dealCardTimes > 1) {
			this._dealCardTimes = 1;
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "连续三局无人叫地主将系统自动分配地主"})
		}
		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
        if(respData) {
			EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
			let leftTime = RoomMgr.getInstance().roomCfg?.outCardTimeout || 0;
			
			if(respData.multiple > 1) {
				RoomMgr.getInstance().setMultipleTimes(respData.multiple * RoomMgr.getInstance().getMultipleTimes());
			}
			else {
				RoomMgr.getInstance().setMultipleTimes(respData.multipleTotal);
			}

			if(respData.userId > 0) {
				let status = DDZConstant.PlayCardStateShowCode.STATE_NO_CALL + respData.action + (1 - respData.actionStatus) * 2;
				EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, status);

				// 播放叫牌音效
				let audioList = [
					DDZRes.Audio_CallLandlord_BJDZ,
					DDZRes.Audio_CallLandlord_JDZ,
					DDZRes.Audio_CallLandlord_BQDZ,
					DDZRes.Audio_CallLandlord_QDZ,
				]
				let action=  respData.action + (1 - respData.actionStatus) * 2
				let audio = audioList[action];
				if(audio) {	//播放音效
					let sexType = "M";
					let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
					if (palyerObj) {
						let sex = palyerObj.gameUserInfo.sex;
						sexType = sex == 2? "W" : "M";   
					}
					let audioEffect = Utils.string_format(audio.path, sexType);
					EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: audioEffect});
				}

				EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_CALL_SCORE);

				if(respData.multiple > 1) {
					EventManager.dispatch(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, respData);
				}

				EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_LAND_LORD);
			}

			if(respData.nextUserId) {
				EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.nextUserId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
				this.addSchedulerOnce(respData.userId <= 0 ? 0.7 : 0, () => {
					// 本来是叫主，然而上家已叫主，修改叫主状态
					if(respData.actionStatus == 1 && respData.userId > 0 && respData.action == 1) {
						respData.actionStatus = 0;
					}

					if (respData.nextUserId == GCache.User.getUserMid()) {
						respData.time = leftTime;
						respData.userId = respData.nextUserId;
						let data = {
							time: leftTime,
							userId: respData.nextUserId,
							actionStatus: respData.actionStatus,
							isMustCall: respData.isMustCall
						}
						EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_LAND_LORD, data);
						// EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_LAND_LORD);
					} else {
						EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.nextUserId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
		
						let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.nextUserId)
						let clockData = {
							seatId: seatId,
							countdown: leftTime
						}
						EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, clockData)
					}
				})
			}
        }
    }

    /** 必叫地主 */
    receiveGameMustCallLord(event, respData) {
        this.print("广播必叫地主", respData);
		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
        if(respData) {
			if(respData.mustCallLord == 1) {
				EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW,DDZConstant.PlayTipTextConfig.MUST_CALL, 3);
			}
        }
    }

	/**
	 * 重连返回的记牌器数据
	 * @param event 
	 * @param respData 
	 */
	receiveReconnectCardNum(event, respData:inf_ReconnectCardNumData){
		CardCount.getInstance().receiveReconnectCardNum(respData)
	}

    /** 广播重连看牌器 */
    receiveReconnectBottomCardsProp(event, respData) {
        this.print("看底牌---广播重连看牌器", respData);
		// 通知底牌
		let bottomCardsInfo = {
			poker: respData.poker
		}
		EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, bottomCardsInfo, false);
    }

    /** 广播缓慢出牌提示 */
    receiveGameSlowOutCardHint(event, respData) {
        this.print("广播缓慢出牌提示", respData);
		
		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
		RoomMgr.getInstance().selfOutCardTimeOut = respData.outCardTimeout;

		let tips = Utils.string_format(DDZConstant.PlayTipTextConfig.OUT_CARD_SLOW_HINT, respData.timeOutCount)
		EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW, tips, 3);
    }

    /** 广播明牌 */
    receiveGameShowCards(event, respData) {
        this.print("广播明牌", respData);
		
        if(respData) {
			//隐藏闹钟
			// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
			RoomMgr.getInstance().setMultipleTimes(respData.multiple * RoomMgr.getInstance().getMultipleTimes());
			
			if(respData.multiple > 1) {
				EventManager.dispatch(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, respData);
			}

			// 播放音效
			let sexType = "M";
				//播放音效
			let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
			if (palyerObj) {
				let sex = palyerObj.gameUserInfo.sex;
				sexType = sex == 2? "W" : "M";   
			}
			let audioEffect = Utils.string_format(DDZRes.Audio_MingPai.path, sexType);
			EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: audioEffect});
			if(respData.userId == GCache.User.getUserMid()) {
				// 隐藏亮牌按钮
				EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_SHOW_CARDS);
			}

			EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, DDZConstant.PlayCardStateShowCode.STATE_SHOW_CARD);
			let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
			playerInfo.isShowCard = true;
			playerInfo.cards = respData.pokers;
			playerInfo.cardCount = respData.pokerCount;
			
			EventManager.dispatch(DDZEvent.GAME_PLAYER_SHOW_CARDS, respData.userId);
        }
    }
    /** 广播出牌过 */
    receiveGamePass(event, respData: any) {
        this.print("广播出牌过", respData);

		respData.opCode = DDZConstant.PlayCardOPCode.PLAY_OP_PASS;
		
		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_CHUPAI)

		//toui:通知UI有人出牌了
		EventManager.dispatch(DDZEvent.GAME_PLAYER_OUT_CARDS, respData);
		let nextUserId = respData.nextUserId;
		this.stopNextPlaySchedule();
		if(nextUserId > 0) {
			let data = {
				userId: nextUserId,
				isNew: respData.isNew,
				time: RoomMgr.getInstance().roomCfg?.outCardTimeout || 15,
			}
			
			if(respData.isNew) {
				this._nextPlayStartSchedule = this.addSchedulerOnce(1, ()=> {
					EventManager.dispatch(DDZEvent.GAME_USER_PLAY_START, data);
				})
			}
			else {
				EventManager.dispatch(DDZEvent.GAME_USER_PLAY_START, data);
			}
		}
    }

    /** 广播出牌错误 */
    receiveGameOutCardError(event, respData: any) {
        this.print("广播出牌错误", respData);

		// respData.opCode = DDZConstant.PlayCardOPCode.PLAY_OP_CALL;

		// if(respData.userId == GCache.User.getUserMid()) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "出牌不符合要求"})
			// EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_CHUPAI_ERROR, respData);
		// }
    }

    /** 广播玩牌开始 */
    receiveGamePlayCardStart(event, respData) {
        this.print("广播玩牌开始", respData);
        if (respData) {
			EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, 0, DDZConstant.PlayCardStateShowCode.STATE_NULL);
			// 隐藏亮牌按钮
			EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_SHOW_CARDS);

			//toui:隐藏玩家准备操作
			EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_REQ_READY);
			// 通知底牌
			// EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, respData);

			// 底牌倍数
			if(respData.landCardMul > 1) {
				
				RoomMgr.getInstance().setMultipleTimes(respData.landCardMul * RoomMgr.getInstance().getMultipleTimes());
				let data = {
					multiple: respData.landCardMul
				}
				EventManager.dispatch(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, data);
			}


			if(!RoomMgr.getInstance().roomCfg.landLordUserId) {
				RoomMgr.getInstance().addRoomInfoConfig(respData);
				// 通知底牌
				EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, respData);
				PlayerMgr.getInstance().addCardsForUser(respData.landLordUserId, respData.poker);
				EventManager.dispatch(DDZEvent.GAME_PLAYER_SHOW_CARDS, respData.landLordUserId);

				// 自己，插入手牌
				if(respData.landLordUserId == GCache.User.getUserMid()) {
					//toui:移除手牌、插入手牌
					EventManager.dispatch(DDZEvent.GAME_DO_PLACE_KING_MYSELF, respData.poker)
				}
				EventManager.dispatch(DDZEvent.GAME_USER_ROLE_UPDATE);
			}
			else {
				// 通知底牌
				EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, respData, false);
			}
			RoomMgr.getInstance().addRoomInfoConfig(respData);
			respData.time = respData.firstOutCardTime;
			respData.userId = respData.landLordUserId;
			//toui:通知UI开始发牌
			EventManager.dispatch(DDZEvent.GAME_USER_PLAY_CARD_INFO, respData);
			
			EventManager.dispatch(DDZEvent.GAME_USER_PLAY_START, respData);

			EventManager.dispatch(DDZEvent.GAME_START_CAN_OUTCARD);
        }
    }

    /** 广播玩牌结果，用户出牌 */
    receiveGamePlayCardResult(event, respData, isReconnect = false) {
        this.print("广播玩牌结果", respData);
		// 隐藏亮牌按钮
		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_SHOW_CARDS);

		EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_CHUPAI)

        if (respData) {
			//隐藏闹钟
			EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
			this.stopNextPlaySchedule();
			if(!isReconnect) {
				PlayerMgr.getInstance().removeHandCard(respData.userId, respData.cards)
				EventManager.dispatch(DDZEvent.GAME_USER_PLAY_CARD_INFO, respData)
			}

			respData.opCode = DDZConstant.PlayCardOPCode.PLAY_OP_CALL;
			let multipleTotal = respData.multipleTotal
			let preMulti = RoomMgr.getInstance().getMultipleTimes();
			if(preMulti == 0) {
				preMulti = 1;
			}
			if(multipleTotal != preMulti) {
				let multiple = multipleTotal / preMulti;
				RoomMgr.getInstance().setMultipleTimes(respData.multipleTotal);
				EventManager.dispatch(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, {multiple}, isReconnect);
			}

			//toui:通知UI有人出牌了
			if(respData.userId > 0) {
				GCache.Desk.addOpData(respData);
				EventManager.dispatch(DDZEvent.GAME_PLAYER_OUT_CARDS, respData)
            
			}

			let nextUserId = respData.nextUserId;
			let timeOutTime = RoomMgr.getInstance().roomCfg.outCardTimeout;

			if (nextUserId > 0) {
				//按正常流程出牌  respData.leftTime为重连时间
				let data = {
					userId: respData.nextUserId,
					time: timeOutTime,
					isNew: 0,
				};
		
				// this._nextPlayStartSchedule = this.addSchedulerOnce(1, ()=> {
					EventManager.dispatch(DDZEvent.GAME_USER_PLAY_START, data);
			}
        }
    }
    /** 广播加倍 */
    receiveGameBroadcastMultiple(event, respData) {
        this.print("广播加倍", respData);
        if (respData) {
			// 隐藏亮牌按钮
			if(respData.userId == GCache.User.getUserMid()) {
				EventManager.dispatch(DDZEvent.GAME_OPTION_HIDE, DDZConstant.OPT_STATE.FINISH_MULTIPLE);
				//隐藏闹钟
				EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
			}
			
			RoomMgr.getInstance().setMultipleTimes(respData.multiple * RoomMgr.getInstance().getMultipleTimes());
			if(respData.multiple > 1) {
				EventManager.dispatch(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, respData);
				
				// EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_CallMultiple);
			}

			let state = DDZConstant.PlayCardStateShowCode.STATE_MULTIPLE_NO;
			if(respData.isMultiple == 1) {
				state += 1;
			}
			// 超级加倍
			if(respData.multiple == 4) {
				state += 1;

				// 更新道具数量
				if(respData.userId == GCache.User.getUserMid()) {
					let goodsItem = GCache.BackPack.getDataByBoxItemID(GConstants.UserPropsType.TYPE_SUPER_MULTIPLE);
					if(goodsItem){
						goodsItem['number'] -= 1;
					}
				}
			}
			
			EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, state);
			
        }
    }
    /** 广播地主牌 */
    receiveGameBroadcastLandLordCards(event, respData) {
        this.print("广播地主牌", respData);
        if (respData) {
			// 通知底牌
			EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, respData, false);

			RoomMgr.getInstance().roomCfg.landLordUserId = respData.landLordUserId;

			PlayerMgr.getInstance().addCardsForUser(respData.landLordUserId, respData.poker);
			EventManager.dispatch(DDZEvent.GAME_PLAYER_SHOW_CARDS, respData.landLordUserId);
			//toui:通知UI开始发牌
			EventManager.dispatch(DDZEvent.GAME_USER_PLAY_CARD_INFO, respData);

			// 自己，插入手牌
			if(respData.landLordUserId == GCache.User.getUserMid()) {
				//toui:移除手牌、插入手牌
				EventManager.dispatch(DDZEvent.GAME_DO_PLACE_KING_MYSELF, respData.poker)
			}
			EventManager.dispatch(DDZEvent.GAME_USER_ROLE_UPDATE);
		}
    }

    /** 广播结算 */
    receiveGameSettle(event, respData) {
        this.print("广播结算", respData);
        if (respData) {

			this._dealCardTimes = 0;
            GCache.Desk.gameOverResult();
            // RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);
			//设置自动退出房间的状态 必须弹出结算界面
			GCache.Desk.canExitGame = false;
			//关闭所有倒计时
			this.StopCountTime();

            let settleData = respData;
            this.print("广播结算解析 settleData=", settleData);

            if(Utils.table_isEmpty(settleData)) {
                return;
            }

			let moneys = [];
            
			// 显示结算界面时，玩家退出，这里先暂存数据
			let lastOutCardInfo = GCache.Desk.getLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
			
			settleData.playerInfo.forEach(result => {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result?.userId);
				if(playerInfo) {
					// result.turnMoney = result.totalMoney - playerInfo.money
					playerInfo.money = result.totalMoney;
					result["gameUserInfo"] = playerInfo.gameUserInfo;
					let localSeatId = PlayerMgr.getInstance().getLocalSeatId(playerInfo.seatId);
					result["localSeatId"] = localSeatId;

					// 出完牌的玩家，手牌清空
					if(lastOutCardInfo && lastOutCardInfo.userId == result.userId) {
						result.handCards = [];
					}

					PlayerMgr.getInstance().updatePlayersRecordInfo(result?.userId, result.turnMoney)

					result.isLandLord = RoomMgr.getInstance().roomCfg.landLordUserId == result.userId
				}
				// 先重置天梯数据，解决结算显示时还未收到天梯推送消息，导致显示了上一局的天梯信息
				if(result["gameUserInfo"]){
					result["gameUserInfo"]["ladderScoreChange"] = null;
				}else{
					console.log("11111111")
				}

                if (GCache.SelectGame.isInMatchRoom()) {
	
                } else if (GCache.SelectGame.isInPrivateRoom()) {
    
                } else {
                    //同步更新玩家身上的钱币、输赢记录
                    if (result.userId == GCache.User.getUserMid()) {
                        GCache.User.updateUserMoneyByID(GCache.Desk.MoneyTypeID, result.money);
                    }
                }
				moneys[result.seatId - 1] = result.totalMoney
			});

			settleData.gameInfo.multiplelandCard = RoomMgr.getInstance().roomCfg.landCardMul;

			// 有春天出现，播放音效
			if(settleData.gameInfo.multipleSpring > 1) {
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Card_Effect_Spring);
				
				let lastOutCardInfo = GCache.Desk.getLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
				if(lastOutCardInfo) {
					let userId = lastOutCardInfo.userId;
					let sexType = "M";
						//播放音效
					let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(userId);
					if (palyerObj) {
						let sex = palyerObj.gameUserInfo.sex;
						sexType = sex == 2? "W" : "M";   
					}
					let audioEffect = Utils.string_format(DDZRes.Audio_Card_Spring.path, sexType);
					
					EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: audioEffect});
				}
			}

            RoomMgr.getInstance().updateRoomSettleInfo(respData);
			EventManager.dispatch(AppEvent.LADDER_SCORE_CHANGE, []);
			PlayerMgr.getInstance().updatePlayerMoney(settleData.playerInfo)

            // RoomMgr.getInstance().updateRoomSettleInfo(settleData);
            
            //toui:通知UI更新玩家信息
			EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

            this.addSchedulerOnce(1, () => {
                EventManager.dispatch(DDZEvent.GAME_SHOW_HAND_CARDS, settleData.playerInfo);
            })

            let body = {
                baseData: settleData,
            };

            this.onShowSettleView(body);
            
            this.onGameOverCheckBankrupt();
		}
		//更新房间状态:结算中
		EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_GAMEOVER);
		EventManager.dispatch(GameEvent.VIEW_BROADCAST_GAME_OVER);
    }
    
    showGameOver(body: any) {
        let respData = body.baseData;
        this.stopScheduler(this._handlerGameOver);
        this._handlerGameOver = null;
        let time = GCache.SelectGame.isInPrivateRoom() ? 0.1 : DDZConstant.GjTimeConfig.ChupaiToJieSuan;
        this._handlerGameOver = this.addScheduler(time, () => {
            this.stopScheduler(this._handlerGameOver);
            console.log("真正结算")
            // toui: 通知UI结算了
            EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
            EventManager.dispatch(DDZEvent.GAME_DO_OVER, respData);
            this._handlerGameOver = null;
        })
	}

    /**请求出牌 */
	reqGamePlayCard(event, localCards: any[]) {
		let serverCards = PokerHelper.keyLocalMap2ServerMap(localCards);
        let sendMsg = {
            cmd: DDZCMDHead.CLIENT_COMMAND_PLAY_REQUEST,
            body: { 
                cards: serverCards,
                // cardType,
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}

    /**请求出牌 */
	reqGamePlayCardPass(event) {
        let sendMsg = {
            cmd: DDZCMDHead.CLIENT_REQUEST_PASS,
            body: { 
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}
	
	/**请求: 发送表情 */
	reqGameUserFace(event, page, faceIndex, vipType = 1) {
		if (Utils.isNull(page) || Utils.isNull(faceIndex) || Utils.isNull(faceIndex)) {
			return;
		}
		let faceValue = DDZConstant.ServerFaceEncode(page, Utils.number_valueOf(faceIndex, 0));
		let sendMsg = {
			cmd: DDZCMDHead.ROOM_USER_FACE_REQ,
			body: { faceValue: faceValue, vipType: 1 },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

		//toui:通知UI播放表情
		let body = {
			"seatid": 0,
			"type": page,
			"index": faceIndex,
			"vipType": vipType || 1,
            "mid": GCache.User.getUserMid(),
            "sex": GCache.User.getUserSex(),
			"faceValue": faceValue,
		}
		EventManager.dispatch(DDZEvent.GAME_USER_FACE_SHOW, body)
        EventManager.dispatch(GameEvent.VIEW_PLAYER_EMOJ_SHOW, body);

	}

    /** 广播服务端通知加倍 */
    receiveGameNotifyMultiple(event, respData) {
        this.print("广播服务端通知加倍", respData);
		if (respData) {
			// RoomMgr.getInstance().setMultipleTimes(respData.multipleTotal);

			this.addSchedulerOnce(0.5, () => {
				EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, 0, DDZConstant.PlayCardStateShowCode.STATE_NULL);
				if(respData.multipleEnable != 1) {
					let tips = Utils.string_format(DDZConstant.PlayTipTextConfig.CANNOT_MULTIPLE, respData.multipleLimit)
					EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW, tips, respData.multipleTimeout);
				}
				else {
					respData.time = respData.multipleTimeout;
					respData.userId = GCache.User.getUserMid();
					EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_MULTIPLE, respData);
				}
			})
		}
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
			//玩家本地座位号
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid)
			if (playerObj != null) {
				let localSeatID = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);
				let mySelf = PlayerMgr.getInstance().getMyPlayerInfo();
				if (!mySelf || 0 != localSeatID) { //自己发的不用在播了 在发之前已经播过一次了
					let faceMap = DDZConstant.ServerFaceDecode(packetInfo.faceValue)
					if (faceMap[0] != null && faceMap[1] != null) {
						//alert(`玩家${ playerObj["Player"].nickname }发送了表情: [TYPE: ${ faceMap[0]} ID: ${ faceMap[1]}]！！！`);
						//toui:通知UI播放表情
						let body = {
							"seatid": localSeatID,
							"type": faceMap[0],
							"faceValue": packetInfo.faceValue,
							"index": faceMap[1],
							"vipType": packetInfo.vipType,
                            "mid": packetInfo.mid,
                            "sex": playerObj.gameUserInfo.sex,
						}
						EventManager.dispatch(DDZEvent.GAME_USER_FACE_SHOW, body)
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
			cmd: DDZCMDHead.ROOM_USER_CHAT_REQ,
			body: { msg: body["text"], index: Utils.number_valueOf((Number(body["index"]) + 2000), -1) },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
		let local_seatId = PlayerMgr.getInstance().getLocalSeatId(RoomMgr.getInstance().mySeatId);
		//toui:通知UI播放聊天信息
		let data = {
			"seatid": local_seatId,
			"msg": body["text"],
			"index": (Number(body["index"]) + 2000) || -1,
            "mid": GCache.User.getUserMid(),
            "sex": GCache.User.getUserSex(),
		}
		console.log("请求: 发送聊天消息=====>>>", data)
		EventManager.dispatch(DDZEvent.GAME_USER_CHAT_SHOW, data)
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
			if (packetInfo.index == -1) {
				if (GameSwitchConf.CustomizeChatSwitch) {
					//自定义聊天屏蔽，不接受自定义聊天消息
					return;
				}
			}
			//玩家本地座位号
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid)
			if (playerObj != null) {
				let localSeatID = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);

				let mySelf = PlayerMgr.getInstance().getMyPlayerInfo();
				if (!mySelf || mySelf?.seatId != playerObj.seatId) { //自己发的不用在播了 在发之前已经播过一次了
					// console.log(`玩家${playerObj["Player"].nickName}发送了消息: [${packetInfo.msg}]`);
					console.log("广播: 发送聊天消息=====>>>111", respData)
					//toui:通知UI播放聊天信息
					let body = {
						"seatid": localSeatID,
						"msg": packetInfo.msg,
						"index": packetInfo.index,
                        "mid": packetInfo.mid,
                        "sex": playerObj.gameUserInfo.sex,
					}
					EventManager.dispatch(DDZEvent.GAME_USER_CHAT_SHOW, body)
					EventManager.dispatch(GameEvent.VIEW_PLAYER_CHAT_SHOW, body);

				}
			}
		}
	}

	/** 请求:玩家请求托管或取消托管 */
	protected reqGamePlayerAI(event = null, state: number) {
		//0表示取消托管，非0表示托管
		state = Utils.number_valueOf(state, 0)
		let sendMsg = {
			cmd: DDZCMDHead.CLIENT_REQUEST_AI,
			body: { ai: state },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/** 广播:玩家托管 */
	protected receiveGamePlayerAI(event, respData) {
		super.receiveGamePlayerAI(event, respData);
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"],
				"ai": respData["ai"],        //0表示取消托管，非0表示托管
			}
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid);
			if (playerObj != null) {
				let oldState = playerObj.isAi
				playerObj.isAi = packetInfo.ai;

				let body = {
					"seatid": playerObj.seatId,
					"mid": packetInfo.mid,
					"isAi": playerObj.isAi
				}
				//toui:玩家托管状态更新
				EventManager.dispatch(DDZEvent.GAME_USER_AI_CHANGE, body)
			} else {
				console.error(`托管-数据有误,找不到玩家 mid =${packetInfo.mid}`)
			}
		}
	}

	/** 请求:玩家请求中途退出游戏 */
	protected reqTryLogOutInGame(event) {
        if (GCache.SelectGame.isInMatchRoom() == true) {
			//正在比赛中,不能退出房间
			EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: DDZTxt.exit_fail_in_game })
			return;
		}else if (GCache.SelectGame.isInPrivateRoom()) {
			// 退出私人房房间记录
            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
            if (!Utils.string_isEmpty(inviteKey)) {
                EventManager.dispatch(DDZEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
            }
			super.reqTryLogOutInGame();
			return;
        }

		if (GCache.User.isLoginSuccesed() == false) {
			console.log("用户未登录成功，直接退出游戏场景");
			//退出游戏场景
			this.detailExitGame(false);
			return;
		}
		if (GCache.User.LoginRoomState == false) {
			console.log("用户未登录房间成功，直接退出游戏场景");
			//退出游戏场景
			this.detailExitGame(false);
			return;
		}

		let roomState = GCache.Desk.getRoomStates();
		if (roomState == GConstants.GameRoomState.STATUS_START || roomState == GConstants.GameRoomState.STATUS_PLAYING || roomState == GConstants.GameRoomState.STATUS_GAMEOVER) {
			if (GCache.SelectGame.isInMatchRoom() == true) {
				//正在比赛中,不能退出房间
				EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: DDZTxt.exit_fail_in_game })
				return;
			}
			super.reqTryLogOutInGame();
		} else if (roomState == GConstants.GameRoomState.STATUS_READY || roomState == GConstants.GameRoomState.STATUS_READED) {//待准备和已准备状态
			EventManager.dispatch(DDZEvent.NET_REQ_LOGOUT_IN_GAME);
			return;
		} else {
			EventManager.dispatch(DDZEvent.NET_REQ_LOGOUT_IN_GAME);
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
			let content = Utils.string_format(DDZTxt.exit_dailog_content, code);
			let param = {
				title: DDZTxt.exit_dailog_title,
				txt_title: DDZTxt.exit_dailog_content_title,
				txt_desc:  content,         //正文内容
				buttonsMap: [
					{
						label: DDZTxt.exit_dailog_btn_1,
						click: () => {
							EventManager.dispatch(DDZEvent.NET_REQ_LOGOUT_IN_GAME);
						}
					},
					{
						label: DDZTxt.exit_dailog_btn_2,
						click: null
					}
				],
			}

			//toui:通知UI弹出二次确认对话框
			EventManager.dispatch(DDZEvent.GAME_OPEN_POPUP, UIID.PopWindow, param)
		}
	}

	/** 返回:重连成功 */
	protected receiveReConnectSuccess(event, respData: any) {
        RoomMgr.getInstance().clear();

		PlayerMgr.getInstance().initPlayerState();
		GCache.Desk.enterRoomUpdate(respData);
		GCache.Desk.resetOpData();
		super.receiveReConnectSuccess(event, respData);
		
		// 连炸场火箭不是最大
		let roomInfo = GCache.SelectGame.getCurRoomInfo();
		if(roomInfo) {
			let tabId = roomInfo.tab_id;
			// 6是连炸场
			AiManager.getInstance().isRocketMax = tabId != 6;

			// 0和1是叫抢场和叫分场
			let isCanUseStraightBomb = tabId != 0 && tabId != 1 && tabId != 2;
			AiManager.getInstance().isCanUseStraightBomb = isCanUseStraightBomb;
		}

		this.dump(respData, "重连成功==>")
		//toui:通知桌子做些重连的清理工作
		EventManager.dispatch(DDZEvent.GAME_RECONNECT_CLEAR_DESK);
		// 显示发牌
		PlayerMgr.getInstance().updateLeftCards(respData);

		let isInMatchRoom = GCache.SelectGame.isInMatchRoom();
		let isInPrivateRoom = GCache.SelectGame.isInPrivateRoom();
		if (isInMatchRoom && isInMatchRoom != isInPrivateRoom) {
			//此处要重新开启socket
			return;
		}

		//重连后，默认取消托管状态
		EventManager.dispatch(DDZEvent.NET_REQ_GAME_USER_AI, 0);
		//toui:通知UI更新玩家信息
		EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
		//toui:用户信息有更新
		EventManager.dispatch(DDZEvent.USER_UPDATE_INFO);
		//toui:通知UI刷新底部状态
		EventManager.dispatch(DDZEvent.GAME_VIEW_BOTTOM_UPDATE);
		//toui:刷新抓分显示
		EventManager.dispatch(DDZEvent.GAME_CLEAR_SCORE);

        // if (PlayerMgr.getInstance().getIsAllReady()) {
            //更新房间状态
            EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
        // } else {
        //     let myPlayer = PlayerMgr.getInstance().getMyPlayerInfo();
        //     if (myPlayer && myPlayer.isReady == 1) {
        //         EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READED);
        //     } else {
        //         EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
        //     }
        // }

        // RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.PLAY_CARD);

        //清除准备手势
        EventManager.dispatch(DDZEvent.GAME_CLEAR_PREPARE);

		if (GCache.Desk.getGameStates() == DDZConstant.GameStatus.STOP) {
			GCache.Desk.canExitGame = true;
			return;
		} else {
			//toui:通知UI更新手牌(无动作)
			EventManager.dispatch(DDZEvent.GAME_SORT_HAND_CARD);
		}

		// 游戏状态
		// 叫地主
		if(respData.gameStatus == 0) {
			//toui:通知ui显示准备
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_READY);
		}
		if(respData.gameStatus == 1) {
			// 叫分模式
			if(respData.gameMode == 1) {
				let landLordInfo = {
					nextUserId: respData.curLandScoreUserId,
					time: respData.leftTime
				}

				this.receiveGameCallScore(null, landLordInfo);
			}
			else{ //叫抢模式
				let landLordInfo = {
					nextUserId: respData.curLandScoreUserId,
					time: respData.leftTime,
					actionStatus: respData.curLandScore > 1 ? 0 : 1,
					multipleTotal: respData.multipleTotal
				}

				this.receiveGameLandLord(null, landLordInfo);
			}

			//修改其它玩家的状态为，叫地主结束状态
			let userLandInfo = respData.userLandInfo;
			userLandInfo.forEach((landStatus, userId) => {
				if(respData.gameMode != 1) {
					EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.userId, DDZConstant.PlayCardStateShowCode.STATE_CALLSCORE0 + landStatus);
				}
				else {
					let status = DDZConstant.PlayCardStateShowCode.STATE_NO_CALL
					if(landStatus == 1) {
						status = DDZConstant.PlayCardStateShowCode.STATE_LANDLORD_CALL;
					}
					else if(status == 2) {
						status = DDZConstant.PlayCardStateShowCode.STATE_LANDLORD_CONTEND;
					}
					else if(status == 3) {
						status = DDZConstant.PlayCardStateShowCode.STATE_NO_CALL;
					}
					EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, userId, status);

				}
			})
		}
		// 游戏阶段
		else if(respData.gameStatus == 2) {
			// 通知底牌
			let bottomCardsInfo = {
				poker: respData.bottomPoker,
				landCardType: respData.landCardType,
				landCardMul: respData.landCardMul
			}
			EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, bottomCardsInfo, false);
			
			let outCardInfo = [];
			let outPokerInfo = respData.outPokerInfo;
			let curOutCardSeatId = 1;
			if(respData.outcardUserId > 0) {
				let curPlayerInfo = PlayerMgr.getInstance().findPlayerWithUserId(respData.outcardUserId);
				if(curPlayerInfo) {
					curOutCardSeatId = curPlayerInfo.seatId;
				}
			}
			outPokerInfo.forEach((v, i) => {
				let index = (DDZConstant.GjPlayerMaxNum + i - curOutCardSeatId) % DDZConstant.GjPlayerMaxNum;

				let cardType = 1;
				if(v.poker.length > 0) {
					let outCardInfo: GameAiCardInfo = {
						opData: [],
						cardList: Card.getCardStackFromBytes(v.poker).getCardList(),
					}
					outCardInfo.cardList.forEach((value, index, array) => {
						outCardInfo.opData.push(value.byte)
					})
	
					let data: GameAiCardCheckInfo = {
						cardInfo: outCardInfo
					}
					if (AiManager.getInstance().checkCardInfo(data)) { // 优先出牌
						cardType = data.cardInfo.cardType
					}
				}
				outCardInfo[index] = {
					userId: PlayerMgr.getInstance().findPlayerWithSeatId(i).userId,
					cards: v.poker,
					cardType: cardType,
					multipleTotal: respData.multipleTotal
				}
			})

			outCardInfo.forEach(info => {
				if(info.cards && info.cards.length > 0) {
					this.receiveGamePlayCardResult(null, info, true);
				}
			});

			if(respData.outcardUserId > 0) {
				let outCardInfo = {
					nextUserId:respData.outcardUserId,
					time: respData.leftTime,
					multipleTotal: respData.multipleTotal
				}
				this.receiveGamePlayCardResult(null, outCardInfo, true);
			}
			EventManager.dispatch(DDZEvent.GAME_USER_ROLE_UPDATE);
		}

		this.addSchedulerOnce(0.2, () => {

			// 明牌玩家显示
			respData.playerInfoShowCard.forEach(playerInfo => {
				if(playerInfo.showCardsCount > 0) {
					let player = PlayerMgr.getInstance().findPlayerWithUserId(playerInfo.userId);
					if(player) {
						player.isShowCard = true;
						player.cards = playerInfo.poker;
						player.cardCount = playerInfo.showCardsCount;
					}
					EventManager.dispatch(DDZEvent.GAME_PLAYER_SHOW_CARDS, playerInfo.userId);
				}
			});
			
			if(respData.gameStatus == 1) {
				//toui:通知UI开始发牌
				EventManager.dispatch(DDZEvent.GAME_START_FAPAI, true);
			}
			// 发送游戏重连消息
			EventManager.dispatch(DDZEvent.GAME_RECONNECT_SUCCESS, respData);
		})
	}

	/** override 请求：换桌 */
	protected reqGameChangeTable(event, isNeedLogout: boolean = false) {
		let roomStates = GCache.Desk.getRoomStates();
		let currowGameStates = GCache.Desk.getGameStates();
		console.log("请求换桌：===>>>>>>>roomStates = " + roomStates + " currowGameStates = " + currowGameStates)

		if (roomStates >= GConstants.GameRoomState.STATUS_START && roomStates <= GConstants.GameRoomState.STATUS_PLAYING) {
			return;
		}

		//记录当前准备状态
		let myPlayer = PlayerMgr.getInstance().myPlayerInfo;
		if(myPlayer) {
			GCache.Desk.isReadyBeforeChangeTable = myPlayer.isReady == 1;
		}
		else {
			GCache.Desk.isReadyBeforeChangeTable = false;
		}

		if (GCache.User.LoginRoomState == true) {
			//请求一次后本局不在有重新匹配了
			// GCache.Desk.isHaveChangeTable = false;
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
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.REFRESH_READY);

		} else {
			console.log("请求换桌 roomStates = " + roomStates + " 未登录 先切换成匹配状态 再请求登录");
			this._isChangeDesk = false;
			if (roomStates != GConstants.GameRoomState.STATUS_NORMAL) {
				EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
			}
			this.reqEnterGameLogin();
		}
	}
	/** 返回：换桌失败 */
	protected receiveChangeTableError(event = null, respData = null) {
		super.receiveChangeTableError(event, respData);
		GCache.Desk.setRoomChangeLevelInfo({}); // 清空升降场信息
		if (respData) {
			let txt = DDZTxt.desk_change_success;
			if (respData["errorCode"] != 0) {
				txt = Utils.string_format(DDZTxt.desk_change_fail, respData["errorCode"]);
			}
			//吐司:换桌失败
			EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: txt });
		}
	}

	/** 广播:退出游戏房间成功 */
	protected receiveExitRoomSuccess(event = null, respData = null) {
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
        }
		let players = PlayerMgr.getInstance().getPlayerList()
		players.forEach((value, index, array) => {
			if(RoomMgr.getInstance().mySeatId != value?.seatId){
				EventManager.dispatch(DDZEvent.GAME_PLAYER_EXIT, value?.userId);
			}
		})
		PlayerMgr.getInstance().removeOtherPlayers();
	}

	/** 广播:中途退出游戏房间 */
	protected receiveStopPlaying(event = null, respData = null) {
		// GCache.Desk.setGameStates(DDZConstant.GameStatus.GAME_STATUS_STOP);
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
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(userInfo.mid)
			if (playerObj) {
				// playerObj.gameUserInfo.updateInfo(temp);
				//取消托管
				EventManager.dispatch(DDZEvent.NET_REQ_GAME_USER_AI, 0);

				let body = {
					"seatid": playerObj.seatId,
					"mid": playerObj.userId,
					"isAi": playerObj.isAi
				}
				//toui:玩家托管状态更新
				EventManager.dispatch(DDZEvent.GAME_USER_AI_CHANGE, body)


			}
			//同步更新玩家身上的钱币
			if (userInfo["mid"] == GCache.User.getUserMid()) {
				myPlayerInfo = userInfo;
				GCache.User.updateUserMoneyByID(GCache.Desk.MoneyTypeID, userInfo["totalmoney"]);
			}
		}
		if (respData.logoutMid != GCache.User.getUserMid()) {//需要弹出惩罚弹窗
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

			let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(respData.logoutMid);
			if (playerInfo && playerInfo.gameUserInfo) {
				nickname = PlayerMgr.getInstance().getUserNick(playerInfo.gameUserInfo);
			}
			if (myPlayerInfo) {
				turnMoney = myPlayerInfo["turnMoney"];
			}
			moneyName = GCache.Desk.getMoneyNameByID(GCache.Desk.MoneyTypeID);

			let content = Utils.string_format(DDZTxt.exit_dailog_player_exit, nickname, turnMoney, moneyName);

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
			EventManager.dispatch(DDZEvent.GAME_PALYER_NOPLACEKING, null, false)
			//toui:通知UI弹出对话框
			EventManager.dispatch(DDZEvent.GAME_OPEN_POPUP, DDZUIID.PopWindow, param);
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
				EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			} else if (roomStates == GConstants.GameRoomState.STATUS_NORMAL) {
				console.log("请求下一局 登录成功了 当前匹配状态 开启为显示准备")
				EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			} else if (roomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
				console.log("请求下一局 登录成功了 当前结算状态 开启自动准备")
				this._isAutoReady = true;
				EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			} else {
				console.error("请求下一局 登录成功了 未处理的操作: roomStates = " + roomStates + " getGameStates = " + GCache.Desk.getGameStates());
			}
		} else {
			console.error("请求下一局 登录失败了 先切换为匹配模式 再开启登录");
			this._isAutoReady = false;
			this.resetIntoGameDataToLogin();
			EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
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
				contentTxt = Utils.string_format(DDZTxt.exit_dailog_level_change_bottom, moneyName);
			} else {
				contentTxt = Utils.string_format(DDZTxt.exit_dailog_level_change_top, moneyName);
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
				// GCache.Desk.mySelfPlayer.exp = GCache.User.getUserGameExp();
			}

			// if (respData.flag == -1) {//降场数据
			// 	// this._showRoomLevelGift(1, respData.level);
			// 	return;
			// }

		// 	GCache.Desk.canExitGame = false;
		// 	this.stopScheduler(this._handlerLevelChangeShowDialog);
		// 	let time = 3;
		// 	if (GCache.Desk.getRoomStates() == GConstants.GameRoomState.STATUS_GAMEOVER) {
		// 		time = time + DDZConstant.GjTimeConfig.ChupaiToJieSuan;
		// 	}
		// 	this._handlerLevelChangeShowDialog = this.addScheduler(time, () => {
		// 		this.stopScheduler(this._handlerLevelChangeShowDialog);
		// 		if (GCache.Desk) {
		// 			console.log("升降场定时器回调>>>>");
		// 			GCache.Desk.canExitGame = true;
		// 			//强行退出游戏场景
		// 			EventManager.dispatch(DDZEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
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
		// 					EventManager.dispatch(DDZEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
		// 				}
		// 			},
		// 		],
		// 	}
		// 	//toui:通知UI弹出对话框
		// 	EventManager.dispatch(DDZEvent.GAME_OPEN_POPUP, DDZUIID.PopWindow, param);

		}
	}
	/** 同步更新我的数据 */
	refreshMySelfInfo() {
		if (!GCache.Desk) {
			return;
		}
		let myPlayerInfo = PlayerMgr.getInstance().myPlayerInfo;
		if (!myPlayerInfo) {
			return;
		}
		console.log("refreshMySelfInfo:更新我的信息数据===>")
		let moneyID = GCache.Desk.MoneyTypeID;
		let money = GCache.User.getUserMoneyByID(moneyID);

        if (GCache.SelectGame.isInMatchRoom()) {

        } else if (GCache.SelectGame.isInPrivateRoom()) {

        } else {
            myPlayerInfo.money = money;
        }

		//用户信息有更新
		EventManager.dispatch(DDZEvent.USER_UPDATE_INFO);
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
			// GCache.Desk.isHaveChangeTable = false;
			//toui:通知UI刷新准备操作按钮
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.REFRESH_READY);
			//关闭结算
			EventManager.dispatch(DDZEvent.GAME_DO_OVER_CLOSE);
			EventManager.dispatch(DDZEvent.NET_REQ_GAME_NEXT);
			return;
		} else {
			this._handlerAutoReady = this.addScheduler(DDZConstant.GjTimeConfig.AutoReadyCount, () => {
				console.log("自动准备倒计时：关闭结算界面 并开始发送继续:>>>");
				GCache.Desk.canExitGame = true;
				//请求一次后本局不在有重新匹配了
				// GCache.Desk.isHaveChangeTable = false;
				//toui:通知UI刷新准备操作按钮
				EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.REFRESH_READY);
				//关闭结算
				EventManager.dispatch(DDZEvent.GAME_DO_OVER_CLOSE);
				EventManager.dispatch(DDZEvent.NET_REQ_GAME_NEXT);
				DDZController.getInstance().StopAutoReady();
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
		// switch (key) {
		// 	case DDZConstant.COUNT_TIME_TYPE.READY:
		// 		break;

		// 	case DDZConstant.COUNT_TIME_TYPE.OPT_KOUDI:
		// 		time = timeoutConf["placeBaseTimeOut"];
		// 		break;
		// 	case DDZConstant.COUNT_TIME_TYPE.OPT_KOUWANG:
		// 		if (Utils.isNull(time)) {
		// 			time = timeoutConf["placeKingTimeOut"];
		// 		}
		// 		break;
		// 	case DDZConstant.COUNT_TIME_TYPE.OPT_JINGGONG:
		// 		time = timeoutConf["tributeTimeOut"];
		// 		break;
		// 	case DDZConstant.COUNT_TIME_TYPE.OPT_FANGONG:
		// 		time = timeoutConf["tributeTimeOut"];
		// 		break;
		// 	case DDZConstant.COUNT_TIME_TYPE.OPT_GAIZHU:
		// 		time = timeoutConf["robTimeOut"];
		// 		break;
		// 	case DDZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD:
		// 		time = timeoutConf["outCardTimeOut"];
		// 		break;
		// 	default:
		// 		break;
		// }
		time = Number(time);
		if (Number.isNaN(time)) {
			console.error("倒计时数子转Number失败" + key);
			return;
		}
		super.StartCountTime(key, time - 1, (time, key) => {
			//toui:通知ui更新定时器
			EventManager.dispatch(DDZEvent.GAME_TOAST_CLOCK_UPDATE, time, key);
		}, (time, key) => {
			//toui:通知ui停止定时器
			EventManager.dispatch(DDZEvent.GAME_TOAST_CLOCK_STOP, time, key);
		}, isClearAll);
	}

	onStartCountdown(event, key, maxTime) {
		this.StartCountTime(key, maxTime);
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
				let splayer = PlayerMgr.getInstance().findPlayerWithSeatId(Number(quesArr[0]))
				let tplayer = PlayerMgr.getInstance().findPlayerWithSeatId(Number(quesArr[1]))
				let config = DDZConstant.HuDongPropConf.anim[info.propType]
				if(config && splayer && tplayer){

					let fromUid = Utils.number_valueOf(splayer.userId, 0);
					let toUid = Utils.number_valueOf(tplayer.userId, 0);
					let data = { userId: fromUid, prop_id: info.propType, to_uid: toUid};
					console.log("有玩家发互动道具了==>GJ", info);
					for(let i = 0; i < info.propUseNum; i ++){
						// 每隔0.1s播放一次动画
						this.addSchedulerOnce(0.1 * i, () => {
							EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.HudongProp, data);
						})
					}
				}
			}
		}
	}

	/**
     * 游戏降场支付礼包
     * 子游戏需要重写！！！
     */
	onShowGameLevelDownGift(param){
	    EventManager.dispatch(AppEvent.VIEW_UI_OPEN, DDZUIID.RoomLevelGiftPrefab, param);
	}

	/**升降场调用升降场礼包 
	 * 0: 升场
	 * 1：降场
	*/
	_showRoomLevelGift(_type:number, level: number){
		let data = GCache.SelectGame.getGameRoomInfoByRoomLevelID(GCache.SelectGame.getCurGameId(),level)
		let money = GCache.User.getUserMoneyByID(data.base_chip_type)
		let param = {
			diff: (money > data.min_money) ? (money - data.min_money) : (data.min_money - money),
			level: level,
			type: _type
		}
		EventManager.dispatch(AppEvent.NET_RESQ_ROOM_LEVEL_GIFT,param)
	}
	/**广播: 天梯分变化 */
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
		PlayerMgr.getInstance().updatePlayersLadderInfo(ladderInfos);
		// SettleMgr的playerList是结束时的玩家列表。后端没给的是机器人，就由客户端随机生成数据
		RoomMgr.getInstance().updatePlayersLadderInfo(ladderInfos);

		// if (this._shouldShowSettle){
		// 	this._delayShowSettleView()
		// }
	}


    /////////////////////////////////////////////私人房/////////////////////////////////////////
    /**
     * 通知换座
     * @param event 
     * @param respData 换座信息
    */
    notifyPrivateRoomChangeSeat(event, respData: inf_PrivateRoomChangeSeatInfo = null) {
        console.log("通知换座", respData);
        
        if (Utils.isNull(respData)) {
            return;
        }

        let sPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.sUid);
        if (!Utils.isNull(sPlayer)) {
            let userInfo: inf_PrivateRoomUserInfo = {
                nickName: PlayerMgr.getInstance().getUserNick(sPlayer.gameUserInfo),
                sex: sPlayer.gameUserInfo.sex,
                avatar: PlayerMgr.getInstance().getUserAvatar(sPlayer.gameUserInfo)
            }
            respData.sUserInfo = userInfo;
        }

        let tPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.tUid);
        if (!Utils.isNull(tPlayer)) {
            let userInfo: inf_PrivateRoomUserInfo = {
                nickName: PlayerMgr.getInstance().getUserNick(tPlayer.gameUserInfo),
                sex: tPlayer.gameUserInfo.sex,
                avatar: PlayerMgr.getInstance().getUserAvatar(tPlayer.gameUserInfo)
            }
            respData.tUserInfo = userInfo;
        }

        GCache.PrivateData.addPrivateRoomChangeSeatInfo(respData);

        PopupController.getInstance().onOpenView("", UIID.GamePrivateTipsPrefab);
    }

    /**
     * 广播换座结果
     * @param event 
     * @param respData 换座信息
    */
    broadcastPrivateRoomChangeSeatResult(event, respData: inf_PrivateRoomChangeSeatResultInfo = null) {
        console.log("广播换座结果", respData);
        
        if (Utils.isNull(respData)) {
            return;
        }

        if(respData.result == 1) {
            if (respData.count > 0) {
                let myMid = GCache.User.getUserMid();
                if (!Utils.table_isEmpty(respData.change)) {
					let players = PlayerMgr.getInstance().getPlayerList()
                    players.forEach((value, index, array) => {
                        EventManager.dispatch(DDZEvent.GAME_PLAYER_EXIT, value?.userId)
                    })
                    
                    let name = null;
                    let mySeatIdChange = false;
                    respData.change.forEach((value, index, array) => {
                        let player = PlayerMgr.getInstance().findPlayerWithUserId(value.uid)
                        player.seatId = value.seatId + 1;

                        if (value.uid == myMid) {
                            RoomMgr.getInstance().mySeatId = player.seatId;
                            mySeatIdChange = true;
                        } else {
                            name = PlayerMgr.getInstance().getUserNick(player.gameUserInfo);
                        }
                    })

                    if (mySeatIdChange) {
                        EventManager.dispatch(GameEvent.VIEW_BROADCAST_CHANGE_SEAT);
						let str = "换座成功！";
						if (Utils.isNotNull(name)) {
							str = Utils.string_format("你与{0}换座成功！", name)
						}
						EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: str });
                    }
                    players.forEach((value, index, array) => {
                        EventManager.dispatch(DDZEvent.GAME_PLAYER_ENTER, value.userId)
                    })

                    //toui:通知UI更新玩家信息
                    EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
                    //toui:用户信息有更新
                    EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
                }
            }
        } else {
            let myMid = GCache.User.getUserMid();
            if (respData.sUid == myMid || respData.tUid == myMid) {
                let sPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.sUid);
                let tPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.tUid);
                let sName = Utils.isNotNull(sPlayer)? PlayerMgr.getInstance().getUserNick(sPlayer.gameUserInfo) : "对方";
                let tName = Utils.isNotNull(tPlayer)? PlayerMgr.getInstance().getUserNick(tPlayer.gameUserInfo) : "对方";
                sName = (respData.sUid == myMid)? "你" : sName;
                tName = (respData.tUid == myMid)? "你" : tName;

                let str = "换座失败！";
                if (respData.errorcode == 0 && respData.sUid == myMid) {
                    str = tName + "不同意你的换座请求。";
                } else if (respData.errorcode == 1) {
                    str = "牌局已开始," + str;
                } else if (respData.errorcode == 2) {
                    str = sName + "座位已经改变," + sName + "与" + tName + str;
                } else if (respData.errorcode == 3) {
                    str = "不可重复提交换座申请";
                } else if (respData.errorcode == 4) {
                    str = "位置已被其他玩家占用," + str;
                } else if (respData.errorcode == 5) {
                    str = tName + "座位已经改变," + sName + "与" + tName + str;
                } else if (respData.errorcode == 6) {
                    str = sName + "已离开," + str;
                }

                EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: str });
            }
        }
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
                player.money = value.currscore;				
                value.userInfo.nickName = PlayerMgr.getInstance().getUserNick(player.gameUserInfo);
                value.userInfo.sex = player.gameUserInfo.sex;				
                value.userInfo.avatar = PlayerMgr.getInstance().getUserAvatar(player.gameUserInfo);
            } else {
                // 容错逻辑：结算时有可能玩家已经退出，没有玩家数据了，拿上一次数据显示
                if (lastSettleInfo != null && !Utils.table_isEmpty(lastSettleInfo.recordList)) {
                    let lastData = lastSettleInfo.recordList[index]
					let result = PlayerMgr.getInstance().initRobotInfo(value.userId)
                    if (Utils.isNotNull(lastData)) {
                        value.userInfo.nickName = result?.nick || lastData.userInfo.nickName;
                        value.userInfo.sex = lastData.userInfo.sex;
                        value.userInfo.avatar = result?.url || lastData.userInfo.avatar;
                    }

                }
            }
			PlayerMgr.getInstance().updatePlayerReadyStatus(value.userId,0);// 取消准备状态
        })

        //toui:通知UI更新玩家信息
        EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
        //toui:用户信息有更新
        EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

		/** 状态(1 正常结算； 2 总结算； 3 重连； 4中途离开； 5 重置数据) */
		let state = respData.state;
		GCache.PrivateData.updateCurRounds({
			current:respData.roundsCurrent,
			total: respData.roundsTotal
		});
		if(state == 3 && respData.roundsCurrent > 0){
			respData.roundsCurrent = respData.roundsCurrent - 1;
		}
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
				// this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
            }
        } else if (state == 2) {
			// /**先显示子游戏结算，再显示总结算*/
			this.onGameOver(); // 更新游戏状态
			console.log("广播私人房结算////////////////////-", GCache.PrivateData.isLastRounds());
			if(!GCache.PrivateData.isLastRounds() || GCache.PrivateData.getHasDismiss()){
				// 中途解散房间，没有子游戏结算，只弹出总结算
				console.log("广播私人房结算////////-1////////////");
				PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, respData, {});
				// this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
			}else{

				if (this._settleDataGame) {
					console.log("广播私人房结算////////-2////////////");
					this._delayShowSettleView(respData)
				}else{
					console.log("广播私人房结算////////-4////////////");
					PopupController.getInstance().onOpenView("", UIID.GamePrivateSettlePrefab, respData, {});
				    // this.updateCurGameState(GConstants.GameRoomState.STATUS_READY);
				}
			}
            GCache.Desk.canExitGame = true; // 允许离开游戏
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
     * 通知解散操作结果(子游戏需要重写！！！)
     * @param event 
     * @param respData 解散信息
    */
	onDismissResult(event, respData: inf_PrivateRoomDissmissInfo) {

	}
	/**
     * 广播玩家取消准备状态(子游戏需要重写！！！)
     * @param event 
     * @param respData
    */
	onPrivateRoomCancelReady(event: string, respData) {
        PlayerMgr.getInstance().updatePlayerReadyStatus(respData!.userId,0); // 取消准备状态
		EventManager.dispatch(GameEvent.PRIVATE_CACEL_READY,respData!.userId)
	}

	/**
	 * 广播私人房请求再来一轮的操作结果(子游戏需要重写！！！)
	 * @param event 
	 * @param info 
	 */
	onPrivateRoomContinue(event: string, info: inf_PrivateRoomContinue[]) {
        this.onPrivateNextRound();
		if(info == null){ return;}
		let players = PlayerMgr.getInstance().getPlayerList()
		players?.forEach(player => {
			info.forEach(data =>{
				if(player.userId == data.mid){
					player.isReady = data.isReady; // 同步准备状态
					player.money = data.money; // 同步资产
					GCache.Desk.updatePlayerOnReady(data.mid,data.isReady)
					EventManager.dispatch(DDZEvent.GAME_PLAYER_PREPARE, data.mid);
				}
			});
		});	
		//toui:用户信息有更新
        EventManager.dispatch(DDZEvent.GAME_PLAYER_INTO);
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
     * 当前轮已经结束，重置房主的准备状态(子游戏需要重写！！！)
     */
	onPrivateMasterInfoUpdate() {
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

	// /**收到四户乱缠 */
	// receive4PlayerLeft(event, respData: Game.RoomState) {
	// 	this.dump(respData, "四户乱缠")
	// 	EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "开始四户乱缠" });
	// }
	/** 隐藏操作提示 */
	hidePlayerTips(event = null, seatID = null) {
		// AppControler.getInstance().hideToast();
	}


	/////////////////////////// 窜火箭发送消息////////////////////////////

    /**
	 * 发送叫分
	 */
	reqCallScore(event, action) {
		let sendMsg = {
            cmd: DDZCMDHead.CLIENT_REQUEST_SCORE,
            body: {
				action
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}
    /**
	 * 叫抢地主
	 */
	reqLandLord(event, action) {
		let sendMsg = {
            cmd: DDZCMDHead.CLIENT_REQUEST_LANDLORD,
            body: {
				action
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}
    /**
	 * 托管
	 */
	reqAi(event, ai) {
		let sendMsg = {
            cmd: DDZCMDHead.CLIENT_REQUEST_AI,
            body: {
				ai
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}
    /**
	 * 请求明牌
	 */
	reqShowCards(event) {
		let sendMsg = {
            cmd: DDZCMDHead.CLIENT_REQUEST_SHOW_CARDS,
            body: {
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}
    /**
	 * 请求明牌
	 */
	reqRoomMultiple(event, multiple) {
		let sendMsg = {
            cmd: DDZCMDHead.CLIENT_REQUEST_ROOM_MULTIPLE,
            body: {
				multiple
            },
        }
        EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
	}

	stopNextPlaySchedule() {
		if(this._nextPlayStartSchedule >= 0) {
			this.stopSchedulerOnce(this._nextPlayStartSchedule);
			this._nextPlayStartSchedule = -1;
		}
	}

	/**使用记牌器道具 */
	onReqUseCardCountProp(event, param){
		let sendMsg = {
			cmd: DDZCMDHead.CLIENT_COMMON_USE_PROP,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/**使用记牌器结果 */
	onUseCardCountProp(event, respData:inf_UseCardNumData){
		console.log("看底牌--使用记牌器结果-----------",respData)
		if(Utils.number_valueOf(respData.state) != 0){
			// 使用成功
			let propType = respData.propType;
			// 更新道具数量
			let goodsItem = GCache.BackPack.getDataByBoxItemID(propType);
			if(goodsItem){
				goodsItem['number'] -= 1;
				// 更新背包道具数量
				GCache.BackPack.updatePropNum({"propsNum": goodsItem['number'], propId: propType})
			}else{
				EventManager.dispatch(AppEvent.NET_CMD_REQ_USER_BACKPACK)
			}
			// state为1表示使用成功
			if(propType == GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD && respData?.bottomPoker?.length == 3) {
				// 通知底牌
				let data = respData.bottomPoker.filter((value)=> value != 0);
				if(data.length > 0){
					respData["poker"] = respData.bottomPoker
					EventManager.dispatch(DDZEvent.GAME_SHOW_BOTTOM_CARDS, respData);
				}
			}else if(propType == GConstants.UserPropsType.TYPE_CARDCOUNT) {
				// 记牌器
				EventManager.dispatch(DDZEvent.VIEW_ON_USE_CARD_PROP, respData)
			}
		}
	}

	/**语言更新 */
	onUpdateLanguage(){
		// GameSound.getInstance().initCurLang();
	}
	
	/**显示结算破产礼包 */
	onShowBankruptGift(){
		if(GCache.BankrupData.isMineBankrupt()){
			if(this.checkBankruptGift()){
				// 破产礼包配置存在，打开页面
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, DDZUIID.GameBankrupt);
				return true;
			}else{
				console.log("onShowBankruptGift----------破产礼包配置为空，请求配置")
				EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_GIFT_CONF, this._deskCache.getCurGameID(), this.getCurLevelId());
			}
		}
	}


	/**获取输牌广告配置 */
	onGetLoseAdConfig(event: string, isSuccess, info, reqData){
		console.log("获取输牌广告配置：", isSuccess, info, reqData)
		RoomMgr.getInstance().updateLostAdConfig(info);
	}

	/**结算看视频领奖结果 */
	onGetADWard(event: string, isSuccess, info, reqData){
		console.log("结算看视频领奖结果：", isSuccess, info, reqData)
		if(isSuccess){
			reqData = Utils.table_verify(reqData);
			if(info && info["money"] != null){
				let money = Utils.number_valueOf(info["money"])
				// 更新资产
				let diff = money - GCache.User.getUserMoneyByID(0)
				GCache.User.updateUserMoneyByID(0, money);
				this.onRefreshPropty();
				// 播放领奖动画
				let awardData = [
					{
						name: reqData["name"] || "银币",
						icon: info["url"],
						num: reqData["num"] || diff,
					}
				]
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, awardData);
			}
		}
	}


	/**支付成功，刷新资产 */
	onPaySuccess(event, param){
		this.onRefreshPropty();
	}

	/**刷新用户资产 */
	onRefreshPropty(){
		let money = GCache.User.getUserMoneyByID(0)
		PlayerMgr.getInstance().updateMyMoney(money);
		EventManager.dispatch(GameEvent.USER_UPDATE_PROPERTY, GCache.User.getUserMid());
	}
}

