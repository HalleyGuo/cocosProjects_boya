import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { GConstants, StoreKey } from "../config/GameConstant";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { GCache } from "./GCache";
import { User } from "./User";
/**
 * Name = BackPack
 * URL = db://assets/cache/BackPack.ts
 * Time = 
 * Author = xueya
 * 背包缓存
 */
export class BackPack extends BaseCache {

	BagTypeAdapter = {
		s_shard          : 1,  //碎片
		s_gitBag         : 2,  //礼包
		s_general        : 3,  //普通道具
		s_offline        : 4,  //线下实物劵
		s_onlineEntity   : 5,  //线上实物券
		s_onlineVirtual  : 6,  //线上虚拟物品（话费充值）
		s_generalNoNum   : 7,  //线上虚拟物品（话费充值）
	}

	/** 用户类 */
	private __User: User = null;
	/** 背包数据 */
	private bagData = {commonProp:[], entity:[]};
	/**背包兑换记录 */
	exchangeHistory = [];
	needFillUnionPropsParams: boolean;
	needFillBasePropsParams: boolean;

	constructor(superClass) {
		super("BackPack")
		this.__User = superClass;
		this.bagData = {commonProp:[], entity:[]}

		EventManager.addListener(AppEvent.NET_GET_PROPS_CONF, this.onGetPropsConf, this);
	};

	getClientType(serverPrimaryType, serverSecondaryType){
		let tmpClientType = null;
		if (serverPrimaryType == 0){
			tmpClientType = this.BagTypeAdapter.s_general
		}else if (serverPrimaryType == 1){
			if (serverSecondaryType == 1){
				tmpClientType = this.BagTypeAdapter.s_onlineVirtual    //@@@@@@@@@@@@具体类型根据服务器更改
			}else if (serverSecondaryType == 2){
				tmpClientType = this.BagTypeAdapter.s_onlineEntity
			}else{
				console.log("BagTypeAdapter.getClientType没有匹配的类型", serverSecondaryType);
			}
		}else if (serverPrimaryType == 2){
			tmpClientType = this.BagTypeAdapter.s_gitBag
		}else if (serverPrimaryType == 3){
			tmpClientType = this.BagTypeAdapter.s_shard
		}else if (serverPrimaryType == 4){
			tmpClientType = this.BagTypeAdapter.s_offline
		}else{
			console.log("BagTypeAdapter.getClientType没有匹配的类型", serverSecondaryType);
		}
		return tmpClientType ;
	}


	/** 获取背包数据 */
	get BagData() {
		// this.filterExpireProp()
		return this.bagData;
	}

	filterExpireProp(){
		for (const key in this.bagData) {
			if (Object.prototype.hasOwnProperty.call(this.bagData, key)) {
				const element = this.bagData[key];
				for (let i = element.length - 1; i >= 0; i--) {
					if (element[i].day >= 0 && element[i].expiresTime && element[i].expiresTime <= new Date().getTime()/1000){
						element.splice(i, 1)
					}
				}
			}
		}
	}

	getDataByBoxItemID(boxItemID){
		let keys = Object.keys(this.bagData);
		for (let i = 0; i < keys.length; i++) {
			let tempData = this.bagData[keys[i]]
			for (let j = 0; j < tempData.length; j++) {
				if (boxItemID === tempData[j].boxItemID){
					return tempData[j]
				}
			}
		}
	}

	/**
	 * 更新背包道具数量
	 * @param param 
	 * @returns 
	 */
	updatePropNum(param){
		if(param["propsNum"] != null){
			let keys = Object.keys(this.bagData);
			for (let i = 0; i < keys.length; i++) {
				let tempData = this.bagData[keys[i]]
				for (let j = 0; j < tempData?.length; j++) {
					if (param["propId"] === tempData[j].boxItemID){
						this.bagData[keys[i]][j].number = param["propsNum"]
						return;
					}
				}
			}
		}
	}


	onGetBagListAllData(data:any[]){
		this.bagData = {commonProp:[], entity:[]}
		if (Utils.table_isEmpty(GCache.PropsConf.getBaseProps()) ){
			this.needFillBasePropsParams = true
		}else if (Utils.table_isEmpty(GCache.PropsConf.getUnionProps())){
			this.needFillUnionPropsParams = true
		}
		this._analysisData(data)
		data.sort((a, b) => {
			return Utils.number_valueOf(a.sort) - Utils.number_valueOf(b.sort);
		});
		console.log('获得最新的背包数据', this.bagData)
		EventManager.dispatch(AppEvent.NET_CMD_RESP_USER_BACKPACK_END, this.bagData);
	}

