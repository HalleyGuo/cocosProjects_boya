/**
 * Name = Platform
 * URL = db://assets/platform/Platform.ts
 * Time = Wed Apr 27 2022 14:05:27 GMT+0800 (中国标准时间)
 * Author = xueya
 * 平台管理
 */

import { error, screen, sys, view } from "cc";
import { AppCustomConfig } from "../../../config/AppCustomConfig";
import { ClientInfo } from "../../../config/ClientInfo";
import { GameConfig, GameSwitchConf } from "../../../config/GameConfig";
import { GameTxt } from "../../../config/GameTxt";
import { Logger } from "../../../utils/Logger";
import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { GConstants, StoreKey } from "../config/GameConstant";
import { GameRes } from "../config/GameRes";
import { Encrypt } from "../framework/crypto/Encrypto";
import { inf_LoginViewInfo } from "../framework/InterfaceDefines";
import { LocalStorage } from "../framework/LocalStorage";
import { EventManager } from "../framework/manager/EventManager";
import { HttpRequest } from "../framework/network/HttpRequest";
import { Network } from "../framework/network/NetState";
import { WXSdk } from "./weixin/WXSdk";
import { WXSdk_AuthSetting, WXSdk_VibrateShortType, _InterFace_WXSdk_ButtonStyle, _InterFace_WXSdk_SystemInfo, __InterFace_WXSdk_OnShareAppMessage, __InterFace_WXSdk_OnShareTimeline, __InterFace_WXSdk_ShowLoading } from "./weixin/WXSdkDefines";


class _Platform {
    private static _instance = null;
    private _orientation: string;
    public static get instance(): _Platform {
        if (!this._instance || this._instance == null) {
            this._instance = new _Platform();
        }
        return this._instance;
    }
    //当前平台
    _currowPlatForm = sys.platform;
    //设备识别码
    _DeviceID = "";
    //系统信息
    _SystemInfo = null;
    //平台版本
    _platformVer: string = "";
    //sdk版本(基础库)
    _SDKVer: string = "";
    //客户端平台 (ios:iOS微信（包含 iPhone、iPad）android:Android微信 windows:Windows微信 mac:macOS微信)
    _platFormClient = null;
    //设备id
    _Guid = null;
    //物理网卡地址
    _Machineid = null;
    //物理网卡类型
    _MachineModel = null;
    //终端型号
    _PhoneModel = null;
    //终端设备号
    _IMSI = null;
    //_ICCID
    _ICCID = null;
    //imei
    _IMEI = null;
    //移动终端设备所使用的网络运营商(1:移动, 2:联通, 3:电信)
    _PhoneCardType = -1;
    //网络类型 1：wifi  2:2G  3:3G  4:4G  5:5G 6:未知 -1:未知或无网络
    _NetWorkType = -1;
    //信号强弱
    _NetWorkSignal = 3;

    /** 自定义分享好友信息 */
    CustomShareFriendsInfo: __InterFace_WXSdk_OnShareAppMessage = null;
    /** 自定义分享朋友圈信息 */
    CustomSharePYQInfo: __InterFace_WXSdk_OnShareTimeline = null;

    //微信登录code(失效后为空)
    WxLoginCode = null;
    // //微信AccessToken
    // WxAccessToken = null;
    /** 微信授权用户信息 0:未授权 1已授权 -1拒绝授权 */
    WxAuthSettingUserInfo = 0;
    /** 微信授权好友信息 0:未授权 1已授权 -1拒绝授权 */
    WxAuthSettingFriends = 0;
    /** 微信授权游戏圈信息 0:未授权 1已授权 -1拒绝授权 */
    WxAuthSettingClub = 0;
    /** 微信授权录音 0:未授权 1已授权 -1拒绝授权 */
    WxAuthSettingRecord = 0;
    /** 微信授权相册 0:未授权 1已授权 -1拒绝授权 */
    WxWritePhotosAlbum = 0;
    /** 微信授权订阅信息 */
    WxAuthSettingSubscriptions = null;
    /** 微信授权按钮 */
    WxAuthSettingButton = null;
    /** 授权按钮的屏幕参数{pos:?,size:?,img:?,withCredentials:?} */
    WxAuthSettingButtonParam = null;
    /** 授权信息 */
    WxAuthSettingInfo: {};
    /** 手机刘海数据 */
    screenSafeAreaRect = {};

    /** 微信用户信息 */
    WxUserInfo = null;
    /** 平台用户登录的信息 */
    PLogInfo: inf_LoginViewInfo = { access_token: null, openId: null, userinfo: null };
    /** 启动参数 */
    AppLaunchOptions = {};
    /** 显示时附带的参数 */
    AppEnterOptions = {};
    /** 获取设置信息的回调 */
    settingCallback: Function = null
    /**直播状态轮询定时器 */
    private _liveStateHandler = null
    /** 横竖屏切换，当前需要切换的方向 */
    private targetOrientation: string = "portrait";

    constructor() {
        Logger.logPlatform("***************************************")
        Logger.logPlatform("\\\\\\\\\\\\\\\平台初始化\\\\\\\\\\\\\\\\")
        Logger.logPlatform(`当前平台:\n      ${this._currowPlatForm}`)
        Logger.logPlatform(`系统信息:\n`)
        this.dump()
        Logger.logPlatform("\\\\\\\\\\\\\\\平台初始化\\\\\\\\\\\\\\\\")
        Logger.logPlatform("***************************************")
        AppCustomConfig.initCustomConfig(this.isIOS());
        this._listenDeviceOrientationChange()
    }

    /** 初始化支持 */
    initBase() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                this.SystemInfo;
                this.Lang;
                this.PlatFormVersion;
                this.SDKVersion;
                this.ClientPlatform;

                Logger.logPlatform("输出系统信息：====>")
                Logger.table(this._SystemInfo)
                Logger.logPlatform(this._SystemInfo)
                //打开调试开关
                if (ClientInfo.DEBUG == true && this.isWXPlatform() && (this.isAndroid() == true || this.isIOS() == true)) {
                    WXSdk.instance.setEnableDebug(ClientInfo.DEBUG);
                }
                WXSdk.instance.onShareAppMessage(Utils.handler(this, this.getShareFriendFunc));
                WXSdk.instance.onShareTimeline(Utils.handler(this, this.getSharePYQFunc));
                WXSdk.instance.onShareMessageToFriend(Utils.handler(this, this.getShareMessageToFriend));
                WXSdk.instance.onAddToFavorites(Utils.handler(this, this.onAddToFavorites));
                WXSdk.instance.showShareMenu(true, ['shareAppMessage', 'shareTimeline'])

