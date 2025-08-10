/**
 * Name = WXSdk
 * URL = db://assets/platform/weixin/WXSdk.ts
 * Time = Wed Apr 27 2022 14:14:08 GMT+0800 (中国标准时间)
 * Author = xueya
 *微信小程序 针对官方Api的扩展
 *WeiXinApi:https://developers.weixin.qq.com/minigame/dev/api/
 */

import { sys } from "cc";
import { Logger } from "../../../../utils/Logger";
import { AppEvent } from "../../config/AppEvent";
import { EventManager } from "../../framework/manager/EventManager";
import { WXSdk_VibrateShortType, _InterFace_WXSdk_AppAuthorizeSetting, _InterFace_WXSdk_AppBaseInfo, _InterFace_WXSdk_CreateUserInfoButton, _InterFace_WXSdk_DeviceInfo, _InterFace_WXSdk_SystemInfo, _InterFace_WXSdk_SystemSetting, _InterFace_WXSdk_WindowInfo, __InterFace_WXSdk_GetLaunchOptionsSync, __InterFace_WXSdk_KVData, __InterFace_WXSdk_ModalTips, __InterFace_WXSdk_OnShareAppMessage, __InterFace_WXSdk_ShowLoading, __InterFace_WXSdk_ShowToast } from "./WXSdkDefines";


export class WXSdk {
	wxSdk;
	/** 微信第三方 */
	wxLib;
	//系统信息
	_sysInfo;
	//当前基础库版本
	_sdkVersion;
	//当前日志上报类
	_realtimeLogManager;
	//文件管理类
	_fileSystemManager;
	/** 激励视频广告实例 */
	_adRewardedVideo = null;
	/**激励视频广告监听事件 */
	_adRewardListen = { loadListen: Function = null, closeListem: Function = null, errorListen : Function = null};
	/** 视频回调 */
	public VideoCallFunc = { onLoad: null, onError: null, onClickClose: null, isReturn: false, isClick: false}
	/** 注册实现自定义隐私弹窗的回调函数 */
	public NeedPrivacyAuthorization = null;

	private static _instance = null;


	public static get instance(): WXSdk {
		if (!this._instance || this._instance == null) {
			this._instance = new WXSdk();
		}
		if (!this._instance.isInit()) {
			this._instance.init()
		}
		return this._instance;
	}

	constructor() {
		this.init()
		console.log("[ wxSdk ]>>>>\n")
	}
	/**
	 * 是否初始化
	 * @returns 
	 */
	isInit() {
		return this.wxSdk != null && this.wxSdk != undefined;
	}
	/**
	 * 初始化
	 */
	init() {
		Logger.addWXLogListen((info)=>{
			this.printLog(info)
		})
		if (sys.platform == sys.Platform.WECHAT_GAME) {
			//@ts-ignore
			this.wxSdk = wx;
			console.log('this.wxSdk', this.wxSdk)
			if (this.wxSdk) {
				this.wxLib = this.wxSdk["abyLibs"];
				this._sdkVersion = this.getSDKVersion() || null;
				this._sysInfo = this.getSystemInfoSync() || {};
				this._realtimeLogManager = this.getRealtimeLogManager();
				this._fileSystemManager = this.getFileSystemManager();

				this.wxSdk.onShow((param) => {
					console.log("分享---微信启动 分享参数onShow：", param)
					EventManager.dispatch(AppEvent.SYS_APP_START, param)
					this.setKeepScreenOn(true);
					this.wxSdk.onMemoryWarning(this._triggerGC)
				});
				
				this.wxSdk.onHide((param) => {
				    this.wxSdk.offMemoryWarning(this._triggerGC) // 需传入与监听时同一个的函数对象
				})
			}
		}
	}

	/**垃圾回收 */
	private _triggerGC(){
		console.log('内存告警，释放内存')
		// if(this.wxSdk && this.wxSdk.triggerGC){
		// 	this.wxSdk.triggerGC() 
		// }
	}

	onCompassListen(param,callBack){
		if(param["tag"] == "start"){
			if(param["listenChange"]){
				this.wxSdk.onCompassChange((result) => {
					if(callBack){
						callBack(result)
					}
				})
			}else{
				console.log("启动罗盘监听")
				this.wxSdk.startCompass((res)=>{
					console.log("启动罗盘监听，监听成功",res)					
				},(res)=>{
					console.log("启动罗盘监听，监听失败",res)
				}, (res)=>{
					console.log("启动罗盘监听，监听返回",res)
				})
			}
		}else if(param["tag"] == "stop"){
			this.wxSdk.stopCompass((res)=>{
				console.log("停止罗盘数据，监听成功",res)
			},(res)=>{
				console.log("停止罗盘数据，监听失败",res)
			}, (res)=>{
				console.log("停止罗盘数据，监听返回",res)
			})
		}
	}
	
	/** 上报日志到微信 */
	printLog(info: any) {
		let realtimeLogManager = this.getRealtimeLogManager();
		if (realtimeLogManager) {
			realtimeLogManager.info(info)
		}
	}

	getSDKVersion(){
		if(this.wxSdk){
			return this.wxSdk.getSystemInfoSync()["SDKVersion"] || null;
		}
	}

	/**
	 * 从基础库 2.20.1 开始，本接口停止维护！！！
	 * wx.getSystemSetting/wx.getAppAuthorizeSetting/wx.getDeviceInfo/wx.getWindowInfo/wx.getAppBaseInfo 代替
	 * getSystemInfoSync:获取系统信息(同步)
	 * @returns info:Object 详见 _InterFace_WXSdk_SystemInfo 的定义
	 */
	getSystemInfoSync() : _InterFace_WXSdk_SystemInfo {
		if(this.wxSdk){
			let baseVer = '2.25.3'
			if (!this._sdkVersion || this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
				return this.wxSdk.getSystemInfoSync()
			}else{

				let deviceInfo: _InterFace_WXSdk_DeviceInfo = this.wxSdk.getDeviceInfo();
				let systemSetting: _InterFace_WXSdk_SystemSetting = this.wxSdk.getSystemSetting();
				let appAuthorizeSettin: _InterFace_WXSdk_AppAuthorizeSetting = this.wxSdk.getAppAuthorizeSetting();
				let windowInfo: _InterFace_WXSdk_WindowInfo = this.wxSdk.getWindowInfo();
				let appBaseInfo: _InterFace_WXSdk_AppBaseInfo = this.wxSdk.getAppBaseInfo();
				this._sysInfo = {
					brand: deviceInfo.brand,
					model: deviceInfo.model,
					system: deviceInfo.system,
					platform: deviceInfo.platform,
					benchmarkLevel: deviceInfo.benchmarkLevel,
					
					pixelRatio: windowInfo.pixelRatio,
					screenWidth: windowInfo.screenWidth,
					screenHeight: windowInfo.screenHeight,
					windowWidth: windowInfo.windowWidth,
					windowHeight: windowInfo.windowHeight,
					statusBarHeight: windowInfo.statusBarHeight,
					language: appBaseInfo.language,
					version: appBaseInfo.version,
					fontSizeSetting: appBaseInfo.fontSizeSetting,
					SDKVersion: appBaseInfo.SDKVersion,
					albumAuthorized: appAuthorizeSettin.albumAuthorized == 'authorized',
					cameraAuthorized: appAuthorizeSettin.cameraAuthorized == 'authorized',
					locationAuthorized: appAuthorizeSettin.locationAuthorized == "authorized",
					microphoneAuthorized: appAuthorizeSettin.microphoneAuthorized == "authorized",
					notificationAuthorized: appAuthorizeSettin.notificationAuthorized == "authorized",
					notificationAlertAuthorized: appAuthorizeSettin.notificationAlertAuthorized == "authorized",
					notificationBadgeAuthorized: appAuthorizeSettin.notificationBadgeAuthorized == "authorized",
					notificationSoundAuthorized: appAuthorizeSettin.notificationSoundAuthorized == "authorized",
					phoneCalendarAuthorized: appAuthorizeSettin.phoneCalendarAuthorized == "authorized",
					locationReducedAccuracy: appAuthorizeSettin.locationReducedAccuracy,
					bluetoothEnabled: systemSetting.bluetoothEnabled,
					locationEnabled: systemSetting.locationEnabled,
					wifiEnabled: systemSetting.wifiEnabled,
					safeArea: windowInfo.safeArea,
					theme: appBaseInfo.theme,
					host: appBaseInfo.host,
					enableDebug: appBaseInfo.enableDebug,
					deviceOrientation: systemSetting.deviceOrientation
				} 

				if(this._sysInfo.platform == "ios"){
					// IOS客户端横屏游戏获取deviceOrientation可能不准，建议以屏幕宽高为准
					if(windowInfo.screenHeight > windowInfo.screenWidth){
						this._sysInfo.deviceOrientation = "portrait"
					}else{
						this._sysInfo.deviceOrientation = "landscape"
					}
				}
				
				this._sdkVersion = this._sysInfo?.SDKVersion || null;
				return this._sysInfo;
			}
		}
	}

