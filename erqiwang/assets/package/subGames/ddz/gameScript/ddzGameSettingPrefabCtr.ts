
import { EventTouch, Label, Node, Toggle, _decorator } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { Utils } from '../../../../utils/Utils';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { UIID } from '../../../base/config/UIConfig';
import { AudioManager } from '../../../base/framework/manager/AudioManager';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzGameSettingPrefabCtr
 * URL = db://assets/package/hall/scripts/ddzGameSettingPrefabCtr.ts
 * Time = Thu Sep 08 2022 10:03:30 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * 游戏中的设置界面
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzGameSettingPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzGameSettingPrefabCtr')
export class ddzGameSettingPrefabCtr extends BaseComponent {


	/** 当前版本信息*/
	@property({ tooltip: "当前版本信息", type: Label })
	private currentVersion: Label | null = null;

	/** 音效开关按钮*/
	@property({ tooltip: "音效开关按钮", type: Node })
	private effectBtn: Node | null = null;

	/**音乐开关按钮 */
	@property({ tooltip: "音乐开关按钮", type: Node })
	private musicBtn: Node | null = null;

	/** 震动开关按钮 */
	@property({ tooltip: "震动开关按钮", type: Node })
	private shockBtn: Node | null = null;
	
	@property({ tooltip: "方言开关按钮", type: Node })
	private dialetBtn: Node | null = null;
	@property({ tooltip: "普通话开关按钮", type: Node })
	private mandarinBtn: Node | null = null;

	/** 音效开关*/
	isEffect: boolean = true;
	/**音乐开关 */
	isMusic: boolean = true;
	/** 震动开关 */
	isShock: number = 1; //开启：1 ，关闭：0
	_langType: number = 0; //普通话：1 ，方言：0

	onLoad() {
		this.initView()
	};


	start() {

	};

	initView() {
		this.isEffect = AudioManager.getInstance().getSwitchEffect();
		this.isMusic = AudioManager.getInstance().getSwitchMusic();
		this.isShock = Utils.number_valueOf(AudioManager.getInstance().getShakeSwitch());
		console.log("StoreKey.SYS_Shock:初始化:", this.isShock)
		this.showSetView()
		this.showVersion();
	}

	/**
	 * 显示版本信息
	 */
	showVersion() {
		this.currentVersion.string = `当前版本:  v${ClientInfo.AppVer}(${String(ClientInfo.HallVer)})`; //当前版本
	}

	/**
	 * 显示设置界面
	 */
	showSetView() {
		//渲染用戶
		console.log("StoreKey.SYS_Shock:渲染设置页面:", this.isShock)
		let shockIsCheck = this.isShock == 1 ? true : false;
		this.scheduleOnce(()=>{
			this.effectBtn.getComponent(Toggle).isChecked = this.isEffect;
			this.musicBtn.getComponent(Toggle).isChecked = this.isMusic;
			this.shockBtn.getComponent(Toggle).isChecked = shockIsCheck;
		})
	}

	/**
	 * 保存设置信息
	 */
	saveSetting() {
		AudioManager.getInstance().setSwitchEffect(this.isEffect);
		AudioManager.getInstance().setSwitchMusic(this.isMusic);
		AudioManager.getInstance().setShakeSwitch(this.isShock);
		AudioManager.getInstance().save();
	}

	/**
	 * 点击音效按钮
	 * @param event 
	 */
	onEffctClick(event) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let node = event.target;
		let isClose = node.getChildByName("Checkmark").active;
		if (isClose == true) {
			console.log("点击事件响应===>>>>音效-关")
			this.isEffect = false;
		} else {
			console.log("点击事件响应===>>>>音效-开")
			this.isEffect = true;
		}
		this.saveSetting()
	}


	/**
	 * 点击音乐按钮
	 * @param event 
	 */
	onMusicClick(event) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let node = event.target;
		let isClose = node.getChildByName("Checkmark").active;
		if (isClose == true) {
			console.log("点击事件响应===>>>>音乐-关")
			this.isMusic = false;
		} else {
			console.log("点击事件响应===>>>>音乐-开")
			this.isMusic = true;
		}
		this.saveSetting()
	}

	/**
	 * 点击震动按钮
	 * @param event 
	 */
	onShockClick(event) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let node = event.target;
		let isClose = node.getChildByName("Checkmark").active;
		if (isClose == true) {
			console.log("点击事件响应===>>>>震动-关")
			this.isShock = 0;
		} else {
			console.log("点击事件响应===>>>>震动-开")
			this.isShock = 1;
		}
		this.saveSetting()
	}

	/**
	 * 点击语言按钮
	 * @param event 
	 */
	onLangClick(event,custom) {
	}

	/**
	 * 点击意见反馈
	 * @param event 
	 */
	onOpinionClick(event) {
		console.log("点击事件响应===>>>>意见反馈")
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.setting_6 });
		// Platform.openCustomerServiceConversation();
		PopupController.getInstance().onOpenView("", UIID.CustomerCarePrefab, {'from': 'setting'})
	}

	/**
	 * 点击关闭界面
	 * @param event 
	 */
	onCloseClick(event: EventTouch) {
		console.log("点击事件响应===>>>>关闭")
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.node.destroy();
	}


	//销毁
	onDestroy() {

	};

}

