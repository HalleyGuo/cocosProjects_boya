
import { _decorator, Layout, Node, UITransform, v2, v3 } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { DDZEvent } from './common/DDZEvent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzUserStateNodeCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzUserStateNodeCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

const resPath = "image/room/";

@ccclass('ddzUserStateNodeCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzUserStateNodeCtr')
export class ddzUserStateNodeCtr extends BaseComponent {
	_stateNodeList: Node[] = [];

	_seatId = 0;

	_init_postion = null; // 记录初始位置

	protected onInitModuleEvent() {
		//玩家退出
		// this.addModelListener(DDZEvent.GAME_USER_STATE_CHANGE, this.onUserStateChange)
		//显示结算界面
		this.addModelListener(DDZEvent.GAME_DO_OVER, this.onGameOver)
	}
	
	setSeat(seatId) {
		if(this._init_postion == null){
			this._init_postion = this.node.position;
		}
		this._seatId = seatId;
		this.node.position = this._init_postion;
		if(seatId == 0) {
			this.node.getComponent(UITransform).anchorPoint = v2(0, 1);
			this.node.position = v3(227+ 132, -14.8);
			let layoutComp = this.getComponent(Layout);
			layoutComp.type = Layout.Type.HORIZONTAL;
			layoutComp.alignHorizontal = true;
			layoutComp.spacingX = 5.4;
		}
		else if(seatId == 1) {
			this.node.position.multiply(v3(-1, 1, 1));
		}
	}


	onLoad() {

	};

	start() {

	};

	//销毁
	onDestroy() {

	};

	reset() {
		this.node.destroyAllChildren();
		this._stateNodeList = [];
	}

	onGameOver() {
		this.reset();
	}

}

