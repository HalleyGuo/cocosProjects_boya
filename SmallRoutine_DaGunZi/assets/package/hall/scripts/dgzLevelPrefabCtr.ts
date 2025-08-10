
import { Button, Color, EventTouch, instantiate, Label, Node, ScrollView, Sprite, SpriteFrame, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { AppEvent } from '../../../config/AppEvent';
import { GameRes } from '../../../config/GameRes';
import { GameTxt } from '../../../config/GameTxt';
import { UIID } from '../../../config/UIConfig';
import SpriteFrameLoad from '../../../framework/gui/sprite/SpriteFrameLoad';
import { DelegateComponent } from '../../../framework/layer/DelegateComponent';
import { resLoader } from '../../../framework/loader/ResLoader';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Platform } from '../../../platform/Platform';
const { ccclass, property, menu } = _decorator;

/**
 * Name = prefab_dgz
 * URL = db://assets/resources/prefab/prefab_dgz.ts
 * Time = Thu Apr 07 2022 11:24:34 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('prefab_dgz')
//方便编辑器识别的菜单项目
@menu('prefab/hall/game_dgz')

export class prefab_dgz extends BaseComponent {

	@property(Node)
	headNode: Node = null!;
	//房间父节点
	@property(Node)
	contentNode: Node = null!;

	//快速场房间节点
	@property(Node)
	itemNode: Node = null!;

	//银币数量
	@property(Label)
	coinLabel: Label = null!;
	//用户名称
	@property(Label)
	userName: Label = null!;

	//限时折扣
	@property(Node)
	nodeHolidaysGift: Node = null!;

	//限时折扣
	@property(Node)
	nodeLogo: Node = null!;

	//ios银币显示节点
	@property(Node)
	coinNode: Node = null!;

	//银币背景显示节点
	@property(Node)
	coinBgNode: Node = null!;

	//当前游戏ID
	_currowGameID = null
	//当前选中场次(tabid 当前写死)
	_currowLeaveTabID = null;
	//当前选中房间
	_currowLeaveRoomID = null;
	//当前房间列表信息
	_currowLeaveData = null;

	/** override */
	protected onInitModuleEvent() {
		//用户信息更新
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateUserInfo)
		//房间列表信息有更新
		this.addModelListener(AppEvent.HALL_UPDATE_GAME_LEVEL_TAB, this.updateLeaveRoom)
		//场次人数有更新
		this.addModelListener(AppEvent.HALL_UPDATE_GAME_LEVEL_PERSON, this.updateLeaveRoom)
	}

	onLoad() {
		this.contentNode.active = false;
		this.preloadData()
		this.updateLeaveRoom()
		this.addScheduler(0.5, function () {
			this.stopAllScheduler;
			this.contentNode.active = true;
		})
		this.logoChange(this._currowLeaveTabID);
		this.updateUserInfo()

	};
	//提前加载数据
	preloadData() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._currowGameID = param["game_id"]
				this._currowLeaveTabID = param["tab_id"]
			}
		}
		if (this._currowGameID != null) {
			//请求游戏房间信息
			EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, this._currowGameID)
			//请求游戏场次人数
			EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_PERSON_COUNT, this._currowGameID)

		}

	}
	//更新场次界面
	updateLeaveRoom() {
		this._currowLeaveData = GCache.HGame.getGameLevelTabInfo(this._currowGameID, this._currowLeaveTabID)
		let levelData = GCache.HGame.getGameLevelRoomSortList(this._currowGameID, this._currowLeaveTabID)
		this.contentNode.removeAllChildren();

		for (let index = 0; index < levelData.length; index++) {
			let node = instantiate(this.itemNode);

			this.onRoomClickTouch(node);
			node.getComponent(Button).clickEvents[0].customEventData = levelData[index].level;
			//防作弊标识显示
			if (levelData[index].anti_cheating == 1) {
				node.getChildByName("choiceLevel_antiCheating").active = true;
			} else if (levelData[index].anti_cheating == 0) {
				node.getChildByName("choiceLevel_antiCheating").active = false;
			}
			//房间背景图图片加载
			if (Utils.string_isEmpty(levelData[index].icon) == false) {
				let self = this;
				resLoader.loadRemote(levelData[index].icon, { ext: '.jpg' }, (err, imageAsset) => {
					if (!imageAsset) { //资源可能还在加载中
						return
					}
					if (!self.node || self.node.isValid == false) {
						return;
					}
					let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
					if (spriteFrame) {
						node.getComponent(Sprite).spriteFrame = spriteFrame;
					}
				})
			}

			//房间底注
			let anteLayer = node.getChildByName("anteLayer")
			anteLayer.getComponentInChildren(Label).string = levelData[index].base_chip;

			//房间人数
			let playerNumLabel = node.getChildByName("playerNumLabel")
			playerNumLabel.getComponent(Label).string = `${GCache.HGame.getServerGameLevelRoomPersonNum(this._currowGameID, levelData[index].level)}人`;
			setTimeout(() => {
				anteLayer.active = true;
				playerNumLabel.active = true;
			}, 0);
			this.contentNode.addChild(node);
		}

	}

	start() {
		this.levelScrollView();
	};
	//更新用户头像
	updateUserHead() {
		let userSex = GCache.User.getUserSex();
		let node = this.headNode.getComponent(SpriteFrameLoad);
		let headArray = GCache.User.getUserHeadArray();

		if (userSex == 2) {
			node.reloadRes(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
		} else {
			node.reloadRes(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
		}
		if (headArray && headArray.s != "") {
			let self = this;
			resLoader.loadRemote(headArray.s, { ext: '.jpg' }, (err, imageAsset) => {
				if (!imageAsset) { //资源可能还在加载中
					return
				}
				if (!self.node || self.node.isValid == false) {
					return;
				}
				this.headNode.removeAllChildren();
				let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
				if (spriteFrame) {
					this.headNode.getComponent(Sprite).spriteFrame = spriteFrame;
				}
			})
		}
	}
	//更新用户信息
	updateUserInfo() {
		if (Platform.isCanPay()) {
			this.coinNode.active = false;
			this.getPreLoaderRes(GameRes.Picture_Hall_Coin_bg.bundle, GameRes.Picture_Hall_Coin_bg.path, SpriteFrame, (res) => {
				this.coinBgNode.getComponent(Sprite).spriteFrame = res;
			})
		} else {
			this.coinNode.active = true;
		}
		this.coinLabel.string = Utils.string_matchStr(GCache.User.getUserMoneyByID(0));
		let maxLen = 6;
		let name = GCache.User.getUserName();
		if (Utils.string_isAllOneBytes(name)) {
			maxLen = 10;
		}
		this.userName.string = Utils.string_subString(name, maxLen, false, "");
		this.updateUserHead();
	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GameRes.Audio_Button_Click);
	}

	onClick(e: any, custom: string) {
		this.clickEffect();
		if (custom == "return") {  //销毁预制体
			EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.DgzPrefab);
		}
		else if (custom == "personalCenter") {  //打开个人中心
			EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.PlayerInfoCenter);
		}
		else if (custom == "limitGift") {//打开限时折扣界面
			if (Platform.isCanPay() == false) {
				return false;
			}
			if (GCache.Activity.checkHaveHolidaysGiftPackage() == false) {
				this.nodeHolidaysGift.active = false
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.activity_outtime })
				return
			}
			EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.LimitGiftPrefab);

		}
	}

	//进入房间的点击事件
	onGameChoiceClick(event: EventTouch, custom: string) {
		let levelData = GCache.HGame.getGameLevelRoomSortList(this._currowGameID, this._currowLeaveTabID);
		Utils.dump(levelData)
		for (let index = 0; index < levelData.length; index++) {
			if (custom == levelData[index].level) {
				this._currowLeaveRoomID = levelData[index].level;
				let min = levelData[index].min_money;
				let max = levelData[index].max_money;
				let moneyId = Utils.number_valueOf(levelData[index]["base_chip_type"])
				this.intoGameScene(min, max, moneyId);
				console.log(min, max, GCache.User.getUserMoneyByID(moneyId))
			}
		}
	}


	//显示折扣活动界面
	showLimitGift() {
		if (GCache.Activity.checkHaveHolidaysGiftPackage() == false) {
			this.nodeHolidaysGift.active = false
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_money_not_enough })
			return
		}
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.LimitGiftPrefab);
	}

	intoGameScene(min: number, max: number, moneyId) {//进入游戏场景前先判断是否有足够的钱
		let userGold = GCache.User.getUserMoneyByID(moneyId);
		if (max == -1) {//一锅场、高级场，无上限
			if (userGold < min) {
				this.showLimitGift()
			}
			else if (userGold >= min) {
				EventManager.dispatch(AppEvent.HALL_INTO_GAME, this._currowGameID, this._currowLeaveRoomID);
			}
		} else {
			if (userGold < min) {
				// if (userGold == 0) {
				// 	alert("破产了 弹出破产界面");
				// 	GameRoomHelper.checkIsBankruptAfterGameOver();
				// }
				this.showLimitGift()
			}
			else if (userGold >= min && userGold < max) {
				EventManager.dispatch(AppEvent.HALL_INTO_GAME, this._currowGameID, this._currowLeaveRoomID);
			}
			else if (userGold > max) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_goto_game_too_money })
			}
		}

	}

	onRoomClickTouch(node: Node) {  //开启按钮监听
		let choiceNode = node.getComponent(Sprite);
		let cheatNode = node.getChildByName("choiceLevel_antiCheating").getComponent(Sprite);
		let anteLayer = node.getChildByName("anteLayer");
		node.on(Node.EventType.TOUCH_START, () => {
			this.changeColor(choiceNode, cheatNode, node, anteLayer, 100);
		})
		node.on(Node.EventType.TOUCH_END, () => {
			this.changeColor(choiceNode, cheatNode, node, anteLayer, 255);
		})
		node.on(Node.EventType.TOUCH_CANCEL, () => {
			this.changeColor(choiceNode, cheatNode, node, anteLayer, 255);

		})


	}

	//选中房间的颜色修改
	changeColor(choiceNode: any, cheatNode: any, roomNode: any, anteLayer: any, color: number) {
		choiceNode.color = new Color(color, color, color);
		cheatNode.color = new Color(color, color, color);
		anteLayer.getChildByName("baseChip").getComponent(Sprite).color = new Color(color, color, color);
		for (let node of roomNode.children) {
			if (node.getComponent(Label) && color == 100) {
				node.getComponent(Label).color = new Color(color, color, color);
				anteLayer.getChildByName("num").getComponent(Label).color = new Color(100, 45, 0);
			} else if (node.getComponent(Label) && color == 255) {
				node.getComponent(Label).color = new Color(180, 124, 124);
				anteLayer.getChildByName("num").getComponent(Label).color = new Color(205, 90, 0);
			}
		}
	}

	//固定滚动视图，如果房间数量小于或等于4，则不可以滚动；数量大于4则可以滚动
	levelScrollView() {
		let scrollViewNode = this.node.getChildByName("levelView");
		let gameNum = this.contentNode.children.length;
		if (gameNum <= 4) {
			scrollViewNode.getComponent(ScrollView).enabled = false;
		} else {
			scrollViewNode.getComponent(ScrollView).enabled = true;
		}
	}

	//修改场次logo图标
	logoChange(value: number) {
		let nodeComp = this.nodeLogo.getComponent(SpriteFrameLoad);
		if (value == 0) {
			nodeComp.reloadRes(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_Hall_quick_logo.path);
		} else if (value == 2) {
			nodeComp.reloadRes(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_Hall_sibang_logo.path);
		} else if (value == 1) {
			nodeComp.reloadRes(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_Hall_yiguo_logo.path);
		}

	}

	//快速开始
	quickStart() {
		EventManager.dispatch(AppEvent.HALL_QUICK_START, this._currowGameID);
	}

}

