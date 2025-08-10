
import { _decorator, Node, Sprite, SpriteFrame } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameRankPrefabCtr
 * URL = db://assets/package/game/script/gameRankPrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameRankPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/gameRankPrefabCtr')
export class gameRankPrefabCtr extends BaseComponent {

	// 节点
	@property(Node)
	rankNode: Node = null!;

	// 定庄图片列表
	@property([SpriteFrame])
	rankSFList: SpriteFrame[] = [];

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {

	}


	onLoad() {

	};

	setRank(num: number) {
		let rank = num - 1;
		if(rank >= 0){
			this.rankNode.getComponent(Sprite).spriteFrame = this.rankSFList[rank];
		}
	}

	//销毁
	onDestroy() {

	};

}

