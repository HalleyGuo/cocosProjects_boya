
import { Label, Node, Sprite, SpriteAtlas, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameTimePrefab
 * URL = db://assets/resources/game_dgz/gameTimePrefab.ts
 * Time = Sun Apr 24 2022 12:02:13 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameTimePrefab')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/gameTimePrefabCtr')

export class gameTimePrefab extends BaseComponent {

	//电量节点
	@property(Node)
	electricNode: Node = null!;

	//时间显示
	@property(Label)
	timeLabel: Label = null!;

	//我方级数
	@property(Node)
	ownLevelNum: Node = null!;

	//对方级数
	@property(Node)
	rivalLevelNum: Node = null!;

	//我方级牌花色
	@property(Node)
	ownLevelDecor: Node = null!;

	//对方级牌花色
	@property(Node)
	rivalLevelDecor: Node = null!;

	//我方显示级牌与花色的节点
	@property(Node)
	ownShowNode: Node = null!;

	//对方显示级牌与花色的节点
	@property(Node)
	rivalShowNode: Node = null!;

	//初始化模块事件
	onInitModuleEvent() {
		this.addModelListener(DGZEvent.GAME_TIMEPANEL_MAINCARD, this.decorEnable)
		//刷新级牌和庄家显示
		this.addModelListener(DGZEvent.GAME_UPDATE_BANKER, this.upDateLevel)
	}

	onLoad() {
		// this.startUpdateTime()
	}

	start() {
		// 解决重连之后不显示级牌问题
		let bankerSeatId = GCache.Desk.bankerLocalSeatID;
		if(bankerSeatId != -1) {
			this.upDateLevel(null);
		}
	}
	startUpdateTime() {
		this.stopAllScheduler();
		this.addScheduler(1, Utils.handler(this, this.updateTime));
	}

	//刷新等级与级牌显示
	upDateLevel(event, isNotShow = false) {
		this.ownLevelDecor.getComponent(Sprite).spriteFrame = null;
		this.rivalLevelDecor.getComponent(Sprite).spriteFrame = null;
		this.ownLevelNum.getComponent(Sprite).spriteFrame = null;
		this.rivalLevelNum.getComponent(Sprite).spriteFrame = null;
		this.ownLevelDecor.active = false;
		this.rivalLevelDecor.active = false;
		let bankerSeatId = GCache.Desk.bankerLocalSeatID;
		this.decorEnable(null, bankerSeatId);

		if (isNotShow == false) {
			this.ownShowNode.active = true;
			this.rivalShowNode.active = true;
		} else {
			this.ownShowNode.active = false;
			this.rivalShowNode.active = false;
		}
	}

	decorEnable(event = null, seatid) {
		let mainColor = GCache.Desk.mainColor;
		let ownNumPath;
		let rivalNumPath;
		let path = `major_${mainColor}`;
		if (seatid == 0 || seatid == 2) {
			this.getPreLoaderRes(DGZRes.Atlas_Game_TimeTips.bundle, DGZRes.Atlas_Game_TimeTips.path, SpriteAtlas, (res) => {
				this.ownLevelDecor.getComponent(Sprite).spriteFrame = res.spriteFrames[path]
				this.ownLevelDecor.active = true;
				this.rivalLevelDecor.active = false;
			})

			ownNumPath = `num_${GCache.Desk.bankerLevel}`;
			rivalNumPath = `${GCache.Desk.scorerLevel}`;

			this.getPreLoaderRes(DGZRes.Atlas_Game_JiPai_Num.bundle, DGZRes.Atlas_Game_JiPai_Num.path, SpriteAtlas, (res) => {
				if (GCache.Desk.bankerLevel < 10) {
					this.ownLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[ownNumPath];
					this.ownLevelNum.getComponentInChildren(Sprite).spriteFrame = null;
				} else {
					let a = `num_${GCache.Desk.bankerLevel / 10}`;
					let b = `num_${GCache.Desk.bankerLevel % 10}`;
					this.ownLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[a]
					this.ownLevelNum.getComponentInChildren(Sprite).spriteFrame = res.spriteFrames[b]
				}
			})
			this.getPreLoaderRes(DGZRes.Atlas_Game_JiPai_Num.bundle, DGZRes.Atlas_Game_JiPai_Num.path, SpriteAtlas, (res) => {
				if (GCache.Desk.scorerLevel < 10) {
					this.rivalLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[rivalNumPath]
					this.rivalLevelNum.getComponentInChildren(Sprite).spriteFrame = null;
				} else {
					let a = GCache.Desk.scorerLevel / 10;
					let b = GCache.Desk.scorerLevel % 10;
					this.rivalLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[a]
					this.rivalLevelNum.getComponentInChildren(Sprite).spriteFrame = res.spriteFrames[b]
				}
			})
		} else {
			this.getPreLoaderRes(DGZRes.Atlas_Game_TimeTips.bundle, DGZRes.Atlas_Game_TimeTips.path, SpriteAtlas, (res) => {
				this.rivalLevelDecor.getComponent(Sprite).spriteFrame = res.spriteFrames[path]
				this.rivalLevelDecor.active = true;
				this.ownLevelDecor.active = false;
			})
			ownNumPath = `num_${GCache.Desk.scorerLevel}`;
			rivalNumPath = `${GCache.Desk.bankerLevel}`;

			this.getPreLoaderRes(DGZRes.Atlas_Game_JiPai_Num.bundle, DGZRes.Atlas_Game_JiPai_Num.path, SpriteAtlas, (res) => {
				if (GCache.Desk.scorerLevel < 10) {
					this.ownLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[ownNumPath];
					this.ownLevelNum.getComponentInChildren(Sprite).spriteFrame = null;
				} else {
					let a = `num_${GCache.Desk.scorerLevel / 10}`;
					let b = `num_${GCache.Desk.scorerLevel % 10}`;
					this.ownLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[a]
					this.ownLevelNum.getComponentInChildren(Sprite).spriteFrame = res.spriteFrames[b]
				}
			})
			this.getPreLoaderRes(DGZRes.Atlas_Game_JiPai_Num.bundle, DGZRes.Atlas_Game_JiPai_Num.path, SpriteAtlas, (res) => {
				if (GCache.Desk.bankerLevel < 10) {
					this.rivalLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[rivalNumPath]
					this.rivalLevelNum.getComponentInChildren(Sprite).spriteFrame = null;
				} else {
					let a = GCache.Desk.bankerLevel / 10;
					let b = GCache.Desk.bankerLevel % 10;
					this.rivalLevelNum.getComponent(Sprite).spriteFrame = res.spriteFrames[a]
					this.rivalLevelNum.getComponentInChildren(Sprite).spriteFrame = res.spriteFrames[b]
				}
			})
		}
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

