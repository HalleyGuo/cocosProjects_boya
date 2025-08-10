import { Prefab, _decorator, instantiate } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJConstant } from './common/GJConstant';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { eqsCardPrefabCtr } from './eqsCardPrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = baiCardItemPrefabCtr
 * URL = db://assets/package/game/script/baiCardItemPrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */
@ccclass('baiCardItemPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/baiCardItemPrefabCtr')
export class baiCardItemPrefabCtr extends BaseComponent {

	//扑克牌背节点
	@property(Prefab)
	cardPrefab: Prefab = null!;

	init(cards: number[], opCard: number, winCard = -1, isLong = false) {
		let isChi = cards.length == 3 && !GJPokerhHelper.isAllSame(cards);

		let hasShowWinCard = false;
		cards.forEach((card, index) => {
			if(card > 0) {
				let cardNode = instantiate(this.cardPrefab);
				let cardComp = cardNode.getComponent(eqsCardPrefabCtr)
				cardComp.init(card, GJConstant.EqsCardShowType.DISCARD, isLong && index != 0);
				cardNode.parent = this.node;
				
				if(!hasShowWinCard && winCard == card) {
					hasShowWinCard = true;
					cardComp.showHuTip();
					cardComp.setCardGray(true);
				}
	
				if(isChi && opCard == card) {
					isChi = false;
					cardComp.setCardGray(true);
				}
			}
		})
	}
}

