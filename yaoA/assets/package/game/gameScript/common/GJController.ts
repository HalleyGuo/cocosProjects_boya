/**
 * Name = GJController
 * URL = db://assets/package/game/core/GJController.ts
 * Time = Sat May 28 2022 11:23:16 GMT+0800 (中国标准时间)
 * Author = xueya
 * 打滚子游戏管理控制类
 */

import { Vec3 } from "cc";
import { GameSwitchConf } from "../../../../config/GameConfig";
import { GameTxt } from "../../../../config/GameTxt";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { AppEvent } from "../../../base/config/AppEvent";
import { GConstants } from "../../../base/config/GameConstant";
import { UIID } from "../../../base/config/UIConfig";
import { inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomDissmissInfo, inf_PrivateRoomSettleInfo, inf_PrivateRoomUserInfo } from "../../../base/framework/InterfaceDefines";
import { Encrypt } from "../../../base/framework/crypto/Encrypto";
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
import { Common } from "./idl/Common";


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
	//是否需要线上只能出红桃4提示
	_shouldShowOutCardTip: boolean = false;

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

	//重连的时候是否是暗干
	_reconnectIsAnGan = false;
    private _clickTime: number = 0;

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

		this._reconnectIsAnGan = false;
	}
	/**override:初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		super.onInitModuleEvent();
        //////////////////////////////////////////// 丹东红十 /////////////////////////////////////////
        //广播游戏阶段信息
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_START_STAGE_INFO, this.receiveGameStartStageInfo);
        //广播游戏数据
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_SYNC_DATA, this.receiveGameSyncData);
        //广播手牌数据
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_SYNC_CARDS, this.receiveGameSyncCards);
        //广播游戏开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_START, this.receiveGameStart);
        //广播游戏结束
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_OVER, this.receiveGameOver);
        //广播发牌游戏结束
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_DEAL_CARD_END_GAME_OVER, this.receiveDealCardEndGameOver);
        //广播发牌信息
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO, this.receiveGameDealCardInfo);
        //叫地主流程闷抓
        this.addModelListener(GJEvent.NET_RECEIVE_FIX_LANDLORD_OP_START, this.receiveGameFixLandLordOpStart);
        //叫地主流程闷抓
        this.addModelListener(GJEvent.NET_RECEIVE_FIX_LANDLORD_OP_RESULT, this.receiveGameFixLandLordOpResult);
        //整个叫地主流程结束
        this.addModelListener(GJEvent.NET_RECEIVE_FIX_LANDLORD_END, this.receiveGameFixLandLordOpResult);
        //广播玩牌开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START, this.receiveGamePlayCardStart);
        //广播玩牌结果
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT, this.receiveGamePlayCardResult);
        //要牌开始
        this.addModelListener(GJEvent.NET_RECEIVE_JIAODIZHU_YAO_CARD_START, this.receiveGameYaoAStart);
        //要牌结果
        this.addModelListener(GJEvent.NET_RECEIVE_JIAODIZHU_YAO_CARD_RESULT, this.receiveGameYaoAResult);
        //要牌结果
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_USER_RANK_INFO, this.receiveGameUserRankInfo);
        //广播结算
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_SETTLE, this.receiveGameSettle);
		//广播结算
        this.addModelListener(GJEvent.NET_RECEIVE_LIANG_RESULT, this.receiveGameLiangResult);
		//广播:玩家进入
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_PLAYER_INTO, this.receivePlayerInto2)
		//广播结算
		// this.addModelListener(GJEvent.NET_RECEIVE_FIRST_PLAY, this.receiveFirstPlay);

        //请求:Client请求
        //请求出牌
        this.addModelListener(GJEvent.NET_REQ_PLAY_CARD, this.reqGamePlayCard);

        /////
		//请求:聊天
		this.addModelListener(AppEvent.NET_REQ_GAME_USER_CHAT, this.reqGameUserChat)
		//请求:下一局
		this.addModelListener(GJEvent.NET_REQ_GAME_NEXT, this.reqGameNext)
		//请求:叫地主流程 干 ，不干选择
		this.addModelListener(GJEvent.NET_REQ_GAN_CHOICE, this.reqGameGanChoice)
		//请求:要牌选择
		this.addModelListener(GJEvent.NET_REQ_JIAODIZHU_YAO_CARD_CHOICE, this.reqGameYaoA)
        //所有玩家天梯分数据变化
		this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this.updatePlayerLadderInfo);


		/*******************济南够级新增 **********/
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
	protected receiveLoginRoomSuccess(event, respData: Common.LoginInfo) {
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
        RoomMgr.getInstance().clear();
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
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false);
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
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false);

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

		}
	}

	/** override:广播:玩家进入 */
	protected receivePlayerInto2(event, respData: Common.UserInfo) {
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

    /** 广播游戏阶段信息 */
    receiveGameStartStageInfo(event, respData: Common.StartStageInfo) {
        this.print("广播游戏阶段信息", respData);
    }

    /** 广播游戏数据 */
    receiveGameSyncData(event, respData: Common.SyncData) {
        this.print("广播游戏数据", respData);
        if (respData) {
            if (respData.field == "c_liangPaiInfo") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播亮牌数据", data);
                RoomMgr.getInstance().updateGameData("c_liangPaiInfo", data);
                // EventManager.dispatch(GJEvent.GAME_LIANG_PAI_RESULT);
            } else if (respData.field == "c_yaoCardInfo") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播要牌数据", data);
                RoomMgr.getInstance().updateGameData("c_yaoCardInfo", data);
                EventManager.dispatch(GJEvent.GAME_SORT_HAND_CARD);
            } else if (respData.field == "c_laiziList") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播癞子数据", data);
                RoomMgr.getInstance().updateGameData(respData.field, data);

				AiManager.getInstance().setLaiZiList(data);
                // EventManager.dispatch(GJEvent.GAME_UPDATE_DATA_LIANG_PAI);
            }else if (respData.field == "u_anCardInfo") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播暗干牌信息", data);

				let gameData = RoomMgr.getInstance().getGameData(respData.field);
				if(!gameData) {
					gameData = {};
				}

				if(this._isReconnecting) {
					if(gameData[respData.uid.toString()]) {
						let data = gameData[respData.uid.toString()];
						if(data.length == 2) {
							this._reconnectIsAnGan = true;
						}
					}
				}

				gameData[respData.uid.toString()] = data;
                RoomMgr.getInstance().updateGameData(respData.field, gameData);
                // EventManager.dispatch(GJEvent.GAME_UPDATE_DATA_LIANG_PAI);
            }else if (respData.field == "c_laiziReplacement") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播癞子替换数据", data);
                RoomMgr.getInstance().updateGameData(respData.field, data);

				AiManager.getInstance().setLaiZiReplaceList(data);
                // EventManager.dispatch(GJEvent.GAME_UPDATE_DATA_LIANG_PAI);
            }else if (respData.field == "c_commonMultipleChangeList") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播倍数变化", data);
				let times = 1;
				data.forEach(info => {
					times *= Number(info.num);
				})
				
                RoomMgr.getInstance().addMultipleTimes(times);
                RoomMgr.getInstance().updateGameData("c_commonMultiple", data);
                // EventManager.dispatch(GJEvent.GAME_UPDATE_MULTIPLE_TIMES);
            }
			 else if (respData.field == "c_lastPlayCardRecord") {
                let data = Encrypt.JsonDecode(respData.data);
                this.print("广播玩牌记录", data);
                RoomMgr.getInstance().updateGameData("c_lastPlayCardRecord", data);
            }
			else if (respData.field == "c_specialCardInfo") {
				// 首出牌
			   let data = Encrypt.JsonDecode(respData.data);
			   this.print("广播首出牌", data);
			   RoomMgr.getInstance().updateGameData("c_specialCardInfo", data);
			   
			//    EventManager.dispatch(GJEvent.GAME_SHOW_FIRST_OUT_CARD);
		   } else if (respData.field == "u_rank") {
                let isReconnecting = this._isReconnecting;
                let rank = Utils.number_valueOf(respData.data);
                let isFast = (rank != 1);
                if (isReconnecting) {
                    isFast = true;
                }
                let rankInfo = {
                    [1]: "animation",
                    [2]: "animation2",
                    [3]: "animation3",
                    [4]: "animation4",
                }

				// 没有排名的才显示
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);
				if(rank != playerInfo.rank) {
					playerInfo.rank = rank;
					
					let aniName = rankInfo[rank] || "animation";
					let data = {fromUid: respData.uid, toUid: respData.uid, resConf: GJRes.Spine_MING_CI, aniName: aniName, pauseComplete: true, isFast: isFast};
					EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGameRank, data);
				}
                
            }
        }
    }

    /** 广播手牌数据 */
    receiveGameSyncCards(event, respData: Common.UserCardInfo) {
        this.print("广播手牌数据", respData);
        if (respData) {
            let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);
            if (playerObj) {
                playerObj.cards = respData.cards;
                // playerObj.cardCount = respData.cards.length;
            }
            EventManager.dispatch(GJEvent.GAME_USER_PLAY_CARD_INFO)
        }

    }

    /** 广播游戏开始 */
    receiveGameStart(event, respData: Common.GameStart) {
        this.print("广播游戏开始", respData);
        
        // RoomMgr.getInstance().clear();
        AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
        
        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);

		GCache.PrivateData.onGameStart();

		this._shouldShowOutCardTip = true;
        
        //toui:隐藏玩家准备操作
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_REQ_READY);
		//隐藏扣王状态不扣了标识
		EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false)
		//toui:游戏真正开始了 将牌桌整理下(刷新主牌 底牌 分数 隐藏准备状态)
		//toui:清理手牌
		EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD);
		EventManager.dispatch(GJEvent.GAME_REAL_START);
		//toui:刷新抓分
		EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
    }

    /** 广播游戏结束 */
    receiveGameOver(event, respData: any) {
        this.print("广播游戏结束", respData);
		GCache.Desk.gameOverResult(); // 重置用户状态
        // RoomMgr.getInstance().clear();
        RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);
        // EventManager.dispatch(GJEvent.GAME_OVER);
    }

    /** 广播发牌游戏结束 */
    receiveDealCardEndGameOver(event, respData: any) {
        this.print("广播发牌游戏结束", respData);
    }

    /** 广播发牌信息 */
    receiveGameDealCardInfo(event, respData: Common.DealCardInfo) {
        this.print("广播发牌信息", respData);

		GCache.PrivateData.onGameStart();
        if (respData) {
            RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);
            // GCache.Desk.dumpPlayers()
            AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
            GCache.Desk.resetGameData();

            GCache.PrivateData.updateCurRounds();
            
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

    /** 叫地主流程闷抓开始 */
    receiveGameFixLandLordOpStart(event, respData: Common.FixLandLordOpInfo) {
        this.print("叫地主流程闷抓开始", respData);
        if (Utils.isNull(respData)) {
            return;
        }
        
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		
        if (respData.curUid == GCache.User.getUserMid()) {
            // let isGan = false;
			// respData.choice.forEach((value) => {
			// 	if(value.opCode == GJConstant.PlayCardOPCode.PLAY_OP_GAN) {
			// 		isGan = true;
			// 	}
			// })

			// if(isGan) {
			respData.uid = respData.curUid;
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_GAN, respData);
			// }
        } else {
			let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.curUid)
			let clockData = {
				seatId: seatId,
				countdown: respData.time
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)
        }
    }

    /** 叫地主流程闷抓结果 */
    receiveGameFixLandLordOpResult(event, respData: Common.FixLandLordOpInfo) {
        this.print("叫地主流程闷抓结果", respData);
        if (Utils.isNull(respData)) {
            return;
        }
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);

		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.curUid);

		let audioRes = GJRes.Audio_Gan;
        if(respData.opCode == GJConstant.PlayCardOPCode.PLAY_OP_GAN) {
			let data = {
				seatId: seatId,
				liangType: GJConstant.LiangPaiType.Liang_Gan,
			}
            EventManager.dispatch(GJEvent.GAME_LIANG_PAI_STATUS_CHANGE, data);

			// 动画
			let data2 = {fromUid: respData.curUid, toUid: respData.curUid, resConf: GJRes.Picture_PaiXing_Gan, 
				scale: new Vec3(1, 1, 1), offset: new Vec3(0, -18, 0)};
			EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGamePaixing, data2);
		}
        else {
			EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, respData.curUid, respData.opCode);
			audioRes = GJRes.Audio_BuGan;
		}

		let sexStr = "M";
		let player = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);
		if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
			sexStr = "W";
		}
		let path = Utils.string_format(audioRes.path, sexStr);
		EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: audioRes.bundle, path: path });

		// 重连时，等于发送下个玩家开始消息
		if(this._isReconnecting) {
			let nextSeatId = seatId + 1;
			if(nextSeatId >= GJConstant.GjPlayerMaxNum) {
				nextSeatId = 0;
			}

			let serverSeatId = PlayerMgr.getInstance().getServerSeatId(nextSeatId);
			let player = PlayerMgr.getInstance().findPlayerWithSeatId(serverSeatId);

			let sendData: Common.FixLandLordOpInfo = {
				curUid: player.userId,
				uid: player.userId,
				lastUid: player.userId,
				time: 15,
				choice: [],
				opCode: GJConstant.PlayCardOPCode.PLAY_OP_GAN,
				daoCount: 0,
			}
			this.receiveGameFixLandLordOpStart(event, sendData);
		}
    }

    /** 要牌开始 */
    receiveGameYaoAStart(event, respData: Common.YaoCardInfo) {
        this.print("要牌开始", respData);
        if (Utils.isNull(respData)) {
            return;
        }
		EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, 0, 0);
        
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
        if (respData.uid == GCache.User.getUserMid()) {
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_YAO_A, respData);
        } else {
			let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.uid)
			let clockData = {
				seatId: seatId,
				countdown: respData.time
			}
			
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)
			EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_SHOW, GJConstant.PlayTipTextConfig.WAIT_YAO_A);
        }
    }

    /** 要牌结果 */
    receiveGameYaoAResult(event, respData: Common.YaoCardInfo) {
        this.print("要牌结果", respData);
        if (Utils.isNull(respData)) {
            return;
        }

		AppControler.getInstance().hideToast();

		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);

		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.uid);
        // if(respData.opCode == GJConstant.PlayCardOPCode.PLAY_OP_GAN) {
		
		let card = GJPokerhHelper.key2Local(respData.opData[0]);
		let data = {
			seatId: seatId,
			liangType: GJConstant.LiangPaiType.Liang_Yao_A,
			cardColor: card[0]
		}
		EventManager.dispatch(GJEvent.GAME_LIANG_PAI_STATUS_CHANGE, data);
		
		let audioRes = GJRes.Audio_YaoA;
		let sexStr = "M";
		let player = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);
		if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
			sexStr = "W";
		}
		let path = Utils.string_format(audioRes.path, (3 - card[0]), sexStr);
		EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: audioRes.bundle, path: path });
    }

    /** 广播亮牌结果 */
    receiveGameLiangResult(event, respData: Common.LiangPaiUnit) {
        this.print("广播亮牌结果", respData);

        //清理玩家操作
        EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
        EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.uid);
		let data = {
			seatId: seatId,
			liangType: GJConstant.LiangPaiType.Liang_RedHeart_Four,
		}
		EventManager.dispatch(GJEvent.GAME_LIANG_PAI_STATUS_CHANGE, data);

		// 重连时显示干不干选择界面
		if(this._isReconnecting) {
			let data: Common.FixLandLordOpInfo = {
				curUid: respData.uid,
				time: 15,
				uid: 0,
				choice: [],
				opCode: 0,
				lastUid: 0,
				daoCount: 0
			}

			this.receiveGameFixLandLordOpStart(null, data);
		}
    }

    /** 广播玩牌开始 */
    receiveGamePlayCardStart(event, respData: Common.PlayCardStart) {
        this.print("广播玩牌开始", respData);
        if (respData) {
            if (respData.isNew) {
                GCache.Desk.resetOpData();
				this.addSchedulerOnce(1, () => {
					EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CLEAR);
				});
            }

			GCache.Desk.setCurOptUid(respData.uid);

            //toui:通知UI有人出牌了
            EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, respData)

			if(this._shouldShowOutCardTip) {
				this._shouldShowOutCardTip = false;
				if(respData.uid == GCache.User.getUserMid()) {
					let yaoAData = RoomMgr.getInstance().getGameData("c_yaoCardInfo");
					if(yaoAData && yaoAData.length > 0) {
						EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJConstant.PlayTipTextConfig.FIRST_OUT_CARD_RED_HEARD4, timeOut: respData.time});
					}
				}
			}
        }
    }

    /** 广播玩牌结果 */
    receiveGamePlayCardResult(event, respData: Common.PlayCardResult) {
        this.print("广播玩牌结果", respData);

		AppControler.getInstance().hideToast();
        if (respData) {
			if(respData.errCode) {
				console.error(`出牌错误 errorCode =${respData.errCode}`);

				// 首出牌必须出红桃三提示
				if(respData.errCode == 2) {
					EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJConstant.PlayTipTextConfig.FIRST_OUT_CARD_RED_HEARD4 });
				}
				else {
					// 是自己，重新显示出牌按钮
					if(respData.uid == GCache.User.getUserMid()) {					
						EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI_ERROR);
					}
				}
				return;
			}

			let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);

			if (!playerObj) {
				console.error(`数据有误,找不到玩家 mid =${respData.uid}`)
				this.dump(playerObj)
				// EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJTxt.room_playe_err })
				return
			}
            
			// 将玩家手牌去掉
			// Utils.arrayDeleteItemInArray(playerObj.cards, respData.opData);
            // let count = playerObj.cardCount - respData.opData.length;
			
			if(!this._isReconnecting) {
				let originCardList = AiManager.getInstance().getOriginalCardList(respData.opData);
           	 	PlayerMgr.getInstance().removeHandCard(respData.uid, originCardList);
			}

			// 检查是否有要A和暗干
			let YaoACard = RoomMgr.getInstance().getYaoACard();
			if(respData.opData.indexOf(YaoACard) != -1) {
				let liangType = GJConstant.LiangPaiType.Liang_Yao_A;
				let card = GJPokerhHelper.key2Local(YaoACard);
				
				// 检查是否是暗干
				let anGanList = RoomMgr.getInstance().getAnGanCard();
				for(let index in anGanList) {
					let info = anGanList[index];
					if(info && info.length == 2) {
						liangType = GJConstant.LiangPaiType.Liang_AnGan;
					}
				}
				let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.uid);
				let data = {
					seatId: seatId,
					liangType: liangType,
					cardColor: card[0]
				}
				EventManager.dispatch(GJEvent.GAME_LIANG_PAI_STATUS_CHANGE, data);
				
			}
            EventManager.dispatch(GJEvent.GAME_USER_PLAY_CARD_INFO)

			// GCache.Desk.LastOutCardInfo = respData;
            
            GCache.Desk.addOpData(respData);

			//toui:通知UI有人出牌了
			EventManager.dispatch(GJEvent.GAME_PLAYER_OUT_CARDS, respData)
        }
    }

    /** 广播清牌 */
    receiveGameCleanCards(event, respData: Common.PlayerChoiceInfo) {
        this.print("广播清牌", respData);
    }

    /** 广播用户排名 */
    receiveGameUserRankInfo(event, respData: Common.rankInfo) {
        this.print("广播用户排名", respData);
        if (respData) {
            let rankInfo = {
                [1]: "animation",
                [2]: "animation2",
                [3]: "animation3",
                [4]: "animation4",
            }
			let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(respData.userId);
			if(respData.rank != playerInfo.rank) {
				playerInfo.rank = respData.rank;

				let aniName = rankInfo[respData.rank] || "animation";
				let data = {fromUid: respData.userId, toUid: respData.userId, resConf: GJRes.Spine_MING_CI, aniName: aniName, pauseComplete: true, isReconnect: false};
				EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGameRank, data);
			}
        }
    }

    /** 广播结算 */
    receiveGameSettle(event, respData: Common.SettleData) {
        this.print("广播结算", respData);
        if (respData) {
            GCache.Desk.gameOverResult();
            RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);
			//设置自动退出房间的状态 必须弹出结算界面
			GCache.Desk.canExitGame = false;
			//关闭所有倒计时
			this.StopCountTime();

            let settleData = Encrypt.JsonDecode(respData.settleData);
            this.print("广播结算解析 settleData=", settleData);

            if(Utils.table_isEmpty(settleData)) {
                return;
            }

			let moneys = [];
            
			// 显示结算界面时，玩家退出，这里先暂存数据
			settleData.forEach(result => {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result?.uid);
                playerInfo.money = result.money;
				result.seatId = playerInfo.seatId
				result["gameUserInfo"] = playerInfo.gameUserInfo;
				// 先重置天梯数据，解决结算显示时还未收到天梯推送消息，导致显示了上一局的天梯信息
				result["gameUserInfo"]["ladderScoreChange"] = null;
				let localSeatId = PlayerMgr.getInstance().getLocalSeatId(playerInfo.seatId);
				result["localSeatId"] = localSeatId;

                if (GCache.SelectGame.isInMatchRoom()) {
	
                } else if (GCache.SelectGame.isInPrivateRoom()) {
    
                } else {
                    //同步更新玩家身上的钱币、输赢记录
                    if (result.uid == GCache.User.getUserMid()) {
                        GCache.User.updateUserMoneyByID(GCache.Desk.MoneyTypeID, result.money);
						PlayerMgr.getInstance().addSelfWinLoseCount(result.winType == 1);
                    }
                }
				moneys[result.seatId - 1] = result.money
			})
			PlayerMgr.getInstance().updatePlayerMoney(moneys)

            RoomMgr.getInstance().updateRoomSettleInfo(settleData);
			// EventManager.dispatch(AppEvent.LADDER_SCORE_CHANGE, []);
            
            //toui:通知UI更新玩家信息
			EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
			//toui:用户信息有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_INFO);

            this.addSchedulerOnce(0.5, () => {
                EventManager.dispatch(GJEvent.GAME_SHOW_HAND_CARDS, settleData);
            })

            let body = {
                baseData: settleData,
            };

            this.onShowSettleView(body);
			
            this.onGameOverCheckBankrupt();
            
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
        
			RoomMgr.getInstance().clear();
        })
    }
	
    /** 广播结算 */
    receiveFirstPlay(event, respData: Common.RengpaiData) {

		EventManager.dispatch(GJEvent.GAME_SHOW_FIRST_OUT_CARD, respData);
	}

    /**请求叫地主流程 干 ，不干选择 */
	reqGameGanChoice(event, opCode: number, opData: number[]) {
		let sendMsg = {
			cmd: GJCMDHead.CLIENT_COMMAND_GAN_CHOICE,
			body: { 
				uid: GCache.User.getUserMid(),
				opCode: opCode,
			 },
		}
		EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

    /**请求要牌选择 */
	reqGameYaoAChoice(event, opCode: number, opData: number[]) {
		let sendMsg = {
			cmd: GJCMDHead.CLIENT_COMMAND_JIAODIZHU_YAO_CARD_CHOICE,
			body: { 
				uid: GCache.User.getUserMid(),
				opCode: opCode,
                opData: opData,
			 },
		}
		EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

    /**请求出牌 */
	reqGamePlayCard(event, opCode: number, localCards: any[], cardType: number = null, cardByte: number = null) {
        let serverCards = GJPokerhHelper.keyLocalMap2ServerMap(localCards);
        let sendMsg = {
            cmd: GJCMDHead.CLIENT_COMMAND_PLAY_REQUEST,
            body: { 
                uid: GCache.User.getUserMid(),
                opCode: opCode,
                opData: localCards,
                cardType: cardType,
                cardByte: cardByte,
            },
        }
        EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

    /**请求要牌 */
	reqGameYaoA(event, opCode, opData) {
        let sendMsg = {
            cmd: GJCMDHead.CLIENT_COMMAND_JIAODIZHU_YAO_CARD_CHOICE,
            body: { 
                uid: GCache.User.getUserMid(),
                opCode: opCode,
                opData: opData,
            },
        }
        EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	}

	// /** 广播: 游戏 开始发牌 */
	// receiveStartFaPai(event, respData: Game.DealCards) {
	// 	this.dump(respData, "广播: 游戏 开始发牌==>");
	// 	if (respData) {
	// 		RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.START);

	// 		EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);

	// 		// 连打信息场次增加
	// 		if(RoomMgr.getInstance().roomInfo) {
	// 			let conInfo = RoomMgr.getInstance().roomInfo.contInfo;
	// 			if(conInfo.flag) {
	// 				conInfo.num += 1;
	
	// 				EventManager.dispatch(GJEvent.GAME_REFRESH_CON_INFO);
	// 			}
	// 		}

	// 		// GCache.Desk.dumpPlayers()
	// 		GCache.Desk.resetGameData();
	// 		//更新房间状态
	// 		EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
	// 		//toui:隐藏玩家准备操作
	// 		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_REQ_READY);

			
	// 		// 显示发牌
	// 		PlayerMgr.getInstance().updateLeftCards(respData.dealCards);
			
	// 		// let timeOut = this.addScheduler(0.5, () => {
	// 			// this.stopScheduler(timeOut);
	// 			//清除准备手势
	// 			EventManager.dispatch(GJEvent.GAME_CLEAR_PREPARE);
	// 			//toui:通知UI开始发牌
	// 			EventManager.dispatch(GJEvent.GAME_START_FAPAI, true);
	// 			//toui:通知UI刷新底部状态
	// 			EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_UPDATE);
	// 			//更新房间状态
	// 			// EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
	// 		// })
	// 	}
	// }

	// /** 广播:阶段信息(客户端根据阶段信息执行不同的操作 只发开始) */
	// receiveGameStateInfo(event, respData) {
	// }
	// /** 游戏真正开始了 */
	// receiveGameRealStart(event, respData) {
	// 	this.dump(respData, "游戏真正开始了 先将牌桌整理下==>")
	// 	//更新房间状态
	// 	EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
	// 	//toui:隐藏玩家准备操作
	// 	EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_REQ_READY);
	// 	//隐藏扣王状态不扣了标识
	// 	EventManager.dispatch(GJEvent.GAME_PALYER_NOPLACEKING, null, false)
	// 	//toui:游戏真正开始了 将牌桌整理下(刷新主牌 底牌 分数 隐藏准备状态)
	// 	//toui:清理手牌
	// 	EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD);
	// 	EventManager.dispatch(GJEvent.GAME_REAL_START);
	// 	//toui:刷新抓分
	// 	EventManager.dispatch(GJEvent.GAME_CLEAR_SCORE);
	// 	GCache.User.updateGamePlayRecordByKey(GCache.SelectGame.getCurGameId(), GConstants.UserGameRecodeKey.LadderScoreChange, 0)
	// }
	// /**
	//  * 请求:玩家出牌
	//  * @param event 
	//  * @param opcode 操作代码
	//  * @param cards 打出牌
	//  * @returns 
	//  */
	// reqPlayerDoOutCards(event, opcode: number, cards:[]) {
		
	// 	// if (GJPokerhHelper.CheckOutCard(localCards, handCardMap, firstCards, mainColor, cardLevel, isStrong) == false) {
	// 	// 	txt = GJTxt.option_outcard_not_true_cards
	// 	// 	//选牌不规范
	// 	// 	EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: txt })
	// 	// 	//toui:刷新手牌为未选中
	// 	// 	EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
	// 	// 	return
	// 	// }
	// 	let serverCards = GJPokerhHelper.keyLocalMap2ServerMap(cards);
	// 	let sendMsg = {
	// 		cmd: GJCMDHead.CLIETN_COMMAND_PLAY_REQUEST,
	// 		body: { 
	// 			cards: serverCards, 
	// 			uid: GCache.User.getUserMid(), 
	// 			opcode},
	// 	}
	// 	EventManager.dispatch(GJEvent.NET_SEND_MSG, sendMsg)
	// 	//toui:通知UI请求出牌完成
	// 	EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_CHUPAI)

	// }
	// /** 广播现在该哪个用户出牌 */
	// receiveUserPlayStart(event, respData: Game.OpUser) {
	// 	this.dump(respData, "现在该哪个用户出牌==>")
	// 	if (respData) {

	// 		if(respData.isNew) {
	// 			GCache.Desk.LastOutCardInfo = null;
	// 		}
			
	// 		GCache.Desk.dianUid = respData.dianUid;
	// 		GCache.Desk.curOptUid = respData.uid;
	// 		//toui:通知UI有人出牌了
	// 		EventManager.dispatch(GJEvent.GAME_USER_PLAY_START, respData);

	// 		// EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_HIDE);

	// 		// // test
	// 		// if(respData.uid == GCache.User.getUserMid()) {
	// 		// 	this.receiveShaoChoice(null, {
	// 		// 		uid: respData.uid,
	// 		// 		shaoId: respData.uid,
	// 		// 		opcode: GConstants.SHAOSTAT.SUCC,
	// 		// 		errCode: 0
	// 		// 	})
	// 		// }
	// 	}
	// }
	// /** 广播:有玩家出牌 */
	// receivePlayerOutCards(event, respData: Common.PlayInfo) {
	// 	this.dump(respData, "有玩家出牌了==>")
	// 	if (respData) {
	// 		if(respData.errCode) {
	// 			console.warn(`出牌错误 errorCode =${respData.errCode}`)

	// 			let errTxt = GJConstant.PLAY_CARD_ERROR_TEXT[respData.errCode]
	// 			if(errTxt) {
	// 				EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: errTxt })
	// 			}

	// 			// 是自己，重新显示出牌按钮
	// 			if(respData.uid == GCache.User.getUserMid()) {					
	// 				EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI_ERROR);
	// 			}

	// 			return;
	// 		}

	// 		let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(respData.uid);

	// 		if (!playerObj) {
	// 			console.error(`数据有误,找不到玩家 mid =${respData.uid}`)
	// 			this.dump(playerObj)
	// 			EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: GJTxt.room_playe_err })
	// 			return
	// 		}

	// 		// 将玩家手牌去掉
	// 		Utils.arrayDeleteItemInArray(playerObj.leftCards, respData.cards);

	// 		playerObj.cardCount -= respData.cards.length;

	// 		if(respData.cards.length > 0) {
	// 			GCache.Desk.LastOutCardInfo = respData;
	// 		}

	// 		//toui:通知UI有人出牌了
	// 		EventManager.dispatch(GJEvent.GAME_PLAYER_OUT_CARDS, respData)
	// 	}
	// }
	// /** 广播: 一局游戏结束 */
	// receiveGameOver(event, respData: Game.GameResult) {
	// 	this.dump(respData, "一局游戏结束==>")
	// 	if (respData) {
	// 		//设置自动退出房间的状态 必须弹出结算界面
	// 		GCache.Desk.canExitGame = false;

	// 		RoomMgr.getInstance().setRoomStat(GConstants.GamePlayState.STOP);

	// 		//关闭所有倒计时
	// 		this.StopCountTime();
	// 		let playerDataInfo = {};
	// 		for (let i = 0; i < respData.results.length; i++) {
	// 			let v = respData.results[i]
	// 		// 	let user = {
	// 		// 		"mid": v["mid"],                      //玩家id
	// 		// 		"totalMoney": v["totalMoney"],        //玩家最终钱数
	// 		// 		"turnMoney": v["turnMoney"],          //玩家当局输赢的钱数
	// 		// 		"turnExp": v["turnExp"],              //玩家当局增加的经验值
	// 		// 		"winMoneyTotalInTable": v["winMoneyTotalInTable"],      //玩家在本桌总的赢钱数目
	// 		// 		"lastOutCard": v["lastOutCard"],      //最后一手出的牌
	// 		// 	}
	// 		// 	let seatid = GCache.Desk.getPlayerLocalSeatIDByMid(user.mid)
	// 		// 	let playerObj = GCache.Desk.getPlayerByMID(user.mid)

	// 		// 	if (GCache.Desk.isInMatchRoom() == false) {
	// 		// 		let updateData = {
	// 		// 			"money": user.totalMoney,
	// 		// 			"exp": user.turnExp,
	// 		// 			"result": -1,            //输赢结果
	// 		// 		}
	// 		// 		let isWin = false
	// 		// 		if ((seatid + 1) % 2 == 1) {//自己方
	// 		// 			isWin = (data.isAllFinished == true && v.turnMoney > 0) || data.isOurPartZhuang == true;
	// 		// 		} else {
	// 		// 			isWin = (data.isAllFinished == true && v.turnMoney > 0) || data.isOurPartZhuang == false;
	// 		// 		}
	// 		// 		updateData.result = isWin == true ? 1 : -1


	// 		// 		if (playerObj) {
	// 		// 			updateData.exp = updateData.exp + playerObj["Player"].exp
	// 		// 			playerObj["Player"].updateInfo(updateData)
	// 		// 		}
	// 				//同步更新玩家身上的钱币、输赢记录
	// 				if (v.uid == GCache.User.getUserMid()) {
	// 					GCache.User.updateUserMoneyByID(GCache.Desk.MoneyTypeID, v.money);
	// 				}
	// 		// 		//toui:通知UI更新用户信息
	// 		// 		EventManager.dispatch(GJEvent.USER_UPDATE_INFO, updateData);

	// 			}


	// 		GCache.Desk.setRoomStates(GConstants.GameRoomState.STATUS_GAMEOVER)

	// 		// 	//改变玩家托管状态
	// 		// 	if (playerObj) {
	// 		// 		let oldState = playerObj.isAi;
	// 		// 		playerObj.isAi = false;

	// 		// 		let body = {
	// 		// 			"seatid": playerObj["Player"].seatID,
	// 		// 			"mid": playerObj["Player"].mid,
	// 		// 			"isAi": playerObj.isAi
	// 		// 		}
	// 		// 		//toui:玩家托管状态更新
	// 		// 		EventManager.dispatch(GJEvent.GAME_USER_AI_CHANGE, body)
	// 		// 	}
	// 		// 	if (GCache.Desk.mySelfPlayer.mid == user.mid) {
	// 		// 		data.ownScore = user.turnMoney;
	// 		// 	}
	// 		// 	let outCardsMap = []
	// 		// 	for (let m = 0; m < user.lastOutCard.length; m++) {
	// 		// 		let serverKey = user.lastOutCard[m];
	// 		// 		let cardMap = GJPokerhHelper.key2Local(serverKey);
	// 		// 		if (cardMap) {
	// 		// 			outCardsMap.push(cardMap)
	// 		// 		}
	// 		// 	}
	// 		// 	user.lastOutCard = outCardsMap

	// 		// 	playerDataInfo[seatid] = user
	// 		// }

	// 		//重置玩家自身的准备状态(改为未准备)
	// 		// GCache.Desk.updatePlayerOnReady(GCache.Desk.mySelfPlayer.mid, 0);

	// 		// 显示结算界面时，玩家退出，这里先暂存数据
	// 		respData.results.forEach(result => {
	// 			let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(result.uid);
	// 			result["gameUserInfo"] = playerInfo.gameUserInfo;
	// 		})
	// 		this.stopScheduler(this._handlerGameOver);
	// 		this._handlerGameOver = null;
	// 		this._handlerGameOver = this.addScheduler(GJConstant.GjTimeConfig.ChupaiToJieSuan, () => {
	// 			this.stopScheduler(this._handlerGameOver);
	// 			console.log("真正结算")
	// 			// toui: 通知UI结算了
	// 			EventManager.dispatch(GJEvent.GAME_DO_OVER, respData);
	// 			this._handlerGameOver = null;
	// 		})

	// 	}
	// 	//更新房间状态:结算中
	// 	EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_GAMEOVER);
	// }
	/**请求: 发送表情 */
	reqGameUserFace(event, page, faceIndex, vipType = 1) {
        let time = Utils.timeEx();

        if (this._clickTime > 0 && time - this._clickTime < 3000) {
            EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: "发送太频繁" });
            return;
        }

        this._clickTime = time;
        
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
        let time = Utils.timeEx();

        if (this._clickTime > 0 && time - this._clickTime < 3000) {
            EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: "发送太频繁" });
            return;
        }

        this._clickTime = time;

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

        if (PlayerMgr.getInstance().getIsAllReady()) {
            //更新房间状态
            EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_PLAYING);
        } else {
            let myPlayer = PlayerMgr.getInstance().getMyPlayerInfo();
            if (myPlayer.isReady == 1) {
                EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READED);
            } else {
                EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
            }
        }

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

		this.addSchedulerOnce(1, () => {
			// 发送游戏重连消息
			EventManager.dispatch(GJEvent.GAME_RECONNECT_SUCCESS, respData);
			
			// 有干的玩家
			let liangPaiInfo = RoomMgr.getInstance().getGameData("c_liangPaiInfo");
			if(liangPaiInfo) {
				let userId = 0;
				for(let i in liangPaiInfo) {
					userId = Number(i);
				}
				let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(userId);
				let data = {
					seatId: seatId,
					liangType: GJConstant.LiangPaiType.Liang_Gan,
				}
				EventManager.dispatch(GJEvent.GAME_LIANG_PAI_STATUS_CHANGE, data);
			}
			else {
				let YaoACard = RoomMgr.getInstance().getYaoACard();
				let anCardList = RoomMgr.getInstance().getAnGanCard();
				if(anCardList) {
					for(let index in anCardList) {
						let uid = Number(index);
						
						let liangType = GJConstant.LiangPaiType.Liang_Yao_A;
						let card = GJPokerhHelper.key2Local(YaoACard);
						
						// 检查是否是暗干
						let info = anCardList[index];
						if(info && info.length == 2 && this._reconnectIsAnGan) {
							this._reconnectIsAnGan = false;

							liangType = GJConstant.LiangPaiType.Liang_AnGan;
						}
						let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);
						let data = {
							seatId: seatId,
							liangType: liangType,
							cardColor: card[0]
						}
						EventManager.dispatch(GJEvent.GAME_LIANG_PAI_STATUS_CHANGE, data);
					}
				}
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
        }

		PlayerMgr.getInstance().removeOtherPlayers();
		EventManager.dispatch(GJEvent.GAME_PLAYER_INTO);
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

			// if (packetInfo.flag == -1) {//降场数据
			// 	// this._showRoomLevelGift(1, packetInfo.level);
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
				uid : element.mid, // 玩家id 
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
	
	/** 隐藏操作提示 */
	hidePlayerTips(event = null, seatID = null) {
		AppControler.getInstance().hideToast();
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
	
	/** 重连加载界面 */
	__reConnection(isHaveView: boolean = false) {
		RoomMgr.getInstance().clear();
		this._reconnectIsAnGan = false;
		super.__reConnection(isHaveView);
	}
}

