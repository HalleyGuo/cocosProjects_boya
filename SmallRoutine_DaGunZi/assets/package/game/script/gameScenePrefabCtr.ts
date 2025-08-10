
import { Label, Node, Prefab, SpriteAtlas, Vec3, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { SystemConf } from '../../../config/GameConfig';
import { UIConfigData } from '../../../config/UIConfig';
import { inf_LayerType } from '../../../framework/InterfaceDefines';
import { LayerManager } from '../../../framework/layer/LayerManager';
import { LayerPopUp } from '../../../framework/layer/LayerPopup';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Platform } from '../../../platform/Platform';
import { Player } from '../cache/Player';
import { DGZConstant } from '../common/DGZConstant';
import { DGZController } from '../common/DGZController';
import { DGZEvent } from '../common/DGZEvent';
import { DGZRes, DGZUIConfig } from '../common/DGZRes';
import { DGZTxt } from '../common/DGZTxt';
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
@menu('prefab/game_dgz/gameScenePrefabCtr')


export class gameScenePrefabCtr extends BaseComponent {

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

	//Logo
	@property(Node)
	nodeLogo: Node = null!;
	//牌桌配置信息
	@property(Node)
	imgDeskBg: Node = null!;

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
		console.log("==============打滚子游戏场景初始化========")
		this.initModules();
	}
	//加载初始化
	initModules() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		this.preLoaderRes();
		DGZController.init();
	}
	//预加载
	preLoaderRes() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab);
		//玩家头像
		this.getPreLoaderRes(DGZRes.Prefab_GameUserHead.bundle, DGZRes.Prefab_GameUserHead.path, Prefab);
		//菜单
		this.getPreLoaderRes(DGZRes.Prefab_GameMenu.bundle, DGZRes.Prefab_GameMenu.path, Prefab);
		//操作界面
		this.getPreLoaderRes(DGZRes.Prefab_GameOperation.bundle, DGZRes.Prefab_GameOperation.path, Prefab);
		//牌局信息
		this.getPreLoaderRes(DGZRes.Prefab_GameInfoPanel.bundle, DGZRes.Prefab_GameInfoPanel.path, Prefab);
		//牌桌提示
		this.getPreLoaderRes(DGZRes.Prefab_GameOperationTips.bundle, DGZRes.Prefab_GameOperationTips.path, Prefab);
		//时间电量显示
		this.getPreLoaderRes(DGZRes.Prefab_GameTime.bundle, DGZRes.Prefab_GameTime.path, Prefab);
		//游戏提示
		this.getPreLoaderRes(DGZRes.Atlas_Game_Desk_Tips.bundle, DGZRes.Atlas_Game_Desk_Tips.path, SpriteAtlas)
		//游戏闹钟
		this.getPreLoaderRes(DGZRes.Prefab_GameClock.bundle, DGZRes.Prefab_GameClock.path, Prefab);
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

	}
	/**模块事件定义 */
	protected onInitModuleEvent() {
		//打开二级弹窗
		this.addModelListener(DGZEvent.GAME_OPEN_POPUP, this.onOpenPopUp)
		//关闭二级弹窗
		this.addModelListener(DGZEvent.GAME_CLOSE_POPUP, this.onClosePopUp)

		//玩家进入房间
		this.addModelListener(DGZEvent.GAME_PLAYER_INTO, this.onPlayerList)
		//显示操作按钮
		this.addModelListener(DGZEvent.GAME_OPTION_SHOW, this.onOptShowCallbck)
		//显示牌桌提示
		this.addModelListener(DGZEvent.GAME_OPT_TIPS_SHOW, this.onOptTipsShow)

		//显示上轮出牌界面
		this.addModelListener(DGZEvent.GAME_VIEW_LAST_OUT_CARD_SHOW, this.showLastOutCardView)
		//显示结算界面
		this.addModelListener(DGZEvent.GAME_DO_OVER, this.showGameOverRound)
		//显示闹钟
		this.addModelListener(DGZEvent.GAME_VIEW_CLOCK_SHOW, this.showClock)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(DGZEvent.GAME_USER_AI_CHANGE, this.updateRobot)

	}

	onLoad() {
		LayerManager.updateConfig(DGZUIConfig);
		EventManager.dispatch(DGZEvent.SYS_PLAY_MUSIC, DGZRes.Music_BG);
		DGZController.getInstance().onViewLoad();
		this.AdaptiveUI()
		this.initUINode()
		this.updateDeskInfo(true);
		this.showInfoPanel();
		this.showClock();
		this.updateMenuVisible(false);


	};

	start() {
		DGZController.getInstance().onViewStart();
	};

	//点击取消托管
	onClickCancelTuoguan(e: Event) {
		if (GCache.Desk.mySelfPlayer.isAI == false) {
			this.updateRobot();
		}
		EventManager.dispatch(DGZEvent.NET_REQ_GAME_USER_AI, 0);
	}

	//刷新托管状态
	updateRobot(event = null, data = null) {
		if (!this.tuoguanMask || this.tuoguanMask.isValid == false) {
			return;
		}
		this.tuoguanMask.active = GCache.Desk.mySelfPlayer.isAI;
		if (GCache.Desk.mySelfPlayer.isAI == false) {
			let optSeatid = GCache.Desk.curOptSeat;
			if (optSeatid != GCache.Desk.mySelfPlayer.seatID) {
				return;
			}
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_CHUPAI_ERROR);
		}
	}

	//空余背景点击落牌
	onClickBtnMask() {
		if (GCache.Desk && GCache.Desk.getGameStates() == DGZConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS && !GCache.Desk.mySelfPlayer.isAI) {
			//toui:刷新手牌为未选中
			EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
		}
	}

	//显示牌桌提示
	onOptTipsShow(event, param, seatid = null, num = null, isReload: boolean = false) {
		if (!this.deskTipsNode || this.deskTipsNode.isValid == false) {
			return;
		}
		let len = this.deskTipsNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(DGZRes.Prefab_GameOperationTips.bundle, DGZRes.Prefab_GameOperationTips.path, Prefab, (res) => {
				this.deskTipsNode.addChild(res);
				let comp = res.getComponent("operationTipPrefabCtr");
				comp.updateView(param, seatid, num);
			})
		} else {
			let tipsNode: any = this.deskTipsNode.getChildByName("operationTipPrefab");
			if (!tipsNode || tipsNode.isValid == false) {
				this.onOptTipsShow(event, param, seatid, num, true);
				return;
			}
			let comp = tipsNode.getComponent("operationTipPrefabCtr");
			comp.updateView(param, seatid, num);
		}
	}

	//打开二级弹窗
	onOpenPopUp(event, UIID, Data, callbacks = null) {
		if (UIID && (DGZUIConfig[UIID] || UIConfigData[UIID])) {
			if (!LayerManager.has(UIID, this._nodePopUp) && !LayerManager.isLoading(UIID, this._nodePopUp)) {
				EventManager.dispatch(DGZEvent.VIEW_UI_OPEN, UIID, Data, callbacks, false, this._nodePopUp);
			}
		}
	}
	//关闭二级弹窗
	onClosePopUp(event, UIID) {
		if (UIID && (DGZUIConfig[UIID] || UIConfigData[UIID])) {
			let layerConf = DGZUIConfig[UIID] || UIConfigData[UIID]
			LayerManager.clear(layerConf?.layer, true, this._nodePopUp)
		}
	}
	//显示上轮出牌界面
	showLastOutCardView(event, param, isReload: boolean = false) {
		let len = this.lastOutCardViewNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(DGZRes.Prefab_GameLastCard.bundle, DGZRes.Prefab_GameLastCard.path, Prefab, (res) => {
				this.lastOutCardViewNode.addChild(res);
				res.active = (isReload == true);
			})
		} else {
			let node: any = this.lastOutCardViewNode.getChildByName("lastCardPrefab");
			if (!node || node.isValid == false) {
				this.showLastOutCardView(event, param, true);
				return;
			}
			let comp = node.getComponent("lastCardPrefabCtr");
			comp.showView();
		}
	}

	//显示结算界面
	showGameOverRound(event, param) {
		LayerManager.clear(null, true, this._nodePopUp);
		this.getPreLoaderRes(DGZRes.Prefab_GameOverRound.bundle, DGZRes.Prefab_GameOverRound.path, Prefab, (node) => {
			let comp = node.getComponent("gameOverPrefabCtr");
			comp.setGameOverData(param);
			this.popupNode.addChild(node);
		})
	}

	//生成闹钟
	showClock(event = null, param = null, isReload: boolean = false) {
		let len = this.clockNode.children.length;
		if (len == 0 || isReload == true) {
			this.getPreLoaderRes(DGZRes.Prefab_GameClock.bundle, DGZRes.Prefab_GameClock.path, Prefab, (node) => {
				this._nodeClockView = node;
				this.clockNode.addChild(this._nodeClockView);
				if (param) {
					if (param.pos) {
						this._nodeClockView.position = param.pos;
					} else {
						this.setClockPos(this._nodeClockView, param.seatid);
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
					this.setClockPos(this._nodeClockView, param.seatid)
				}
			}
			this._nodeClockView.active = true;
		}
	}

	// 设置闹钟位置
	setClockPos(node, seatid) {
		let pos = {
			[0]: new Vec3(-350, -50, 0),
			[1]: new Vec3(350, 50, 0),
			[2]: new Vec3(200, 250, 0),
			[3]: new Vec3(-350, 50, 0)
		}
		if (Utils.isNull(seatid) || !pos[seatid]) {
			return;
		}
		node.position = pos[seatid];
	}

	clickEffect() {
		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Button_Click);
	}

	onMenuClick(e: Event) {
		this.clickEffect();
		this.getPreLoaderRes(DGZRes.Prefab_GameMenu.bundle, DGZRes.Prefab_GameMenu.path, Prefab, (node) => {
			this.popupNode.addChild(node);
		})
	}

	//收到消息:用户进入房间(更新房间所有玩家)
	onPlayerList(event, mid) {
		let playerList = GCache.Desk.getPlayerSortSeat();
		Utils.dump(playerList, "当前房间内所有人")
		if (playerList.length > 0) {
			//预加载牌
			EventManager.dispatch(DGZEvent.GAME_PRELOAD_CARD)

			let updateIDList = {};
			for (let i = 0; i < playerList.length; i++) {
				let player: Player = playerList[i];
				updateIDList[player.seatID] = true;

				if (this._nodePlayerList[player.seatID] && this._nodePlayerList[player.seatID].isValid) {
					let commp = this._nodePlayerList[player.seatID].getComponent("userPrefabCtr")
					if (commp) {
						commp.updatePlayer(player.mid)
					}
				} else {
					this.getPreLoaderRes(DGZRes.Prefab_GameUserHead.bundle, DGZRes.Prefab_GameUserHead.path, Prefab, (node) => {
						this.userNode.addChild(node);
						this._nodePlayerList[player.seatID] = node;
						let commp = node.getComponent("userPrefabCtr")
						if (commp) {
							commp.updatePlayer(player.mid)
						}
					})
				}
			}
			for (let seatid in this._nodePlayerList) {
				if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatid)) {
					seatid = Utils.number_valueOf(seatid, -1);
					if (updateIDList[seatid] != true) {
						if (this._nodePlayerList[seatid]?.destroy) {
							this._nodePlayerList[seatid].destroy();
						}
						this._nodePlayerList[seatid] = null;
					};
				}
			}
			if (this.isUILoding == true && GCache.User.LoginRoomState == true) {
				this.updateDeskInfo();
				this.timeInfo();
				this.updateMenuVisible(true);
				EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_PANE_SHOW);
				this.isUILoding = false;
			}

		} else {
			for (let seatid in this._nodePlayerList) {
				if (Object.prototype.hasOwnProperty.call(this._nodePlayerList, seatid)) {
					seatid = Utils.number_valueOf(seatid, -1);
					if (this._nodePlayerList[seatid]?.destroy) {
						this._nodePlayerList[seatid].destroy();
					}
					this._nodePlayerList[seatid] = null;
				}
			}
			this._nodePlayerList = {};
			EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_PANE_SHOW, false);
		}
		this.imgDeskBg.active = true;
	}

	//更新牌桌配置信息
	updateDeskInfo(isInit = false) {
		let node_roomType = this.imgDeskBg.getChildByName("lable_deskinfo_1")
		let node_gameType = this.imgDeskBg.getChildByName("lable_deskinfo_2")
		if (isInit) {
			node_roomType.getComponent(Label).string = "";
			node_gameType.getComponent(Label).string = "";
			return;
		}
		let canExit = GCache.Desk.canExitRound
		let isHuoBang = GCache.Desk.isHuoBang

		let room_type_txt = ""
		let game_type_txt = ""
		if (canExit) {
			room_type_txt = DGZTxt.desk_rule_yijuketui;
		} else {
			room_type_txt = DGZTxt.desk_rule_damanyiguo;
		}
		if (isHuoBang) {
			game_type_txt = DGZTxt.desk_rule_huobangjingong;
		} else {
			game_type_txt = DGZTxt.desk_rule_sibangjingong;
		}
		if (GCache.Desk.isInMatchRoom()) {
			room_type_txt = DGZTxt.desk_rule_bisaichang;
			game_type_txt = DGZTxt.desk_rule_huobangjingong;
		}

		node_roomType.getComponent(Label).string = room_type_txt;
		node_gameType.getComponent(Label).string = game_type_txt;

	}

	//菜单按钮显示隐藏
	updateMenuVisible(state: boolean = false) {
		this.menuNode.active = state;

	}

	//显示操作按钮
	onOptShowCallbck(event, state, data = null) {
		let isTrueOpt = false;
		switch (state) {
			case DGZConstant.OPT_STATE.START_MATCHING://匹配中
			case DGZConstant.OPT_STATE.START_READY://准备
			case DGZConstant.OPT_STATE.REFRESH_READY://刷新准备
			case DGZConstant.OPT_STATE.START_LIANGZHU://亮主
			case DGZConstant.OPT_STATE.START_KOUDI://扣底
			case DGZConstant.OPT_STATE.START_KOUWANG://扣王
			case DGZConstant.OPT_STATE.START_REKOUWANG://扣王确认
			case DGZConstant.OPT_STATE.START_CHUPAI://出牌
			case DGZConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
			case DGZConstant.OPT_STATE.START_QIANGZHU://抢主
			case DGZConstant.OPT_STATE.START_TRIBUTE://进贡
			case DGZConstant.OPT_STATE.START_EAT_TRIBUTE://反贡
			case DGZConstant.OPT_STATE.START_GAIZHU://改主
				isTrueOpt = true
				break;
			default:
				break;
		}
		if (!isTrueOpt) {
			return
		}

		if (!this._nodeOptView) {
			this.getPreLoaderRes(DGZRes.Prefab_GameOperation.bundle, DGZRes.Prefab_GameOperation.path, Prefab, (res) => {
				this._nodeOptView = res;
				if (this.node) {
					this.operationNode.addChild(this._nodeOptView);
				}
				this._nodeOptView.getComponent("operationPrefabCtr").setCurState(state, data);

			})
		} else {
			this._nodeOptView.getComponent("operationPrefabCtr").setCurState(state, data);
		}

	}

	//显示牌局信息界面
	showInfoPanel() {
		this.getPreLoaderRes(DGZRes.Prefab_GameInfoPanel.bundle, DGZRes.Prefab_GameInfoPanel.path, Prefab, (node) => {
			this.infoPanelNode.addChild(node);
		})
	}

	timeInfo() {
		//时间电量显示
		this.getPreLoaderRes(DGZRes.Prefab_GameTime.bundle, DGZRes.Prefab_GameTime.path, Prefab, (node) => {
			this.timeInfoNode.addChild(node);
			console.log(node.position, node, "")
		})
	}



	//销毁
	onDestroy() {
		DGZController.getInstance().onViewDestroy();
		DGZController.getInstance().clear();
	};

}

