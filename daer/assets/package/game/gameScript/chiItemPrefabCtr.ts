import { Node, Prefab, _decorator, instantiate } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJConstant } from './common/GJConstant';
import { eqsCardPrefabCtr } from './eqsCardPrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = chiItemPrefabCtr
 * URL = db://assets/package/game/script/chiItemPrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('chiItemPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/chiItemPrefabCtr')
export class chiItemPrefabCtr extends BaseComponent {

	//扑克牌预制体
	@property(Prefab)
	cardPrefab: Prefab = null!;

	//背景节点
	@property(Node)
	bkgNode: Node = null!;
	

	card: number = 0;
	cardList: number[] = [];
	tabData = null;
	clickCallback = null;

	/** 开始加载 */
	onLoad() {
		this.initView();
	}
	init(card, cardList, tabData, clickCallback) {
		this.card = card;
		this.cardList = cardList;
		this.tabData = tabData;
		this.clickCallback = clickCallback;
	}

	onClick() {
		if(this.clickCallback) {
			this.clickCallback(this.card, this.tabData, this);
		}
	}
	/** 初始化牌 */
	initView() {
		let hasFind = false;
		this.cardList.forEach(c => {
			let cardNode = instantiate(this.cardPrefab);
			cardNode.getComponent(eqsCardPrefabCtr).init(c, GJConstant.EqsCardShowType.BAI_CARD);
			cardNode.parent = this.node.getChildByName("cardView");
			if(c == this.card && !hasFind) {
				hasFind = true;
				cardNode.getComponent(eqsCardPrefabCtr).setCardGray(true);
			}
		})
	}

	setBgVisible(visible) {
		this.bkgNode.active = visible;
	}
}

