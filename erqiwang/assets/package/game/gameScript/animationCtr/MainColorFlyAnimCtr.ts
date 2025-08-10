
import { Layers, Node, Sprite, SpriteFrame, _decorator, tween, v3, view } from 'cc';
import { GamePackage } from '../../../base/config/GameRes';
import { AnimationCtr } from '../common/AnimationCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = MainColorFlyAnimCtr
 * URL = db://assets/package/game/script/MainColorFlyAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('MainColorFlyAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/MainColorFlyAnimCtr')

export class MainColorFlyAnimCtr extends AnimationCtr {
	playAnim(): void {
		this.print("MainColorFlyAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		let node = new Node();
		this.node.addChild(node);

		let path = "image/operation/confirmType/";
		let imgList = [
			"fangkuai",
			"meihau",
			"hongtao",
			"heitao"
		]
		path = path + imgList[this._data.color - 1] + "/spriteFrame"

		this.getPreLoaderRes(GamePackage.GAME_REMOTE, 
			path, 
			SpriteFrame, 
			(res) => {
				let numNode = new Node();
				numNode.layer = Layers.Enum.UI_2D;
				numNode.addComponent(Sprite).spriteFrame = res;
				numNode.parent = node;
			});

		let fromPos = v3(0, 198.746, 0);
		node.position = fromPos;
		
		let winSize = view.getVisibleSize();
		let toPos = v3(-winSize.width / 2 + 238.535 + 52.709,290.734 + 35.047, 0);

		node.setScale(0, 0, 0);
		tween(node)
		.to(0.2, {scale: v3(1.5, 1.5, 1.5)})
		.delay(0.2)
		.to(0.4, {scale: v3(0.45, 0.45, 0.45), position:toPos})
		.call(() => {
			this.stop();
		})
		.start();
	}
}

