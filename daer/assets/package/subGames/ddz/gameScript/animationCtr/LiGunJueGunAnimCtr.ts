
import { Layers, Node, Sprite, SpriteFrame, _decorator, tween } from 'cc';
import { AnimationCtr } from '../common/AnimationCtr';
import { DDZRes } from '../common/DDZRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = LiGunJueGunAnimCtr
 * URL = db://assets/package/subGame/ddz/gameScript/LiGunJueGunAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('LiGunJueGunAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/LiGunJueGunAnimCtr')

export class LiGunJueGunAnimCtr extends AnimationCtr {
	playAnim(): void {
		this.print("LiGunJueGunAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		if(!this._data.stage || this._data.stage <= 0) {
			this.stop();
		}

		let node = new Node();
		this.node.addChild(node);

		let picConfig = DDZRes.Picture_LiGun_Anim;
		if(this._data.stage == 3) {
			picConfig = DDZRes.Picture_JueGun_Anim;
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


		tween(node)
		.delay(2)
		.call(() => {
			this.stop();
		})
		.start();
	}
}

