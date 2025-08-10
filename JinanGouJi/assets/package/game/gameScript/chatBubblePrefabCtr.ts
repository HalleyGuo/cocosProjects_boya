
import { Label, Node, Vec3, _decorator, v3 } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = chatBubblePrefabCtr
 * URL = db://assets/package/game/script/chatBubblePrefabCtr.ts
 * Time = Mon May 23 2022 15:16:29 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('chatBubblePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/chatBubblePrefabCtr')

export class chatBubblePrefabCtr extends BaseComponent {

	//朝右边表情节点
	@property(Node)
	nodeRightBubble: Node = null!;

	//朝左边表情节点
	@property(Node)
	nodeLeftBubble: Node = null!;

	//消息气泡节点
	@property(Label)
	leftTitle: Label = null!;

	//消息气泡节点
	@property(Label)
	rightTitle: Label = null!;

	//当前传递的数据
	_data = {};

	_isOnLoad = false;

	initLabelPos_Left: Vec3 = null;
	initLabelPos_Right: Vec3 = null;


	setData(data) {
		this._data = data;
		this.updateView();
	}
	onLoad() {
		this.initView()
		this._isOnLoad = true;
		this.updateView()
	};

	start() {
		if (this.node) {
			this.stopAllScheduler();
			this.addScheduler(2, () => {
				this.stopAllScheduler()
				this.node.destroy();
			})
		}
	}
	initView() {
		this.nodeLeftBubble.active = false;
		this.nodeRightBubble.active = false;

		this.initLabelPos_Left = new Vec3(this.leftTitle.node.position.x, this.leftTitle.node.position.y, this.leftTitle.node.position.z)
		this.initLabelPos_Right = new Vec3(this.rightTitle.node.position.x, this.rightTitle.node.position.y, this.rightTitle.node.position.z)
		this.initLabel();
	}
	updateView() {
		if (!this._isOnLoad) {
			return;
		}
		if (!this._data) {
			return;
		}
		this.leftTitle.string = this._data["msg"] || "";
		this.rightTitle.string = this._data["msg"] || "";

		this.leftTitle.node.position = this.initLabelPos_Left;
		this.rightTitle.node.position = this.initLabelPos_Right;

		if (this._data["seatid"] == 1 || this._data["seatid"] == 2 || this._data["seatid"] == 3) {
			this.nodeLeftBubble.active = true;
			this.nodeRightBubble.active = false;
		} else {
			this.nodeLeftBubble.active = false;
			this.nodeRightBubble.active = true;
		}

		// 有多个气泡的时候，并排显示
		let chatIndex = this._data["chatIndex"];
		if(chatIndex && chatIndex > 0) {
			this.nodeLeftBubble.position.add(v3(0, -75 * chatIndex, 0));
			this.nodeRightBubble.position.add(v3(0, -75 * chatIndex, 0));
		}

	}


	//初始化文字
	initLabel() {
		this.leftTitle.string = "";
		this.rightTitle.string = "";
	}

	//销毁
	onDestroy() {

	};

}

