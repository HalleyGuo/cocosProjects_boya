/**
 * Name = PayAgent
 * URL = db://assets/proj/PayAgent.ts
 * Time = Tue Jun 28 2022 20:52:03 GMT+0800 (中国标准时间)
 * Author = xueya
 * 支付代理类
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { GameTxt } from "../../../../config/GameTxt";
import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { OrderRecode } from "./OrderRecode";

//记录请求的SceneID
const PayReqSceneiIDRecord = {};

/** 支付代理 */
export class PayAgent extends BaseController {

	private static _instance = null;

	public static getInstance(): PayAgent {
		if (!this._instance || this._instance == null) {
			this._instance = new PayAgent("PayAgent");
		}
		return this._instance;
	}

	private _data = null;
	//唯一code
	private _code = null;
	/** 当前商品详情 */
	private _currowGoodGift = null;
	//支付回调
	private _doPayCallback = null;
	//默认商品分区ID
	private _zoneId: number = 1;
	//生成订单所用的参数
	private _orderParam = null;
	//订单上报所用的参数
	private _orderReportParam = null;
	//实例化
	constructor(param) {
		super("PayAgent");
	};

	/**开始支付 */
	public startPay(param){
		this._data = param;
		this._code = Utils.timeEx();
		this._orderParam = null;
		this._orderReportParam = null;
		this._doPayCallback = Utils.handler(this, this.doPayCallback);

		this.print(`MID:${GCache.User.getUserMid()},请求了支付,数据为:`, this._data);
		if (Utils.isNotNull(this._data, this._data["scene"], this._data["gid"])) {
			this.doCheck();
		} else {
			this.dump(this._data, "错误的支付代理参数");
		}
	}
 
