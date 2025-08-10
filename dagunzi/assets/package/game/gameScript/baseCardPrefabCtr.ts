
import { Node, Prefab, Vec3, _decorator } from 'cc';
import { GCache } from '../../base/cache/GCache';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZRes } from './common/DGZRes';
import { cardPrefabCtr } from './cardPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = baseCardPrefabCtr
 * URL = db://assets/package/game/script/baseCardPrefabCtr.ts
 * Time = Wed May 18 2022 16:58:44 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('baseCardPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/baseCardPrefabCtr')
export class baseCardPrefabCtr extends BaseComponent {

	//底牌父节点
	@property(Node)
	cardLayer: Node = null!;

	//初始化模块事件
	onInitModuleEvent() {

	}

	onLoad() {
		this.updateBottomCard();
	};

	start() {

	};

	updateBottomCard(isCardBack = false) {
		let bottomCardsMap = GCache.Desk.bottomCardsMap;
		let bankerLocalSeatID = GCache.Desk.bankerLocalSeatID;
		let seatid = GCache.Desk.mySelfPlayer.seatID;
		if (bankerLocalSeatID != seatid) {
			isCardBack = true;
		}
		// if (GCache.Desk.isPlayerKouWang == true) {
		// 	isCardBack = false;
		// }
		for (let i = 0; i < bottomCardsMap.length; i++) {
			this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (node) => {
				let comp = node.getComponent(cardPrefabCtr)
				comp.setCardBack(isCardBack);
				comp.isCanClick = false;
				comp.isBottomNode = false;
				comp.cardMap = bottomCardsMap[i];
				node.scale = new Vec3(0.6, 0.6, 0);
				this.cardLayer.addChild(node);
				comp.updateMainCardEnable = false;
				node.position = new Vec3(-143 + i * 57, 0, 0);
			})
		}
	}



	closeNode(e: any) {
		this.node.destroy();
	}

	//销毁
	onDestroy() {

	};

}
