
import { Component, Node, _decorator } from 'cc';
const { ccclass, property, menu } = _decorator;

/**
 * Name = rulePrefabCtr
 * URL = db://assets/resources/game_dgz/rulePrefabCtr.ts
 * Time = Mon Apr 25 2022 10:08:43 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('rulePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/rulePrefabCtr')

export class rulePrefabCtr extends Component {

	@property(Node)
	tipNode: Node = null!;

	@property(Node)
	btnNode: Node = null!;

	onLoad() {

	};

	start() {

	};

	onCloseCallback(event) {
		this.node.destroy();
	}

}

