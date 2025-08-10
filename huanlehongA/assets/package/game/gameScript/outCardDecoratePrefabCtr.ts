import { Layers, Node, Sprite, SpriteFrame, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJConstant } from './common/GJConstant';

const { ccclass, property, menu } = _decorator;

/**
 * Name = outCardDecoratePrefabCtr
 * URL = db://assets/package/game/script/outCardDecoratePrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */


@ccclass('outCardDecoratePrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/outCardDecoratePrefabCtr')
export class outCardDecoratePrefabCtr extends BaseComponent {

	//够级节点
	@property(Node)
	goujiNode: Node = null!;

	//挂王节点
	@property(Node)
	guaWangNode: Node = null!;

	//个数节点
	@property(Node)
	numNode: Node = null!;

	// 个数数字图片列表
	@property([SpriteFrame])
	numSFList: SpriteFrame[] = [];

	/**override */
	onInitModuleEvent() {

	}
	//销毁
	onDestroy() {
	};

	getRealSize() {
	}

	setInfo(isGuaWang, isGouji, num: number) {
		if(isGuaWang) {
			this.guaWangNode.active = true;
		}
		else if(isGouji) {
			this.goujiNode.active = true;
		}

		// 大于等于6个才显示个数
		if(num >= GJConstant.GJOutCardShowNum) {
			this.numNode.active = true;
			let numStr = num.toString();
			for(let i = 0; i < numStr.length; ++i) {
				let char = numStr.charAt(i);
				let number = Number(char);

				let numNode = new Node();
				numNode.layer = Layers.Enum.UI_2D;
				numNode.addComponent(Sprite).spriteFrame = this.numSFList[number];
				numNode.parent = this.numNode;
			}
		}
	}

}

