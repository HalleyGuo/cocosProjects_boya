/**
 * Name = GoodsData
 * URL = db://assets/cache/GoodsData.ts
 * Time = Tue Jun 28 2022 12:26:28 GMT+0800 (中国标准时间)
 * Author = xueya
 * 商品
 */

import { Utils } from "../../../utils/Utils";
import { GConstants } from "../config/GameConstant";
import { Encrypt } from "../framework/crypto/Encrypto";
import { BaseCache } from "../framework/vc/BaseCache";
import { User } from "./User";

export class GoodsData extends BaseCache {
	/** 用户类 */
	private __User: User = null;
	/** 物品 */
	private _goodsData = {};
	/** 所有分类商品缓存列表 */
	private _GoodsInfoList = {};
	/** 分类商品的支付渠道列表 */
	private _GoodsPayWaysList = {};
	/** 分类商品的商品列表 */
	private _GoodsGiftList = {};

	//实例化
	constructor(superClass) {
		super("GoodsData")
		this.__User = superClass;
	};

	/**
	 * 同步更新数据
	 * @param type 详见GConstant.UserGoodsDataType的定义
	 * @param body 
	 */
	update(type, body) {
		if (!body || !body["content"]) {
			return;
		}
		switch (type) {
			case GConstants.UserGoodsDataType.GOODS_CONFIG:

				break;
		}
	}
	/** 更新礼包数据 */
	updateGoods(body) {
		if (Utils.table_isEmpty(body)) {
			return null;
		}
		let info = {
			"ginfo": {},  //具体商品列表
			"paycfg": {}, //支付配置{ payCnHost: https://paycnapi.boyaa.com/,pcAppid: 7300 }
			"scene": -1,  //GoodsID
			"sceneinfo": {}, //当前scene的描述信息
			"subTab": {},
		}
		let res = this.mergeArrayDefault(info, body);

		res["ginfo"] = this.updateGoodsInfoList(res["scene"], res["ginfo"], res["paycfg"]);

		this._GoodsInfoList[res["scene"]] = res;
		this._GoodsPayWaysList[res["scene"]] = res["paycfg"];
		this._GoodsGiftList[res["scene"]] = res["ginfo"];

		return res["scene"];
	}
	/**
	 * 根据goodsID 获取商品数据
	 * @param goodsID 详见 GoodsListID配置
	 * @returns 
	 */
	getGoodsInfoByGoodsID(goodsID) {
		if (!this._GoodsInfoList[goodsID]) {
			return null;
		}
		return this._GoodsInfoList[goodsID];
	}
	/**
	 * 根据goodsID 获取商品数据中的商品列表
	 * @param goodsID 详见 GoodsListID配置
	 * @returns 
	 */
	getGoodsGiftByGoodsID(goodsID) {
		if (!this._GoodsGiftList[goodsID]) {
			return null;
		}
		return this._GoodsGiftList[goodsID];
	}
	/**
	 * 根据goodsID 和 gid 获取商品列表中的商品具体信息
	 * @param goodsID 详见 GoodsListID配置
	 * @returns 
	 */
	getOneGoodGift(goodsID, gid) {
		if (Utils.isNotNull(goodsID, gid) == false) {
			return null;
		}
		if (!this._GoodsGiftList[goodsID]) {
			return null;
		}
		gid = Utils.number_valueOf(gid, -1);
		let goodsList = this._GoodsGiftList[goodsID];
		for (let i = 0; i < goodsList.length; i++) {
			if (goodsList[i]["id"] == gid) {
				return goodsList[i];
			}
		}
		return null;
	}



