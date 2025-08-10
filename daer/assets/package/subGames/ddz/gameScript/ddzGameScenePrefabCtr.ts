
import { Label, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, UITransform, Vec3, Widget, _decorator, isValid, view } from 'cc';
import { GameSwitchConf, SystemConf } from '../../../../config/GameConfig';
import { Logger } from '../../../../utils/Logger';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { GameRes } from '../../../base/config/GameRes';
import { UIConfigData, inf_LayerType } from '../../../base/config/UIConfig';
import { LayerManager } from '../../../base/framework/layer/LayerManager';
import { LayerPopUp } from '../../../base/framework/layer/LayerPopup';
import { resLoader } from '../../../base/framework/loader/ResLoader';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { Platform } from '../../../base/platform/Platform';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { PopupController } from '../../../base/proj/controllers/PopupController';
import { GlobalCmdHeadPHP } from '../../../base/proj/gnet/GlobalCmd';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { DDZConstant } from './common/DDZConstant';
import { DDZController } from './common/DDZController';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes, DDZUIConfig, DDZUIID } from './common/DDZRes';
import { GameEvent } from './common/GameEvent';
import { AiManager } from './common/ai/AiManager';
import { ddzGameOverPrefabCtr } from './ddzGameOverPrefabCtr';
import { ddzOperationTipPrefabCtr } from './ddzOperationTipPrefabCtr';
import { ddzUserPrefabCtr } from './ddzUserPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzGameScenePrefabCtr
 * URL = db://assets/resources/prefab/subGame/ddz/gameScript/ddzGameScenePrefabCtr.ts
 * Time = Thu Apr 21 2022 10:31:11 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzGameScenePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzGameScenePrefabCtr')


export class ddzGameScenePrefabCtr extends BaseComponent {

	//背景图片精灵
	@property(Sprite)
	bkgSprite: Sprite = null!;
	
	// 背景精灵图片
	// @property([SpriteFrame])
	// bkgSFList: SpriteFrame[] = [];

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

