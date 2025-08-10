
import { ImageAsset, Node, ScrollView, SpriteFrame, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { StoreKey } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { LocalStorage } from '../../base/framework/LocalStorage';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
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

    @property({ tooltip: "隐私保护内容指引节点", type: Node })
    privateHelpNode: Node = null!;

	@property({ tooltip: "隐私保护内容节点", type: Node })
    privateNode: Node = null!;

	@property({ tooltip: "服务协议内容节点", type: Node })
    serverNode: Node = null!;

    //正文节点
    @property({ tooltip: "正文节点", type: Node })
    contentNode: Node = null!;
    //滚动容器
    @property({ tooltip: "滚动容器", type: Node })
    scrollContent: Node = null!;

    @property({ tooltip: "滚动条节点", type: Node })
    scrollowBarNode: Node = null!;

    @property({ tooltip: "两个按钮的父节点", type: Node })
    nodeTwoBtn: Node = null!;

    @property({ tooltip: "一个按钮的父节点", type: Node })
    nodeOneBtn: Node = null!;

    //无内容时的节点
    @property({ tooltip: "无内容时的节点", type: Node })
    nodeNoTips: Node = null!;

    //用户协议图集
    _userAgreeRes: Map<number, ImageAsset> = new Map();
    //隐私政策图集
    _priRes: Map<number, ImageAsset> = new Map();
    //当前最大资源加载数量
    _curMaxResNum = -1;
    //当前类型
    _currowType = 0;
    /**缓存的精灵帧 */
	_spriteFrameCache: { [name: string]: SpriteFrame } = {};

    _isLoad: boolean = false;
    constructor() {
        super();
        this.preLoad();
    }
    //预加载
    preLoad() {
        let self = this;
        let len1 = GameRes.Picture_UserPrivacyPolicy.length
        for (let i = 0; i < len1; i++) {
            let oneResConf = GameRes.Picture_UserPrivacyPolicy[i];
            resLoader.load(oneResConf.bundle, oneResConf.path, ImageAsset, (err: Error | null, imageAsset) => {
                if (err || !self._priRes) {
                    this.print("隐私政策资源加载失败-------",err)
                    return;
                }
                self._priRes.delete(i);
                self._priRes.set(i, imageAsset);
                if (self._currowType == 2 && len1 == self._priRes.size) {
                    self.onLoadCallback(self._currowType);
                }
            });
        };
        let len2 = GameRes.Picture_UserAgree.length
        for (let i = 0; i < len2; i++) {
            let oneResConf = GameRes.Picture_UserAgree[i];
            resLoader.load(oneResConf.bundle, oneResConf.path, ImageAsset, (err: Error | null, imageAsset) => {
                if (err || !self._userAgreeRes) {
                    this.print("服务协议资源加载失败-------",err)
                    return;
                }
                self._userAgreeRes.delete(i);
                self._userAgreeRes.set(i, imageAsset);
                if (self._currowType == 1 && len2 == self._userAgreeRes.size) {
                    self.onLoadCallback(self._currowType);
                }
            });
        }

    }
    onLoad() {
        let comp = null;
        let currowType = null;
        comp = this.node.getComponent("DelegateComponent")
        if (comp) {
            let params = Utils.table_verify(comp.getParams());
            currowType = params["type"];
        }
        this.privateHelpNode.active = Platform.checkPrivacyContract();
        // Platform.onNeedPrivacyAuthorization_WX("exposureAuthorization");
        this._currowType = currowType ? currowType : 2;
        this._isLoad = true;
        this.updateView();
    };

    start() {
        if (this._currowType == 2) {
            this.onClickMenuPrivatePro();
        } else {
            this.onClickMenuUserAgree();
        }
    }

    /** 更新界面 */
    updateView() {
        let isAgree = LocalStorage.get(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
        if (!isAgree) {
            this.nodeTwoBtn.active = true;
            this.nodeOneBtn.active = false;
        } else {
            this.nodeTwoBtn.active = false;
            this.nodeOneBtn.active = true;
        }
        this.nodeNoTips.active = true;
    }
    //点击了用户协议
    onClickMenuUserAgree(e = null) {
        if (e) {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        }
        // this._updateTabStatus(false)
        this.privateNode.active = false;
        this.serverNode.active = true;
        this.onLoadUserAgree();
        this.scrollContent.getComponent(ScrollView).scrollToTop(0.01, false);

    }

    // 顶部tab页选中切换
    // _updateTabStatus(isPrivacy: boolean){
    //     let serverSprite = this.menuUserAgree.getChildByName("img").getComponent(Sprite); // 服务协议
    //     serverSprite.spriteFrame = this.imgAtlas.spriteFrames[isPrivacy ? "tab_unsel" : "tab_sel"]
    //     this.menuUserAgree.getComponent(Button).interactable = isPrivacy;
        
    //     let privacySprite = this.menuPrivatePro.getChildByName("img").getComponent(Sprite);// 隐私政策
    //     privacySprite.spriteFrame = this.imgAtlas.spriteFrames[isPrivacy ? "tab_sel" : "tab_unsel"]
    //     this.menuPrivatePro.getComponent(Button).interactable = !isPrivacy;
    // }

    //点击了隐私协议
    onClickMenuPrivatePro(e = null) {
        if (e) {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        }
        // this._updateTabStatus(true)
        this.privateNode.active = true;
        this.serverNode.active = false;
        this.onLoadPrivacyPolicy();
        this.scrollContent.getComponent(ScrollView).scrollToTop(0.01, false);

    }

    /** 点击了隐私保护指引 */
    onClickPrivateHelp(e = null) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        Platform.openPrivacyContract_WX();
    }

    //点击了同意
    onClickSure() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, true);
        Platform.onNeedPrivacyAuthorization_WX("agree");
        EventManager.dispatch(AppEvent.LOGIN_AGREE_PRIVATE, true)
        this.node.destroy();
    }

    //点击了不同意
    onClickNotSure() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        // if (this.nodeTab.active) {
        // 	Platform.onNeedPrivacyAuthorization_WX("disagree");
        // }
        this.node.destroy();
    }

    /** 加载用户协议 */
    onLoadUserAgree() {
        this._curMaxResNum = GameRes.Picture_UserAgree.length;
        this._currowType = 1;
        this.onLoadCallback(this._currowType);
    }

    /** 加载隐私政策 */
    onLoadPrivacyPolicy() {
        this._curMaxResNum = GameRes.Picture_UserPrivacyPolicy.length;
        this._currowType = 2;
        this.onLoadCallback(this._currowType);
    }

    /** 加载完成的回调 */
    onLoadCallback(type: number = 0) {
        if (type == 0) {
            return;
        }
        if (this._isLoad == false) {
            return;
        }

        if (type == 1 && this._userAgreeRes.size == this._curMaxResNum) {
            this.contentNode.destroyAllChildren();
            this.nodeNoTips.active = false;
            for (let i = 0; i < this._curMaxResNum; i++) {
                this._addSprite(this._userAgreeRes.get(i))
            }
        } else if (type == 2 && this._priRes.size == this._curMaxResNum) {
            this.contentNode.destroyAllChildren();
            this.nodeNoTips.active = false;
            for (let i = 0; i < this._curMaxResNum; i++) {
                this._addSprite(this._priRes.get(i))
            }
        }
    }

    _addSprite(imageAsset: ImageAsset){
        if(imageAsset){
            let _key = imageAsset._nativeUrl
            if(Utils.string_isEmpty(_key)){
                _key = imageAsset._uuid;
            }
            let spriteFrame = this._spriteFrameCache[_key];
            if(!spriteFrame){
                spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
                this._spriteFrameCache[_key] = spriteFrame;
            }
            this.contentNode.addChild(this.creatorSpriteNode(spriteFrame));
        }
    }

    creatorSpriteNode(spriteFrame: SpriteFrame): Node {
        let node = Utils.create_2DSprite(spriteFrame, "Sprite");
        node.setScale(0.9,0.9);
        return node;
    }

	onClickClose(){
		this.node.destroy();
	}

    //销毁
    onDestroy() {
        // Object.keys(this._spriteFrameCache).forEach((k) => {
        //     let spriteFrame = this._spriteFrameCache[k] as SpriteFrame;
        //     if(spriteFrame?.isValid){
        //         spriteFrame.decRef()
        //     }
        // });
        this._spriteFrameCache = {}
    };

}

