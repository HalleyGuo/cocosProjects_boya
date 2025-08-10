
import { Label, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, UITransform, Vec3, Widget, _decorator, isValid, v3, view } from 'cc';
import { GameSwitchConf, SystemConf } from '../../../config/GameConfig';
import { Logger } from '../../../utils/Logger';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { UIConfigData, UIID, inf_LayerType } from '../../base/config/UIConfig';
import { LayerManager } from '../../base/framework/layer/LayerManager';
import { LayerPopUp } from '../../base/framework/layer/LayerPopup';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';
import { inf_OutCardInfo } from './cache/GameInterfaceDefines';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJController } from './common/GJController';
import { GJEvent } from './common/GJEvent';
import { GJRes, GJUIConfig, GJUIID } from './common/GJRes';
import { GameEvent } from './common/GameEvent';
import { AiManager } from './common/ai/AiManager';
import { operationPrefabCtr } from './operationPrefabCtr';
import { userPrefabCtr } from './userPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = gameScenePrefabCtr
 * URL = db://assets/resources/prefab/game/gameScenePrefabCtr.ts
 * Time = Thu Apr 21 2022 10:31:11 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameScenePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/gameScenePrefabCtr')


export class gameScenePrefabCtr extends BaseComponent {

	//背景图片精灵
	@property(Sprite)
	bkgSprite: Sprite = null!;
	
	//用户头像根节点
	@property(Node)
	userNode: Node = null!;

	//扑克牌根节点
	@property(Node)
	cardsNode: Node = null!;

	//弹窗界面根节点
	@property(Node)
	popupNode: Node = null!;

	//用户牌局信息面板根节点
	@property(Node)
	infoPanelNode: Node = null!;

	//操作按钮面板根节点
	@property(Node)
	operationNode: Node = null!;

    //用户牌局信息面板根节点
	@property(Node)
	infoPanelNodeFG: Node = null!;
    
	//Logo
	@property(Node)
	nodeLogo: Node = null!;

	//菜单按钮节点
	@property(Node)
	menuNode: Node = null!;


	//闹钟节点
	@property(Node)
	clockNode: Node = null!;

	//时间节点
	@property(Node)
	timeInfoNode: Node = null!;

	//牌桌提示节点
	@property(Node)
	deskTipsNode: Node = null!;

	//上轮出牌节点
	@property(Node)
	lastOutCardViewNode: Node = null!;

	//托管遮罩
	@property(Node)
	tuoguanMask: Node = null!;
	@property({ tooltip: "私人房当前局数", type: Label })
	private_truns: Label = null!;
	
    @property(Label)
	roomLevel: Label = null!;

	@property(SpriteFrame)
	moreBtnSprite: SpriteFrame = null!;
	@property(SpriteFrame)
	piggyBankSprite: SpriteFrame = null!;

	//真实弹窗节点
	_nodePopUp = null;
	//真实操作节点
	_nodeOptView = null;
	//真实闹钟
	_nodeClockView = null;
	//真实玩家节点列表
	_nodePlayerList = {};

	//界面UI加载状态
	isUILoding: boolean = true;

