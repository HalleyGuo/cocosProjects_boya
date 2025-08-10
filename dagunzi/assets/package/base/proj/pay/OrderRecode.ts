import { GameTxt } from "../../../../config/GameTxt";
import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";



/** 订单记录 */
export class OrderRecode extends BaseController {
    private static _instance = null;
    
    public __TestPay = false; // 支付测试，true：直接调用接口下单后台模拟发货

    private _platformParam = null; // 平台支付参数
    //订单上报所用的参数
    private _orderReportParam = null;

	public static getInstance(): OrderRecode {
		if (!this._instance || this._instance == null) {
			this._instance = new OrderRecode("OrderRecode");
		}
		return this._instance;
	}

	protected onInitModuleEvent(): void {
		//订单回调
		this.addModelListener(AppEvent.NET_FORWARD_PAYMENT_ORDER, this.respForWardOrder);
		this.addModelListener(AppEvent.NET_FORWARD_PAYMENT_ORDER_TIMEOUT, this.onOrderTimeOut);
		// PHP推送: 广播支付银币
		this.addModelListener(AppEvent.NOTIFY_PAY_SUCCESS, this.reportOrderInfo);
	}

    /**记录订单上报数据 */
	setReportData(data) {
        this._orderReportParam = data
    }

	/** 请求php创建订单 */
	reqSendOrder(data, platformParam): void {
		if(Platform.isIOS() && this.__TestPay == false){
			// ios调用公众号进行支付
			EventManager.dispatch(AppEvent.NOTIFY_IOS_PAY, data);
			return;
		}
        this._platformParam = platformParam;
		let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_SEND_PAYMENT_ORDER,
            body: data,
        }
        // loading提示正在下单
        EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING,15,{eventId: AppEvent.NET_FORWARD_PAYMENT_ORDER_TIMEOUT, showType: "scheduler", showTips: GameTxt.pay_creater_order});
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/**订单超时回调通知 */
	onOrderTimeOut() {
		EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "下单失败，请稍后再试" });
	}

	//php订单回调
	respForWardOrder(event, isSuccess, respData, reqData) {
        // 关闭loading提示
        EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
        if(Platform.isIOS()){
            return;
        }
		this.print("下单结果返回====reqData", reqData, "respData", respData)
		
		if (isSuccess == true && respData["orderid"] != null && !Utils.table_isEmpty(respData["orderinfo"])) {
            let orderid = respData["orderid"];
            // 下单成功，调用微信接口进行支付
            this._platformParam["outTradeNo"] = orderid;
            // this.reportOrderInfo(orderid);
			if (this.__TestPay == true) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '模拟下单成功，请到支付测试后台发货' });
			}else{
				Platform.reqSendPay(this._platformParam);
			}
		} else {
			this.print(`Fail:订单创建失败,ErrorCode:${respData["errorType"]},ErrorTips:${respData["errorTips"]}`)
			let txt = GameTxt.pay_failed;
			if (!Utils.string_isEmpty(respData["errorTips"])) {
				txt = respData["errorTips"];
			};
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: txt });
		};
	}

    //上报订单记录
    private reportOrderInfo(event, respData) {
        if (this._orderReportParam && respData?.detailData?.orderNo) {
			console.log("reportOrderInfo respData", respData);
            this._orderReportParam["orderID"] = respData['detailData']["orderNo"];
            this.print(`Success:创建订单成功，即将上报订单记录,MID:${GCache.User.getUserMid()},上报数据:`, this._orderReportParam);
            EventManager.dispatch(AppEvent.NET_REQ_REPORT_PAY_ORDER, this._orderReportParam);
            this._orderReportParam = null;
        }
    }

	//当前类日志输出
	protected print = function (...args: any[]) {
		Logger.logPay(5, ...args);
	}
};