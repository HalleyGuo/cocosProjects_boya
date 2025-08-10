
import { Label, Node, Sprite, Toggle, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { AppEvent } from '../../../config/AppEvent';
import { GameRes } from '../../../config/GameRes';
import { UIID } from '../../../config/UIConfig';
import SpriteFrameLoad from '../../../framework/gui/sprite/SpriteFrameLoad';
import { resLoader } from '../../../framework/loader/ResLoader';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Platform } from '../../../platform/Platform';
const { ccclass, property, menu } = _decorator;

/**
 * Name = prefab_playerCenter
 * URL = db://assets/resources/prefab/prefab_playerCenter.ts
 * Time = Thu Apr 07 2022 11:37:28 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('prefab_playerCenter')
//方便编辑器识别的菜单项目
@menu('prefab/hall/playerCenter')

export class prefab_playerCenter extends BaseComponent {
	//性别选择按钮父节点
	@property(Node)
	sexBtnNode: Node = null!;
	//银币数量
	@property(Label)
	coinLabel: Label = null!;
	//用户昵称
	@property(Label)
	userName: Label = null!;
	//用户ID
	@property(Label)
	userID: Label = null!;

	@property(Label)
	otherUserID: Label = null!;
	//用户头像
	@property(Node)
	headNode: Node = null!;

	userSexNum: number;
	//修改性别缓存
	cacheSex = null;

	onLoad() {
		this.updateUserInfo();
	};

	/** override */
	protected onInitModuleEvent() {
		//用户信息更新
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateUserInfo)
	}

	//更新用户信息
	updateUserInfo() {
		this.coinLabel.string = Utils.string_matchStr(GCache.User.getUserMoneyByID(0));//货币类型 0:银币，1：金条 2：兑换券
		this.userName.string = GCache.User.getUserName();
		this.userID.string = GCache.User.getUserMid("");
		this.otherUserID.string = this.userID.string;
		this.changeBtnActive();
		this.changeSex(GCache.User.getUserSex());
	}

	onClick(e: any, custom: string) {
		if (custom == "close") {
			if (this.cacheSex != null) {
				let sex = this.cacheSex
				let body = {
					sex: sex,
				}
				EventManager.dispatch(AppEvent.NET_REQ_SET_USERINFO, body)
			}
			// this.node.destroy();
			EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PlayerInfoCenter);
		}
	}

	onSexClick(e: any, custom: string) {//修改性别点击监听
		if (custom == "man") {
			this.changeSex(1);
			this.cacheSex = 1
		} else if (custom == "woman") {
			this.changeSex(2);
			this.cacheSex = 2
		} else if (custom == "private") {
			this.changeSex(0);
			this.cacheSex = 0
			// EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GameRes.Audio_Bet_Yellow_Light);
		}
	}

	changeSex(value: number) { //修改默认头像
		let node = this.headNode.getComponent(SpriteFrameLoad);
		let headArray = GCache.User.getUserHeadArray();

		if (value == 2) {
			node.reloadRes(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
		} else {
			node.reloadRes(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
		}
		if (headArray && headArray.b != "") {
			let self = this;
			resLoader.loadRemote(headArray.b, { ext: '.jpg' }, (err, imageAsset) => {
				if (!imageAsset) { //资源可能还在加载中
					return
				}
				if (!self.node || self.node.isValid == false) {
					return;
				}
				this.headNode.removeAllChildren();
				let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
				if (spriteFrame) {
					this.headNode.getComponent(Sprite).spriteFrame = spriteFrame;
				}
			})
		}
	}


	changeBtnActive() {//修改性别按钮状态
		this.userSexNum = GCache.User.getUserSex();
		if (this.userSexNum == 1) {
			this.sexBtnNode.getChildByName("Toggle1").getComponent(Toggle).isChecked = true;
		} else if (this.userSexNum == 2) {
			this.sexBtnNode.getChildByName("Toggle2").getComponent(Toggle).isChecked = true;
		} else {
			this.sexBtnNode.getChildByName("Toggle3").getComponent(Toggle).isChecked = true;
		}
	}

	//复制ID
	onClickCopy(e: any) {
		Platform.copyClipboard(GCache.User.getUserMid())
	}

	start() {

	};

	//销毁
	onDestroy() {

	};

}

