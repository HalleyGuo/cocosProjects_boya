
import { _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = preparePrefabCtr
 * URL = db://assets/package/game/script/preparePrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('preparePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/preparePrefabCtr')
export class preparePrefabCtr extends BaseComponent {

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

