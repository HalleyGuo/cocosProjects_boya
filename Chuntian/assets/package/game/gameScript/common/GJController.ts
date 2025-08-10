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
import { SPINE_ANI_TYPE } from "../../../base/config/GameRes";
import { UIID } from "../../../base/config/UIConfig";
import { inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomDissmissInfo, inf_PrivateRoomSettleInfo, inf_PrivateRoomUserInfo } from "../../../base/framework/InterfaceDefines";
import { EventManager } from "../../../base/framework/manager/EventManager";
import { GameRoomHelper } from "../../../base/proj/GameRoomHelper";
import { AppControler } from "../../../base/proj/controllers/AppControler";
import { PopupController } from "../../../base/proj/controllers/PopupController";
import { RoomController } from "../../../base/proj/controllers/RoomController";
import { GlobalCmdHead } from "../../../base/proj/gnet/GlobalCmd";
import { PlayerMgr } from "../cache/PlayerMgr";
import { Room } from "../cache/Room";
import { RoomMgr } from "../cache/RoomMgr";
import { GameWriteAndRead } from "../core/GameWriteAndRead";
import { GJCMDHead } from "./GJCmd";
import { GJConstant } from "./GJConstant";
import { GJEvent } from "./GJEvent";
import { GJPokerhHelper } from "./GJPokerhHelper";
import { GJRes, GJUIID } from "./GJRes";
import { GJTxt } from "./GJTxt";
import { GameEvent } from "./GameEvent";
import { AiManager, SortStateType } from "./ai/AiManager";
import { Card } from "./ai/Card";
import { Common } from "./idl/Common";
import { Game } from "./idl/Game";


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

	/** 设置换桌状态 */
	public setChangeDesk(state: boolean = false) {
		this._isChangeDesk = state;
	}
	/** override:加载模块 */
	protected onInit(): void {
		super.onInit();
		GCache.setDesk(Room);
		GCache.Desk.setCurGameID(GConstants.GameDefault.JINANGOUJI);

		GameWriteAndRead.getInstance().initPB();
		GameWriteAndRead.getInstance().initCMDMapping();
		this._deskCache = GCache.Desk;
	}
	/**override:初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		super.onInitModuleEvent();
        //////////////////////////////////////////// 丹东红十 /////////////////////////////////////////
		//广播游戏开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_START, this.receiveGameStart);
        //广播游戏结束
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_OVER, this.receiveGameSettle);
        //广播发牌信息
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO, this.receiveGameDealCardInfo);
        //广播玩牌开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START, this.receiveGamePlayCardStart);
        //广播玩牌结果
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT, this.receiveGamePlayCardResult);
        

        //////////////////////////////////////////// 春天新增 /////////////////////////////////////////
		//定庄
        this.addModelListener(GJEvent.NET_RECEIVE_DECIDE_BANKER, this.receiveDecideBanker);
        //广播自然春玩家
        this.addModelListener(GJEvent.NET_RECEIVE_ZIRANCHUN_PLAYER, this.receiveZiRanChunPlayer);
        //开始报春
        this.addModelListener(GJEvent.NET_RECEIVE_BAOCHUN_START, this.receiveBaoChunStart);
        //报春结束
        this.addModelListener(GJEvent.NET_RECEIVE_BAOCHUN_RESP, this.receiveBaoChunEnd);
        //庄家开始批复报春
        this.addModelListener(GJEvent.NET_RECEIVE_PROCESS_BAOCHUN_START, this.receiveProgressBaoChunStart);
        //庄家批复报春
        this.addModelListener(GJEvent.NET_RECEIVE_PROCESS_BAOCHUN_RESP, this.receiveProgressBaoChunEnd);

		
        //请求:Client请求
        //请求出牌
        this.addModelListener(GJEvent.NET_REQ_PLAY_CARD, this.reqGamePlayCard);
		//请求报春
        this.addModelListener(GJEvent.NET_REQ_BAOCHUN, this.reqGameBaoChun);
		//庄家批复报春
		this.addModelListener(GJEvent.NET_REQ_BANKER_PROCESS_BAOCHUN, this.reqGameProgressBaoChun);


		//请求:聊天
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_CHAT, this.reqGameUserChat)
		//请求:下一局
		this.addModelListener(GJEvent.NET_REQ_GAME_NEXT, this.reqGameNext)
        //所有玩家天梯分数据变化
		this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this.updatePlayerLadderInfo);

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
	protected receiveLoginRoomSuccess(event, respData: Game.UserLoginRoomResp) {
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

			//更新房间状态(准备)
			EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);

			if(GCache.Desk.isReadyBeforeChangeTable) {
				this.reqPlayerReady();
				GCache.Desk.isReadyBeforeChangeTable = false;
			}

		}
	}
	/** override: 游戏房间登录失败 */
	protected receiveLoginRoomFail(event, respData) {
		super.receiveLoginRoomFail(event, respData);
		//tips:房间登录失败
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GJTxt.room_login_fail });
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
		//toui:刷新级牌庄家显示
		EventManager.dispatch(GJEvent.GAME_UPDATE_BANKER, true);
		//刷新抓分显示
		EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);

		//清理玩家操作提示
		EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		EventManager.dispatch(GJEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(GJEvent.GAME_OPT_TIPS_HIDE);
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
		//toui:刷新级牌庄家显示
		EventManager.dispatch(GJEvent.GAME_UPDATE_BANKER, true);
		//刷新抓分显示
		EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
		//清理玩家操作提示
		EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_HIDE);
		//初始化牌桌
		EventManager.dispatch(GJEvent.GAME_INIT_DESK);
		//隐藏所有操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		//隐藏操作提示
		EventManager.dispatch(GJEvent.GAME_OPT_TIPS_HIDE);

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
			this.StartCountTime(GJConstant.COUNT_TIME_TYPE.READY, GCache.Desk.readyTime);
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
		if (GameRoomHelper.checkIsBankrupt(GCache.Desk.getCurGameID(), this.getCurLevelId()) == true) {//破产了,弹出破产界面
			console.log("请求玩家请求准备 : 破产了 弹出破产界面");
			this.onShowBankruptGift()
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
			// 去掉旁观
			let player = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
			if(player) {
				player.isObseverUser = 0;
			}

			PlayerMgr.getInstance().updatePlayerReadyStatus(respData.userId, 1);
			//toui:通知UI玩家准备了
			EventManager.dispatch(GJEvent.GAME_PLAYER_PREPARE, respData.userId);
			//toui:通知UI玩家刷新准备操作状态
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.REFRESH_READY)

		}
	}

	/** override:广播:玩家进入 */
	protected receivePlayerInto(event, respData: Game.UserInfo) {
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
			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.mid);
			if (playerObj) {
				//tips:用户退出了房间
				let txt = Utils.string_format(GJTxt.user_tips_out_room, playerObj.gameUserInfo.nickName);
				// EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: txt });
				console.log(txt);
			}
			//toui:通知UI有人退出
			EventManager.dispatch(GJEvent.GAME_PLAYER_EXIT, packetInfo["mid"]);

			PlayerMgr.getInstance().deletePlayerLeave(packetInfo.mid);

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
		this.stopScheduler(this._handlerExitSuccessToNext);

		// PlayerMgr.getInstance().clear();

		//toui:通知UI更新玩家信息
		EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);

		let lastLastRoomStates = GCache.Desk.getLastLastRoomStates();

		let time = 0;
		if (lastLastRoomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
			time = GJConstant.GjTimeConfig.ChupaiToJieSuan;
			this._handlerExitSuccessToNext = this.addSchedulerOnce(time, () => {
				this.stopScheduler(this._handlerExitSuccessToNext);
				if (!GCache.Desk) {
					return;
				}
				if (!PlayerMgr.getInstance().myPlayerInfo) {
					//更新房间状态
					EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
				}
				//更新房间状态
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
			})
		} else {
			console.log("玩家退出 不执行结算延迟操作 ");
			if (!GCache.Desk) {
				return;
			}
			if (!PlayerMgr.getInstance().myPlayerInfo) {
				//更新房间状态
				EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
			}
			//更新房间状态
			EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY, true);
		}
		console.log("收到了退出成功的消息并开始对应展示===>RoomState:", GCache.Desk.getRoomStates(), "lastLastRoomState:", lastLastRoomStates, "CountTime:", time)

		//更新我的信息数据
		this.refreshMySelfInfo();
	}

    /** 广播游戏开始 */
    receiveGameStart(event, respData: Game.GameStartResp) {
        this.print("广播游戏开始", respData);

		if(RoomMgr.getInstance().roomInfo) {
			RoomMgr.getInstance().roomInfo.baochunUserId = 0;
		}
        
        RoomMgr.getInstance().clear();
        AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
        
        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
        
        //toui:隐藏玩家准备操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_REQ_READY);
		//toui:游戏真正开始了 将牌桌整理下(刷新主牌 底牌 分数 隐藏准备状态)
		//toui:清理手牌
		EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD);
		EventManager.dispatch(GJEvent.GAME_REAL_START);
		//toui:刷新抓分
		EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
		//清除准备手势
		EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);
    }

    /** 广播发牌信息 */
    receiveGameDealCardInfo(event, respData: Game.DealCardsResp) {
        this.print("广播发牌信息", respData);
        if (respData) {
            RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
            // GCache.Desk.dumpPlayers()
            AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
            
            GCache.Desk.resetGameData();
            //更新房间状态
            EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_START);
            //toui:隐藏玩家准备操作
            EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_REQ_READY);
            
            // 显示发牌
            PlayerMgr.getInstance().updateLeftCards(respData.dealCards);
            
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
    receiveGamePlayCardStart(event, respData: Game.UserPlayStartResp) {
		//清除准备手势
		EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);
		EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP);
        this.print("广播玩牌开始", respData);
        if (respData) {
            if (respData.isNew) {
                GCache.Desk.resetOpData();
            }

            //toui:通知UI有人出牌了
            EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, respData);

			// 延迟一秒移除状态文字
			if(respData.isNew) {
				this.addSchedulerOnce(1, () => {
					EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CLEAR);
				});
			}
        }
    }

    /** 广播玩牌结果 */
    receiveGamePlayCardResult(event, respData: Common.PlayInfo) {
        this.print("广播玩牌结果", respData);

        if (respData) {
			if(respData.errCode) {
				console.error(`出牌错误 errorCode =${respData.errCode}`)
				return;
			}

			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);

			if (!playerObj) {
				console.error(`数据有误,找不到玩家 mid =${respData.uid}`)
				this.dump(playerObj)
				EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJTxt.room_playe_err })
				return
			}
            
			// 将玩家手牌去掉
			// Utils.arrayDeleteItemInArray(playerObj.cards, respData.opData);
            let count = playerObj.cardCount - respData.cards.length;
            PlayerMgr.getInstance().removeHandCard(respData.uid, respData.cards, count)
            EventManager.dispatch(GJEvent.GAME_USER_PLAY_CARD_INFO)

			// GCache.Desk.LastOutCardInfo = respData;
            
            GCache.Desk.addOpData(respData);

			//toui:通知UI有人出牌了
			EventManager.dispatch(GJEvent.GAME_PLAYER_OUT_CARDS, respData)
        }
    }

    /** 广播结算 */
    receiveGameSettle(event, respData: Game.GameOVerResp) {
        this.print("广播结算", respData);
		GCache.Desk.gameOverResult();

        if (respData) {
            RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);
			//设置自动退出房间的状态 必须弹出结算界面
			GCache.Desk.canExitGame = false;
			//关闭所有倒计时
			this.StopCountTime();

            let settleData = respData.results;
            this.print("广播结算 settleData=", settleData);

            if(Utils.table_isEmpty(settleData)) {
                return;
            }
            
			// 显示结算界面时，玩家退出，这里先暂存数据
			settleData.forEach(result => {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result?.uid);
				if(playerInfo) {
					playerInfo.money = result.leftMoney;
					playerInfo.cardCount = 0;
					playerInfo.cards = [];
					let localSeatId = PlayerMgr.getInstance().getLocalSeatId(playerInfo.seatId);
					result["gameUserInfo"] = playerInfo.gameUserInfo;
					result["localSeatId"] = localSeatId;
				}

                if (GCache.SelectGame.isInMatchRoom()) {
	
                } else if (GCache.SelectGame.isInPrivateRoom()) {
    
                } else {
                    //同步更新玩家身上的钱币、输赢记录
                    if (result.uid == GCache.User.getUserMid()) {
                        GCache.User.updateUserMoneyByID(GCache.Desk.MoneyTypeID, result.leftMoney);
                    }
                }
				PlayerMgr.getInstance().updatePlayerMoney(result.uid, result.leftMoney);
			})

            RoomMgr.getInstance().updateRoomSettleInfo(settleData);
            
            //toui:通知UI更新玩家信息
			EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);


            let body = {
                baseData: respData,
            };
            
            this.onShowSettleView(body);
            
            EventManager.dispatch(GJEvent.GAME_OVER, respData);
		}
		//更新房间状态:结算中
		EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_GAMEOVER);
    }
    
    showGameOver(body: any) {
        let respData = body.baseData as Game.GameOVerResp;
        this.stopScheduler(this._handlerGameOver);

		// 显示剩余牌
		this.addSchedulerOnce(1.5, () => {
            EventManager.dispatch(GJEvent.GAME_OVER_SHOW_LEFT_CARDS, respData);
		});

        this._handlerGameOver = null;
        this._handlerGameOver = this.addScheduler(GJConstant.GjTimeConfig.ChupaiToJieSuan, () => {
            this.stopScheduler(this._handlerGameOver);
            console.log("真正结算")
            // toui: 通知UI结算了
            EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
            EventManager.dispatch(GJEvent.GAME_DO_OVER, respData);
            this._handlerGameOver = null;
        });

		// 显示自然春动画
		let hasChunTian = false;
		respData.results.forEach((result) => {
			if(result.isChuntian == 1) {
				hasChunTian = true;
			}
		})
		if((respData.ziRanchunData && respData.ziRanchunData.uid > 0) || hasChunTian) {
			EventManager.dispatch(GJEvent.GAME_PLAYING_SPINE_ANI, SPINE_ANI_TYPE.PLAY_CHUN_TIAN, -1); 
		}
    }

    /**请求出牌 */
	reqGamePlayCard(event, opCode: number, localCards: any[]) {
        let serverCards = GJPokerhHelper.keyLocalMap2ServerMap(localCards);
		let cardStack = Card.getCardStackFromBytes(serverCards)
		let cardType = GJPokerhHelper.getCardType(cardStack);
        let sendMsg = {
            cmd: GJCMDHead.CLIETN_COMMAND_PLAY_REQUEST,
            body: { 
                uid: GCache.User.getUserMid(),
                opcode: opCode,
                cards: serverCards,
                type: cardType,
            },
        }
        EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

    /**请求报春 */
	reqGameBaoChun(event, isChooseBaoChun: boolean) {
        let sendMsg = {
            cmd: GJCMDHead.CLIETN_COMMAND_BAOCHUN_REQUEST,
            body: { 
                uid: GCache.User.getUserMid(),
                isChooseBaoChun: isChooseBaoChun ? 1 : 0,
            },
        }
        EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

    /**请求批准报春 */
	reqGameProgressBaoChun(event, isAgree: boolean, uid) {
        let sendMsg = {
            cmd: GJCMDHead.CLIETN_COMMAND_BANKER_PROCESS_BAOCHUN_REQUEST,
            body: { 
                bankerId: GCache.User.getUserMid(),
                uid: uid,
				isAgree: isAgree ? 1 : 0,
            },
        }
        EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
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
				let localSeatID = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);;
				let mySelf = PlayerMgr.getInstance().getMyPlayerInfo();
				if (!mySelf || mySelf?.seatId != localSeatID) { //自己发的不用在播了 在发之前已经播过一次了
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
					EventManager.dispatch(GJEvent.GAME_USER_CHAT_SHOW, body)
					EventManager.dispatch(GameEvent.VIEW_PLAYER_CHAT_SHOW, body);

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
	protected receiveReConnectSuccess(event, respData: Game.UserLoginRoomResp) {
		// GCache.Desk.enterRoomUpdate(respData);
		super.receiveReConnectSuccess(event, respData);

		this.dump(respData, "重连成功==>")
		//toui:通知桌子做些重连的清理工作
		EventManager.dispatch(GJEvent.GAME_RECONNECT_CLEAR_DESK);

		let isInMatchRoom = GCache.Desk.isInMatchRoom();
		let isInPrivateRoom = GCache.Desk.isInPrivateRoom();
		if (isInMatchRoom && isInMatchRoom != isInPrivateRoom) {
			//此处要重新开启socket
			return;
		}

		//重连后，默认取消托管状态
		EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_AI, 0);
		//toui:通知UI更新玩家信息
		EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
		//toui:用户信息有更新
		EventManager.dispatch(GJEvent.USER_UPDATE_INFO);
		//toui:通知UI刷新底部状态
		EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_UPDATE);
		//toui:刷新抓分显示
		EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
		//更新房间状态
		EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);

        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);

        //清除准备手势
        EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);

		if (GCache.Desk.getGameStates() == GJConstant.GameStatus.STOP) {
			GCache.Desk.canExitGame = true;
			return;
		} else {
			//toui:通知UI更新手牌(无动作)
			EventManager.dispatch(GJEvent.GAME_SORT_HAND_CARD);
		}

		this.addSchedulerOnce(0.1, () => {
			// 发送游戏重连消息
			EventManager.dispatch(GJEvent.GAME_RECONNECT_SUCCESS, respData);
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
				this.reqLogOutInGame();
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
		}
	}

	/** 广播:退出游戏房间成功 */
	protected receiveExitRoomSuccess(event = null, respData = null) {
		GCache.Desk.setRoomChangeLevelInfo({}); // 清空升降场信息
		if (this._isChangeDesk == true) {
			GCache.Desk.canExitGame = false;
		}
		super.receiveExitRoomSuccess();
		//换桌模式自动登录
		if (this._isChangeDesk == true) {
			this._isChangeDesk = false;
			this.reqEnterGameLogin();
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

			let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(packetInfo.logoutMid);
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
						"tarLevelId": this.getCurLevelId(),   //被踢到的场次id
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

        if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
            return;
        }

		console.log("refreshMySelfInfo:更新我的信息数据===>")
		let moneyID = GCache.Desk.MoneyTypeID;
		let money = GCache.User.getUserMoneyByID(moneyID);
		myPlayerInfo.money = money;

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
					let data = { uid: fromUid, prop_id: info.propType, to_uid: toUid};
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
		let data = GCache.SelectGame.getGameRoomInfoByRoomLevelID(ClientInfo.CurrentGameID,level)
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
				uid : element.mid, // 玩家id 
				ladderScore : element.WinPoint, // 当前天梯分
				ladderScoreChange : element.Change, // 天梯分变化
			})
		}
		// 玩家列表里可能有人走了，又有人来了。PlayerMgr的playerList是当前玩家列表。PlayerMgr只记录后端返回的真实数据
		PlayerMgr.getInstance().updatePlayersLadderInfo(ladderInfos);
		// SettleMgr的playerList是结束时的玩家列表。后端没给的是机器人，就由客户端随机生成数据
		RoomMgr.getInstance().updatePlayersLadderInfo(ladderInfos);

	}
	
	// /*************************** 春天接收消息 *****************************/

	/** 定庄 */
	protected receiveDecideBanker(event, respData: Game.DingZhuangResp) {
		let roomInfo = RoomMgr.getInstance().roomInfo;
		roomInfo.bankerId = respData.uid;

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.uid);
		EventManager.dispatch(GJEvent.GAME_DECIDE_BANKER_ANIM, seatId);
	}
	/** 广播自然春玩家 */
	protected receiveZiRanChunPlayer(event, respData: Game.ZiRanChunResp) {
	}
	/** 开始报春 */
	protected receiveBaoChunStart(event, respData: Game.BaoChunStart) {
		let uid = respData.uid;
		EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP);

		if(uid == GCache.User.getUserMid()) {
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_BAO_CHUN, {uid: respData.uid, time: respData.countdown});
		}
		else {
			
			let uid = respData.uid;
			let seatId = -1;
			if(uid) {
				seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);
			}
			let clockData = {
				seatId: seatId,
				countdown: respData.countdown
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData);
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, {content: GJTxt.option_wait_baoChun, timeOut:respData.countdown});
		}
	}
	/** 报春结束 */
	protected receiveBaoChunEnd(event, respData: Game.BaoChunResp) {
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_BAO_CHUN);

		let sexType = "M";
		//播放音效
		let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);
		if (palyerObj) {
			let sex = palyerObj.gameUserInfo.sex;
			sexType = sex == 2? "W" : "M";   
		}
		if(respData.isChooseBaoChun == 1) {
			let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.uid);
			EventManager.dispatch(GJEvent.GAME_PLAYING_SPINE_ANI, SPINE_ANI_TYPE.PLAY_BAO_CHUN, seatId); 
			
			let path = Utils.string_format(GJRes.Audio_Bao_Chun.path, sexType)
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Bao_Chun.bundle, path: path });
		}
		else {
			EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.uid, GJConstant.PlayCardStateShowCode.STATE_NO_BAO_CHUN);
			
			let path = Utils.string_format(GJRes.Audio_Bu_Bao.path, sexType)
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Bu_Bao.bundle, path: path });
		}
	}
	/** 庄家开始批复报春 */
	protected receiveProgressBaoChunStart(event, respData: Game.BankerProcessBaoChunStart) {
		let uid = respData.bankerId;

		EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP);
		if(uid == GCache.User.getUserMid()) {
			respData.uid = uid;
			respData["time"] = respData.countdown;
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_PROGRESS_BAO_CHUN, respData);
		}
		else {
			let seatId = -1;
			if(uid) {
				seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);
			}
			let clockData = {
				seatId: seatId,
				countdown: respData.countdown
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData);
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, {content: GJTxt.option_wait_agree_baoChun, timeOut:respData.countdown});
		}
	}
	/** 庄家批复报春 */
	protected receiveProgressBaoChunEnd(event, respData: Game.BankerProcessBaoChunReq) {
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_PROGRESS_BAO_CHUN);

		let sexType = "M";
		//播放音效
		let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);
		if (palyerObj) {
			let sex = palyerObj.gameUserInfo.sex;
			sexType = sex == 2? "W" : "M";   
		}

		if(respData.isAgree != 1) {
			EventManager.dispatch(GJEvent.GAME_PLAYING_SPINE_ANI, SPINE_ANI_TYPE.PLAY_FAN_CHUN, -1); 
			
			let path = Utils.string_format(GJRes.Audio_Disagree_BaoChun.path, sexType)
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Disagree_BaoChun.bundle, path: path });
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_OPT_BAO_FAILURE);
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_OPT_AGAINSTBAO);
		}
		else {
			RoomMgr.getInstance().roomInfo.baochunUserId = respData.uid;
			EventManager.dispatch(GJEvent.GAME_REMOVE_SPINE_ANI); 
			EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.bankerId, GJConstant.PlayCardStateShowCode.STATE_AGREE_BAO_CHUN);
			this.addSchedulerOnce(1, () => {
				EventManager.dispatch(GJEvent.GAME_UPDATE_BAO_CHUN_USER); 
			})
			
			let path = Utils.string_format(GJRes.Audio_Agree_BaoChun.path, sexType)
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Agree_BaoChun.bundle, path: path });
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_OPT_BAO_SUCCESS);
		}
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
                        player.seatId = value.seatId + 1;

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
        if(GCache.PrivateData.getPrivateRoundFinish()){
			let data = GCache.PrivateData.getPrivateRoomMasterInfo();
			let player = PlayerMgr.getInstance().findPlayerWithUserId(data.userId);
			if(player){
                if(data.reconnectFlag == 0){
                    if (player.isReady == 1) {
						if(GCache.PrivateData.isLastRounds()){
							player.isReady = 0; 
						}
						EventManager.dispatch(GameEvent.PRIVATE_CACEL_READY,{userId:data.userId})// 通知取消准备状态
                    }
				}
			}
		}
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

			// 邃幾ai玩家天梯分
			let myPlayer = PlayerMgr.getInstance().getMyPlayerInfo();
			if(myPlayer && myPlayer.isObseverUser == 1) {
                EventManager.dispatch(AppEvent.LADDER_SCORE_CHANGE, []);
			}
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
	/** 隐藏操作提示 */
	hidePlayerTips(event = null, seatID = null) {
		AppControler.getInstance().hideToast();
	}
}