                WXSdk.instance.setKeepScreenOn(true);
            case sys.Platform.DESKTOP_BROWSER:
                this.SystemInfo;
                this.Lang;
                this.PlatFormVersion;
                this.SDKVersion;
                this.ClientPlatform;
            default:
                this.SystemInfo;
                break;
        }
        this.DeviceID;
        this.getLaunchOptionsSync();
        this._initClientInfo();
        this.onGameLiveStateChange();
    }
    /**
     * 记录化设备信息
     */
    private _initClientInfo() {
        ClientInfo.deviceInfo.platformVer = this._platformVer;
        ClientInfo.deviceInfo.machineid = this._Machineid;
        ClientInfo.deviceInfo.machineModel = this._MachineModel;
        ClientInfo.deviceInfo.phoneModel = this._PhoneModel;
        ClientInfo.deviceInfo.guid = this._Guid;
        ClientInfo.deviceInfo.IMSI = this._IMSI;
        ClientInfo.deviceInfo.ICCID = this._ICCID;
        ClientInfo.deviceInfo.IMEI = this._IMEI;
        ClientInfo.deviceInfo.phoneCardType = this._PhoneCardType;
        ClientInfo.deviceInfo.netWorkType = this.NetWorkType;
        ClientInfo.deviceInfo.isIOS = this.isIOS();
    }
    /** 生成唯一设备识别码 */
    private _initDeviceID() {
        let key = "DeviceID";
        let str_1 = Utils.string_format("platform:{0} platformVer:{1} sdkVer:{2}", this._currowPlatForm, this._platformVer, this._SDKVer);

        this._DeviceID = Encrypt.base64_encode(str_1) + "_";
        LocalStorage.set(key, this._DeviceID);
        // Logger.logPlatform("生成唯一设备识别码==>device =", this._DeviceID, str_1)
    }

    /**输出系统信息 */
    dump() {
        sys.dump()
    }
    /** 打开一个Url 并非所有平台有效*/
    openURL(url: string) {
        sys.openURL(url)
    }

    /** 是否是wx平台 */
    isWXPlatform() {
        return this._currowPlatForm == sys.Platform.WECHAT_GAME
    }
    /** 是否是安卓平台 */
    isAndroid() {
        return this.ClientPlatform == "android";
    }
    /** 是否是windows平台 */
    isWindows() {
        return this.ClientPlatform == "windows";
    }

    /** 是否是mac平台 */
    isMac() {
        return this.ClientPlatform == "mac";
    }

    /** 是否是ios平台 */
    isIOS() {
        return this.ClientPlatform == "ios";
    }
    /** 是否支持支付 */
    isCanPay(): boolean {
        return GameSwitchConf.ShopFlag;
    }

    get orientation() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                if (!this._orientation) {
                    this.SystemInfo;
                }
                return this._orientation;
            default:
                let winsize = view.getVisibleSize()
                if (winsize.width > winsize.height) {
                    return "landscape"
                } else {
                    return "portrait"
                }
                break;
        }

    }
    /** 获取设备ID */
    get DeviceID(): string {
        this._initDeviceID();
        return this._DeviceID;
    }
    /** 获取平台语言 */
    get Lang(): string | null {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                this.SystemInfo;
                if (this._SystemInfo) {
                    return this._SystemInfo["language"]
                }
                return null
            case sys.Platform.DESKTOP_BROWSER:
                return sys.language
            default:
                break;
        }
        return null
    }

    /** 获取窗口大小 */
    get windowHeight(): number | null {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                this.SystemInfo;
                if (this._SystemInfo) {
                    return this._SystemInfo["windowHeight"]
                }
                return null
            default:
                break;
        }
        return null
    }

    /** 获取窗口大小 */
    get windowWidth(): number | null {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                this.SystemInfo;
                if (this._SystemInfo) {
                    return this._SystemInfo["windowWidth"]
                }
                return null
            default:
                break;
        }
        return null
    }


    /** 获取平台版本 */
    get PlatFormVersion(): string | null {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME: //微信版本 如:8.0.5
                if (!this._platformVer) {
                    this.SystemInfo;
                    if (this._SystemInfo) {
                        this._platformVer = this._SystemInfo["version"];
                    }
                }
                return this._platformVer
            case sys.Platform.DESKTOP_BROWSER:
                this._platformVer = sys.browserVersion;
                return this._platformVer
            default:
                this._platformVer = ""
                break;
        }
        return this._platformVer
    }
    /** 获取sdk版本 */
    get SDKVersion() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME: //基础库版本 如:2.24.5
                if (!this._SDKVer) {
                    this.SystemInfo;
                    if (this._SystemInfo) {
                        this._SDKVer = this._SystemInfo["SDKVersion"];
                    }
                }
                return this._SDKVer;
            case sys.Platform.DESKTOP_BROWSER:
                this._SDKVer = "";
                return this._SDKVer;
            default:
                this._SDKVer = "";
                break;
        }
        return this._SDKVer
    }
    /** 获取客户端类型 安卓 ios windows */
    get ClientPlatform() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                if (!this._platFormClient) {
                    this.SystemInfo;
                    if (this._SystemInfo) {
                        this._platFormClient = this._SystemInfo["platform"]
                    }
                }
                return this._platFormClient;
            case sys.Platform.DESKTOP_BROWSER:
                this._platFormClient = "windows";
                return this._platFormClient;
            default:
                this._platFormClient = null;
                break;
        }
        return this._platFormClient;
    }
    /** 获取网络类型 */
    get NetWorkType() {
        return this._NetWorkType;
    }
    /** 更新网络类型 */
    updateNetWorkType(callback: Function = null) {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                let self = this;
                WXSdk.instance.getNetworkType((res) => {
                    Logger.logPlatform("getNetworkType（网络状态，信号强度）的返回", res);
                    if (res) {
                        if (res["networkType"]) {
                            let netName = String(res["networkType"]).toUpperCase();
                            switch (netName) {
                                case "WIFI":
                                    self._NetWorkType = 1;
                                    break;
                                case "2G":
                                    self._NetWorkType = 2;
                                    break;
                                case "3G":
                                    self._NetWorkType = 3;
                                    break;
                                case "4G":
                                    self._NetWorkType = 4;
                                    break;
                                case "5G":
                                    self._NetWorkType = 5;
                                case "UNKNOWN":
                                    self._NetWorkType = 6;
                                    break;
                                case "NONE":
                                    Logger.logPlatform("net---- 网络离线");
                                    Network.getInstance().updateNetState(false);
                                    break;                                    
                                default:
                                    self._NetWorkType = -1;
                                    break;
                            };
                        };
                        if (res["signalStrength"]) {
                            self._NetWorkSignal = res["signalStrength"];
                        };
                        if (callback) {
                            callback();
                        };
                    }
                });
                break;

            default:
                this._NetWorkType = 6;
                if (callback) {
                    callback();
                };
                break;
        }
        return this._NetWorkType;
    }


    /** 获取系统信息 */
    get SystemInfo() {
        let self = this
        let initInfoBase = function () {
            self._Guid = "";
            self._Machineid = "";
            self._MachineModel = "";
            self._PhoneModel = ""
            self._IMSI = "";
            self._ICCID = "";
            self._IMEI = "";
            self._PhoneCardType = -1;
            self._NetWorkType = -1;
        }

        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                if (!this._SystemInfo && WXSdk) {
                    let sysInfo: _InterFace_WXSdk_SystemInfo = WXSdk.instance.getSystemInfoSync();
                    this._SystemInfo = sysInfo;
                    this._orientation = sysInfo.deviceOrientation
                }

                initInfoBase();
                this.updateNetWorkType;
                return this._SystemInfo
            case sys.Platform.DESKTOP_BROWSER:
                initInfoBase()

                return sys
            default:
                initInfoBase()
                break;
        }
        return null
    }

    checkWxAuthSettingButtonVisible() {
        return Platform.WxAuthSettingButton;
    }
    /**登录流程 --------------start*/

    /** 获取平台登录信息 isNoCheckAuthSetting：是否不检查授权*/
    reqPlatformLoginInfo(isNoCheckAuthSetting = false) {
        console.log("登录 获取平台用户信息:>>>")
        switch (this._currowPlatForm) {
            /** 微信小程序平台 获取用户信息 */
            case sys.Platform.WECHAT_GAME:
                // /** 执行步骤：
                //  * 1、调用 wx.login(object) 接口获取登录凭证 code。
                //  * 2、如果第1步成功，在“success”中调用 wx.getSetting(object)，检查是否已经授权。
                //  * 3、如果已经授权，则可以直接调用 wx.getUserInfo(object) 拿到用户信息。
                //  * 4、如果未授权，调用wx.createUserInfoButton(object)，调起授权按钮，授权成功后可以拿到用户信息。
                //  */
                console.log("登录 Platform.WxAuthSettingUserInfo", Platform.WxAuthSettingUserInfo)
                if (Platform.WxAuthSettingUserInfo == 1) { // 同意授权用户信息
                    Platform.getOpenIDAndAccestToken((param) => {
                        Platform.getUserInfo(() => { // 更新用户信息
                            if (param) {
                                Platform.updateWxAuthSettingButtonVisible();
                                //保存用于登录的信息
                                Platform.PLogInfo = { access_token: param["access_token"], openId: param["openid"], userinfo: Platform.WxUserInfo }
                                console.log("登录 平台登录信息：>>>", Platform.PLogInfo)
                                EventManager.dispatch(AppEvent.LOGIN_PLATFORM_SUCCESS, Platform.PLogInfo)
                            } else {
                                //失败
                                Platform.WxLoginCode = null;
                                EventManager.dispatch(AppEvent.LOGIN_PLATFORM_FAIL, GConstants.LoginStateCode.platform_fail_wx_code2session_error)
                            }
                        })
                    })
                } else { // 拒绝授权用户信息
                    Platform.getOpenIDAndAccestToken((param) => {
                        if (param) {
                            Platform.updateWxAuthSettingButtonVisible();
                            //保存用于登录的信息
                            Platform.PLogInfo = { access_token: param["access_token"], openId: param["openid"], userinfo: Platform.WxUserInfo }
                            Logger.logPlatform("平台登录信息：>>>", Platform.PLogInfo)
                            EventManager.dispatch(AppEvent.LOGIN_PLATFORM_SUCCESS, Platform.PLogInfo)
                        } else {
                            //失败
                            Platform.WxLoginCode = null;
                            EventManager.dispatch(AppEvent.LOGIN_PLATFORM_FAIL, GConstants.LoginStateCode.platform_fail_wx_code2session_error)
                        }
                    })
                }

                break;
            case sys.Platform.DESKTOP_BROWSER:
                EventManager.dispatch(AppEvent.LOGIN_PLATFORM_FAIL, GConstants.LoginStateCode.platform_fail_wx_logincode)
                break;
            default:
                EventManager.dispatch(AppEvent.LOGIN_PLATFORM_FAIL, GConstants.LoginStateCode.platform_fail_wx_logincode)
                break;
        }
    }
    
    /**
     * 获取微信code
     * @param callback 
     * @returns 
     */
    getLoginCode(callback: Function = null) {
        Logger.logPlatform("getLoginCode", Platform.WxLoginCode)
        if (Platform.WxLoginCode != null) {
            WXSdk.instance.checkSession(
                () => {
                    Logger.logPlatform("Success:登录凭证未失效 Code = " + Platform.WxLoginCode);
                    callback({ code: Platform.WxLoginCode, isvalid: true })
                },
                () => {
                    Logger.logPlatform("Fail:登录凭证已失效 即将请求登录");
                    Platform.WxLoginCode = null;
                    this.getLoginCode(callback);
                })
            return;
        }
        WXSdk.instance.login(5000, (param) => {
            Logger.logPlatform(`成功获取登录凭证 code = ${param.code}`)
            if(param.code){
                Platform.WxLoginCode = param.code;
                callback({ code: Platform.WxLoginCode })
            }else{
                callback(null)
            }
        }, () => {
            Logger.logPlatform(`获取登录凭证失败`)
            callback(null)
        })
    }

     /**
     * 更新微信的login code凭证
     * @param cb 
     * @returns 
     */
     updateWXLoginCode(cb: Function = null): boolean {
        if (!this.isWXPlatform()) {
            return false;
        }
        Logger.logPlatform("updateWXLoginCode:更新微信的login code凭证：目前:>>" + Platform.WxLoginCode)
      
        Platform.getLoginCode((pCall) => {
            if (cb) {
                cb(pCall)
            }
        });
        return true;
    }

    /**
     * 获取code后请求php接口获取openId和token
     * @param callback 
     */
    getOpenIDAndAccestToken(callback: Function = null) {
        Logger.logPlatform("getOpenIDAndAccestToken", Platform.WxLoginCode)
        Platform.getLoginCode((loginRsp) => {
            if (loginRsp && loginRsp.code) {
                Platform.WxLoginCode = loginRsp.code;
                if(loginRsp.isvalid == true && Platform.PLogInfo.access_token != null){
                    // login信息在有效期内，不需要重新获取toaken
                    let data = {
                        openid: Platform.PLogInfo.openId,
                        access_token: Platform.PLogInfo.access_token,
                    }
                    Logger.logPlatform(`OpenID 和 AccessToken有效，直接返回 openID=${data.openid} access_token=${data.access_token}`);
                    callback(data);
                }else{
                    let data = {
                        action: "core.getMiniConfig",
                        code: Platform.WxLoginCode,
                        appid: ClientInfo.PlatFormAppID,
                    }
                    let http = new HttpRequest();
                    http.post(GameConfig.instance.AppUrlConf.Web, JSON.stringify(data),
                        (res) => {
                            let openID = null;
                            let access_token = null;
                            if (res && res["code"] == 200) {
                                if (res["result"]) {
                                    if (res["result"]["session"]) {//OpenID
                                        openID = Utils.nullToDefault(res["result"]["session"]["openid"], null);
                                    }
                                    if (res["result"]["token"]) {//access_token
                                        access_token = Utils.nullToDefault(res["result"]["token"]["access_token"], null);
                                    }
                                    let miniad = res["result"]["miniad"]
                                    if(miniad){
                                        // 更新后台配置的广告参数
                                        ClientInfo.updateADInfo(miniad); //腾讯广告ID
                                        if(miniad["ad_account_id"]?.length > 0){
                                            Platform.initAdVideo(ClientInfo.deviceInfo.adunitId,true);//初始化广告
                                        }
                                    }
                                }
                            }
                            if (openID && access_token) {
                                let data = {
                                    openid: openID,
                                    access_token: access_token,
                                }
                                Logger.logPlatform(`Success:获取OpenID 和 AccessToken成功 openID=${data.openid} access_token=${data.access_token}`);
                                callback(data);
                            } else {
                                Logger.logPlatform(`Fail:获取OpenID 和 AccessToken失败`);
                                callback(null);
                            }
                        }, (res) => {
                            Logger.logPlatform(`Fail:获取OpenID 和 AccessToken失败`, res);
                            callback(null);
                        }, 'json')
                }
            } else {
                EventManager.dispatch(AppEvent.LOGIN_PLATFORM_FAIL, GConstants.LoginStateCode.platform_fail_wx_logincode)
            }
        })
    }
    
    
    /**
     * token过期重新获取最新的 wx凭据
     * @param _callback 
     * @returns 
     */
    updateReFreshAccessToken(_callback: Function = null) {
        if (this.isWXPlatform() == false) {
            if (_callback) {
                _callback(null);
            }
            return;
        }

        //注意:为了确保每次都是新的 必须重置；
        Platform.WxLoginCode = null;
        Platform.getOpenIDAndAccestToken((param) => {
            if (param) {
                //保存用于登录的信息
                Platform.PLogInfo = { access_token: param["access_token"], openId: param["openid"], userinfo: Platform.WxUserInfo }
            }
            if (_callback) {
                _callback(param != null);
            }
            //通知：凭据信息有更新
            EventManager.dispatch(AppEvent.LOGIN_WX_ACCESS_UPDATE, param != null, Platform.PLogInfo);
        })
    }

    
    /**
     * 获取微信平台用户信息
     * @param callback 
     */
    getUserInfo(callback: Function = null) {
        let sysInfo = Platform.SystemInfo
        WXSdk.instance.getUserInfo(
            true,
            sysInfo["language"],
            (param) => {
                Logger.logPlatform(`getUserInfo:获取用户信息成功`)
                Logger.dump(param);
                let userInfo = {
                    avatarUrl: Utils.nullToDefault(param["userInfo"]["avatarUrl"], ""),
                    city: Utils.nullToDefault(param["userInfo"]["city"], ""),
                    country: Utils.nullToDefault(param["userInfo"]["country"], ""),
                    gender: Utils.nullToDefault(param["userInfo"]["gender"], 0),
                    language: Utils.nullToDefault(param["userInfo"]["language"], sysInfo["language"]),
                    nickName: Utils.nullToDefault(param["userInfo"]["nickName"], ""),
                    province: Utils.nullToDefault(param["userInfo"]["province"], ""),
                }
                Platform.WxUserInfo = userInfo;
                Logger.logPlatform("getUserInfo:输出用户信息：");
                Logger.logPlatform(Platform.WxUserInfo)
                callback(param);
            },
            () => {
                let userInfo = {
                    avatarUrl: "",
                    city: "",
                    country: "",
                    gender: 0,
                    language: sysInfo["language"],
                    nickName: "",
                    province: "",
                }
                Logger.logPlatform("getUserInfo:获取用户信息失败")
                Platform.WxUserInfo = userInfo;
                callback(null)
            }
        )
    }

    /**登录流程---------------------end */

    /**
     * 更新授权按钮的显隐
     * @param visible 不传则销毁
     */
    updateWxAuthSettingButtonVisible(visible: boolean = null, needReset: boolean = false) {
        console.log("test----显示登录授权按钮------------0")
        if (visible == false) {
            if (Platform.WxAuthSettingButton && Platform.WxAuthSettingButton.hide) {
                Platform.WxAuthSettingButton.hide();
            }
        } else if (visible == true) {
            console.log("test----显示登录授权按钮")
            if (needReset) {
                Platform.removeWxLoginBtn();
            }
            if (Platform.WxAuthSettingButton && Platform.WxAuthSettingButton.show) {
                console.log("test----显示登录授权按钮------------1")
                Platform.WxAuthSettingButton.show();
            } else {
                if (WXSdk.instance.isCanCreateUserInfoButton()) {
                    console.log("test----显示登录授权按钮------------2")
                    Platform.createrAuthSettingButton_WX();
                }
            }
        } else {
            Platform.removeWxLoginBtn();
        }
    }
    /**
     * 删除登录按钮
     */
    removeWxLoginBtn() {
        if (Platform.WxAuthSettingButton && Platform.WxAuthSettingButton.destroy) {
            Platform.WxAuthSettingButton.destroy();
        }
        Platform.WxAuthSettingButton = null;
    }

   
    /** 创建授权按钮 */
    createrAuthSettingButton_WX() {
        if (!this.isWXPlatform()) {
            return
        }
        if (!this.WxAuthSettingButtonParam) {
            return;
        }
        Platform.removeWxLoginBtn();
        Platform.WxAuthSettingButton = null;
        Logger.logPlatform("创建授权按钮", Platform.WxAuthSettingButtonParam)
        //创建授权按钮
        let createrButton = function () {
            let sysInfo = Platform.SystemInfo;
            let buttonStyle: _InterFace_WXSdk_ButtonStyle = {
                left: Platform.WxAuthSettingButtonParam["pos"]["x"],
                top: Platform.WxAuthSettingButtonParam["pos"]["y"],
                width: Platform.WxAuthSettingButtonParam["size"]["width"],
                height: Platform.WxAuthSettingButtonParam["size"]["height"],
                backgroundColor: null,
                color: null,
                borderColor: null,
                textAlign: "center",
                fontSize: 20,
                borderWidth: 0,
                borderRadius: 0,
                lineHeight: Platform.WxAuthSettingButtonParam["size"]["height"],
            }

            let button = WXSdk.instance.createUserInfoButton({
                type: "image",
                image: Platform.WxAuthSettingButtonParam["img"],
                style: buttonStyle,
                withCredentials: ((Platform.WxAuthSettingButtonParam["withCredentials"] != null) ? Platform.WxAuthSettingButtonParam["withCredentials"] : true)
            });

            if (!button) {//平台不支持创建授权按钮
                return null;
            }
            button.onTap(function (res) {
                EventManager.dispatch(AppEvent.REPORT_CLICK_EVENT, {eventID: "event_12",isFouce:true});
                Logger.logPlatform("=====授权按钮:点击返回=====", res)
                if (res && res["userInfo"]) {
                    if (!Platform.WxAuthSettingButton || Platform.WxAuthSettingButton["isDelay"] == true) {
                        return;
                    }
                    Platform.WxAuthSettingButton["isDelay"] = true;
                    setTimeout(() => {
                        if (Platform.WxAuthSettingButton) {
                            Platform.WxAuthSettingButton["isDelay"] = false;
                        }
                    }, 2500)

                    Logger.logPlatform("=====授权按钮:用户授权成功=====获取到用户信息")
                    Logger.logPlatform(res);
                    let userInfo = {
                        avatarUrl: Utils.nullToDefault(res["userInfo"]["avatarUrl"], ""),
                        city: Utils.nullToDefault(res["userInfo"]["city"], ""),
                        country: Utils.nullToDefault(res["userInfo"]["country"], ""),
                        gender: Utils.nullToDefault(res["userInfo"]["gender"], 0),
                        language: Utils.nullToDefault(res["userInfo"]["language"], sysInfo["language"]),
                        nickName: Utils.nullToDefault(res["userInfo"]["nickName"], ""),
                        province: Utils.nullToDefault(res["userInfo"]["province"], ""),
                    }
                    Platform.WxUserInfo = userInfo;
                    Platform.WxAuthSettingUserInfo = 1;
                    //已授权，并通知
                    EventManager.dispatch(AppEvent.PLATFORM_AUTHSETTING_UPDATE);
                    //交给UI处理授权成功之后
                } else {
                    let userInfo = {
                        avatarUrl: "",
                        city: "",
                        country: "",
                        gender: 0,
                        language: sysInfo["language"],
                        nickName: "",
                        province: "",
                    }
                    Platform.WxUserInfo = userInfo;
                    Platform.WxAuthSettingUserInfo = -1;
                    //已授权，并通知
                    EventManager.dispatch(AppEvent.PLATFORM_AUTHSETTING_UPDATE);
                }
            });
            button.show();
            return button
        };
        Platform.WxAuthSettingButton = createrButton();
        EventManager.dispatch(AppEvent.PLATFORM_AUTHSETTING_UPDATE, Platform.WxAuthSettingButton);
        return Platform.WxAuthSettingButton
    }


    /**
     * 通知授权信息回调
     */
    notifySettingCallback(param){
        if(this.settingCallback){
            this.settingCallback(param)
        }
        this.settingCallback = null;
    }

    /**
     * 获取授权信息
     * 异步请求，如果没有网络时需要20s+才会响应
     * @param cb 
     * @returns 
     */
    getSetting(callback: Function = null) {
        Logger.logPlatform("getSetting:获取授权信息")
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                this.settingCallback = callback;
                setTimeout(() => {
                    Platform.notifySettingCallback(null)
                },2000)
                WXSdk.instance.getSetting(
                    true,
                    (param) => {
                        console.log("getSetting:获取授权信息成功", param)
                        Platform.updateWxAuthSettingInfo(param.authSetting);
                        Platform.WxAuthSettingSubscriptions = param.subscriptionsSetting || {}
                        Platform.notifySettingCallback(null)
                    },
                    () => {
                        Logger.logPlatform("getSetting:获取授权信息失败")
                        Platform.notifySettingCallback(null)
                    }
                )
                break;
            default:
                callback()
                break;
        };
    }

    /** 获取隐私弹窗授权 */
    getPrivacySetting(callback: Function = null) {
        Logger.logPlatform("获取隐私弹窗授权")
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                // 获取隐私弹窗授权
                WXSdk.instance.getPrivacySetting(
                    (res) => {
                        Logger.logPlatform(`获取隐私弹窗授权成功`, res);
                        if (res && res["needAuthorization"] != null) {
                            let needAuthorization: boolean = res["needAuthorization"] == true
                            // LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, !needAuthorization);
                        } else {
                            // LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
                        }
                    },
                    () => {
                        Logger.logPlatform(`获取隐私弹窗授权失败`);
                        // LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
                    },
                    () => {
                        callback()
                    }
                )
                break;
            default:
                callback()
                break;
        };
    }

    /** 启动隐私授权上报弹窗 */
    onNeedPrivacyAuthorization_WX(event: string = null, callback: Function = null) {
        Logger.logPlatform("启动隐私授权上报")
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.onNeedPrivacyAuthorization(event, callback);
                break;
            default:
                break;
        };
    }
    /** 检查隐私保护指引是否支持 */
    checkPrivacyContract(): boolean {
        if (this._currowPlatForm == sys.Platform.WECHAT_GAME) {
            return WXSdk.instance.openPrivacyContract(true);
        }
        return false;
    }
    /** 打开隐私保护指引 */
    openPrivacyContract_WX(callback: Function = null) {
        Logger.logPlatform("打开隐私保护指引")
        let res = false;
        let callFunc = function (state) {
            if (callback && res == false) {
                callback(state);
                res = true;
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.openPrivacyContract(false, () => {
                    callFunc(true);
                }, () => {
                    callFunc(false);
                });
                break;
            default:
                break;
        };
    }
    /**
     * 联系客服
     * @param option 传递的参数 会回传
     * @param callback 回调函数
     */
    openCustomerServiceConversation(option = {}, callback: Function = null) {
        let res = false;
        let delay = 1500
        if(option["delay"] != null){
            delay = Number(option["delay"])
        }
        Logger.logPlatform("点击了联系客服",delay)
        let callFunc = function (state: boolean, errParam = null) {
            if (callback && res == false) {
                if(Number(delay) == 0){
                    callback(state, option);
                }else{
                    setTimeout(() => {
                        callback(state, option);
                    }, delay)
                }
            }
            res = true;
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                // 分享之后的回调函数实际是callFunc()
                WXSdk.instance.openCustomerServiceConversation(
                    option['sessionFrom'],
                    (obj) => {
                        console.log("客服成功回调",obj)
                        callFunc(true)
                    },
                    (errParam) => {
                        console.log("客服失败回调",errParam)
                        callFunc(false, errParam)
                    },
                    (obj)=>{
                        console.log("客服回调",obj)
                    },
                    option['showMessageCard'],
                    option['sendMessageTitle'],
                    option['sendMessagePath'],
                    option['sendMessageImg']);;
                break;
            default:
                callFunc(true);
                break;
        };
    }
    /**
     * 设置自定义分享参数（只能用一次）
     * @param friends 分享好友参数 __InterFace_WXSdk_OnShareAppMessage
     * @param pyq 分享朋友圈参数__InterFace_WXSdk_OnShareTimeline
     */
    setCustomShareInfo(friends: __InterFace_WXSdk_OnShareAppMessage = null, pyq: __InterFace_WXSdk_OnShareTimeline = null) {
        Platform.CustomShareFriendsInfo = friends;
        Platform.CustomSharePYQInfo = pyq;
    }
    /** wx:监听用户点击 分享好友 按钮时触发的事件 */
    getShareFriendFunc() {
        Logger.logPlatform("点击了分享给朋友")
        EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD_SDK, GConstants.TXGDActionType.SHARE, {target: 'APP_MESSAGE'});

        if (Platform.CustomShareFriendsInfo) {
            let info = Utils.clone(Platform.CustomShareFriendsInfo);
            Platform.CustomShareFriendsInfo = null;
            return info;
        }
        let param: __InterFace_WXSdk_OnShareAppMessage = {}

        param.title = GameTxt.share_wx_friends_txt;
        param.imageUrl = GameRes.AppCommon_Share_Friend_Comm.path;
        return param;
    }
    /** wx：监听用户点击 分享朋友圈 按钮时触发的事件*/
    getSharePYQFunc() {
        Logger.logPlatform("点击了分享到朋友圈")
        if (Platform.CustomSharePYQInfo) {
            let info = Utils.clone(Platform.CustomSharePYQInfo);
            Platform.CustomSharePYQInfo = null;
            return info;
        }
        
        EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD_SDK, GConstants.TXGDActionType.SHARE, {target: 'TIME_LINE'});

        let param: __InterFace_WXSdk_OnShareTimeline = {}
        param.title = GameTxt.share_wx_friends_txt;
        param.imageUrl = GameRes.AppCommon_Share_Friend_Comm.path;
        return param
    }
    /** wx：监听用户「分享到指定朋友」触发的结果事件*/
    getShareMessageToFriend(respParam = {}) {
        Logger.logPlatform("用户分享到了指定好友", respParam)
        let res = true;
        if (!respParam || respParam["success"] != true) {
            res = false;
        }
        if(res){
            // 上报分享
            EventManager.dispatch(AppEvent.NET_REQ_SHARE_REWARD);
            // 新版上报分享
            EventManager.dispatch(AppEvent.NET_REQ_NEW_SHARE_REPORT);
            EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD_SDK, GConstants.TXGDActionType.SHARE, {target: 'APP_MESSAGE'});
        }
        //通知:分享成功发奖
        // EventManager.dispatch(AppEvent.OTHER_SHTRE_FRIEND_RESULT, res)
    }
    /**
     * 微信分享：好友
     * @param wxParam 分享好友的参数
     * @param callback 回调函数
     * @param callbackData 请求时传递的参数附加参数
     * @returns 
     */
    shareWXFriends(wxParam: __InterFace_WXSdk_OnShareAppMessage = null, callback: Function = null, callbackData = null) {
        if (this.isWXPlatform() == false) {
            if (callback) {
                callback(callbackData);
            }
            return;
        }
        // 上报分享
        EventManager.dispatch(AppEvent.NET_REQ_SHARE_REWARD);
        // 新版上报分享
        EventManager.dispatch(AppEvent.NET_REQ_NEW_SHARE_REPORT);
        EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD_SDK, GConstants.TXGDActionType.SHARE, {target: 'APP_MESSAGE'});
        WXSdk.instance.shareAppMessage(wxParam || this.getShareFriendFunc());
        if (callback) {
            setTimeout(() => {
                callback(callbackData);
            }, 1500)
        }
    }

    /**
     * 调用微信分享
     * @param wxParam 
     */
    shareAppMessage(wxParam: __InterFace_WXSdk_OnShareAppMessage = null){
        WXSdk.instance.shareAppMessage(wxParam || this.getShareFriendFunc());
    }

    /** 复制 */
    copyClipboard(str: string, callback?: Function) {
        if (!str) {
            return
        }
        str = String(str);

        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                Logger.logPlatform("调用复制");
                WXSdk.instance.setClipboardData(str,
                    (res) => {
                        callback && callback(str);
                    },
                    (res) => {
                        Logger.logPlatform("复制失败:", res);
                        callback && callback(null)
                    }
                )
                break;
            case sys.Platform.DESKTOP_BROWSER:
                let save = function (e) {
                    e.clipboardData.setData('text/plain', str);
                    e.preventDefault();
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.copySuccess })
                    callback && callback(str);
                }
                document.addEventListener('copy', save);
                document.execCommand('copy');
                document.removeEventListener('copy', save);
                break;
            default:
                callback && callback(null)
                break;
        }
    }
    /**
     * 创建websocket
     * @param url 地址 "ws://" "wss://"
     * @param binaryType 返回的数据类型 wxgame不支持自定义
     * @param success 接口调用成功的回调
     * @param fail 接口调用失败的回调
     * @param completed 接口成功的回调
     * @param timeout 超时时间：毫秒
     */
    connectSocket(url: string, binaryType: BinaryType = "arraybuffer", success: Function = null, fail: Function = null, completed: Function = null, header: object = null, timeout: number = null) {
        Logger.logPlatform("创建websocket:>>>url:" + url)

        if (this._currowPlatForm == sys.Platform.WECHAT_GAME) {
            return WXSdk.instance.connectSocket(url, success, fail, completed, header, timeout);
        } else {
            let ws = new WebSocket(url);
            if (ws) {
                ws.binaryType = binaryType ? binaryType : "arraybuffer";
                if (success) {
                    success();
                }
            } else {
                if (fail) {
                    fail();
                }
            }
            return ws;
        }
    }
    /** 关闭websocket */
    closeSocket(wsHandler, code: number = 1000, reason: string = "") {
        if (this._currowPlatForm == sys.Platform.WECHAT_GAME) {
            if (wsHandler && wsHandler.close) {
                wsHandler.close({ code: code, reason: reason });
            } else {
                WXSdk.instance.closeSocket(code, reason);
            }
        } else {
            if (wsHandler && wsHandler.close) {
                wsHandler.close(code, reason);
            } else {
                error("关闭websocket失败 缺少websocket句柄");
            }
        }
    }
    /** 请求发起支付(只支持安卓平台) */
    reqSendPay(body: Object) {
        if(!Platform.isWXPlatform()){
            return;
        }
        //返回数据的格式
        let respBody = { respCode: GConstants.AppPayResult.UNINE, req: body, msg: null };

        if (Utils.isNull(body) || Utils.isNull(body["num"]) || Utils.isNull(body["zoneId"])) {
            if (body["callback"]) {
                body["callback"](respBody);
            }
            return;
        }
        if (this.isCanPay() == false) {
            Logger.logPlatform(`${this.ClientPlatform} 不支持支付`);
            //测试代码
            // respBody.respCode = GConstants.AppPayResult.SUCCESS;

            if (body["callback"]) {
                body["callback"](respBody);
            }
            return;
        }
        body["offerId"] = ClientInfo.WX_PayOfferId
        body["env"] = ClientInfo.WX_PayEnv
        body["buyQuantity"] = body["num"]
        WXSdk.instance.requestMidasPayment(body,
            (res) => {
                Logger.logPlatform("******支付成功***********")
                Logger.logPlatform(res);
                respBody.respCode = GConstants.AppPayResult.SUCCESS;
                respBody.msg = res;
                if (body["callback"]) {
                    body["callback"](respBody);
                }
                //支付结果
                EventManager.dispatch(AppEvent.OTHER_PAY_RESULT, respBody);
            },
            (res) => {
                Logger.logPlatform("******支付失败***********")
                Logger.logPlatform(res);
                respBody.respCode = GConstants.AppPayResult.FAIL;
                respBody.msg = res;
                let errorTip = null;
                if (res["errCode"] != 1) {//非取消支付
                    errorTip = GameTxt.pay_error_codelist[res["errCode"]];
                    if (!errorTip) {
                        errorTip = res["errMsg"];
                    }
                    if (errorTip) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: errorTip });
                    }
                }
                if (body["callback"]) {
                    body["callback"](respBody);
                }
                //支付结果
                EventManager.dispatch(AppEvent.OTHER_PAY_RESULT, respBody);
            }
        );
    }
    /** 注册网络回调函数 */
    regWxNetWorkCallback(callback: Function) {
        if (this.isWXPlatform() == false) {
            return;
        }
        WXSdk.instance.onNetworkStatusChange(callback);
    }

    /** 获取平台朋友圈授权信息*/
    reqPlatformFriendInteraction(callFunc = null) {
        Logger.logPlatform("获取平台朋友圈授权信息:>>>")

        let endFunc = function (res) {
            Logger.logPlatform("获取平台朋友圈授权信息:>>>授权结果:" + String(res))
            if (callFunc && typeof (callFunc) == "function") {
                callFunc(res);
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                //显示授权弹窗
                let startShowAuthorize = function (callback: Function) {
                    WXSdk.instance.authorize(WXSdk_AuthSetting.WxFriendInteraction,
                        () => {
                            Logger.logPlatform(`授权成功`);
                            Platform.WxAuthSettingFriends = 1;
                            callback(true);
                        },
                        () => {
                            Logger.logPlatform(`授权失败`);
                            Platform.WxAuthSettingFriends = -1;
                            callback(false);
                        }
                    )
                }

                if (Platform.WxAuthSettingFriends == 1) {
                    endFunc(true);
                } else {
                    return startShowAuthorize(endFunc);
                }
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }


    /** 获取平台游戏圈授权信息*/
    reqPlatformGameClubData(callFunc = null) {
        Logger.logPlatform("获取平台游戏圈授权信息:>>>")

        let endFunc = function (res) {
            Logger.logPlatform("获取平台游戏圈授权信息:>>>授权结果:" + String(res))
            if (callFunc && typeof (callFunc) == "function") {
                callFunc(res);
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                //显示授权弹窗
                let startShowAuthorize = function (callback: Function) {
                    WXSdk.instance.authorize(WXSdk_AuthSetting.WxGameClubData,
                        () => {
                            Logger.logPlatform(`游戏圈授权成功`);
                            Platform.WxAuthSettingClub = 1;
                            callback(true);
                        },
                        () => {
                            Logger.logPlatform(`游戏圈授权失败`);
                            Platform.WxAuthSettingClub = -1;
                            callback(false);
                        }
                    )
                }
                if (Platform.WxAuthSettingClub == 1) {
                    endFunc(true);
                } else {
                    return startShowAuthorize(endFunc);
                }
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }



    /** 设置平台云数据 */
    setPlatformCloudStorage(keyValueList: Array<any>, callback = null) {
        Logger.logPlatform("设置平台云数据:key>>>", keyValueList)
        if (Platform.WxAuthSettingFriends != 1) {
            if (callback) {
                callback(false);
            }
            return;
        }
        //所有键的集合
        let keys = [];

        let endFunc = function (res) {
            Logger.logPlatform("设置平台云数据:>>>结果", res)
            if (callback && typeof (callback) == "function") {
                //测试
                // Platform.getPlatformCloudStorage(keys);
                callback(res);
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                let pData = [];

                for (let i = 0; i < keyValueList.length; i++) {
                    let data = { key: String(keyValueList[i]["key"]), value: String(keyValueList[i]["value"]) };
                    pData.push(data);
                    keys.push(data.key);
                }
                WXSdk.instance.setUserCloudStorage(pData,
                    (param) => {
                        Logger.logPlatform("setUserCloudStorage 设置平台云数据", pData, param)
                        endFunc(true);
                    },
                    () => {
                        Logger.logPlatform("setUserCloudStorage 设置平台云数据 失败", pData)
                        endFunc(false)
                    }
                )
                break;
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }
    /** 获取平台云数据 */
    getPlatformCloudStorage(key: Array<string>, callback = null) {
        Logger.logPlatform("获取平台云数据:key>>>", key)
        if (Platform.WxAuthSettingFriends != 1) {
            if (callback) {
                callback(null);
            }
            return;
        }
        let endFunc = function (res) {
            Logger.logPlatform("获取平台云数据:>>>结果", res)
            if (callback && typeof (callback) == "function") {
                callback(res);
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.getUserCloudStorage(key,
                    (param) => {
                        Logger.logPlatform("setUserCloudStorage 获取平台云数据", param)
                        endFunc(param);
                    },
                    () => {
                        Logger.logPlatform("reqFriendKVList 获取平台云数据 失败", key)
                        endFunc(null)
                    }
                )
                break;
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }

    }

    /** 向开放的数据域发送消息 */
    postMessage(message: object) {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                console.log('好友 向开放的数据域发送消息 message', message);
                WXSdk.instance.postMessage(message);
                break;
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }

    /**
     * 震动
     * @param isLong 是否是长时间震动 默认false短时间
     * @param type 短时间震动的强度 长时间则不传
     * @param callback 成功或失败的回调
     */
    vibrate(isLong: boolean = false, type = null, callback = null) {
        let callFunc = (param) => {
            if (callback) {
                callback(param);
            }
        }
        let shorkOpen = LocalStorage.get(StoreKey.SYS_Shock, 1);
        console.log("震动==>", isLong, type, shorkOpen);
        if (shorkOpen == 0) {
            return;
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                console.log("调用微信震动接口")
                if (isLong == true) {
                    console.log("调用微信震动接口vibrateLong")
                    WXSdk.instance.vibrateLong(
                        (param) => {
                            console.log("请求长时间震动成功：", param);
                            callFunc(param);
                        },
                        (param) => {
                            console.log("请求长时间震动失败：", param);
                            callFunc(param);
                        },
                    );
                } else {
                    console.log("调用微信震动接口vibrateShort")
                    type = type || WXSdk_VibrateShortType.heavy;
                    WXSdk.instance.vibrateShort(type,
                        (param) => {
                            console.log("请求短时间震动成功：", type, param);
                            callFunc(param);
                        },
                        (param) => {
                            console.log("请求短时间震动失败：", type, param);
                            callFunc(param);
                        },
                    );
                }
                break;
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }

    /** 初始化广告组件 */
    initAdVideo(adUnitId: string, reset: boolean = false) {
        if(adUnitId && adUnitId.length > 0){
            console.log("[广告]---initAdVideo初始化", adUnitId)
            switch (this._currowPlatForm) {
                case sys.Platform.WECHAT_GAME:
                    WXSdk.instance.createRewardedVideoAd(adUnitId, reset);
                    break;
                case sys.Platform.DESKTOP_BROWSER:
                    break;
                default:
                    break;
            }
        }
    }

    /**
     * 播放广告
     * @param callback 回调函数
     * @param callData 附加回调数据
     */
    playerAdVideo(callback: Function = null, callData = null) {
        let startCallFunc = function () {
            console.log("[广告]播放----------开始")
            EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
            EventManager.dispatch(AppEvent.SYS_REWARD_VEDIO_STATUS,"open");
        }
        let failCallFunc = function () {
            console.log("[广告]播放----------失败")
            EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);

            // toast提示
            let param = {content: "激励视频广告调起失败，请重试！"}
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, param)

            if (callback) {
                callback(false, callData);
            }
        }
        let onClickCloseCallFunc = function (res: boolean) {
            console.log("[广告]播放----------结束", res)
            EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
            if (callback) {
                callback(res == true, callData);
            }
            setTimeout(()=>{
                EventManager.dispatch(AppEvent.SYS_REWARD_VEDIO_STATUS,"close");
                if(res == true){
                    // 新版上报分享
                    EventManager.dispatch(AppEvent.NET_REQ_NEW_VDIEO_REPORT, callData);
                }
            },500)
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING, 15);
                WXSdk.instance.playRewardedVideoShow(startCallFunc, failCallFunc, onClickCloseCallFunc);
                break;
            case sys.Platform.DESKTOP_BROWSER:
                if (callback) {
                    callback(true, callData);
                }
                break;
            default:
                if (callback) {
                    callback(false, callData);
                }
                break;
        }
    }

    /**
     * 关闭激励视频
     */
    closeAdVideo() {
        console.log("[广告]--- 销毁激励视频广告实例。")
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
                WXSdk.instance.closeAdVideo();
                break;
        }
    }

    /** 文件下载 */
    downloadFile(url: string, callback: Function = null) {
        Logger.logPlatform("文件下载")

        let isReturn = false;
        let callFunc = function (res) {
            if (callback && isReturn == false) {
                isReturn = true;
                let param = {
                    url: url,
                    code: res ? res.statusCode : -1,
                    filePath: res ? res.tempFilePath : null
                }
                console.log(`文件下载 是否成功${param.code === 200} 所有参数:`, res)
                callback(param);
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.downloadFile(url, null, null, callFunc, callFunc, null)
                break;
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }
    /** 获取小游戏冷启动时的参数 */
    getLaunchOptionsSync() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                let res = WXSdk.instance.getLaunchOptionsSync();
                this.AppLaunchOptions = Utils.table_verify(res);
                break;
            default:
                this.AppLaunchOptions = {};
                break;
        }
        console.log("获取小游戏冷启动时的参数==>", this.AppLaunchOptions);
        return this.AppLaunchOptions;
    }

    /** 获取小游戏启动/显示时的参数 */
    getEnterOptionsSync() {
        let info = {}
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                let res = WXSdk.instance.getEnterOptionsSync();
                info = Utils.table_verify(res);
                break;
            default:
                break;
        }
        console.log("获取小游戏启动/显示时的参数==>", info);
        return info;
    }

    /** 设置定向分享数据 */
    setMessageToFriendQuery(query: Object) {
        console.log("设置定向分享数据:Object>>>", query)
        WXSdk.instance.setMessageToFriendQuery(query);
    }
    /** 打开另外一个小程序 */
    navigateToMiniProgram(object: Object) {
        console.log("打开消息数据:Object>>>", object)
        WXSdk.instance.navigateToMiniProgram(object);
    }
    /** 监听小游戏回到前台的事件 */
    onShow(func: Function) {
        console.log("监听小游戏回到前台的事件")
        WXSdk.instance.onShow(func);
    }
    /** 打开微信小游戏设置 */
    openSetting(withSubscriptions: boolean = false, callback: Function = null) {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                console.log("WXSdk.instance.openSetting")
                WXSdk.instance.openSetting(
                    withSubscriptions,
                    (res) => {
                        console.log("success", res)
                        // if (res.authSetting['scope.WxFriendInteraction']) {
                        //     callback && callback();
                        // }
                        this.copyValueToSubscriptionsSetting(res.subscriptionsSetting)
                        callback && callback(res);
                    },
                    (res) => {
                        console.log("fail", res)
                        console.log(res)
                        // res.authSetting = {
                        //   "scope.userInfo": true,
                        //   "scope.userLocation": true
                        // }
                      }
                )
                break;
            default:
                break;
        }
    }
    /**
     * 获取菜单按钮（右上角胶囊按钮）的布局位置信息。坐标信息以屏幕左上角为原点。
     */
    getMenuButtonBoundingClientRect() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                return WXSdk.instance.getMenuButtonBoundingClientRect();
                break;
            default:
                break;
        }
    };
    /**
     * 全局唯一的录音管理器。
     */
    getRecorderManager() {
        return WXSdk.instance.getRecorderManager();
    };
    /**
     * 显示 loading 提示框。需主动调用 wx.hideLoading 才能关闭提示框
     * @param options 详见 __InterFace_WXSdk_ShowToast 中的定义
     */
    showLoading(object: __InterFace_WXSdk_ShowLoading) {
        return WXSdk.instance.showLoading(object);
    };
    /**
     * 隐藏 loading 提示框
     * @param noConflict 目前 toast 和 loading 相关接口可以相互混用，此参数可用于取消混用特性 最低版本 2.22.1
     * @param success 接口调用成功的回调函数,返回参数包含code,param.code(string)用户登录凭证（有效期五分钟）。开发者需要在开发者服务器后台调用 auth.code2Session，使用 code 换取 openid、unionid、session_key 等信息
     * @param fail 接口调用失败的回调函数
     * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
     */
    hideLoading(noConflict?: number, success: Function = null, fail: Function = null, complete: Function = null) {
        return WXSdk.instance.hideLoading(noConflict, success, fail, complete);
    };
    /** 获取录音授权信息*/
    reqPlatformRecordInteraction(callFunc = null) {
        Logger.logPlatform("获取录音授权信息:>>>")

        let endFunc = function (res) {
            Logger.logPlatform("获取录音授权信息:>>>授权结果:" + String(res))
            if (callFunc && typeof (callFunc) == "function") {
                callFunc(res);
            }
        }
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                //显示授权弹窗
                let startShowAuthorize = function (callback: Function) {
                    console.log('显示授权弹窗')
                    WXSdk.instance.authorize(WXSdk_AuthSetting.WxRecordInteraction,
                        () => {
                            Logger.logPlatform(`授权成功`);
                            Platform.WxAuthSettingRecord = 1;
                            callback(true);
                        },
                        () => {
                            Logger.logPlatform(`授权失败`);
                            Platform.WxAuthSettingRecord = -1;
                            callback(false);
                        }
                    )
                }
                if (Platform.WxAuthSettingRecord == 1) {
                    endFunc(true);
                } else {
                    return startShowAuthorize(endFunc);
                }
            case sys.Platform.DESKTOP_BROWSER:
                break;
            default:
                break;
        }
    }

    /**
     *  创建内部 audio 上下文 InnerAudioContext 对象。
     */
    createInnerAudioContext(obj: Object) {
        return WXSdk.instance.createInnerAudioContext(obj);
    }

    request(url: string, data: string | object | ArrayBuffer = null, success: Function = null, fail: Function = null, complete: Function = null, header: object = null, timeout: number = 6000, method: string = "GET", dataType: string = "json", responseType: string = "text") {
        WXSdk.instance.request(url, success, fail, complete, data, header, timeout, method, dataType, responseType);
    }

    uploadFile(obj: Object) {
        return WXSdk.instance.uploadFile(obj);
    }

    getTopMenuRect() {
        if (sys.platform == sys.Platform.WECHAT_GAME) {
            return WXSdk.instance.getTopMenuRect();
        } else {
            return {
                width: 88, // 宽
                height: 32,// 高
                top: (sys.platform == sys.Platform.DESKTOP_BROWSER) ? 0 : 80,// 距离顶部距离
                right: 100,// 距离右侧距离
                bottom: 0,// 距离底部距离
                left: 0// 距离左侧距离
            }
        }
    }

    getFileSystemManager() {
        return WXSdk.instance.getFileSystemManager();
    }

    // 显示当前页面的转发按钮
    showShareMenu(withShareTicket: boolean = true, menus: Array<string>, success: Function = null, fail: Function = null, complete: Function = null) {
        return WXSdk.instance.showShareMenu(withShareTicket, menus, success, fail, complete);
    }

    // 更新转发按钮配置
    updateShareMenu(obj: Object) {
        return WXSdk.instance.updateShareMenu(obj);
    }

    // 获取群同玩成员的游戏数据。小游戏通过群分享卡片打开的情况下才可以调用。该接口需要用户授权，且只在开放数据域下可用。
    getGroupCloudStorage(obj: Object) {
        return WXSdk.instance.getGroupCloudStorage(obj);
    }

    /** 一次性消息订阅 */
    requestSubscribeMessage(ids: string[], successCallBack: Function = null, failCallBack: Function = null) {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.requestSubscribeMessage(ids,
                    (res) => {
                        console.log("requestSubscribeMessage", res)
                        //   res === {
                        // 	 errMsg: "requestSubscribeMessage:ok",
                        // 	 "zun-LzcQyW-edafCVvzPkK4de2Rllr1fFpw2A_x0oXE": "accept"
                        //   }
                        Platform.WxAuthSettingSubscriptions = Platform.WxAuthSettingSubscriptions || {}
                        Platform.WxAuthSettingSubscriptions.itemSettings = Platform.WxAuthSettingSubscriptions.itemSettings || {}
                        for (const key in res) {
                            if (key !== "errMsg" && Object.prototype.hasOwnProperty.call(res, key)) {
                                Platform.WxAuthSettingSubscriptions.itemSettings[key] = res[key]
                            }
                        }
                        if (successCallBack) {
                            successCallBack(res)
                        }
                    },
                    (res) => {
                        console.log("requestSubscribeMessage", res)
                        if (successCallBack) {
                            failCallBack(res)
                        }
                    })
            default:
                break;
        }
    }

    copyValueToSubscriptionsSetting(subscriptionsSetting) {
        console.log("copyValueToSubscriptionsSetting", subscriptionsSetting, Platform.WxAuthSettingSubscriptions)
        if (Utils.table_isEmpty(subscriptionsSetting)) {
            return
        }

        if (Utils.table_isEmpty(Platform.WxAuthSettingSubscriptions)) {
            Platform.WxAuthSettingSubscriptions = Utils.table_verify(subscriptionsSetting)
            return
        }
        if (subscriptionsSetting.mainSwitch !== null || subscriptionsSetting.mainSwitch !== undefined) {
            Platform.WxAuthSettingSubscriptions.mainSwitch = subscriptionsSetting.mainSwitch
        }
        Object.assign(Platform.WxAuthSettingSubscriptions.itemSettings, subscriptionsSetting.itemSettings)
    }

    /**小游戏系统订阅消息接口 */
    onRequestSubscribeSystemMessage(masTypeList, successFunc, failFunc, completeFunc) {
        WXSdk.instance.onRequestSubscribeSystemMessage(masTypeList, successFunc, failFunc, completeFunc)
    }

    // 缓存并更新授权信息
    updateWxAuthSettingInfo(obj: Object) {
        // 用户信息
        if (obj[WXSdk_AuthSetting.userInfo] == null) {
            Platform.WxAuthSettingUserInfo = 0;
        } else if (obj[WXSdk_AuthSetting.userInfo]) {
            Platform.WxAuthSettingUserInfo = 1;
        } else {
            Platform.WxAuthSettingUserInfo = -1;
        }

        // 平台朋友圈授权信息
        if (obj[WXSdk_AuthSetting.WxFriendInteraction] == null) {
            Platform.WxAuthSettingFriends = 0;
        } else if (obj[WXSdk_AuthSetting.WxFriendInteraction]) {
            Platform.WxAuthSettingFriends = 1;
        } else {
            Platform.WxAuthSettingFriends = -1;
        }
        
        // 录音授权信息
        if (obj[WXSdk_AuthSetting.WxRecordInteraction] == null) {
            Platform.WxAuthSettingRecord = 0;
        } else if (obj[WXSdk_AuthSetting.WxRecordInteraction]) {
            Platform.WxAuthSettingRecord = 1;
        } else {
            Platform.WxAuthSettingRecord = -1;
        }
        // 相册权限
        if (obj[WXSdk_AuthSetting.writePhotosAlbum] == null) {
            Platform.WxWritePhotosAlbum = 0;
        } else if (obj[WXSdk_AuthSetting.writePhotosAlbum]) {
            Platform.WxWritePhotosAlbum = 1;
        } else {
            Platform.WxWritePhotosAlbum = -1;
        }
    }

    setStatusBarStyle(style: string, success: Function = null, fail: Function = null, complete: Function = null) {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.setStatusBarStyle(style, success, fail, complete)
            default:
                break;
        }
    }

    devieTimer


    clearDeviceTimer(){
        if(this.devieTimer){
            clearInterval(this.devieTimer);
            this.devieTimer = null;
        }
    }
    /**
     * 切换横竖屏
     * @param value  屏幕旋转方向
     * @param success 
     * @param fail 
     * @param complete 
     */
    setDeviceOrientation(value: string, success: Function = null, fail: Function = null, complete: Function = null) {
        if(this.targetOrientation === value){
            success && success()
            return;
        }
        this.targetOrientation = value;
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                console.log("屏幕切换-----------开始，",value)
                let checkCount = 0;
                const maxChecks = 10; // 最大检查次数
                const checkInterval = 200; // 每次检查间隔 200ms	
                this.clearDeviceTimer();
                // 设置超时和轮询
                this.devieTimer = setInterval(() => {
                    checkCount++;
                    if (this.getDeviceOrientation() === value) {
                        this.clearDeviceTimer();
                        this.targetOrientation = null;
                        this._updteSystemInfo("setDeviceOrientation timer");
                    } else if (checkCount >= maxChecks) {
                        this.clearDeviceTimer();
                    }
                }, checkInterval);
                WXSdk.instance.setDeviceOrientation(value, ()=>{
                    console.log("屏幕切换-------------通知切换，",value)
                    success && success()
                }, fail, complete)
                break
            default:
                success && success()
                complete && complete()
                break;
        }
    }

    getWxSDK(){
        return WXSdk.instance;
    }

    /**
     * 获取屏幕方向
     * @returns 
     */
    getDeviceOrientation(){
        if(WXSdk.instance){
            return WXSdk.instance.getDeviceOrientation();
        }else{
            return this._orientation
        }
    }
    /**
     * 监听屏幕方向发生变化
     */
    _listenDeviceOrientationChange() {
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.onDeviceOrientationChange((res) => {
                    if(this.targetOrientation && res?.value === this.targetOrientation){
                        this.targetOrientation = null;
                        console.log("屏幕切换----------监听屏幕方向发生变化了",this._orientation);
                        this._updteSystemInfo("_listenDeviceOrientationChange");
                    }
                })
                WXSdk.instance.onWindowResize((res) => {
                    console.log("屏幕切换----------屏幕适配---窗口大小发生变化：");
                    if (this.targetOrientation) {
                        if (this.getDeviceOrientation() !== this.targetOrientation) {
                            // 屏幕方向和目标方向不一致，调用屏幕切换接口
                            this.setDeviceOrientation(this.targetOrientation);
                        }
                    }else{
                        if(res && res.windowWidth && res.windowHeight){
                            if(this._SystemInfo.windowWidth != res.windowWidth || this._SystemInfo.windowHeight != res.windowHeight){
                                this._updteSystemInfo("_listenDeviceOrientationChange");
                            }
                        }
                    }
                })
                break;
            default:
                break;
        }
    }

    _updteSystemInfo(tag){
        if (this.targetOrientation) {
            if (this.getDeviceOrientation() !== this.targetOrientation) {
                console.log("屏幕切换-------------结束，_updteSystemInfo--获取到的方向不对，继续等待", tag)
                return;
            }
        }
        this._SystemInfo = WXSdk.instance.getSystemInfoSync()
        this._orientation = this._SystemInfo.deviceOrientation
        let result = this.checkOrientation(this._SystemInfo)
        console.log("屏幕切换-------------结束，重新获取屏幕信息", tag, result, this._SystemInfo)
        if( result.result){
            this._notify();
        }
    }

    _notify(){
        this._refreshMiniGameInfo();
        let result = EventManager.dispatch(AppEvent.DEVICE_ORIENTATION_CHANGE,true)
        console.log("屏幕切换-------------结束，广播通知刷新分辨率结果：",result)
    }

    /**
     * 刷新小游戏信息
     */
    _refreshMiniGameInfo(){
        if(this._currowPlatForm == sys.Platform.WECHAT_GAME){
            let sysInfo = screen?.minigame?.refreshSystemInfo()
            screen?.screenAdapter?.emit('window-resize');
            Logger.logPlatform("屏幕切换---刷新结果：",sysInfo, this._SystemInfo);
        }
    }

    checkOrientation(param: _InterFace_WXSdk_SystemInfo = null){
        if(!this._SystemInfo){
            this._SystemInfo = WXSdk.instance.getSystemInfoSync()
        }
        param = param || this._SystemInfo

        Logger.logPlatform("屏幕切换- 校验屏幕方向是否正确--this._SystemInfo=",this._orientation,this._SystemInfo);
        if(param && param.windowHeight){
            if(param.windowHeight > param.windowWidth && this._orientation == "landscape"){
                // 竖屏
                Logger.logPlatform("屏幕切换---横竖屏切换应该为竖屏，实际为横屏");
                this._orientation = "portrait"
                return {result: false, orientation: "portrait"};
            }else if(param.windowHeight < param.windowWidth && this._orientation == "portrait"){
                // 横屏
                Logger.logPlatform("屏幕切换---横竖屏切换应该为横屏，实际为竖屏");
                this._orientation = "landscape"
                return {result: false, orientation: "landscape"};
            }
        }
        return {result: true, orientation:this._orientation};
    }
    
    // 读取微信本地文件
    readWechatFile(param) {
        WXSdk.instance.readWechatFile(param);
    }

    //写入微信本地文件
    writeWechatFile(param) {
        WXSdk.instance.writeWechatFile(param);
    }

    //在文件结尾追加内容
    appendWechatFile(param) {
        WXSdk.instance.appendWechatFile(param);
    }

    // 删除目录
    rmdirWechatFile(param) {
        WXSdk.instance.rmdirWechatFile(param);
    }

    // 删除文件
    removeSavedWechatFile(param) {
        WXSdk.instance.removeSavedWechatFile(param);
    }

    /** 缓存用户的广告id */
    setUserTraceId(traceId) {
        LocalStorage.set(StoreKey.USER_TRACE_ID, traceId);
    }

    /** 缓存用户的广告id */
	getUserTraceId(){
		return LocalStorage.get(StoreKey.USER_TRACE_ID, null);
	}

    /** 监听成功修改好友的互动型托管数据事件，该接口在游戏主域使用 */
    onInteractiveStorageModified(callBack: Function ){
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.onInteractiveStorageModified(callBack)
            default:
                break;
        }
	}

    /** 取消监听成功修改好友的互动型托管数据事件，该接口在游戏主域使用 */
    offInteractiveStorageModified(callBack: Function ){
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.offInteractiveStorageModified(callBack)
            default:
                break;
        }
	}

    /** 获取当前用户互动型托管数据对应 key 的数据。该接口需要用户授权 */
    getUserInteractiveStorage(object: Object){
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.getUserInteractiveStorage(object)
            default:
                break;
        }
    }

    /** 获取游戏圈数据 */
    getGameClubData(object: Object) {
        console.log("获取游戏圈数据:Object>>>", object)
        WXSdk.instance.getGameClubData(object);
    }

    /** 创建游戏圈按钮 */
    createGameClubButton(object: Object) {
        console.log("创建游戏圈按钮createGameClubButton:Object>>>", object)
        return WXSdk.instance.createGameClubButton(object);
    }

    /**
     * 罗盘监听
     * @param param: tag:start/stop, listenChange: true开启监听
     * @param callBack 
     */
    onCompassListen(param,callBack:Function = null){
        if(this.isAndroid() || this.isIOS()){
            switch (this._currowPlatForm) {
                case sys.Platform.WECHAT_GAME:
                    WXSdk.instance.onCompassListen(param,callBack); 
                default:
                    break;
            }
        }
    }

    restartMiniProgram(obj:Object = {}){
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.restartMiniProgram(obj); 
            case sys.Platform.MOBILE_BROWSER:
            case sys.Platform.DESKTOP_BROWSER:
                window.location.reload();
            default:
                break;
        }
    }

        //=======================直播=========================================================
    // 开启直播状态监听
    onGameLiveStateChange(){
        switch (this._currowPlatForm) {
            case sys.Platform.WECHAT_GAME:
                WXSdk.instance.onGameLiveStateChange((result) =>{
                    console.log('******直播状态回调*****',result);
                    if(result == "start"){
                        console.log('******直播开始*****');
                        this._startLive()
                    }else if(result == "end"){
                        console.log('******直播结束*****');
                        this._stopLive();
                    }
                }); 
            case sys.Platform.MOBILE_BROWSER:
            case sys.Platform.DESKTOP_BROWSER:
            default:
                break;
        }
    }

    // 每隔10s查询一次直播状态
    _startListenLiveState(){
        if(this._currowPlatForm == sys.Platform.WECHAT_GAME){
            console.log("直播每隔10s查询一次直播状态------------1")
            this._stopListenLiveState();
            this._liveStateHandler = setTimeout(()=>{
                EventManager.dispatch(AppEvent.NOTICE_LIVE_STATE, {tag: "updateTime", time: Utils.time()})
                console.log("直播每隔10s查询一次直播状态------------2")
                this._startListenLiveState();
            },10*1000)
        }
    }
    
     // 开始直播
     _startLive(){
        this._startListenLiveState();
        EventManager.dispatch(AppEvent.NOTICE_LIVE_STATE, {tag:"start"})
    }

    // 结束直播
    _stopLive(){
        EventManager.dispatch(AppEvent.NOTICE_LIVE_STATE, {tag: "updateTime", time: 0})
        this._stopListenLiveState();
        EventManager.dispatch(AppEvent.NOTICE_LIVE_STATE, {tag: "end"})
    }

    _stopListenLiveState(){
        if(this._liveStateHandler){
            clearTimeout(this._liveStateHandler);
            this._liveStateHandler = null;
        }
    }
    //=======================直播=========================================================


    // 获取距离胶囊的安全距离
    getSafeTopDisc(disc){
        if(!Platform.isWXPlatform() || Platform._SystemInfo == null){
            return;
        }
		// 工具栏位置信息
        let rect = Platform.getTopMenuRect() 
		console.log("工具栏---rect", rect)

        // 当前的屏幕大小px
        let windowHeight = Platform.windowHeight;
        let windowWidth = Platform.windowWidth;
        let gameHeight = view.getVisibleSize().height; // 获取当前的可见区域的大小
        let gameWidth = view.getVisibleSize().width; // 获取当前的可见区域的大小
		let ratio = gameHeight / windowHeight;
		let ratio_W = gameWidth / windowWidth;
		let info = { 
			top: rect.top*ratio,
			right: (windowWidth - rect.left)*ratio,
			width: rect.width*ratio,
			height: rect.height*ratio,
		}
		console.log("工具栏---info", info, windowHeight,windowWidth,gameHeight,ratio,ratio_W)
		return info.top + info.height + disc;
    }

    /** 获取设备电池信息 */
    getBatteryInfo(object) {
        return WXSdk.instance.getBatteryInfo(object);
    }
    
    // 收藏游戏
    onAddToFavorites(){
        console.log("收藏游戏")
        EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD_SDK, GConstants.TXGDActionType.ADD_TO_WISHLIST, {type: 'default'});
    }

    // 截图保存到相册
    saveToAlbum(param){
        if (Platform.isWXPlatform()){
            // 截图
            console.log("截图--------------Platform.WxWritePhotosAlbum=", Platform.WxWritePhotosAlbum)
            if (window["canvas"]?.toTempFilePath){
                this.doAuthSetting({
                    authName: "WxWritePhotosAlbum",
                    authStr: "我们需要访问您的相册权限，请授权",
                    success: (info)=>{
                        if(info && info["isModify"]){
                            // 用户手动修改了权限，忽略此次操作
                            param["failCallBack"] && param["failCallBack"]();
                            return;
                        }
                        window["canvas"].toTempFilePath({
                            x: param.x, //截取 canvas 的左上角横坐标
                            y: param.y, // 截取 canvas 的左上角纵坐标
                            width: param.width, // 截取 canvas 的宽度
                            height: param.height,// 截取 canvas 的高度
                            destWidth: param.destWidth, // 目标文件的宽度，会将截取的部分拉伸或压缩至该数值
                            destHeight: param.destHeight,// 目标文件的高度，会将截取的部分拉伸或压缩至该数值
                            success: (res) => {
                                console.log("截图--------------saveImageToPhotosAlbum------res=",res)
                                // 微信接口保存到相册
                                WXSdk.instance.saveImageToPhotosAlbum(res.tempFilePath, param["successCallBack"], param["failCallBack"], param["completeCallBack"])
                            },
                            fail: (res)=>{
                                console.log("截图--------------saveImageToPhotosAlbum------fail=",res)
                                param["failCallBack"] && param["failCallBack"]();
                            }
                        })
                    },
                    fail: param["failCallBack"]
                })
            }
        }
    }

    /**
     * 处理授权
     * @param param 
     *  authName: 授权定义名称，ep：WxWritePhotosAlbum/WxAuthSettingClub等
     *  authStr： 授权弹窗提示文案，ep：我们需要访问您的相册权限，请授权
     *  success：授权成功回调
     *  fail：授权失败回调
     */
    doAuthSetting(param){
        if(param["authName"] && param["authStr"] && Utils.isNotNull(Platform[param["authName"]])){
            Platform.getSetting(() => {
                console.log("截图--------------未授权， 查询授权结果：", param["authStr"])
                if(Platform[param["authName"]] == 1 || Platform[param["authName"]] == 0){
                    // 授权成功或未授权，可直接调用功能
                    param["success"] && param["success"]();
                }else{
                    // 授权失败，提示用户跳转权限设置页面修改权限
                    WXSdk.instance.showModal({
                        title: '授权提示',
                        content: param["authStr"], // 授权提示
                        success: function(modalRes) {
                            if (modalRes.confirm) {
                                // 点击了同意
                                Platform.openSetting(false, (res) => {
                                    console.log("截图--------------跳转授权页面返回--res.authSetting=", res.authSetting)
                                    Platform.updateWxAuthSettingInfo(res.authSetting);
                                    console.log("截图--------------跳转授权页面后的授权结果--Platform[param.authName]=", Platform[param["authName"]])
                                    if (Platform[param["authName"]] == 1){
                                        // 已经授权
                                        param["success"] && param["success"]({isModify: true});
                                    }else{
                                        param["fail"] && param["fail"]();
                                    }
                                })
                            }else{
                                // 拒绝了
                                param["fail"] && param["fail"]();
                            }
                        },
                        fail: ()=>{
                            param["fail"] && param["fail"]();
                        }
                    });
                }
            })
        }else{
            param["fail"] && param["fail"]();
        }
    }

    /**
     * 获取刘海区域信息
     * @returns 
     */
    getScreenSafeAreaRect(){
        if(Platform.isWXPlatform() && sys.getSafeAreaRect && sys.getSafeAreaRect()){
            if(Platform.screenSafeAreaRect['x'] != null){
                return Platform.screenSafeAreaRect;
            }else{
                let safeAreaRect = sys.getSafeAreaRect();
                Platform.screenSafeAreaRect = safeAreaRect;
                return Platform.screenSafeAreaRect;
            }
        }
    }
}


export const Platform = _Platform.instance


