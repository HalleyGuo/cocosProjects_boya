
import { _decorator, Node, Sprite, SpriteFrame } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = cardTypePrefabCtr
 * URL = db://assets/package/game/script/cardTypePrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('cardTypePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/cardTypePrefabCtr')
export class cardTypePrefabCtr extends BaseComponent {

	// 定庄节点
	@property(Node)
	cardTypeNode: Node = null!;

	// 定庄图片列表
	@property([SpriteFrame])
	cardTypeSFList: SpriteFrame[] = [];

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {

	}


	onLoad() {

	};

	setCardType(num: number) {
		let id = num - 8;
		if(id >= 0 && id <= 3){
			this.cardTypeNode.active = true;
			this.cardTypeNode.getComponent(Sprite).spriteFrame = this.cardTypeSFList[id];
			this.cardTypeNode.getComponent(Sprite).scheduleOnce(() => {
				this.cardTypeNode.active = false;
			}, 2);
		}
	}

	//销毁
	onDestroy() {
	};
}