import { ClientInfo } from "../../../config/ClientInfo";
import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { inf_DiamondRecord, inf_DiamondShopConfig, inf_DiamondTabConfig } from "../framework/InterfaceDefines";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { GCache } from "./GCache";
/**
 * Name = ExchangeShop
 * URL = db://assets/cache/ExchangeShop.ts
 * Time = 
 * Author = xueya
 * 兑换商城
 */
export class ExchangeShop extends BaseCache {

	//商品类型
	eGoodsType = {
		/**银币 */
		Gold: 1,
		/**话费 */
		TelCharge: 2,
		/**实物 */
		RealGoods: 3,
		/**流量包 */
		FlowPack: 4,
		/**金条 */
		GoldBar: 5,
		/**京东卡 */
		JDCare: 6,
	};

	//商品展示类型
	eGoodsShowType = {
		Normal:1, //普通
		Sales:2, //显示促销
	};

	// /**订单状态 */
	// ORDER_STATUS = {
	// 	/**已发货 */
	// 	DONE: 1,
	// 	/**已充值 */
	// 	TOPUPED: 2,
	// 	/**充值中 */
	// 	TOPUPING: 3,
	// 	/**充值失败 */
	// 	TOPUPFAIL: 4,
	// 	/**审核中 */
	// 	REVIEW: 5,
	// }

	/**可兑换的状态 */
	ALLOW_STATUS = {
		/**无限制， 可无限兑换 */
		NONE: 1,
		/**达到今日兑换上限，今日兑换不能超过limit_per_user，总数不超过gnum */
	    LIMIT:-1, 
		/**已告罄 */
	    OVER:-2, 
	}
 
	/** 兑换商城数据 */ 
	private exchangeData:inf_DiamondTabConfig[] = [];
	/**兑换记录 */
	private exchangeHistory = []; 
	/**商品列表 */
	private shopList:{[key:string]: inf_DiamondShopConfig} = {}; 
	/**帮助说明 */
	private helpList = {};
	/**兑换记录 */
	private recordList:inf_DiamondRecord[] = [];
	/**兑换记录总页数 */
	private _totalPage: number = 0;
	/**兑换记录当前页数 */
	private _curPage: number = 0;
	/**请求兑换记录的间隔时间 */
	private _redrod_time = 0;
	/**请求兑换商城列表的间隔时间 */
	private _good_time = 0;


	constructor(superClass) {
		super("ExchangeShop")
	};


	/** 获取兑换商城数据 */
	getExchangeData() {
		return this.exchangeData;
	}
	
	setExchangeData(data){
		this.exchangeData = data || [];
		if(Array.isArray(this.exchangeData)){
			this.exchangeData?.sort((a, b) => {
				return a.sort - b.sort;
			})
		}
		this._checkHelpInfo();
	}
	
	setHelpInfo(info){
		this.helpList = info || {};
	}
	getHelpInfo(){
		return this.helpList || {};
	}

	// 检查帮助说明
	_checkHelpInfo(){
		if(Utils.table_isEmpty(this.helpList)){
			EventManager.dispatch(AppEvent.REQ_DIAMOND_SHOP_CONFIG, { tag: "help", param: {
				mid: GCache.User.getUserMid(),
				appid: ClientInfo.deviceInfo.AppId
			}}); 
		}
	}

	/**获取对应tab下的商品列表 */
	getShopListByType(tabId, showtype){
		let data = this.shopList[tabId.toString()] || [];
		if(Utils.table_isEmpty(data)){
			if(this._good_time == 0 || Utils.time() - this._good_time >= 1){
				this._good_time = Utils.time();
				EventManager.dispatch(AppEvent.REQ_DIAMOND_SHOP_CONFIG, { tag: "list", param: {
					dmdtabid: Number(tabId),
					showtype: Number(showtype)
				}}); 
			}
		}
		return data;
	}

	/**更新对应tab下的商品列表 */
	updateShopList(data,req){
		this._good_time = 0;
		if(req?.dmdtabid){
			if(data && data.length > 0){
				data.forEach((item)=>{ 
					item.gid = Utils.number_valueOf(item.gid);
					item.limit_per_user = Utils.number_valueOf(item.limit_per_user);
					item.exchange = Utils.number_valueOf(item.exchange);
					item.is_limit_time = Utils.number_valueOf(item.is_limit_time);
					item.limit_time_diamond = Utils.number_valueOf(item.limit_time_diamond);
					item.diamond = Utils.number_valueOf(item.diamond);
					item.gnum = Utils.number_valueOf(item.gnum);
					item.type = Utils.number_valueOf(item.type);
					item.showtype = Utils.number_valueOf(item.showtype);
					item.count_goods = Utils.number_valueOf(item.count_goods);
					item.allow_status = Utils.number_valueOf(item.allow_status);
					item.is_limit_num = Utils.number_valueOf(item.is_limit_num);
				})
				this.shopList[req?.dmdtabid] = data || [];
			}else{
				this.shopList[req?.dmdtabid] = null;
			}
		}
	}

