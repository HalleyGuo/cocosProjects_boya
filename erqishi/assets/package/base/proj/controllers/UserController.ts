/**
 * Name = UserController
 * URL = db://assets/proj/controllers/UserController.ts
 * Time = Wed 2023 07.19 19:31:18 GMT+0800 (中国标准时间)
 * Author = xueya
 * 用户背包相关服务
 */
import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { inf_GetPropItem } from "../../framework/InterfaceDefines";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { AppControler } from "./AppControler";
import { PopupController } from "./PopupController";

export class UserController extends BaseController {
	private static _instance = null;
	private _tmpDataFromServer: any[];

	private _exchangeNum: number = 1;

	/** 延迟发送文字互动道具的句柄 */
   private _handlerCanSendInterProp = null;

	public static getInstance(): UserController {
		if (!this._instance || this._instance == null) {
			this._instance = new UserController("UserController");
		}
		return this._instance;
	}

	protected onInitModuleEvent(): void {
		//请求拉取用户背包数据
		this.addModelListener(AppEvent.NET_CMD_REQ_USER_BACKPACK, this.reqUserBagPack)
		//请求拉取用户背包数据返回
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK, this.respUserBagPack)
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK_USE, this.respBagPackPropUse)
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK_SELL, this.respBagPackPropExchange)
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK_RECORD, this.respExchangeHistory)
		this.addModelListener(AppEvent.NET_CMD_REQ_USER_BACKPACK_CODE, this.reqBagCode)
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK_CODE, this.respBagCode)
		//推送消息
		this.addModelListener(AppEvent.NET_RECEIVE_PHP_SERVER_USER_VIP_INFO, this.receiveGetUserVipInfo)

		/**请求使用互动道具 */
        this.addModelListener(AppEvent.REQ_USE_CONSUME_PROPS, this.reqUseConsumeProps);
		// php使用道具结果
        this.addModelListener(AppEvent.NET_INTERACTIVE_PROP_USE, this.repUseConsumeProps);
		// 广播道具使用结果
		this.addModelListener(AppEvent.NET_BROAD_USE_PROPS, this.onBroadUseProps);

		// 兑换商城
		this.addModelListener(AppEvent.REQ_DIAMOND_SHOP_CONFIG, this.reqDiamondConfig);
		this.addModelListener(AppEvent.NET_DIAMOND_SHOP_EVENT_TAB, this.onDiamondShopEventTab);
		this.addModelListener(AppEvent.NET_DIAMOND_SHOP_EVENT_LIST, this.onDiamondShopList);
		this.addModelListener(AppEvent.NET_DIAMOND_SHOP_EVENT_BUY, this.onDiamondBuy);
		this.addModelListener(AppEvent.NET_DIAMOND_BUY, this.reqDiamondBuy);
		this.addModelListener(AppEvent.NET_DIAMOND_SHOP_EVENT_HELP, this.onDiamondHelp);
		this.addModelListener(AppEvent.NET_DIAMOND_SHOP_EVENT_RECORD, this.onDiamondRecord);

		// VIP配置
		this.addModelListener(AppEvent.NET_REQ_VIP_CONFIG, this.reqVipConfig);
		this.addModelListener(AppEvent.NET_RESP_VIP_CONFIG, this.respVipConfig);
		this.addModelListener(AppEvent.NET_REQ_VIP_GIFT_REWARD, this.reqVipReward);
		this.addModelListener(AppEvent.NET_RESP_VIP_GIFT_REWARD, this.respVipReward);

	}

	public static init(): UserController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		UserController.getInstance()
		return
	}

	/** 请求拉取用户背包数据 */
	reqUserBagPack(event = null) {
		console.log('背包数据请求')
		this._tmpDataFromServer = [];
		this.getBagListByPage(1)
	}

	getBagListByPage(page:number){
		if (!page){
			return
		}

		let param = {
			action: "bag.boxlist",
			page: page,
			pagenum: 200,// 无实际背包页面只拉取一页查询页设置条数为1000
			hall_version: ClientInfo.HallVer,
			timestamp: Utils.time(),
			appid: ClientInfo.PlatFormAppID,
			mid: GCache.User.getUserMid(),
			ssid: GCache.User.getDataUser("ssid", ""),
		}
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_PACKAGE_BAGLIST,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
	}

	/** 请求拉取用户背包数据返回 */
	respUserBagPack(event, isSuccess, data, reqData) {
		console.log('背包道具数据的返回', isSuccess, data)
		if (isSuccess){
			data?.box?.forEach(item => {
			    if(item.boxItemID == 58){
					GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND, item.itemNum || 0);
				}
			})
			let totalPage = Number(data.tpage);
			let page = Number(data.page);
			if (this._tmpDataFromServer.length >= page){
				return
			}
			
			this._tmpDataFromServer[page - 1] = data.box;
			if (page >= totalPage){
				let bagData:any[] = this._tmpDataFromServer[0] || []
				for (let i = 1; i < this._tmpDataFromServer.length; i++) {
					let keys = Object.keys(this._tmpDataFromServer[i]);
					keys.forEach(key => {
					    bagData.push(this._tmpDataFromServer[i][key]);
					})
				}
				this._tmpDataFromServer = [];
				GCache.BackPack.onGetBagListAllData(bagData)
			}else{
				this.getBagListByPage(page + 1);
			}
		}
	}


	reqBagPackPropUse(param:{} = null){
		if (!param) return;
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_PACKAGE_USE,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
	}

	respBagPackPropUse(event, isSuccess, data, reqData){
		console.log('背包道具使用数据返回', isSuccess, data)
		if (isSuccess){
			if (reqData.clientType === GCache.BackPack.BagTypeAdapter.s_general){
				//普通道具
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "丢弃成功" })
			}else if (reqData.clientType === GCache.BackPack.BagTypeAdapter.s_shard){
				//碎片
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "恭喜获得" + data.desc })
			}else if (reqData.clientType === GCache.BackPack.BagTypeAdapter.s_onlineVirtual){
				//线上虚拟
				let popCfg = {
					txt_desc: "兑换成功！\n请您耐心等待，奖励将于7个工作日内发放", //正文内容
					buttonsMap: [{
						label: GConstants.BtnConf.Label_Confirm,
						click: () => {
							PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
						}
					}],
				}
				PopupController.getInstance().onOpenView("", UIID.NoticeDialog, popCfg)
			}else if (reqData.clientType === GCache.BackPack.BagTypeAdapter.s_offline || reqData.clientType === GCache.BackPack.BagTypeAdapter.s_onlineEntity){
				let popCfg = {
					txt_desc: "兑换成功！\n请您耐心等待，奖励将于30个工作日内发放", //正文内容
					buttonsMap: [{
						label: GConstants.BtnConf.Label_Confirm,
						click: () => {
							PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
						}
					}],
				}
				PopupController.getInstance().onOpenView("", UIID.NoticeDialog, popCfg)
			}
			GCache.BackPack.updateBagDataByChangeData(data.info)
		}else{
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: data.errorTips })
		}
	}

	reqBagPackPropExchange(param:{} = null){
		if (!param) return;
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_PACKAGE_SELL,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
	}

	respBagPackPropExchange(event, isSuccess, data, reqData){
		console.log('背包道具兑换数据返回', isSuccess, data)
		if (isSuccess){
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "兑换成功！"})
			GCache.BackPack.updateBagDataByChangeData(data)
		}else{
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: data.errorTips })
		}
	}
	

	//广播:server返回用户VIP详细信息
	receiveGetUserVipInfo(event: string, info){
        console.log('广播:server返回用户VIP详细信息的返回', info)
        // if (info.propDetail instanceof Array) {
		// 	let temp = []
        //     for (let i = info.propDetail.length - 1; i >= 0; i--) {
        //         const v = info.propDetail[i];
        //         v.expires = parseInt(v.expires) || 0;
        //         if (v.propsType == GConstants.UserPropsType.TYPE_VIP) {  // VIP
        //             info.propDetail.splice(i, 1)
        //             // 处理vip逻辑
        //         } else {
        //             let propInfo = GCache.PropsConf.getPropsInfoById(v.propsType);
        //             console.log("GlobalSocketMessageHandler.onGetUserVipInfo", propInfo);
        //             if (propInfo) {
        //                 if (parseInt(propInfo.prop_attr) == 10) {
        //                     return;
        //                 // } else if (DecorationData.getInstance().onBuySuccess(propInfo)) {
        //                 //     return;
        //                 }
        //             }
		// 			let data = GCache.BackPack.getDataByBoxItemID(v.propsType)
		// 			if(data){
		// 				temp.push({boxItemID:v.propsType, changeNum: v.allowTimes - data.number});
		// 			}else{
		// 				temp.push({boxItemID:v.propsType, changeNum: v.allowTimes});
		// 			}
        //         }
        //     }
        //     GCache.BackPack.updateBagDataByChangeData(temp);
        // }
    }


	reqExchangeHistory(){
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_PACKAGE_RECORD,
			body: {
				page : 1,
        		pagenum : 50,
			}
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
	}

	respExchangeHistory(event, isSuccess, data, reqData){
		console.log('背包道具兑换历史记录返回', isSuccess, data)
		if (isSuccess){
			GCache.BackPack.exchangeHistory = data.record || [];
		}else{
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: data.errorTips })
		}
	}

	// 请求使用房间互动道具
	reqUseConsumeProps(event, param){
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_USE,
			body: param,
		}
		//请求命令
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	// 互动道具使用结果
	repUseConsumeProps(event, isSuccess, info){

        if (this._handlerCanSendInterProp != null) { 
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "发送太频繁" });
            return;
        }

		console.log("互动道具使用结果：", isSuccess, info)
		if(isSuccess){
		}else{
			// 使用失败，刷新配置
			EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG, param: {}}); 
		}

        this.stopScheduler(this._handlerCanSendInterProp);
        let self = this;
        this._handlerCanSendInterProp = this.addScheduler(GConstants.QuickChatDelay, () => { 
            self.stopScheduler(self._handlerCanSendInterProp);
            self._handlerCanSendInterProp = null;
        })
	}

	/**
	 * 广播互动道具使用
	 * @param event 
	 * @param data 
	 */
	onBroadUseProps(event: string, data){
		if(data && data.propType != null && data.propUseNum != null){
            if(data.mid == GCache.User.getUserMid()){
				// 通知背包更新物品数量，需要减去当前使用的数量
				let temp = []
				temp.push({boxItemID: data.propType, changeNum: -data.propUseNum});
				GCache.BackPack.updateBagDataByChangeData(temp);
            }
        }
	}

	/**请求兑换商城的配置数据 */
	reqDiamondConfig(event, param){
        if(param){
			if(param.tag){
				if(param.tag === "help"){
				    param.cmd = GlobalCmdHeadPHP.PHP_DIAMOND_DMDCAPTION
				}else if(param.tag === "tab"){
				    param.cmd = GlobalCmdHeadPHP.PHP_DIAMOND_DMDINIT
				}else if(param.tag === "list"){
				    param.cmd = GlobalCmdHeadPHP.PHP_DIAMOND_DMDTABGOODS
				}else if(param.tag === "record"){
				    param.cmd = GlobalCmdHeadPHP.PHP_SHOP_DIAMOND_RECORD
				}
			}
			if(param.cmd){
				let sendMsg = {
					cmd: param.cmd,
					body: param.param,
				}
				EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
			}
        }
    }

	/**兑换券兑换商品 */
	reqDiamondBuy(event, param){
	    let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_SHOP_DIAMOND_BUY,
			body: param,
		}
		this._exchangeNum = param.num || 1;
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/**返回兑换商城tab配置 */
	onDiamondShopEventTab(event, isSuccess, info){
		console.log("返回兑换商城tab配置", isSuccess, info)
		if(!isSuccess){
			info = [];
		}
		GCache.ExchangeShop.setExchangeData(info);
	}
	
	/**获取兑换商城列表 */
	onDiamondShopList(event, isSuccess, info, req){
		console.log("返回兑换商城列表", isSuccess, info)
		GCache.ExchangeShop.updateShopList(info, req);
		EventManager.dispatch(AppEvent.VIEW_DIAMOND_REFRESH, {tag: "shopList", info: info});
	}
	/**兑换商城帮助说明 */
	onDiamondHelp(event, isSuccess, result, sendParam){
		console.log("返回兑换商城帮助说明", isSuccess, result)
		GCache.ExchangeShop.setHelpInfo(result)
	}

	/**兑换商城，兑换结果 */
	onDiamondBuy(event, isSuccess, result, sendParam){
		let info = {};
		console.log("兑换商城，兑换结果", isSuccess, result, sendParam)
		if (!isSuccess) {
			info = result;
			AppControler.getInstance().showToast(result["errorTips"])
		}else{ 
			if(!Utils.table_isEmpty(result)){ 
				isSuccess = true;
				result.flag = Utils.number_valueOf(result.flag);
				let needAnim = false;
				if (result.flag == GCache.ExchangeShop.eGoodsType.Gold){ //兑换银币
					needAnim = true;
					// 更新银币
					if(result.totalMoney != null){
						GCache.User.updateUserMoneyByID(0,result.totalMoney)
					}else if(result.addMoney != null) {
						GCache.User.updateUserMoneyByID(0,result.addMoney + GCache.User.getUserMoneyByID(0))
					}
					// else if(result.totalNum != null){
					// 	GCache.User.updateUserMoneyByID(0,Number(result.totalNum) + GCache.User.getUserMoneyByID(0))
					// }
				}else if (result.flag == GCache.ExchangeShop.eGoodsType.GoldBar){ //兑换金条
					needAnim = true;
					let property = GConstants.PropertyType.GOLD_BAR
					if(result.totalGoldBar != null){
						GCache.User.updateUserMoneyByID(property,result.totalGoldBar)
					}else if(result.addGoldBar != null) {
						GCache.User.updateUserMoneyByID(property,result.addGoldBar + GCache.User.getUserMoneyByID(property))
					}
					// else if(result.totalNum != null){
					// 	GCache.User.updateUserMoneyByID(property,Number(result.totalNum) + GCache.User.getUserMoneyByID(property))
					// }
				}else if (result.flag == GCache.ExchangeShop.eGoodsType.RealGoods){ //兑换实物
					 
				}else{ //兑换话费
					 
				} 
				if(result.totalJyb != null){
					// 更新兑换券数量
					GCache.User.updateUserMoneyByID(GConstants.PropertyType.DIAMOND,result.totalJyb)
				}
				let goods = GCache.ExchangeShop.updateGoodNums(sendParam?.gid, this._exchangeNum); // 将商品数量-1				 
				if(needAnim){
					let _info = GCache.ExchangeShop.getGoodByGid(sendParam?.gid);
					if(_info){
						let awardData = [
							{
								name: _info["gname"],
								icon: _info["url"],
								num: this._exchangeNum
							}
						]
						EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
					}
				}else{
					AppControler.getInstance().showToast("恭喜您兑换成功，请耐心等待发货！")
				}
				EventManager.dispatch(AppEvent.VIEW_DIAMOND_REFRESH, {tag: "buy", gid: sendParam?.gid, goods: goods});
				//刷新背包数据
				if(result["prop_type"] != null){
					let temp = [
						{boxItemID: Utils.number_valueOf(result["prop_type"]), changeNum: Utils.number_valueOf(result.totalNum), ignore_gatherId: true}
					];
					GCache.BackPack.updateBagDataByChangeData(temp);
				}
				// 刷新商品列表
				// let tabData = JSON.parse(sendParam?.tabData);
				// if(tabData && tabData["id"] != null){
				// 	// this.reqDiamondConfig(null,{tag:"list", param: {
				// 	// 	dmdtabid: Number(tabData["id"]),
				// 	// 	showtype: Number(tabData["showtype"])
				// 	// }})
				// 	// if(Utils.number_valueOf(tabData["showType"]))
				// 	let temp = [];
				// 	temp.push({boxItemID: Utils.number_valueOf(tabData["id"]), changeNum: result.totalNum});
				// 	GCache.BackPack.updateBagDataByChangeData(temp);
				// }
			}
		}
	}

	/**兑换记录 */
	onDiamondRecord(event, isSuccess, result, sendParam){
		console.log("兑换记录", isSuccess, result)
		if(!isSuccess){
		    result = {}
		}
		GCache.ExchangeShop.setRecordList(result);
	}

	// 获取验证码
	reqBagCode(event, param){
		if (!param) return;
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_PACKAGE_CODE,
			body: {
				boxItemID: param.boxItemID || 0,
				phone: param.phone || 0
			},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
	}

	respBagCode(event, isSuccess, data, reqData){
		console.log('背包道具验证码数据返回', isSuccess, data, reqData)
		// if (!isSuccess){
		// 	EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: data.errorTips })
		// }
		EventManager.dispatch(AppEvent.NOTICE_RESP_USER_BACKPACK_CODE, isSuccess);
	}

	// 获取VIP配置
	reqVipConfig(event, param){
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_VIP_CONF,
			body: {},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
		console.log('请求VIP配置数据');
	}

	respVipConfig(event, isSuccess, data, reqData){
		console.log('VIP配置数据返回', isSuccess, data, reqData)
		if (!isSuccess){
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: data.errorTips })
			return;
		}
		GCache.User.setVipConfigData(data || {});
	}

	// 获取VIP礼包奖励
	reqVipReward(event, param){
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_VIP_GIFT_REWARD,
			body: {
				type: param.type || 1,
				level: param.level || 1
			},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
		console.log('请求VIP礼包奖励');
	}

	respVipReward(event, isSuccess, data, reqData){
		console.log('VIP礼包奖励数据返回', isSuccess, data, reqData)
		if (!isSuccess){
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: data.errorTips })
			return;
		}
		let award = data["award"], awardData = [];
		if (award) {
			award.forEach((item) => {
			    let rewardConf = GCache.PropsConf.getPropsInfoById(item['type'] ? item['type'] : 0);
				let rewardIcon = GCache.PropsConf.getPropIconUrlByID(item['type'] ? item['type'] : 0);
				console.log('VIPrewardConf', rewardConf, rewardIcon)
				let data: inf_GetPropItem = {
					icon: rewardIcon,
					name: rewardConf["item_name"],
					num: item["num"],
				}
				awardData.push(data);
				let goodType = parseInt(item['type']);
				let goodNum = parseInt(item['num']);
				if (goodType == GConstants.PropertyType.SILVER_COIN) {
					let money = GCache.User.getUserMoneyByID(goodType);
					GCache.User.updateUserMoneyByID(goodType, money + goodNum);
				}
			})
			//通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
		}
		// 重新拉取配置
		EventManager.dispatch(AppEvent.NET_REQ_VIP_CONFIG);
	}
}