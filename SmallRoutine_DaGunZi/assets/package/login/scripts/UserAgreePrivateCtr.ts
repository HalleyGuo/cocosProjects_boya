
import { ImageAsset, LabelComponent, Node, SpriteFrame, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { AppEvent } from '../../../config/AppEvent';
import { GameRes } from '../../../config/GameRes';
import { GameTxt } from '../../../config/GameTxt';
import { DelegateComponent } from '../../../framework/layer/DelegateComponent';
import { resLoader } from '../../../framework/loader/ResLoader';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Platform } from '../../../platform/Platform';
import { LocalStorage } from '../../../framework/LocalStorage';
import { StoreKey } from '../../../config/GameConstant';
const { ccclass, property } = _decorator;

/**
 * Name = UserAgreePrivateCtr
 * URL = db://assets/package/login/scripts/UserAgreePrivateCtr.ts
 * Time = Thu Aug 04 2022 17:12:23 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 * 用户协议和隐私政策
 */

@ccclass('UserAgreePrivateCtr')
export class UserAgreePrivateCtr extends BaseComponent {

	//正文标题
	@property({ tooltip: "隐私保护内容指引节点", type: Node })
	privateHelpNode: Node = null!;
	//正文标题
	@property({ tooltip: "标题内容", type: Node })
	titleNode: Node = null!;

	//正文节点
	@property({ tooltip: "正文节点", type: Node })
	contentNode: Node = null!;

	@property({ tooltip: "滚动条节点", type: Node })
	scrollowBarNode: Node = null!;

    @property({ tooltip: "两个按钮的父节点", type: Node })
    nodeTwoBtn: Node = null!;

    @property({ tooltip: "一个按钮的父节点", type: Node })
    nodeOneBtn: Node = null!;

    //TAB标签
    @property({ tooltip: "TAB标签", type: Node })
    nodeTab: Node = null!;

	//用户协议图集
	_userAgreeRes: Map<number, ImageAsset> = new Map();
	//隐私政策图集
	_priRes: Map<number, ImageAsset> = new Map();
	//当前最大资源加载数量
	_curMaxResNum = -1;
	//当前类型
	_currowType = 0;

	constructor() {
		super();
		this.preLoad();
	}
	//预加载
	preLoad() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		let self = this;
		for (let i = 0; i < GameRes.Picture_UserPrivacyPolicy.length; i++) {
			let oneResConf = GameRes.Picture_UserPrivacyPolicy[i];
			resLoader.load(oneResConf.bundle, oneResConf.path, ImageAsset, (err: Error | null, imageAsset) => {
				if (err || !self._priRes) {
					return;
				}

				self._priRes.delete(i);
				self._priRes.set(i, imageAsset);
				if (self._currowType == 2) {
					self.onLoadCallback(self._currowType);
				}
			});
		};
		for (let i = 0; i < GameRes.Picture_UserAgree.length; i++) {
			let oneResConf = GameRes.Picture_UserAgree[i];
			resLoader.load(oneResConf.bundle, oneResConf.path, ImageAsset, (err: Error | null, imageAsset) => {
				if (err || !self._userAgreeRes) {
					return;
				}
				self._userAgreeRes.delete(i);
				self._userAgreeRes.set(i, imageAsset);

				if (self._currowType == 1) {
					self.onLoadCallback(self._currowType);
				}
			});
		}

	}
	onLoad() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let params = comp.getParams();
			if (params && params.type == 0) {
                this.nodeTab.active = false;
				this.onLoadUserAgree();
			} else if (params && params.type == 1) {
                this.nodeTab.active = false;
				this.onLoadPrivacyPolicy()
			} else if (params && params.type == 2) {
                this.nodeTab.active = true;
                this.onLoadPrivacyPolicy()
			}
		}
		this.privateHelpNode.active = Platform.checkPrivacyContract();

        let isAgree = LocalStorage.get(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
        if (!isAgree) {
            this.nodeTwoBtn.active = true;
            this.nodeOneBtn.active = false;
        } else {
            this.nodeTwoBtn.active = false;
            this.nodeOneBtn.active = true;
        }
		Platform.onNeedPrivacyAuthorization_WX("exposureAuthorization");
	};

    onClickTab(event: Event, custom: string) {
        let clickType = Utils.number_valueOf(custom);
        if (this._currowType != clickType) {
            if (clickType == 1) {
                this.onLoadUserAgree()
            } else if (clickType == 2) {
                this.onLoadPrivacyPolicy()
            }
        }
    }

	/** 加载用户协议 */
	onLoadUserAgree() {
		this.titleNode.getComponent(LabelComponent).string = GameTxt.userAgree_title;
		this._curMaxResNum = GameRes.Picture_UserAgree.length;
		this._currowType = 1;
		this.onLoadCallback(this._currowType);
	}
	/** 加载隐私政策 */
	onLoadPrivacyPolicy() {
		this.titleNode.getComponent(LabelComponent).string = GameTxt.userPrivate_title;
		this._curMaxResNum = GameRes.Picture_UserPrivacyPolicy.length;
		this._currowType = 2;
		this.onLoadCallback(this._currowType);
	}
	/** 加载完成的回调 */
	onLoadCallback(type: number = 0) {
		if (type == 0) {
			return;
		}
		if (!this.node || this.node.isValid == false) {
			return;
		}

		if (type == 1 && this._userAgreeRes.size == this._curMaxResNum) {
			this.contentNode.destroyAllChildren();
			for (let i = 0; i < this._curMaxResNum; i++) {
				let imageAssert = this._userAgreeRes.get(i);
				if (imageAssert) {
					let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAssert);
					if (spriteFrame) {
						this.contentNode.addChild(this.creatorSpriteNode(spriteFrame));
					}
				}

			}
		} else if (type == 2 && this._priRes.size == this._curMaxResNum) {
			this.contentNode.destroyAllChildren();

			for (let i = 0; i < this._curMaxResNum; i++) {
				let imageAssert = this._priRes.get(i);
				if (imageAssert) {
					let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAssert);
					if (spriteFrame) {
						this.contentNode.addChild(this.creatorSpriteNode(spriteFrame));
					}
				}

			}
		}

	}

	creatorSpriteNode(spriteFrame: SpriteFrame): Node {
		let node = Utils.create_2DSprite(spriteFrame, "Sprite");
		return node;
	}


	onClickCallback(e) {
		this.node.destroy();
	}

    //点击了同意
    onClickSure() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GameRes.Audio_Button_Click);
        LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, true);
        Platform.onNeedPrivacyAuthorization_WX("agree");
        
        EventManager.dispatch(AppEvent.LOGIN_AGREE_PRIVATE, true)

        this.node.destroy();
    }

    //点击了不同意
    onClickNotSure() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GameRes.Audio_Button_Click);
        // Platform.onNeedPrivacyAuthorization_WX("disagree");
        this.node.destroy();
    }

	/** 点击了隐私保护指引 */
	onClickPrivateHelp(e = null) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GameRes.Audio_Button_Click);
		Platform.openPrivacyContract_WX();
	}
	//销毁
	onDestroy() {

	};

}