	_analysisData(bagData:any[]){
		for (let i = 0; i < bagData.length; i++) {
			let v = bagData[i];
			let canExchange = !Utils.table_isEmpty(v.reverse)
			let clientType = this.getClientType(Utils.number_valueOf(v.boxType), Utils.number_valueOf(v.smallType, -1))
			let boxItemID = Utils.number_valueOf(v.boxItemID)
			let propInfo = GCache.PropsConf.getPropsInfoById(boxItemID)
			let temp = {
				boxItemID : boxItemID,   //道具id 对应的props.propsCfg
				sort : Utils.number_valueOf(v.sort),  //如果没有顺序的放到最后去。
				serverType1 : Utils.number_valueOf(v.boxType),
				serverType2 : Utils.number_valueOf(v.smallType, -1),
				isCanUse : Utils.number_valueOf(v.isBoxUse),
				number : Utils.number_valueOf(v.itemNum), // 道具数量
				gatherId : Utils.number_valueOf(v.gatherId), //用于映射非普通道具的id
				//////////////////专有属性//////////////////
				day : Utils.number_valueOf(v.expires, -1),
				compoundNum : Utils.number_valueOf(v.compoundNum),   //compoundNum个物品“A”可合成1个"B"
				twoDimensionCodePath : v.qrcode,
				address : v.address || [],
				phone : v.phone || [],
				isGeted : Utils.number_valueOf(v.status, 1),
				twoDimensionCodeText : v.conditionCode || "",
				matchName : v.matchName || "",
				starttime : Utils.number_valueOf(v.starttime),
				expiresSec : Utils.number_valueOf(v.expiresSec),
				expiresTime : Utils.number_valueOf(v.expiresTime), //到期时间戳
				prizeDesc : v.prizeDesc || "",
				goodsID : Utils.number_valueOf(v.goods_id),
				// --900 版本新合成
				compoundTable : v.compound || [],
	
				reverse : v.reverse || [],
				canExchange : canExchange,
				//补充客户类型
				clientType : clientType,

				//描述补全
				desc :  propInfo.item_desc || "",
				typeDes :  propInfo.type_desc || "",
				name : propInfo.item_name || "",
				primpType : propInfo.primp_type || 0,
				clientPhoneNunber : "" 
			}
			if(v.jd_new_ver){
				// 京东卡直充字段
				temp['jd_new_ver'] = v.jd_new_ver;
			}
			if (clientType == this.BagTypeAdapter.s_onlineVirtual || clientType == this.BagTypeAdapter.s_offline || clientType == this.BagTypeAdapter.s_onlineEntity){
				this.bagData.entity.push(temp)
			}else{
				this.bagData.commonProp.push(temp)
			}
		}
	}

	onGetPropsConf(event = null, type){
		if ((type == StoreKey.PROPS_BASE_CONF && this.needFillBasePropsParams) || (type == StoreKey.PROPS_UNION_CONF && this.needFillUnionPropsParams)){
			this.fillPropsParams()
		}
	}

	fillPropsParams(){
		let keys = Object.keys(this.bagData);
		for (let i = 0; i < keys.length; i++) {
			let tempData = this.bagData[keys[i]]
			for (let j = 0; j < tempData.length; j++) {
				const item = tempData[j];
				let propInfo = GCache.PropsConf.getPropsInfoById(item.boxItemID)
				//描述补全
				item.desc =  propInfo.item_desc || ""
				item.typeDes =  propInfo.type_desc || ""
				item.name = propInfo.item_name || ""
				item.primpType = propInfo.primp_type || 0
			}
		}
	}

	updateBagDataByChangeData(data: any[]) {
        if (data.length === 0) {
            return;
        }
        if (data[0].boxItemID === 98) {
            return;
        }
        let isHaveAdd = false;

		let addData = []
		data.forEach(v => {
			let itemId = Utils.number_valueOf(v.boxItemID, -1)
			if (v.boxItemID != null && itemId >= 0){
				if (GConstants.PropertyType.SILVER_COIN <= itemId && itemId <= GConstants.PropertyType.DIAMOND) {
					// 银币、钻石
					let lastNum = GCache.User.getUserMoneyByID(itemId);
					GCache.User.updateUserMoneyByID(itemId, lastNum + Utils.number_valueOf(v.changeNum));
				} else {
					// 判断是否有增加东西
					const _tmpNum = parseInt(v.changeNum, 10) || 0;
					if (_tmpNum > 0) {
						isHaveAdd = true;
					}
	
					// 防止服务传一个空表过来
					let isFinded = false;
					let keys = Object.keys(this.bagData);
					for (let i = 0; i < keys.length; i++) {
						let tempData = this.bagData[keys[i]]
						for (let j = 0; j < tempData.length; j++) {
							const v2 = tempData[j];							
							// 之前的物品列表有改物品
							if (Utils.number_valueOf(v.boxItemID) === v2.boxItemID) {
								if(v.ignore_gatherId == true || Utils.number_valueOf(v.gatherId) === v2.gatherId){
									isFinded = true;
									v2.number = Utils.number_valueOf(v.changeNum) + Utils.number_valueOf(v2.number);
									// 物品增加顺序改变
									// if (parseInt(v.changeNum, 10) > 0) {
									// 	v2.sort = getOrder();
									// }
									// 没有了,移掉该物品
									if (v2.number <= 0) {
										tempData.splice(j, 1);
									}
									break;
								}
							}
						}
					}
	
					// 之前没有的物品集中放在一个表里
					if (!isFinded && Utils.number_valueOf(v.changeNum) > 0) {  // 容错处理
						v.itemNum = v.changeNum;
						// v.sort = getOrder();
						addData.push(v);
					}

					// 通知兑换券数量更新
					if(itemId == 58){
						GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND, v.itemNum || 0);
						EventManager.dispatch(AppEvent.UPDATE_USER_EXCHANGE_TICKET_CHANGE)
					}
				}
			}
		});

		this._analysisData(addData)

        if (isHaveAdd) {
            // 显示红点
            // this.execDelegate(BackpackData.Delegate.setIconRed, true);
        }
		if(addData?.length > 0){
			// 有新增的背包物品，刷新列表数据
			EventManager.dispatch(AppEvent.NET_CMD_REQ_USER_BACKPACK)
		}
        EventManager.dispatch(AppEvent.NET_CMD_RESP_USER_BACKPACK_CHANGE)
	}

	getCountByPropType(propType) {
		for(let index = 0; index < this.bagData.commonProp.length; ++index) {
			let prop = this.bagData.commonProp[index];
			if(prop.boxItemID == propType) {
				return prop.number;
			}
		}
		
		for(let index = 0; index < this.bagData.entity.length; ++index) {
			let prop = this.bagData.entity[index];
			if(prop.boxItemID == propType) {
				return prop.number;
			}
		}

		return 0;
	}
}