	@property({ tooltip: "活动入口", type: Node })
    private activityNode: Node | null = null;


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
		DDZController.init();
	}
	//预加载
	preLoaderRes() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}

        let list = [
            { ddzRes: DDZRes.Prefab_GamePoker, resType: Prefab },
            { ddzRes: DDZRes.Prefab_GameUserHead, resType: Prefab },//玩家头像
            { ddzRes: DDZRes.Prefab_GameMenu, resType: Prefab },//菜单
            { ddzRes: DDZRes.Prefab_GameOperation, resType: Prefab },//操作界面
            { ddzRes: DDZRes.Prefab_GameInfoPanel, resType: Prefab },//牌局信息
            { ddzRes: DDZRes.Prefab_GameOperationTips, resType: Prefab },//牌桌提示
            { ddzRes: DDZRes.Prefab_GameTime, resType: Prefab },//时间电量显示
            { ddzRes: DDZRes.Atlas_Game_Desk_Tips, resType: SpriteAtlas },//游戏提示
            { ddzRes: DDZRes.Prefab_GameClock, resType: Prefab },//游戏闹钟
            { ddzRes: DDZRes.Prefab_GameOverRound, resType: Prefab }, //结算界面
        ];

        if (GCache.SelectGame.isInMatchRoom()) {
            // let listMatch = [
            //     { ddzRes: DDZRes.Prefab_GameMatch, resType: Prefab },
            // ]

            // list = list.concat(listMatch);
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let listPrivate = [
                { ddzRes: DDZRes.Prefab_GamePrivate, resType: Prefab },
                { ddzRes: DDZRes.Prefab_NodeUserPrivate, resType: Prefab },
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
		/**设计分辨率发生变化 */
		this.addModelListener(AppEvent.SYS_DESIGN_RESOLUTION_SIZE, this.onUpdateDesignResolutionSize)
		//打开二级弹窗
		this.addModelListener(DDZEvent.GAME_OPEN_POPUP, this.onOpenPopUp)
		//关闭二级弹窗
		this.addModelListener(DDZEvent.GAME_CLOSE_POPUP, this.onClosePopUp)

		//玩家进入房间
		this.addModelListener(DDZEvent.GAME_PLAYER_INTO, this.onPlayerList)
		//显示操作按钮
		this.addModelListener(DDZEvent.GAME_OPTION_SHOW, this.onOptShowCallbck)
		//显示牌桌提示
		this.addModelListener(DDZEvent.GAME_OPT_TIPS_SHOW, this.onOptTipsShow)
		//显示结算界面
		this.addModelListener(DDZEvent.GAME_DO_OVER, this.showGameOverRound)
		//显示闹钟
		this.addModelListener(DDZEvent.GAME_VIEW_CLOCK_SHOW, this.showClock)
        this.addModelListener(DDZEvent.GAME_VIEW_CLOCK_HIDE, this.hideClock)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(DDZEvent.GAME_USER_AI_CHANGE, this.updateRobot)
		//显示玩家操作提示
		this.addModelListener(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW, this.showPlayerTips)
		// //烧状态变化
		// this.addModelListener(DDZEvent.GAME_SHAO_STATUS_CHANGE, this.onShaoStatusChange)
		// //烧选择
		// this.addModelListener(DDZEvent.GAME_SHAO_CHOOSE, this.onShaoChoice)
		// //刷新连打信息
		// this.addModelListener(DDZEvent.GAME_REFRESH_CON_INFO, this.onRefreshConGame)
		//刷新连打信息
        this.addModelListener(AppEvent.NOTIFY_UPDATE_LEVEL, this.onRoomInfoChange)
        this.addModelListener(DDZEvent.GAME_LOGIN_ROOM_SUCCESS, this.onRoomInfoChange)
        this.addModelListener(DDZEvent.GAME_RECONNECT_SUCCESS, this.onRoomInfoChange)
        this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_TABLE_INFO, this.onRoomInfoChange)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_SETTLE_INFO, this.onRoomInfoChange)
		this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_ROUNDS_INFO, this.onRoomInfoChange)
        this.addModelListener(GameEvent.PRIVATE_PLAY_AGAIN, this.onRoomInfoChange)

        //玩家退出
		this.addModelListener(DDZEvent.GAME_PLAYER_EXIT, this.onPlayerExit)

		/**对局宝箱弹窗确定退出房间 */
        this.addModelListener(AppEvent.EVENT_SURE_EXIT_GAME, this.onSureExitGame);

		// /**存钱罐配置更新 */
        // this.addModelListener(AppEvent.UPDATE_PIGGY_BANK_CONFIG, this.updatePiggyBankConfig);

		//添加道具购买结果
		this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)
	}

	onLoad() {
		console.log("==============斗地主游戏场景初始化========")
		this.initModules();

		if(GCache.SelectGame.isNormalRoom()){
            this.activityNode.active = GameSwitchConf.GameActivitySwitch; // 活动入口读取后台配置开关
        }else{
            this.activityNode.active = false; // 非普通场不显示入口
        }

		Logger.logPlatform("屏幕适配--gamescene ---onLoad")
		LayerManager.updateConfig(DDZUIConfig);
		EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC, DDZRes.Music_BG);
		DDZController.getInstance().onViewLoad();
		this.AdaptiveUI()
		this.initUINode()
		this.updateDeskInfo(true);
		this.showInfoPanel();
		this.showClock();
		this.updateMenuVisible(false);

		this.getPiggyBankConfig();

		this.onUpdateDesignResolutionSize();
	};

	start() {
        // 提前加载游戏内容
        resLoader.load(GameRes.Prefab_HallScene.bundle, GameRes.Prefab_HallScene.path, (err: Error | null, res: Prefab) => {
            if (err) {
                console.log("load hall", err);
            }
        })
		DDZController.getInstance().onViewStart();
	};

	/**监听到设计分辨率发生变化 */
	onUpdateDesignResolutionSize(){
		Logger.logPlatform("屏幕适配--gamescene ---监听到设计分辨率发生变化")
		
		DDZConstant.UpdateDesignResolutionSize();
		this.node.getComponent(UITransform).setContentSize(view.getVisibleSize())
		this.userNode.getComponent(Widget).updateAlignment();
		this.scheduleOnce(()=>{
			// let playerList = PlayerMgr.getInstance().playerList;
			// for (let i = 0; i < playerList?.length; i++) {
			// 	let player = playerList[i];
			// 	if (this._nodePlayerList[player.seatId] && isValid(this._nodePlayerList[player.seatId])) {
				// 		if (commp) {
					// 		let commp = this._nodePlayerList[player.seatId].getComponent(ddzUserPrefabCtr)
			// 			commp.updateUserPos()
			// 		}
			// 	}
			// }
			this._nodePlayerList = {};
			this.userNode.destroyAllChildren();
			this.onPlayerList(null,null)
		})
	}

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
			let curOptUid = GCache.Desk.getCurOptUid();
			if (curOptUid != GCache.User.getUserMid()) {
				return;
			}
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_CHUPAI_ERROR);
		}
	}

	//空余背景点击落牌
	onClickBtnMask() {
		// if (GCache.Desk && GCache.Desk.getGameStates() == DDZConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS && !PlayerMgr.getInstance().getIsMyPlayerAi()) {
		// 	//toui:刷新手牌为未选中
		// 	EventManager.dispatch(DDZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
		// }
	}

	//显示牌桌提示
	onOptTipsShow(event, param, seatId = null, num = null, isReload: boolean = false) {
		if (!this.deskTipsNode || this.deskTipsNode.isValid == false) {
			return;
		}
		let len = this.deskTipsNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(DDZRes.Prefab_GameOperationTips.bundle, DDZRes.Prefab_GameOperationTips.path, Prefab, (res) => {
				this.deskTipsNode.addChild(res);
				let comp = res.getComponent(ddzOperationTipPrefabCtr);
				comp.updateView(param, seatId, num);
			})
		} else {
			let tipsNode: any = this.deskTipsNode.getChildByName("operationTipPrefab");
			if (!tipsNode || tipsNode.isValid == false) {
				this.onOptTipsShow(event, param, seatId, num, true);
				return;
			}
			let comp = tipsNode.getComponent(ddzOperationTipPrefabCtr);
			comp.updateView(param, seatId, num);
		}
	}

	//打开二级弹窗
	onOpenPopUp(event, UIID, Data, callbacks = null) {
		if (UIID && (DDZUIConfig[UIID] || UIConfigData[UIID])) {
			if (!LayerManager.has(UIID, this._nodePopUp) && !LayerManager.isLoading(UIID, this._nodePopUp)) {
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID, Data, callbacks, false, this._nodePopUp);
			}
		}
	}
	//关闭二级弹窗
	onClosePopUp(event, UIID) {
		if (UIID && (DDZUIConfig[UIID] || UIConfigData[UIID])) {
			let layerConf = DDZUIConfig[UIID] || UIConfigData[UIID]
			LayerManager.clear(layerConf?.layer, true, this._nodePopUp)
		}
	}

	//显示结算界面
	showGameOverRound(event, param) {
        this.tuoguanMask.active = false;
		LayerManager.clear(null, true, this._nodePopUp);
		this.getPreLoaderRes(DDZRes.Prefab_GameOverRound.bundle, DDZRes.Prefab_GameOverRound.path, Prefab, (node) => {
			let comp = node.getComponent(ddzGameOverPrefabCtr);
			comp.setGameOverData(param);
			this.popupNode.addChild(node);
            EventManager.dispatch(GameEvent.PRIVATE_SETTLE); // 通知显示开始游戏按钮
			// 标记为可以准备了
			EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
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
			this.getPreLoaderRes(DDZRes.Prefab_GameClock.bundle, DDZRes.Prefab_GameClock.path, Prefab, (node) => {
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
			EventManager.dispatch(DDZEvent.START_CLOCK_COUNTDOWN, DDZConstant.COUNT_TIME_TYPE.OPT_OUT_CARD, param.countdown);
		}
	}

	// 设置闹钟位置
	setClockPos(node, seatId) {
		let pos = DDZConstant.clockPos;
		if (Utils.isNull(seatId) || !pos[seatId]) {
			return;
		}
		node.position = pos[seatId];
	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Button_Click);
	}

	onMenuClick(e: Event) {
		this.clickEffect();
		this.getPreLoaderRes(DDZRes.Prefab_GameMenu.bundle, DDZRes.Prefab_GameMenu.path, Prefab, (node) => {
			this.popupNode.addChild(node);
		})
		// let data = GCache.Activity.getPiggyBankConf();
        // if(data && data.canReward() && !GCache.User.getTodayLocalRecord("hasClickMenuPiggyBank", false)){
        //     GCache.User.setTodayLocalRecord("hasClickMenuPiggyBank", true)
        //     this.updatePiggyBankConfig();
        // }
	}

	//收到消息:用户进入房间(更新房间所有玩家)
	onPlayerList(event, mid) {
		let playerList = PlayerMgr.getInstance().getPlayerList();
		Logger.dump(playerList, "当前房间内所有人")
		if (playerList.length > 0) {
			//预加载牌
			EventManager.dispatch(DDZEvent.GAME_PRELOAD_CARD)

			let updateIDList = {};
			for (let i = 0; i < playerList.length; i++) {
				let player = playerList[i];
				updateIDList[player.seatId] = true;

				if (this._nodePlayerList[player.seatId] && isValid(this._nodePlayerList[player.seatId])) {
					let commp = this._nodePlayerList[player.seatId].getComponent(ddzUserPrefabCtr)
					if (commp) {
						commp.updatePlayer(player.userId)
					}
				} else {
					this.getPreLoaderRes(DDZRes.Prefab_GameUserHead.bundle, DDZRes.Prefab_GameUserHead.path, Prefab, (node) => {
						let commp = node.getComponent(ddzUserPrefabCtr)
						if (this._nodePlayerList[player.seatId] && isValid(this._nodePlayerList[player.seatId])) {
							commp = this._nodePlayerList[player.seatId].getComponent(ddzUserPrefabCtr)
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
				EventManager.dispatch(DDZEvent.GAME_VIEW_BOTTOM_PANE_SHOW);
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
			EventManager.dispatch(DDZEvent.GAME_VIEW_BOTTOM_PANE_SHOW, false);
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
			case DDZConstant.OPT_STATE.START_READY://准备
			case DDZConstant.OPT_STATE.REFRESH_READY://刷新准备
			case DDZConstant.OPT_STATE.START_CHUPAI://出牌
			case DDZConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
            case DDZConstant.OPT_STATE.START_CALL_SCORE://叫分
            case DDZConstant.OPT_STATE.START_LAND_LORD://叫抢主
            case DDZConstant.OPT_STATE.START_MULTIPLE://加倍
            case DDZConstant.OPT_STATE.START_SHOW_CARDS://亮牌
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
			EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		}

		if (!this._nodeOptView) {
			this.getPreLoaderRes(DDZRes.Prefab_GameOperation.bundle, DDZRes.Prefab_GameOperation.path, Prefab, (res) => {
				this._nodeOptView = res;
				if (this.node) {
					this.operationNode.addChild(this._nodeOptView);
				}
				this._nodeOptView.getComponent("ddzOperationPrefabCtr").setCurState(state, data);

			})
		} else {
			this._nodeOptView.getComponent("ddzOperationPrefabCtr").setCurState(state, data);
		}

	}

	//显示牌局信息界面
	showInfoPanel() {
		this.getPreLoaderRes(DDZRes.Prefab_GameInfoPanel.bundle, DDZRes.Prefab_GameInfoPanel.path, Prefab, (node) => {
			this.infoPanelNode.addChild(node);
		})

        if (GCache.SelectGame.isInMatchRoom()) {
            // this.getPreLoaderRes(DDZRes.Prefab_GameMatch.bundle, DDZRes.Prefab_GameMatch.path, Prefab, (res) => {
            //     this.infoPanelNodeFG.destroyAllChildren();
            //     this.infoPanelNodeFG.addChild(res);
            // })
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            this.getPreLoaderRes(DDZRes.Prefab_GamePrivate.bundle, DDZRes.Prefab_GamePrivate.path, Prefab, (res) => {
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
		this.getPreLoaderRes(DDZRes.Prefab_GameTime.bundle, DDZRes.Prefab_GameTime.path, Prefab, (node) => {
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
		DDZController.getInstance().onViewDestroy();
		DDZController.getInstance().clear();
        RoomMgr.getInstance().clear();
        PlayerMgr.getInstance().clear();

		PopupController.getInstance().onCloseView("", DDZUIID.ChatHistoryInRoomPrefab);
        AiManager.releaseInstance();
	};

	/** 显示玩家操作(每个玩家有且最多只显示一个) */
	showPlayerTips(event = null, optName, countdown = 5) {
		console.log("玩家进行操作=======>>>>>", optName, countdown)
		
		AppControler.getInstance().hideToast();
		AppControler.getInstance().showToast(optName, countdown);
	}

	// // 烧牌选择
	// onShaoChoice(event, respData: Game.ShaoRequest) {
	// 	if(!respData || respData.errCode || respData.errCode > 0) {
	// 		return;
	// 	}

	// 	if(!respData.shaoId || respData.shaoId == 0) {
	// 		return;
	// 	}

	// 	// 播放音效
	// 	EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Shao);
	// 	let sexStr = 'M';
	// 	let user = PlayerMgr.getInstance().findPlayerWithUserId(respData.shaoId);
	// 	if(user && user.gameUserInfo && user.gameUserInfo.sex == 2) {
	// 		sexStr = "W";
	// 	}
	// 	EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes["Audio_Shao_1"+ sexStr]);

	// 	let fromSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.shaoId);
	// 	let toUid = 0;
	// 	if(GCache.Desk.LastOutCardInfo) {
	// 		toUid = GCache.Desk.LastOutCardInfo.uid;
	// 	}
	// 	if(toUid <= 0) {
	// 		return;
	// 	}
	// 	let toSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(toUid);

	// 	// 反烧
	// 	if(this._lastShaoSeatId == fromSeat) {
	// 		let resConf = DDZRes.Spine_CardFireAnim;
	// 		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, (err, data) => {
	// 			if (!err){
	// 				let fashaoAnim = SpineAniUtils.createSpineNode(this.userNode, data, "6fanshao", 0, false)

	// 				fashaoAnim.position = DDZConstant.playerHeadPos[fromSeat];
	// 				tween(fashaoAnim)
	// 				.delay(1.5)
	// 				.removeSelf()
	// 				.start()
	// 			}
	// 		})
	// 	}

	// 	this._lastShaoSeatId = toSeat;
	// 	this.removeLastShaoAnim();
		
	// 	//烧牌动画
	// 	this._lastShaoAnimNode = new Node();

	// 	let comp = this._lastShaoAnimNode.addComponent(FireAnimCtr);
	// 	comp.data = {
	// 		fromSeat,
	// 		toSeat
	// 	};
	// 	this._lastShaoAnimNode.parent = this.userNode;
		
	// 	this.scheduleOnce(() => {
	// 		EventManager.dispatch(DDZEvent.GAME_SHOW_OUT_CARD_FIRE, toSeat);
	// 	}, 1.5);
	// }

	// removeLastShaoAnim() {
	// 	if(this._lastShaoAnimNode) {
	// 		this._lastShaoAnimNode.removeFromParent();
	// 		this._lastShaoAnimNode = null;
	// 	}
	// }

	// onShaoStatusChange(event, respData: Game.ShaoResult) {
	// 	if(respData.state == GConstants.SHAOSTAT.SUCC) {
	// 		// 烧牌成功
	// 		let fromSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.fromUid);
	// 		let toSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.toUid);
	// 		this.shaoSuccess(fromSeat, toSeat);
	// 		return;
	// 	}

	// 	let toPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.toUid);
	// 	let fromPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.fromUid);
	// 	let otherPlayer = PlayerMgr.getInstance().findPlayerWithUserId(respData.otherUid);
	// 	if(fromPlayer && toPlayer && fromPlayer["preShaoStat"] && fromPlayer["preShaoStat"] == GConstants.SHAOSTAT.SUCC) {
	// 		if(respData.state == GConstants.SHAOSTAT.DEFAULT) {
	// 			let otherSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.otherUid);
	// 			if(!otherPlayer) {
	// 				otherSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.fromUid);
	// 			}
	// 			let toSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(respData.toUid);
				
	// 			this.shaoDefault(otherSeat, toSeat);
	// 		}
	// 	}
	// }

	// shaoSuccess(fromSeat, toSeat) {
	// 	this.removeLastShaoAnim();
	// }

	// shaoDefault(seatId, toSeat) {
	// 	this.removeLastShaoAnim();

	// 	if(seatId == toSeat) {
	// 		return;
	// 	}

	// 	this.scheduleOnce(() => {
	// 		EventManager.dispatch(DDZEvent.GAME_REMOVE_OUT_CARD_FIRE, toSeat);
	// 	}, 3.5);

	// 	let outFireAnim = new Node();
	// 	outFireAnim.layer = Layers.Enum.UI_2D;
		
	// 	let comp = outFireAnim.addComponent(OutFireAnimCtr);
	// 	comp.data = {
	// 		fromSeat: seatId,
	// 		toSeat
	// 	};
	// 	outFireAnim.parent = this.userNode;
	// 	// 播放音效
	// 	EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_OutShao);
	// }

	// onRefreshConGame(event, resp) {
	// 	if(!GCache.Desk.roomInfo) {
	// 		return;
	// 	}

	// 	let conInfo = GCache.Desk.roomInfo.contInfo;

	// 	this.conGameNode.active = conInfo.flag;

	// 	this.conGameNumSprite.spriteFrame = this.conGameNumSFList[conInfo.num];
	// }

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
                this.roomLevel.string = Utils.string_format("{0}   底注：{1}", roomInfo.play_mode_name, roomInfo.base_chip)
            }
        }
        
	}

	onPlayerExit(event, uid) {
		for (let seatId in this._nodePlayerList) {
			if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatId)) {
				seatId = Utils.number_valueOf(seatId, -1);
				if(isValid(this._nodePlayerList[seatId])) {
					let comp = this._nodePlayerList[seatId].getComponent(ddzUserPrefabCtr);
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

	// updatePiggyBankConfig(){
		// if(!GameSwitchConf.ShopFlag){
		// 	this.menuNode.getComponent(Sprite).spriteFrame = this.moreBtnSprite;
		// 	return;
		// }
        // let data = GCache.Activity.getPiggyBankConf();
        // if(data){
		// 	let statusRecord = GCache.User.getTodayLocalRecord("piggyBankStatusRecord", []);
		// 	let hasChange = statusRecord[0] != statusRecord[1];
        //     if(data.canReward() && !GCache.User.getTodayLocalRecord("hasClickMenuPiggyBank", false) && hasChange){
        //         this.menuNode.getComponent(Sprite).spriteFrame = this.piggyBankSprite;
        //     }else{
        //         this.menuNode.getComponent(Sprite).spriteFrame = this.moreBtnSprite;
        //     }
        // }
    // }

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

