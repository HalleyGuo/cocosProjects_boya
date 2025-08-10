/**
 * Name = LoginController
 * URL = db://assets/proj/LoginController.ts
 * Time = Mon Apr 18 2022 11:30:53 GMT+0800 (中国标准时间)
 * Author = xueya
 * 登录控制器
 */

import { GCache } from "../cache/GCache";
import { AppEvent } from "../config/AppEvent";
import { ClientInfo, GameConfig, SystemConf } from "../config/GameConfig";
import { AppRunLife, GameDefault, GoodsListID, PkgLoaderTaskList, StoreKey, TXGDActionType, UserLoginFailCode, UserLoginState, UserLoginType, UserUType } from "../config/GameConstant";
import { GameTxt } from "../config/GameTxt";
import { ReportConfig } from "../config/ReportConfig";
import { UIConfigData, UIID } from "../config/UIConfig";
import { Encrypt } from "../framework/crypto/Encrypto";
import { inf_GameIntoParams, inf_LoginViewInfo } from "../framework/InterfaceDefines";
import { LayerManager } from "../framework/layer/LayerManager";
import { LocalStorage } from "../framework/LocalStorage";
import { Logger } from "../framework/log/Logger";
import { EventManager } from "../framework/manager/EventManager";
import { Utils } from "../framework/Utils";
import { BaseControll } from "../framework/vc/BaseController";
import { Platform } from "../platform/Platform";
import { GlobalCMD } from "./gnet/GlobalCMD";
import { GSocket } from "./gnet/GSocket";

export class LoginController extends BaseControll {

	//界面传递的数据
	_viewLoginParam: inf_LoginViewInfo | null = null;
	//当前请求的登录数据
	_reqloginInfo = null;
	//当前登录请求次数
	_reqLoginNum = 0;
	//登录最大请求次数
	_reqLoginMaxNum = 3;

