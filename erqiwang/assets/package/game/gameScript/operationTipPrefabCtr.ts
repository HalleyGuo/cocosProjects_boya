
import { Layout, Node, Sprite, SpriteAtlas, SpriteFrame, Vec3, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';

const { ccclass, property, menu } = _decorator;

/**
 * Name = operationTipPrefabCtr
 * URL = db://assets/package/game/script/operationTipPrefabCtr.ts
 * Time = Fri May 20 2022 10:38:59 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('operationTipPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/operationTipPrefabCtr')
export class operationTipPrefabCtr extends BaseComponent {

	//数字提示节点
	@property(Node)
	numNode: Node = null!;

	//游戏提示节点
	@property(Node)
	tipsNode: Node = null!;

	//提示图片名称
	picName: string;

	//玩家座位号
	seatid: number;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//隐藏玩家操作提示
		this.addModelListener(DGZEvent.GAME_OPT_TIPS_HIDE, this.hideOptTips)
	}

	onLoad() {
		this.tipsNode.getComponent(Sprite).spriteFrame = null;
		this.picName = null;
		this.seatid = null;
	};

	start() {

	};

	updateView(name, seatid = null, num = null) {
		if (name) {
			this.picName = name;
			this.seatid = seatid;
			this.updateTips(num);
			this.node.active = true;
		}

	}

	//隐藏操作提示
	hideOptTips() {
		this.node.active = false;
		this.tipsNode.getComponent(Sprite).spriteFrame = null;
		this.node.position = new Vec3(0, 0, 0);
		this.seatid = null;
		this.picName = null;
	}

	//刷新提示
	updateTips(num) {
		if (!this || !this.node) {
			return;
		}
		if (this.seatid == null) {
			this.getPreLoaderRes(DGZRes.Atlas_Game_Desk_Tips.bundle, this.picName + "/spriteFrame", SpriteFrame, (res) => {
				this.tipsNode.getComponent(Sprite).spriteFrame = res;
			})
		} else {
		}
	}

	//销毁
	onDestroy() {

	};

}

