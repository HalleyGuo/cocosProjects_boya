import { Button, Color, EventTouch, Node, Sprite, SpriteAtlas, SpriteFrame, UITransform, Vec3, _decorator, tween } from 'cc';
import { Utils } from '../../../utils/Utils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { BHConstant } from './common/BHConstant';
import { BHRes } from './common/BHRes';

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
	[0]: "squareBig",//方块
	[1]: "plumBig",//梅花
	[2]: "heartBig",//红桃
	[3]: "spadeBig",//黑桃
}
//牌的花色-小
let SMALLDECOR = {
	[0]: "squareSmall",//方块
	[1]: "plumSmall",//梅花
	[2]: "heartSmall",//红桃
	[3]: "spadeSmall",//黑桃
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
@menu('prefab/game_gj/cardPrefabCtr')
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
	//扑克贡牌标识节点
	@property(Node)
	cardGongNode: Node = null!;
	//炸弹节点
	@property(Node)
	cardBombNode: Node = null!;

	//扑克牌背节点
	@property(Node)
	cardBackNode: Node = null!;

	//牌图片
	@property([SpriteFrame])
	bkgSFList: SpriteFrame[] = [];

	//扑克牌
	@property(SpriteAtlas)
	cardeAtlas: SpriteAtlas;

	/** 当前牌值 */
	_cardMap = null;
	/** 是否是灰色 */
	_isGrayColor: boolean = false;
	/** 是否可点击 */
	_isCanClick: boolean = false;
	/** 是否为贡牌 */
	_isGongCard: boolean = false;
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
		if(this.cardNumber >= 16) {
			this.cardNumber -= 2;
		}
		else if(this.cardNumber >=14) {
			this.cardNumber -= 13;
		}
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
	/** 获取当前节点位置坐标 */
	get currowPos(): Vec3 {
		return this.node.position;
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

	start() {
		// this.initPositionY = this.node.position.y;
	}

	initData() {
		/** 当前牌花色和值 */
		this._cardMap = null;
		/** 是否可点击 */
		this._isCanClick = true;
		/** 是否为贡牌 */
		this._isGongCard = false;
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

		if(this._cardMap[2] && this._cardMap[2] == BHConstant.BHCardMainType.Empire) {
			this.cardNode.getComponent(Sprite).spriteFrame = this.bkgSFList[1];

			this.numNode.active = false;
			this.decorSmallNode.active = false;
			this.decorBigNode.active = false;
			this.cardGongNode.active = false;
			return;
		}
		else if(this._cardMap[2] && this._cardMap[2] == BHConstant.BHCardMainType.Guard) {
			this.cardNode.getComponent(Sprite).spriteFrame = this.bkgSFList[2];
			
			this.numNode.active = false;
			this.decorSmallNode.active = false;
			this.decorBigNode.active = false;
			this.cardGongNode.active = false;
			return;
		}
		else {
			this.cardNode.getComponent(Sprite).spriteFrame = this.bkgSFList[0];
			
			this.numNode.active = true;
			this.decorSmallNode.active = true;
			this.decorBigNode.active = true;
		}


		let numPath = null;
		let deocrBigPath = null;
		let deocrSmallPath = null;

		let vetPos = [-60, 80, 0]
		let bigVecPos = [0, 0, 0]
		let isShow = true
		if (this.cardColor == BHConstant.CardColor.RedBlock || this.cardColor == BHConstant.CardColor.RedHeart) {
			numPath = `${this.cardNumber}red`;
			deocrSmallPath = SMALLDECOR[this.cardColor];
			if (this.cardNumber <= 10) {
				deocrBigPath = BIGDECOR[this.cardColor];
			} else {
				deocrBigPath = OTHERDECORRED[this.cardNumber];
			}
		}
		else if (this.cardColor == BHConstant.CardColor.BlackFlower || this.cardColor == BHConstant.CardColor.BlackHeart) {
			numPath = `${this.cardNumber}black`;
			deocrSmallPath = SMALLDECOR[this.cardColor];
			if (this.cardNumber <= 10) {
				deocrBigPath = BIGDECOR[this.cardColor];
			} else {
				deocrBigPath = OTHERDECORBLACK[this.cardNumber];
			}
		}
		else if (this.cardColor == BHConstant.CardColor.JokerKing) {
			if (this.cardNumber == 14) {
				numPath = `jokerwordblack`;
				deocrBigPath = "jokerblack";

				this._haveSmallJoker = true
			} else if (this.cardNumber == 15) {//出现大王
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

		this.setGongVisible(this.cardMap[2] && this.cardMap[2] == BHConstant.BHCardMainType.Gong);
	}

	/** 更新牌值图片显示 */
	updateCardNumShow(name) {
		this.getPreLoaderRes(BHRes.Atlas_Game_Card_Big.bundle, BHRes.Atlas_Game_Card_Big.path, SpriteAtlas, (res) => {
			this.numNode.getComponent(Sprite).spriteFrame = res.spriteFrames[name];
		})

	}

	/** 更新牌的花色-大 */
	updateCardColorBig(name) {
		this.getPreLoaderRes(BHRes.Atlas_Game_Card_Big.bundle, BHRes.Atlas_Game_Card_Big.path, SpriteAtlas, (res) => {
			if (this.cardNumber > 10 || this.cardColor == BHConstant.CardColor.JokerKing) {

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
		this.getPreLoaderRes(BHRes.Atlas_Game_Card_Big.bundle, BHRes.Atlas_Game_Card_Big.path, SpriteAtlas, (res) => {
			this.decorSmallNode.getComponent(Sprite).spriteFrame = res.spriteFrames[name];
		})
	}
	/** 设置贡标识是否可见 */
	setGongVisible(isVisible: boolean = false) {
		this._isGongCard = isVisible;
		if (this.cardGongNode) {
			this.cardGongNode.active = isVisible;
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
	}

	//销毁
	onDestroy() {
		this.node.off(Node.EventType.TOUCH_START, this.onTouchtEventCallback, this);
		this.node.off(Node.EventType.TOUCH_MOVE, this.onTouchtEventCallback, this);
		this.node.off(Node.EventType.TOUCH_END, this.onTouchtEventCallback, this);
		this.node.off(Node.EventType.TOUCH_CANCEL, this.onTouchtEventCallback, this);
	};

	getRealSize() {
		let uiTrans = this.getComponent(UITransform);
		let w = uiTrans.width
		let h = uiTrans.height
		let sw = this.node.scale.x;
		let sh = this.node.scale.y;
		return [w*sw, h*sh];
	}

	setBombVisible(isVisible) {
		this.cardBombNode.active = isVisible;
	}

}

