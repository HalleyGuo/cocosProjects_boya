/**
 * Name = GJController
 * URL = db://assets/package/game/core/GJController.ts
 * Time = Sat May 28 2022 11:23:16 GMT+0800 (中国标准时间)
 * Author = xueya
 * 打滚子游戏管理控制类
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { GameSwitchConf } from "../../../../config/GameConfig";
import { GameTxt } from "../../../../config/GameTxt";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { AppEvent } from "../../../base/config/AppEvent";
import { GConstants } from "../../../base/config/GameConstant";
import { UIID } from "../../../base/config/UIConfig";
import { inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomDissmissInfo, inf_PrivateRoomSettleInfo, inf_PrivateRoomUserInfo } from "../../../base/framework/InterfaceDefines";
import { EventManager } from "../../../base/framework/manager/EventManager";
import { GameRoomHelper } from "../../../base/proj/GameRoomHelper";
import { AppControler } from "../../../base/proj/controllers/AppControler";
import { PopupController } from "../../../base/proj/controllers/PopupController";
import { RoomController } from "../../../base/proj/controllers/RoomController";
import { GlobalCmdHead } from "../../../base/proj/gnet/GlobalCmd";
import { inf_GameRankInfo, inf_OutCardInfo } from "../cache/GameInterfaceDefines";
import { PlayerMgr } from "../cache/PlayerMgr";
import { Room } from "../cache/Room";
import { RoomMgr } from "../cache/RoomMgr";
import { GameWriteAndRead } from "../core/GameWriteAndRead";
import { GJCmdBinding, GJCMDHead } from "./GJCmd";
import { GJConstant } from "./GJConstant";
import { GJEvent } from "./GJEvent";
import { GJRes, GJUIID } from "./GJRes";
import { GJTxt } from "./GJTxt";
import { GameEvent } from "./GameEvent";
import { AiManager, SortStateType } from "./ai/AiManager";


export class GJController extends RoomController {
    private _settleDataGame: any;
    private _settleData: inf_PrivateRoomSettleInfo;
    
	public static getInstance(): GJController {
		if (!this._instance || this._instance == null) {
			this._instance = new GJController("GJController");
		}
		return this._instance;
	}
	public static init(): GJController {
		if (this._instance) {
			this._instance.clear();
		}
		this._instance = null
		GJController.getInstance();
		return
	}
	public clear() {
		console.log("[ GJController ]clear 清理 重置所有定时器");
		super.clear()
		GJController._instance = null;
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
		GCache.Desk.setCurGameID(ClientInfo.CurrentGameID);

		// GameWriteAndRead.getInstance().initPB();
		GameWriteAndRead.init();
		EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING, GJCmdBinding.REQ)
		EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING, GJCmdBinding.RESP)
		this._deskCache = GCache.Desk;
	}
	/**override:初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		super.onInitModuleEvent();
        //////////////////////////////////////////// 丹东五狼腿 /////////////////////////////////////////
        //广播游戏开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_START, this.receiveGameStart);
        //广播游戏结束
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_OVER, this.receiveGameSettle);
        //广播发牌信息
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO, this.receiveGameDealCardInfo);

        //广播玩牌开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_START_PLAY, this.receiveGamePlayCardStart);
        //广播玩牌结果
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT, this.receiveGamePlayCardResult);
        //广播不出牌
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_USER_PASS, this.receiveGamePass);
        //广播不出牌
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_OUTCARD_ERROR, this.onOutCardError);
        //广播用户排名
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_RANK, this.receiveGameUserRankInfo);
        //广播用户得分
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_SCORE, this.receiveGameUserScore);
        //所有玩家天梯分数据变化
		this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this.updatePlayerLadderInfo);
        
		//请求:Client请求
        //请求出牌
        this.addModelListener(GJEvent.NET_REQ_PLAY_CARD, this.reqGamePlayCard);
		//请求:聊天
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_CHAT, this.reqGameUserChat)
		//请求:下一局
		this.addModelListener(GJEvent.NET_REQ_GAME_NEXT, this.reqGameNext)
		// this.addModelListener(GJEvent.NET_RECEIVE_LADDER_SCORE_CHANGE, this.receiveLadderScoreChange)

		//请求:表情
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_FACE, this.reqGameUserFace)
		/** 开始倒计时 */
        this.addModelListener(AppEvent.START_CLOCK_COUNTDOWN, this.onStartCountdown);
		//隐藏玩家操作提示
		this.addModelListener(GJEvent.GAME_PLAYER_OPT_TIPS_HIDE, this.hidePlayerTips)

        //退出结算
		this.addModelListener(GameEvent.EXITS_SETTLE_VIEW, this.exitsSettleView);
		// 显示子游戏的结算界面
		this.addModelListener(GameEvent.SHOW_SETTLE_VIEW, this.onShowSettleView);
		// 清空得分
		this.addModelListener(GJEvent.GAME_CLEAR_SCORE, this.onClearScore);

		/**出牌失败 */
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAY_CARD_ERROR, this.onOutCardError)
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
			EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
			//toui:通知UI刷新底部状态
			EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_UPDATE);
			//toui:通知UI刷新连打信息
			EventManager.dispatch(GJEvent.GAME_REFRESH_CON_INFO);
			//初始化牌桌
			EventManager.dispatch(GJEvent.GAME_INIT_DESK);

            if (PlayerMgr.getInstance().getIsAllReady()) {
                //更新房间状态
                EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
            } else {
                let myPlayer = PlayerMgr.getInstance().getMyPlayerInfo();
                if (myPlayer.isReady == 1) {
                    EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READED);
                } else {
                    //更新房间状态(准备)
                    EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
                    if(GCache.Desk.isReadyBeforeChangeTable) {
                        this.reqPlayerReady();
                        GCache.Desk.isReadyBeforeChangeTable = false;
                    }
                }
            }
		}
	}
	/** override: 游戏房间登录失败 */
	protected receiveLoginRoomFail(event, respData) {
		super.receiveLoginRoomFail(event, respData);

        if (respData && respData?.errorType == 14) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "房间已开始游戏，无法加入" });
        } else {
            //tips:房间登录失败
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GJTxt.room_login_fail });
        }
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
		// //toui:刷新级牌庄家显示
		// EventManager.dispatch(GJEvent.GAME_UPDATE_BANKER, true);
		// //刷新抓分显示
		// EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);

		//清理玩家操作提示
		EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		// EventManager.dispatch(GJEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(GJEvent.GAME_OPT_TIPS_HIDE);
		// //隐藏扣王状态不扣了标识
		// EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false);
		//隐藏闹钟
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		//停止所有计时
		this.StopCountTime();

		//先保存自己的信息
		// GCache.Desk.insertPlayer(myself, true);
		//toui:通知UI更新玩家界面
		EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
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
		EventManager.dispatch(GJEvent.GAME_UPDATE_BANKER, true);
		// //刷新抓分显示
		// EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
		//清理玩家操作提示
		EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		// EventManager.dispatch(GJEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(GJEvent.GAME_OPT_TIPS_HIDE);
		// //隐藏扣王状态不扣了标识
		// EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false);

		//隐藏闹钟
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		//停止所有计时
		this.StopCountTime();

		if (this._isAutoReady) {//自动准备
			this._isAutoReady = false;
			super.reqPlayerReady();
			return;
		}
		//toui:通知ui显示准备
		EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_READY);
		if (param == null) {
			//开始准备倒计时

            if (GCache.SelectGame.isInMatchRoom()) {

            } else if(GCache.SelectGame.isInPrivateRoom()) {

            } else {
                this.StartCountTime(GJConstant.COUNT_TIME_TYPE.READY, GCache.Desk.readyTime);
            }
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
		super.StopCountTime(GJConstant.COUNT_TIME_TYPE.READY);

		if (GCache.User.LoginRoomState == false) {
			this._isAutoReady = true;
			this.reqEnterGameLogin();
		} else {
			super.reqPlayerReady();
		}
		//toui:隐藏玩家准备操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_REQ_READY);

	}
	/** override:广播:玩家准备 */
	protected receivePlayerReady(event, respData) {
		super.receivePlayerReady(event, respData);
		if (respData) {
			PlayerMgr.getInstance().updatePlayerReadyStatus(respData.userId, 1);
			//toui:通知UI玩家准备了
			EventManager.dispatch(GJEvent.GAME_PLAYER_PREPARE, respData.userId);
			//toui:通知UI玩家刷新准备操作状态
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.REFRESH_READY)

			if(respData.userId == GCache.User.getUserMid()) {
				//初始化牌桌
				EventManager.dispatch(GJEvent.GAME_INIT_DESK);
			}
		}
	}

	/** override:广播:玩家进入 */
	protected receivePlayerInto(event, respData) {
		super.receivePlayerInto(event, respData);
		if (respData) {
			if (!GCache.Desk) {
				return;
			}
			PlayerMgr.getInstance().addPlayerList(respData);
			//toui:通知UI更新玩家界面
			EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
            //toui:通知UI有人退出
			EventManager.dispatch(GJEvent.GAME_PLAYER_ENTER, respData.userId);
		}
	}

	// 是否满人
	public isFullUser(){
		if(Utils.table_length(PlayerMgr.getInstance().playerList) == GJConstant.GjPlayerMaxNum){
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
			// let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid);
			// if (playerObj) {
				//tips:用户退出了房间
				// let txt = Utils.string_format(GJTxt.user_tips_out_room, playerObj.gameUserInfo.nickName);
				// EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: txt });
				// console.log(txt);
			// }
			PlayerMgr.getInstance().deletePlayerLeave(packetInfo.mid);
			//toui:通知UI有人退出
			EventManager.dispatch(GJEvent.GAME_PLAYER_EXIT, packetInfo["mid"]);


			// GCache.Desk.isChangePlayer = true;
            GCache.Desk.setIsChangePlayer(true);
			
			//玩家退出本局重新有匹配了
			GCache.Desk.isHaveChangeTable = true;
			//toui:通知UI刷新准备操作按钮
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.REFRESH_READY);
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
		EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);

        if (!GCache.Desk) {
            return;
        }
        if (!PlayerMgr.getInstance().myPlayerInfo) {
            //更新房间状态
            EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
        }
        //更新房间状态
        EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);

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
		// 			EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
		// 		}
		// 		//更新房间状态
		// 		EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
		// 	})
		// } else {
		// 	console.log("玩家退出 不执行结算延迟操作 ");
		// 	if (!GCache.Desk) {
		// 		return;
		// 	}
		// 	if (!PlayerMgr.getInstance().myPlayerInfo) {
		// 		//更新房间状态
		// 		EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
		// 	}
		// 	//更新房间状态
		// 	EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
		// }
		// console.log("收到了退出成功的消息并开始对应展示===>RoomState:", GCache.Desk.getRoomStates(), "lastLastRoomState:", lastLastRoomStates, "CountTime:", time)

		//更新我的信息数据
		this.refreshMySelfInfo();
	}

    /** 广播游戏开始 */
    receiveGameStart(event, respData) {
        this.print("广播游戏开始", respData);
        
        RoomMgr.getInstance().onGameStart();
        AiManager.getInstance().setSortState(SortStateType.SORT_STATE_510K)
        
        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
		//toui:清理手牌
		EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD);
		EventManager.dispatch(GJEvent.GAME_REAL_START);
		//toui:刷新抓分
		EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
    }

    /** 广播游戏结束 */
    receiveGameOver(event, respData: any) {
        this.print("广播游戏结束", respData);
		GCache.Desk.gameOverResult();
        RoomMgr.getInstance().clear();
        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);
        EventManager.dispatch(GJEvent.GAME_OVER);
    }

    /** 广播发牌信息 */
    receiveGameDealCardInfo(event, respData) {
        this.print("广播发牌信息", respData);
        if (respData) {
            RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
            // GCache.Desk.dumpPlayers()
            AiManager.getInstance().setSortState(SortStateType.SORT_STATE_510K)
            GCache.Desk.resetGameData();

            GCache.PrivateData.updateCurRounds();
            
            //更新房间状态
            EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_START);
            //toui:隐藏玩家准备操作
            EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
            
            // 显示发牌
            PlayerMgr.getInstance().updateLeftCards(respData);
            
            // let timeOut = this.addScheduler(0.5, () => {
                // this.stopScheduler(timeOut);
                //清除准备手势
                EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);
                //toui:通知UI开始发牌
                EventManager.dispatch(GJEvent.GAME_START_FAPAI, true);
                //toui:通知UI刷新底部状态
                EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_UPDATE);
                //更新房间状态
                EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
            
            // })
        }
    }

    /** 广播玩牌开始 */
    receiveGamePlayCardStart(event, respData) {
        this.print("广播玩牌开始", respData);
        if (respData) {
			let timeOutTime = GCache.Desk.roomInfo.outCardTime;
			EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP);

			let data = {
				userId: respData.userId,
				isNew: 1,
				time: timeOutTime,
			}
			
			this.stopNextPlaySchedule();
			GCache.Desk.resetOpData();
			if(respData.isNew) {

				this._nextPlayStartSchedule = this.addSchedulerOnce(3, ()=> {
					// EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CLEAR);
					//toui:清理手牌
					EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD);
					EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, data);
			
					let player = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
					if(player) {
						let str = Utils.string_formatByLua(GJConstant.FIRST_PLAY_TIP, player.gameUserInfo.nickName)
						EventManager.dispatch(GJEvent.SYS_TOAST_TIP, {content: str});
					}
				})
			}
			else {
				EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, data);
			}
        }
    }

    /** 广播玩牌结果 */
    receiveGamePlayCardResult(event, respData:inf_OutCardInfo, isReconnect = false) {
        this.print("出牌---------广播出牌结果", respData);

        if (respData) {
			EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, respData.userId, GJConstant.PlayCardStateShowCode.STATE_NULL);
            EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		
			AiManager.getInstance().resetTips();
			this.stopNextPlaySchedule();
			let userId = respData.userId;
			if(!isReconnect) {
				PlayerMgr.getInstance().removeHandCard(userId, respData.cards); // 移除出牌
				EventManager.dispatch(GJEvent.GAME_USER_PLAY_CARD_INFO, respData)
			}

			if(respData.cards.length > 0){
				GCache.Desk.setLastOutCardInfo(respData);
			}
            
			respData.opCode = GJConstant.PlayCardOPCode.PLAY_OP_CALL;

			// 计算cardByte参数
			AiManager.getInstance().getCardByteByOutCardInfo(respData);

			GCache.Desk.addOpData(respData);

			// 桌面分变化
			if(respData.tableScore && respData.tableScore > 0) {
				RoomMgr.getInstance().setTableScore(respData.tableScore);
				EventManager.dispatch(GJEvent.GAME_UPDATE_TABLE_SCORE);
			}

			//toui:通知UI有人出牌了
			EventManager.dispatch(GJEvent.GAME_PLAYER_OUT_CARDS, respData, isReconnect)
			// let delayTime = 0;
			// if(respData.curPutAny === 1){
			// 	// 新一轮出牌，延迟0.6s再清空上一轮的出牌状态
			// 	delayTime = 0.6;
			// }
			// this.addSchedulerOnce(delayTime, ()=> {
			if(respData.nextUserId && respData.nextUserId > 0) {
				let data = {
					userId: respData.nextUserId,
					isNew: 0,
					time: respData.outCardTime,
				}
				EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, data);
			}
        }
    }

    /** 广播用户排名 */
    receiveGameUserRankInfo(event, respData:inf_GameRankInfo) {
        this.print("广播用户排名", respData);
        if (respData) {
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
			if (playerObj) {
				playerObj.rank = respData.rank;
				PlayerMgr.getInstance().updatePlayerAiStatus(playerObj.userId, 0)
				let rankInfo = {
					[1]: "animation",
					[2]: "animation2",
					[3]: "animation3",
					[4]: "animation4",
				}
				let aniName = rankInfo[respData.rank] || "animation";
				let data = {fromUid: respData.userId, toUid: respData.userId, resConf: GJRes.Spine_MING_CI, aniName: aniName, pauseComplete: true, isReconnect: false, rank: respData.rank};
				EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGameRank, data);
			}
            EventManager.dispatch(GJEvent.GAME_UPDATE_VIEW_RANK, respData);
        }
    }

    /** 广播用户得分 */
    receiveGameUserScore(event, respData) {
        this.print("广播用户得分", respData);
        if (respData) {
			RoomMgr.getInstance().setTableScore(0);

			if(respData.score > 0) {
				let localSeatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.userId)
				let isSelf = false;
				if(localSeatId == 0 || localSeatId == 2) {
					RoomMgr.getInstance().addSelfScore(respData.score);
					isSelf = true;
				}
				else {
					RoomMgr.getInstance().addRivalScore(respData.score);
				}
				EventManager.dispatch(GJEvent.GAME_PLAYER_SCORE_ADD, respData.score, isSelf);
			}
        }
    }

    /** 广播结算 */
    receiveGameSettle(event, respData) {
        this.print("广播结算", respData);
        if (respData) {

            GCache.Desk.gameOverResult();
            RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);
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
			settleData.playerInfo.forEach(result => {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result?.uid);
				if(playerInfo) {
					playerInfo.money = result.totalMoney;
					result["gameUserInfo"] = playerInfo.gameUserInfo;
					let localSeatId = PlayerMgr.getInstance().getLocalSeatId(playerInfo.seatId);
					result["localSeatId"] = localSeatId;
				}
				// 先重置天梯数据，解决结算显示时还未收到天梯推送消息，导致显示了上一局的天梯信息
				if(Utils.isNull(result["gameUserInfo"])){
					result["gameUserInfo"] = {}
				}
				result["gameUserInfo"]["ladderScoreChange"] = null;

                if (GCache.SelectGame.isInMatchRoom()) {
	
                } else if (GCache.SelectGame.isInPrivateRoom()) {
    
                } else {
                    //同步更新玩家身上的钱币、输赢记录
                    if (result.userId == GCache.User.getUserMid()) {
                        GCache.User.updateUserMoneyByID(GCache.Desk.MoneyTypeID, result.money);
                    }
                }
				moneys[result.seatId - 1] = result.totalMoney
			})

            RoomMgr.getInstance().updateRoomSettleInfo(respData);
			EventManager.dispatch(AppEvent.LADDER_SCORE_CHANGE, []);
			PlayerMgr.getInstance().updatePlayerMoney(settleData.playerInfo)

            // RoomMgr.getInstance().updateRoomSettleInfo(settleData);
            
            //toui:通知UI更新玩家信息
			EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

            this.onShowSettleView({baseData: settleData});
            this.addSchedulerOnce(1, () => {
                EventManager.dispatch(GJEvent.EVENT_BROADCAST_SHOW_CARD, settleData.playerInfo);
            })
            
            
		}
		//更新房间状态:结算中
		EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_GAMEOVER);
    }
    
    showGameOver(body: any) {
        let respData = body.baseData;
        this.stopScheduler(this._handlerGameOver);
        this._handlerGameOver = null;
        let time = GCache.SelectGame.isInPrivateRoom() ? 0.1 : GJConstant.GjTimeConfig.ChupaiToJieSuan;
        this._handlerGameOver = this.addScheduler(time, () => {
            this.stopScheduler(this._handlerGameOver);
            console.log("真正结算")
            // toui: 通知UI结算了
            EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
            EventManager.dispatch(GJEvent.GAME_DO_OVER, respData);
            this._handlerGameOver = null;
        })
	}

	/**请求: 发送表情 */
	reqGameUserFace(event, page, faceIndex, vipType = 1) {
		if (Utils.isNull(page) || Utils.isNull(faceIndex) || Utils.isNull(faceIndex)) {
			return;
		}
		let faceValue = GJConstant.ServerFaceEncode(page, Utils.number_valueOf(faceIndex, 0));
		let sendMsg = {
			cmd: GlobalCmdHead.ROOM_USER_FACE_REQ,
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
		}
		EventManager.dispatch(GJEvent.GAME_USER_FACE_SHOW, body)
        EventManager.dispatch(GameEvent.VIEW_PLAYER_EMOJ_SHOW, body);

	}

    /** 广播玩家旁观 */
    receiveGamePlayerPangGuan(event, respData) {
        this.print("广播玩家旁观", respData);
		EventManager.dispatch(GJEvent.GAME_PLAYER_PANGGUAN, respData)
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
					let faceMap = GJConstant.ServerFaceDecode(packetInfo.faceValue)
					if (faceMap[0] != null && faceMap[1] != null) {
						//alert(`玩家${ playerObj["Player"].nickname }发送了表情: [TYPE: ${ faceMap[0]} ID: ${ faceMap[1]}]！！！`);
						//toui:通知UI播放表情
						let body = {
							"seatid": localSeatID,
							"type": faceMap[0],
							"index": faceMap[1],
							"vipType": packetInfo.vipType,
                            "mid": packetInfo.mid,
                            "sex": playerObj.gameUserInfo.sex,
						}
						EventManager.dispatch(GJEvent.GAME_USER_FACE_SHOW, body)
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
			cmd: GlobalCmdHead.ROOM_USER_CHAT_REQ,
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
		EventManager.dispatch(GJEvent.GAME_USER_CHAT_SHOW, data)
        EventManager.dispatch(GameEvent.VIEW_PLAYER_CHAT_SHOW, data);

	}
	/**广播: 聊天 */
	protected receiveGameUserChat(event, respData) {
		console.log("广播: 接收到聊天消息=====>>>111", respData)
		super.receiveGameUserChat(event, respData)
		if (respData) {
			let packetInfo = {
				"mid": respData["mid"],    //用户ID
				"msg": respData["msg"] || "",
				"index": respData["index"]
			}
			if (packetInfo.index == -1) {
				if(GJTxt.quickChatConfig.filter(value=> value['chat_str'] == packetInfo.msg).length > 0){
					// 游戏内自定义的快捷聊天，不能忽略
				}else{
					if (GameSwitchConf.CustomizeChatSwitch) {
						//自定义聊天屏蔽，不接受自定义聊天消息
						return;
					}
				}
			}
			//玩家本地座位号
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid)
			if (playerObj != null) {
				let localSeatID = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);

				let mySelf = PlayerMgr.getInstance().getMyPlayerInfo();
				if (!mySelf || mySelf?.seatId != playerObj.seatId) { //自己发的不用在播了 在发之前已经播过一次了
					// console.log(`玩家${playerObj["Player"].nickName}发送了消息: [${packetInfo.msg}]`);
					
					//toui:通知UI播放聊天信息
					let body = {
						"seatid": localSeatID,
						"msg": packetInfo.msg,
						"index": packetInfo.index,
                        "mid": packetInfo.mid,
                        "sex": playerObj.gameUserInfo.sex,
					}
					console.log("广播: 通知玩家收到了聊天消息=====>>>111", body)
					EventManager.dispatch(GJEvent.GAME_USER_CHAT_SHOW, body)
					EventManager.dispatch(GameEvent.VIEW_PLAYER_CHAT_SHOW, body);

				}
			}
		}
	}
	/** 广播:玩家托管 */
	protected receiveGamePlayerAI(event, respData) {
		console.log("广播: 玩家托管=====>>>", respData)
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
				EventManager.dispatch(GJEvent.GAME_USER_AI_CHANGE, body)
			} else {
				console.error(`托管-数据有误,找不到玩家 mid =${packetInfo.mid}`)
			}
		}
	}

	/** 请求:玩家请求中途退出游戏 */
	protected reqTryLogOutInGame(event) {
        if (GCache.Desk.isInMatchRoom() == true) {
			//正在比赛中,不能退出房间
			EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJTxt.exit_fail_in_game })
			return;
		}else if (GCache.SelectGame.isInPrivateRoom()) {
			// 退出私人房房间记录
            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
            if (!Utils.string_isEmpty(inviteKey)) {
                EventManager.dispatch(GJEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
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
			if (GCache.Desk.isInMatchRoom() == true) {
				//正在比赛中,不能退出房间
				EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJTxt.exit_fail_in_game })
				return;
			}
			super.reqTryLogOutInGame();
		} else if (roomState == GConstants.GameRoomState.STATUS_READY || roomState == GConstants.GameRoomState.STATUS_READED) {//待准备和已准备状态
			EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME);
			return;
		} else {
			EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME);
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
			let content = Utils.string_format(GJTxt.exit_dailog_content, code);
			let param = {
				title: GJTxt.exit_dailog_title,
				txt_title: GJTxt.exit_dailog_content_title,
				txt_desc:  content,         //正文内容
				buttonsMap: [
					{
						label: GJTxt.exit_dailog_btn_1,
						click: () => {
							EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME);
						}
					},
					{
						label: GJTxt.exit_dailog_btn_2,
						click: null
					}
				],
			}

			//toui:通知UI弹出二次确认对话框
			EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, UIID.PopWindow, param)
		}
	}

	/** 返回:重连成功 */
	protected receiveReConnectSuccess(event, respData: any) {
		GCache.Desk.enterRoomUpdate(respData);
		super.receiveReConnectSuccess(event, respData);

		this.dump(respData, "重连成功==>")
		//toui:通知桌子做些重连的清理工作
		EventManager.dispatch(GJEvent.GAME_RECONNECT_CLEAR_DESK);
		// // 显示发牌
		// PlayerMgr.getInstance().updateLeftCards(respData);

		let isInMatchRoom = GCache.Desk.isInMatchRoom();
		let isInPrivateRoom = GCache.Desk.isInPrivateRoom();
		if (isInMatchRoom && isInMatchRoom != isInPrivateRoom) {
			//此处要重新开启socket
			return;
		}

		//重连后，默认取消托管状态
		EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_AI, 0);
		//初始化牌桌
		EventManager.dispatch(GJEvent.GAME_INIT_DESK);
		//toui:通知UI更新玩家信息
		EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
		//toui:用户信息有更新
		EventManager.dispatch(GJEvent.USER_UPDATE_INFO);
		//toui:通知UI刷新底部状态
		EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_UPDATE);

        if (PlayerMgr.getInstance().getIsAllReady()) {
            //更新房间状态
            EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
        } else {
			let myPlayer = PlayerMgr.getInstance().getMyPlayerInfo();
			if (myPlayer && myPlayer.isReady == 1) {
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READED);
			} else {
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			}
         }

        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.PLAY_CARD);

        //清除准备手势
        EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);

		// 清除出牌记录
		GCache.Desk.resetGameData();

		this.addSchedulerOnce(0.1, () => {
			// 发送游戏重连消息
			EventManager.dispatch(GJEvent.GAME_RECONNECT_SUCCESS, respData);
		    // 游戏中
			if(respData.status != 0) {
				// this.receiveGameDealCardInfo(null, respData);
				// 显示发牌
				PlayerMgr.getInstance().updateLeftCards(respData, true);
				EventManager.dispatch(GJEvent.NOTIFY_RECONNECT_SUCCESS);
				
				// 出牌
				for(let index = respData.outCardInfoList.length - 1; index >= 0; --index) {
					let outCardInfo = respData.outCardInfoList[index];
					if(outCardInfo.cardType > 0) {
						this.receiveGamePlayCardResult(event, outCardInfo, true);
					}
					else {
						this.receiveGamePass(event, outCardInfo);
					}
				}

				// 名次
				let playerList = PlayerMgr.getInstance().playerList;
				playerList.forEach(player => {
					if(player.rank > 0) {
						this.receiveGameUserRankInfo(event, player);
					}
				});

				// 桌面分
				RoomMgr.getInstance().setTableScore(respData.tableScore);
				EventManager.dispatch(GJEvent.GAME_UPDATE_TABLE_SCORE);

				// 团队分
				let serverSeatId = PlayerMgr.getInstance().myPlayerInfo.seatId;
				let selfScore = respData.redScore;
				let rivalScore = respData.blueScore;
				if(serverSeatId % 2 != 0) {
					selfScore = respData.blueScore;
					rivalScore = respData.redScore;
				}
				RoomMgr.getInstance().setSelfScore(selfScore);
				RoomMgr.getInstance().setRivalScore(rivalScore);
				EventManager.dispatch(GJEvent.GAME_UPDATE_TEAM_SCORE);

				// 正在出牌
				let data = {
					userId: respData.curUserId,
					isNew: respData.outCardInfoList.length > 0 ? 0 : 1,
					time: respData.leftTimeOut,
				}
				EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, data);
			}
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
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.REFRESH_READY);

		} else {
			console.log("请求换桌 roomStates = " + roomStates + " 未登录 先切换成匹配状态 再请求登录");
			this._isChangeDesk = false;
			if (roomStates != GConstants.GameRoomState.STATUS_NORMAL) {
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
			}
			this.reqEnterGameLogin();
		}
	}
	/** 返回：换桌失败 */
	protected receiveChangeTableError(event = null, respData = null) {
		super.receiveChangeTableError(event, respData);
		GCache.Desk.setRoomChangeLevelInfo({}); // 清空升降场信息
		if (respData) {
			let txt = GJTxt.desk_change_success;
			if (respData["errorCode"] != 0) {
				txt = Utils.string_format(GJTxt.desk_change_fail, respData["errorCode"]);
			}
			//吐司:换桌失败
			EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: txt });
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_READY);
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
			let players = PlayerMgr.getInstance().playerList
			players.forEach((value, index, array) => {
				if(RoomMgr.getInstance().mySeatId != value?.seatId){
					EventManager.dispatch(GJEvent.GAME_PLAYER_EXIT, value?.userId);
				}
			})
			PlayerMgr.getInstance().removeOtherPlayers();
        }
	}
	/** 广播:中途退出游戏房间 */
	protected receiveStopPlaying(event = null, respData = null) {
		// GCache.Desk.setGameStates(GJConstant.GameStatus.GAME_STATUS_STOP);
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
				EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_AI, 0);

				let body = {
					"seatid": playerObj.seatId,
					"mid": playerObj.userId,
					"isAi": playerObj.isAi
				}
				//toui:玩家托管状态更新
				EventManager.dispatch(GJEvent.GAME_USER_AI_CHANGE, body)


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
				nickname = playerInfo.gameUserInfo.nickName;
			}
			if (myPlayerInfo) {
				turnMoney = myPlayerInfo["turnMoney"];
			}
			moneyName = GCache.Desk.getMoneyNameByID(GCache.Desk.MoneyTypeID);

			let content = Utils.string_format(GJTxt.exit_dailog_player_exit, nickname, turnMoney, moneyName);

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
			EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false)
			//toui:通知UI弹出对话框
			EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, GJUIID.PopWindow, param);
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
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			} else if (roomStates == GConstants.GameRoomState.STATUS_NORMAL) {
				console.log("请求下一局 登录成功了 当前匹配状态 开启为显示准备")
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			} else if (roomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
				console.log("请求下一局 登录成功了 当前结算状态 开启自动准备")
				this._isAutoReady = true;
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			} else {
				console.error("请求下一局 登录成功了 未处理的操作: roomStates = " + roomStates + " getGameStates = " + GCache.Desk.getGameStates());
			}
		} else {
			console.error("请求下一局 登录失败了 先切换为匹配模式 再开启登录");
			this._isAutoReady = false;
			this.resetIntoGameDataToLogin();
			EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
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
				contentTxt = Utils.string_format(GJTxt.exit_dailog_level_change_bottom, moneyName);
			} else {
				contentTxt = Utils.string_format(GJTxt.exit_dailog_level_change_top, moneyName);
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
		// 		time = time + GJConstant.GjTimeConfig.ChupaiToJieSuan;
		// 	}
		// 	this._handlerLevelChangeShowDialog = this.addScheduler(time, () => {
		// 		this.stopScheduler(this._handlerLevelChangeShowDialog);
		// 		if (GCache.Desk) {
		// 			console.log("升降场定时器回调>>>>");
		// 			GCache.Desk.canExitGame = true;
		// 			//强行退出游戏场景
		// 			EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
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
		// 					EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
		// 				}
		// 			},
		// 		],
		// 	}
		// 	//toui:通知UI弹出对话框
		// 	EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, GJUIID.PopWindow, param);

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
		EventManager.dispatch(GJEvent.USER_UPDATE_INFO);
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
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.REFRESH_READY);
			//关闭结算
			EventManager.dispatch(GJEvent.GAME_DO_OVER_CLOSE);
			EventManager.dispatch(GJEvent.NET_REQ_GAME_NEXT);
			return;
		} else {
			this._handlerAutoReady = this.addScheduler(GJConstant.GjTimeConfig.AutoReadyCount, () => {
				console.log("自动准备倒计时：关闭结算界面 并开始发送继续:>>>");
				GCache.Desk.canExitGame = true;
				//请求一次后本局不在有重新匹配了
				// GCache.Desk.isHaveChangeTable = false;
				//toui:通知UI刷新准备操作按钮
				EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.REFRESH_READY);
				//关闭结算
				EventManager.dispatch(GJEvent.GAME_DO_OVER_CLOSE);
				EventManager.dispatch(GJEvent.NET_REQ_GAME_NEXT);
				GJController.getInstance().StopAutoReady();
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
		// 	case GJConstant.COUNT_TIME_TYPE.READY:
		// 		break;

		// 	case GJConstant.COUNT_TIME_TYPE.OPT_KOUDI:
		// 		time = timeoutConf["placeBaseTimeOut"];
		// 		break;
		// 	case GJConstant.COUNT_TIME_TYPE.OPT_KOUWANG:
		// 		if (Utils.isNull(time)) {
		// 			time = timeoutConf["placeKingTimeOut"];
		// 		}
		// 		break;
		// 	case GJConstant.COUNT_TIME_TYPE.OPT_JINGGONG:
		// 		time = timeoutConf["tributeTimeOut"];
		// 		break;
		// 	case GJConstant.COUNT_TIME_TYPE.OPT_FANGONG:
		// 		time = timeoutConf["tributeTimeOut"];
		// 		break;
		// 	case GJConstant.COUNT_TIME_TYPE.OPT_GAIZHU:
		// 		time = timeoutConf["robTimeOut"];
		// 		break;
		// 	case GJConstant.COUNT_TIME_TYPE.OPT_OUT_CARD:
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
			EventManager.dispatch(GJEvent.GAME_TOAST_CLOCK_UPDATE, time, key);
		}, (time, key) => {
			//toui:通知ui停止定时器
			EventManager.dispatch(GJEvent.GAME_TOAST_CLOCK_STOP, time, key);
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
				let config = GJConstant.HuDongPropConf.anim[info.propType]
				if(config && splayer && tplayer){

					let fromUid = Utils.number_valueOf(splayer.userId, 0);
					let toUid = Utils.number_valueOf(tplayer.userId, 0);
					let data = { userId: fromUid, prop_id: info.propType, to_uid: toUid};
					console.log("有玩家发互动道具了==>GJ", info);
					for(let i = 0; i < info.propUseNum; i ++){
						// 每隔0.1s播放一次动画
						this.addSchedulerOnce(0.1 * i, () => {
							EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.HudongProp, data);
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
	    EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GameLevelDownGift, param);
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
                nickName: sPlayer.gameUserInfo.nickName,
                sex: sPlayer.gameUserInfo.sex,
                avatar: sPlayer.gameUserInfo.avatar_s
            }
            respData.sUserInfo = userInfo;
        }

        let tPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.tUid);
        if (!Utils.isNull(tPlayer)) {
            let userInfo: inf_PrivateRoomUserInfo = {
                nickName: tPlayer.gameUserInfo.nickName,
                sex: tPlayer.gameUserInfo.sex,
                avatar: tPlayer.gameUserInfo.avatar_s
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
                    PlayerMgr.getInstance().playerList.forEach((value, index, array) => {
                        EventManager.dispatch(GJEvent.GAME_PLAYER_EXIT, value?.userId)
                    })
                    
                    let name = null;
                    let mySeatIdChange = false;
                    respData.change.forEach((value, index, array) => {
                        let player = PlayerMgr.getInstance().findPlayerWithUserId(value.uid)
                        player.seatId = value.seatId;

                        if (value.uid == myMid) {
                            RoomMgr.getInstance().mySeatId = player.seatId;
                            mySeatIdChange = true;
                        } else {
                            name = player.gameUserInfo.nickName;
                        }
                    })

                    if (mySeatIdChange) {
                        EventManager.dispatch(GameEvent.VIEW_BROADCAST_CHANGE_SEAT);
						let str = "换座成功！";
						if (Utils.isNotNull(name)) {
							str = Utils.string_format("你与{0}换座成功！", name)
						}
						EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: str });
                    }

                    PlayerMgr.getInstance().playerList.forEach((value, index, array) => {
                        EventManager.dispatch(GJEvent.GAME_PLAYER_ENTER, value.userId)
                    })

                    //toui:通知UI更新玩家信息
                    EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
                    //toui:用户信息有更新
                    EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
                }
            }
        } else {
            let myMid = GCache.User.getUserMid();
            if (respData.sUid == myMid || respData.tUid == myMid) {
                let sPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.sUid);
                let tPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.tUid);
                let sName = Utils.isNotNull(sPlayer)? sPlayer.gameUserInfo.nickName : "对方";
                let tName = Utils.isNotNull(tPlayer)? tPlayer.gameUserInfo.nickName : "对方";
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

                EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: str });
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

        //toui:通知UI更新玩家信息
        EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
        //toui:用户信息有更新
        EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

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
        this.print("广播私人房取消准备", respData)
        PlayerMgr.getInstance().updatePlayerReadyStatus(respData!.userId,0); // 取消准备状态
        EventManager.dispatch(GJEvent.GAME_PLAYER_PREPARE, respData!.userId);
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
		PlayerMgr.getInstance().playerList.forEach(player => {
			info.forEach(data =>{
				if(player.userId == data.mid){
					player.isReady = data.isReady; // 同步准备状态
					player.money = data.money; // 同步资产
					GCache.Desk.updatePlayerOnReady(data.mid,data.isReady)
					EventManager.dispatch(GJEvent.GAME_PLAYER_PREPARE, data.mid);
				}
			});
		});	
		//toui:用户信息有更新
        EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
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
        //             }
        //             EventManager.dispatch(GameEvent.PRIVATE_CACEL_READY, data.userId)// 通知取消准备状态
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

	/**显示结算破产礼包 */
	onShowBankruptGift(){
		if(GCache.BankrupData.isMineBankrupt()){
			if(this.checkBankruptGift()){
				// 破产礼包配置存在，打开页面
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.BankupGift);
				return true;
			}else{
				console.log("onShowBankruptGift----------破产礼包配置为空，请求配置")
				EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_GIFT_CONF, this._deskCache.getCurGameID(), this.getCurLevelId());
			}
		}
	}
	
	/** 隐藏操作提示 */
	hidePlayerTips(event = null, seatID = null) {
		AppControler.getInstance().hideToast();
	}

	stopNextPlaySchedule() {
		if(this._nextPlayStartSchedule >= 0) {
			this.stopSchedulerOnce(this._nextPlayStartSchedule);
			this._nextPlayStartSchedule = -1;
		}
	}

	/**请求出牌 */
	reqGamePlayCard(event, cards: any[], cardType: number = 0, splitIndex = 0) {
        let sendMsg = {
            cmd: GJCMDHead.WLQ_REQ_OUT_CARD,
            body: {
				cards,
				cardType,
				splitIndex
			}
        }
        EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

	/**
	 * 出牌错误
	 * @param event 
	 * @param data 
	 */
	onOutCardError(event, data){
		// 出牌错误，请求重连同步手牌数据
		// GSocket.instance.closeConnect({})
		console.log("出牌错误", data)

		EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI_ERROR, data);

		// 显示闹钟
		let clockData = {
			seatId: 0,
			countdown: Utils.number_valueOf(data.leftTime),
		}
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)
	}
    /** 广播出牌过 */
    receiveGamePass(event, respData: any) {
        this.print("广播出牌过", respData);
	
		//toui:隐藏玩家操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		if(respData.userId == GCache.User.getUserMid()) {
			EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE, false);
		}
		// 音效
		EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, respData.userId, GJConstant.PlayCardStateShowCode.STATE_PASS);

		let nextUserId = respData.nextUserId;
		this.stopNextPlaySchedule();
		if(nextUserId > 0) {
			let data = {
				userId: nextUserId,
				isNew: respData.isNew,
				time: respData.outCardTime,
			}
			
			if(respData.isNew) {
				GCache.Desk.resetOpData();

				this._nextPlayStartSchedule = this.addSchedulerOnce(1, ()=> {
					// EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CLEAR);
					//toui:清理手牌
					EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD);
					EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, data);
				})
			}
			else {
				EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, data);
			}
		}
    }
    /**
	 * 显示结算界面
	 */
	private onClearScore(event){
		RoomMgr.getInstance().setSelfScore(0);
	}
}

