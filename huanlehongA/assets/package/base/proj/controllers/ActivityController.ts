/**
 * Name = ActivityController
 * URL = db://assets/proj/ActivityController.ts
 * Time = Wed Jun 22 2022 19:03:18 GMT+0800 (中国标准时间)
 * Author = xueya
 * 活动控制器
 */

import { GameSwitchConf } from "db://assets/config/GameConfig";
import { ClientInfo } from "../../../../config/ClientInfo";
import { GameTxt } from "../../../../config/GameTxt";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants, StoreKey } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { Md5 } from "../../framework/crypto/Md5";
import { inf_GetPropItem } from "../../framework/InterfaceDefines";
import { LayerManager } from "../../framework/layer/LayerManager";
import { LocalStorage } from "../../framework/LocalStorage";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdHead, GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { PopupController } from "./PopupController";


export class ActivityController extends BaseController {
	private static _instance = null;
	public static getInstance(): ActivityController {
		if (!this._instance || this._instance == null) {
			this._instance = new ActivityController("ActivityController");
		}
		return this._instance;
	}
	//破产来自:
	reqBankUpFrom = null;
	//实例化
	constructor(name: string) {
		super(name)
	};
	public static init(): ActivityController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		ActivityController.getInstance();
		return
	}

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {

		//请求新手活动信息
		this.addModelListener(AppEvent.NET_REQ_NEW_PLAYER_CONFIG, this.reqNewPlayerActivity)
		//新手活动信息返回
		this.addModelListener(AppEvent.NET_FORWARD_NEW_PLAYER_CONFIG, this.respNewPlayerActivity)
		//请求新手活动奖励列表
		this.addModelListener(AppEvent.NET_REQ_NEW_PLAYER_GIFT_LIST, this.reqNewPlayerActivityGiftList)
		//新手活动奖励列表返回
		this.addModelListener(AppEvent.NET_FORWARD_NEW_PLAYER_GIFT_LIST, this.respNewPlayerActivityGiftList)

		//请求新手奖励/邀请奖励
		this.addModelListener(AppEvent.NET_REQ_NEW_PLAYER_REWARD, this.reqNewPlayerReward)
		//新手奖励/邀请奖励返回
		this.addModelListener(AppEvent.NET_FORWARD_NEW_PLAYER_REWARD, this.respNewPlayerReward)
		//请求限时折扣
		this.addModelListener(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE, this.reqHolidaysGiftPackage)
		//限时折扣返回
		this.addModelListener(AppEvent.NET_FORWARD_HOLIDAYS_GIFTPACKAGE, this.respHolidaysGiftPackage)

		//请求签到配置数据
		this.addModelListener(AppEvent.NET_REQ_SIGNIN_CONFIG, this.reqSigninConfig)
		//请求签到配置数据返回
		this.addModelListener(AppEvent.NET_FORWARD_SIGNIN_CONFIG, this.respSigninConfig)
		//请求签到
		this.addModelListener(AppEvent.NET_REQ_SIGNIN_AWARD, this.reqSignin)
		//请求签到返回
		this.addModelListener(AppEvent.NET_FORWARD_SIGNIN_AWARD, this.respSignin)
		//请求连续签到奖励
		this.addModelListener(AppEvent.NET_REQ_SIGNIN_CONTINU_AWARD, this.reqContinusAward)
		//请求连续签到奖励返回
		this.addModelListener(AppEvent.NET_FORWARD_SIGNIN_CONTINU_AWARD, this.respSignContinusAward)
		/**看视频签到 */
		this.addModelListener(AppEvent.NET_SIGNINAWARD_VIDEO, this.respVidoSignin)

		//请求首充礼包配置
        this.addModelListener(AppEvent.NET_REQ_FIRST_PAY_CONFIG, this.reqFirstPayConfig)
        //请求首充礼包配置返回
        this.addModelListener(AppEvent.NET_RESP_FIRST_PAY_CONFIG, this.respFirstPayConfig)

		/************************礼包相关************************/
		//请求商品详情
		this.addModelListener(AppEvent.NET_REQ_GOODS_INFO, this.reqGoodsInfo)
		//商品详情返回
		this.addModelListener(AppEvent.NET_FORWARD_GOODS_INFO, this.resqGoodsInfo)

		//请求新版破产礼包配置
		this.addModelListener(AppEvent.NET_REQ_BANKRUPT_GIFT_CONF, this.reqBankUpGiftConf)
		//返回新版破产礼包配置
		this.addModelListener(AppEvent.NET_RESP_BANKRUPT_GIFT_CONF, this.respBankUpGiftConf)

		//请求新版破产礼包反馈
		this.addModelListener(AppEvent.NET_REQ_BANKRUPT_FEEDBACK, this.reqBankUpFeedback)
		//返回新版破产礼包配反馈
		this.addModelListener(AppEvent.NET_RESP_BANKRUPT_FEEDBACK, this.respBankUpFeedback)

		/************************破产相关************************/
		//请求获取破产信息
		this.addModelListener(AppEvent.NET_REQ_BANKRUPT_CONFIG, this.reqBankUpData)
		//返回获取破产信息
		this.addModelListener(AppEvent.NET_RESP_BANKRUPT_CONFIG, this.respBankUpData)

		//请求获取破产次数
		this.addModelListener(AppEvent.NET_REQ_BANKRUPT_COUNT, this.reqBankUpCount)
		//返回获取破产次数
		this.addModelListener(AppEvent.NET_RESP_BANKRUPT_COUNT, this.respBankUpCount)
		//破产文案显示
		this.addModelListener(AppEvent.NET_FORWARD_BANKRUPT_TOAST, this.receiveBankUpToast)

		//请求救济金
		this.addModelListener(AppEvent.NET_REQ_BANKRUPT, this.reqBankUpMoney)
		//返回用户破产请求
		this.addModelListener(AppEvent.NET_RESP_BANKRUPT, this.respBankUpMoney)
        /**互动道具配置 */
        this.addModelListener(AppEvent.NET_INTERACTIVE_PROP_CONFIG, this.onGetInteractivePropConfig);
        // 升降场礼包
        this.addModelListener(AppEvent.NET_RECEIVE_ROOM_LEVEL_GIFT, this.respRoolLevelGift)
        /**请求升降场礼包 */
        this.addModelListener(AppEvent.NET_RESQ_ROOM_LEVEL_GIFT, this.reqRoolLevelGift)

		/************************广场相关************************/
		// 请求活动配置
        this.addModelListener(AppEvent.REQ_ACTIVITY_CONFIG, this.reqActivityConfig)
        // 广场列表数据返回
        this.addModelListener(AppEvent.NET_RESQ_HALL_SQUARE, this.onGetHallSquare)

		//请求银币大派送配置
        this.addModelListener(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_CONFIG, this.reqGiftLargeDeliveryConfig)
        //银币大派送配置返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_LARGE_DELIVERY_CONFIG, this.respGiftLargeDeliveryConfig)
        //请求银币大派送邀请列表
        this.addModelListener(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_LIST, this.reqGiftLargeDeliveryInviteList)
        //银币大派送邀请列表返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_LARGE_DELIVERY_LIST, this.respGiftLargeDeliveryInviteList)
        //请求银币大派送奖励
        this.addModelListener(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_REWARD, this.reqGiftLargeDeliveryReward)
        //银币大派送奖励返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_LARGE_DELIVERY_REWARD, this.respGiftLargeDeliveryReward)

		//请求幸运红包配置
        this.addModelListener(AppEvent.NET_REQ_GIFT_REDBAG, this.reqGiftRedBag)
        //幸运红包配置返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_REDBAG, this.respGiftRedBag)
        //请求幸运红包奖励
        this.addModelListener(AppEvent.NET_REQ_GIFT_REDBAG_REWARD, this.reqGiftRedBagReward)
        //幸运红包奖励返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_REDBAG_REWARD, this.respGiftRedBagReward)
        //幸运红包发送分享次数
        this.addModelListener(AppEvent.NET_REQ_GIFT_REDBAG_SHARE, this.reqGiftRedBagShare)
        //幸运红包发送分享返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_REDBAG_SHARE, this.respGiftRedBagShare)

        //请求幸运红包订阅
        this.addModelListener(AppEvent.NET_REQ_GIFT_REDBAG_SUB, this.reqGiftRedBagSub)
        //幸运红包订阅返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_REDBAG_SUB, this.respGiftRedBagSub)

		//请求幸运转盘配置
        this.addModelListener(AppEvent.NET_REQ_TURN_TABLE_CONFIG, this.reqTurnTableConfig)
        //请求幸运转盘配置返回
        this.addModelListener(AppEvent.NET_RESP_TURN_TABLE_CONFIG, this.respTurnTableConfig)
        //请求幸运转盘奖励
        this.addModelListener(AppEvent.NET_REQ_TURN_TABLE_DRAW_REWARD, this.reqTurnTableReward)
        //请求幸运转盘奖励返回
        this.addModelListener(AppEvent.NET_RESP_TURN_TABLE_DRAW_REWARD, this.respTurnTableReward)
        //请求幸运转盘额外奖励
        this.addModelListener(AppEvent.NET_REQ_TURN_TABLE_EXTRA_REWARD, this.reqTurnTableExtraReward)
        //请求幸运转盘额外奖励返回
        this.addModelListener(AppEvent.NET_RESP_TURN_TABLE_EXTRA_REWARD, this.respTurnTableExtraReward)

		//请求幸运银币配置
        this.addModelListener(AppEvent.NET_REQ_LUCKLY_SILVER_CONFIG, this.reqActivityLucklySilverConfig)
        //幸运银币配置返回
        this.addModelListener(AppEvent.NET_FORWARD_LUCKLY_SILVER_CONFIG, this.respActivityLucklySilverConfig)
        //请求幸运银币抽取折扣
        this.addModelListener(AppEvent.NET_REQ_LUCKLY_SILVER_LOTTERY, this.reqLotteryActivityLucklySilver)
        //幸运银币抽取折扣结果返回
        this.addModelListener(AppEvent.NET_FORWARD_LUCKLY_SILVER_LOTTERY, this.respLotteryActivityLucklySilver)

        //请求摇钱树配置
        this.addModelListener(AppEvent.NET_REQ_CASH_COW_CONFIG, this.reqActivityCashCowConfig)
        //摇钱树配置返回
        this.addModelListener(AppEvent.NET_FORWARD_CASH_COW_CONFIG, this.respActivityCashCowConfig)

		//请求新手/回归活动合集配置
        this.addModelListener(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG, this.reqActivityCollectionConfig)
        //新手/回归活动合集配置返回
        this.addModelListener(AppEvent.NET_FORWARD_ACTIVITY_COLLECTION_CONFIG, this.respActivityCollectionConfig)
        //请求新手/回归活动合集累计签到翻倍、领奖数据
        this.addModelListener(AppEvent.NET_REQ_SIGNIN_REWARD, this.reqSigninReward)
        //新手/回归活动合集累计签到翻倍、领奖数据返回
        this.addModelListener(AppEvent.NET_FORWARD_SIGNIN_REWARD, this.respSigninReward)
        //请求新手/回归活动合集签到任务/积分数据
        this.addModelListener(AppEvent.NET_REQ_PLAYGAME_REWARD, this.reqPlayGameReward)
        //新手/回归活动合集任务/积分数据返回
        this.addModelListener(AppEvent.NET_FORWARD_PLAYGAME_REWARD, this.respPlayGameReward)
        //请求新手/回归活动合集 分享
        this.addModelListener(AppEvent.NET_REQ_SHARE_REWARD, this.reqShareReward)
        //新手/回归活动合集 分享返回
        this.addModelListener(AppEvent.NET_FORWARD_SHARE_REWARD, this.respShareReward)

        //请求周卡配置
        this.addModelListener(AppEvent.NET_REQ_WEEKCARD_CONFIG, this.reqActivityWeekCardConfig)
        //周卡配置返回
        this.addModelListener(AppEvent.NET_FORWARD_WEEKCARD_CONFIG, this.respActivityWeekCardConfig)
        //请求周卡领奖
        this.addModelListener(AppEvent.NET_REQ_WEEKCARD_REWARD, this.reqRewardActivityWeekCard)
        //周卡领奖结果返回
        this.addModelListener(AppEvent.NET_FORWARD_WEEKCARD_REWARD, this.respRewardActivityWeekCard)

        // 添加到我的小程序领奖返回
        this.addModelListener(AppEvent.NET_RESP_ADDMYWXAMP_AWARD, this.respAddMyWxAmp)

        //请求添加桌面领奖
        this.addModelListener(AppEvent.NET_REQ_ADDDESK_AWARD, this.reqAddDeskAWard)
        //请求添加桌面领奖领奖返回
        this.addModelListener(AppEvent.NET_RESP_ADDDESK_AWARD, this.respAddDeskAWard);

        //获取活动中心配置数据
        this.addModelListener(AppEvent.NET_CMD_REQ_TASK_ACT_CONFIG, this.reqAtyCenterConfig)
        //获取活动中心配置数据返回
        this.addModelListener(AppEvent.NET_CMD_RESP_TASK_ACT_CONFIG, this.respAtyCenterConfig)

        //请求牌神令配置
        this.addModelListener(AppEvent.NET_REQ_CARD_GOD_CONFIG, this.reqActivityCardGodConfig)
        //牌神令配置返回
        this.addModelListener(AppEvent.NET_FORWARD_CARD_GOD_CONFIG, this.respActivityCardGodConfig)
        //请求牌神令等级奖励
        this.addModelListener(AppEvent.NET_REQ_CARD_GOD_LEVEL_REWARD, this.reqActivityCardGodLevelReward)
        //牌神令等级奖励返回
        this.addModelListener(AppEvent.NET_FORWARD_CARD_GOD_LEVEL_REWARD, this.respActivityCardGodLevelReward)
        //请求牌神令任务奖励
        this.addModelListener(AppEvent.NET_REQ_CARD_GOD_TASK_REWARD, this.reqActivityCardGodTaskReward)
        //牌神令任务奖励返回
        this.addModelListener(AppEvent.NET_FORWARD_CARD_GOD_TASK_REWARD, this.respActivityCardGodTaskReward)

        //请求朋友圈好礼配置
        this.addModelListener(AppEvent.NET_REQ_GIFT_CLUB, this.reqGiftClub)
        //朋友圈好礼配置返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_CLUB, this.respGiftClub)
        //请求朋友圈好礼发奖
        this.addModelListener(AppEvent.NET_REQ_GIFT_CLUB_REWARD, this.reqGiftClubReward)
        //朋友圈好礼发放奖励返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_CLUB_REWARD, this.respGiftClubReward)

        //直播活动
        this.addModelListener(AppEvent.NET_LIVEACT_CONFIG, this.respLiveactConfig)
        this.addModelListener(AppEvent.NET_LIVEACT_RECORD, this.respLiveactRecord)
        this.addModelListener(AppEvent.NET_LIVEACT_RECEIVE, this.respLiveactReward)
        this.addModelListener(AppEvent.NOTICE_LIVE_STATE, this.onListenLiveState);
        this.addModelListener(AppEvent.EVENT_CHECK_LIVE_ACTIVITY_STATE, this.onCheckLiveActivityState)

        //请求新游体验配置
        this.addModelListener(AppEvent.NET_REQ_GIFT_VISITOR, this.reqGiftVisitor)
        //新游体验配置返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_VISITOR, this.respGiftVisitor)
        //请求新游体验奖励
        this.addModelListener(AppEvent.NET_REQ_GIFT_VISITOR_REWARD, this.reqGiftVisitorReward)
        //新游体验奖励返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_VISITOR_REWARD, this.respGiftVisitorReward)
        //请求新游体验完成任务
        this.addModelListener(AppEvent.NET_REQ_GIFT_VISITOR_COMPLETE, this.reqGiftVisitorComplete)
        //新游体验完成任务返回
        this.addModelListener(AppEvent.NET_FORWARD_GIFT_VISITOR_COMPLETE, this.respGiftVisitorComplete)

        //请求存钱罐配置
        this.addModelListener(AppEvent.NET_REQ_PIGGY_BANK_CONFIG, this.reqActivityPiggBankConfig)
        //存钱罐配置返回
        this.addModelListener(AppEvent.NET_FORWARD_PIGGY_BANK_CONFIG, this.respActivityPiggBankConfig)

        //请求对局宝箱配置
        this.addModelListener(AppEvent.NET_REQ_GAME_BOX_CONFIG, this.reqActivityGameBoxConfig)
        //对局宝箱配置返回
        this.addModelListener(AppEvent.NET_RESP_GAME_BOX_CONFIG, this.respActivityGameBoxConfig)
        /**打开指定的活动页面 */
        this.addModelListener(AppEvent.NOTIFY_ACTIVITY_VIEW_OPEN, this.onOpenActivityView)
        //请求免费奖励配置
        this.addModelListener(AppEvent.NET_REQ_FREE_REWARD_CONFIG, this.reqActivityFreeRewardConfig)
        //免费奖励配置返回
        this.addModelListener(AppEvent.NET_FORWARD_FREE_REWARD_CONFIG, this.respActivityFreeRewardConfig)
        //请求免费奖励
        this.addModelListener(AppEvent.NET_REQ_FREE_REWARD_REWARD, this.reqActivityFreeRewardReward)
        //免费奖励配置返回
        this.addModelListener(AppEvent.NET_FORWARD_FREE_REWARD_REWARD, this.respActivityFreeRewardReward)
        this.addModelListener(AppEvent.NET_GAME_ACTIVITY_SWITCH, this.onGameActivitySwitch)
        this.addModelListener(AppEvent.NET_SUPER_PAY_ACTIVITY, this.onSuperPayActivity, 1)
        this.addModelListener(AppEvent.NET_SUPER_PAY_REWARD, this.onSuperPayReward)
	}

    /**
     * 更新用户资产
     * @param event 
     * @param propertyItem  {type: 1, num: 100}
     */
    updateProperty(propertyItem: object){
        if(Utils.table_isEmpty(propertyItem)){
            console.log("更新用户资产失败 propertyItem", propertyItem)
            return;
        }
        let goodType = parseInt(propertyItem['type']);
        if (goodType == GConstants.PropertyType.SILVER_COIN || goodType == GConstants.PropertyType.DIAMOND || goodType == GConstants.PropertyType.EXCHANGE) {
            let goodNum = parseInt(propertyItem['num']);
            let money = GCache.User.getUserMoneyByID(goodType);
            GCache.User.updateUserMoneyByID(goodType, money + goodNum);
        }
    }

    /**
     * 显示奖励弹窗，并且更新用户资产
     * @param event 
     * @param rewards
     */
    showRewardView(rewards) {
        if(Utils.table_isEmpty(rewards)){
            return;
        }
        if(Object.prototype.toString.call(rewards) == "[object Array]"){
            let awardData: Array<inf_GetPropItem> = [];
            rewards.forEach(item => {
                let rewardConf = GCache.PropsConf.getPropsInfoById(item['type'] ? item['type'] : 0);
                let rewardIcon = GCache.PropsConf.getPropIconUrlByID(item['type'] ? item['type'] : 0);
                let data: inf_GetPropItem = {
                    icon: rewardIcon,
                    name: rewardConf["item_name"],
                    num: item["num"],
                }
                awardData.push(data);
                this.updateProperty(item);
            });

            awardData.length && EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, awardData);
        }else if(Object.prototype.toString.call(rewards) == "[object Object]"){
            let awardData: Array<inf_GetPropItem> = [];
            let rewardConf = GCache.PropsConf.getPropsInfoById(rewards['type'] ? rewards['type'] : 0);
            let rewardIcon = GCache.PropsConf.getPropIconUrlByID(rewards['type'] ? rewards['type'] : 0);
            let data: inf_GetPropItem = {
                icon: rewardIcon,
                name: rewardConf["item_name"],
                num: rewards["num"],
            }
            awardData.push(data);
            this.updateProperty(rewards);
            awardData.length && EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, awardData);
        }
    }

    /**
     * 显示错误信息
     * @param event 
     * @param rewardList
     */
    showErrorToast(error: Object = {}) {
        error["errorTips"] && EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: error["errorTips"] })
    }
    
	/**
     * 请求活动配置
     * @param event 
     * @param param 活动类型
     */
    reqActivityConfig(event, param) {
        if (!param) {
            return;
        }
        let cmd = Utils.number_valueOf(param["cmd"]);
        if (cmd <= 0) {
            return;
        }
        let sendMsg = {
            cmd: cmd,
            body: {},
        }
        switch (cmd) {
            case GlobalCmdHeadPHP.PHP_HALL_SQUARE:
                // 广场列表数据
                break;
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 获取广场列表数据
     * @param event 
     * @param isSuccess 
     * @param respData 
     * @param reqData 
     */
    onGetHallSquare(event, isSuccess, respData, reqData) {
        this.print("广场列表数据返回：",isSuccess, respData)
        if (!isSuccess) {
            respData = {};
        }
        GCache.SquareData.updateSquareData(respData)
    }

	//请求商品详情
	reqGoodsInfo(event, param) {
		if (Utils.table_isEmpty(param)) {
			return;
		}
		param = Utils.table_verify(param);

		param["scene"] = Utils.number_valueOf(param["scene"], GConstants.GoodsListID.MarketSilver); //默认获取银币 详见 GoodsListID配置
		param["money"] = Utils.nullToDefault(param["money"], GCache.User.getUserMoneyByID());
		param["operation"] = ClientInfo.PhoneCardType;  //手机卡类型 1移动 2 联通 3 电信
		param["bundleId"] = ClientInfo.BundleId;        //包名

		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_GOODS_INFO,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	//返回商品详情
	resqGoodsInfo(event, isSuccess, respData, reqData) {
		console.log("商品详情返回", respData, isSuccess)
		if (!isSuccess) {
			return;
		}
		if (Utils.table_isEmpty(respData)) {
			return;
		}
		let scene = GCache.GoodsData.updateGoods(respData);
		//通知商品列表有更新
		if (scene) {
			EventManager.dispatch(AppEvent.ACTIVITY_GOODSLIST_UPDATE, scene, reqData);
		}
	}
	//请求新手活动信息
	reqNewPlayerActivity(event) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_CFG,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//新手活动信息返回
	respNewPlayerActivity(event, isSuccess, respData, reqData) {
		console.log("新手活动信息返回", respData, isSuccess)
		if (isSuccess) {
			GCache.Activity.updateNewPlayerActivityCfg(respData ? respData["info"] : null)
			let ret = false
			//今日注册的
			let isRegisterToday = GCache.User.isRegisterToday()
			//上次打开的时间
			let key = `${StoreKey.ACTIVITY_LAST_OPEN_TIME}_${GCache.User.getUserMid()}`
			let lastOpenTime = LocalStorage.get(key, null)
			if (isRegisterToday) {
				if (!lastOpenTime) {
					ret = true
					this.print("今日注册的 还未打开过新手,即将打开")
				}
			} else {
				let isFirstLoginCurrow = GCache.User.isFirstLoginCurrow()
				if (isFirstLoginCurrow == true && lastOpenTime == null) {
					ret = true
					this.print("以前注册的 在本设备上还未打开过新手,即将打开")
				}
			}
			if (ret) {
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.NewUserGiftPrefab);
			}

		}
	}
	//请求新手活动奖励列表
	reqNewPlayerActivityGiftList(event) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_PULL_NEW_PEOPLE_LIST,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	//新手活动奖励列表返回
	respNewPlayerActivityGiftList(event, isSuccess, respData, reqData) {
		console.log(respData, "新手活动奖励列表返回" + isSuccess)

		if (isSuccess) {
			GCache.Activity.updateNewPlayerActivityMain(respData)
			EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_NEW_PLAYER_GIFT)

		} else {
			if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
			}
		}
	}
	//请求新手奖励/邀请奖励
	reqNewPlayerReward(event, types, code) {
		if (Utils.isNull(types)) {
			return
		}
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_REWARD_NEW,
			body: {
				type: types,
				code: code,
			},
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	//新手奖励/邀请奖励返回
	respNewPlayerReward(event, isSuccess, respData, reqData) {
		console.log(respData, "新手奖励/邀请奖励返回" + isSuccess)

		if (isSuccess) {
			let reqArray = {
				type: reqData["type"],
				code: reqData["code"],
			}
			let awardData: Array<inf_GetPropItem> = [];
			for (let type in respData) {
				if (Object.prototype.hasOwnProperty.call(respData, type)) {
					let data: inf_GetPropItem = {
						icon: respData[type]["gicon"],
						name: respData[type]["gname"],
						num: respData[type]["gnum"],
					}
					awardData.push(data);
				}
			}
			//通知:恭喜获得
			EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, awardData)

			this.reqNewPlayerActivityGiftList(null)
		} else {
			if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
			}
		}
	}
	//请求限时折扣
	reqHolidaysGiftPackage(event) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_HOLIDAYS_GIFTPACKAGE,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	//限时折扣返回
	respHolidaysGiftPackage(event, isSuccess, respData, reqData) {
		console.log("限时折扣返回", respData, isSuccess, reqData)
		if (isSuccess) {
			GCache.Activity.updateHolidaysGiftPackage(respData)
		}
		//限时折扣有更新
		EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_HOLIDAYSGIFTPACKAGE)
	}

	/**
	 * 请求破产礼包配置，不传时，返回是否有破产礼包 有值时，返回游戏指定场次的破产礼包信息
	 * @param event 
	 * @param gameID 游戏ID
	 * @param levelID 房间level
	 */
	protected reqBankUpGiftConf(event = null, gameID: number = null, levelID: number = null) {
        if(gameID == null || levelID == null){
            let data = GCache.SelectGame.getLastIntoRoomData()
            if (data && data.level) {
                levelID = levelID || data.level;
                gameID = gameID || data.gameId;
            }
        }
        levelID = Utils.number_valueOf(levelID);
        if(levelID == 0){
            return;
        }
        let hasExit = false;
        let info = GCache.BankrupData.getNewBankUpGiftConf();
        if(info && info["levelId"] == `${gameID}_${levelID}`){
            hasExit = true;
        }
        if(hasExit){
            return;
        }
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_GET_BANKRUPTPACK,
			body: { gameid: gameID, levelid: levelID },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/** 返回破产礼包配置 */
	protected respBankUpGiftConf(event, isSuccess, respData, reqData) {
		console.log(respData, "广播:返回破产礼包配置==>" + isSuccess)
		let newBankruptGiftData = {};
		let isTrueData = false; 
        if (isSuccess && respData && !Utils.table_isEmpty(respData["giftPack"])) {
            newBankruptGiftData = respData;
            newBankruptGiftData["levelId"] = `${reqData.gameid}_${reqData.levelid}`;
            isTrueData = true;
        }
        //更新礼包配置
        GCache.BankrupData.updateNewBankUpGiftConf(newBankruptGiftData);
        if (isTrueData) {
            let data = GCache.SelectGame.getLastIntoRoomData()
            if (data && data.level) {
                EventManager.dispatch(AppEvent.UPDATE_MODULE_GIFT, {module: "bankruptGift", data: newBankruptGiftData})
            }
        }

	}

	/** 请求破产反馈 */
	protected reqBankUpFeedback(event = null) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_GET_BANKRUPT_FEEDBACK,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/** 返回破产反馈 */
	protected respBankUpFeedback(event = null, isSuccess, respData, reqData) {
		console.log(respData, "广播:返回破产反馈==>")
		if (isSuccess) {
			GCache.BankrupData.updateBankUpFeedbackData(respData);
		}
	}

	/** 请求破产信息 */
	protected reqBankUpData(event = null) {
		console.log("请求破产信息==>")
		let sendMsg = {
			cmd: GlobalCmdHead.SEND_BANKRUPT_CONFIG,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	/** 返回破产信息 */
	protected respBankUpData(event = null, respData = null) {
		console.log(respData, "广播:返回破产信息==>")
		if (respData) {
			GCache.BankrupData.updateBankruptConfig(respData);
			this.reqBankUpCount();
		}
	}
	/** 请求获取破产次数 */
	protected reqBankUpCount(event = null, hasShard: number = 0) {
		if (GCache.BankrupData.isCanCheckUpdateCount() == false) {
			return;
		}
		let sendMsg = {
			cmd: GlobalCmdHead.SEND_BANKRUPT_COUNT,
			body: { mid: GCache.User.getUserMid(), hasShard: hasShard },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
		GCache.BankrupData.updateLastTimeBankUpCount();
	}

	/** 返回获取破产次数 */
	protected respBankUpCount(event = null, respData = null) {
		console.log(respData, "广播:破产次数==>")
		if (respData) {
			if (GCache.User.isLoginSuccesed() == false) {
				return;
			}
			GCache.BankrupData.setCurBankruptInfo(respData);
			let isPayUser = GCache.User.getIsPayUser();
			if (respData["vipExpires"] == 0 || respData["vipExpires"] < -1) {//过期
				if (isPayUser) {
					GCache.User.setIdentity(GConstants.UserIdentity.Rmb);
				} else {
					GCache.User.setIdentity(GConstants.UserIdentity.Normal);
				}
				GCache.User.setVipTime(0);
			} else {//没有过期
				if (isPayUser) {
					GCache.User.setIdentity(GConstants.UserIdentity.RmbAndVip);
				} else {
					GCache.User.setIdentity(GConstants.UserIdentity.Vip);
				}
				GCache.User.setVipTime(respData["vipExpires"]);
			}
			this.reqBankUpToast(null, GCache.BankrupData.curBankruptCount);

			//通知到大厅 自动领取破产救济金
			this.print("通知到大厅 自动领取破产救济金===>");
			EventManager.dispatch(AppEvent.HALL_RECEIVE_BANKRUP_MONEY);
		}
	}
	/** 请求破产文案 */
	protected reqBankUpToast(event = null, num = null) {
		if (Utils.isNull(num)) {
			return;
		}
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_BANKRUPT_TOAST,
			body: { id: num },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	/** 破产文案显示 */
	protected receiveBankUpToast(event, isSuccess, respData, reqData) {
		if (isSuccess) {
			if (respData["info"]) {
				GCache.BankrupData.bankToast = respData["info"]["copywriting"];
				this.print("破产文案内容：", GCache.BankrupData.bankToast)
			}
		}
	}
	/** 请求破产 */
	protected reqBankUpMoney(event = null, param = null) {
		this.print("领取破产救济金===>");
		if (GCache.BankrupData.isMineBankrupt() == false) {
			if (param == null) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.bank_receive_fail });
			}
			return;
		}
		if (GCache.BankrupData.isBankruptRewardRemain() == false) {//补助已领取完毕
			if (param == null) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.bankruptErrTips2 });
			}
			return;
		}
		this.reqBankUpFrom = param;

		let sendMsg = {
			cmd: GlobalCmdHead.SEND_BANKRUPT_MONEY,
			body: { mid: GCache.User.getUserMid() },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	/** 破产返回 */
	protected respBankUpMoney(event = null, respData = null) {
		console.log(respData, "广播:领取破产救济金返回==>")
		if (respData) {
			let packetInfo = {
				"flag": respData["flag"],                  //请求破产是否成功(1.成功 0失败)
				"brokeMoney": respData["brokeMoney"],      //破产领取的钱数
				"money": respData["money"],                //用户当前的钱数
				"errType": respData["errType"],            //失败原因：1、server记没有破产2、已经领取完了所有破产奖励3、还没有到领取破产奖励的时间4、其他原因 
			};
			let isSuccess = (packetInfo.flag == 1);

			let content = GCache.BankrupData.bankToast;

			if (isSuccess && packetInfo.brokeMoney > 0) {
				GCache.BankrupData.curBankruptReward = packetInfo.brokeMoney;
				let moneyType = 0;
				if (GCache.Desk) {
					moneyType = GCache.Desk.MoneyTypeID
				}
				let money = Utils.number_valueOf(packetInfo.money) + Utils.number_valueOf(packetInfo.brokeMoney);
				GCache.User.updateUserMoneyByID(moneyType, money);


                let awardData: Array<inf_GetPropItem> = [];
                let rewardConf = GCache.PropsConf.getPropsInfoById(moneyType);
                let rewardIcon = GCache.PropsConf.getPropIconUrlByID(moneyType);
                let data: inf_GetPropItem = {
                    icon: rewardIcon,
                    name: rewardConf["item_name"],
                    num: packetInfo.brokeMoney,
                }
                awardData.push(data)
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
				content = "";

				//用户信息有更新
				EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
			} else {
				this.print("领取破产救济金失败！失败原因: " + packetInfo.errType)
				if (this.reqBankUpFrom == null) {
					content = GameTxt[`"bankruptErrTips"${packetInfo.errType}`];
				}
			}
			//刷新破产次数
			this.reqBankUpCount();
            if(content != "") {
                //显示破产吐司文案
                this.print("显示破产吐司: ", content);
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: content });
            }
			//通知破产结果
			EventManager.dispatch(AppEvent.ACTIVITY_BANKUP_BACK, isSuccess, packetInfo);
		}
		this.reqBankUpFrom = null;
	}
	
	//请求签到配置数据
	reqSigninConfig(event) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_SIGNINAWARD_SIGNINDATA,
			body: null,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}
	//请求签到配置数据返回
	respSigninConfig(event, isSuccess, respData, reqData) {
		console.log(respData, "请求签到配置数据返回" + isSuccess)
		if (isSuccess) {
			GCache.Activity.updateSigninData(respData)
			//签到配置数据有更新
			EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_SIGNIN_CONF)
		}
	}

	//请求签到
	reqSignin(event, day: number = 0, isShare: boolean = false) {
		let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_SIGNINAWARD_NEWSIGNIN,
            body: {
                day: day,
                isBuSignin: false,
                isAdSignin: false,
                isShare: isShare
            },
        }
        this.print("reqSignin", sendMsg);
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	//签到返回
	respSignin(event, isSuccess, respData, reqData) {
		console.log(respData, "签到返回" + isSuccess)
		if (isSuccess) {
			let data = GCache.Activity.updateSigninBySuccess(respData)
			if (data != null) {
                let rewardNum = respData.isShare ? data.share_number : data.num;
                let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('sign');
                if(vipPrivilege > 0){
                    rewardNum = rewardNum * (1 + (vipPrivilege / 100));
                }
				let obj = {
					icon: data.icon,
					name: data.name,
					num: parseInt(rewardNum),
				}
				let arr = []
				arr.push(obj)
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, arr);
				let activityCollectionData = GCache.Activity.getActivityCollectionConf()
                if(activityCollectionData){
                    // 有新手/回归活动数据，则签到成功之后更新活动合集数据
                    this.reqActivityCollectionConfig(null);
                }
			}
		}else{
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
		EventManager.dispatch(AppEvent.BROADCAST_SIGNIN_RESULT, isSuccess)
	}

	// 请求连续奖励
	reqContinusAward(event, day: number = 0) {
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_SIGNINAWARD_CONTINUAWARD,
			body: {
				day: day,
			},
		}
		this.print("reqContinusAward", sendMsg);
		GCache.Activity.setContinusAwardDay(day);
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	// 连续签到领取奖励返回
	respSignContinusAward(event, isSuccess, respData, reqData) {
		console.log(respData, "连续签到领取奖励返回" + isSuccess)
		if (isSuccess) {
			this.print("respSignContinusAward", respData)
			let day = GCache.Activity.getContinusAwardDay();
			let data = GCache.Activity.updateContinusAward(respData, day)
			if (Utils.isNotNull(data)) {
				let obj = {
					icon: data.icon,
					name: data.name,
					num: data.num
				}
				let arr = []
				arr.push(obj)
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, arr)
			}
		}
	}

	respVidoSignin(event, isSuccess, respData, reqData) {
        if(isSuccess && !Utils.table_isEmpty(respData["award"])){
            let param = {
                video: true
            }
            this.respSignin(event, isSuccess,param,reqData)
			this.reqSigninConfig(null);
        }
    }
	
    // 互动道具配置
	onGetInteractivePropConfig(event, isSuccess, param){
        console.log("互动道具配置：",isSuccess, param)
		GCache.SelectGame.updatePopConfig(param?.cfg)
        EventManager.dispatch(AppEvent.UPDATE_INTERACTIVE_PROP_CONFIG);
	}
    
    // 升降场礼包
    respRoolLevelGift(event, isSuccess, respData, reqData){
        console.log("升降场礼包配置：",isSuccess, respData)
        if (isSuccess) {
            GCache.SelectGame.updateRoomLevelGift(respData, reqData)
        }else{
            GCache.SelectGame.updateRoomLevelGift({
                packArr: []
            },reqData)
        }
        EventManager.dispatch(AppEvent.UPDATE_MODULE_GIFT, {module: "RoolLevelGift", isSuccess: isSuccess, reqData: reqData});
    }

    /**请求升降场礼包配置 */
    reqRoolLevelGift(event,param){
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ROOM_LEVEL_GIFT_CONFIG,
            body: {
                differentVal: param["diff"] || 3000,
                levelId: param["level"] || 12,
                gameId: GCache.SelectGame.getCurGameId(),
                type: param["type"] // 0:入场礼包；1：降场礼包
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

	//请求首充配置数据
    reqFirstPayConfig(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_FIRST_PAY_CONFIG,
            body: null,
        }
        console.log("请求首充数据", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }
    //请求首充配置数据返回
    respFirstPayConfig(event, isSuccess, respData, reqData) {
        console.log("请求首充数据返回", isSuccess, respData, reqData);
        if (isSuccess) {
            GCache.Activity.updateFirstPayPackage(respData);
            //首充配置数据有更新
            EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_FIRSTPAY_CONF);
        }
    }

	//请求银币大派送配置
    reqGiftLargeDeliveryConfig(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_LARGE_DELIVERY_CONFIG,
            body: {},
        }
        console.log("请求银币大派送配置")
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //银币大派送配置返回
    respGiftLargeDeliveryConfig(event, isSuccess, respData, reqData) {
        console.log("银币大派送配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            GCache.Activity.updateGiftLargeDeliveryConf(respData);
            EventManager.dispatch(AppEvent.UPDATE_GIFT_LARGE_DELIVERY_CONFIG);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }

    //请求银币大派送邀请列表
    reqGiftLargeDeliveryInviteList(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_LARGE_DELIVERY_LIST,
            body: {},
        }
        console.log("请求银币大派送邀请列表")
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //银币大派送邀请列表返回
    respGiftLargeDeliveryInviteList(event, isSuccess, respData, reqData) {
        console.log("银币大派送邀请列表返回", respData, isSuccess, reqData)
        if (isSuccess) {
            GCache.Activity.updateGiftLargeDeliveryInviteList(respData);
            EventManager.dispatch(AppEvent.UPDATE_GIFT_LARGE_DELIVERY_LIST);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }


    //请求银币大派送奖励
    reqGiftLargeDeliveryReward(event, param) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_LARGE_DELIVERY_REWARD,
            body: param,
        }
        console.log("请求银币大派送奖励")
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //银币大派送奖励返回
    respGiftLargeDeliveryReward(event, isSuccess, respData, reqData) {
        console.log("银币大派送奖励返回", respData, isSuccess, reqData)
        if (isSuccess) {
            // 弹出奖励
            let awardData: Array<inf_GetPropItem> = [];
            for (let k in respData) {
                if (Object.prototype.hasOwnProperty.call(respData, k)) {
                    let data: inf_GetPropItem = {
                        icon: respData[k]["imgurl"],
                        name: respData[k]["name"],
                        num: respData[k]["num"],
                    }
                    awardData.push(data);
                    let goodType = parseInt(respData[k]['type']);
                    let goodNum = parseInt(respData[k]['num']);
                    if (goodType == GConstants.PropertyType.SILVER_COIN) {
                        let money = GCache.User.getUserMoneyByID(goodType);
                        GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                    }
                }
            }
            PopupController.getInstance().onOpenView("", UIID.GetPropPrefab, awardData);
            // 更新页面数据
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_CONFIG);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_CONFIG);
    }

	//请求幸运红包礼包
    reqGiftRedBag(event, sign: string, enter: number) {
        console.log("幸运红包请求配置:", sign, enter)
        let enterWay = Utils.number_valueOf(enter)
        enterWay = enterWay == 0 ? 1 : enterWay
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_REDBAG,
            body: {
                sign: sign,
                enter: enterWay
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //幸运红包配置返回
    respGiftRedBag(event, isSuccess, respData, reqData) {
        let shareData = GCache.WxShareData.getShareDataByType(GConstants.ShareType.LuckyRedBag)
        GCache.WxShareData.updateShareStatus(GConstants.ShareType.LuckyRedBag, 0)// 更新分享数据的使用状态
        console.log("activity---幸运红包配置返回", respData, isSuccess, reqData, shareData)
        if (isSuccess) {
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "幸运红包:" + respData["errorTips"] })
            }
        }

        if (Utils.isNotNull(shareData)) {
            console.log("activity---幸运红包配置返回-----------1")
            if (!LayerManager.has(UIID.GiftRedBagPrefab)) {
                console.log("activity---幸运红包配置返回-----------2")
                PopupController.getInstance().onOpenView("", UIID.GiftRedBagPrefab, { data: respData, shareData: shareData })
            }
            return;
        }
        GCache.Activity.updateGiftRedBagData(respData);
        EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_REDBAG, respData);
    }


    //请求幸运红包奖励
    reqGiftRedBagReward(event, sign: string, enter: number) {
        console.log("幸运红包请求奖励", sign, enter)
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_REDBAG_RECEIVE,
            body: {
                sign: sign,
                enter: enter
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //幸运红包奖励返回
    respGiftRedBagReward(event, isSuccess, respData, reqData) {
        console.log("幸运红包奖励返回", respData, isSuccess, reqData)
        if (isSuccess) {
			let awardData: Array<inf_GetPropItem> = [];
            let award = respData['award'];
            if (award) {
                let rewardConf = GCache.PropsConf.getPropsInfoById(award['type'] ? award['type'] : 0);
                let rewardIcon = GCache.PropsConf.getPropIconUrlByID(award['type'] ? award['type'] : 0);
                let data: inf_GetPropItem = {
                    icon: rewardIcon,
                    name: rewardConf["item_name"],
                    num: award["num"],
                }
                awardData.push(data);
                let goodType = parseInt(award['type']);
                let goodNum = parseInt(award['num']);
                if (goodType == GConstants.PropertyType.SILVER_COIN) {
                    let money = GCache.User.getUserMoneyByID(goodType);
                    GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                }
            }
            //通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            let _activityCardGodData = GCache.Activity.getCardGodConf();
            if(_activityCardGodData){
                // 有牌神令数据，则成功之后更新其数据
                this.reqActivityCardGodConfig(null,null);
            }
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }


    //幸运红包发送分享
    reqGiftRedBagShare(event, sign: string) {
        console.log("幸运红包发送分享请求")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_REDBAG_SEND_SHARE,
            body: {
                sign: sign,
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //幸运红包完成任务返回
    respGiftRedBagShare(event, isSuccess, respData, reqData) {
        console.log("幸运红包完成分享返回", respData, isSuccess, reqData)
        if (isSuccess) {
            EventManager.dispatch(AppEvent.UPDATE_REDBAG_SHARE);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }


    //请求幸运红包订阅
    reqGiftRedBagSub(event, scene: number) {
        console.log("幸运红包请求订阅:", scene)
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_REDBAG_SUB,
            body: {
                scene: scene,
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //幸运红包完成任务返回
    respGiftRedBagSub(event, isSuccess, respData, reqData) {
        console.log("幸运红包订阅完成返回", respData, isSuccess, reqData)
        if (isSuccess) {
            // EventManager.dispatch(AppEvent.UPDATE_REDBAG_SHARE);
        } else {
            // if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
            //     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            // }
        }
    }

	//幸运转盘
    reqTurnTableConfig(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_TURN_TABLE_CONFIG,
            body: null,
        }
        // console.log("请求幸运转盘数据", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 幸运转盘数据返回
    respTurnTableConfig(event, isSuccess, respData, reqData) {
        if (isSuccess) {
            GCache.Activity.updateTurnTableData(respData);
            EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_TURN_TABLE);
        }
    }

    reqTurnTableReward(event, info) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_TURN_TABLE_REWARD,
            body: info,
        }
        // console.log("请求幸运转盘抽奖数据", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    respTurnTableReward(event, isSuccess, respData, reqData) {
        // console.log("请求幸运转盘抽奖返回", isSuccess, respData, reqData);
        // if (isSuccess) {
        //     GCache.Activity.updateTurnTableData(respData);
        // }
    }

    reqTurnTableExtraReward(event, info) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_TURN_TABLE_EXTRA_REWARD,
            body: info,
        }
        // console.log("请求幸运转盘额外抽奖数据", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    respTurnTableExtraReward(event, isSuccess, respData, reqData) {
        // console.log("请求幸运转盘额外抽奖返回", isSuccess, respData, reqData);
        if (respData instanceof Array) {
            let awardData = []
            for (let i = 0; i < respData.length; i++) {
                awardData.push({
                    icon: respData[i].imgurl,
                    name: respData[i].name,
                    num: respData[i].num
                })
            }
            PopupController.getInstance().onOpenView("", UIID.GongXiHuoDePrefab, awardData)
            let _activityCardGodData = GCache.Activity.getCardGodConf();
            if(_activityCardGodData){
                // 有牌神令数据，则成功之后更新其数据
                this.reqActivityCardGodConfig(null,null);
            }
        }
    }

	//请求幸运银币配置
    reqActivityLucklySilverConfig(event, param) {
        console.log("请求幸运银币配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_LUCKLYSILVER,
            body: param ? param : {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }


    //幸运银币配置返回
    respActivityLucklySilverConfig(event, isSuccess, respData, reqData) {
        console.log("幸运银币配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData) || {};
            GCache.Activity.updateLucklySilverConf(_activityData);
            EventManager.dispatch(AppEvent.UPDATE_LUCKLY_SILVER_CONFIG);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            PopupController.getInstance().onCloseView("", UIID.LucklySilverPrefab)
        }
    }

    //请求幸运银币折扣
    reqLotteryActivityLucklySilver(event, param) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_LOTTERY_ACTIVITY_LUCKLYSILVER,
            body: {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 幸运银币折扣结果返回
    respLotteryActivityLucklySilver(event, isSuccess, respData, reqData) {
        console.log("幸运银币折扣结果返回", respData, isSuccess, reqData)
        if (isSuccess) {
            // 重新拉取配置
            // this.reqActivityWeekCardConfig(null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            PopupController.getInstance().onCloseView("", UIID.LucklySilverPrefab)
        }
    }

	//请求摇钱树配置
    reqActivityCashCowConfig(event, param) {
        console.log("请求摇钱树配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_CASHCOW,
            body: param ? param : {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //摇钱树配置返回
    respActivityCashCowConfig(event, isSuccess, respData, reqData) {
        console.log("摇钱树配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData) || {};
            GCache.Activity.updateCashCowConf(_activityData);
            EventManager.dispatch(AppEvent.UPDATE_CASH_COW_CONFIG);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            PopupController.getInstance().onCloseView("", UIID.CashCowPrefab)
        }
    }

	//请求新手/回归活动合集配置
    reqActivityCollectionConfig(event) {
        console.log("请求新手/回归活动合集配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_COLLECTION,
            body: { },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }


    //请求新手/回归活动合集配置返回
    respActivityCollectionConfig(event, isSuccess, respData, reqData) {
        console.log("新手/回归活动合集配置", respData, isSuccess, reqData)
        if (isSuccess) {
            let _activityCollection = Utils.table_verify(respData) || {};
            if(_activityCollection && _activityCollection.data && _activityCollection.data.length){
                GCache.Activity.updateActivityCollectionConf(respData);
                EventManager.dispatch(AppEvent.UPDATE_ACTIVITY_COLLECTION_CONFIG);
            }
            // 通知活动配置更新了
            EventManager.dispatch(AppEvent.UPDATE_ACTIVITY_CONFIG, GConstants.ActivityRedToAcId[GConstants.RedDotConf.ActivityCollectionNew]);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                console.log("新手/回归活动合集配置返回", respData["errorTips"])
            }
        }
    }

    //请求新手/回归活动合集累计签到返回奖励
    reqSigninReward(event, param) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_SIGNIN_REWARD,
            body: {
                day: param['day'],
                type: param['type']
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 新手/回归活动合集累计签到返回奖励返回
    respSigninReward(event, isSuccess, respData, reqData) {
        console.log("新手/回归活动合集累计签到返回奖励返回", respData, isSuccess, reqData)
        if (isSuccess) {
            if(respData['bei_num']){
                EventManager.dispatch(AppEvent.NET_FORWARD_SIGNIN_REWARD_RESULT, respData['bei_num']);
            }else{
                let awardData: Array<inf_GetPropItem> = [];
				if(Object.prototype.toString.call(respData) == '[object Object]'){
					let data: inf_GetPropItem = {
						icon: respData['award']["img"],
						name: respData['award']["name"],
						num: respData['award']["num"],
					}
					awardData.push(data);
				}else{
					for (let k in respData) {
						if (Object.prototype.hasOwnProperty.call(respData, k)) {
							let data: inf_GetPropItem = {
								icon: respData[k]["icon"],
								name: respData[k]["name"],
								num: respData[k]["num"],
							}
							awardData.push(data);
						}
					}
				}
                
                //通知:恭喜获得
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
                this.reqActivityCollectionConfig(null);
            }
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }

    //请求新手/回归活动合集任务/积分奖励
    reqPlayGameReward(event, param) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_PLAYGAME_REWARD,
            body: {
                task_id: param['task_id'],
                type: param['type']
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 新手/回归活动合集任务/积分奖励奖励返回
    respPlayGameReward(event, isSuccess, respData, reqData) {
        console.log("新手/回归活动合集任务/积分奖励奖励返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let awardData: Array<inf_GetPropItem> = [];
			if(Object.prototype.toString.call(respData) == '[object Object]'){
				let data: inf_GetPropItem = {
					icon: respData['award']["img"],
					name: respData['award']["name"],
					num: respData['award']["num"],
				}
				awardData.push(data);
			}else{
				for (let k in respData) {
					if (Object.prototype.hasOwnProperty.call(respData, k)) {
						let data: inf_GetPropItem = {
							icon: respData[k]["icon"],
							name: respData[k]["name"],
							num: respData[k]["num"],
						}
						awardData.push(data);
					}
				}
			}
            //通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            this.reqActivityCollectionConfig(null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }

    //请求新手/回归活动合集 分享任务完成
    reqShareReward(event) {
        console.log("求新手/回归活动合集 分享任务完成")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_PLAYGAME_SHARE_REWARD,
            body: {
                
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 新手/回归活动合集 分享任务完成返回
    respShareReward(event, isSuccess, respData, reqData) {
        console.log("新手/回归活动合集分享任务完成返回", respData, isSuccess, reqData)
        if (isSuccess) {
            // this.reqActivityCollectionConfig(null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }

    //请求周卡配置
    reqActivityWeekCardConfig(event) {
        console.log("请求周卡配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_WEEKCARD,
            body: {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }


    //周卡配置返回
    respActivityWeekCardConfig(event, isSuccess, respData, reqData) {
        console.log("周卡配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData) || {};
            GCache.Activity.updateWeekCardConf(_activityData);
            EventManager.dispatch(AppEvent.UPDATE_WEEKCARD_CONFIG);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            GCache.Activity.updateWeekCardConf(null);
            EventManager.dispatch(AppEvent.UPDATE_WEEKCARD_CONFIG);
        }
    }

    //请求周卡领奖
    reqRewardActivityWeekCard(event, param) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_REWARD_ACTIVITY_WEEKCARD,
            body: {
                id: param['id']
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 周卡领奖结果返回
    respRewardActivityWeekCard(event, isSuccess, respData, reqData) {
        console.log("周卡领奖结果返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let awardData: Array<inf_GetPropItem> = [];
            let award = respData['award'];
            if (award) {
                let rewardConf = GCache.PropsConf.getPropsInfoById(award['type'] ? award['type'] : 0);
                let rewardIcon = GCache.PropsConf.getPropIconUrlByID(award['type'] ? award['type'] : 0);
                console.log('周卡rewardConf', rewardConf, rewardIcon)
                let data: inf_GetPropItem = {
                    icon: rewardIcon,
                    name: rewardConf["item_name"],
                    num: award["num"],
                }
                awardData.push(data);
                let goodType = parseInt(award['type']);
                let goodNum = parseInt(award['num']);
                if (goodType == GConstants.PropertyType.SILVER_COIN) {
                    let money = GCache.User.getUserMoneyByID(goodType);
                    GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                }
                }
            //通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            // 重新拉取配置
            this.reqActivityWeekCardConfig(null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }

    /** 获取活动中心配置数据 */
    reqAtyCenterConfig(event = null) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_TASK_CONFIG,
            body: {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        console.log("请求活动中心配置sendMsg", sendMsg)
    }

    /**获取活动中心配置数据返回 */
    respAtyCenterConfig(event, isSuccess, respData, reqData) {
        console.log("获取活动中心配置返回", isSuccess, respData, reqData)
        if (isSuccess && respData) {
            GCache.Activity.updateActData(respData)
            let _activity_id = GCache.Activity.checkUserReceiveInToByDesk()
            console.log('添加桌面发奖成立条件', !!_activity_id)
            if (!!_activity_id) {
                this.reqAddDeskAWard(null, _activity_id)
            };
        }
    }

    // 从我的小程序进入
    respAddMyWxAmp(event, isSuccess, respData, reqData) {
        if (isSuccess) {
            GCache.Activity.updateAddMyWxAmp(respData)
        }
    }

    /** 请求添加桌面领奖 */
    reqAddDeskAWard(event, activity_id) {
        let _mark = "123!@#*&908byaa" + activity_id + ClientInfo.PlatFormAppID + GCache.User.getUserMid()
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ADD_DESK_AWARD,
            body: {
                activity_id: activity_id,
                mark: Md5(_mark)
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /** 请求添加桌面领奖返回*/
    respAddDeskAWard(event, isSuccess, respData, reqData) {
        console.log('进入大厅添加应用到桌面奖励返回', isSuccess, respData)
        if (!isSuccess) {
            console.log('进入大厅发奖失败', respData)
            return
        }
        let _add_desk_reward = []
        respData['reward'].forEach(item => {
            _add_desk_reward.push(
                {
                    name: item.name,
                    icon: item.icon,
                    num: item.num,
                }
            )
        })
        PopupController.getInstance().onOpenView("", UIID.GongXiHuoDePrefab, _add_desk_reward)
    }

    //请求牌神令配置
    reqActivityCardGodConfig(event, param) {
        console.log("请求牌神令配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_CARDGOD,
            body: param ? param : {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //牌神令配置返回
    respActivityCardGodConfig(event, isSuccess, respData, reqData) {
        console.log("牌神令配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData?.cfg) || {};
            GCache.Activity.updateCardGodConf(_activityData);
            EventManager.dispatch(AppEvent.UPDATE_CARD_GOD_CONFIG);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            PopupController.getInstance().onCloseView("", UIID.CardGodPrefab)
        }
    }

    //请求牌神令等级奖励
    reqActivityCardGodLevelReward(event, param) {
        console.log("请求牌神令等级奖励")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_CARDGOD_LEVEL_REWARD,
            body: param ? param : {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //牌神令等级奖励返回
    respActivityCardGodLevelReward(event, isSuccess, respData, reqData) {
        console.log("牌神令等级奖励返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let awardData: Array<inf_GetPropItem> = [];
            let award = respData['awards'];
            if (award && award.length) {
                award.forEach(item => {
                    let rewardConf = GCache.PropsConf.getPropsInfoById(item['type'] ? item['type'] : 0);
                    let rewardIcon = GCache.PropsConf.getPropIconUrlByID(item['type'] ? item['type'] : 0);
                    console.log('牌神令rewardConf', rewardConf, rewardIcon)
                    let data: inf_GetPropItem = {
                        icon: rewardIcon,
                        name: rewardConf["item_name"],
                        num: item["num"],
                    }
                    awardData.push(data);
                    let goodType = parseInt(item['type']);
                    if (goodType == GConstants.PropertyType.SILVER_COIN) {
                        let goodNum = parseInt(item['num']);
                        let money = GCache.User.getUserMoneyByID(goodType);
                        GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                    }
                });
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            }
            EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_CONFIG, null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            PopupController.getInstance().onCloseView("", UIID.CardGodPrefab)
        }
    }

    //请求牌神令任务奖励
    reqActivityCardGodTaskReward(event, param) {
        console.log("请求牌神令任务奖励")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_CARDGOD_TASK_REWARD,
            body: param ? param : {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //牌神令任务奖励返回
    respActivityCardGodTaskReward(event, isSuccess, respData, reqData) {
        console.log("牌神令任务奖励返回", respData, isSuccess, reqData)
        if (isSuccess) {
            EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_CONFIG, null);
        }else{
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            PopupController.getInstance().onCloseView("", UIID.CardGodPrefab)
        }
    }

    /**
     * 请求游戏圈好礼配置
     * @param event 
     * @param isOnlyReqConfig: true：只请求配置不申请权限
     */
    reqGiftClub(event, isOnlyReqConfig: boolean = false) {
        console.log("游戏圈好礼请求")
        let body = {}
        if (!Platform.isWindows() && !isOnlyReqConfig) {
            console.log("游戏圈微信")
            Platform.getGameClubData({
                dataTypeList: [{
                    type: 1
                }, {
                    type: 4
                }, {
                    type: 6
                }],
                success: (res) => {
                    console.log("游戏圈success:" + JSON.stringify(res))

                },
                fail: (res) => {
                    console.log("游戏圈fail:", JSON.stringify(res))
                },
                complete: (res) => {
                    console.log("游戏圈complete:" + JSON.stringify(res))
                    if (res['errMsg'] == 'getGameClubData:ok') {
                        body = {
                            encryptedData: res['encryptedData'],
                            iv: res['iv'],
                        }
                    }
                    let sendMsg = {
                        cmd: GlobalCmdHeadPHP.PHP_GIFT_CLUB,
                        body: body,
                    }
                    EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
                }
            })
        } else {
            console.log("游戏圈PC")
            let sendMsg = {
                cmd: GlobalCmdHeadPHP.PHP_GIFT_CLUB,
                body: body,
            }
            EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        }
    }

    //游戏圈好礼返回
    respGiftClub(event, isSuccess, respData, reqData) {
        console.log("游戏圈配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            // GCache.Activity.updateGiftClubData(respData);
            // EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_CLUB, respData);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
        let isAuth = 0;
        if (!Utils.string_isEmpty(reqData["encryptedData"])) {
            isAuth = 1;
        }

        GCache.Activity.updateGiftClubData(respData, isAuth);
        EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_CLUB);
    }


    //请求游戏圈领奖
    reqGiftClubReward(event, type) {
        console.log("游戏圈请求领奖")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_CLUB_REWARD,
            body: {
                type: type
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }


    //请求游戏圈领取奖励返回
    respGiftClubReward(event, isSuccess, respData, reqData) {
        console.log("游戏圈领奖返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let awardData: Array<inf_GetPropItem> = [];
            for (let k in respData) {
                if (Object.prototype.hasOwnProperty.call(respData, k)) {
                    let data: inf_GetPropItem = {
                        icon: respData[k]["icon"],
                        name: respData[k]["name"],
                        num: respData[k]["num"],
                    }
                    awardData.push(data);
                    let goodType = parseInt(respData[k]['type']);
                    let goodNum = parseInt(respData[k]['num']);
                    if (goodType == GConstants.PropertyType.SILVER_COIN) {
                        let money = GCache.User.getUserMoneyByID(goodType);
                        GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                    }
                }
            }
            //通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            this.reqGiftClub(null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                console.log("游戏圈", respData["errorTips"])
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }

    //======================================================直播活动===============================================================
    /**直播活动配置 */
    respLiveactConfig(event, isSuccess, respData, reqData) {
        console.log("直播活动配置",isSuccess, respData)
        GCache.Activity.updateLiveactData(respData);
        EventManager.dispatch(AppEvent.VIEW_LIVEACT_UPDATE, {tag: "refresh"});
    }

    /**直播活动上报结果 */
    respLiveactRecord(event, isSuccess, respData, reqData) {
        console.log("直播活动上报",isSuccess, respData)
        if(isSuccess){
            if(reqData?.type == 2){
                // 上报结束
                this.reqConfig(null,{cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_CONFIG, param: {}}); // 上报成功后刷新活动配置
            }
        }else{
            // 上报活动失败
            let reqNum = Utils.number_valueOf(reqData?.reqNum)
            if(reqNum > 0 && reqNum < 2 && reqData?.type != null && reqData?.time != null){
                ++reqNum;
                this._reportLiveactEvent(reqData?.type, reqData?.time, reqNum)
            }
        }
    }

    /**直播活动领奖 */
    respLiveactReward(event, isSuccess, respData, reqData) {
        console.log("直播活动领奖",isSuccess, respData)
        if(isSuccess){
            this.reqConfig(null,{cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_CONFIG, param: {}}); // 上报成功后刷新活动配置
            if(!Utils.table_isEmpty(respData)){
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, respData);
            }
        }
    }
    /** 监听直播活动 */
    onListenLiveState(event, param){
        if(param["tag"] == "start"){
            // 开始直播
            this._reportLiveactEvent(1,param["time"])
        }else if(param["tag"] == "end"){
            // 结束直播
            this._reportLiveactEvent(2,param["time"])
        }else if(param["tag"] == "updateTime"){
            // 更新直播时间
            GCache.Activity.updateLiveactTime(param["time"]);
        }
    }
    
    // 上报直播数据
    _reportLiveactEvent(type: number, time = null, reqNum = 1){
        console.log("上报直播数据");
        this.reqConfig(null,{cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_RECORD, param: {
            type:type,//1-开启直播 2-结束直播
            time: time || Utils.time(), // 开启/结束直播的时间戳 单位秒
            num: reqNum // 上报次数
        }});
    }

    /**请求指定的配置数据 */
	reqConfig(event, param){
        if(param && param.cmd){
            switch (param.cmd) {
                case GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_CONFIG:
                    // 直播活动，上报上一次未上报结束的消息
                    let result = GCache.Activity.checkLiveactReport();
                    if(result){
                        this._reportLiveactEvent(2,result);
                    }
                    break;
            }
            let sendMsg = {
                cmd: param.cmd,
                body: param.param,
            }
            EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        }
    }

    // 检查直播活动，上报上一次未上报结束的消息
    onCheckLiveActivityState(){
        let result = GCache.Activity.checkLiveactReport();
        if(result){
            this._reportLiveactEvent(2,result);
        }
    }
    //======================================================直播活动===============================================================

    //请求新游体验礼包
    reqGiftVisitor(event) {
        console.log("新游体验请求")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_VISITOR,
            body: null,
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //新游体验配置返回
    respGiftVisitor(event, isSuccess, respData, reqData) {
        console.log("新游体验配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            GCache.Activity.updateGiftVisitorData(respData);
            EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_VISITOR, respData);
        } else {
            GCache.Activity.updateGiftVisitorData({});
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            EventManager.dispatch(AppEvent.ACTIVITY_UPDATE_VISITOR, respData);
        }
    }

    //请求新游体验奖励
    reqGiftVisitorReward(event, region: number) {
        console.log("新游体验请求奖励", region)
        if (region <= 0) {
            return
        }
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_VISITOR_REWARD,
            body: {
                region: region,
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //新游体验奖励返回
    respGiftVisitorReward(event, isSuccess, respData, reqData) {
        console.log("新游体验返回", respData, isSuccess, reqData)
        if (isSuccess) {
            let awardData: Array<inf_GetPropItem> = [];
            for (let k in respData) {
                if (Object.prototype.hasOwnProperty.call(respData, k)) {
                    let data: inf_GetPropItem = {
                        icon: respData[k]["icon"],
                        name: respData[k]["name"],
                        num: respData[k]["num"],
                    }
                    awardData.push(data);
                    let goodType = parseInt(respData[k]['type']);
                    let goodNum = parseInt(respData[k]['num']);
                    if (goodType == GConstants.PropertyType.SILVER_COIN) {
                        let money = GCache.User.getUserMoneyByID(goodType);
                        GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                    }
                }
            }
            //通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            this.reqGiftVisitor(null);
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                console.log("新游体验", respData["errorTips"])
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }


    //请求新游体验完成任务
    reqGiftVisitorComplete(event, region: number) {
        console.log("新游体验请求完成任务", region)
        if (region <= 0) {
            return
        }
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GIFT_VISITOR_COMPLETE,
            body: {
                region: region,
            },
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        console.log("新游体验请求完成任务1发完", region)
    }

    //新游体验完成任务返回
    respGiftVisitorComplete(event, isSuccess, respData, reqData) {
        console.log("新游体验完成任务返回", respData, isSuccess, reqData, reqData["region"])
        if (isSuccess) {
            let region = GCache.User.getCompleteTaskReqData()
            if (region <= 0) {
                console.log("新游体验", region, '重复')
                return;
            } else {
                GCache.User.delCompleteTaskReqData()
                console.log("新游体验完成任务返回,删除:", region)
            }
            console.log("新游体验完成任务返回")
            this.reqGiftVisitor(null)
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
                console.log("新游体验", respData["errorTips"])
            }
        }
    }

    //请求存钱罐配置
    reqActivityPiggBankConfig(event, param) {
        console.log("请求存钱罐配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_PIGGYBANK_CONFIG,
            body: param ? param : {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //存钱罐配置返回
    respActivityPiggBankConfig(event, isSuccess, respData, reqData) {
        console.log("存钱罐配置返回", respData, isSuccess, reqData);
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData?.cfg) || {};
            GCache.Activity.updatePiggyBankConf(_activityData);
            EventManager.dispatch(AppEvent.UPDATE_PIGGY_BANK_CONFIG);
        }else{
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] });
            }
            PopupController.getInstance().onCloseView("", UIID.PiggyBankPrefab);
        }
    }

    //请求对局宝箱配置
    reqActivityGameBoxConfig(event) {
        console.log("请求对局宝箱配置")
        let level = GCache?.Desk?.getCurLevelID();
        if (!level) {
            let data = GCache.SelectGame.getLastIntoRoomData()
            if (data && data.level) {
                level = data.level;
            }
        }
        let game_id = GCache.SelectGame.getCurGameId();
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GAME_BOX_CONF,
            body: {game_id, level},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //对局宝箱配置返回
    respActivityGameBoxConfig(event, isSuccess, respData, reqData) {
        console.log("对局宝箱配置返回", respData, isSuccess, reqData);
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData?.cfg) || {};
            GCache.Activity.updateGameBoxConf(_activityData);
        }else{
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] });
            }
        }
    }

    /**
    * 打开指定的活动页面
    * @param event
    * @param param
    */
    onOpenActivityView(event, param){
        if(param && param["module"]){
            if(param["module"] == "PiggyBankPrefab"){
                // 打开存钱罐活动
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.PiggyBankPrefab);  // 横屏游戏调用
            }else if(param["module"] == "MallPrefab"){
                // 打开商城
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.MallPrefab);// 横屏游戏调用
            }
        }
    }

    //请求免费奖励配置
    reqActivityFreeRewardConfig(event) {
        console.log("请求免费奖励配置")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_FREE_REWARD_CONF,
            body: {},
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //免费奖励配置返回
    respActivityFreeRewardConfig(event, isSuccess, respData, reqData) {
        console.log("免费奖励配置返回", respData, isSuccess, reqData);
        if (isSuccess) {
            let _activityData = Utils.table_verify(respData?.cfg) || {};
            GCache.Activity.updateFreeRewardConf(_activityData);
        }else{
            this.showErrorToast(respData);
            PopupController.getInstance().onCloseView("", UIID.FreeRewardPrefab);
        }
    }

     //请求免费奖励
     reqActivityFreeRewardReward(event, data) {
        console.log("请求免费奖励")
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_FREE_REWARD_REWARD,
            body: data,
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    //免费奖励返回
    respActivityFreeRewardReward(event, isSuccess, respData, reqData) {
        console.log("免费奖励返回", respData, isSuccess, reqData);
        if (isSuccess) {
            this.showRewardView(respData);
        } else {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "数据错误" });
            PopupController.getInstance().onCloseView("", UIID.FreeRewardPrefab);
        }
    }

    /**房间内活动入口开关 */
    onGameActivitySwitch(event, isSuccess, respData, reqData) {
        if(isSuccess && respData && respData["is_open"] != null){
            GameSwitchConf.GameActivitySwitch = Utils.number_valueOf(respData["is_open"]) == 1
        }
    }

    onSuperPayActivity(event, isSuccess, respData, reqData) {
        if(isSuccess && respData.cfg){
            GCache.Activity.updateSuperPayConf(respData.cfg);
        }else{
            GCache.Activity.updateSuperPayConf(null);
        }
    }

    onSuperPayReward(event, isSuccess, respData, reqData) {
        if(isSuccess && respData?.awards){
            // this.reqConfig(event,{ cmd: GlobalCmdHeadPHP.PHP_SUPER_PAY_ACTIVITY, param: {}})
            GCache.Activity.rewardSuperPayConf(reqData["gift_id"],null)
            let awardData: Array<inf_GetPropItem> = [];
            let rewardConf = GCache.PropsConf.getPropsInfoById(respData?.awards['type'] ? respData?.awards['type'] : 0);
            let rewardIcon = GCache.PropsConf.getPropIconUrlByID(respData?.awards['type'] ? respData?.awards['type'] : 0);
            let data: inf_GetPropItem = {
                icon: rewardIcon,
                name: rewardConf["item_name"],
                num: respData?.awards.num,
            }
            awardData.push(data);
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, awardData);

        }else{
            // 领取失败
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "奖励领取失败，请稍后再试" });
        }
    }
}