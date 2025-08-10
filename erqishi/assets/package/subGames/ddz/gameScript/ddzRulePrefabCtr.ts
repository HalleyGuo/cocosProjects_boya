
import { Component, Node, _decorator } from 'cc';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzRulePrefabCtr
 * URL = db://assets/packge/subGames/ddz/gameScript/ddzRulePrefabCtr.ts
 * Time = Mon Apr 25 2022 10:08:43 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzRulePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzRulePrefabCtr')

export class ddzRulePrefabCtr extends Component {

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

