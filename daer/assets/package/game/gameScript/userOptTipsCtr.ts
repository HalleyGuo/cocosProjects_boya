
import { SpriteAtlas, _decorator } from 'cc';
import { AppEvent } from '../../base/config/AppEvent';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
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
@menu('prefab/game_gj/userOptTipsCtr')
export class userOptTipsCtr extends BaseComponent {

	private _seatID = -1;
	private _mid = -1;

	protected onInitModuleEvent() {
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
	}
	//预加载
	preLoadRes(event = null) {
		// this.getPreLoaderRes(GJRes.Atlas_Game_Opt_Tips.bundle, GJRes.Atlas_Game_Opt_Tips.path, SpriteAtlas);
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
		// if (Utils.isNull(seatID) || this._seatID == seatID) {
		// 	if (this.node.isValid == true) {
		// 		this.node.active = false;
		// 		this.node.getComponent(Sprite).spriteFrame = null;
		// 	};
		// }

		AppControler.getInstance().hideToast();
	}


	//销毁
	onDestroy() {

	};
}




