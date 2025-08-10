
import { Button, EditBox, Label, Node, ProgressBar, Toggle, view, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { AppEvent } from '../../../config/AppEvent';
import { LoginStateCode, StoreKey, UserLoginState, UserLoginType } from '../../../config/GameConstant';
import { GameTxt } from '../../../config/GameTxt';
import { UIID } from '../../../config/UIConfig';
import { inf_LoginViewInfo } from '../../../framework/InterfaceDefines';
import { LocalStorage } from '../../../framework/LocalStorage';
import { Logger } from '../../../framework/log/Logger';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Platform } from '../../../platform/Platform';
const { ccclass, property, menu } = _decorator;

/**
 * Name = loginCtr
 * URL = db://assets/package/login/loginCtr.ts
 * Time = Tue Apr 26 2022 11:28:24 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('loginCtr')

//方便编辑器识别的菜单项目
@menu('package/login/loginCtr')
export class loginCtr extends BaseComponent {

    @property({ tooltip: "数字进度", type: Label })
    progressNum: Label = null!;

    @property({ tooltip: "加载文字", type: Label })
    progressLabel: Label = null!;

    @property({ tooltip: "登录按钮", type: Button })
    btnLogin: Button = null!;

    @property({ tooltip: "输入节点", type: Node })
    nodeEditBox: Node = null!;

    @property({ tooltip: "输入框", type: EditBox })
    editBox: EditBox = null!;


    @property({ tooltip: "文字提示节点", type: Node })
    nodeTip: Node = null!;

    @property({ tooltip: "进度条组件", type: ProgressBar })
    progressNode: ProgressBar = null!;

    @property({ tooltip: "复选框 是否同意", type: Toggle })
    toggleAgree: Toggle = null!;


    tipIndex: number = 0;
    targetProgress: number = 0;
    isChangeScene: boolean = false;
    //wx平台的授权按钮
    autoSettingButton = null;
    //wx平台的授权按钮上次的显示状态
    autoSettingButtonVisible = false;
    //登录传递的参数
    loginParam: inf_LoginViewInfo = { access_token: null, openId: null, userinfo: null };
    //是否是微信登录
    _isWxLogin: boolean = false;
    //上次登录的错误吗
    _lastLoginFailCode: number = 0;
    //登录类型
    _loginType: number = UserLoginType.Notoken;
    constructor() {
        super();
        if (!GCache.firstRunLoadSuccess) {
            return;
        }
    }
    /** overload */
    onInitModuleEvent() {
        //授权按钮创建成功
        this.addModelListener(AppEvent.PLATFORM_AUTHSETTING_UPDATE, this.respAuthButtonCreator)
        //平台登录失败
        this.addModelListener(AppEvent.LOGIN_PLATFORM_FAIL, this.respPlatformFail)
        //平台获取数据成功
        this.addModelListener(AppEvent.LOGIN_PLATFORM_SUCCESS, this.respPlatformSuccess)
        //用户隐私同意状态有更新
		this.addModelListener(AppEvent.LOGIN_AGREE_PRIVATE, this.respUserAgreePrivate)
    }

    onLoad() {
        //设置授权按钮的坐标
        Platform.WxAuthSettingButtonParam = Utils.node_PositionSizeToScreen(this.btnLogin.node);

        this._isWxLogin = Platform.isWXPlatform();
        this.updateLoginButtonVisible(false);
        this.nodeTip.active = false;
        this.nodeEditBox.active = false;
        this.editBox.node.active = true;

        this._loginType = UserLoginType.Notoken;
        if (this._isWxLogin) {
            this._loginType = UserLoginType.WechatLogin;
            this.editBox.string = Utils.nullToDefault(GCache.User.getLastlocalToken(), "");

        } else {
            this.editBox.string = GCache.User.getLastLoginValueByKey("guid", "");
        }
        //* 注意:若上次记录的登录类型和本次不一致 则清空上次的登录记录
        if (GCache.User.getLastlocalLoginType() != this._loginType) {
            GCache.User.cleanLastlocalLoginInfo();
        }

        // this.progressNode.node.active = false
        this.tipIndex = 0;

        this.toggleAgree.isChecked = this.getLastCheckAgree();

        this.loginParam = { access_token: null, openId: null, userinfo: null };

        if (!GCache.firstRunLoadSuccess) {
            this.updateLabelTips()
        }

        this.addModelListener(AppEvent.LOGIN_SEND_SHOW, this.onReceiveLoginData)

    }

    start() {
        this.addScheduler(3, this.updateLabelTips)
    }

    //用户隐私协议状态有更新
	respUserAgreePrivate(event, state) {
		this.toggleAgree.isChecked = state;
	}
    //获取勾选状态
    getLastCheckAgree(): boolean {
        return LocalStorage.get(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
    }
    //获取用户协议与隐私政策同意状态 
    checkIsAgree(): boolean {
        let res = LocalStorage.get(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
        console.log("获取用户协议与隐私政策同意状态===>", res)
        this.toggleAgree.isChecked = res;
        return res
    }

    //更新加载文字
    updateLabelTips() {
        if (!GameTxt.loginContentTips[this.tipIndex]) {
            this.tipIndex = 0
        }
        this.progressLabel.string = GameTxt.loginContentTips[this.tipIndex]
        this.tipIndex = this.tipIndex + 1
    }
    //更新加载进度
    updateLoading() {
        if (this.progressNode.progress <= 1) {
            this.progressNode.progress += 0.01;
            this.targetProgress = Math.ceil(this.progressNode.progress * 100);
            if (this.targetProgress >= 100) {
                this.targetProgress = 100;
            }
            this.progressNum.string = `${this.targetProgress}%`;
        }
        if (this.progressNode.progress >= 1 && this.isChangeScene == false) {
            this.isChangeScene = true;
            GCache.firstRunLoadSuccess = true
            this.onReceiveLoginData(null, "null")
        }
    }
    //编辑结束
    updateEditBoxEnd() {
        this.editBox.string = Utils.nullToDefault(Utils.string_trim(this.editBox.string), "");
        this.editBox.string = Utils.nullToDefault(Utils.string_clearBr(this.editBox.string), "");

        this.loginParam = { access_token: this.editBox.string, openId: null, userinfo: null };
        this.startLogin()
    }
    //开始登录
    startLogin() {
        if (this.loginParam.access_token == null) {
            this.nodeEditBox.active = (this._isWxLogin == false);
            this.updateLoginButtonVisible(true);
            return
        }
        if (this.toggleAgree.isChecked == false) {
            this.nodeEditBox.active = (this._isWxLogin == false);
            this.updateLoginButtonVisible(true);
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.loginCheckAgree });
            return;
        }
        //* 注意:若上次记录的token和本次不一致 则清空上次的登录记录
        let lastKey = GCache.User.getLastlocalToken();
        if (!this._isWxLogin) {
            lastKey = GCache.User.getLastLoginValueByKey("guid", null);
        }
        if (lastKey != this.loginParam.access_token) {
            GCache.User.cleanLastlocalLoginInfo();
        }

        //更新勾选状态
        LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, true);
        //发送登录命令
        EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN, this.loginParam)
    }
    //外部传递的事件
    onReceiveLoginData(event, param: any) {
        // alert("接收登录数据参数===>"+param)
        this.stopAllScheduler()

        if (!GCache.firstRunLoadSuccess) {  //首次启动 需要先加载
            this.progressNode.progress = 0;
            this.updateLoginButtonVisible(false);
            this.nodeEditBox.active = false
            this.nodeTip.active = true
            this.progressNode.node.active = true
            let width = view.getDesignResolutionSize().width;
            this.progressNode.getComponent(ProgressBar).totalLength = width;
            this.addScheduler(3, this.updateLabelTips)
            this.addScheduler(0.01, this.updateLoading)
        } else {
            this.progressNode.progress = 1;
            //执行到这 肯定加载完毕了
            this.updateLoadingEnd()
        }
    }
    /** 加载结束之后 */
    updateLoadingEnd() {
        this.nodeTip.active = false
        // this.progressNode.node.active = false

        if (!this._isWxLogin) {
            // GCache.User.cleanLastlocalLoginInfo();
        }
        /** 先判断是否有登录成功的记录 */
        let lastLoginInfo = GCache.User.getLastlocalLoginInfo();
        console.log("上次登录的历史", lastLoginInfo);
        /** 判断是否勾选协议 */
        let isAgree = this.checkIsAgree();
        if (isAgree && lastLoginInfo && GCache.User.getLoginState() == UserLoginState.None) {
            Logger.logView("[Login] 检测到有上次登录历史，开始自动登录")
            this.updateLoginButtonVisible(false);
            this.nodeEditBox.active = false;

            this.loginParam = { access_token: null, openId: null, userinfo: null };
            if (this._isWxLogin) {
                this.loginParam.access_token = GCache.User.getLastlocalToken();
                if (Utils.string_isEmpty(this.loginParam.access_token) == false && Utils.string_isEmpty(this.loginParam.openId) == false) {
                    EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN, this.loginParam);
                    return;
                }

            } else {
                this.loginParam.access_token = GCache.User.getLastLoginValueByKey("guid");
                if (Utils.string_isEmpty(this.loginParam.access_token) == false) {
                    EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN, this.loginParam);
                    return;
                }
            }
        }
        if (this._isWxLogin) {
            this.nodeEditBox.active = false
            if (this.loginParam && this.loginParam.access_token) {
                this.loginParam = { access_token: null, openId: null, userinfo: null };

                this.updateLoginButtonVisible(true);
            } else {
                this.updateLoginButtonVisible(false);
                //请求平台获取用户信息
                Platform.reqPlatformLoginInfo()
            }
        } else {
            this.updateLoginButtonVisible(true);
            this.nodeEditBox.active = true
        }
    }

    //平台返回的登录失败
    respPlatformFail(event, errorCode: number) {
        Logger.logView(`平台返回的登录失败 errorCode = ${errorCode}`)
        this._lastLoginFailCode = errorCode;
        if (errorCode <= LoginStateCode.platform_fail_wx_access_token_error) {
            //全是wx平台的错误
            if (errorCode == LoginStateCode.platform_fail_wx_notAuthSetting) {
                //未取得授权

            } else {
                //其他错误

            }
            this.loginParam = { access_token: null, openId: null, userinfo: null };
            this.updateLoginButtonVisible(true);
        }
    }
    //平台获取用户信息成功
    respPlatformSuccess(event, param) {
        Logger.logView("平台获取登录信息成功===>")
        Logger.table(param)
        Platform.updateWxAuthSettingButtonVisible(false);
        this.loginParam = param
        //暂时直接登录成功
        this.startLogin()
    }
    //授权按钮创建成功
    respAuthButtonCreator(event, button) {
        if (button) {
            Platform.updateWxAuthSettingButtonVisible(true);
            this.updateLoginButtonVisible(false);
        } else {
            this.updateLoginButtonVisible(true);
            Platform.updateWxAuthSettingButtonVisible(false);
        }

        Platform.onNeedPrivacyAuthorization_WX(null, () => {
            let isAgree = this.checkIsAgree();
            if (!isAgree) {
                let param = {
                    type: 2,
                }
                let callbackArgs = {
                    onAdded: Utils.handler(this, this.onCallbackOpenView),
                    onRemoved: Utils.handler(this, this.onCallbackCloseView),
                }
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.UserAgreePrivatePrefab, param, callbackArgs);
            }
        })
    }
    //更新登录按钮的显示和隐藏状态
    updateLoginButtonVisible(visible: boolean) {
        this.btnLogin.node.active = visible;
        // this.btnLogin.node.
        if (visible == true) {
            Platform.updateWxAuthSettingButtonVisible(false);
        }
    }
    //联系客服事件监听
    onClickKefu(event: Event) {
        console.log("联系客服======>>");
        Platform.openCustomerServiceConversation();
    }
    //登录按钮事件监听
    onClickLogin(event: Event) {
        if (event && event.type == "touch-end") {
            console.log("登录按钮======>>");
            if (this.loginParam.access_token == null) {
                if (this._isWxLogin) {
                    this.updateLoginButtonVisible(false);
                    //请求平台获取用户信息
                    Platform.reqPlatformLoginInfo();

                } else {
                    this.updateEditBoxEnd()
                }
            } else {
                this.startLogin()
            }


        }
    }
    //点击了用户协议
    onClickUserAgree(event) {
        console.log("点击了用户协议");
        let param = {
            type: 0,
        }
        let callbackArgs = {
            onAdded: Utils.handler(this, this.onCallbackOpenView),
            onRemoved: Utils.handler(this, this.onCallbackCloseView),
        }
        EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.UserAgreePrivatePrefab, param, callbackArgs);

    }
    //点击了隐私政策
    onClickPrivate(event) {
        console.log("点击了隐私政策");
        let param = {
            type: 1,
        }
        let callbackArgs = {
            onAdded: Utils.handler(this, this.onCallbackOpenView),
            onRemoved: Utils.handler(this, this.onCallbackCloseView),
        }
        EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.UserAgreePrivatePrefab, param, callbackArgs);
    }
    //点击了适龄提示
    onClickNotice(event) {
        let param = {
            title: GameTxt.userEnoughAge_title,
            alignLeftTop: true,
            txt_desc: GameTxt.app_notice_content,         //正文内容
        }
        let callbackArgs = {
            onAdded: Utils.handler(this, this.onCallbackOpenView),
            onRemoved: Utils.handler(this, this.onCallbackCloseView),
        }
        EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.PopWindow, param, callbackArgs);

    }
    /** 点击了用户协议和隐私政策的钩 */
    onClickUserAgreePrivate(event) {
        let state = !this.toggleAgree.isChecked;
        console.log("点击了用户协议和隐私政策的钩" + state)
        LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, state);
        if (state == true) {
            Platform.onNeedPrivacyAuthorization_WX(null, () => {
                let param = {
                    type: 2,
                }
                let callbackArgs = {
                    onAdded: Utils.handler(this, this.onCallbackOpenView),
                    onRemoved: Utils.handler(this, this.onCallbackCloseView),
                }
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.UserAgreePrivatePrefab, param, callbackArgs);
            })
        }
    }
    //二级页面的打开回调
    onCallbackOpenView() {
        if (this.node && this.node.active) {
            this.updateLoginButtonVisible(false);
        }
        Platform.updateWxAuthSettingButtonVisible(false);
    }

    //二级页面的关闭回调
    onCallbackCloseView() {
        if (Platform.WxAuthSettingButton) {
            Platform.updateWxAuthSettingButtonVisible(true);
            if (this.node && this.node.active) {
                this.updateLoginButtonVisible(false);
            }
        } else {
            if (this.node && this.node.active) {
                this.updateLoginButtonVisible(true);
            }
        }
    }


    onDestroy() {
        Platform.updateWxAuthSettingButtonVisible();
    }

}

