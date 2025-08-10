
import { Node, Prefab, _decorator, instantiate, tween, v3, view } from 'cc';
import { AnimationCtr } from '../common/AnimationCtr';
import { GJRes } from '../common/GJRes';
import { GConstants } from '../../../base/config/GameConstant';
import { GJConstant } from '../common/GJConstant';
import { GJPokerhHelper } from '../common/GJPokerhHelper';
const { ccclass, property, menu } = _decorator;

/**
 * Name = MoveCardsAnimCtr
 * URL = db://assets/package/game/script/MoveCardsAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('MoveCardsAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/MoveCardsAnimCtr')

export class MoveCardsAnimCtr extends AnimationCtr {

	_cardPrefab: null;

	moveCardsPos = GJConstant.outPutCardPos;
	playAnim(): void {
		this.print("MoveCardsAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		if(!this._data.cards || this._data.cards.length == 0) {
			this.stop();
		}

		let fromSeat = this._data.fromSeat;
		let toSeat  = this._data.toSeat;

		let node = new Node();
		this.node.addChild(node);
		node.setScale(0.5, 0.5, 0.5);
		node.position = this.moveCardsPos[fromSeat];


		for(let index = 0; index < this._data.cards.length; ++index) {
			let card = this._data.cards[index];
			let cardMap = GJPokerhHelper.key2Local(card);

			this.getCardPrefab((prefab) => {
				let cardNode = instantiate(prefab);
				cardNode.position = v3(index * 30, 0, 0);

				let comp = cardNode.getComponent("cardPrefabCtr");
				if(comp) {
					comp.cardMap = cardMap;
				}
				cardNode.parent = node;
			})
		}

		tween(node)
		.delay(2)
		.to(1.2, {position: this.moveCardsPos[toSeat]})
		.call(() => {
			this.stop();
		})
		.start();
	}


	/** 获取牌类预制体 */
	getCardPrefab(callback) {
		if (!this._cardPrefab) {
			this.updateCardPrefab(callback);
			return;
		}
		callback && callback(this._cardPrefab);
	}
	//更新加载牌类预制体
	updateCardPrefab(callback) {
		this._cardPrefab = null;
		this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab, (res) => {
			this._cardPrefab = res;

			callback && callback(this._cardPrefab);
		})

	}

}

