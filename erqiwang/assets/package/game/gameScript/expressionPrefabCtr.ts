
import { Node, Sprite, SpriteAtlas, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZRes } from './common/DGZRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = expressionPrefabCtr
 * URL = db://assets/package/game/script/expressionPrefabCtr.ts
 * Time = Mon May 23 2022 15:16:14 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('expressionPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/expressionPrefabCtr')

export class expressionPrefabCtr extends BaseComponent {

	//表情节点
	@property(Node)
	expressionNode: Node = null!;

	expressionStr: string;

	onLoad() {
		// this.initPos();
		this.initSprite();
	};

	start() {
		if (this.node) {
			this.addScheduler(2, () => {
				this.stopAllScheduler();
				this.node.destroy()
			})
		}
	};

	//初始化图片
	initSprite() {
		this.getPreLoaderRes(DGZRes.Common_GameFace_Normal.bundle, DGZRes.Common_GameFace_Normal.path, SpriteAtlas, (res) => {
			this.expressionNode.getComponent(Sprite).spriteFrame = res.spriteFrames[this.expressionStr];
		})
	}

	//销毁
	onDestroy() {

	};

}

