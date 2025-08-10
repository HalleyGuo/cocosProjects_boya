
import { _decorator, Node, tween, Vec3 } from 'cc';
import { GameSwitchConf, SystemConf } from '../../../config/GameConfig';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { GJEvent } from './common/GJEvent';
import { GJRes, GJUIID } from './common/GJRes';
import { PlayerMgr } from './cache/PlayerMgr';
const { ccclass, menu, property } = _decorator;

/**
 * Name = menuPrefabCtr
 * URL = db://assets/resources/game_gj/menuPrefabCtr.ts
 * Time = Sun Apr 24 2022 11:38:30 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('menuPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/menuPrefabCtr')

export class menuPrefabCtr extends BaseComponent {
	//游戏根节点
	@property({ tooltip: "menu父节点", type: Node })
	menuParent: Node = null!;

	@property({ tooltip: "存钱罐按钮", type: Node })
	public btnPiggyBank: Node | null = null;

	@property({ tooltip: "商城按钮", type: Node })
    public btnShop: Node | null = null;

	@property({ tooltip: " 托管按钮", type: Node })
	public btnAI: Node | null = null;


	/**模块事件定义 */
	protected onInitModuleEvent() {
		/**对局宝箱弹窗确定退出房间 */
        this.addModelListener(AppEvent.EVENT_SURE_EXIT_GAME, this.onSureExitGame);
	}

	onLoad() {
		this.AdaptiveUI();

		if(GCache.SelectGame.isInPrivateRoom()){
			// 私人房隐藏托管按钮
            this.btnAI.active = false;
        }else{
            // 游戏中可以进行托管，非游戏中托管不可点击
            this.btnAI.active = GCache.Desk?.isPlayIng();
        }

		// // 私人房、比赛服不显示存钱罐icon
		// if(!(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) && GameSwitchConf.ShopFlag){
		// 	// 是否显示存钱罐
		// 	this.btnPiggyBank.active = Utils.table_isEmpty(GCache.Activity.getPiggyBankConf()) ? false : true;
		// }

		
        if(!GameSwitchConf.ShopFlag){
            this.btnShop.active = false;
        }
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
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GJRes.Audio_Button_Click);
	}

	//事件：关闭
	onClickClose(e) {
		this.clickEffect();
		this.menuAnim();
		this.node.destroy();

		// EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_AI, GCache.Desk.mySelfPlayer.isAI == true ? 0 : 1)
	}
	//事件：退出游戏
	onClickExitGame(e) {
		this.clickEffect();
		this.node.destroy();

		if(GCache.Desk.getLastRoomStates() == GConstants.GameRoomState.STATUS_PLAYING || 
			GCache.Desk.getLastRoomStates() == GConstants.GameRoomState.STATUS_START) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "正在对局中，不能中途退场哦！" });
			return;
		}

		if(Utils.table_isEmpty(GCache.Activity.getGameBoxConf()) || GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
            EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_TRY);
        }else{
            EventManager.dispatch(AppEvent.EVENT_SHOW_IS_EXIT_GAME);
        }
	}
	//事件:打开设置界面
	onClickSetView(e) {
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, UIID.SettingPrefab);
	}
	//事件:打开规则界面
	onClickRuleView(e) {
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, GJUIID.GameCardRulePrefab);
		// GameConfig.instance.toReqConnectRoom();
	}
	//事件:打开存钱罐界面
	onClickPiggyBankView(e) {
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.PiggyBankPrefab);
	}
	//事件:打开商城界面
	onClickShop(e) {
		let roomState = GCache.Desk.getRoomStates();
        if(roomState >= 2 && roomState <= 4){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '游戏准备后，不可再进入商城！' });
			this.node.destroy();
            return;
        }
		this.clickEffect();
		this.node.destroy();
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.MallPrefab);
	}
	onSureExitGame(e) {
		this.node.destroy();
	}

	//点击托管
    onClickTuoGuan(e) {
        EventManager.dispatch(AppEvent.NET_REQ_GAME_USER_AI, !PlayerMgr.getInstance().getMyPlayerInfo().isAi);
        this.clickEffect();
		this.node.destroy();
    }

}

