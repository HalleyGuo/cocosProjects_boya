
import { _decorator, isValid, Label, Node, Prefab, Sprite, SpriteFrame, Vec3, Widget } from 'cc';
import { GameSwitchConf, SystemConf } from '../../../config/GameConfig';
import { Logger } from '../../../utils/Logger';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { inf_LayerType, UIConfigData, UIID } from '../../base/config/UIConfig';
import { LayerManager } from '../../base/framework/layer/LayerManager';
import { LayerPopUp } from '../../base/framework/layer/LayerPopup';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { BHConstant } from './common/BHConstant';
import { BHController } from './common/BHController';
import { BHEvent } from './common/BHEvent';
import { BHRes, GJUIConfig } from './common/BHRes';
import { GameEvent } from './common/GameEvent';
import { gameOverPrefabCtr } from './gameOverPrefabCtr';
import { operationPrefabCtr } from './operationPrefabCtr';
import { operationTipPrefabCtr } from './operationTipPrefabCtr';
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
	
	// 背景精灵图片
	@property([SpriteFrame])
	bkgSFList: SpriteFrame[] = [];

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
	//连打信息节点
	@property(Node)
	conGameNode: Node = null!;
	//连打信息精灵
	@property(Sprite)
	conGameNumSprite: Sprite = null!;
	//连打信息图片列表
	@property([SpriteFrame])
	conGameNumSFList: SpriteFrame[] = [];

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

	@property(SpriteFrame)
	moreBtnSprite: SpriteFrame = null!;

	@property({ tooltip: "活动入口节点", type: Node })
    private gameActivity: Node | null = null;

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

	//上个被烧牌座位号
	_lastShaoSeatId: number = -1;
	//上个被烧牌座位号
	_lastShaoAnimNode: Node = null;

	

	constructor() {
		super()
	}
	//加载初始化
	initModules() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		this.preLoaderRes();
		BHController.init();
	}
	//预加载
	preLoaderRes() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}

        let list = [
            { ddzRes: BHRes.Prefab_GamePoker, resType: Prefab },
            { ddzRes: BHRes.Prefab_GameUserHead, resType: Prefab },//玩家头像
            { ddzRes: BHRes.Prefab_GameMenu, resType: Prefab },//菜单
            { ddzRes: BHRes.Prefab_GameOperation, resType: Prefab },//操作界面
            { ddzRes: BHRes.Prefab_GameInfoPanel, resType: Prefab },//牌局信息
            { ddzRes: BHRes.Prefab_GameOperationTips, resType: Prefab },//牌桌提示
            { ddzRes: BHRes.Prefab_GameTime, resType: Prefab },//时间电量显示
            { ddzRes: BHRes.Prefab_GameClock, resType: Prefab },//游戏闹钟
        ];

        if (GCache.SelectGame.isInMatchRoom()) {
            // let listMatch = [
            //     { ddzRes: BHRes.Prefab_GameMatch, resType: Prefab },
            // ]

            // list = list.concat(listMatch);
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let listPrivate = [
                { ddzRes: BHRes.Prefab_GamePrivate, resType: Prefab },
                { ddzRes: BHRes.Prefab_NodeUserPrivate, resType: Prefab },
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
		this.onRefreshConGame(null, null);
	}
	/**模块事件定义 */
	protected onInitModuleEvent() {
		//打开二级弹窗
		this.addModelListener(BHEvent.GAME_OPEN_POPUP, this.onOpenPopUp)
		//关闭二级弹窗
		this.addModelListener(BHEvent.GAME_CLOSE_POPUP, this.onClosePopUp)

		//玩家进入房间
		this.addModelListener(BHEvent.GAME_PLAYER_INTO, this.onPlayerList)
		//显示操作按钮
		this.addModelListener(BHEvent.GAME_OPTION_SHOW, this.onOptShowCallbck)
		//显示牌桌提示
		this.addModelListener(BHEvent.GAME_OPT_TIPS_SHOW, this.onOptTipsShow)
		//显示结算界面
		this.addModelListener(BHEvent.GAME_DO_OVER, this.showGameOverRound)
		//显示闹钟
		this.addModelListener(BHEvent.GAME_VIEW_CLOCK_SHOW, this.showClock)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(BHEvent.GAME_USER_AI_CHANGE, this.updateRobot)
		//显示玩家操作提示
		this.addModelListener(BHEvent.GAME_PLAYER_OPT_TIPS_SHOW, this.showPlayerTips)
		//刷新连打信息
		this.addModelListener(BHEvent.GAME_REFRESH_CON_INFO, this.onRefreshConGame)
		//刷新连打信息
		this.addModelListener(AppEvent.GAME_ROOM_INFO_CHANGE, this.onRoomInfoChange)
		//玩家退出
		this.addModelListener(BHEvent.GAME_PLAYER_EXIT, this.onPlayerExit)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_TABLE_INFO, this.updateViewTableInfo)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_SETTLE_INFO, this.updateViewTableInfo)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_ROUNDS_INFO, this.updateViewTableInfo)
        this.addModelListener(GameEvent.PRIVATE_PLAY_AGAIN, this.updateViewTableInfo)

		/**对局宝箱弹窗确定退出房间 */
        this.addModelListener(AppEvent.EVENT_SURE_EXIT_GAME, this.onSureExitGame);

		
        //添加道具购买结果
        this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)
	}

	onLoad() {
		console.log("==============游戏场景初始化========")
		this.initModules();

		LayerManager.updateConfig(GJUIConfig);
		EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC, BHRes.Music_BG);
		BHController.getInstance().onViewLoad();

		if(GCache.SelectGame.isNormalRoom()){
            this.gameActivity.active = GameSwitchConf.GameActivitySwitch; // 活动入口读取后台配置开关
        }else{
            this.gameActivity.active = false; // 非普通场不显示入口
        }
		this.AdaptiveUI()
		this.initUINode()
		this.updateDeskInfo(true);
		this.showInfoPanel();
		this.showClock();
		this.updateMenuVisible(false);
		GCache.PrivateData.clearChatHistoryData();
	};

	start() {
        // 提前加载游戏内容
		EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, GConstants.PkgLoaderTaskList.Hall, () => {
		});
        // resLoader.load(GameRes.Prefab_HallScene.bundle, GameRes.Prefab_HallScene.path, (err: Error | null, res: Prefab) => {
        //     if (err) {
        //         console.log("load hall", err);
        //     }
        // })
		BHController.getInstance().onViewStart();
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
		this.tuoguanMask.active = PlayerMgr.getInstance().getIsMyPlayerAi();
		if (!PlayerMgr.getInstance().getIsMyPlayerAi()) {
			let curOptUid = GCache.Desk.curOptUid;
			if (curOptUid != GCache.User.getUserMid()) {
				return;
			}
			EventManager.dispatch(BHEvent.GAME_OPTION_SHOW, BHConstant.OPT_STATE.START_CHUPAI_ERROR);
		}
	}

	//空余背景点击落牌
	onClickBtnMask() {
		// if (GCache.Desk && GCache.Desk.getGameStates() == BHConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS && !PlayerMgr.getInstance().getIsMyPlayerAi()) {
		// 	//toui:刷新手牌为未选中
		// 	EventManager.dispatch(BHEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
		// }
	}

	//显示牌桌提示
	onOptTipsShow(event, param, seatId = null, num = null, isReload: boolean = false) {
		if (!this.deskTipsNode || this.deskTipsNode.isValid == false) {
			return;
		}
		let len = this.deskTipsNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(BHRes.Prefab_GameOperationTips.bundle, BHRes.Prefab_GameOperationTips.path, Prefab, (res) => {
				this.deskTipsNode.addChild(res);
				let comp = res.getComponent(operationTipPrefabCtr);
				comp.updateView(param, seatId, num);
			})
		} else {
			let tipsNode: any = this.deskTipsNode.getChildByName("operationTipPrefab");
			if (!tipsNode || tipsNode.isValid == false) {
				this.onOptTipsShow(event, param, seatId, num, true);
				return;
			}
			let comp = tipsNode.getComponent(operationTipPrefabCtr);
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
		LayerManager.clear(null, true, this._nodePopUp);
		this.getPreLoaderRes(BHRes.Prefab_GameOverRound.bundle, BHRes.Prefab_GameOverRound.path, Prefab, (node) => {
			let comp = node.getComponent(gameOverPrefabCtr);
			comp.setGameOverData(param);
			this.popupNode.addChild(node);
            EventManager.dispatch(GameEvent.PRIVATE_SETTLE); // 通知显示开始游戏按钮
            // 标记为可以准备了
			EventManager.dispatch(BHEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
		})
	}

	//生成闹钟
	showClock(event = null, param = null, isReload: boolean = false) {
		let len = this.clockNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(BHRes.Prefab_GameClock.bundle, BHRes.Prefab_GameClock.path, Prefab, (node) => {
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
			EventManager.dispatch(AppEvent.START_CLOCK_COUNTDOWN, BHConstant.COUNT_TIME_TYPE.OPT_OUT_CARD, param.countdown);
		}
	}

	// 设置闹钟位置
	setClockPos(node, seatId) {
		let pos = BHConstant.clockPos;
		if (Utils.isNull(seatId) || !pos[seatId]) {
			return;
		}
		node.position = pos[seatId];
	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, BHRes.Audio_Button_Click);
	}

	onMenuClick(e: Event) {
		this.clickEffect();
		this.getPreLoaderRes(BHRes.Prefab_GameMenu.bundle, BHRes.Prefab_GameMenu.path, Prefab, (node) => {
			this.popupNode.addChild(node);
		})
	}

	//收到消息:用户进入房间(更新房间所有玩家)
	onPlayerList(event, mid) {
		let playerList = PlayerMgr.getInstance().playerList;
		Logger.dump(playerList, "当前房间内所有人")
		if (playerList.length > 0) {
			//预加载牌
			EventManager.dispatch(BHEvent.GAME_PRELOAD_CARD)

			let updateIDList = {};
			for (let i = 0; i < playerList.length; i++) {
				let player = playerList[i];
				updateIDList[player.seatId] = true;

				if (this._nodePlayerList[player.seatId] && isValid(this._nodePlayerList[player.seatId])) {
					let commp = this._nodePlayerList[player.seatId].getComponent(userPrefabCtr)
					if (commp) {
						commp.updatePlayer(player.userId)
					}
				} else {
					this.getPreLoaderRes(BHRes.Prefab_GameUserHead.bundle, BHRes.Prefab_GameUserHead.path, Prefab, (node) => {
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
					})
				}
			}
			for (let seatId in this._nodePlayerList) {
				if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatId)) {
					seatId = Utils.number_valueOf(seatId, -1);
					if (updateIDList[seatId] != true) {
						if (this._nodePlayerList[seatId]?.destroy) {
							this._nodePlayerList[seatId].destroy();
						}
						this._nodePlayerList[seatId] = null;
					};
				}
			}
			if (this.isUILoding == true && GCache.User.LoginRoomState == true) {
				this.updateDeskInfo();
				this.timeInfo();
				this.updateMenuVisible(true);
				EventManager.dispatch(BHEvent.GAME_VIEW_BOTTOM_PANE_SHOW);
				this.isUILoding = false;
			}

		} else {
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
			EventManager.dispatch(BHEvent.GAME_VIEW_BOTTOM_PANE_SHOW, false);
		}
		// this.imgDeskBg.active = true;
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
			case BHConstant.OPT_STATE.START_READY://准备
			case BHConstant.OPT_STATE.REFRESH_READY://刷新准备
			case BHConstant.OPT_STATE.START_CHUPAI://出牌
			case BHConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
			case BHConstant.OPT_STATE.START_TRIBUTE://进贡
			case BHConstant.OPT_STATE.START_EAT_TRIBUTE://反贡
			case BHConstant.OPT_STATE.START_ASCEND:		//登基
			case BHConstant.OPT_STATE.START_CHOOSE_GUARD: 	//选择保子牌
			case BHConstant.OPT_STATE.START_GUARD:	//保子身份是否亮
			case BHConstant.OPT_STATE.START_REBEL:	//造反
				isTrueOpt = true
				break;
			default:
				break;
		}
		if (!isTrueOpt) {
			return
		}

		// 显示闹钟
		if(data && data.countdown &&
			state != BHConstant.OPT_STATE.START_CHOOSE_GUARD) {
			let uid = data.uid;
			let seatId = -1;
			if(uid) {
				seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);
			}
			let clockData = {
				seatId: seatId,
				countdown: data.countdown
			}
			EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		}

		if (!this._nodeOptView) {
			this.getPreLoaderRes(BHRes.Prefab_GameOperation.bundle, BHRes.Prefab_GameOperation.path, Prefab, (res) => {
				this._nodeOptView = res;
				if (this.node) {
					this.operationNode.addChild(this._nodeOptView);
				}
				this._nodeOptView.getComponent(operationPrefabCtr).setCurState(state, data);

			})
		} else {
			this._nodeOptView.getComponent(operationPrefabCtr).setCurState(state, data);
		}

	}

	//显示牌局信息界面
	showInfoPanel() {
		this.getPreLoaderRes(BHRes.Prefab_GameInfoPanel.bundle, BHRes.Prefab_GameInfoPanel.path, Prefab, (node) => {
			this.infoPanelNode.addChild(node);
		})

        if (GCache.SelectGame.isInMatchRoom()) {
            // this.getPreLoaderRes(BHRes.Prefab_GameMatch.bundle, BHRes.Prefab_GameMatch.path, Prefab, (res) => {
            //     this.infoPanelNodeFG.destroyAllChildren();
            //     this.infoPanelNodeFG.addChild(res);
            // })
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            this.getPreLoaderRes(BHRes.Prefab_GamePrivate.bundle, BHRes.Prefab_GamePrivate.path, Prefab, (res) => {
                this.infoPanelNodeFG.destroyAllChildren();
                this.infoPanelNodeFG.addChild(res);
            })
        }
	}

	timeInfo() {
        if (GCache.SelectGame.isInPrivateRoom()) {
            this.timeInfoNode.getComponent(Widget).left = 220;
        } else {
            this.timeInfoNode.getComponent(Widget).left = 130;
        }
		//时间电量显示
		this.getPreLoaderRes(BHRes.Prefab_GameTime.bundle, BHRes.Prefab_GameTime.path, Prefab, (node) => {
			this.timeInfoNode.addChild(node);
			console.log(node.position, node, "")
		})
	}

	/** 更新房号 */
	updateViewTableInfo(enent, param) {
		if(GCache.SelectGame.isInPrivateRoom()){
			let roundsData = param || GCache.PrivateData.getPrivateRounds();
			if (roundsData != null && roundsData["current"] != null) {
				// 第几局 
				if(GCache.Desk?.isPlayIng() == true && roundsData["current"]  == 0){
					roundsData["current"] = roundsData["current"]  + 1;
				}
				this.private_truns.string = `第${roundsData["current"]}/${roundsData["total"]}局`;
				this.private_truns.node.active = true;
			}
		}
	};


	//销毁
	onDestroy() {
		BHController.getInstance().onViewDestroy();
		BHController.getInstance().clear();

		PopupController.getInstance().onCloseView("", UIID.ChatHistoryInRoomPrefab);
	};

	/** 显示玩家操作(每个玩家有且最多只显示一个) */
	showPlayerTips(event = null, optName, countdown = 5) {
		console.log("玩家进行操作=======>>>>>", optName, countdown)
		
		AppControler.getInstance().hideToast();
		AppControler.getInstance().showToast(optName, countdown);
	}
	onRefreshConGame(event, resp) {
		if(!RoomMgr.getInstance().roomInfo) {
			return;
		}

		// let conInfo = RoomMgr.getInstance().roomInfo.contInfo;

		// this.conGameNode.active = conInfo.flag;

		// this.conGameNumSprite.spriteFrame = this.conGameNumSFList[conInfo.num];
	}

	onRoomInfoChange() {
		let gameLevel = GCache.Desk.getCurLevelID();

		// 连打场修改背景
		if(gameLevel == 1012 ||
			gameLevel == 1013 ||
			gameLevel == 1014
		) {
			this.bkgSprite.spriteFrame = this.bkgSFList[1];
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

	/** 确认退出游戏 */
    onSureExitGame(){
        EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_TRY);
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

}