	/** 开始检查支付 */
	doCheck(event = null) {
		if (Utils.isNotNull(this._data, this._data["scene"], this._data["gid"]) == false) {
			this.print("错误的支付代理参数");
			return;
		}
		//记录商品详情请求的次数
		let oldNum = Utils.number_valueOf(PayReqSceneiIDRecord[this._data["scene"]], 0);
		let newNum = oldNum + 1;
		PayReqSceneiIDRecord[this._data["scene"]] = newNum;

		let goodInfo = GCache.GoodsData.getGoodsGiftByGoodsID(this._data["scene"]);
		if (!goodInfo) {
			if (newNum >= 2) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.pay_fail_no_goods });
			} else {
				EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: this._data["scene"], code: this._code });
			}
			return;
		}
		this._currowGoodGift = GCache.GoodsData.getOneGoodGift(this._data["scene"], this._data["gid"]);
		this._zoneId = Utils.nullToDefault(this._currowGoodGift["zoneId"], 1);
		this.doPay();
	}
 
	/**调用支付 */
	doPay() {
		if (Utils.isNotNull(this._currowGoodGift) == false) {
			//支付失败，商品信息不存在
			this.doEnd(GameTxt.pay_fail_no_goods);
			return;
		}
		switch (this._currowGoodGift["currency"]) {//支付的货币类型
			case GConstants.GoodMoneyType.rmb:
				let price = Utils.nullToDefault(this._currowGoodGift["pamount"], null);
				if (!price) {
					//支付失败，价格配置错误
					this.print("支付失败，价格配置错误");
					this.doEnd();
					return;
				}
				if (this.createOrderParam() == false) {
					this.print("支付失败，订单参数生成有误");
					this.doEnd();
					return;
				};
				this.sendPayMsg({ //支付
					num: price,
					callback: this._doPayCallback,
					code: this._code,
					scene: this._data["scene"],
					gid: this._data["gid"],
					zoneId: this._zoneId,
				});
				break;
			case GConstants.GoodMoneyType.diamond:
				//支付失败，支付代理暂时不支持钻石支付
				this.print("支付失败，支付代理暂时不支持钻石支付");
				this.doEnd();
				return;
			case GConstants.GoodMoneyType.gold:
				//支付失败，支付代理暂时不支持金条支付
				this.print("支付失败，支付代理暂时不支持金条支付");
				this.doEnd();
				break;
			default:
				//支付失败，不支持的支付类型
				this.print("支付失败，不支持的支付类型 type = " + this._currowGoodGift["currency"]);
				this.doEnd(GameTxt.pay_fail_no_goods);
				return;
		}
	}

	//请求平台支付
	sendPayMsg(param){
		OrderRecode.getInstance().setReportData(this._orderReportParam);
		OrderRecode.getInstance().reqSendOrder(this._orderParam, param);
	}

	//判断支付方式是否属于RMB支付
	public isRMB(_type): boolean {
		_type = Utils.number_valueOf(_type);
		if (_type == GConstants.PayType.FREE
			|| _type == GConstants.PayType.SILVER
			|| _type == GConstants.PayType.TICKET
			|| _type == GConstants.PayType.SHARE
			|| _type == GConstants.PayType.VIDEO) {
			//免费、银币，兑换券，分享，看视频不属于RMB支付
			return false;
		}
		return true;
	}

	/** 创建订单参数 */
	createOrderParam() {
		if (!this._currowGoodGift) {
			return false;
		}
		Logger.dump("创建订单参数", this._currowGoodGift);
		let param = {
			item_id: this._currowGoodGift["id"],      //商品Id
			gid: this._currowGoodGift["id"],      //商品Id
			ptype: 937,                               //支付渠道
			sceneId: this._data["scene"],             //支付商品分类
			v: Platform.isAndroid() == true ? 2 : 0,  //支付版本：1为IOS(老版本)、2为安卓、6: IOS(新版) 其他为PC客户端
			operation: ClientInfo.PhoneCardType,
			bundleId: ClientInfo.BundleId,
			mobileid: 0,
			hall_version: ClientInfo.HallVer,
		};
		if (this._currowGoodGift["extra"]) {
			for (let key in this._currowGoodGift["extra"]) {
				if (Object.prototype.hasOwnProperty.call(this._currowGoodGift["extra"], key)) {
					let value = this._currowGoodGift["extra"][key];
					if (typeof (value) == "string" || typeof (value) == "number" || typeof (value) == "boolean") {
						param[key] = value;
					}
				}
			}
		};
		this._orderParam = param;
		//支付方式
		let payType = 0;
		if (this._currowGoodGift["pmodes"] && this._currowGoodGift["pmodes"].length > 0) {
			payType = this._currowGoodGift["pmodes"][0]["id"];
		}
		//订单上报的数据结构
		let reportData = {
			orderID: null,                            //订单ID(创建时补上)
			gameID: Utils.number_valueOf(this._data["otherEx"]["gameID"]),
			levelID: Utils.number_valueOf(this._data["otherEx"]["levelID"]),
			pmode: payType,                                  //下单时的支付方式
			currency: this._currowGoodGift["currency"],//币种类型，比如F币，人民币
			pamount: this._currowGoodGift["pamount"],  //实际支付价格
			scene: this._currowGoodGift["scene"],       //商品类型
			id: this._currowGoodGift["id"],             //商品ID
			pchips: this._currowGoodGift["pchips"],     //商品数量
			sceneType: this._data["sceneType"]          //场景类型
		}
		this._orderReportParam = reportData;
		return true;
	}

	/** 平台支付的回调 */
	doPayCallback(respParam) {
		if (!respParam) {
			return;
		}
		this.print(`MID:${GCache.User.getUserMid()},商品ID:${respParam["req"]["scene"]},GID:${respParam["req"]["gid"]},RMB:${respParam["req"]["num"]}元,code:${this._code},平台支付结果:${respParam["respCode"] == 0 ? "成功" : "失败"}`);
		let txt = null;
		if (respParam["respCode"] == GConstants.AppPayResult.UNINE) {
			txt = GameTxt.pay_fail_platform_not_support;
		};
		if (respParam["respCode"] == GConstants.AppPayResult.SUCCESS) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.pay_success });
		} else {
			this.doEnd(txt);
		}
	};
	
	
	//主动结束
	doEnd(txt: string = null) {
		if (Utils.string_isEmpty(txt) == false) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: txt });
		}
		this.release();
	}

	public release(): void {
		super.clear();
	}

	//当前类日志输出
	protected print = function (...args: any[]) {
		Logger.logPay(5, ...args);
	}
}