	getDeviceOrientation(){
		if(this.wxSdk){
			return this.getSystemInfoSync().deviceOrientation
		}
	}
	
	getWindowInfo() {
		let baseVer = '2.25.3'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		if(this.wxSdk){
			return this.wxSdk.getWindowInfo()
		}
	}

	/**
	 * 从基础库 2.20.1 开始，本接口停止维护！！！
	 * getSystemInfoAsync:获取系统信息(异步)。需要一定的微信客户端版本支持，在不支持的客户端上，会使用同步实现来返回。
	 * @param success 接口调用成功的回调函数,session_key 未过期，并且在本生命周期一直有效
	 * @param fail 接口调用失败的回调函数,session_key 已经失效，需要重新执行登录流程
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @return 成功的回调 success(object:Object)=> 详见 _InterFace_WXSdk_SystemInfo 的定义
	 */
	getSystemInfoAsync(success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.getSystemInfoAsync({ success, fail, complete })
	}
	/**
	 * checkSession:检查登录态是否过期。
	 * @param success 接口调用成功的回调函数,session_key 未过期，并且在本生命周期一直有效
	 * @param fail 接口调用失败的回调函数,session_key 已经失效，需要重新执行登录流程
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	checkSession(success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.checkSession({ success, fail, complete })
	}
	/**
	 * login:调用接口获取登录凭证（code）。通过凭证进而换取用户登录态信息，
	 * 包括用户在当前小程序的唯一标识（openid）、微信开放平台帐号下的唯一标识（unionid，若当前小程序已绑定到微信开放平台帐号）及本次登录的会话密钥（session_key）等
	 * @param timeout 超时时间，单位ms
	 * @param success 接口调用成功的回调函数,返回参数包含code,param.code(string)用户登录凭证（有效期五分钟）。开发者需要在开发者服务器后台调用 auth.code2Session，使用 code 换取 openid、unionid、session_key 等信息
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @return 成功的回调 success(object:Object)=> 
	 *            objec.code 用户登录凭证（有效期五分钟）
	 */
	login(timeout: number = null, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.login({ timeout, success, fail, complete })
	}

