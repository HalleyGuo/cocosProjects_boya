
import { Label, Node, Sprite, SpriteAtlas, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { BHEvent } from './common/BHEvent';
import { BHRes } from './common/BHRes';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameTimePrefab
 * URL = db://assets/resources/game_gj/gameTimePrefab.ts
 * Time = Sun Apr 24 2022 12:02:13 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameTimePrefab')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/gameTimePrefabCtr')

export class gameTimePrefab extends BaseComponent {

	//电量节点
	@property(Node)
	electricNode: Node = null!;

	//时间显示
	@property(Label)
	timeLabel: Label = null!;
	//初始化模块事件
	onInitModuleEvent() {
	}

	onLoad() {
		this.startUpdateTime()
	}

	start() {
	}
	startUpdateTime() {
		this.stopAllScheduler();
		this.addScheduler(1, Utils.handler(this, this.updateTime));
	}

	getNowTime() {//获取时间
		var date = new Date();
		//年 getFullYear()：四位数字返回年份
		var year = date.getFullYear();  //getFullYear()代替getYear()
		//月 getMonth()：0 ~ 11
		var month = date.getMonth() + 1;
		//日 getDate()：(1 ~ 31)
		var day = date.getDate();
		//时 getHours()：(0 ~ 23)
		var hour = date.getHours();
		//分 getMinutes()： (0 ~ 59)
		var minute = date.getMinutes();
		//秒 getSeconds()：(0 ~ 59)
		var second = date.getSeconds();
		return `${hour}:${this.addZero(minute)}`;
	}

	addZero(s: number) {
		return s < 10 ? ('0' + s) : s;
	}

	//更新时间
	updateTime() {
		this.timeLabel.string = this.getNowTime();
	}

	//销毁
	onDestroy() {

	};

}