	/**根据gid获取商品信息 */
	getGoodByGid(gid:number){
		let item = {}
		let result = {}
		if(gid != null){
			gid = Utils.number_valueOf(gid);
			Object.keys(this.shopList).forEach(key => {
				item = this.shopList[key];
				if(item){
					Object.keys(item).forEach(k => {
						if(item[k].gid == gid){
							result = item[k];
						}
					})
				}
			})
		}
		return result;
	}

	/**更新本地商品信息 */
	updateGoodNums(gid:number,num:number){
		let item = {}
		let result = {}
		if(gid != null){
			Object.keys(this.shopList).forEach(key => {
				item = this.shopList[key];
				if(item){
					Object.keys(item).forEach(k => {
						if(item[k].gid == gid){
							item[k].exchange = item[k].exchange + num;
							item[k].gnum = item[k].gnum - num;
							if(item[k].limit_per_user > 0 && item[k].exchange >= item[k].limit_per_user){
								item[k].allow_status = -1; // 达到今日兑换上限
							}
							result = item[k];
						}
					})
				}
			})
			// 重新获取兑换记录
			this._refreshRecordList();
		}
		console.log("更新商品数量",result)
		return result;
	}

	/**重置兑换数据 */
	reset(){
		this._good_time = 0;
		this._redrod_time = 0;
		this.recordList = [];
		this.shopList = {};
	}

	/**刷新兑换记录 */
	_refreshRecordList(){
		this._curPage = 0;
		this.recordList = [];
		this._reqRecordList();
	}

	/**兑换记录列表更新 */
	setRecordList(list){
		if(Utils.table_isEmpty(list)){
			return;
		}
		this._totalPage = Utils.number_valueOf(list.tp)
		if(!Utils.table_isEmpty(list["info"])){
			this._curPage = this._curPage + 1;
			list["info"].forEach((item)=>{ 
				this.parseRecordList(item);
			})
			this._redrod_time = 0;
			EventManager.dispatch(AppEvent.VIEW_DIAMOND_REFRESH, {tag: "refreshRecord", list: this.recordList});
		}
	}
	/**解析兑换记录 */
	parseRecordList(item){
		/**消耗的兑换券数量 */
		item.diamond = Utils.number_valueOf(item.diamond);
		/**物品名称 */
		item.gname = item.gname || "";
		/**获得的数量 */
		item.num = Utils.number_valueOf(item.num);
		/**订单号 */
		item.orderid = item.orderid || "";
		/**电话号码 */
		item.phone = item.phone || "";
		/**姓名 */
		item.name = item.name || "";
		/**地址 */
		item.addr = item.addr || "";
		/**订单状态：0为失败，1为完成，2为未填写发货信息 */
		item.status = Utils.number_valueOf(item.status);
		/**发货状态名称 */
		item.status_name = item.status_name || "";
		/**时间 */
		item.time = item.time || "";
		/**类型 */
		item.type = Utils.number_valueOf(item.type);
		/**快递名称 */
		item.express_name = item.express_name || "";
		/**快递单号 */
		item.express_no = item.express_no || "";
		if(item.type == this.eGoodsType.Gold || item.type == this.eGoodsType.GoldBar){
			// 银币、金条，
			item.status_name = (item.status == 0) ? "兑换失败" : "兑换成功"
		}else if(item.type == this.eGoodsType.TelCharge 
			|| item.type == this.eGoodsType.FlowPack
			|| item.type == this.eGoodsType.JDCare ){
				// 话费、流量、京东卡等
		}else{
			// 待发货、已发货
			item.status_name = "待发货"
			if(!Utils.string_isEmpty(item.express_name)){
				item.status_name = "已发货"
			}
		}
		this.recordList.push(item);
	}

	/**请求兑换记录 */
	_reqRecordList(){
		if(this._redrod_time == 0 || Utils.time() - this._redrod_time > 3){
			this._redrod_time = Utils.time();
			let page = Utils.table_isEmpty(this.recordList) ? 1 : this._curPage + 1;
			EventManager.dispatch(AppEvent.REQ_DIAMOND_SHOP_CONFIG, { tag: "record", param: {
				page: page,
			}});
		} 
	}

	/**获取下一页的记录 */
	getNextPageRecord(){
		if(Utils.table_isEmpty(this.recordList) || this._curPage < this._totalPage){
			this._redrod_time = 0;
			this._reqRecordList();
		}
	}

	/**获取兑换记录 */
	getRecordList(){
		if(Utils.table_isEmpty(this.recordList)){
			this._reqRecordList();
		}
		return this.recordList;
	}
}