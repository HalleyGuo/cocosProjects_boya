import { Button, Color, EventTouch, Node, Sprite, SpriteAtlas, Vec3, _decorator, tween } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZRes } from './common/DGZRes';

const { ccclass, property, menu } = _decorator;

/**
 * Name = cardPrefabCtr
 * URL = db://assets/package/game/script/cardPrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

//牌的花色-大
let BIGDECOR = {
	[1]: "squareBig",//方块
	[2]: "plumBig",//梅花
	[3]: "heartBig",//红桃
	[4]: "spadeBig",//黑桃
}
//牌的花色-小
let SMALLDECOR = {
	[1]: "squareSmall",//方块
	[2]: "plumSmall",//梅花
	[3]: "heartSmall",//红桃
	[4]: "spadeSmall",//黑桃
}

let OTHERDECORBLACK = {
	[11]: "jblack",
	[12]: "qblack",
	[13]: "kblack",
}

let OTHERDECORRED = {
	[11]: "jred",
	[12]: "qred",
	[13]: "kred",
}


@ccclass('cardPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/cardPrefabCtr')
export class cardPrefabCtr extends BaseComponent {

	//扑克牌节点
	@property(Node)
	cardNode: Node = null!;

	//扑克数字
	@property(Node)
	numNode: Node = null!;

	//扑克花色-大
	@property(Node)
	decorBigNode: Node = null!;

	//扑克花色-小
	@property(Node)
	decorSmallNode: Node = null!;

	//扑克星标节点
	@property(Node)
	cardStarNode: Node = null!;

	//扑克底牌节点
	@property(Node)
	cardBottomNode: Node = null!;

	//扑克牌背节点
	@property(Node)
	cardBackNode: Node = null!;

	//打牌最大节点
	@property(Node)
	outputMaxNode: Node = null!;

	//扑克牌
	@property(SpriteAtlas)
	cardeAtlas: SpriteAtlas;

	/** 当前牌花色和值 */
	_cardMap = null;
	/** 是否是灰色 */
	_isGrayColor: boolean = false;
	/** 是否可点击 */
	_isCanClick: boolean = false;
	/** 是否为主牌 */
	_isMainCard: boolean = false;
	/** 是否可以显示主牌标识 */
	_isMainCardCanShow: boolean = true;
	/** 是否被选中 */
	_isChoice: boolean = false;
	/** 是否有大王（可亮主） */
	_haveBigJoker: boolean = false;
	/** 是否有小王 */
	_haveSmallJoker: boolean = false;
	/** 是否为牌背 */
	_isCardBlack: boolean = false;
	/** 牌大小 */
	cardNumber: number = null;
	/** 牌花色 */
	cardColor: number = null;
	/** 点击回调代理 */
	_delegateCallback: Function = null;
	/** 选中或不选回调 */
	_delegateChooseCallback: Function = null;
	/** 初始牌颜色 */
	initColor: Color = new Color(255, 255, 255);
	/** 初始牌颜色 */
	clickColor: Color = new Color(125, 125, 125);
	/** 初始牌颜色 */
	baseChipColor: Color = new Color(125, 125, 125);

	//初始的纵轴坐标位置
	initPositionY = 0;
	//索引(下标)
	index: number = -1;
	//选中的偏移Y
	cardMoveY = 45;


	/**override */
	onInitModuleEvent() {

	}
	/** 设置牌牌值 */
	set cardMap(cardMapArray) {
		this._cardMap = cardMapArray;
		this.cardColor = this._cardMap ? this._cardMap[0] : null;
		this.cardNumber = this._cardMap ? this._cardMap[1] : null;
	}
	/** 获取牌值 */
	get cardMap() {
		return this._cardMap;
	}
	/** 设置点击回调 */
	set DelegateClickCallback(callback) {
		this._delegateCallback = callback;
		if (this.cardNode) {
			this.cardNode.getComponent(Button).enabled = (this._delegateCallback == null || this._delegateCallback == undefined);
		}
	}
	/** 获取点击回调 */
	get DelegateClickCallback() {
		return this._delegateCallback;
	}
	/** 设置状态改变回调 */
	set DelegateChooseCallback(callback) {
		this._delegateChooseCallback = callback;
	}
	/** 获取状态改变回调 */
	get DelegateChooseCallback() {
		return this._delegateChooseCallback;
	}

	/** 设置主牌是否可见 */
	set updateMainCardEnable(isShow: boolean) {
		this._isMainCardCanShow = isShow || false
		this.showMainCardEnable();
	}
	/** 获取当前主牌是否可见 */
	get updateMainCardEnable(): boolean {
		return this._isMainCardCanShow;
	}
	/** 获取当前节点位置坐标 */
	get currowPos(): Vec3 {
		return this.node.position;
	}
	/** 获取当前节点位置坐标 */
	get isCanClick(): boolean {
		return this._isCanClick;
	}
	/**设置牌是否可点击*/
	set isCanClick(param: boolean) {
		this._isCanClick = param;
		this.updateCanClick();
	}
	/** 是否大王 */
	isBigKing(): boolean {
		return this._haveBigJoker
	}
	/** 是否小王 */
	isSmallKing(): boolean {
		return this._haveSmallJoker
	}
	/**设置扑克牌显示为牌背*/
	setCardBack(isBack = false) {
		this._isCardBlack = isBack;
		if (this.cardBackNode) {
			this.cardBackNode.active = isBack;
		}
	}
	/** 设置牌的选中状态*/
	setIsPokerChoice(state: boolean) {
		if (Utils.isNull(state)) {
			return;
		}
		this._isChoice = state;
		this.updateCardPos();
	}
	/** 获取牌的选中状态*/
	getIsPokerChoice(): boolean {
		return this._isChoice;
	}

	/** 设置牌的颜色*/
	setCardGray(state: boolean) {
		if (Utils.isNull(state)) {
			return;
		}
		if (this._isGrayColor == state) {
			return;
		}
		this._isGrayColor = state;
		this.updateCardGrayColor();
	}


	/** 开始加载 */
	onLoad() {
		this.initView();

		this.node.on(Node.EventType.TOUCH_START, this.onTouchtEventCallback, this);
		this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchtEventCallback, this);
		this.node.on(Node.EventType.TOUCH_END, this.onTouchtEventCallback, this);
		this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchtEventCallback, this);
	}

	initData() {
		/** 当前牌花色和值 */
		this._cardMap = null;
		/** 是否可点击 */
		this._isCanClick = true;
		/** 是否为主牌 */
		this._isMainCard = false;
		/** 是否可以显示主牌标识 */
		this._isMainCardCanShow = false;
		/** 是否被选中 */
		this._isChoice = false;
		/** 是否有大王（可亮主） */
		this._haveBigJoker = false;
		/** 是否有小王 */
		this._haveSmallJoker = false;
		/** 是否为牌背 */
		this._isCardBlack = false;
		/** 牌大小 */
		this.cardNumber = null;
		/** 牌花色 */
		this.cardColor = null;
		/** 点击回调代理 */
		this._delegateCallback = null;
		/** 设置白色牌 */
		this._isGrayColor = false;
	}
	/** 初始化牌 */
	initView() {
		//更新牌颜色
		this.updateCardGrayColor();
		//更新主牌显示/星星是否可见
		this.showMainCardEnable();
		//更新牌背显示
		this.cardBackNode.active = this._isCardBlack;
		//更新牌的显示
		this.updateCardShow();
		//更新牌的位置
		this.updateCardPos();
		//更新代理回调
		this.cardNode.getComponent(Button).enabled = (this._delegateCallback == null || this._delegateCallback == undefined);
	}

	/** 更新牌的位置（无动作） */
	updateCardPos() {
		let pos;
		if (this._isChoice) {
			pos = new Vec3(this.node.position.x, this.initPositionY + this.cardMoveY, this.node.position.z);
		} else {
			pos = new Vec3(this.node.position.x, this.initPositionY, this.node.position.z);
		}
		this.node.position = pos;
	}
	/** 更新可点击状态 */
	updateCanClick() {
		if (this.cardNode) {
			this.cardNode.getComponent(Button).interactable = this._isCanClick;
		}
	}
	/** 显示主牌 */
	showMainCardEnable(event = null) {
		if (!this.node || this.node.isValid == false) {
			return
		}
		if (GCache.Desk == null) {
			return;
		}
		let mainColor = GCache.Desk.mainColor;           //主花色
		if (this.cardColor == mainColor || this.cardColor == 5 || this.cardNumber == 7 || this.cardNumber == 2) {
			this.setStarVisible(this._isMainCardCanShow == true);
		} else {
			this.setStarVisible(false);
		}
	}
	//触摸回调
	onTouchtEventCallback(event: EventTouch) {
		// console.log("触摸回调", event, "坐标:", event.touch.getStartLocation(), this._cardMap);
		if (this._delegateCallback) {
			this._delegateCallback(event, this);
		}
	}
	//牌的单次点击
	onClick(e, custom: string) {
		if (this._isCanClick == false) {
			return;
		}
		this.updateChoiceAni();
	}

	/** 修改扑克选中状态(有动作) */
	updateChoiceAni() {
		this._isChoice = !this._isChoice;

		if (this._isChoice == true) {
			//选中状态，当前位置小于最大值  执行动画
			if (this.node.position.y < (this.initPositionY + this.cardMoveY)) {
				tween(this.node)
					.to(0.1, { position: new Vec3(this.node.position.x, (this.initPositionY + this.cardMoveY), this.node.position.z) })
					.call(() => {
						this.setCardGray(false);
						this.updateCardPos();
						if (this._delegateChooseCallback) {
							this._delegateChooseCallback(this.node);
						}
					})
					.start()
			}
		} else {
			//非选中状态，当前位置大于初始值  执行动画
			if (this.node.position.y > this.initPositionY) {
				tween(this.node)
					.to(0.15, { position: new Vec3(this.node.position.x, this.initPositionY, this.node.position.z) })
					.call(() => {
						this.setCardGray(false);
						this.updateCardPos();
						if (this._delegateChooseCallback) {
							this._delegateChooseCallback(this.node, true);
						}
					})
					.start()
			}
		}
	}

	/** 更新牌值显示 */
	updateCardShow() {
		if (!this.node || this.node.isValid == false || !this) {
			return
		}
		if (!this._cardMap) {
			return;
		}
		let numPath = null;
		let deocrBigPath = null;
		let deocrSmallPath = null;

		let vetPos = [-60, 80, 0]
		let bigVecPos = [0, 0, 0]
		let isShow = true
		let cardNumber = this.cardNumber;
		if(cardNumber == 14) {
			cardNumber = 1;
		}
		else if(cardNumber > 16) {
			cardNumber -= 16;
		}
		if (this.cardColor == 1 || this.cardColor == 3) {
			numPath = `${cardNumber}red`;
			deocrSmallPath = SMALLDECOR[this.cardColor];
			if (cardNumber <= 10) {
				deocrBigPath = BIGDECOR[this.cardColor];
			} else {
				deocrBigPath = OTHERDECORRED[cardNumber];
			}
		}
		else if (this.cardColor == 2 || this.cardColor == 4) {
			numPath = `${cardNumber}black`;
			deocrSmallPath = SMALLDECOR[this.cardColor];
			if (cardNumber <= 10) {
				deocrBigPath = BIGDECOR[this.cardColor];
			} else {
				deocrBigPath = OTHERDECORBLACK[cardNumber];
			}
		}
		else if (this.cardColor == 5) {
			this._isMainCard = true;
			if (cardNumber == 1) {
				numPath = `jokerwordblack`;
				deocrBigPath = "jokerblack";

				this._haveSmallJoker = true
			} else if (cardNumber == 2) {//出现大王
				numPath = `jokerwordred`;
				deocrBigPath = "jokerred";
				this._haveBigJoker = true;
			}
			vetPos = [-75, 50, 0]
			bigVecPos = [10, 0, 0]
			isShow = false;
		}

		this.numNode.position = new Vec3(vetPos[0], vetPos[1], vetPos[2]);
		this.decorBigNode.position = new Vec3(bigVecPos[0], bigVecPos[1], bigVecPos[2]);
		this.decorSmallNode.active = isShow;

		this.updateCardNumShow(numPath);
		this.updateCardColorBig(deocrBigPath);
		this.updateCardColorSmall(deocrSmallPath);
	}

	/** 更新牌值图片显示 */
	updateCardNumShow(name) {
		this.getPreLoaderRes(DGZRes.Atlas_Game_Card_Big.bundle, DGZRes.Atlas_Game_Card_Big.path, SpriteAtlas, (res) => {
			this.numNode.getComponent(Sprite).spriteFrame = res.spriteFrames[name];
		})

	}

	/** 更新牌的花色-大 */
	updateCardColorBig(name) {
		this.getPreLoaderRes(DGZRes.Atlas_Game_Card_Big.bundle, DGZRes.Atlas_Game_Card_Big.path, SpriteAtlas, (res) => {
			if ((this.cardNumber > 10 && this.cardNumber != 14) || this.cardColor == 5) {

				this.decorBigNode.position = new Vec3(this.decorBigNode.position.x, 0, 0);
			} else {

				this.decorBigNode.position = new Vec3(this.decorBigNode.position.x, -50, 0);
			}
			this.decorBigNode.getComponent(Sprite).spriteFrame = res.spriteFrames[name];
		})
	}

	/** 更新牌的花色-小 */
	updateCardColorSmall(name) {
		if (name == null) {
			return;
		}
		this.getPreLoaderRes(DGZRes.Atlas_Game_Card_Big.bundle, DGZRes.Atlas_Game_Card_Big.path, SpriteAtlas, (res) => {
			this.decorSmallNode.getComponent(Sprite).spriteFrame = res.spriteFrames[name];
		})
	}
	/** 设置星星是否可见 */
	setStarVisible(isVisible: boolean = false) {
		this._isMainCard = isVisible;
		if (this.cardStarNode) {
			this.cardStarNode.active = isVisible;
		}
	}

	/**设置牌的置灰状态*/
	updateCardGrayColor() {
		if (!this.node || !this.node.isValid) {
			return;
		}
		let cardColor = this.initColor;
		if (this._isGrayColor == true) {
			cardColor = this.clickColor;
		}
		this.cardNode.getComponent(Sprite).color = cardColor;
        this.cardNode.getComponentsInChildren(Sprite).forEach((sprite) => {
            sprite.color = cardColor;
        });
	}

	/**设置牌的大字显示状态*/
	setOutputMaxVisible(isVisible: boolean = false) {
		if (!this.node || !this.node.isValid) {
			return;
		}
		this.outputMaxNode.active = isVisible;
	}

	//销毁
	onDestroy() {
		this.node.off(Node.EventType.TOUCH_START, this.onTouchtEventCallback, this);
		this.node.off(Node.EventType.TOUCH_MOVE, this.onTouchtEventCallback, this);
		this.node.off(Node.EventType.TOUCH_END, this.onTouchtEventCallback, this);
		this.node.off(Node.EventType.TOUCH_CANCEL, this.onTouchtEventCallback, this);
	};

	setBottomVisible(isVisible) {
		this.cardBottomNode.active = isVisible;
	}

}

