
import { Component, Label, Node, Slider, Sprite, UITransform, Vec3, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { AppEvent } from '../../../config/AppEvent';
import { ClientInfo } from '../../../config/GameConfig';
import { StoreKey } from '../../../config/GameConstant';
import { GameRes } from '../../../config/GameRes';
import { UIID } from '../../../config/UIConfig';
import { resLoader } from '../../../framework/loader/ResLoader';
import { LocalStorage } from '../../../framework/LocalStorage';
import { AudioManager } from '../../../framework/manager/AudioManager';
import { EventManager } from '../../../framework/manager/EventManager';
import { Platform } from '../../../platform/Platform';
import { GSocket } from '../../../proj/gnet/GSocket';
const { ccclass, property, menu } = _decorator;

/**
 * Name = settingPrefabCtr
 * URL = db://assets/resources/prefab/hall/settingPrefabCtr.ts
 * Time = Wed Apr 20 2022 10:06:23 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('settingPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/setting')
export class settingPrefabCtr extends Component {


	//开发者界面
	@property(Node)
	devNode: Node = null!;
	//静音按钮
	@property(Node)
	closeAllMusicNode: Node = null!;
	//读牌开关
	@property(Node)
	readPukeNode: Node = null!;
	//聊天开关
	@property(Node)
	chatNode: Node = null!;
	//震动开关
	@property(Node)
	shockNode: Node = null!;
	//音效滑动器
	@property(Slider)
	effectSlider: Slider;
	//音乐滑动器
	@property(Slider)
	musicSlider: Slider;

	//版本信息
	@property(Label)
	VerLabel: Label = null!;

	isChat: boolean;
	isCloseAllMusic: boolean;
	isShock: boolean;
	isReadPuke: boolean;
	deBugNum: number = 1;

	//开发者模式
	deBugClick(e: any) {
		if (ClientInfo.DEBUG != true) {
			return;
		}
		this.deBugNum += 1;
		if (this.deBugNum > 5) {
			this.deBugNum = 1;
			this.devFunc()
		}
	}
	//开发者函数
	devFunc() {
		this.VerLabel.string = `Ver${ClientInfo.AppVer} (Dev)`;
		this.devNode.active = true;
		//清除新手记录
		let key = `${StoreKey.ACTIVITY_LAST_OPEN_TIME}_${GCache.User.getUserMid()}`
		LocalStorage.set(key, null)

	}

	//切换账号
	debugClickChangeAccount(e: any) {
		// GCache.User.cleanLastlocalLoginInfo()
		LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, false);

		this.devNode.active = false;
		this.VerLabel.string = `Ver${ClientInfo.AppVer}`;
		GCache.User.setLoginState(0);
		GSocket.instance.closeConnect()
		EventManager.dispatch(AppEvent.LOGIN_GOTO_SHOW);
	}
	//复制Token
	debugClickCopyToken(e: any) {
		Platform.copyClipboard(Platform.PLogInfo.access_token);
	}

	onReturnClick(e: any) {
		this.saveSetting();
		EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.SettingPrefab);
	}

	//”关于我们”点击事件
	aboutUsClick(e: any) {

	}
	/** 音效与音量的滑动 */
	onSoundSlicesMove(e: any, custom: string) { //音效与音量控制的点击
		if (custom == "effect") {
			this.setEffectVolume(this.effectSlider.progress);
		}
		else if (custom == "music") {
			this.setMusicVolume(this.musicSlider.progress);
		}
	}

	/** 最小与最大音效音量的点击 */
	onSoundClick(e: any, custom: string) { //音效与音量控制的点击
		if (custom == "effectMin") {
			this.setEffectVolume(0);
		}
		else if (custom == "effectMax") {
			this.setEffectVolume(1);
		}
		else if (custom == "musicMin") {
			this.setMusicVolume(0);
		}
		else if (custom == "musicMax") {
			this.setMusicVolume(1);
		}
	}

	//静音开关
	onCloseAllSound(e: any) {
		this.changeBtnState(e.target);
		if (this.isCloseAllMusic == true) {
			this.isCloseAllMusic = false;
		} else {
			this.isCloseAllMusic = true;
		}
		this.closeALLMusicBtn();
		AudioManager.getInstance().setSwitchEffect(!this.isCloseAllMusic);
		AudioManager.getInstance().setSwitchMusic(!this.isCloseAllMusic);
	}

	//读牌开关
	onReadCard(e: any) {
		this.changeBtnState(e.target);
		if (this.isReadPuke == true) {
			this.isReadPuke = false;
		} else {
			this.isReadPuke = true;
		}
	}

	//聊天开关
	onCloseChat(e: any) {
		this.changeBtnState(e.target);
		if (this.isChat == true) {
			this.isChat = false;
		} else {
			this.isChat = true;
		}
	}

	//震动开关
	onCloseShock(e: any) {
		this.changeBtnState(e.target);
		if (this.isShock == true) {
			this.isShock = false;
		} else {
			this.isShock = true;
		}

	}

	//修改滑动器进度和音效的音量
	setMusicVolume(num: number) {
		this.musicSlider.progress = num;
		AudioManager.getInstance().MusicVolume = num;
	}

	//修改滑动器进度和音乐的音量
	setEffectVolume(num: number) {
		this.effectSlider.progress = num;
		AudioManager.getInstance().EffectVolume = num;
	}

	//修改按钮的点击状态
	changeBtnState(node: any) {
		let spriteNode = node.getComponent(Sprite);
		let btnNode = node.children[0];
		if (spriteNode.spriteFrame.name == "switch_on_bg") {
			resLoader.load(GameRes.Picture_Setting_Btn_close.bundle, GameRes.Picture_Setting_Btn_close.path, (err, res) => {
				if (err) {
					return;
				}
				spriteNode.spriteFrame = res;
				btnNode.position = new Vec3(-36, 0, 0)
			})
		}
		else if (spriteNode.spriteFrame.name == "switch_off_bg") {
			resLoader.load(GameRes.Picture_Setting_Btn_open.bundle, GameRes.Picture_Setting_Btn_open.path, (err, res) => {
				if (err) {
					return;
				}
				spriteNode.spriteFrame = spriteNode.spriteFrame = res;
				btnNode.position = new Vec3(36, 0, 0);
			})
		}
	}

	//进度条跟随按键移动
	changeProgressLength() {
		let effectProgress = this.effectSlider.node.getChildByName("progress_bg");
		let musicProgress = this.musicSlider.node.getChildByName("progress_bg");
		let effectLength = this.effectSlider.progress;
		let musicLength = this.musicSlider.progress;
		effectProgress.getComponent(UITransform).width = effectLength * 300;
		musicProgress.getComponent(UITransform).width = musicLength * 300;
	}

	//静音开关的具体效果切换方法
	closeALLMusicBtn() {
		if (this.isCloseAllMusic == true) {
			for (let child of this.effectSlider.node.children) {
				child.getComponent(Sprite).grayscale = true;
				this.effectSlider.enabled = false;
			}
			for (let child of this.musicSlider.node.children) {
				child.getComponent(Sprite).grayscale = true;
				this.musicSlider.enabled = false;
			}
		} else if (this.isCloseAllMusic == false) {
			for (let child of this.effectSlider.node.children) {
				child.getComponent(Sprite).grayscale = false;
				this.effectSlider.enabled = true;
			}
			for (let child of this.musicSlider.node.children) {
				child.getComponent(Sprite).grayscale = false;
				this.musicSlider.enabled = true;
			}
		}
	}

	//获取按钮初始状态
	checkPicState() {
		if (this.isChat == true) {
			this.updateBtnPic(this.chatNode, true);
		}
		else if (this.isChat == false) {
			this.updateBtnPic(this.chatNode, false);
		}

		if (this.isShock == true) {
			this.updateBtnPic(this.shockNode, true);
		}
		else if (this.isShock == false) {
			this.updateBtnPic(this.shockNode, false);
		}

		if (this.isCloseAllMusic == true) {
			this.updateBtnPic(this.closeAllMusicNode, true);
		}
		else if (this.isCloseAllMusic == false) {
			this.updateBtnPic(this.closeAllMusicNode, false);
		}

		if (this.isReadPuke == true) {
			this.updateBtnPic(this.readPukeNode, true);
		}
		else if (this.isReadPuke == false) {
			this.updateBtnPic(this.readPukeNode, false);
		}
	}

	// 根据按钮状态更新按钮底图
	updateBtnPic(node: any, value: boolean) {
		if (value == true) {
			resLoader.load(GameRes.Picture_Setting_Btn_open.bundle, GameRes.Picture_Setting_Btn_open.path, (err, res) => {
				if (err) {
					return;
				}
				node.getComponent(Sprite).spriteFrame = res;
				node.children[0].position = new Vec3(36, 0, 0);
			})
		} else {
			resLoader.load(GameRes.Picture_Setting_Btn_close.bundle, GameRes.Picture_Setting_Btn_close.path, (err, res) => {
				if (err) {
					return;
				}
				node.getComponent(Sprite).spriteFrame = res;
				node.children[0].position = new Vec3(-36, 0, 0);
			})
		}
	}


	//打开预制体时还原为上次的设置
	initSetting() {
		resLoader.load(GameRes.Picture_Setting_Btn_close.path);
		resLoader.load(GameRes.Picture_Setting_Btn_open.path);
		this.effectSlider.progress = AudioManager.getInstance().effectVolume;
		this.musicSlider.progress = AudioManager.getInstance().musicVolume;
		this.isReadPuke = LocalStorage.get(StoreKey.SYS_ReadCard, true);
		this.isCloseAllMusic = AudioManager.getInstance().isCloseAll();
		this.isChat = LocalStorage.get(StoreKey.SYS_Chat, true);
		this.isShock = LocalStorage.get(StoreKey.SYS_Shock, true);
		this.closeALLMusicBtn();
		this.checkPicState();
	}

	// 保存设置信息
	saveSetting() {
		AudioManager.getInstance().EffectVolume = this.effectSlider.progress;
		AudioManager.getInstance().MusicVolume = this.musicSlider.progress;
		AudioManager.getInstance().setSwitchEffect(!this.isCloseAllMusic);
		AudioManager.getInstance().setSwitchMusic(!this.isCloseAllMusic);
		AudioManager.getInstance().save();
		LocalStorage.set(StoreKey.SYS_Chat, this.isChat);
		LocalStorage.set(StoreKey.SYS_ReadCard, this.isReadPuke);
		LocalStorage.set(StoreKey.SYS_Shock, this.isShock);
	}

	onLoad() {
		this.initSetting();
		this.VerLabel.string = `Ver${ClientInfo.AppVer}`;
	};

	start() {
	};

	update() {
		this.changeProgressLength()
	}

	//销毁
	onDestroy() {
	};

}



