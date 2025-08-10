
import { _decorator } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzPreparePrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzPreparePrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzPreparePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzPreparePrefabCtr')
export class ddzPreparePrefabCtr extends BaseComponent {

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {

	}


	onLoad() {

	};

	start() {

	};

	//销毁
	onDestroy() {

	};

}

