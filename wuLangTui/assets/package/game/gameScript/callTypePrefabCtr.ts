
import { _decorator, Node, Sprite, SpriteFrame } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJEvent } from './common/GJEvent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = callTypePrefabCtr
 * URL = db://assets/package/game/script/callTypePrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('callTypePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/callTypePrefabCtr')
export class callTypePrefabCtr extends BaseComponent {

	// 定庄节点
	@property(Node)
	dingZhuangNode: Node = null!;

	// 定庄图片列表
	@property([SpriteFrame])
	dingZhuangSFList: SpriteFrame[] = [];

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		// 隐藏定庄节点
		this.addModelListener(GJEvent.EVENT_HIDE_USER_CALL_TYPE, this.hideCallType)
	}


	onLoad() {

	};

	setCallType(num: number) {
		this.dingZhuangNode.active = true;
		this.dingZhuangNode.getComponent(Sprite).spriteFrame = this.dingZhuangSFList[num];
	}

	hideCallType(){
		this.dingZhuangNode.active = false;
	}

	//销毁
	onDestroy() {

	};

}

