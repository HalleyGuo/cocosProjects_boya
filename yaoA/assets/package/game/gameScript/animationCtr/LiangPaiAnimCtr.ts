
import { Layers, Node, Sprite, SpriteFrame, UITransform, _decorator, tween, v3 } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { AnimationCtr } from '../common/AnimationCtr';
import { GJConstant } from '../common/GJConstant';
import { GJRes } from '../common/GJRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = LiangPaiAnimCtr
 * URL = db://assets/package/game/script/LiangPaiAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('LiangPaiAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/LiangPaiAnimCtr')

export class LiangPaiAnimCtr extends AnimationCtr {
	playAnim(): void {
		this.print("LiangPaiAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		let iconRes = GJRes.Picture_Liang_RedHeart_Four
		if(this._data.liangType == GJConstant.LiangPaiType.Liang_Gan) {
			iconRes = GJRes.Picture_Liang_Gan_Icon;
		}
		else if(this._data.liangType == GJConstant.LiangPaiType.Liang_AnGan) {
			iconRes = GJRes.Picture_Liang_AnGan_Icon;
		}
		else if(this._data.liangType == GJConstant.LiangPaiType.Liang_Yao_A) {
			iconRes = {bundle:GJRes.Picture_Liang_Yao_A.bundle, path:Utils.string_format(GJRes.Picture_Liang_Yao_A.path, this._data.cardColor)};
		}

		let seatId = this._data.seatId;

		let toPos = v3(GJConstant.playerHeadPos[seatId]);
		toPos.add(GJConstant.liangPaiPos[seatId]);
		let fromPos = v3(0, 100, 0);
		if(this._data.liangType == GJConstant.LiangPaiType.Liang_Yao_A) {
			fromPos = GJConstant.outPutCardPos[seatId];
		}

		let node = new Node();
		this.node.addChild(node);
		node.setScale(0, 0, 0);
		node.position = fromPos;
		this.getPreLoaderRes(iconRes.bundle, 
			iconRes.path, 
			SpriteFrame, 
			(res) => {
				let overNode = new Node();
				overNode.layer = Layers.Enum.UI_2D;
				overNode.addComponent(Sprite).spriteFrame = res;
				overNode.parent = node;

				let width = overNode.getComponent(UITransform).width;
				toPos.add(v3(width / 2 * (seatId == 1 ? -1 : 1), 0, 0))
			})
		

		tween(node)
		.to(0.2, {scale: v3(2, 2, 2)}, {easing: "backOut"})
		.delay(0.3)
		.to(0.5, {position: toPos, scale: v3(1, 1, 1)})
		.call(() => {
			this.stop()
		})
		.start()
	}
}

