
import { Layers, Node, Prefab, Sprite, SpriteFrame, _decorator, instantiate, tween, v3 } from 'cc';
import { AnimationCtr } from '../common/AnimationCtr';
import { GJConstant } from '../common/GJConstant';
import { GJRes } from '../common/GJRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ShowFirstOutCardAnimCtr
 * URL = db://assets/package/game/script/ShowFirstOutCardAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ShowFirstOutCardAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/ShowFirstOutCardAnimCtr')

export class ShowFirstOutCardAnimCtr extends AnimationCtr {

	_cardPrefab: null;

	moveCardsPos = GJConstant.outPutCardPos;
	playAnim(): void {
		this.print("ShowFirstOutCardAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		let seatId = this._data.seatId;

		let toPos = GJConstant.playerHeadPos[seatId];
		if(seatId == 0) {
			toPos = this._data.toPos;
		}

		let node = new Node();
		this.node.addChild(node);
		node.setScale(0, 0, 0);
		node.position = this.moveCardsPos[seatId];


		// for(let index = 0; index < this._data.cards.length; ++index) {
			let cardMap = this._data.cardMap;
			// let cardMap = GJPokerhHelper.key2Local(card);

			this.getCardPrefab((prefab) => {
				let cardNode = instantiate(prefab);
				// cardNode.position = v3(index * 30, 0, 0);

				let comp = cardNode.getComponent("cardPrefabCtr");
				if(comp) {
					comp.cardMap = cardMap;
				}
				cardNode.parent = node;

				// this.getPreLoaderRes(GJRes.Picture_First_OutCard.bundle, 
				// 	GJRes.Picture_First_OutCard.path, 
				// 	SpriteFrame, 
				// 	(res) => {
				// 		let overNode = new Node();
				// 		overNode.layer = Layers.Enum.UI_2D;
				// 		overNode.addComponent(Sprite).spriteFrame = res;
				// 		overNode.parent = cardNode;
				// 		overNode.scale = v3(1.5, 1.5, 1.5);
				// 		overNode.position = v3(25, 66, 0);
				// 	})
			})
		// }

		if(seatId == 0) {
			tween(node)
			.to(0.2, {scale: v3(0.5, 0.5, 0.5)}, {easing: "backOut"})
			.delay(0.3)
			.to(0.5, {worldPosition: toPos, scale: v3(0.7, 0.7, 0.7)})
			.call(() => {
				this.stop()
			})
			.start()
		}
		else if(seatId == 1 || seatId == 2 || seatId == 3) {
			let rotation = seatId == 1 ? -100 : 100;
			tween(node)
			.to(0.2, {scale: v3(0.5, 0.5, 0.5)}, {easing: "backOut"})
			.delay(0.3)
			.to(0.5, {position: toPos, eulerAngles: v3(0, 0, rotation), scale: v3(0, 0, 0)})
			.call(() => {
				this.stop()
			})
			.start()
		}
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

