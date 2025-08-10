
import { Node, Prefab, _decorator, instantiate, tween, v3 } from 'cc';
import { cardPrefabCtr } from '../cardPrefabCtr';
import { AnimationCtr } from '../common/AnimationCtr';
import { BHRes } from '../common/BHRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = GuardCardsMoveAnimCtr
 * URL = db://assets/package/game/script/GuardCardsMoveAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('GuardCardsMoveAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/GuardCardsMoveAnimCtr')

export class GuardCardsMoveAnimCtr extends AnimationCtr {

	_cardPrefab: null;
	playAnim(): void {
		this.print("GuardCardsMoveAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		if(!this._data.card) {
			this.stop();
		}

		let fromPos = v3(-70, 80, 0);
		let toPos  = v3(0, 328, 0);

		let node = new Node();
		this.node.addChild(node);
		node.setScale(0.7, 0.7, 0.7);
		node.position = fromPos;


		for(let index = 0; index < 3; ++index) {
			let card = this._data.card;
			// let cardMap = BHPokerhHelper.key2Local(card);

			this.getCardPrefab((prefab) => {
				let cardNode = instantiate(prefab);
				cardNode.position = v3((index - 1) * 130, 0, 0);

				let comp = cardNode.getComponent(cardPrefabCtr);
				if(comp) {
					comp.cardMap = card;
				}
				cardNode.parent = node;

				cardNode.scale = v3(0, 1, 1);
				tween(cardNode)
				.to(0.4, {scale: v3(1, 1, 1)})
				.start();
			})
		}

		tween(node)
		.delay(0.6)
		.to(0.4, {position: toPos, scale: v3(0.22, 0.22, 1)})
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
		this.getPreLoaderRes(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, Prefab, (res) => {
			this._cardPrefab = res;

			callback && callback(this._cardPrefab);
		})

	}

}

