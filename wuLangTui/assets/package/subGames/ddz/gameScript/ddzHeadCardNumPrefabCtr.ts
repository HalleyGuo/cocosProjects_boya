import { Layers, Node, Sprite, SpriteFrame, _decorator } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { DDZConstant } from './common/DDZConstant';

const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzHeadCardNumPrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzHeadCardNumPrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */


@ccclass('ddzHeadCardNumPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzHeadCardNumPrefabCtr')
export class ddzHeadCardNumPrefabCtr extends BaseComponent {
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

	setInfo(num: number) {
		// 大于等于6个才显示个数
		if(num >= DDZConstant.GJOutCardShowNum) {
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

