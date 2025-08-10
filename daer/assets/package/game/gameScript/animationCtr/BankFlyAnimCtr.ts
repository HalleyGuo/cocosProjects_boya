
import { Layers, Node, Sprite, SpriteFrame, _decorator, tween, v3 } from 'cc';
import { AnimationCtr } from '../common/AnimationCtr';
import { GJConstant } from '../common/GJConstant';
import { GJRes } from '../common/GJRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = BankFlyAnimCtr
 * URL = db://assets/package/game/script/BankFlyAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('BankFlyAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/BankFlyAnimCtr')

export class BankFlyAnimCtr extends AnimationCtr {
	playAnim(): void {
		this.print("BankFlyAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		let node = new Node();
		this.node.addChild(node);

		let picConfig = GJRes.Picture_Bank;
		if(this._data.isJiaoBao) {
			picConfig = GJRes.Picture_JiaoBao;
		}
		
		this.getPreLoaderRes(picConfig.bundle, 
			picConfig.path, 
			SpriteFrame, 
			(res) => {
				let numNode = new Node();
				numNode.layer = Layers.Enum.UI_2D;
				numNode.addComponent(Sprite).spriteFrame = res;
				numNode.parent = node;
			});

		let moveCardsPos = GJConstant.playerHeadPos;
		let posDistList = [
			v3(419, -15, 0),
			v3(-86, 30, 0),
			v3(86, 30, 0)
		]
		let pos =posDistList[this._data.seatId].add(moveCardsPos[this._data.seatId]);

		node.setScale(0, 0, 0);
		tween(node)
		.to(0.2, {scale: v3(1.5, 1.5, 1.5)})
		.delay(0.2)
		.to(0.4, {scale: v3(1, 1, 1), position:pos})
		.call(() => {
			this.stop();
		})
		.start();
	}
}