	/**
	 * 发起 HTTPS 网络请求
	 * @param url 请求地址
	 * @param success 成功的回调
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @param data 	string/object/ArrayBuffer 请求的参数
	 * @param header 设置请求的 header，header 中不能设置 Referer。content-type 默认为 application/json	
	 * @param timeout 超时时间，单位为毫秒。默认值为 60000
	 * @param method  请求方法 默认GET (OPTIONS、GET、HEAD、POST、PUT、DELETE、TRACE、CONNECT)
	 * @param dataType 返回的数据格式 默认JSON
	 * @param responseType 响应的数据类型 默认text
	 */
	request(url: string, success: Function = null, fail: Function = null, complete: Function = null, data: string | object | ArrayBuffer = null, header: object = null, timeout: number = 6000, method: string = "GET", dataType: string = "json", responseType: string = "text") {
		this.wxSdk.request({
			url: url,
			data: data,
			header: header,
			timeout: timeout || 6000,
			method: method,
			dataType: dataType,
			responseType: responseType,
			success: success,
			fail: fail,
			complete: complete
		})
	}
	/**
	 * 调起客户端小程序设置界面，返回用户设置的操作结果。设置界面只会出现小程序已经向用户请求过的权限 注意：2.3.0 版本开始，用户发生点击行为后，才可以跳转打开设置页，管理授权信息。
	 * @param withSubscriptions  是否同时获取用户订阅消息的订阅状态，默认不获取
	 * @param success 接口调用成功的回调函数,authSetting 用户授权结果(AuthSetting)、subscriptionsSetting（SubscriptionsSetting）用户订阅消息设置，接口参数withSubscriptions值为true时才会返回。
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行） 
	 * @returns 
	 */
	openSetting(withSubscriptions: boolean = false, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.10.3'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return;
		}
        console.log("openSetting")
		this.wxSdk.openSetting({ withSubscriptions, success, fail, complete })
	}

	/**
	 * 获取用户的隐私授权 基础库 2.32.3 开始支持，低版本需做兼容处理。
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @return success(object:Object)=> 
	 * 		      object.needAuthorization	boolean	是否需要用户授权隐私协议（如果开发者没有在[mp后台-设置-服务内容声明-用户隐私保护指引]中声明隐私收集类型则会返回false；如果开发者声明了隐私收集，且用户之前同意过隐私协议则会返回false；如果开发者声明了隐私收集，且用户还没同意过则返回true；如果用户之前同意过、但后来小程序又新增了隐私收集类型也会返回true）	
	 *		      object.privacyContractName	string	隐私授权协议的名称
	 */
	getPrivacySetting(success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.32.3'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			complete()
			return;
		}
		this.wxSdk.getPrivacySetting({ success, fail, complete })
	}

	/**
	 * 获取用户的当前设置。返回值中只会出现小程序已经向用户请求过的权限
	 * @param withSubscriptions 是否同时获取用户订阅消息的订阅状态，默认不获取。注意：withSubscriptions 只返回用户勾选过订阅面板中的“总是保持以上选择，不再询问”的订阅消息
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @return success(object:Object)=> 
	 * 		      object.authSetting	WXSdk_AuthSetting	用户授权结果	
	 *		      object.subscriptionsSetting	SubscriptionsSetting	用户订阅消息设置，接口参数withSubscriptions值为true时才会返回。	2.10.1
	 *		      object.miniprogramAuthSetting	AuthSetting	在插件中调用时，当前宿主小程序的用户授权结果
	 */
	getSetting(withSubscriptions: boolean = false, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.getSetting({ withSubscriptions, success, fail, complete })
	}
	/**
	 * 获取用户信息
	 * @param withCredentials 是否带上登录态信息。当 withCredentials 为 true 时，要求此前有调用过 wx.login 且登录态尚未过期，此时返回的数据会包含 encryptedData, iv 等敏感信息；当 withCredentials 为 false 时，不要求有登录态，返回的数据不包含 encryptedData, iv 等敏感信息。
	 * @param lang 显示用户信息的语言
	 * @param success 接口调用成功的回调函数,返回参数包含code,param.code(string)用户登录凭证（有效期五分钟）。开发者需要在开发者服务器后台调用 auth.code2Session，使用 code 换取 openid、unionid、session_key 等信息
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @return success(object:Object)=>
	 * 				 详见 __InterFace_WXSdk_GetUserInfoCallback_WXSMART 接口定义
	 */
	getUserInfo(withCredentials: boolean = false, lang: string = "en", success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.getUserInfo({
			withCredentials: withCredentials,
			lang: lang,
			success: success,
			fail: fail,
			complete: complete
		})
	}
	/**
	 * authorize:提前向用户发起授权请求。调用后会立刻弹窗询问用户是否同意授权小程序使用某项功能或获取用户的某些数据，
	 * 但不会实际调用对应接口。如果用户之前已经同意授权，则不会出现弹窗，直接返回成功
	 * 注:不会弹出授权窗口，请使用 wx.createUserInfoButton
	 * @param scope: 详见 WXSdk_AuthSetting 中的定义
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	authorize(scope: string, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.authorize({ scope, success, fail, complete })
	}

	/**
	 * createUserInfoButton:创建用户信息按钮
	 * @param options 详见 _InterFace_WXSdk_CreateUserInfoButton 中的定义
	 * @return UserInfoButton:Object = {
	 *				UserInfoButton.show()显示用户信息按钮
	 *              UserInfoButton.hide()隐藏用户信息按钮
	 *              UserInfoButton.destroy()销毁用户信息按钮
	 *              UserInfoButton.onTap(function callback)监听用户信息按钮的点击事件
	 *              UserInfoButton.offTap(function callback)取消监听用户信息按钮的点击事件
	 */
	createUserInfoButton(options: _InterFace_WXSdk_CreateUserInfoButton) {
		if (this.isCanCreateUserInfoButton() == false) {
			this.showModelNotKeep();
			return null;
		}
		return this.wxSdk.createUserInfoButton(options)
	}
	/** 是否支持创建用户授权按钮 */
	isCanCreateUserInfoButton() {
		let baseVer = '2.0.1'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return false;
		}
		return true;
	}
	/**
	 * 注册实现自定义隐私弹窗的回调函数
	 * @param event = exposureAuthorization:告知平台隐私弹窗页面已曝光 
	 * 				  agree:告知平台用户已经同意，resolve要求用户有过点击行为。
	 * 				  disagree:告知平台用户已经拒绝，resolve要求用户有过点击行为。
	 * @param callback 注册的句柄
	 * @returns 
	 */
	onNeedPrivacyAuthorization(event: string = null, callback: Function = null) {
		let baseVer = '2.33.0';
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0 || this.wxSdk["onNeedPrivacyAuthorization"] == null) {
			return false;
		}
		if (WXSdk.instance.NeedPrivacyAuthorization != null) {
			console.log("wxSdk.onNeedPrivacyAuthorization", event)
			if (event) {
				WXSdk.instance.NeedPrivacyAuthorization({ event: String(event) })
			}
			if (callback) {
				callback(event);
			}
			return true;
		}
		console.log("wxSdk.onNeedPrivacyAuthorization", event)
		this.wxSdk.onNeedPrivacyAuthorization(resolve => {
            console.log("wxSdk.onNeedPrivacyAuthorization:resolve", event)
			WXSdk.instance.NeedPrivacyAuthorization = resolve;
			if (event) {
				WXSdk.instance.NeedPrivacyAuthorization({ event: String(event) })
			}
			if (callback) {
				callback(event);
			}
		})
		return true;
	}
	/**
	 * 跳转至隐私协议页面
	 * @param isCheck 是否只检查版本 默认false
	 * @param success 
	 * @param fail 
	 * @param complete 
	 * @returns 
	 */
	openPrivacyContract(isCheck = false, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.33.0';
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return false;
		} else {
			if (isCheck == true) {
				return this.wxSdk ? this.wxSdk["openPrivacyContract"] != null : false;
			}
		}
		console.log("wxSdk:跳转至隐私协议页面==>")
		this.wxSdk.openPrivacyContract({
			success: success,
			fail: fail,
			complete: complete
		})
	}
	/**
	 * 显示模态对话框 
	 * @param options 详见 __InterFace_WXSdk_ModalTips 中的定义
	 */
	showModal(options: __InterFace_WXSdk_ModalTips) {
		this.wxSdk.showModal(options)
	}
	/**
	 * 显示消息提示框
	 * @param options 详见 __InterFace_WXSdk_ShowToast 中的定义
	 */
	showToast(options: __InterFace_WXSdk_ShowToast) {
		this.wxSdk.showToast(options)
	}
	/**
	 * 显示 loading 提示框。需主动调用 wx.hideLoading 才能关闭提示框
	 * @param options 详见 __InterFace_WXSdk_ShowToast 中的定义
	 */
	showLoading(options: __InterFace_WXSdk_ShowLoading) {
		this.wxSdk.showLoading(options)
	}


	/**
	 * 隐藏消息提示框
	 * @param noConflict 目前 toast 和 loading 相关接口可以相互混用，此参数可用于取消混用特性 最低版本 2.22.1
	 * @param success 接口调用成功的回调函数,返回参数包含code,param.code(string)用户登录凭证（有效期五分钟）。开发者需要在开发者服务器后台调用 auth.code2Session，使用 code 换取 openid、unionid、session_key 等信息
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	hideToast(noConflict?: number, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.22.1'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.hideToast({ noConflict, success, fail, complete })
	}
	/**
	 * 隐藏 loading 提示框
	 * @param noConflict 目前 toast 和 loading 相关接口可以相互混用，此参数可用于取消混用特性 最低版本 2.22.1
	 * @param success 接口调用成功的回调函数,返回参数包含code,param.code(string)用户登录凭证（有效期五分钟）。开发者需要在开发者服务器后台调用 auth.code2Session，使用 code 换取 openid、unionid、session_key 等信息
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	hideLoading(noConflict?: number, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.22.1'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.hideLoading({ noConflict, success, fail, complete })
	}
	/**
	 * 设置系统剪贴板的内容。调用成功后，会弹出 toast 提示"内容已复制"，持续 1.5s
	 * @param data 要设置的字符串
	 * @param success 
	 * @param fail 
	 * @param complete 
	 */
	setClipboardData(data: string, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.setClipboardData({ data: data, success, fail, complete })
	}

	/**
	 * 获取系统剪贴板的内容
	 * @param success 接口调用成功的回调函数,返回参数包含data,param.data(string)为剪贴板内容
	 * @param fail 
	 * @param complete 
	 */
	getClipboardData(success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.getClipboardData({ success, fail, complete })
	}

	/**
	 * 显示当前页面的转发按钮(
	 * "shareAppMessage"表示“发送给朋友”按钮，"shareTimeline"表示“分享到朋友圈”按钮
	 *	显示“分享到朋友圈”按钮时必须同时显示“发送给朋友”按钮，显示“发送给朋友”按钮时则允许不显示“分享到朋友圈”按钮
	 *  )
	 * @param withShareTicket 是否使用带 shareTicket 的转发
	 * @param menus ver>= 2.11.3 本接口为 Beta 版本，暂只在 Android 平台支持。需要显示的转发按钮名称列表，默认['shareAppMessage']。按钮名称合法值包含 "shareAppMessage"、"shareTimeline" 两种
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	showShareMenu(withShareTicket: boolean = true, menus: Array<string>, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.11.3'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return;
		}
		this.wxSdk.showShareMenu({
			withShareTicket: withShareTicket,
			menus: menus, //['shareAppMessage', 'shareTimeline']
			success, fail, complete
		})
	}

	/**
	 * 主动拉起转发，进入选择通讯录界面
	 * @param param: __InterFace_WXSdk_OnShareAppMessage 
	 */
	shareAppMessage(param: __InterFace_WXSdk_OnShareAppMessage) {
		this.wxSdk.shareAppMessage(param);
	}
	/**
	 * 监听用户点击右上角菜单的「转发」按钮时触发的事件
	 * @param callback 
	 */
	onShareAppMessage(callback: Function) {
		if (this.wxSdk && this.wxSdk["onShareAppMessage"]) {
			this.wxSdk.onShareAppMessage(() => {
				return callback && callback()
			})
		}
	}
	/**
	 * 取消绑定分享参数
	 */
	offShareAppMessage() {
		if (this.wxSdk && this.wxSdk["offShareAppMessage"]) {
			this.wxSdk.offShareAppMessage()
		}
	}

	/**
	 * 监听绑定分享参数
	 * 监听用户点击右上角菜单的「分享到朋友圈」按钮时触发的事件。本接口为 Beta 版本，暂只在 Android 平台支持
	 * @param callback 
	 */
	onShareTimeline(callback: Function) {
		if (!this.wxSdk || this.wxSdk["onShareTimeline"] == null) {
			console.warn("监听绑定分享朋友圈参数失败，无此函数")
			return;
		}
		if (this.wxSdk && this.wxSdk["onShareTimeline"]) {
			this.wxSdk.onShareTimeline(() => {
				return callback && callback()
			})
		}
	}
	/**
	 * 取消绑定分享参数
	 */
	offShareTimeline() {
		if (this.wxSdk && this.wxSdk["offShareTimeline"]) {
			this.wxSdk.offShareTimeline()
		}
	}
	/**
	 * 监听主域接收 wx.shareMessageToFriend 接口的成功失败通知
	 * 监听用户「分享到指定朋友」触发的结果事件
	 * @param callback:回调函数 参数为:{success:boolean 是否成功 errMsg:错误信息}
	 */
	onShareMessageToFriend(callback: Function) {
		if (!this.wxSdk || this.wxSdk["onShareMessageToFriend"] == null) {
			console.warn("监听用户「分享到指定朋友」结果 失败，无此函数")
			return;
		}
		this.wxSdk.onShareMessageToFriend((respParam) => {
			return callback && callback(respParam);
		})
	}

	/**
	 * 进入客服会话。要求在用户发生过至少一次 touch 事件后才能调用。后台接入方式与小程序一致，详见 客服消息接入 基础库 2.0.3 开始支持
	 * @param sessionFrom 会话来源
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @param showMessageCard 是否发送小程序气泡消息
	 * @param sendMessageTitle 气泡消息标题
	 * @param sendMessagePath 气泡消息小程序路径
	 * @param sendMessageImg 气泡消息图片
	 */
	openCustomerServiceConversation(sessionFrom: string = "", success: Function = null, fail: Function = null, complete: Function = null, showMessageCard: boolean = false, sendMessageTitle: string = null, sendMessagePath: string = null, sendMessageImg: string = null) {
		let baseVer = '2.0.3'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return;
		}
		this.wxSdk.openCustomerServiceConversation({
			sessionFrom: sessionFrom,
			success: success,
			fail: fail,
			complete: complete,
			showMessageCard: showMessageCard,
			sendMessageTitle: sendMessageTitle,
			sendMessagePath: sendMessagePath,
			sendMessageImg: sendMessageImg
		})
	}
	/**
	 * 比较sdk版本号
	 * @param v1 要比对的版本号
	 * @param v2 
	 * @returns number 0 相等 1：v1>v2 -1:v1<v2
	 */
	compareSdkVersion(v1, v2): number {
		let v1Sum = v1.split('.')
		let v2Sum = v2.split('.')

		let len = Math.max(v1Sum.length, v2Sum.length)

		while (v1Sum.length < len) {
			v1Sum.push('0')
		}
		while (v2Sum.length < len) {
			v2Sum.push('0')
		}

		for (let i = 0; i < len; i++) {
			let num1 = parseInt(v1Sum[i])
			let num2 = parseInt(v2Sum[i])

			if (num1 > num2) {
				return 1;
			} else if (num1 < num2) {
				return -1;
			}
		}
		return 0
	}
	/** 当版本不支持时显示提示 */
	showModelNotKeep() {
		this.showModal({
			title: '提示',
			content: '当前微信版本过低，无法使用该功能，请升级到最新微信版本后重试。'
		});
	}
	/************************ wx.websocket ************************ */
	/**
	 * 创建一个 WebSocket 连接。需要小程序基础库版本不低于 1.9.6
	 * @param url 开发者服务器 wss 接口地址	'wss://example.qq.com','ws://example.qq.com',
	 * @param timeout 超时时间 单位毫秒
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param header HTTP Header，Header 中不能设置 Referer
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @param protocols 子协议数组 SdkVer>=1.4.0
	 * @param tcpNoDelay 建立 TCP 连接的时候的 TCP_NODELAY设置 SdkVer>=2.4.0
	 * @param perMessageDeflate 是否开启压缩扩展	SdkVer>=2.8.0
	 * @returns 
	 */
	connectSocket(url: string, success: Function = null, fail: Function = null, complete: Function = null, header: object = null, timeout: number = null, protocols: Array<string> = null, tcpNoDelay: boolean = false, perMessageDeflate: boolean = false) {
		let baseVer = '1.9.6'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return null;
		}
		let _body = {
			url: url,
			success: success,
			fail: fail,
			complete: complete,
			timeout: timeout,
			header: { "Sec-WebSocket-Protocol": 'chat' },
			tcpNoDelay: tcpNoDelay,
			perMessageDeflate: perMessageDeflate
		};
		// console.log("connectSocket：请求连接的数据:", _body);
		return this.wxSdk.connectSocket(_body);
	}
	/**
	 * 关闭 WebSocket 连接。
	 * 注意:
	 * 	如果 wx.connectSocket 还没回调 wx.onSocketOpen，
	 * 	而先调用 wx.closeSocket，那么就做不到关闭 WebSocket 的目的。必须在 WebSocket 打开期间调用 wx.closeSocket 才能关闭。
	 * @param code 一个数字值表示关闭连接的状态号，表示连接被关闭的原因。1000（表示正常关闭连接），
	 * @param reason 一个可读的字符串，表示连接被关闭的原因。这个字符串必须是不长于 123 字节的 UTF-8 文本（不是字符）。
	 * @param success 接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 * @returns 
	 */
	closeSocket(code: number = 1000, reason: string = "", success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.9.6'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return null;
		}
		return this.wxSdk.connectSocket({
			code: code,
			reason: reason,
			success: success,
			fail: fail,
			complete: complete,
		});
	}
	/**
	 * 发起米大师支付
	 * @param param:
	 * 		buyQuantity model=game时 购买游戏币的数量(不可任意填写。需满足 buyQuantity * 游戏币单价 = 限定的价格等级)
	 * 		offerId 在米大师侧申请的应用 id
	 * 		env 环境（0:正式 1:沙箱）
	 * 		zoneId 分区ID
	 * 		outTradeNo 业务订单号
	 * @param success 接口调用成功的回调函数 ({errMsg = ?})=>void
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	// requestMidasPayment(buyQuantity: number, offerId: string, env: number = 0, zoneId: string = "1", success: Function = null, fail: Function = null, complete: Function = null) {
	requestMidasPayment(param, success: Function = null, fail: Function = null, complete: Function = null) {
		let obj = {
			buyQuantity: param["buyQuantity"],
			offerId: param["offerId"],
			env: param["env"] || 0,
			currencyType: "CNY",
			mode: "game",
			platform: "android",
			zoneId: param["zoneId"],
			outTradeNo: param["outTradeNo"],
			success: success,
			fail: fail,
			complete: complete
		};

		console.log("请求参数")
		console.log(obj);
		this.wxSdk.requestMidasPayment(obj);
	};

	/**
	 * 获取网络类型
	 * @param success 接口调用成功的回调函数 
	 * 			({
	 * 				networkType:string = ?,网络类型
	 * 				signalStrength:number,信号强弱，单位 dbm
	 * 				hasSystemProxy:boolean 设备是否使用了网络代理
	 * 				})=>void
	 * 				
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */
	getNetworkType(success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.getNetworkType({
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 监听网络状态变化事件
	 * @param callback  ({isConnected:boolean,networkType:string})>{}
	 * 					isConnected:当前是否有网络连接 
	 * 					networkType:网络类型(wifi:wifi网络,2g:2g网络,3g:3g网络,4g:4g网络,5g:5g网络,unknown:Android 下不常见的网络类型,none:无网络)
	 */
	onNetworkStatusChange(callback) {
		this.wxSdk.onNetworkStatusChange(callback);
	};

	/**
	 * 对用户托管数据进行写数据操作。允许同时写多组 KV 数据
	 * 托管数据的限制
	 *   每个 openid 所标识的微信用户在每个游戏上托管的数据不能超过128个 key-value 对。
	 *   上报的 key-value 列表当中每一项的key+value长度都不能超过1K(1024)字节。
	 *   上报的 key-value 列表当中每一个 key 长度都不能超过128字节。
	 * @param KVDataList 要修改的 KV 数据列表
	 * @param success 
	 * @param fail 
	 * @param complete 
	 */
	setUserCloudStorage(KVDataList: Array<__InterFace_WXSdk_KVData>, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.9.92'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return null;
		}
		this.wxSdk.setUserCloudStorage({
			KVDataList: KVDataList,
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 获取当前用户托管数据当中对应 key 的数据。该接口只可在开放数据域下使用
	 * @param keyList 要获取的 key 列表
	 * @param success 成功的回调 参数：Array<__InterFace_WXSdk_KVData>
	 * @param fail 
	 * @param complete 
	 */
	getUserCloudStorage(keyList: Array<string>, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.9.92'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return null;
		}
		this.wxSdk.getUserCloudStorage({
			keyList: keyList,
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 获取开放的数据域
	 * @returns OpenDataContext
	 */
	getOpenDataContext() {
		let baseVer = '1.9.92'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			this.showModelNotKeep();
			return null;
		}
		return this.wxSdk.getOpenDataContext();
	}
	/**
	 * 向开放的数据域发送消息
	 * @param message 要发送的消息，message 中及嵌套对象中 key 的 value 只能是 primitive value。即 number、string、boolean、null、undefined。 
	 */
	postMessage(message: object) {
		let openDataContext = this.getOpenDataContext();
		if (openDataContext && typeof (message) == "object") {
			// console.log("向开放的数据域发送消息", message)
			openDataContext.postMessage(message);
		}
	}

	/**
	 * 调起客户端小程序订阅消息界面，返回用户订阅消息的操作结果。
	 * 当用户勾选了订阅面板中的“总是保持以上选择，不再询问”时，
	 * 模板消息会被添加到用户的小程序设置页，
	 * 通过 wx.getSetting 接口可获取用户对相关模板消息的订阅状态。
	 * 注意事项:
	 *   一次性模板 id 和永久模板 id 不可同时使用。
	 *   低版本基础库2.4.4~2.8.3 已支持订阅消息接口调用，仅支持传入一个一次性 tmplId / 永久 tmplId。
	 *   2.8.2 版本开始，用户发生点击行为或者发起支付回调后，才可以调起订阅消息界面。
	 *   2.10.0 版本开始，开发版和体验版小程序将禁止使用模板消息 formId。
	 *   一次授权调用里，每个 tmplId 对应的模板标题不能存在相同的，若出现相同的，只保留一个。
	 *   2.10.0 版本开始，支持订阅语音消息提醒，
	 * @param tmplIds Array<string> 需要订阅的消息模板的 id 的集合，
	 *                            一次调用最多可订阅3条消息
	 * 				（注意：iOS客户端7.0.6版本、Android客户端7.0.7版本之后的一次性订阅/长期订阅才支持多个模板消息，iOS客户端7.0.5版本、Android客户端7.0.6版本之前的一次订阅只支持一个模板消息）消息模板 id 在[微信公众平台(mp.weixin.qq.com)-功能 - 订阅消息]中配置。每个 tmplId 对应的模板标题需要不相同，否则会被过滤。
	 * @param success 成功的回调 返回参数 object{errMsg:string,TEMPLATE_ID: string} 接口调用成功时 errMsg 值为'requestSubscribeMessage:ok'
	 * @param fail 失败的回调 返回参数 object{errMsg:string,errCode: number}
	 * @param complete 成功或失败都会的回调
	 *  https://developers.weixin.qq.com/miniprogram/dev/api/open-api/subscribe-message/wx.requestSubscribeMessage.html
	 * @returns 
	 */
	requestSubscribeMessage(tmplIds: Array<string>, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '2.4.4'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.requestSubscribeMessage】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		this.wxSdk.requestSubscribeMessage({
			tmplIds: tmplIds || [],
			success: success,
			fail: fail,
			complete: complete
		});

	}
	/**
	 * 使手机发生较短时间的振动（15 ms）。仅在 iPhone 7 / 7 Plus 以上及 Android 机型生效
	 * @param type 详见 WXSdk_VibrateShortType定义
	 * @param success 成功的回调
	 * @param fail 失败的回调 {errMsg:"style is not support"}
	 * @param complete 提交成功的回调
	 * @returns 
	 */
	vibrateShort(type = WXSdk_VibrateShortType.heavy, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.9.6'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.vibrateShort】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		this.wxSdk.vibrateShort({
			type: type,
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 使手机发生较长时间的振动（400 ms)
	 * @param success 成功的回调
	 * @param fail 失败的回调 {errMsg:"style is not support"}
	 * @param complete 提交成功的回调
	 * @returns 
	 */
	vibrateLong(success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.9.6'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.vibrateLong】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		this.wxSdk.vibrateLong({
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 获取实时日志管理器
	 * RealtimeLogManager.info()
	 * 写 info 日志，暂不支持在插件使用
	 * RealtimeLogManager.warn()
	 * 写 warn 日志，暂不支持在插件使用
	 * RealtimeLogManager.error()
	 * 写 error 日志，暂不支持在插件使用
	 * RealtimeLogManager.setFilterMsg(string msg)
	 * 设置过滤关键字，暂不支持在插件使用
	 * RealtimeLogManager.addFilterMsg(string msg)
	 * @returns 
	 */
	getRealtimeLogManager() {
		if (this._realtimeLogManager) {
			return this._realtimeLogManager;
		}
		let baseVer = '2.14.4'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.getRealtimeLogManager 】失败 版本不支持 当前版本${this._sdkVersion}`)
			this._realtimeLogManager = null;
			return null;
		}
		this._realtimeLogManager = this.wxSdk.getRealtimeLogManager();
		return this._realtimeLogManager;
	}
	/**
	 * 获取全局唯一的文件管理器
	 * @returns 
	 */
	getFileSystemManager() {
		if (this._fileSystemManager) {
			return this._fileSystemManager;
		}
		if (!this.wxSdk.getFileSystemManager) {
			return null;
		}
		this._fileSystemManager = this.wxSdk.getFileSystemManager();
		return this._fileSystemManager;
	}

	/**
	 * 设置是否打开调试开关。此开关对正式版也能生效。
	 * 基础库 1.4.0 开始支持
	 * @param enableDebug 是否开启
	 * @param success 
	 * @param fail 
	 * @param complete 
	 * @returns 
	 */
	setEnableDebug(enableDebug: boolean, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.4.0'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.setEnableDebug 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		this.wxSdk.setEnableDebug({
			enableDebug: enableDebug,
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 下载文件资源到本地。客户端直接发起一个 HTTPS GET 请求，返回文件的本地临时路径 (本地路径)，单次下载允许的最大文件为 200MB。
	 * @param url  传入的图片链接
	 * @param timeout  超时时间，单位为毫秒 >=2.10.0
	 * @param filePath 指定文件下载后存储的路径 (本地路径) >=1.8.0
	 * @param success  成功的回调 = {
	 * 		tempFilePath:string	临时文件路径 (本地路径)。没传入 filePath 指定文件存储路径时会返回，下载后的文件会存储到一个临时文件	
	 * 	    filePath:string	用户文件路径 (本地路径)。传入 filePath 时会返回，跟传入的 filePath 一致	
	 * 	    statusCode:number	开发者服务器返回的 HTTP 状态码	
	 * 	    profile:Object	网络请求过程中一些调试信息，查看详细说明
	 *  }
	 * @param fail 失败的回调
	 * @param complete 提交成功的回调
	 * @returns 
	 */
	downloadFile(url: string, timeout: number = 5000, filePath: string = null, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.downloadFile({
			url: url,
			timeout: timeout,
			filePath: filePath,
			success: success,
			fail: fail,
			complete: complete
		});
	}
	/**
	 * 创建激励视频实例
	 * 激励视频广告组件是由客户端原生的图片、文本、视频控件组成的，层级最高，会覆盖在上屏 Canvas 上。
	 * 开发者可以调用 wx.createRewardedVideoAd 创建激励视频广告组件。该方法返回的是一个全局单例。
	 * 激励视频广告组件是自动拉取广告并进行更新的。在组件创建后会拉取一次广告，用户点击 关闭广告 后会去拉取下一条广告。
	 * @param adUnitId 广告位ID
	 * @returns 
	 */
	createRewardedVideoAd(adUnitId: string, reset: boolean = false) {
		let baseVer = '2.0.4'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.createRewardedVideoAd 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		if (reset && this.compareSdkVersion("2.8.0", this._sdkVersion) > 0) {
			this._adRewardedVideo.destroy();
			this._adRewardedVideo = null;
		}
		if (this._adRewardedVideo) {
			console.log("【广告】对象开始初始化时已经存在");
			return;
		}
		console.log("【广告】对象开始初始化",adUnitId);
		this._adRewardedVideo = this.wxSdk.createRewardedVideoAd({ adUnitId: adUnitId });
		
		this._adRewardListen.loadListen = function (res) { 
			console.log(`【广告】激励视频加载成功`, res);
			if (WXSdk.instance.VideoCallFunc.onLoad && WXSdk.instance.VideoCallFunc.isReturn == false) {
				WXSdk.instance.VideoCallFunc.isReturn = true;
				WXSdk.instance.VideoCallFunc.onLoad();
			}
		}
		this._adRewardListen.errorListen = function (res) { 
			console.log(`【广告】 激励视频加载失败`, res);
			if (WXSdk.instance.VideoCallFunc.onError && WXSdk.instance.VideoCallFunc.isReturn == false) {
				WXSdk.instance.VideoCallFunc.isReturn = true;
				WXSdk.instance.VideoCallFunc.onError();
			}
		}
		this._adRewardListen.closeListem = function (res) { 
			// 小于 2.1.0 的基础库版本，res 是一个 undefined
			if (res && res.isEnded || res === undefined) {
				// 正常播放结束，可以下发游戏奖励
				console.log("【广告】用户点击关闭 正常播放结束", WXSdk.instance.VideoCallFunc)
				if (WXSdk.instance.VideoCallFunc.onClickClose && WXSdk.instance.VideoCallFunc.isClick == false) {
					WXSdk.instance.VideoCallFunc.onClickClose(true);
				}
			} else {
				// 播放中途退出，不下发游戏奖励
				console.log("【广告】用户点击关闭 播放中途退出", WXSdk.instance.VideoCallFunc)
				if (WXSdk.instance.VideoCallFunc.onClickClose && WXSdk.instance.VideoCallFunc.isClick == false) {
					WXSdk.instance.VideoCallFunc.onClickClose(false);
				}
			}
			WXSdk.instance.VideoCallFunc.isClick = true;
		}

		// 监听广告加载事件
		this._adRewardedVideo.onLoad(this._adRewardListen.loadListen);
		// 监听广告错误事件
		this._adRewardedVideo.onError(this._adRewardListen.errorListen);
		// 用户点击了【关闭广告】按钮
		this._adRewardedVideo.onClose(this._adRewardListen.closeListem);
	}

	
	/**
	 * 添加激励视频监听
	 * @param success 
	 * @param fail 
	 * @param clickCloseFunc 
	 */
	_addRewardedVideoAdListener(success: Function = null, fail: Function = null, clickCloseFunc: Function = null) {
		if (this._adRewardedVideo) {
			WXSdk.instance.VideoCallFunc.onLoad = success;
			WXSdk.instance.VideoCallFunc.onError = fail;
			WXSdk.instance.VideoCallFunc.onClickClose = clickCloseFunc;
			WXSdk.instance.VideoCallFunc.isReturn = false;
			WXSdk.instance.VideoCallFunc.isClick = false;
			// 监听广告加载事件
			this._adRewardedVideo.onLoad(this._adRewardListen.loadListen);
			// 监听广告错误事件
			this._adRewardedVideo.onError(this._adRewardListen.errorListen);
			// 用户点击了【关闭广告】按钮
			this._adRewardedVideo.onClose(this._adRewardListen.closeListem);
		}else{
			console.log("【广告】对象不存在");
		}
	}

	/**
	 * 播放激励视频广告
	 * @param success 成功加载的回调
	 * @param fail 加载失败的回调
	 * @param clickCloseCallback 用户点击关闭的结果回调 (res:boolean | null)=>{}
	 * @returns 
	 */
	playRewardedVideoShow(success: Function = null, fail: Function = null, clickCloseCallback: Function = null) {
		if (!this._adRewardedVideo) {
			console.log("【广告】播放失败 未初始化");
			if (fail) {
				fail();
			}
			return;
		}
		this.closeAdVideo();
		this._addRewardedVideoAdListener(success, fail, clickCloseCallback);
		this._adRewardedVideo.show().catch(err => {
			console.log("【广告】播放 err=", err);
			this._adRewardedVideo.load().then(() => this._adRewardedVideo.show())
		})
	}

	/**
	 * 关闭激励视频
	 */
	closeAdVideo(){
		if (this._adRewardedVideo) {
			// 清空业务注册的回调事件
			WXSdk.instance.VideoCallFunc.onLoad = null;
			WXSdk.instance.VideoCallFunc.onError = null;
			WXSdk.instance.VideoCallFunc.onClickClose = null;
			WXSdk.instance.VideoCallFunc.isReturn = false;
			WXSdk.instance.VideoCallFunc.isClick = false;
			// 取消 监听广告加载事件
			this._adRewardedVideo.offLoad(this._adRewardListen.loadListen);
			// 取消 监听广告错误事件
			this._adRewardedVideo.offError(this._adRewardListen.errorListen);
			// 取消 用户点击了【关闭广告】按钮
			this._adRewardedVideo.offClose(this._adRewardListen.closeListem);
		}
	}

	/**
	 * 获取小游戏冷启动时的参数。热启动参数通过 wx.onShow 接口获取
	 * @returns __InterFace_WXSdk_GetLaunchOptionsSync
	 */
	getLaunchOptionsSync(): __InterFace_WXSdk_GetLaunchOptionsSync {
		let baseVer = '2.1.2'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.getLaunchOptionsSync 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		if (this.wxSdk["getLaunchOptionsSync"]) {
			let param = this.wxSdk.getLaunchOptionsSync();
			EventManager.dispatch(AppEvent.SYS_APP_START, param)
			return param;
		}
		return null;
	}

	/**
	 * 获取小游戏进入时的参数。包含冷启动和热启动
	 * @returns __InterFace_WXSdk_GetLaunchOptionsSync
	 */
	getEnterOptionsSync(): __InterFace_WXSdk_GetLaunchOptionsSync {
		let baseVer = '2.13.2'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.getEnterOptionsSync 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		if (this.wxSdk["getEnterOptionsSync"]) {
			return this.wxSdk.getEnterOptionsSync();
		}
		return null;
	}

	/**
	 * 设置是否保持常亮状态。仅在当前小程序生效，离开小程序后设置失效
	 * @param isLight 是否常量 true or false
	 * @param success 
	 * @param fail 
	 * @param complete 
	 * @returns 
	 */
	setKeepScreenOn(isLight, success: Function = null, fail: Function = null, complete: Function = null) {
		let baseVer = '1.4.0'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.setKeepScreenOn 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		if (this.wxSdk["setKeepScreenOn"]) {
			this.wxSdk.setKeepScreenOn({
				keepScreenOn: isLight,
				success: success,
				fail: fail,
				complete: complete
			});
		}
	}

	/**
	 * 设置 wx.shareMessageToFriend 接口 query 字段的值
	 * @param object {
	 * 	shareMessageToFriendScene:number 需要传递的代表场景的数字，需要在 0 - 50 之间
	 * 	query: string 需要传递的字符串数据，长度需要在 128 之内
	 * }  
	 */
	setMessageToFriendQuery(Object: object) {
		if (this.wxSdk && this.wxSdk["setMessageToFriendQuery"]) {
			this.wxSdk.setMessageToFriendQuery(Object)
		}
	}

	/**
	 * 打开另外一个小程序
	 * @param object {
	 * 	appId?: string  打开的页面路径，如果为空则打开首页。path 中 ? 后面的部分会成为 query，在小程序的 App.onLaunch、App.onShow 和 Page.onLoad 的回调函数或小游戏的 wx.onShow 回调函数、wx.getLaunchOptionsSync 中可以获取到 query 数据。对于小游戏，可以只传入 query 部分，来实现传参效果，如：传入 "?foo=bar"
	 *  path?: string  需要传递给目标小程序的数据，目标小程序可在 App.onLaunch，App.onShow 中获取到这份数据。如果跳转的是小游戏，可以在 wx.onShow、wx.getLaunchOptionsSync 中可以获取到这份数据数据
	 *  extraData?: Object, 需要传递给目标小程序的数据，目标小程序可在 App.onLaunch，App.onShow 中获取到这份数据。如果跳转的是小游戏，可以在 wx.onShow、wx.getLaunchOptionsSync 中可以获取到这份数据数据
	 *  envVersion? : string,  要打开的小程序版本。仅在当前小程序为开发版或体验版时此参数有效。如果当前小程序是正式版，则打开的小程序必定是正式版
	 *  shortLink?: string,  小程序链接，当传递该参数后，可以不传 appId 和 path。链接可以通过【小程序菜单】->【复制链接】获取
	 *  noRelaunchIfPathUnchanged?: boolean, 不reLaunch目标小程序，直接打开目标跳转的小程序退后台时的页面，需满足以下条件：1. 目标跳转的小程序生命周期未被销毁；2. 且目标当次启动的path、query与上次启动相同，apiCategory以wx.getApiCategory接口的返回结果为准
	 *  success?: Function,  接口调用成功的回调函数
	 *  fail?: Function,  接口调用失败的回调函数
	 *  complete?: Function,  接口调用结束的回调函数（调用成功、失败都会执行）
	 * }  
	 */
	navigateToMiniProgram(Object: object) {
		if (this.wxSdk && this.wxSdk["navigateToMiniProgram"]) {
			this.wxSdk.navigateToMiniProgram(Object)
		}
	}



	getGameClubData(Object: object) {
		if (this.wxSdk && this.wxSdk["getGameClubData"]) {
			this.wxSdk.getGameClubData(Object)
		}
	}

	createGameClubButton(Object: object) {
		if (this.wxSdk && this.wxSdk["createGameClubButton"]) {
			return this.wxSdk.createGameClubButton(Object)
		}
		return null;
	}




	/**
	 * 监听小游戏回到前台的事件
	 * @param callback 
	 */
	onShow(callback) {
		this.wxSdk.onShow(callback);
	};

	/**
	 * 获取菜单按钮（右上角胶囊按钮）的布局位置信息。坐标信息以屏幕左上角为原点。
	 */
	getMenuButtonBoundingClientRect() {
		let baseVer = '2.1.0'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.getMenuButtonBoundingClientRect 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		return this.wxSdk.getMenuButtonBoundingClientRect();
	};

	/**
	 * 获取菜单按钮（右上角胶囊按钮）的布局位置信息。坐标信息以屏幕左上角为原点。
	 */
	getRecorderManager() {
		if (this.wxSdk) {
			let baseVer = '1.6.0'
			if (this._sdkVersion && this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
				console.log(`error 请求【wx.getRecorderManager 】失败 版本不支持 当前版本${this._sdkVersion}`)
				return null;
			}
			return this.wxSdk.getRecorderManager();
		}
	};

	/**
	 *  创建内部 audio 上下文 InnerAudioContext 对象。
	 */
	createInnerAudioContext(obj: Object) {
		let baseVer = '1.6.0'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.createInnerAudioContext 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		return this.wxSdk.createInnerAudioContext();
	}

	/**
	 * 将本地资源上传到服务器。客户端发起一个 HTTPS POST 请求，其中 content-type 为 multipart/form-data。
	 */
	uploadFile(obj: Object) {
		return this.wxSdk.uploadFile(obj);
	}

	/**
	 * 获取微信右上角工具栏大小信息
	 * @returns 
	 */
	getTopMenuRect() {
		let res = {
			width: 88, // 宽
			height: 32,// 高
			top: 15,// 距离顶部距离
			right: 100,// 距离右侧距离
			bottom: 0,// 距离底部距离
			left: 0// 距离左侧距离
		}
		if (this.wxSdk) {
			res = this.wxSdk.getMenuButtonBoundingClientRect()
		}
		return res;
	}

	// 更新转发按钮配置
	updateShareMenu(obj: Object) {
		return this.wxSdk.updateShareMenu(obj);
	}

	/**
	 * 获取群同玩成员的游戏数据。小游戏通过群分享卡片打开的情况下才可以调用。该接口需要用户授权，且只在开放数据域下可用。
	 * */
	getGroupCloudStorage(obj: Object) {
		let baseVer = '1.9.92'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			console.log(`error 请求【wx.getGroupCloudStorage 】失败 版本不支持 当前版本${this._sdkVersion}`)
			return null;
		}
		return this.wxSdk.getGroupCloudStorage(obj);
	}

	/**小游戏系统订阅消息接口 "SYS_MSG_TYPE_INTERACTIVE"（好友互动提醒）、"SYS_MSG_TYPE_RANK"（排行榜超越提醒）*/
	onRequestSubscribeSystemMessage(masTypeList, successFunc, failFunc, completeFunc) {
		this.wxSdk.requestSubscribeSystemMessage({
			msgTypeList: masTypeList,
			success(res) {
				successFunc(res)
			},
			fail(res) {
				failFunc(res)
			},
			complete(res) {
				completeFunc(res)
		} })
	}
	
	/**
	 * 修改状态栏的样式
	 * @param style (white	白色, black	浅色)
	 * @param success 
	 * @param fail 
	 * @param complete 
	 */
	setStatusBarStyle(style: string, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.setStatusBarStyle({
			value: style,
			success: success,
			fail: fail,
			complete: complete
		})
	}

	/*value	string：landscape 横屏， portrait 竖屏*/
	setDeviceOrientation(value: string, success: Function = null, fail: Function = null, complete: Function = null) {
		this.wxSdk.setDeviceOrientation({
			value: value,
			success: success,
			fail: fail,
			complete: complete
		})
	}

	/**监听微信横竖屏变化 */
	onDeviceOrientationChange(func: Function | null) {
		this.wxSdk.onDeviceOrientationChange(func)
	}

	/**监听微信窗口变化 */
	onWindowResize(func: Function | null) {
		this.wxSdk.onWindowResize(func)
	}

	// 校验微信文件路径
	_checkWechatFile(fs, path, callBack: Function) {
		fs.access({
			path: path,
			success(res) {
				callBack(true)
			},
			fail() {
				fs.mkdir({
					dirPath: path,
					recursive: true,
					success(res) {
						console.log('文件文件目录创建成功：', path);
						callBack(true)
					},
					fail(err) {
						console.log('文件文件目录创建失败：', path, err);
						callBack(false)
					}
				});
			}
		});
	}

	// 读取微信文件内容
	readWechatFile(param) {
		if (this.wxSdk && param["dir"] != null && param["fileName"] != null) {
			const fs = this.wxSdk.getFileSystemManager()
			let path = this.wxSdk.env.USER_DATA_PATH + param["dir"]
			this._checkWechatFile(fs, path, () => {
				//读取本地文件内容。单个文件大小上限为100M
				fs.readFile({
					filePath: path + "/" + param["fileName"],
					encoding: param["encoding"] || 'utf8', // 指定读取文件的字符编码
					position: param["position"] || 0, // 从文件指定位置开始读
					success(res) {
						console.log("读取微信文件成功：", res.data)
						if (param["callBacl"]) {
							param["callBacl"](true, res.data)
						}
					},
					fail(res) {
						console.error("读取微信文件失败：", res)
						if (param["callBacl"]) {
							param["callBacl"](false, res)
						}
					}
				})
			})
		}
	}

	//在文件结尾追加内容
	appendWechatFile(param) {
		if (this.wxSdk && param["dir"] != null && param["fileName"] != null && param["content"] != null) {
			const fs = this.wxSdk.getFileSystemManager()
			let path = this.wxSdk.env.USER_DATA_PATH + param["dir"];
			this._checkWechatFile(fs, path, () => {
				fs.appendFile({
					filePath: path + "/" + param["fileName"],
					data: param["content"] || "", // 写入的文件内容
					encoding: param["encoding"] || 'utf8', // 指定读取文件的字符编码
					success(res) {
						console.log("写入微信文件成功：", res)
						if (param["callBacl"]) {
							param["callBacl"](true, res.data)
						}
					},
					fail(res) {
						console.error("写入微信文件失败：", res)
						if (param["callBacl"]) {
							param["callBacl"](false, res)
						}
					}
				})
			})
		}
	}

	// 写入文件文件内容
	writeWechatFile(param) {
		if (this.wxSdk && param["dir"] != null && param["fileName"] != null && param["content"] != null) {
			const fs = this.wxSdk.getFileSystemManager()
			let path = this.wxSdk.env.USER_DATA_PATH + + param["dir"]
			this._checkWechatFile(fs, path, () => {
				fs.writeFile({
					filePath: path + "/" + param["fileName"],
					data: param["content"] || "", // 写入的文件内容
					encoding: param["encoding"] || 'utf8', // 指定读取文件的字符编码
					position: param["pos"] || 0, // 追加的起始位置，0表示文件开头
					success(res) {
						console.log("写入微信文件成功：", res)
						if (param["callBacl"]) {
							param["callBacl"](true, res.data)
						}
					},
					fail(res) {
						console.error("写入微信文件失败：", res)
						if (param["callBacl"]) {
							param["callBacl"](false, res)
						}
					}
				})
			})
		}
	}

	//删除微信文件目录
	rmdirWechatFile(param) {
		if (this.wxSdk && param["dir"] != null) {
			this.wxSdk.rmdir({
				dirPath: this.wxSdk.env.USER_DATA_PATH + param["dir"],
				recursive: true, // 是否递归删除目录
				success(res) {
					console.log("删除微信文件目录成功：", res)
				}
			})
		}
	}

	//删除微信文件
	removeSavedWechatFile(param) {
		if (this.wxSdk && param["filePath"] != null) {
			this.wxSdk.removeSavedFile({
				filePath: this.wxSdk.env.USER_DATA_PATH + param["filePath"],
				success(res) {
					console.log("删除微信文件成功：", res)
				}
			})
		}
	}

	/**
	 * 监听成功修改好友的互动型托管数据事件，该接口在游戏主域使用
	 */
	onInteractiveStorageModified(callBack: Function) {
		let baseVer = '2.9.0'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.onInteractiveStorageModified(callBack)
	}

	/**
	 * 移除成功修改好友的互动型托管数据事件，该接口在游戏主域使用
	 */
	offInteractiveStorageModified(callBack: Function) {
		let baseVer = '2.14.4'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.offInteractiveStorageModified(callBack)
	}

	/**
	 * 获取当前用户互动型托管数据对应 key 的数据。该接口需要用户授权
	 */
	getUserInteractiveStorage(object: Object) {
		let baseVer = '2.7.7'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.getUserInteractiveStorage(object)
	}

	restartMiniProgram(object: Object){
		let baseVer = '2.22.1'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.restartMiniProgram(object)
	}

	// 监听直播状态
	onGameLiveStateChange(callBack: Function) {
		if(this.wxSdk && this.wxSdk.onGameLiveStateChange){
			this.wxSdk.onGameLiveStateChange((res) =>{
				callBack(res.state)
			})
		}
	}

	/**
	 * 收藏游戏
	 */
	onAddToFavorites(callBack: Function) {
		let baseVer = '2.10.3'
		if (this.compareSdkVersion(baseVer, this._sdkVersion) > 0) {
			return;
		}
		this.wxSdk.onAddToFavorites(callBack)
	}
	
	/**
	 * 获取电量
	 * @param object 
	 * @returns 
	 */
	getBatteryInfo(object){
        if (this.wxSdk && this.wxSdk["getBatteryInfo"]) {
            return this.wxSdk["getBatteryInfo"](object)
        }
	}

	/**
	 * 
	 * @param filePath 图片文件路径，可以是临时文件路径或永久文件路径 (本地路径) ，不支持网络路径
	 * @param success  接口调用成功的回调函数
	 * @param fail 接口调用失败的回调函数
	 * @param complete 接口调用结束的回调函数（调用成功、失败都会执行）
	 */

    saveImageToPhotosAlbum(filePath: string, success: Function = null, fail: Function = null, complete: Function = null) {
        this.wxSdk.saveImageToPhotosAlbum({
			filePath: filePath,
			success(){
				success && success(filePath)
			},
			fail(err){
				fail && fail(err)
			},
			complete(){
				complete && complete();
			}
		})
    }
}

