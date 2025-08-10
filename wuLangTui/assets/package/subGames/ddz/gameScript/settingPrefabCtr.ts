
import { Node, Slider, Sprite, SpriteFrame, UITransform, Vec3, _decorator } from 'cc';
import { StoreKey } from '../../../base/config/GameConstant';
import { LocalStorage } from '../../../base/framework/LocalStorage';
import { AudioManager } from '../../../base/framework/manager/AudioManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { DDZRes } from './common/DDZRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = gameSettingPrefabCtr
 * URL = db://assets/packge/subGames/ddz/gameScript/gameSettingPrefabCtr.ts
 * Time = Sun Apr 24 2022 11:33:53 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameSettingPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/gameSettingPrefabCtr')

export class gameSettingPrefabCtr extends BaseComponent {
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

	isChat: boolean;
	isCloseAllMusic: boolean;
	isShock: boolean;
	isReadPuke: boolean;

	onSettingClick(e: any, custom: string) { //音效与音量控制的点击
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
		else if (custom == "close") {
			this.saveSetting()
			this.node.destroy();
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
			this.getPreLoaderRes(DDZRes.Picture_Setting_Btn_close.bundle, DDZRes.Picture_Setting_Btn_close.path, SpriteFrame, (res) => {
				spriteNode.spriteFrame = res;
				btnNode.position = new Vec3(-36, 0, 0)
			})
		}
		else if (spriteNode.spriteFrame.name == "switch_off_bg") {
			this.getPreLoaderRes(DDZRes.Picture_Setting_Btn_open.bundle, DDZRes.Picture_Setting_Btn_open.path, SpriteFrame, (res) => {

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
			this.getPreLoaderRes(DDZRes.Picture_Setting_Btn_open.bundle, DDZRes.Picture_Setting_Btn_open.path, SpriteFrame, (res) => {

				node.getComponent(Sprite).spriteFrame = res;
				node.children[0].position = new Vec3(36, 0, 0);
			})
		} else {
			this.getPreLoaderRes(DDZRes.Picture_Setting_Btn_close.bundle, DDZRes.Picture_Setting_Btn_close.path, SpriteFrame, (res) => {

				node.getComponent(Sprite).spriteFrame = res;
				node.children[0].position = new Vec3(-36, 0, 0);
			})
		}
	}


	//打开预制体时还原为上次的设置
	initSetting() {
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