	constructor() {
		super()
	}
	//加载初始化
	initModules() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		this.preLoaderRes();
		GJController.init();
	}
	//预加载
	preLoaderRes() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}

        let list = [
            { ddzRes: GJRes.Prefab_GamePoker, resType: Prefab },
            { ddzRes: GJRes.Prefab_GameUserHead, resType: Prefab },//玩家头像
            { ddzRes: GJRes.Prefab_GameMenu, resType: Prefab },//菜单
            { ddzRes: GJRes.Prefab_GameOperation, resType: Prefab },//操作界面
            { ddzRes: GJRes.Prefab_GameInfoPanel, resType: Prefab },//牌局信息
            { ddzRes: GJRes.Prefab_GameOperationTips, resType: Prefab },//牌桌提示
            { ddzRes: GJRes.Prefab_GameTime, resType: Prefab },//时间电量显示
            { ddzRes: GJRes.Atlas_Game_Desk_Tips, resType: SpriteAtlas },//游戏提示
            { ddzRes: GJRes.Prefab_GameClock, resType: Prefab },//游戏闹钟
            { ddzRes: GJRes.Prefab_GameOverRound, resType: Prefab }, //结算界面
        ];

        if (GCache.SelectGame.isInMatchRoom()) {
            // let listMatch = [
            //     { ddzRes: GJRes.Prefab_GameMatch, resType: Prefab },
            // ]

            // list = list.concat(listMatch);
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let listPrivate = [
                { ddzRes: GJRes.Prefab_GamePrivate, resType: Prefab },
                { ddzRes: GJRes.Prefab_NodeUserPrivate, resType: Prefab },
            ]

            list = list.concat(listPrivate);
        }

        this.getPreLoaderArrayRes(list, () => {
            // console.log("----->", Utils.timeParse(Utils.time()));
        });

	
	}
	//适配界面
	AdaptiveUI() {
		if (Platform.isWXPlatform()) {
			let oldPosition = this.menuNode.position
			this.menuNode.position = new Vec3(oldPosition.x - SystemConf.WX_RIGHT_SPANCE_X, oldPosition.y, oldPosition.z);
		}
	}
	//初始化节点
	initUINode() {
		//弹窗节点
		this._nodePopUp = new LayerPopUp(inf_LayerType.PopUp);
		this.popupNode.addChild(this._nodePopUp);

		this.onRoomInfoChange();
		// this.onRefreshConGame(null, null);
	}
	/**模块事件定义 */
	protected onInitModuleEvent() {
		//打开二级弹窗
		this.addModelListener(GJEvent.GAME_OPEN_POPUP, this.onOpenPopUp)
		//关闭二级弹窗
		this.addModelListener(GJEvent.GAME_CLOSE_POPUP, this.onClosePopUp)

		//玩家进入房间
		this.addModelListener(GJEvent.GAME_PLAYER_INTO, this.onPlayerList)
		//显示操作按钮
		this.addModelListener(GJEvent.GAME_OPTION_SHOW, this.onOptShowCallbck)
		//显示牌桌提示
		this.addModelListener(GJEvent.GAME_OPT_TIPS_SHOW, this.onOptTipsShow)
		//显示结算界面
		this.addModelListener(GJEvent.GAME_DO_OVER, this.showGameOverRound)
		//显示闹钟
		this.addModelListener(GJEvent.GAME_VIEW_CLOCK_SHOW, this.showClock)
        this.addModelListener(GJEvent.GAME_VIEW_CLOCK_HIDE, this.hideClock)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(GJEvent.GAME_USER_AI_CHANGE, this.updateRobot)
		//显示玩家操作提示
		this.addModelListener(GJEvent.GAME_PLAYER_OPT_TIPS_SHOW, this.showPlayerTips)
		//刷新连打信息
		this.addModelListener(AppEvent.GAME_ROOM_INFO_CHANGE, this.onRoomInfoChange)
        this.addModelListener(AppEvent.HALL_UPDATE_GAME_LEVEL_TAB, this.onRoomInfoChange)
        this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_TABLE_INFO, this.onRoomInfoChange)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_SETTLE_INFO, this.onRoomInfoChange)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_ROUNDS_INFO, this.onRoomInfoChange)
        this.addModelListener(GameEvent.PRIVATE_PLAY_AGAIN, this.onRoomInfoChange)
        //玩家退出
		this.addModelListener(GJEvent.GAME_PLAYER_EXIT, this.onPlayerExit)

		/**存钱罐配置更新 */
        this.addModelListener(AppEvent.UPDATE_PIGGY_BANK_CONFIG, this.updatePiggyBankConfig);

		/**对局宝箱弹窗确定退出房间 */
        this.addModelListener(AppEvent.EVENT_SURE_EXIT_GAME, this.onSureExitGame);

		
        //添加道具购买结果
        this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)

        this.addModelListener(GJEvent.GAME_UPDATE_VIEW_RANK, this.onUpdateViewRank);

		// 定庄
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_DING_ZHUANG, this.onDingZhuang);
		//广播游戏开始
        this.addModelListener(GJEvent.NET_RECEIVE_GAME_START, this.onReceiveGameStart);
		//广播游戏结束
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_OVER, this.hideClock)

		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onPlayerList)

		//有人出牌
		this.addModelListener(GJEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard, 99)
		// 通知玩家出牌
		this.addModelListener(GJEvent.GAME_USER_PLAY_START, this.onUserPlayStart, 99);
	}

	onLoad() {
		console.log("==============游戏场景初始化========")
		this.initModules();

		LayerManager.updateConfig(GJUIConfig);
		EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC, GJRes.Music_BG);
		GJController.getInstance().onViewLoad();
		this.AdaptiveUI()
		this.initUINode()
		this.updateDeskInfo(true);
		this.showInfoPanel();
		this.showClock();
		this.updateMenuVisible(false);

		this.getPiggyBankConfig();
		this.onUpdateDesignResolutionSize();
	};

	/**监听到设计分辨率发生变化 */
	onUpdateDesignResolutionSize(){
		Logger.logPlatform("屏幕适配--gamescene ---监听到设计分辨率发生变化")
		GJConstant.UpdateDesignResolutionSize();
		this.node.getComponent(UITransform).setContentSize(view.getVisibleSize())
		this.userNode.getComponent(Widget).updateAlignment();
		this.scheduleOnce(()=>{
			this._nodePlayerList = {};
			this.userNode.destroyAllChildren();
			this.onPlayerList(null,null)
		})
	}
	
	start() {
        // 提前加载游戏内容
        resLoader.load(GameRes.Prefab_HallScene.bundle, GameRes.Prefab_HallScene.path, (err: Error | null, res: Prefab) => {
            if (err) {
                console.log("load hall", err);
            }
        })
		GJController.getInstance().onViewStart();
	};

	//点击取消托管
	onClickCancelTuoguan(e: Event) {
		if (!PlayerMgr.getInstance().getIsMyPlayerAi()) {
			this.updateRobot();
		}
		EventManager.dispatch(AppEvent.NET_REQ_GAME_USER_AI, 0);
	}

	//刷新托管状态
	updateRobot(event = null, data = null) {
		if (!this.tuoguanMask || this.tuoguanMask.isValid == false) {
			return;
		}
		
		this.tuoguanMask.getChildByName("tuoguanMask").getComponent(UITransform).height = RoomMgr.getInstance().isHandCardTwoLine ? 271 : 181;
		this.tuoguanMask.getChildByName("tuoguanMask").position = v3(0, RoomMgr.getInstance().isHandCardTwoLine ? 271 / 2 : 181 / 2, 0);
		this.tuoguanMask.getComponent(UITransform).height = RoomMgr.getInstance().isHandCardTwoLine ? 271 : 181;
		this.tuoguanMask.active = PlayerMgr.getInstance().getIsMyPlayerAi();
		if (!PlayerMgr.getInstance().getIsMyPlayerAi()) {
			let curOptUid = GCache.Desk.getCurOptUid();
			if (curOptUid != GCache.User.getUserMid()) {
				return;
			}
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI_ERROR);
		}
	}

	//空余背景点击落牌
	onClickBtnMask() {
		// if (GCache.Desk && GCache.Desk.getGameStates() == GJConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS && !PlayerMgr.getInstance().getIsMyPlayerAi()) {
		// 	//toui:刷新手牌为未选中
			// EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
		// }
	}

	//显示牌桌提示
	onOptTipsShow(event, param, seatId = null, num = null, isReload: boolean = false) {
		if (!this.deskTipsNode || this.deskTipsNode.isValid == false) {
			return;
		}
		let len = this.deskTipsNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(GJRes.Prefab_GameOperationTips.bundle, GJRes.Prefab_GameOperationTips.path, Prefab, (res) => {
				this.deskTipsNode.addChild(res);
				let comp = res.getComponent("operationTipPrefabCtr");
				comp.updateView(param, seatId, num);
			})
		} else {
			let tipsNode: any = this.deskTipsNode.getChildByName("operationTipPrefab");
			if (!tipsNode || tipsNode.isValid == false) {
				this.onOptTipsShow(event, param, seatId, num, true);
				return;
			}
			let comp = tipsNode.getComponent("operationTipPrefabCtr");
			comp.updateView(param, seatId, num);
		}
	}

	//打开二级弹窗
	onOpenPopUp(event, UIID, Data, callbacks = null) {
		if (UIID && (GJUIConfig[UIID] || UIConfigData[UIID])) {
			if (!LayerManager.has(UIID, this._nodePopUp) && !LayerManager.isLoading(UIID, this._nodePopUp)) {
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID, Data, callbacks, false, this._nodePopUp);
			}
		}
	}
	//关闭二级弹窗
	onClosePopUp(event, UIID) {
		if (UIID && (GJUIConfig[UIID] || UIConfigData[UIID])) {
			let layerConf = GJUIConfig[UIID] || UIConfigData[UIID]
			LayerManager.clear(layerConf?.layer, true, this._nodePopUp)
		}
	}

	//显示结算界面
	showGameOverRound(event, param) {
        this.tuoguanMask.active = false;
		LayerManager.clear(null, true, this._nodePopUp);
		this.getPreLoaderRes(GJRes.Prefab_GameOverRound.bundle, GJRes.Prefab_GameOverRound.path, Prefab, (node) => {
			let comp = node.getComponent("gameOverPrefabCtr");
			comp.setGameOverData(param);
			this.popupNode.addChild(node);
            EventManager.dispatch(GameEvent.PRIVATE_SETTLE); // 通知显示开始游戏按钮
			// 标记为可以准备了
			EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
		})

		// this.getPiggyBankConfig();
	}

    hideClock() {
        if (this._nodeClockView && this._nodeClockView.isValid) {
            this._nodeClockView.active = false;
        }
    }

	//生成闹钟
	showClock(event = null, param = null, isReload: boolean = false) {
		let len = this.clockNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(GJRes.Prefab_GameClock.bundle, GJRes.Prefab_GameClock.path, Prefab, (node) => {
				this._nodeClockView = node;
				this.clockNode.addChild(this._nodeClockView);
				if (param) {
					if (param.pos) {
						this._nodeClockView.position = param.pos;
					} else {
						this.setClockPos(this._nodeClockView, param.seatId);
					}
				}
				this._nodeClockView.active = (param != null);
			})
		}
		else {
			if (!this._nodeClockView || this._nodeClockView.isValid == false) {
				this.showClock(event, param, true);
				return;
			}
			if (param) {
				if (param.pos) {
					this._nodeClockView.position = param.pos;
				} else {
					this.setClockPos(this._nodeClockView, param.seatId)
				}
			}
			this._nodeClockView.active = true;
		}

		if(param && param.countdown) {
			EventManager.dispatch(AppEvent.START_CLOCK_COUNTDOWN, GJConstant.COUNT_TIME_TYPE.OPT_OUT_CARD, param.countdown);
		}
	}

	// 设置闹钟位置
	setClockPos(node, seatId) {
		let pos = GJConstant.clockPos;
		if (Utils.isNull(seatId) || !pos[seatId]) {
			return;
		}
		let truePos = v3(pos[seatId]);
		if(seatId == 0 && !RoomMgr.getInstance().isHandCardTwoLine) {
			truePos = truePos.add(v3(0, -60, 0));
		}
		node.position = truePos;
	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GJRes.Audio_Button_Click);
	}

	onMenuClick(e: Event) {
		this.clickEffect();
		this.getPreLoaderRes(GJRes.Prefab_GameMenu.bundle, GJRes.Prefab_GameMenu.path, Prefab, (node) => {
			this.popupNode.addChild(node);
		})
		let data = GCache.Activity.getPiggyBankConf();
        if(data && data.canReward() && !GCache.User.getTodayLocalRecord("hasClickMenuPiggyBank", false)){
            GCache.User.setTodayLocalRecord("hasClickMenuPiggyBank", true)
            this.updatePiggyBankConfig();
        }
	}

	//收到消息:用户进入房间(更新房间所有玩家)
	onPlayerList(event, mid) {
		let playerList = PlayerMgr.getInstance().playerList;
		console.log("用户列表：onPlayerList--------",playerList, playerList.length)
		if (playerList.length > 0) {
			//预加载牌
			EventManager.dispatch(GJEvent.GAME_PRELOAD_CARD)

			let updateIDList = {};
			for (let i = 0; i < playerList.length; i++) {
				let player = playerList[i];
				updateIDList[player.seatId] = true;

				if (this._nodePlayerList[player.seatId] && isValid(this._nodePlayerList[player.seatId])) {
					// 进入房间玩家的节点已存在，则用新玩家的数据更新节点
					let commp = this._nodePlayerList[player.seatId].getComponent(userPrefabCtr)
					if (commp) {
						commp.updatePlayer(player.userId)
					}
				} else {
					// 进入房间玩家的节点不存在，则创建玩家节点
					this.getPreLoaderRes(GJRes.Prefab_GameUserHead.bundle, GJRes.Prefab_GameUserHead.path, Prefab, (node) => {
						if(PlayerMgr.getInstance().findPlayerWithUserId(player.userId)){
							let commp = node.getComponent(userPrefabCtr)
							if (this._nodePlayerList[player.seatId] && isValid(this._nodePlayerList[player.seatId])) {
								commp = this._nodePlayerList[player.seatId].getComponent(userPrefabCtr)
							}
							else {
								this.userNode.addChild(node);
								this._nodePlayerList[player.seatId] = node;
							}
	
							if (commp) {
								commp.updatePlayer(player.userId)
							}
						}
					})
				}
			}
			// 销毁不在房间内的玩家节点
			for (let seatId in this._nodePlayerList) {
				if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatId)) {
					seatId = Utils.number_valueOf(seatId, -1);
					if (updateIDList[seatId] != true) {
						// 缓存的seatId在最新的数据中不存在，则销毁对应的节点
						if (this._nodePlayerList[seatId]?.destroy) {
							this._nodePlayerList[seatId].destroy();
						}
						this._nodePlayerList[seatId] = null;
					};
				}
			}
			if (this.isUILoding == true && GCache.User.LoginRoomState == true) {
				// 如果当前房间相关ui未创建，则创建
				this.updateDeskInfo();
				this.timeInfo();
				this.updateMenuVisible(true);
				EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_PANE_SHOW);
				this.isUILoding = false;
			}

		} else {
			// 房间内没有玩家，则销毁所有玩家节点，并隐藏房间相关ui
			for (let seatId in this._nodePlayerList) {
				if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatId)) {
					seatId = Utils.number_valueOf(seatId, -1);
					if (this._nodePlayerList[seatId]?.destroy) {
						this._nodePlayerList[seatId].destroy();
					}
					this._nodePlayerList[seatId] = null;
				}
			}
			this._nodePlayerList = {};
			EventManager.dispatch(GJEvent.GAME_VIEW_BOTTOM_PANE_SHOW, false);
		}
		// this.imgDeskBg.active = true;
	}

	/**
	 * 通知玩家的出牌结果
	 * @param event 
	 * @param param 
	 * @param isReconnect 
	 */
	playerOutCard(event, param:inf_OutCardInfo, isReconnect = false) {
		if((param?.cards.length == 0 || param?.cardType <= 0)){
			if(this._nodePlayerList[param?.preSeatId]){
				// 上家点击了不出
				console.log("test------------当前玩家点击不出-",param.preSeatId,param)
				this._nodePlayerList[param.preSeatId].getComponent(userPrefabCtr).onStatusChange(GJConstant.PlayCardStateShowCode.STATE_PASS)
			}
		}
		if(param.curPutAny == 1){
			// 其它玩家都要不起，开始新的一轮出牌，清空上一轮的出牌状态
			console.log("test------------其它玩家都要不起，开始新的一轮出牌，清空上一轮的出牌状态-",param.preSeatId,param.seatId)
			for (let seatId in this._nodePlayerList) {
				this._nodePlayerList[seatId].getComponent(userPrefabCtr).onClearOperation(event,0.5);
			}
		}

		if(this._nodePlayerList[param.preSeatId]){
			this._nodePlayerList[param.preSeatId].getComponent(userPrefabCtr).onPlayerOutCard(event, param);
		}
		
		// this.tuoguanMask.getComponent(UITransform).height = RoomMgr.getInstance().isHandCardTwoLine ? 271 : 181;
	}

	/**
	 * 通知指定玩家出牌
	 * @param event 
	 * @param param 
	 */
	onUserPlayStart(event, param:inf_OutCardInfo) {
		// 刷新当前准备出牌玩家状态
		// let curPlayerObj = PlayerMgr.getInstance().findPlayerWithSeatId(param.seatId);
		// if(this._nodePlayerList[curPlayerObj?.seatId]){
		// 	this._nodePlayerList[curPlayerObj.seatId].getComponent(userPrefabCtr).onStatusChange(GJConstant.PlayCardStateShowCode.STATE_NULL)
		// }
		// let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.userId);
		// if(this._nodePlayerList[seatId]){
		// 	console.log("test------------重置当前准备出牌玩家状态",seatId,param)
		// 	this._nodePlayerList[seatId].getComponent(userPrefabCtr).onStatusChange(GJConstant.PlayCardStateShowCode.STATE_NULL)
		// }

		EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.userId, GJConstant.PlayCardStateShowCode.STATE_NULL);
	}

	//更新牌桌配置信息
	updateDeskInfo(isInit = false) {
	}

	//菜单按钮显示隐藏
	updateMenuVisible(state: boolean = false) {
		this.menuNode.active = state;

	}

	//显示操作按钮
	onOptShowCallbck(event, state, data = null) {
		let isTrueOpt = false;
		switch (state) {
			case GJConstant.OPT_STATE.START_READY://准备
			case GJConstant.OPT_STATE.REFRESH_READY://刷新准备
			case GJConstant.OPT_STATE.START_CHUPAI://出牌
			case GJConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
            case GJConstant.OPT_STATE.START_LIGUN://立棍
            case GJConstant.OPT_STATE.START_JUEGUN://撅棍
            case GJConstant.OPT_STATE.START_AGREE://同意
            case GJConstant.OPT_STATE.START_CHA://叉
            case GJConstant.OPT_STATE.START_GOU://勾
			case GJConstant.OPT_STATE.START_DINGZHUANG://定庄 
				isTrueOpt = true
				break;
			default:
				break;
		}
		if (!isTrueOpt) {
			return
		}

		// 显示闹钟
		if(data && data.time) {
			let uid = data.userId;
			let seatId = -1;
			if(uid) {
				seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);
			}
			let clockData = {
				seatId: seatId,
				countdown: data.time
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData);
			console.log("闹钟显示", clockData);
		}

		if (!this._nodeOptView) {
			this.getPreLoaderRes(GJRes.Prefab_GameOperation.bundle, GJRes.Prefab_GameOperation.path, Prefab, (res) => {
				if (res) {
					this._nodeOptView = res;
					this.operationNode.addChild(this._nodeOptView);
					this._nodeOptView.getComponent(operationPrefabCtr).setCurState(state, data);
				}else{					
					console.log("操作---显示操作按钮-----onOptShowCallbck--加载操作节点失败--")
				}
			})
		} else {
			this._nodeOptView.getComponent(operationPrefabCtr).setCurState(state, data);
		}

	}

	//显示牌局信息界面
	showInfoPanel() {
		this.getPreLoaderRes(GJRes.Prefab_GameInfoPanel.bundle, GJRes.Prefab_GameInfoPanel.path, Prefab, (node) => {
			this.infoPanelNode.addChild(node);
		})

        if (GCache.SelectGame.isInMatchRoom()) {
            // this.getPreLoaderRes(GJRes.Prefab_GameMatch.bundle, GJRes.Prefab_GameMatch.path, Prefab, (res) => {
            //     this.infoPanelNodeFG.destroyAllChildren();
            //     this.infoPanelNodeFG.addChild(res);
            // })
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            this.getPreLoaderRes(GJRes.Prefab_GamePrivate.bundle, GJRes.Prefab_GamePrivate.path, Prefab, (res) => {
                this.infoPanelNodeFG.destroyAllChildren();
                this.infoPanelNodeFG.addChild(res);
            })
        }
	}

	timeInfo() {
        if (GCache.SelectGame.isInPrivateRoom()) {
            this.timeInfoNode.getComponent(Widget).left = 315;
        } else {
            this.timeInfoNode.getComponent(Widget).left = 225;
        }
		//时间电量显示
		this.getPreLoaderRes(GJRes.Prefab_GameTime.bundle, GJRes.Prefab_GameTime.path, Prefab, (node) => {
            this.timeInfoNode.addChild(node);
			console.log(node.position, node, "")
		})
	}

	// /** 更新房号 */
	// updateViewTableInfo(enent, param) {
	// 	if(GCache.SelectGame.isInPrivateRoom()){
	// 		let roundsData = param || GCache.PrivateData.getPrivateRounds();
	// 		if (roundsData != null && roundsData["current"] != null) {
	// 			// 第几局 
	// 			if(GCache.Desk?.isPlayIng() == true && roundsData["current"]  == 0){
	// 				roundsData["current"] = roundsData["current"]  + 1;
	// 			}
	// 			this.private_truns.string = `第${roundsData["current"]}/${roundsData["total"]}局`;
	// 			this.private_truns.node.active = true;
	// 		}
	// 	}
	// };


	//销毁
	onDestroy() {
		GJController.getInstance().onViewDestroy();
		GJController.getInstance().clear();
        RoomMgr.getInstance().clear();
        PlayerMgr.getInstance().clear();

		PopupController.getInstance().onCloseView("", UIID.ChatHistoryInRoomPrefab);
        AiManager.releaseInstance();
	};

	/** 显示玩家操作(每个玩家有且最多只显示一个) */
	showPlayerTips(event = null, optName, countdown = 5) {
		console.log("玩家进行操作=======>>>>>", optName, countdown)
		
		AppControler.getInstance().hideToast();
		AppControler.getInstance().showToast(optName, countdown);
	}

	onRoomInfoChange() {
		// let gameLevel = GCache.Desk.getCurLevelID();

        if(GCache.SelectGame.isInPrivateRoom()){
            let roundsData = GCache.PrivateData.getPrivateRounds();
			if (roundsData != null && roundsData["current"] != null) {
				// 第几局 
				if(GCache.Desk?.isPlayIng() == true && roundsData["current"]  == 0){
                    roundsData["current"] = roundsData["current"]  + 1;
				}
				this.roomLevel.string = `第${roundsData["current"]}/${roundsData["total"]}局`;
				this.roomLevel.node.active = true;
			}
		} else {
            let roomInfo = RoomMgr.getInstance().getRoomInfoData(GCache.SelectGame.getCurGameId());
            this.print("onRoomInfoChange", roomInfo);
    
            if (roomInfo) {
                this.roomLevel.string = Utils.string_format("{0}   底注：{1}", roomInfo.levelname, roomInfo.base_chip)
            }
        }
        
	}

	onPlayerExit(event, uid) {
		for (let seatId in this._nodePlayerList) {
			if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatId)) {
				seatId = Utils.number_valueOf(seatId, -1);
				if(isValid(this._nodePlayerList[seatId])) {
					let comp = this._nodePlayerList[seatId].getComponent(userPrefabCtr);
					if(comp && comp.mid == uid) {
						if (this._nodePlayerList[seatId]?.destroy) {
							this._nodePlayerList[seatId].destroy();
						}
						this._nodePlayerList[seatId] = null;
					}
				}
			}
		}
	}

	// 请求存钱罐配置
    getPiggyBankConfig(){
        if(!(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom())){
			EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG);
		}
    }

	updatePiggyBankConfig(){
		if(!GameSwitchConf.ShopFlag){
            this.menuNode.getComponent(Sprite).spriteFrame = this.moreBtnSprite;
            return;
        }
        let data = GCache.Activity.getPiggyBankConf();
		if(data && !Utils.table_isEmpty(data) && GameSwitchConf.ShopFlag){
			let statusRecord = GCache.User.getTodayLocalRecord("piggyBankStatusRecord", []);
			let hasChange = statusRecord[0] != statusRecord[1];
            if(data.canReward() && !GCache.User.getTodayLocalRecord("hasClickMenuPiggyBank", false) && hasChange){
                this.menuNode.getComponent(Sprite).spriteFrame = this.piggyBankSprite;
            }else{
                this.menuNode.getComponent(Sprite).spriteFrame = this.moreBtnSprite;
            }
        }else{
			this.menuNode.getComponent(Sprite).spriteFrame = this.moreBtnSprite;
		}
    }

	/** 确认退出游戏 */
    onSureExitGame(){
        EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_TRY);
    }

    onUpdateViewRank(event, data) {
        if (data.userId == GCache.User.getUserMid()) {
            this.tuoguanMask.active = false;
        }
    }

	/** 道具购买结果 */
    notifyExchangeRes(event, res) {
        if(!Utils.table_isEmpty(GCache.SelectGame.getPopConfig())){
            res = Utils.table_verify(res);
            if (res["state"] == true) {
                // 请求房间互动道具配置
                EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG, param: {}});
            }
        }
    }

	onDingZhuang(event, data) {
		// 隐藏闹钟
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		if(data.callSeatId != data.lastCallSeatId && data.callSeatId != -1){
			let player = PlayerMgr.getInstance().findPlayerWithSeatId(data.callSeatId);
			if(player){
				// let optSeatId = data.callSeatId;
				let optSeatId = PlayerMgr.getInstance().getLocalSeatId(data.callSeatId)

				let optTime = RoomMgr.getInstance().roomCfg?.optTime || 10;
				// 显示当前操作人的闹钟
				let clockData = {
					seatId: optSeatId,
					countdown: optTime
				}
				EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)

				// 当前操作人是自己
				if(optSeatId == 0){
					// EventManager.dispatch(AppEvent.START_CLOCK_COUNTDOWN, GJConstant.COUNT_TIME_TYPE.OPT_DINGZHUANG, optTime);
					EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_DINGZHUANG, {callData: data})
				}
			}
		}

		if(this._nodePlayerList[data.lastCallSeatId]){
			this._nodePlayerList[data.lastCallSeatId].getComponent(userPrefabCtr).onDingZhuang(event,data)
		}
	}

	onReceiveGameStart(event, data) {
		// 隐藏闹钟
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		if(data.seatId >= 0){
			let player = PlayerMgr.getInstance().findPlayerWithSeatId(data.seatId);
			if(player){
				// let optSeatId = data.seatId;
				let optSeatId = PlayerMgr.getInstance().getLocalSeatId(data.seatId)
				let optTime = RoomMgr.getInstance().roomCfg?.outCardTime || 15;
				// 显示当前操作人的闹钟
				let clockData = {
					seatId: optSeatId,
					countdown: optTime
				}
				EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)

				// 当前操作人是自己 
				if(optSeatId == 0){
					data['isNewRound'] = true;
					EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI, data)
				}else{
				    EventManager.dispatch(GJEvent.GAME_OPTION_HIDE);
				}
			}
		}
	}
	//事件:打开规则界面
	onClickRuleView(e) {
		this.clickEffect();
		EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, GJUIID.GameCardRulePrefab);
		// GameConfig.instance.toReqConnectRoom();
	}
}