	/** 获取礼包 */
	/** 更新商品列表（ginfo） */
	updateGoodsInfoList(scene, goodsList, payConf) {
		if (Utils.isNull(scene) || Utils.table_isEmpty(goodsList)) {
			if (Utils.isNull(scene) == false) {
				return this._GoodsGiftList[scene];
			}
			return null;
		}
		payConf = Utils.table_verify(payConf);
		let map = new Map()
		for (let key in goodsList) {
			if (Object.prototype.hasOwnProperty.call(goodsList, key)) {
				let goodInfo = goodsList[key];
				let info = {};
				info = {
					"scene": scene,
					"id": Utils.number_valueOf(goodInfo["gid"]),           		//商品id
					"ptype": Utils.number_valueOf(goodInfo["ptype"]),  			//商品类型 0：游戏币； 1：博雅币； 2：道具； 3：会员卡； 4：兑换券； 5：活动； 6：礼包； 7：表情包
					"name": Utils.nullToDefault(goodInfo["name"], ""),             //商品名称
					"icon": Utils.nullToDefault(goodInfo["icon"], ""),    			//商品图标
					"desc": Utils.nullToDefault(goodInfo["desc"], ""), 			//商品描述
					"specialDesc": Utils.nullToDefault(goodInfo["specialDesc"], ""), //特殊描述(包含破产提示信息、商城特权描述)
					"crystal": Utils.number_valueOf(goodInfo["crystal"]),           //金条价格，如果>0，则代表支持金条购买，反之则不支持
					"crystalIcon ": Utils.nullToDefault(goodInfo["crystalIcon"], ""), // 金条角标
					"pchips": Utils.number_valueOf(goodInfo["number"]), 			  //商品数量
					"eventIcon": Utils.string_isEmpty(goodInfo["eventIcon"]) == false ? goodInfo["eventIcon"] : "", //特殊事件图标url，如推荐、新品等
					"appstoreid": Utils.nullToDefault(goodInfo["appstoreid"], ""),   // 应用商店id(例：苹果应用商品商品id)
					"privilegeIcon": Utils.nullToDefault(goodInfo["privilegeIcon"], ""), //特权图标
					"privilegeTips": Utils.nullToDefault(goodInfo["privilegeTips"], ""), //特权提示
					"order": Utils.number_valueOf(goodInfo["order"]),                    //顺序：排列从小到大
					"goods_id": Utils.number_valueOf(goodInfo["goods_id"]),
					"switch": true,                                                    //是否开启游客禁止充值：true 打开  false 关闭
					"payCnHost": payConf["payCnHost"],                                 //支付地址
					"pc_appid": payConf["pcAppid"],                                    //支付的应用ID

					"award": this.__analysisGoodAwardInfo(goodInfo["award"]),          //赠送奖励内容,如无则为空数组.{物品ID：物品数量}
					"currency": Utils.number_valueOf(goodInfo["currency"], 1),         //货币类型1RMB2银币3兑换券
					"pamount": Utils.number_valueOf(goodInfo["price"], 0),			   //商品价格
					"pmodes": this.__getGoodsPmodes(goodInfo["pmodes"]),               //支付模式选择
					"currency_desc": "元",
					"priorityDesc": "",
					"isFlash": Utils.number_valueOf(goodInfo["isFlash"], -1),           //是否是表情包  -1不是表情包
					"flash": Utils.number_valueOf(goodInfo["flash"], -1),               // 表情包标识
					"zoneId": Utils.number_valueOf(goodInfo["zoneId"], 1)               //商品分区ID
				}
				info["switch"] = (Utils.number_valueOf(goodInfo["visitSwitch"] == 0));
				info["currency_desc"] = this.__getCurrencyDesc(info["currency"]);
				info["priorityDesc"] = this.__getDescByPriority(info["privilegeTips"], info["specialDesc"]);

				map.set(info["id"], info);

			}
		}
		//排序:排列从小到大
		if (map.size > 0) {
			let resultArray = []
			let arrayLike = Array.from(map)
			//得到的array中索引0为map中的key,索引1为map中的value
			arrayLike.sort(function (a, b) {//从小到大
				return a[1]["order"] - b[1]["order"];
			})
			for (let index = 0; index < arrayLike.length; index++) {
				resultArray.push(arrayLike[index][1])
			}
			this._GoodsGiftList[scene] = resultArray;
		}
		return this._GoodsGiftList[scene];
	}
	/** 序列化赠送奖励内容 */
	private __analysisGoodAwardInfo(award) {
		if (Utils.isNull(award)) {
			return {};
		}
		let _award = {
			id: -1,  //物品id 对应GoodsClassify
			n: 0,    //物品数量
		}
		return this.mergeArrayDefault(_award, award);
	}
	/** 获取pmodes */
	private __getGoodsPmodes(strPmodes) {
		strPmodes = Utils.nullToDefault(strPmodes, "");
		let pmodes = Encrypt.JsonDecode(strPmodes);
		pmodes = Utils.table_verify(pmodes);
		let res = [];
		for (let i = 0; i < pmodes.length; i++) {
			if (Utils.table_isEmpty(pmodes[i]) == false && Utils.isNull(pmodes[i]["id"]) == false) {
				let _item = {
					name: "",
					id: "0",
					icon: null,
					num: 0
				}
				let item = this.mergeArrayDefault(_item, pmodes[i]);
				item["name"] = pmodes[i]["n"];
				res.push(item);
			}
		}
		return res;
	}
	/** 获取货币描述 */
	private __getCurrencyDesc(currencyType) {
		let currency_desc = "元";
		if (currencyType == GConstants.GoodMoneyType.diamond) {
			currency_desc = "兑换券";
		} else if (currencyType == GConstants.GoodMoneyType.gold) {
			currency_desc = "银币";
		}
		return currency_desc;
	}
	/** 描述信息优先级 privilegeTips > specialDesc */
	private __getDescByPriority(privilegeTips, specialDesc) {
		let data = [privilegeTips, specialDesc];
		for (let i = 0; i < data.length; i++) {
			if (Utils.string_isEmpty(data[i]) == false) {
				return data[i];
			}
		}
		return "";
	}
	/**------------------------------------物品相关 Start--------------------------------------- */
	/** GoodsData:获取物品配置 */
	getGoodsData() {
		return Utils.clone(this._goodsData);
	}
	/** GoodsData:通过物品id获取物品详情信息 */
	getGoodsByID(goodID) {
		if (goodID == null) {
			return null;
		}
		goodID = String(goodID);
		if (this._goodsData[goodID] == null) {

			return null;
		}
		return this._goodsData[goodID];
	}
	/** GoodsData:通过物品id获取物品名称 */
	getGoodNameByID(goodID: string): string {
		let data = this.getGoodsByID(goodID);
		return data != null ? data["item_name"] : "";
	}
	/** GoodsData:通过物品id获取物品的图标路径 */
	getGoodIconByID(goodID: string): string {
		let data = this.getGoodsByID(goodID);
		return data != null ? data["item_res_url"] : "";
	}
	/** 通过id获取物品的子类型 */
	getGoodItemKindByID(goodID: string): number {
		let data = this.getGoodsByID(goodID);
		return data != null ? data["item_kind"] : null;
	}