	private static _instance = null;
	public static getInstance(): LoginController {
		if (!this._instance || this._instance == null) {
			this._instance = new LoginController("LoginController");
		}
		return this._instance;
	}
	public static init(): LoginController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		LoginController.getInstance()
		return
	}

	//实例化
	constructor(name: string) {
		super(name)
	};
	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//登陆
		this.addModelListener(AppEvent.NET_GOTO_START_LOGIN, this.startLogin)
		//显示登录界面
		this.addModelListener(AppEvent.LOGIN_GOTO_SHOW, this.showLoginView)

		//请求游客登录
		this.addModelListener(AppEvent.NET_REQ_USER_LOGIN_YOUKE, this.reqYoukeLogin)
		//请求游客登录后返回的结果
		this.addModelListener(AppEvent.NET_FORWARD_USER_LOGIN_YOUKE, this.respNetLoginYouke)
		//请求登录后返回的结果
		this.addModelListener(AppEvent.NET_FORWARD_USER_LOGIN_CORE, this.respNetLoginCore)
		//广播：大厅登录成功
		this.addModelListener(AppEvent.NET_RECEIVE_LOGIN_SUCCESS, this.respNetLoginSuccess)
		//广播:异地登录
		this.addModelListener(AppEvent.NET_RECEIVE_MULTI_DEVICE_LOGIN, this.respNetLoginMultiDevice)
		//保活检测
		this.addModelListener(AppEvent.NET_RECEIVE_KEEP_ALIVE, this.respNetKeepAlive)
	}
	//开始登录
	startLogin(event, reqParam: inf_LoginViewInfo = null) {
		if (reqParam) {
			this._viewLoginParam = reqParam
		}
		if (this._reqLoginNum >= this._reqLoginMaxNum) {//此时要断开连接并显示界面
			this.resetFirstLogin()
			this.showLoginView()
		} else {
			let loginType = null;
			if (this._viewLoginParam && this._viewLoginParam.access_token && this._viewLoginParam.openId && this._viewLoginParam.userinfo) {
				loginType = UserLoginType.WechatLogin;
			}
			this.autoLogin(loginType);
		}
	}
	//自动登录
	autoLogin(loginType = null) {
		if (!GSocket.instance.isConnected()) {
			let url = GameConfig.instance.AppUrlConf.Socket;
			EventManager.dispatch(AppEvent.NET_START_CONNECT, url)
			return
		}
		let _loginType = loginType || GCache.User.getLastlocalLoginType();

		switch (_loginType) {
			case UserLoginType.BoyaaPassportLogin:  //boyaa通行证登录
				this.startByaccLogin();
				break;
			case UserLoginType.WechatLogin:  //wx登录
				this.startWeiXinLogin();
				break;
			default:
				this.reqYoukeLogin();
				break;
		}
	}
	//通行证登录
	startByaccLogin() {
		let lastLoginInfo = GCache.User.getLastlocalLoginInfo()
		if (!lastLoginInfo) {
			return
		}
		let lastLoginByacc = GCache.User.getLastlocalByacc()
		let loginAccount, loginPsd, bid, access_token;
		let mType = 0;
		if (!Utils.string_isEmpty(lastLoginByacc)) {
			loginAccount = lastLoginByacc;

			let [isExsit, key, value] = GCache.User.checkIsExsitAccountInfo(loginAccount)

			let loginInfo = value;

			loginPsd = loginInfo["loginPsd"];
			bid = loginInfo["bid"] || lastLoginInfo["bid"];
			access_token = loginInfo["access_token"] || GCache.User.getLastlocalToken();

			if (!Utils.string_isEmpty(loginAccount) && !Utils.string_isEmpty(loginPsd)) {//有账号有密码，则通行证登录 
				mType = 1;
			} else if (!Utils.string_isEmpty(loginAccount) && !Utils.string_isEmpty(bid) && !Utils.string_isEmpty(access_token)) { //有账号没有密码，则使用bid和accessToken登录
				mType = 2;
			} else {
				mType = 3;
			}

			switch (mType) {
				case 1:  //有账号有密码，则博雅通行证登录 
					this._boyaaPassportLogin(loginAccount, loginPsd, bid, access_token);
					break;
				case 2:  //有账号没有密码，则使用bid和accessToken登录 
					this._boyaaPassportBidTokenLogin(loginAccount, loginPsd, bid, access_token);
					break;
				case 3:
					this.reqYoukeLogin()
					break;
				default:
					this.reqYoukeLogin()
					break;
			}

		}

	}
	//通行证登录：有账号有密码
	_boyaaPassportLogin(account = null, password = null, bid = null, access_token = null, reg_type = null, verifyCode = null) {
		let loginType = UserLoginType.BoyaaPassportLogin;
		let uType = UserUType.BoyaaPassport;

		let data = {
			phone: account,
			pwd: password,
			flag: 0
		};

		let extraData = {
			bid: bid,
			accesstoken: access_token
		};
		extraData.bid = bid;
		extraData.accesstoken = access_token;

		// this.m_loginAccount = account;
		// this.m_loginPswd = password;

		this.reqCoreGameLogin(null, loginType, uType, data, extraData, reg_type, verifyCode);
	}
	//通行证登录：有账号没有密码（账户+bid+token）
	_boyaaPassportBidTokenLogin(account = null, password = null, bid = null, access_token = null) {
		let loginType = UserLoginType.BoyaaPassportLogin;
		let uType = UserUType.BoyaaPassport;

		let data = {
			phone: account,
			pwd: password,
			flag: 0
		};

		let extraData = {
			bid: bid,
			accesstoken: access_token
		};
		extraData.bid = bid;
		extraData.accesstoken = access_token;

		this.reqCoreGameLogin(null, loginType, uType, data, extraData);
	}
	/** 开始微信登录 */
	startWeiXinLogin() {
		let loginType = UserLoginType.WechatLogin;
		let uType = UserUType.Guest;

		let in_param = {
			access_token: this._viewLoginParam.access_token,
		}
		let ext_param = {
			openId: this._viewLoginParam.openId,
			userInfo: this._viewLoginParam.userinfo,
		}
		GCache.User.setLoginState(UserLoginState.Logining);
		this.reqCoreGameLogin(null, loginType, uType, in_param, ext_param)
	}
	/**
	 * 登录Core 造数据
	 * @param event 
	 * @param loginType 登录类型 详见 UserLoginType
	 * @param uType  用户类型 详见 UserUType
	 * @param in_param getLoginDefaultParam的字段
	 * @param in_extParam getDefaultExtramParam的字段
	 * @param reg_type 
	 * @param verifyCode 
	 */
	private reqCoreGameLogin(event, loginType, uType, in_param = null, in_extParam = null, reg_type = null, verifyCode = null) {
		this.print("接到消息 开始造登录数据===>")
		let curTime = Utils.time();

		let defaultParam = this.getLoginDefaultParam()

		if (reg_type) {
			defaultParam["reg_type"] = reg_type;
		}
		defaultParam.login_type = loginType;
		defaultParam.utype = uType;
		defaultParam.access_token = GCache.User.getLastLoginValueByKey("token", "");
		defaultParam.mid = GCache.User.getLastLoginValueByKey("mid", "")

		if (verifyCode) {
			defaultParam.verify_code = verifyCode;
		}

		let _in_param = Utils.table_verify(in_param)
		for (let key in _in_param) {
			if (Object.prototype.hasOwnProperty.call(_in_param, key)) {
				let value = _in_param[key];
				if (value) {
					defaultParam[key] = value
				}
			}
		}
		let extParam_data = this.getDefaultExtramParam();

		extParam_data.timestamp = curTime;

		let _in_extParam = Utils.table_verify(in_extParam)
		for (let key in _in_extParam) {
			if (Object.prototype.hasOwnProperty.call(_in_extParam, key)) {
				let value = _in_extParam[key];
				if (value) {
					extParam_data[key] = value
				}
			}
		}
		defaultParam.param = Encrypt.JsonEncode2(extParam_data)
		//记录本次登录信息
		this._reqloginInfo = defaultParam
		this.print("登录Core 造数据:", defaultParam);
		if (defaultParam.utype == UserUType.Guest) {  // 游客登录
			let newBody = {
				guid: defaultParam.guid,
				api: ClientInfo.PlatFormAppID
			}
			this.sendCoreGameLogin(newBody, GlobalCMD.PHP_CORE_GUEST)
			// this.sendCoreGameLogin(defaultParam)
		} else {
			this.sendCoreGameLogin(defaultParam)
		}
	}
	//发送登录消息
	sendCoreGameLogin(param, cmd = null) {
		this._reqLoginNum = this._reqLoginNum + 1;
		cmd = cmd || GlobalCMD.PHP_CORE_LOGIN;
		let sendMsg = {
			cmd: cmd,
			body: param,
			timeout: 15000
		}
		this.dump(sendMsg, "================sendCoreGameLogin======================")
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	//请求游客登录
	reqYoukeLogin() {
		let loginType = UserLoginType.Notoken;
		let uType = UserUType.Guest;

		let lastUType = GCache.User.getLastLoginValueByKey("uType");

		let inParam = null
		if (lastUType == UserUType.Guest) {
			let token = GCache.User.getLastLoginValueByKey("token");
			if (token && token != "") {
				loginType = UserLoginType.Token
			} else {
				inParam = {
					guid: this._viewLoginParam.access_token
				}
			}
		} else if (lastUType == null) {
			inParam = {
				guid: this._viewLoginParam.access_token
			}
		}
		GCache.User.setLoginState(UserLoginState.Logining)
		this.reqCoreGameLogin(null, loginType, uType, inParam)
	}
	//游客登录后返回的结果
	respNetLoginYouke(event, param) {
		this.dump(param, "这是游客登录返回的结果")
		if (param.errorType == 1083) { //已经绑定手机 跳转手机登录

		} else {
			GCache.User.setLoginState(UserLoginState.Logining)
			this.sendCoreGameLogin(this._reqloginInfo)
		}

	}
	//登录返回的结果
	respNetLoginCore(event, isSuccess, respData, reqData) {
		this.dump(respData, "登录是否成功？===>" + isSuccess)

		let resultInfo = {};
		if (!isSuccess) {
			resultInfo = respData
		} else {
			let info = respData
			if (!info || Utils.isNull(info["game"]) || Utils.isNull(info["user"]) || Utils.isNull(info["account"])) {
				Utils.dump(respData);
				console.error("登录数据有误 字段有空数据")
				isSuccess = false
			} else {
				ClientInfo.RegionId = info["user"]["region"]
				GCache.User.onloadLoginSuccessParams(info["user"], info["game"], info["account"])
				isSuccess = true
			}
		}
		if (isSuccess == true) {
			this.receiveLoginSuccess()
		} else {
			this.receiveLoginFail(respData)
		}
		//判断是否开启发送心跳包
		EventManager.dispatch(AppEvent.NET_HEART_BEAT_ONLOADING, isSuccess)
	}
	//登录成功的处理
	receiveLoginSuccess() {
		GCache.User.setLoginState(UserLoginState.LoginSuccess);
		EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
		this._reqLoginNum = 0
	}
	//登录失败的处理
	receiveLoginFail(errInfo) {
		GCache.User.setLoginState(UserLoginState.LoginFailed);

		this.dump(errInfo, `[Login Fail]登录失败了,是否需要自动重新请求登录 ${this._reqLoginNum < this._reqLoginMaxNum}`)

		if (this._reqLoginNum < this._reqLoginMaxNum) {
			//更新每次请求的时间戳
			let extParam_data = Encrypt.JsonDecode(this._reqloginInfo.param);
			extParam_data.timestamp = Utils.time();
			this._reqloginInfo.param = Encrypt.JsonEncode2(extParam_data);
			//此处针对wx平台 要做access_token的实时更新
			if (this._reqloginInfo && this._reqloginInfo["login_type"] == UserLoginType.WechatLogin) {
				Platform.updateReFreshAccessToken((state) => {
					if (state == true) {
						this._reqloginInfo["access_token"] = Platform.PLogInfo.access_token;
						this.sendCoreGameLogin(this._reqloginInfo);
						return;
					}
					this._reqloginInfo = null;
					this.resetFirstLogin();
					EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
					this.showLoginView();
					EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "Fail:用户信息获取异常，请重新登录" })
				})
				return;
			}
			this.sendCoreGameLogin(this._reqloginInfo);
		} else {
			//断开连接 并显示登录
			this._reqloginInfo = null;
			EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
			GSocket.instance.closeConnect()
			this.showLoginView()
		}
		let errorType = errInfo ? errInfo["errorType"] : null
		switch (errorType) {
			case UserLoginFailCode.ERR_MOVE_SERVER:
				this.print("receiveLoginFail: 登录失败>>>>server迁服")
				break;
			case UserLoginFailCode.ERR_STOP_SERVER:
				this.print("receiveLoginFail: 登录失败>>>>计划性停服")
				GCache.User.setLoginState(UserLoginState.ServerStop);

				break;
			case UserLoginFailCode.ERR_VerifyCode_ERROR:
				this.print("receiveLoginFail: 登录失败>>>>验证码错误")
				break;
			case UserLoginFailCode.ERR_REG_IDIOM_ERROR:
				this.print("receiveLoginFail: 登录失败>>>>注册__需要成语验证码")
				break;
			case UserLoginFailCode.ERR_REG_PHONENUMBER_ERROR:
				this.print("receiveLoginFail: 登录失败>>>>注册__需要手机号码注册")
				break;
			case UserLoginFailCode.ERR_LOGIN_BINDPHONE_ERROR:
				this.print("receiveLoginFail: 登录失败>>>>需要绑定手机后登录")
				break;

			default:
				this.print("receiveLoginFail: 登录失败>>>>" + errorType)
				if (errInfo && errInfo["errorTips"] && errInfo["errorTips"] != "") {
					EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: errInfo["errorTips"] })
				}
				break;
		}

	}

	//广播:登录成功(断线重连)
	respNetLoginSuccess(event, respData: any, reqData: any) {
		Logger.logModel("广播:登录成功 开启会话保活 即将跳转==>")
		this.print(respData);
		GCache.User.setLoginState(UserLoginState.LoginSuccess);

		GSocket.instance.startKeepAlive(true)
		//更新登录计次
		GCache.User.updateLoginSuccessCount()
		//请求通用队列
		this.reqCommSuccessQuene();
		//******************重连游戏********************/
		let isSupportGame = false;
		let roomId = 0;
		let gameId = 0;
		let roomLevel = 0;

		if (respData["ret"] == 1) {
			roomId = Utils.number_valueOf(respData["roomId"]);
			gameId = Utils.number_valueOf(respData["gameType"]);

			if (roomId > 0) {
				roomLevel = Utils.number_valueOf(respData["roomLevel"]);
			}
			for (let key in GameDefault) {
				if (Object.prototype.hasOwnProperty.call(GameDefault, key)) {
					let id = GameDefault[key];
					if (gameId == id) {
						isSupportGame = true;
					}
				}
			}
		}

		//比赛场
		let matchRecInfo = respData["matchInfo"];
		let matchGameId = 0;

		if (!Utils.table_isEmpty(matchRecInfo)) {
			matchGameId = Utils.number_valueOf(matchRecInfo["gameId"]);
		}

		let onlookerInfo = respData["onlookerInfo"];
		let onlookerGameId = 0;
		if (!Utils.table_isEmpty(onlookerInfo)) {
			onlookerGameId = Utils.number_valueOf(onlookerInfo["gameId"]);
		}

		if (roomId > 0 && gameId > 0) {
			if (isSupportGame == true) {//不支持的游戏
				if (GCache.Desk) {
					GCache.Desk.setCurGameID(gameId);
					GCache.Desk.setCurTableID(roomId);
					GCache.Desk.setCurLevelID(roomLevel);
				}
				this.print("****************在游戏中 重连进入************")
				//设置缓存数据
				let body: inf_GameIntoParams = {
					GameID: gameId,
					Level: roomLevel,
					TableID: roomId,
					isReconn: true,
				};
				GCache.HGame.intoGameData = body;
				//加载游戏场景
				EventManager.dispatch(AppEvent.GAME_GOTO_SHOW)
				return;
			} else {
				this.print(`进入游戏gameID = ${gameId}失败，当前版本不支持`);
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.login_goto_room_no_game });
			}
		}

		this.reqSuccessQueneToHall()
		this.toForwardHallView(null)
		Platform.setUserTraceId()
		let userId = GCache.User.getUserMid();
		let traceId = LocalStorage.get(StoreKey.USER_TRACE_ID, null);
		console.log('traceId', traceId)
		console.log('腾讯广告ReportConfig.user_login_data', {'userId': userId, 'traceId': traceId, 'appVer': ClientInfo.AppVer, 'isRegisterToday': GCache.User.isRegisterToday(), 'isFirstLoginCurrow':GCache.User.isFirstLoginCurrow(), 'isOneDayLeave': GCache.User.isOneDayLeave()})
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.user_login_data, body: {'userId': userId, 'traceId': traceId, 'appVer': ClientInfo.AppVer, 'isRegisterToday': GCache.User.isRegisterToday(), 'isFirstLoginCurrow':GCache.User.isFirstLoginCurrow(), 'isOneDayLeave': GCache.User.isOneDayLeave()}, isFouce:true  });
		// 上报腾讯广告数据
		if(GCache.User.isRegisterToday() && GCache.User.isFirstLoginCurrow()){ // 注册时间是当天 且 当前是首次登陆
			// 注册
			// let userId = GCache.User.getUserMid();
			EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.user_register, body: {'userId': userId} , isFouce:true});
			EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD, TXGDActionType.CREATE_ROLE);
		}else if(GCache.User.isOneDayLeave()){
			// 次留
			// let userId = GCache.User.getUserMid();
			EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.user_one_day_leave, body: {'userId': userId} , isFouce:true});
			EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD, TXGDActionType.ONE_DAY_LEAVE);
		}
	}
	//广播：异地登录
	respNetLoginMultiDevice(event, param: any) {
		Logger.logModel("广播:异地登录")
		GCache.User.setLoginState(UserLoginState.MultiDeviceLogin);
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "Warn: 检测到异地登录" })
		LocalStorage.set(StoreKey.LOGIN_LAST_CHECK_AGREE, false);
		GSocket.instance.closeConnect()
		this.showLoginView()
	}
	//保活检测
	respNetKeepAlive(event, isSuccess, respData, reqData) {
		if (isSuccess == true && respData["ssid"]) {
			GCache.User.updateDataUserKey("ssid", respData["ssid"])
		}
	}

	//登录成功后 请求的通用队列 必定会请求
	reqCommSuccessQuene() {
		//请求登录初始化
		EventManager.dispatch(AppEvent.NET_REQ_USER_LOGIN_CORE_INIT);
		//请求等级配置
		EventManager.dispatch(AppEvent.NET_REQ_LEVEL_MODEL_CONFIG);
		//请求道具信息
		EventManager.dispatch(AppEvent.NET_REQ_PROPS_INFO);
		//请求玩家玩某个游戏的信息
		EventManager.dispatch(AppEvent.NET_REQ_GAME_PLAY_INFO, GameDefault.DAGUNZI);
	}
	//登录成功后 请求的队列
	reqSuccessQueneToHall() {
		//请求大厅游戏配置
		EventManager.dispatch(AppEvent.NET_REQ_HALL_GAME_CONFIG);
		//请求游戏房间信息
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, GameDefault.DAGUNZI);
		//请求子游戏场次中人数
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_PERSON_COUNT, GameDefault.DAGUNZI);
		//请求快速开始配置
		EventManager.dispatch(AppEvent.NET_REQ_HALL_QUICK_START_CONFIG);
		//请求签到数据
		EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_CONFIG)
		//请求限时折扣
		EventManager.dispatch(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE);
		//请求限时折扣礼包数据
		EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: GoodsListID.limitPack });
		//请求破产礼包数据
		EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: GoodsListID.Bankruptcy });
	}

	//显示登录页
	showLoginView(event = null, param: any = null) {
		if (param && param.state == "reconnect_fail") {
			GCache.User.setLoginState(UserLoginState.Offline);
		}
		if (GCache.User.getLoginState() == UserLoginState.LoginSuccess) {
			LayerManager.clear(UIConfigData[UIID.LoginPrefab].layer);
			return;
		}
		if (!LayerManager.has(UIID.LoginPrefab) && !LayerManager.isLoading(UIID.LoginPrefab)) {
			if (GCache.User.getLoginState() == UserLoginState.LoginSuccess) {
				LayerManager.clear(UIConfigData[UIID.LoginPrefab].layer);
				return;
			}
			LayerManager.clearOther(null, true);
			EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, PkgLoaderTaskList.Login, () => {
				if (GCache.User.isLoginSuccesed() == true) {
					return;
				}
				//通知:sys周期变化
				EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.Login_Will_Open);
				//打开登录界面
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.LoginPrefab, null, {
					onAdded: function () {
						//通知:主场景更换
						EventManager.dispatch(AppEvent.VIEW_UI_MAIN_UPDATE, UIID.LoginPrefab);
						//通知:sys周期变化
						EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.Login_Opened);
						if (GCache.User.getLoginState() == UserLoginState.LoginSuccess) {
							LayerManager.clear(UIConfigData[UIID.LoginPrefab].layer);
							return;
						}
						LayerManager.clearOther(UIConfigData[UIID.LoginPrefab].layer, true);
						//加载完毕给登录界面传参
						EventManager.dispatch(AppEvent.LOGIN_SEND_SHOW, param)
					},
					onRemoved: function () {
						//通知:sys周期变化
						EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.Login_Closed);
					}
				})
			})
		} else {
			LayerManager.clearOther(UIConfigData[UIID.LoginPrefab].layer, true);
			//加载完毕给登录界面传参
			EventManager.dispatch(AppEvent.LOGIN_SEND_SHOW, param)
		}
	}
	//登录成功 跳转大厅
	toForwardHallView(param: any) {
		//显示吐司
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.login_success })
		EventManager.dispatch(AppEvent.HALL_GOTO_SHOW, param)
	}
	//重置登录
	resetFirstLogin() {
		this._reqLoginNum = 0;
		GSocket.instance.closeConnect();
		if (Platform.isWXPlatform() && Platform.WxLoginCode) {
			Platform.updateWXLoginCode();
		}
	}

	//获取默认的登录参数
	getLoginDefaultParam(phone?: string) {
		let param_data = {
			api_ver: 2,         //接口版本号
			channel_id: ClientInfo.ChannelId,
			channelKey: ClientInfo.ChannelKey,
			mac: ClientInfo.MachineId,
			machine_type: ClientInfo.MachineModel,
			os: ClientInfo.SysVer,
			resolution: `${SystemConf.DEV_SIZE.width}*${SystemConf.DEV_SIZE.height}`,
			imsi: ClientInfo.IMSI,
			operator: ClientInfo.PhoneCardType,
			net: ClientInfo.NetWorkType,
			guid: ClientInfo.Guid,
			ssaid: ClientInfo.SSAID,
			appid: ClientInfo.PlatFormAppID,

			nick: ClientInfo.PhoneModel,
			version: ClientInfo.AppVer,
			hall_version: ClientInfo.HallVer,

			login_type: 1,  //登录类型
			utype: 1,       //用户类型
			sex: 0,         //性别
			phone: phone || "",
			access_token: "",
			pwd: "",
			verify_code: -1,
			verify_msg: "",
			verify_word: "",
			param: "",
			mid: ""
		}
		return param_data;
	}
	//获取默认的param参数
	getDefaultExtramParam() {
		let param_data = {
			iccid: ClientInfo.ICCID,
			imei: ClientInfo.IMEI,
			imsi: ClientInfo.IMSI,
			timestamp: Utils.time(),
			safecode: ClientInfo.SignDeviceId,
			safecode_mac: ClientInfo.SignMacAddress,
			safecode_guid: ClientInfo.SignGuid,
			factoryid: ClientInfo.FactoryId,
			update_site_realtime: 1,    //客户端是否支持登录接口更新请求入口配置（切服务器）
			bundleId: ClientInfo.BundleId,
			// if System.getPlatform() == kPlatformAndroid then
			// 	--android 平台禁止模拟器登录
			// 	local isVirtual, flag : kClientInfo:isVirtual(),
			// 	isSimulator : isVirtual,
			// 	simulatorCheckFlag : flag,

			// end
		}
		return param_data
	}

}

