
import { Label, Node, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameClockPrefab
 * URL = db://assets/resources/game_gj/gameClockPrefab.ts
 * Time = Tue Apr 26 2022 15:31:49 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('clockPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/clockPrefabCtr')
export class gameClockPrefab extends BaseComponent {

	//闹钟动画节点
	@property(Node)
	timeAnim: Node;

	//时间显示
	@property(Label)
	timeNum: Label = null!;

	// //定时器时长
	// countTime = null;

	//初始化模块事件
	onInitModuleEvent() {
		//关闭定时器(只关闭显示)
		this.addModelListener(BHEvent.GAME_VIEW_CLOCK_HIDE, this.closeUpdateTimeShow)
		//通知倒计时有更新
		this.addModelListener(BHEvent.GAME_TOAST_CLOCK_UPDATE, this.onToastClockUpdate);
		//通知倒计时停止
		this.addModelListener(BHEvent.GAME_TOAST_CLOCK_STOP, this.onToastClockStop);

	}

	onLoad() {
		this.timeNum.string = "";
	};
	start() {
	};

	//通知倒计时有更新
	onToastClockUpdate(event, time, key) {
		if (key != BHConstant.COUNT_TIME_TYPE.READY &&
			key != BHConstant.COUNT_TIME_TYPE.OPT_CHOOSE_GUARD_CARD
		) {
			this.timeNum.string = time;
		}
	}
	//通知倒计时停止了
	onToastClockStop(event, time, key) {
		if (key != BHConstant.COUNT_TIME_TYPE.READY &&
			key != BHConstant.COUNT_TIME_TYPE.OPT_CHOOSE_GUARD_CARD) {
			this.timeNum.string = time;
		}
	}


	//关闭定时器的显示
	closeUpdateTimeShow() {
		this.node.active = false;
	}

	//销毁
	onDestroy() {

	};

}

