/**
 * Name = ReportController
 * URL = db://assets/proj/ReportController.ts
 * Time = Wed Aug 24 2022 11:45:42 GMT+0800 (中国标准时间)
 * Author = xueya
 * Client数据上报控制器
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { GameConfig } from "../../../../config/GameConfig";
import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants, StoreKey } from "../../config/GameConstant";
import { ReportConfig } from "../../config/ReportConfig";
import { SDK } from "../../framework/@dn-sdk/minigame/js/index.js";
import { Encrypt } from "../../framework/crypto/Encrypto";
import { inf_ClickReport } from "../../framework/InterfaceDefines";
import { LocalStorage } from "../../framework/LocalStorage";
import { EventManager } from "../../framework/manager/EventManager";
import { HttpRequest } from "../../framework/network/HttpRequest";
import { Network, NetworkState } from "../../framework/network/NetState";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";

// 是否打开调试模式, 建议仅在调试期间开启
// SDK.setDebug(ClientInfo.DEBUG);
// 设置并发数上限
SDK.setRequestConcurrency(10);

export class ReportController extends BaseController {
	private static _instance = null;
	private static sdk:SDK; // SDK 腾讯广告小游戏实例

	public static getInstance(): ReportController {
		if (!this._instance || this._instance == null) {
			this._instance = new ReportController("ReportController");
		}
		this._instance.getReportLog();
		return this._instance;
	}
	public static init(): ReportController {
		if (this._instance) {
			this._instance.clear()
		}
		this.initSDK(); // 初始化SDK
		this._instance = null
		ReportController.getInstance()
		return
	}

	/** 一次最多条 */
	private _maxSize = 5;
	/** 客户端点击上报队列 */
	private _tempClientClickList = [];
	/** 上次提交得时间 毫秒*/
	private _lastReportTime = 0;
	/** 上报的时间间隔 毫秒*/
	private _reportTimeSpance: 30000;
	/** 实际上报条数 */
	private _reportRows = 0;
	/** 可存最大条数 */
	private _maxRows = 100;
	/** 临时ID */
    private _tempId = "temp_" + Utils.timeEx();
	/** 上报日志 */
    private reportLog = null;
	private sdkReportLog = null;
	/** 缓存广告参数 */
	private static _user_action_set_id = 0;
	private static _secret_key ='';
	/** 缓存orderId*/
	private _orderId = 0;
	private _orderIdCache = {};

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//上报支付订单
		this.addModelListener(AppEvent.NET_REQ_REPORT_PAY_ORDER, this.reqReportPayOrder);
		//支付订单上报回调
		this.addModelListener(AppEvent.NET_FORWARD_REPORT_PAY_ORDER, this.respReportPayOrder);
		//客户端点击事件请求
        this.addModelListener(AppEvent.REPORT_CLIENT_CLICK, this.reqReportClick);
        //点击事件响应
        this.addModelListener(AppEvent.REPORT_RESP_CLIENT_CLICK, this.respReportClick);

		//腾讯广告上报
		this.addModelListener(AppEvent.NET_REQ_REPORT_TX_GD, this.reqTXGDReport);
        //腾讯广告SDK设置openid
		this.addModelListener(AppEvent.EVENT_SET_SDK_OPENID, this.setTXGDSDKOpenid);
        //腾讯广告SDK上报
        this.addModelListener(AppEvent.NET_REQ_REPORT_TX_GD_SDK, this.reqTXGDSDKReport);
		//重新初始化腾讯广告SDK
		this.addModelListener(AppEvent.EVENT_REINIT_REPORT_SDK, this.reInitSDK);
		//rmb支付回调
        this.addModelListener(AppEvent.NOTIFY_PAY_SUCCESS, this.respPayOrder);
    }

	getReportLog(){
        let _reportLog = LocalStorage.get(StoreKey.REPORT_LOG, '');
        if (!Utils.string_isEmpty(_reportLog)) {
            this.reportLog = Encrypt.JsonDecode(_reportLog);
        }else{
            this.reportLog = {};
        }
		let _sdkReportLog = LocalStorage.get(StoreKey.SDK_REPORT_LOG, '');
        if (!Utils.string_isEmpty(_sdkReportLog)) {
            this.sdkReportLog = Encrypt.JsonDecode(_sdkReportLog);
        }else{
            this.sdkReportLog = {};
        }
        console.log("腾讯广告上报日志getReportLog", this.reportLog, this.sdkReportLog);
    }

    reInitSDK(){
        console.log("腾讯广告SDK reInitSDK", Number(ClientInfo.deviceInfo.user_action_set_id), ClientInfo.deviceInfo.secret_key, ReportController._user_action_set_id, ReportController._secret_key);
        if(Number(ClientInfo.deviceInfo.user_action_set_id) > 0 && ClientInfo.deviceInfo.secret_key.length > 0 && (ClientInfo.deviceInfo.user_action_set_id != ReportController._user_action_set_id || ClientInfo.deviceInfo.secret_key != ReportController._secret_key)){
            ReportController.initSDK();
        }
    }

    private static initSDK(){
		if(!Platform.isWXPlatform()){
            return;
        }
		
        console.log("ClientInfo", ClientInfo.WX_AppID, ClientInfo.deviceInfo.user_action_set_id, ClientInfo.deviceInfo.secret_key);
        let user_action_set_id = ClientInfo.deviceInfo.user_action_set_id;
        let secret_key = ClientInfo.deviceInfo.secret_key;
		
        console.log("腾讯广告SDK initSDK ClientInfo", ClientInfo.WX_AppID, ClientInfo.deviceInfo.user_action_set_id, ClientInfo.deviceInfo.secret_key, ReportController._user_action_set_id, ReportController._secret_key);
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_90024, body: {'user_action_set_id': user_action_set_id, 'secret_key':secret_key, '_user_action_set_id': ReportController._user_action_set_id, '_secret_key': ReportController._secret_key} , isFouce:true });
        
        // 缓存参数
        ReportController._user_action_set_id = user_action_set_id;
        ReportController._secret_key = secret_key;
        if(user_action_set_id > 0 && secret_key.length > 0){
            try {
                this.sdk = new SDK({
                    user_action_set_id: user_action_set_id,
                    secret_key: secret_key,
                    appid: ClientInfo.WX_AppID,
                });
            } catch (error) {
                console.error(error);
				EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_90026, body: {'reportType': 'init_sdk', 'error': error,'user_action_set_id': user_action_set_id, 'secret_key':secret_key} , isFouce:true });
            }
        }
    }

	/** 支付订单返回 */
    respPayOrder(event, param) {
        console.log('支付订单成功', param)
        let userId = GCache.User.getUserMid();
		let userTraceId = Platform.getUserTraceId();
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.user_pay, body: {'userId': userId, 'param': param, 'userTraceId': userTraceId} , isFouce:true });
		if(userTraceId){
			// 腾讯广告上报
			EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD, GConstants.TXGDActionType.PURCHASE,{
				orderID: param.detailData.orderNo || 0,
				pamount: param.detailData.amount || 0
			});
		}
		EventManager.dispatch(AppEvent.NET_REQ_REPORT_TX_GD_SDK, GConstants.TXGDActionType.PURCHASE,{
			orderID: param.detailData.orderNo || 0,
			pamount: param.detailData.amount || 0
		});
    }

	/** 支付订单上报 */
	reqReportPayOrder(event, reportOrderData) {
		Logger.logPay("支付订单上报==>", reportOrderData)
		let sceneType = GCache.CurrowPaySceneType;

		let body = {
			order_id: reportOrderData["orderID"],       //支付中心订单ID
			gameid: Utils.nullToDefault(reportOrderData["gameID"], 0),    //下单时所在的游戏ID
			level: Utils.nullToDefault(reportOrderData["levelID"], 0),     //下单时所在的房间等级
			gameparty_anto: "",                 //下单时底注场
			gameparty_pname: "",                 //场景，大厅、游戏场、比赛场
			gameparty_subname: "",               //下单时牌局场二级分类，比如游戏场的新手场，初级场，高级场，淘汰场，即：level对应的名称
			gameparty_gsubname: Utils.nullToDefault(reportOrderData["matchName"], ""), //比赛名称  
			bankrupt: GCache.BankrupData.checkIsBankrupt(GCache.User.getUserMoneyByID(0)) == true ? 1 : 0,  //下单时用户是否处于破产状态（ 0:否, 1：是 ）
			pay_scene: sceneType,                 //付费场景，在哪个游戏入口下单（如游戏界面、结算界面、降级充值、破产充值、商城）
			pay_scene_type: sceneType,
			pm_name: Utils.nullToDefault(reportOrderData["pmode"], 0),           //下单时所用的支付方式名称（支付宝，银联啥的）
			currency_type: Utils.number_valueOf(reportOrderData["currency"], 1),  //币种类型，比如F币，人民币
			currency_num: Utils.number_valueOf(reportOrderData["pamount"], 0),    //币种数量
			item_category: Utils.number_valueOf(reportOrderData["scene"], 1),     //商品场景：1 银币 2 vip 3 道具 12 金条 999 代理年卡
			item_id: Utils.number_valueOf(reportOrderData["id"]),              //购买物品gid, 
			item_num: Utils.number_valueOf(reportOrderData["pchips"]),
			platform_order_id: "",                //平台订单流水号
			fee: 0,                               //手续费用
			is_pay_done: 0,                       //是否支付完成 0为创建订单 1为支付完成

			award_type: [],
			match_type: 0,
		}
		Logger.logPay("上报数据：", body)
		// local sceneType, reprotData = RechargeDataInterface.getInstance():getSceneType();
		// --body
		// local param = {};
		// param.order_id = orderData.orderinfo.ORDER;--支付中心订单ID
		// param.gameid = reprotData.gameId or 0;--下单时所在的游戏ID
		// param.level = reprotData.levelId or 0;--下单时所在的房间等级
		// param.gameparty_anto = "";--下单时底注场
		// local gsubname = reprotData.matchName;
		// param.gameparty_pname = ""; -- 场景，大厅、游戏场、比赛场
		// param.gameparty_subname = ""; -- 下单时牌局场二级分类，比如游戏场的新手场，初级场，高级场，淘汰场，即：level对应的名称
		// param.gameparty_gsubname = gsubname; --  比赛名称   

		// param.bankrupt = kBankruptDataInterface:checkIsBankrupt(kUserInfoData:getMoney()) == true and 1 or 0 ; --下单时用户是否处于破产状态（ 0:否, 1：是 ）
		// param.pay_scene = sceneType;--付费场景，在哪个游戏入口下单（如游戏界面、结算界面、降级充值、破产充值、商城）
		// param.pm_name = orderData.orderinfo.PMODE; --下单时所用的支付方式名称（支付宝，银联啥的） 
		// param.currency_type = curPaymentInfo.goodInfo.currency; --币种类型，比如F币，人民币
		// param.currency_num = orderData.orderinfo.PAMOUNT;-- 币种数量
		// param.item_category = curPaymentInfo.goodInfo.scene;-- 场景：1 银币 2 vip 3 道具 12 金条 999 代理年卡
		// param.item_id = curPaymentInfo.goodInfo.id;  --购买物品id, 当购买虚拟道具时，填写相关道具id 
		// param.item_num =  orderData.orderinfo.PCHIPS;  --购买物品数量
		// param.platform_order_id = ""; --平台订单流水号
		// param.fee = 0;     --手续费用
		// param.is_pay_done = 0;--是否支付完成 0为创建订单 1为支付完成
		// param.pay_scene_type = sceneType;--付费场景，在哪个游戏入口下单（如游戏界面、结算界面、降级充值、破产充值、商城）
		// param.award_type = reprotData.matchAwardsList or {}; -- 比赛奖励
		// param.match_type = reprotData.matchType or 0; -- 比赛类型
		// param.gameparty_gsubname = reprotData.matchName or self:getCurMatchName(); -- 比赛名称

		// OnlineSocketManager.getInstance():sendMsg(PHP_ROOM_PAY_SEND_ORDER,param);

		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_ROOM_PAY_SEND_ORDER,
			body: body,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
		console.log("支付订单上报order_id==>", body)
	}

	/** 支付订单上报回调 */
	respReportPayOrder(event, isSuccess, respData, reqData) {
		Logger.logPay(`支付订单上报回调结果:${isSuccess},返回数据:`, respData);

	}

	/** 
     * 
     * 腾讯广告数据上报
     * 
     * */
	reqTXGDReport(event, actionType, param){
        if(ClientInfo.deviceInfo.Txgg_Account_Id == null){
            return;
        }
        let _actionType = actionType || "";
        console.log("腾讯广告数据上报", _actionType, param, ClientInfo.deviceInfo.Txgg_Account_Id, ClientInfo.deviceInfo.Txgg_Action_Set_Id);
		let userId = GCache.User.getUserMid();
		let timeEx = new Date().getTime();
		let traceId = LocalStorage.get(StoreKey.USER_TRACE_ID, null);
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_1, body: {'userId': userId, _actionType:'_actionType', 'timeEx':timeEx, 'traceId': traceId, 'param': param} , isFouce:true });
		if(!traceId){
			return;
		}

		if(_actionType == GConstants.TXGDActionType.REGISTER || _actionType == GConstants.TXGDActionType.CREATE_ROLE || _actionType == GConstants.TXGDActionType.ONE_DAY_LEAVE){
			let hasReportType = false;
            if (this.reportLog[_actionType]) {
                hasReportType = true;
            }
			// 已经上报过该类型，则不继续
			if(hasReportType){
				return;
			}else{
				this.reportLog[_actionType] = true;
				LocalStorage.set(StoreKey.REPORT_LOG, Encrypt.JsonEncode(this.reportLog));
			}
		}
        console.log("腾讯广告数据上报3", _actionType, this.reportLog);
		let action_time = Utils.time();
		let outer_action_id = `${userId}_${_actionType}_${action_time}`;
		let data = {
			"account_id": ClientInfo.deviceInfo.Txgg_Account_Id || 34211454,
        	"user_action_set_id": ClientInfo.deviceInfo.Txgg_Action_Set_Id || 1202025180,
			"actions": [{
				"outer_action_id": outer_action_id,
				"action_time": action_time,
				"user_id": {
					"wechat_app_id": ClientInfo.WX_AppID,
					"wechat_openid": Platform.PLogInfo && Platform.PLogInfo.openId || ""
				},
				"action_type": _actionType,
			}]
		}
		if(_actionType === GConstants.TXGDActionType.PURCHASE){
			data["actions"][0]["action_param"] = {
				value: Number(param["pamount"]) * 100
			}
		}
        console.log("腾讯广告数据上报traceId",traceId,  _actionType, param, data);

		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_4, body: {'reportType': (userId + '_api'), 'reportKey': (userId + '_' + _actionType), 'userId': userId, 'traceId': traceId, 'data': data, 'param': param} , isFouce:true });

        // 上报到腾讯广告
		Platform.request(
			"https://api.e.qq.com/v3.0/user_actions/add",
            data,
			function (res) {
				if (res.data.code == 0) {
					Logger.logPlatform(`Success:腾讯广告数据上报成功`, res);
					EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_2, body: {'reportType': (userId + '_api'), 'reportKey': (userId + '_' + _actionType), 'userId': userId, 'traceId': traceId, 'data': data, 'res': res, 'result': "Success"} , isFouce:true });
                    let reoprtType = 90020
                    // 分类型上报
                    if(_actionType == GConstants.TXGDActionType.REGISTER){
                        reoprtType = ReportConfig.txgg_report_90005
                    }else if(_actionType == GConstants.TXGDActionType.CREATE_ROLE){
                        reoprtType = ReportConfig.txgg_report_90006
                    }else if(_actionType == GConstants.TXGDActionType.ONE_DAY_LEAVE){
                        reoprtType = ReportConfig.txgg_report_90007
                    }else if(_actionType == GConstants.TXGDActionType.PURCHASE){
                        reoprtType = ReportConfig.txgg_report_90008
                    }else if(_actionType == GConstants.TXGDActionType.RE_ACTIVE){
                        reoprtType = ReportConfig.txgg_report_90009
                    }
                    EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: reoprtType, body: {'reportType': (userId + '_api'), 'reportKey': (userId + '_' + _actionType), 'userId': userId, 'traceId': traceId, 'data': data, 'param': param, 'res': res, 'result': "Success"} , isFouce:true });
				}else{
					Logger.logPlatform(`Fail:腾讯广告数据上报`, res);
					EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_3, body: {'reportType': (userId + '_api'), 'reportKey': (userId + '_' + _actionType), 'userId': userId, 'traceId': traceId, 'data': data, 'param': param, 'res': res, 'result': "Fail"} , isFouce:true });
				}
			},
			function (res) {
				Logger.logPlatform(`Fail:腾讯广告数据上报`, res);
				EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_3, body: {'reportType': (userId + '_api'), 'reportKey': (userId + '_' + _actionType), 'userId': userId, 'traceId': traceId, 'data': data, 'param': param, 'res': res, 'result': "Fail"} , isFouce:true });
			},
			function (res) {
				console.log('compres', res);
			},
			{
				'Content-Type':'application/json',
				'cache-control': 'no-cache',
				'access-token': ClientInfo.deviceInfo.access_token,
				'timestamp': action_time,
				'nonce': outer_action_id,
			},
			6000,
			'POST',
			"json",
			"text"
		);
	}

	/**
     * 请求事件上报接口
     * @param event 
     * @param param 
     * @returns 
     */
    reqReportClick(event, param: inf_ClickReport) { 
        if (Utils.table_isEmpty(param) == true) {
        	return;
        }
        if (param.eventID == null || Utils.string_isEmpty(param.eventID)) {
        	return;
        }
        let actionID = Number(param.eventID);
        let item = this.__genPackageBody(actionID, param.body);
        this._tempClientClickList.push(item);
        if (this.__checkCanReport(param["isFouce"]) == false) {
        	return;
        }
        //开始上报
        this.__startReport();
		console.log("bud开始上报成功:", param);
    }

    /**
     * 上报请求响应
     * @param event 
     * @param isSuccess 
     * @param respData 
     * @param reqData 
     */
    respReportClick(event, isSuccess, respData, reqData) {
        if (isSuccess) {
            this._lastReportTime = Utils.timeEx();
            this._tempClientClickList.splice(0, this._reportRows);
            console.log("bud上报成功:", reqData, respData);
        } else {
            console.log("bud上报失败:", reqData, respData);
        }  
    }

    /** 执行上报 */
    private __startReport() {
    	let max = (this._tempClientClickList.length >= this._maxSize ? this._maxSize : this._tempClientClickList.length);
    	let tempList = this._tempClientClickList.slice(0, max);
    	if (tempList.length <= 0) {
    		return;
        }
        //如果条数太多了,久未上报成功,那就清空
        if (tempList.length > this._maxRows) {
            // console.log("上报数据:清空");
            this._tempClientClickList.splice(0, tempList.length);
            return;
        }
        // this.print("开始上报客户端点击事件==>", tempList);
        this._reportRows = tempList.length;
        let appid = GCache.User.getUserAppID();
        let body = {
            list: Encrypt.JsonEncode(tempList),      
            appid: appid,
        };
        if(GCache.User.isLoginSuccesed()){
            let sendMsg = {
                cmd: GlobalCmdHeadPHP.PHP_CLICK_REPORT,
                body: body,
            }
            this.print("reqReportClick", sendMsg);
            EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
        }else{
            this.reportByHttp(body.list)
        }
    }

	/**
     * 检查是否可以上报
     * @param isFouce 是否强制
     * @returns 
     */
    private __checkCanReport(isFouce: boolean = false) {
        //空数据、网络异常时不上报
        if (this._tempClientClickList.length == 0 || Network.getInstance().state != NetworkState.ONLINE) {
            return false;
        }
        // 非强制上报时数据不足不上报
        if (isFouce == false && this._tempClientClickList.length < this._maxSize) {
            return false;
        }
        //如果上次上报事件不为空 且 当前时间比上次上报
        if (this._lastReportTime != 0 && (Utils.timeEx() - this._lastReportTime) < this._reportTimeSpance) {
            return false;
        }
        return true;
    }

    /**
     * 组装数据
     * @param eventID 
     * @param param 
     * @returns 
     */
    private __genPackageBody(eventID, param = null) {
        console.log("包装数据:",eventID, param)
    	let body = {
    		act_id: eventID,
    		lts_at: Utils.time(),
    	};
        if (Utils.table_isEmpty(param) == false) {
    		// --渗透参数
    		body["gsubname"] = Encrypt.JsonEncode(param);
        }
    	return body;
    }

	/**上报 */
	reportByHttp(list){
		let tempId = Utils.timeEx();
		let data = {
			action: "report.userPortrait",
			appid: ClientInfo.PlatFormAppID,
			mid: GCache.User.getUserMid(this._tempId),
			ssid: GCache.User.getDataUser("ssid", ""),
			hallVer: ClientInfo.HallVer,
			list: list
		}
		let http = new HttpRequest();
		http.post(GameConfig.instance.AppUrlConf.Web, JSON.stringify(data), (receiveData) => {
			// let _resultData = Encrypt.JsonDecode(receiveData)//JSON.parse(receiveData || '{result:{}}')
			// _resultData = Utils.table_verify(_resultData);
			// console.log('点击事件上报：', _resultData)

		})
	}

    /** 
     * 
     * 设置腾讯广告SDK的openid
     * 
     * */
	setTXGDSDKOpenid(event, openid){
		if(!Platform.isWXPlatform()){
            return;
        }

        let userId = GCache.User.getUserMid();
		console.log('腾讯广告SDK clientInfo openid 11', openid);
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_90020, body: {'userId': userId, 'openid': openid, 'ReportController.sdk': !ReportController.sdk} , isFouce:true });
        if(!ReportController.sdk){
            ReportController.initSDK();
        }

        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_90025, body: {'userId': userId, 'openid': openid, 'ReportController.sdk': !ReportController.sdk} , isFouce:true });
        if(!openid || !ReportController.sdk){
            return;
        }
        ReportController.sdk.setOpenId(openid);

		console.log('腾讯广告SDK clientInfo openid 22', openid);
	}

    /** 
     * 
     * 腾讯广告SDK数据上报
     * 
     * */
	reqTXGDSDKReport(event, actionType, param){
		if(!Platform.isWXPlatform()){
            return;
        }

        let traceId = LocalStorage.get(StoreKey.USER_TRACE_ID, null);
		let userId = GCache.User.getUserMid();
		let timeEx = new Date().getTime();

        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_90021, body: {'reportType': (userId + '_sdk'), 'reportKey': (userId + '_' + actionType), 'userId': userId, '_actionType': actionType, 'param': param, 'timeEx':timeEx, 'traceId': traceId, 'user_action_set_id': ClientInfo.deviceInfo.user_action_set_id, 'secret_key': ClientInfo.deviceInfo.secret_key, 'ReportController.sdk': !ReportController.sdk, 'sdkReportLog': this.sdkReportLog} , isFouce:true });
        console.log("腾讯广告SDK数据上报1", actionType, param, ClientInfo.deviceInfo.user_action_set_id, ClientInfo.deviceInfo.secret_key);
        if(!ClientInfo.deviceInfo.user_action_set_id || !ClientInfo.deviceInfo.secret_key || !ReportController.sdk){
            return;
        }
        
        let _actionType = actionType || "";

		if(_actionType == GConstants.TXGDActionType.REGISTER || _actionType == GConstants.TXGDActionType.CREATE_ROLE || _actionType == GConstants.TXGDActionType.ONE_DAY_LEAVE){
			let hasReportType = false;
            if (this.sdkReportLog[_actionType]) {
                hasReportType = true;
            }
			// 已经上报过该类型，则不继续
			if(hasReportType){
				return;
			}else{
				this.sdkReportLog[_actionType] = true;
				LocalStorage.set(StoreKey.SDK_REPORT_LOG, Encrypt.JsonEncode(this.sdkReportLog));
			}
		}
        console.log("腾讯广告SDK数据上报3", _actionType, this.sdkReportLog);
		
        if(_actionType == "REGISTER"){
            ReportController.sdk.onRegister();
        }else if(_actionType == "CREATE_ROLE"){
            ReportController.sdk.onCreateRole(GCache.User.getUserName());
        }else if(_actionType == "PURCHASE"){
            ReportController.sdk.onPurchase(param["pamount"] * 100 || 0);
        }else if(_actionType == "ADD_TO_WISHLIST"){
            ReportController.sdk.track('ADD_TO_WISHLIST', param || {type: 'default'});
        }else if(_actionType == "SHARE"){
            ReportController.sdk.track('SHARE', param || {target: 'APP_MESSAGE'});
        }else{
            ReportController.sdk.track(_actionType);
        }

        console.log("腾讯广告SDK数据上报2", _actionType, param, ClientInfo.deviceInfo.user_action_set_id, ClientInfo.deviceInfo.secret_key);
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.txgg_report_90023, body: {'reportType': (userId + '_sdk'), 'reportKey': (userId + '_' + _actionType), 'userId': userId, '_actionType': actionType, 'param': param, 'timeEx':timeEx, 'traceId': traceId} , isFouce:true });
	}

}

