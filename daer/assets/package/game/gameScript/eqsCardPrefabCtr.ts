import { Color, Node, Sprite, SpriteAtlas, UITransform, _decorator, size, v3 } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = eqsCardPrefabCtr
 * URL = db://assets/package/game/script/eqsCardPrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

const EqsCardShowConfig = {
	[GJConstant.EqsCardShowType.BAI_CARD]: {
		size: size(37,37),
		wordScale: 0.4,
		bkgImg: "font_peng"
	},
	[GJConstant.EqsCardShowType.DISCARD]: {
		size: size(32,32),
		wordScale: 0.35,
		bkgImg: "font_discard"
	},
	[GJConstant.EqsCardShowType.SETTLE_CARD]: {
		size: size(46,46),
		wordScale: 0.5,
		bkgImg: "font_peng"
	},
	[GJConstant.EqsCardShowType.HAND_CARD]: {
		size: size(96,116),
		wordScale: 1,
		wordPosY: 9,
		bkgImg: "font_inhand"
	},
	[GJConstant.EqsCardShowType.OUT_CARD]: {
		size: size(60,151),
		wordScale: 0.6,
		isDouble: true,
		wordPosY: 43.5,
		bkgImg: "long_outcard"
	},
	[GJConstant.EqsCardShowType.DRAG_CARD]: {
		size: size(96,227),
		wordScale: 1,
		isDouble: true,
		wordPosY: 63,
		bkgImg: "long_drag"
	},
}

@ccclass('eqsCardPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/eqsCardPrefabCtr')
export class eqsCardPrefabCtr extends BaseComponent {

	//扑克牌背节点
	@property(Sprite)
	cardBackSprite: Sprite = null!;

	//字1节点
	@property(Sprite)
	word1Sprite: Sprite = null!;

	//胡牌提示框架
	@property(Node)
	huTipNode: Node = null!;

	//字2节点
	@property(Sprite)
	word2Sprite: Sprite = null!;

	//扑克牌
	@property(SpriteAtlas)
	cardeAtlas: SpriteAtlas;

	// 牌值
	_cardByte: number = 0;

	// 牌显示类型
	_cardShowType: number = 0;

	// 牌显示类型
	_showBkg: boolean = false;

	// 是否置灰
	_isGrayColor: boolean = false;
	
	/** 初始牌颜色 */
	initColor: Color = new Color(255, 255, 255);
	/** 初始牌颜色 */
	clickColor: Color = new Color(125, 125, 125);

	init(cardByte: number, cardShowType: GJConstant.EqsCardShowType, showBkg = false) {
		this._cardByte = cardByte;
		this._cardShowType = cardShowType;
		this._showBkg = showBkg;
	}

	changeShowType(showType: GJConstant.EqsCardShowType) {
		this._cardShowType = showType;
		this.initView();
	}


	/** 开始加载 */
	onLoad() {
		this.initView();
	}
	
	
	//初始化模块事件
	onInitModuleEvent() {
		//清理显示牌
		this.addModelListener(GJEvent.GAME_SWITCH_CARD_WORD_IMAGE, this.exchangeWordImg)
	}

	initData() {
		/** 设置白色牌 */
		this._isGrayColor = false;
	}

	/** 设置牌的颜色*/
	setCardGray(state: boolean) {
		if (this._isGrayColor == state) {
			return;
		}
		this._isGrayColor = state;
		this.updateCardGrayColor();
	}
	/** 设置牌的透明度*/
	setTransparency(opacity: number) {
        this.getComponentsInChildren(Sprite).forEach((sprite) => {
			let color = sprite.color;
			sprite.color = new Color(color.r, color.g, color.b, 255 * opacity);
        });
	}
	/** 初始化牌 */
	initView() {
		//更新牌的显示
		this.updateCardShow();
		//更新牌颜色
		this.updateCardGrayColor();
	}

	/** 更新牌值显示 */
	updateCardShow() {
		if (!this.node || this.node.isValid == false || !this) {
			return
		}
		if (this._cardByte <= 0) {
			return;
		}
		
		let cardConfig = EqsCardShowConfig[this._cardShowType];
		this.cardBackSprite.spriteFrame = this.cardeAtlas.getSpriteFrame(cardConfig.bkgImg);
		this.getComponent(UITransform).setContentSize(cardConfig.size);
		this.cardBackSprite.getComponent(UITransform).setContentSize(cardConfig.size);
		
		this.word1Sprite.node.scale = v3(cardConfig.wordScale, cardConfig.wordScale ,cardConfig.wordScale);
		this.word2Sprite.node.scale = v3(cardConfig.wordScale, cardConfig.wordScale, cardConfig.wordScale);
		if(cardConfig.isDouble) {
			this.word2Sprite.node.active = true;

			// this.word1Sprite.getComponent(Widget).enabled = true;
		}
		else {

			// this.word1Sprite.getComponent(Widget).enabled = false;
			this.word2Sprite.node.active = false;
			// this.word1Sprite.getComponent(Widget).enabled = false;
		}
		this.word1Sprite.node.setPosition(v3(0, cardConfig.wordPosY ? cardConfig.wordPosY : 0, 0));
		this.word2Sprite.node.setPosition(v3(0, cardConfig.wordPosY ? -cardConfig.wordPosY : 0, 0));

		this.exchangeWordImg();
		

		if(this._showBkg) {
			this.cardBackSprite.spriteFrame = this.cardeAtlas.getSpriteFrame("back");

			this.word1Sprite.node.active = false;
		}
	}

	/** 更新牌值图片显示 */
	exchangeWordImg() {
		let isCardWordShowImage = RoomMgr.getInstance().isCardWordShowImage;
		let imgName = this._cardByte.toString()
		if(isCardWordShowImage) {
			imgName = "t" + imgName;
		}
		this.word1Sprite.spriteFrame = this.cardeAtlas.getSpriteFrame(imgName);
		if(this.word2Sprite.node.active) {
			this.word2Sprite.spriteFrame = this.cardeAtlas.getSpriteFrame(imgName);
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
		
        this.getComponentsInChildren(Sprite).forEach((sprite) => {
			if(sprite.node != this.huTipNode) {
				sprite.color = cardColor;
			}
        });
	}

	showHuTip() {
		this.huTipNode.active = true;
		if(this._cardShowType == GJConstant.EqsCardShowType.DISCARD) {
			this.huTipNode.scale = v3(0.37, 0.37, 0.37);
			this.huTipNode.position = v3(0, 2, 0);
		}
		else if(this._cardShowType == GJConstant.EqsCardShowType.HAND_CARD) {
			this.huTipNode.scale = v3(1.25, 1.25, 1.25);
			this.huTipNode.position = v3(0, 11.5, 0);
		}
	}
}

