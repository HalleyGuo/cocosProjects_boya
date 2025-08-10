
import { Sprite, SpriteAtlas, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';
const { ccclass, menu } = _decorator;

/**
 * Name = userOptTipsCtr
 * URL = db://assets/package/game/script/userOptTipsCtr.ts
 * Time = Mon Jun 20 2022 17:24:21 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 玩家操作提示
 */

@ccclass('userOptTipsCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/userOptTipsCtr')
export class userOptTipsCtr extends BaseComponent {

	private _seatID = -1;
	private _mid = -1;

	protected onInitModuleEvent() {
		//显示玩家操作提示
		this.addModelListener(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, this.showPlayerTips)
		//隐藏玩家操作提示
		this.addModelListener(DGZEvent.GAME_PLAYER_OPT_TIPS_HIDE, this.hidePlayerTips)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
	}
	//预加载
	preLoadRes(event = null) {
		this.getPreLoaderRes(DGZRes.Atlas_Game_Opt_Tips.bundle, DGZRes.Atlas_Game_Opt_Tips.path, SpriteAtlas);
	}

	onLoad() {
	};

	start() {

	};



	/** 更新位置 */
	updatePosition(pos) {
		this.node.position = pos;
		this.preLoadRes();
	}
	public setSeatID(seatID) {
		this._seatID = seatID;
	}
	public setMID(MID) {
		this._mid = MID;
	}

	/** 显示玩家操作(每个玩家有且最多只显示一个) */
	showPlayerTips(event = null, optName, seatID, isAutoClose = true) {
		console.log("玩家进行操作=======>>>>>", optName, seatID)
		if (Utils.isNotNull(optName, seatID) == false) {
			return;
		}
		if (seatID != this._seatID) {
			return;
		}
		EventManager.dispatch(DGZEvent.GAME_UPDATE_OPT_TIP_POS);
		switch (optName) {
			case DGZConstant.OPT_TIPS.TIP_OPT_LIANGZHU:
				EventManager.dispatch(DGZEvent.GAME_UPDATE_OPT_TIP_POS, false)
				break;
			case DGZConstant.OPT_TIPS.TIP_OPT_DINGZHU:
				EventManager.dispatch(DGZEvent.GAME_UPDATE_OPT_TIP_POS, false)
				break;
			case DGZConstant.OPT_TIPS.TIP_OPT_GAIZHU:
				EventManager.dispatch(DGZEvent.GAME_UPDATE_OPT_TIP_POS, false)
				break;
			case DGZConstant.OPT_TIPS.TIP_OPT_QIANGZHU:
				EventManager.dispatch(DGZEvent.GAME_UPDATE_OPT_TIP_POS, false)
				break;
			default:
				break;
		}
		this.node.active = false;

		const self = this;
		this.getPreLoaderRes(DGZRes.Atlas_Game_Opt_Tips.bundle, DGZRes.Atlas_Game_Opt_Tips.path, SpriteAtlas, (res) => {
			if (self.node && self.node.isValid == true) {
				self.node.getComponent(Sprite).spriteFrame = res.spriteFrames[optName];

				self.node.active = true;
				if (isAutoClose == true) {
					self.startCountTime();
				}
			};
		})


	}
	/** 开启倒计时 */
	startCountTime() {
		this.stopAllScheduler();
		this.addScheduler(2, () => {
			this.stopAllScheduler();
			this.hidePlayerTips();
		})

	}
	/** 隐藏操作提示 */
	hidePlayerTips(event = null, seatID = null) {
		if (Utils.isNull(seatID) || this._seatID == seatID) {
			if (this.node.isValid == true) {
				this.node.active = false;
				this.node.getComponent(Sprite).spriteFrame = null;
			};
		}
	}


	//销毁
	onDestroy() {

	};
}




