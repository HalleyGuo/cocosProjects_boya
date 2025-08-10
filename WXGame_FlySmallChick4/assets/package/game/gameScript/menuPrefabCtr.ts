
import { Node, tween, Vec3, _decorator } from 'cc';
import { SystemConf } from '../../../config/GameConfig';
import { AppEvent } from '../../base/config/AppEvent';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes, DGZUIID } from './common/DGZRes';
const { ccclass, menu, property } = _decorator;

/**
 * Name = menuPrefabCtr
 * URL = db://assets/resources/game_dgz/menuPrefabCtr.ts
 * Time = Sun Apr 24 2022 11:38:30 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('menuPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/menuPrefabCtr')

export class menuPrefabCtr extends BaseComponent {
	//游戏根节点
	@property({ tooltip: "menu父节点", type: Node })
	menuParent: Node = null!;



	onLoad() {
		this.AdaptiveUI();
		this.menuAnim();
	};
	//适配
	AdaptiveUI() {
		if (Platform.isWXPlatform()) {
			let oldPosition = this.menuParent.position
			this.menuParent.position = new Vec3(oldPosition.x - SystemConf.WX_RIGHT_SPANCE_X, oldPosition.y, 0);
		}
	};

	start() {
	};

	//销毁
	onDestroy() {

	};

	menuAnim() {//设置按钮的点击动画
		let node = this.menuParent;
		if (node.active == true) {
			tween(node)
				.to(0.3, { scale: new Vec3(0.1, 0.1, 0) })
				.call(() => {
					node.active = false;
				})
				.start()
		} else {
			tween(node)
				.to(0.3, { scale: new Vec3(1, 1, 0) })
				.call(() => {
					node.active = true;
					node.scale = new Vec3(1, 1, 1);//引擎BUG,显示按钮时如果不添加这句按钮会失效
				})
				.start()
		}


	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Button_Click);
	}

	//事件：关闭
	onClickClose(e) {
		this.clickEffect();
		this.menuAnim();
		this.node.destroy();
		// EventManager.dispatch(DGZEvent.NET_REQ_GAME_USER_AI, GCache.Desk.mySelfPlayer.isAI == true ? 0 : 1)
	}
	//事件：退出游戏
	onClickExitGame(e) {
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_TRY);
	}
	//事件:打开设置界面
	onClickSetView(e) {
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, UIID.SettingPrefab);
	}
	//事件:打开规则界面
	onClickRuleView(e) {
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.GameRulePrefab);
		// GameConfig.instance.toReqConnectRoom();
	}




}

