
import { Node, RichText, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = noticePrefabCtr
 * URL = db://assets/package/hall/scripts/noticePrefabCtr.ts
 * Time = Wed Oct 12 2022 12:01:08 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('noticePrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/hall/noticePrefabCtr')

export class noticePrefabCtr extends BaseComponent {

	//正文节点
	@property({ tooltip: "正文节点", type: Node })
	contentNode: Node = null!;


	//正文文本
	@property({ tooltip: "正文文本", type: RichText })
	contentLabel: RichText = null!;

	onLoad() {

	};

	start() {

	};

	onCloseClick(event) {
		this.node.destroy();
	}

	//销毁
	onDestroy() {

	};

}

