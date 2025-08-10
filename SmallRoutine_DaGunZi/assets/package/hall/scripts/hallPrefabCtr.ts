
import { Color, Label, Node, ScrollView, Sprite, SpriteFrame, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { AppEvent } from '../../../config/AppEvent';
import { GameDefault } from '../../../config/GameConstant';
import { GameRes } from '../../../config/GameRes';
import { GameTxt } from '../../../config/GameTxt';
import { UIID } from '../../../config/UIConfig';
import SpriteFrameLoad from '../../../framework/gui/sprite/SpriteFrameLoad';
import { resLoader } from '../../../framework/loader/ResLoader';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Platform } from '../../../platform/Platform';
const { ccclass, property, menu } = _decorator;

/**
 * Name = hallSceneCtr
 * URL = db://assets/model/hall/hallSceneCtr.ts
 * Time = Sat Apr 02 2022 17:35:04 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *	
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('hallSceneCtr_prefab')

//方便编辑器识别的菜单项目
@menu('prefab/hall/hallScene')

export class hallSceneCtr extends BaseComponent {

	//打滚子图标
	@property(Node)
	contentNode: Node = null!;
	//头像节点
	@property(Node)
	headNode: Node = null!;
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
	nodeSignin: Node = null!;

	//快速场人数
	@property(Label)
	quickNum: Label = null!;

	//死棒场人数
	@property(Label)
	sibangNum: Label = null!;

	//一锅场人数
	@property(Label)
	yiguoNum: Label = null!;

	//ios银币显示节点
	@property(Node)
	coinNode: Node = null!;

	//银币背景显示节点
	@property(Node)
	coinBgNode: Node = null!;

	@property(Node)
	maskNode: Node = null!;
	//当前游戏ID
	_currowGameID = GameDefault.DAGUNZI
	//当前选中场次(tabid 当前写死)
	_currowLeaveTabID = null;

	constructor() {
		super();
	}
	onLoad() {
		EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC, GameRes.Audio_HallBg);
		// EventManager.dispatch(AppEvent.VIEW_UI_OPEN,UIID.NewUserGiftPrefab);
		this.preLoad();
		super.onLoad();
		this.onShowActivityButton()
		this.updateUserInfo();
		this.updatePlayerNum();
		this.autoReceiveBankrupMoney();
	}
	preLoad() {

	}
	/** override */
	protected onInitModuleEvent() {
		//用户信息更新
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateUserInfo)
		//限时礼包活动更新
		this.addModelListener(AppEvent.ACTIVITY_UPDATE_HOLIDAYSGIFTPACKAGE, this.onShowActivityButton)
		//更新签到配置
		this.addModelListener(AppEvent.ACTIVITY_UPDATE_SIGNIN_CONF, this.onShowActivityButton)
		//更新游戏人数
		this.addModelListener(AppEvent.HALL_UPDATE_GAME_LEVEL_PERSON, this.updatePlayerNum);
		//自动领取救济金
		this.addModelListener(AppEvent.HALL_RECEIVE_BANKRUP_MONEY, this.autoReceiveBankrupMoney);
	}

	onEnable() {
		this.maskNode.active = true;
		this.addScheduler(1, () => {
			this.maskNode.active = false
		})


	}
	//显示按钮状态
	onShowActivityButton(event: string = null) {
		this.nodeHolidaysGift.active = GCache.Activity.checkHaveHolidaysGiftPackage()
		this.nodeSignin.active = GCache.Activity.checkHaveSignin()
	}


	start() {
		this.reqQueneList()
		this.onTouch();
		this.gameScrollView();
	};

	reqQueneList() {
		//请求游戏房间信息
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, this._currowGameID)
		//请求游戏场次房间人数
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_PERSON_COUNT, this._currowGameID)
		//请求在线人数
		EventManager.dispatch(AppEvent.NET_REQ_ONLINE_PERSON)
	}
	//自动领取救济金
	autoReceiveBankrupMoney(event = null) {
		console.log("大厅 领取救济金 是否满足:", GCache.BankrupData.isMineBankrupt(), GCache.BankrupData.isBankruptRewardRemain());
		if (GCache.BankrupData.isMineBankrupt() && GCache.BankrupData.isBankruptRewardRemain()) {
			//领取救济金
			EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT, { to: "HALL" });
		}
	}

	onClick(e: any, custom: string) {
		this.clickEffect();
		if (custom == "quickStart") {   //快速开始
			EventManager.dispatch(AppEvent.HALL_QUICK_START, this._currowGameID);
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
		else if (custom == "setting") {//设置
			EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.SettingPrefab);

		} else if (custom == "signin") {//签到
			EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.SigninPrefab);
		}
	}

	onNoticeClick(event) {
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.NoticePrefab);
	}

	onRoomClick(e: any, custom: string) {
		this.clickEffect();
		if (custom == "quick") {  //快速场
			this._currowLeaveTabID = 0
			this.gotoGameLeave()

		} else if (custom == "sibang") {//死棒场
			this._currowLeaveTabID = 2
			this.gotoGameLeave()

		} else if (custom == "yiguo") {//一锅场
			this._currowLeaveTabID = 1
			this.gotoGameLeave()
		}
	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GameRes.Audio_Button_Click);
	}

	//前往单个场次
	gotoGameLeave() {
		if (GCache.HGame.getGameConfigByGameID(this._currowGameID) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_game_not_have })
			return
		}
		if (GCache.HGame.getGameLevelRule(this._currowGameID, this._currowLeaveTabID) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_leave_not_have })
			return
		}

		let param = {
			game_id: this._currowGameID,
			tab_id: this._currowLeaveTabID
		}
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.DgzPrefab, param);
		this.maskNode.active = true;
		let timeout = this.addScheduler(1, () => {
			this.stopScheduler(timeout);
			if (this.node && this.node.isValid == true) {
				this.maskNode.active = false;
			}
		})
	}

	onTouch() {  //开启游戏选择按钮的监听
		for (let child of this.contentNode.children) {
			let colorNode = child.getComponent(Sprite);
			let gameNode = child.getComponentInChildren(Sprite).getComponent(Sprite);
			child.on(Node.EventType.TOUCH_START, () => {
				child.setScale(0.9, 0.9, 0.9);
				colorNode.color = new Color(136, 136, 136);
				gameNode.color = new Color(136, 136, 136);
			})
			child.on(Node.EventType.TOUCH_MOVE, () => {
				child.setScale(0.9, 0.9, 0.9);
				colorNode.color = new Color(136, 136, 136);
				gameNode.color = new Color(136, 136, 136);
			})
			child.on(Node.EventType.TOUCH_END, () => {
				child.setScale(1, 1, 1);
				colorNode.color = new Color(255, 255, 255);
				gameNode.color = new Color(255, 255, 255);
			})
			child.on(Node.EventType.TOUCH_CANCEL, () => {
				child.setScale(1, 1, 1);
				colorNode.color = new Color(255, 255, 255);
				gameNode.color = new Color(255, 255, 255);
			})
		}

	}

	gameScrollView() {//限制滚动，子游戏数量大于等于4个才能滚动
		let scrollViewNode = this.node.getChildByName("selectGame");
		let contentNode = scrollViewNode.getChildByName("view").getChildByName("content");
		let gameNum = contentNode.children.length;
		if (gameNum <= 4) {
			scrollViewNode.getComponent(ScrollView).enabled = false;
		} else {
			scrollViewNode.getComponent(ScrollView).enabled = true;
		}

	}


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

	//更新大厅场次人数
	updatePlayerNum() {
		let gameAllLevelList = GCache.HGame.getServerGameLevelTabListByGameID(this._currowGameID);
		let resList = {}
		if (gameAllLevelList == null) {
			return;
		}
		for (let index in gameAllLevelList) {
			if (Object.prototype.hasOwnProperty.call(gameAllLevelList, index)) {
				let oneLevel = gameAllLevelList[index];
				let levelTabID = oneLevel["tab_id"]
				if (levelTabID != null) {
					resList[levelTabID] = 0
					let roomList = oneLevel["data"]
					if (roomList) {
						for (let levelID in roomList) {
							if (Object.prototype.hasOwnProperty.call(roomList, levelID)) {
								let oneRoomInfo = roomList[levelID]
								let num = GCache.HGame.getServerGameLevelRoomPersonNum(this._currowGameID, oneRoomInfo["level"])
								resList[levelTabID] = resList[levelTabID] + num
							}
						}
					}
				}
			}
		}
		this.quickNum.string = `${GameTxt.hall_level_online_cnt}${resList[0] || 0}`;
		this.sibangNum.string = `${GameTxt.hall_level_online_cnt}${resList[2] || 0}`;
		this.yiguoNum.string = `${GameTxt.hall_level_online_cnt}${resList[1] || 0}`;


	}


	//联系客服事件监听
	onClickKefu(event: Event) {
		Platform.openCustomerServiceConversation();
	}

	quickStart() {
		EventManager.dispatch(AppEvent.HALL_QUICK_START);
	}




	//销毁
	onDestroy() {
		super.onDestroy();
	};


}