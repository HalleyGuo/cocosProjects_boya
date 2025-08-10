
import { Layers, Node, Sprite, SpriteFrame, _decorator, tween, v3 } from 'cc';
import { AnimationCtr } from '../common/AnimationCtr';
import { GJConstant } from '../common/GJConstant';
import { GJRes } from '../common/GJRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = DecideBankerAnimCtr
 * URL = db://assets/package/game/script/DecideBankerAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('DecideBankerAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/DecideBankerAnimCtr')

export class DecideBankerAnimCtr extends AnimationCtr {

	_cardPrefab: null;

	toPosList = GJConstant.playerHeadPos;
	playAnim(): void {
		this.print("MoveCardsAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}
		
		let node = new Node();
		this.node.addChild(node);
		node.setScale(1, 1, 1);

		let zhuangPosList = [
			v3(75.5, 28, 0),
			v3(-75.5, -27, 0),
			v3(-75.5, -27, 0),
			v3(75.5, -27, 0),
			v3(75.5, -27, 0),
		]
		let toPos = zhuangPosList[this._data.seatId].add(this.toPosList[this._data.seatId]);
		this.getPreLoaderRes(GJRes.Picture_Banker_Icon.bundle, 
			GJRes.Picture_Banker_Icon.path, 
			SpriteFrame, 
			(res) => {
				let numNode = new Node();
				numNode.layer = Layers.Enum.UI_2D;
				numNode.addComponent(Sprite).spriteFrame = res;
				numNode.parent = node;
			})

		tween(node)
		.delay(1)
		.to(0.5, {
			position: toPos,
			scale: v3(0.42, 0.42, 0.42)
		})
		.call(() => {
			this.stop();
		})
		.start();
	}

}