    /**
     * 根据商品id返回商品价格信息
     * @param scene Number 某个场景/类别下的商品
     * @param gid Number
     */
    //返回支付付的人民币的话会不会配置多个支付？
    getPriceByGoodsSceneId(scene, gid) {
        scene = Number(scene)
        gid = Number(gid);
        //考虑配置多个商品
        let temp = null;
        Object.keys(this._GoodsInfoList).forEach(_scene => {
            if (scene == Number(_scene)) {
                let _goodsList = this._GoodsInfoList[scene]['ginfo']
                _goodsList.forEach((goodInfo) => {
                    if (gid == goodInfo.id) {
                        temp = {
                            payID: Number(goodInfo['currency']),
                            price: Utils.number_valueOf(goodInfo['price']), // 当前价格
                            original_price: Utils.number_valueOf(goodInfo['original_price']), // 原价
                            isEmpty: false,
                            name: goodInfo['name'],
                            icon: goodInfo['icon'],
                            desc: goodInfo['desc'],
                            limit_buy_way: goodInfo['limit_buy_way'],//限购类型
                            limitNum: Number(goodInfo['limit_buy_num']),//限购数量
                            boughtNum: Number(goodInfo['bought_num']),//已购数量
                            share_id: goodInfo['share_id'],
                            reward: goodInfo['award'] || [], // 加赠信息
                            specialDesc: goodInfo['specialDesc'] || "", // 加赠描述
                            number: goodInfo['number'] || "", // 获得数量
                        }
                        if(temp["limitNum"] > 0){
                            temp["boughtNum"] = temp["boughtNum"] > temp["limitNum"] ? temp["limitNum"] : temp["boughtNum"];
                        }
                    }
                })
            }
        })

        return temp || { payID: 0, price: 0, isEmpty: true };
    }

	/**------------------------------------角色相关 End--------------------------------------- */

}

