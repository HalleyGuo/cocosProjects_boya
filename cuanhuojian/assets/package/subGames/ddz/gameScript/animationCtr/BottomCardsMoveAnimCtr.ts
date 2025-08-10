
import { Node, Prefab, _decorator, instantiate, tween, v3 } from 'cc';
import { AnimationCtr } from '../common/AnimationCtr';
import { DDZRes } from '../common/DDZRes';
import { PokerHelper } from '../common/PokerHelper';
import { ddzCardPrefabCtr } from '../ddzCardPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = BottomCardsMoveAnimCtr
 * URL = db://assets/package/subGame/ddz/gameScript/BottomCardsMoveAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('BottomCardsMoveAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/BottomCardsMoveAnimCtr')

export class BottomCardsMoveAnimCtr extends AnimationCtr {

	_cardPrefab: null;
	playAnim(): void {
		this.print("BottomCardsMoveAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		if(!this._data.card) {
			this.stop();
		}

		let fromPos = this.data.fromPos;
		let toPos  = this.data.toPos;

		let node = new Node();
		this.node.addChild(node);
		node.position = fromPos;


		for(let index = 0; index < 3; ++index) {
			let card = this._data.card[index];
			let cardMap = PokerHelper.key2Local(card);

			this.getCardPrefab((prefab) => {
				let cardNode = instantiate(prefab);
				cardNode.position = v3((index - 1) * 108, 0, 0);
				cardNode.setScale(0.5, 0.5, 0.5);

				let comp = cardNode.getComponent(ddzCardPrefabCtr);
				if(comp) {
					comp.cardMap = cardMap;
				}
				cardNode.parent = node;

				cardNode.scale = v3(0, 0.5, 0.5);
				tween(cardNode)
				.to(0.4, {scale: v3(0.5, 0.5, 0.5)})
				.start();
			})
		}

		tween(node)
		.delay(0.6)
		.to(0.4, {worldPosition: toPos, scale: v3(0.22 * 0.7, 0.22 * 0.7, 1)})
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
		this.getPreLoaderRes(DDZRes.Prefab_GamePoker.bundle, DDZRes.Prefab_GamePoker.path, Prefab, (res) => {
			this._cardPrefab = res;

			callback && callback(this._cardPrefab);
		})

	}

}

