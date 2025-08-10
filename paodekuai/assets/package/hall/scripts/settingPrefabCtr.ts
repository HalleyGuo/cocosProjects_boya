
import { Component, EventTouch, Label, Layers, Node, ScrollView, Sprite, SpriteFrame, Toggle, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { UIID } from '../../base/config/UIConfig';
import { AudioManager, LANG_TYPE } from '../../base/framework/manager/AudioManager';
import { EventManager } from '../../base/framework/manager/EventManager';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

/**
 * Name = settingPrefabCtr
 * URL = db://assets/resources/prefab/hall/settingPrefabCtr.ts
 * Time = Wed Apr 20 2022 10:06:23 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

/**
 * 设置显示权限类型
 */
export enum SettingRightsShowType {
	Feedback = 0, 		//意见反馈
	PrivacyPolicy, 		//隐私政策
	ServeProtocol,		//服务协议
	CurrencyStatement,	//货币是给你们
	NetDeclaration,		//净网声明
	AntiCheat,			//防作弊
}

@ccclass('settingSpriteFrameList')
class settingSpriteFrameList {
	@property([SpriteFrame])
	sfList: SpriteFrame[] = [];
}

//方便编辑器识别的菜单项目
@ccclass('settingPrefabCtr')
@menu('prefab/hall/setting')
export class settingPrefabCtr extends Component {

	//版本信息
	@property(Label)
	VerLabel: Label = null!;

	//账号信息
	@property(Label)
	accountLabel: Label = null!;

	//已实名节点
	@property(Node)
	realNameNode: Node = null!;

	//tab节点列表
	@property([Node])
	tabNodeList: Node[] = [];

	//tab选择界面列表
	@property([Node])
	tabViewList: Node[] = [];

	//音乐开关
	@property(Toggle)
	musicToggle: Toggle = null!;
	//音效开关
	@property(Toggle)
	effectToggle: Toggle = null!;
	//震动开关
	@property(Toggle)
	shockToggle: Toggle = null!;
	//方言开关
	@property(Toggle)
	dialectToggle: Toggle = null!;

	//权限显示界面
	@property({ tooltip: "权限显示界面", type: Node })
	rightsShowNode: Node | null = null;
	//权限显示标题
	@property({ tooltip: "权限显示标题", type: Sprite })
	rightsTitleSprite: Sprite | null = null;
	//权限显示容器
	@property({ tooltip: "权限显示容器", type: Node })
	rightsContentNode: Node | null = null;
	//权限标题列表
	@property({ tooltip: "权限标题列表", type: [SpriteFrame] })
	rightsTitleSFList: SpriteFrame[] = [];
	//权限内容列表
	@property({ tooltip: "权限内容列表", type: [settingSpriteFrameList] })
	rightsContentSFList: settingSpriteFrameList[] = [];


    // 点击tab
    onClickTab(event, data:any){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		

        this.tabNodeList.forEach((tabNode, index) => {
			let activeNode = tabNode.getChildByName("active");
			if(activeNode) {
				activeNode.active = tabNode == event.target;
			};
			this.tabViewList[index].active = tabNode == event.target;
		})
    }

	onReturnClick(e: any) {
		EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.SettingPrefab);
	}


	//打开预制体时还原为上次的设置
	initSetting() {
		this.musicToggle.isChecked = AudioManager.getInstance().getSwitchMusic();
		this.effectToggle.isChecked = AudioManager.getInstance().getSwitchEffect();
		this.shockToggle.isChecked = AudioManager.getInstance().getShakeSwitch() == 1;
		this.dialectToggle.isChecked = AudioManager.getInstance().getLangType() == LANG_TYPE.DIALET;
	}

	onLoad() {
		this.initSetting();
		this.VerLabel.string = `游戏版本: v${ClientInfo.AppVer}(${String(ClientInfo.HallVer)})`;
		this.accountLabel.string = GCache.User.getUserMid();

		// this.realNameNode.active = GCache.User.getUserIsRealName();
	};

	/**
	 * 音乐开关点击
	 * @param event 
	 */
	onMusicChecked() {
		AudioManager.getInstance().setSwitchMusic(this.musicToggle.isChecked);
	}

	/**
	 * 音乐开关点击
	 * @param event 
	 */
	onEffectChecked() {
		AudioManager.getInstance().setSwitchEffect(this.effectToggle.isChecked);
	}

	/**
	 * 震动开关点击
	 * @param event 
	 */
	onShockChecked() {
		AudioManager.getInstance().setShakeSwitch(this.shockToggle.isChecked ? 1 : 0)
	}

	/**
	 * 方言开关点击
	 * @param event 
	 */
	onDialectChecked() {
		AudioManager.getInstance().setLangType(this.dialectToggle.isChecked ? LANG_TYPE.DIALET : LANG_TYPE.MANDARIN);
	}

	/**
	 * 权限按钮点击事件
	 * @param event 
	 */
	onRightsBtnClicked(event: EventTouch, custom: string) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

		let rightType = Number(custom);

		// 意见反馈显示客户反馈界面
		if(rightType == SettingRightsShowType.Feedback) {
			PopupController.getInstance().onOpenView("", UIID.CustomerCarePrefab, {'from': 'hall'})
			return;
		}

		this.rightsShowNode.active = true;

		this.rightsContentNode.removeAllChildren();
		this.rightsContentNode.parent.parent.getComponent(ScrollView).scrollToTop();
		if(this.rightsTitleSFList[rightType]) {
			this.rightsTitleSprite.spriteFrame = this.rightsTitleSFList[rightType];
			this.rightsContentSFList[rightType].sfList.forEach((sf) => {
				let node = new Node();
				node.layer = Layers.Enum.UI_2D //这句非常重要,否则无论如何显示不出来
				let newSprite = node.addComponent(Sprite);
				// newSprite.sizeMode = Sprite.SizeMode.CUSTOM;	
				// newSprite.type = Sprite.Type.SIMPLE;
				newSprite.spriteFrame = sf;
				node.parent = this.rightsContentNode;
			})
		}
	}

	/**
	 * 关闭权限界面点击事件
	 * @param event 
	 */
	onCloseRightsBtnClicked(rightType: number) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.rightsShowNode.active = false;
	}

	// 保存设置信息
	saveSetting() {
		AudioManager.getInstance().setSwitchEffect(this.effectToggle.isChecked);
		AudioManager.getInstance().setSwitchMusic(this.musicToggle.isChecked);
		AudioManager.getInstance().save();
	}

	onDestroy() {
		this.saveSetting();
	};

}



