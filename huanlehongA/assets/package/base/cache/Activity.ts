/**
 * Name = Activity
 * URL = db://assets/cache/Activity.ts
 * Time = Mon May 23 2022 10:54:59 GMT+0800 (中国标准时间)
 * Author = xueya
 * 活动数据缓存
 */

import { ClientInfo } from "../../../config/ClientInfo";
import { GameSwitchConf } from "../../../config/GameConfig";
import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { GConstants, StoreKey } from "../config/GameConstant";
import { Encrypt } from "../framework/crypto/Encrypto";
import { CountTime } from '../framework/extend/CountTime';
import { in_SuperPayConfig } from "../framework/InterfaceDefines";
import { LocalStorage } from "../framework/LocalStorage";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { Platform } from "../platform/Platform";
import { GlobalCmdHeadPHP } from "../proj/gnet/GlobalCmd";
import { GCache } from "./GCache";
import { User } from "./User";


export class Activity extends BaseCache {
	/** 用户类 */
	private __User: User = null;
	//新手福利活动
	_newPlayerActivityConfig = null;
	//新手福利活动数据(main)
	_newPlayerActivityMain = null;
	//限时折扣
	_holidaysGiftPackage = null;
	//签到数据
	_signinData = null;
	_continueAwardDay = null;
    //限时折扣
    _discountGiftData = null;

	//签到活动数据
	_signGiftData = null;

	//今日奖品
	_signTodayGift = null;

	//银币大派送数据
    _largeDeliveryData = null;
    //银币大派送邀请列表数据
    _largeDeliveryInviteList = null;

	//首充礼包数据
    _firstPayData = null;

    //幸运红包
    _giftRedBag = null;

    //幸运转盘配置
    _turnTableData = null;

    //幸运银币活动数据
    _lucklySilverData = null;

    //摇钱树活动数据
    _cashCowData = null;

    //新人/回归活动合集数据
    _activityCollection = null;

	// 活动中心活动配置
    _atyList = null;

    //周卡数据
    _weekCardData = null;

    //牌神令数据
    _cardGodData = null;

	_sign_day = 0;  // 签到日期 0：非补签  1-7：周一-周日

    //游戏圈活动配置
    _giftClub = null;
    //游戏圈是否被授权 0 未被授权 1 已授权
    _giftClubAuth = 0;

    /**直播活动 */
    _liveactData = null;

    //新游体验
    _giftVisitor = null;

    //存钱罐数据
    _piggyBankData = null;

    //对局宝箱数据
    _gameBoxData = null;

    //免费奖励数据
    _freeRewardData = null;

    /**超级狂欢支付配置 */
    _suprePayData:in_SuperPayConfig = null;
    
	//实例化
	constructor(superClass) {
		super("Activity");
		this.__User = superClass;
	};


	/**********************************************广场 start***************************************************/
    /**
     * 更新广场红点
     * @param _type 活动类型GConstants.RedDotConf
     * @param hasRed： true：有红点
     */
    updateSquareRedDot(_type: string, hasRed: boolean) {
        let allData = GCache.SquareData.getData()
        for (let j = 0; j < allData?.length || 0; j++) {
            let tempData = allData[j]
            for (let i = 0; i < tempData.list?.length || 0; i++) {
                let data = tempData.list[i]
                if (_type == GConstants.ActivityIDMap[data?.act_id]) {
                    let status = data.status;
                    data.status = hasRed ? 1 : 0;
                    if (this._checkActivityRemove(data)){
                        // 删除不能显示的活动
                        tempData.list.splice(i, 1)
                        tempData.list.sort((a, b) => a.sort - b.sort);
                        EventManager.dispatch(AppEvent.NOTIFY_UPDATE_RED_DOT, _type, data.status, true)
                    }else if (status != data.status) {
                        if (data.status == 1){
                            data.sort = (data.sort + 100) % 100 - 100
                        }else{
                            data.sort = data.sort % 100 + 100
                        }
                        tempData.list.sort((a, b) => a.sort - b.sort);
                        // 红点有更新，通知业务刷新红点
                        EventManager.dispatch(AppEvent.NOTIFY_UPDATE_RED_DOT, _type, data.status)
                    }
                    return;
                }
            }
        }
    }

    /**
     * 检查活动是否需要移除
     * @param id 
     * @returns 
     */
    _checkActivityRemove(data){
        let remove = false
        if(data && data.act_id != null){
            let id = data?.act_id
            if (GConstants.ActivityIDMap[id] == GConstants.RedDotConf.FirstPay) {
                // 首充
                if (!this.canShowFirstPay()) {
                    // 首充配置为空，隐藏入口
                    remove = true
                }
            } else if (GConstants.ActivityIDMap[id] == GConstants.RedDotConf.AddToProgram) {
                // 添加小程序（奖励已领取）
                if (data.status == 0) {
                    remove = true
                }
            } else if (GConstants.ActivityIDMap[id] == GConstants.RedDotConf.AddToDesk) {
                // 添加桌面（奖励已领取）
                if (data.status == 1) {
                    remove = true
                }
            } else if (GConstants.ActivityIDMap[id] == GConstants.RedDotConf.Kefugift) {
                // 订阅客服（奖励已领取）
                if (data.status == 1) {
                    remove = true
                }
            }else if (GConstants.ActivityIDMap[id] == GConstants.RedDotConf.GiftVisitor) {
                // 新游体验活动（没有新的游戏可体验，且奖励领完）
                if (!Utils.table_isEmpty(this._giftVisitor) && this.hasRewarded(GConstants.RedDotConf.GiftVisitor)) {                 
                    // 新游奖励：已领取当日全部奖励
                    remove = true
                }
            }else if (GConstants.ActivityIDMap[id] == GConstants.RedDotConf.SuperPayGift) {
                // 超级疯狂充值活动
                if(this._suprePayData){
                    if(this._suprePayData?.gifts?.length > 0){
                        // 有活动数据
                    }else{
                        // 没有活动数据
                        remove = true;
                    }
                }
            }
        }
        return remove
    }

    /**检查广场活动是否有红点 */
    getSquareRedDotByTpye(_type: string) {
        let data = GCache.SquareData.getData()
        for (let j = 0; j < data?.length || 0; j++) {
            let tempData = data[j]
            for (let i = 0; i < tempData.list?.length || 0; i++) {
                if (_type == GConstants.ActivityIDMap[tempData.list[i]?.act_id]) {
                    return tempData.list[i].status == 1;
                }
            }
        }
    }

    /**检查广场各活动配置 */
    checkSquareDataConf(){
        for (let j = 0; j < GCache.SquareData.getData()?.length || 0; j++) {
            let removeIdex = []
            let tempData = GCache.SquareData.getData()[j]
            for (let i = 0; i < tempData.list?.length || 0; i++) {
                this._checkActivityRedDot(tempData.list[i].act_id, tempData.list[i])
                let remove = this._checkActivityRemove(tempData.list[i])
                if (remove){
                    removeIdex.push(tempData.list[i].act_id)
                }
            }
            // 删除不能显示的活动
            for (let i = 0; i < removeIdex.length; i++) {
                tempData.list = tempData.list.filter(item => Number(item.act_id) != Number(removeIdex[i]));
            }
            // 排序
            tempData.list.sort((a, b) => a.sort - b.sort);
        }
		// 通知大厅渲染
		EventManager.dispatch(AppEvent.NOTIFY_HALL_SQUARE)
    }

    /**检查活动红点 */
    _checkActivityRedDot(act_id, data) {
        data.status = data.status || 0
        if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.LargeDelivery) {
            // 银币大派送
            if (Utils.table_isEmpty(this.getGiftLargeDeliveryConf())) {
                if (!this.__User.getTodayLocalRecord("hasOpenLargeDelivery", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                }
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.LargeDelivery)
                data.status = hasRed ? 1 : 0;
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.Sign) {
            // 已签到，隐藏入口
            if (!this.signCanShow()) {
                // 入口不可见，从列表中删除数据
                // remove = true
                data.status = 0;
                // data.sort = data.sort % 100 + 100
            }else{
                data.status = 1;
                // data.sort = (data.sort +100) % 100 - 100
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.FirstPay) {
            // 首充
            if (this._firstPayData == null) {
                // 获取首充配置
                EventManager.dispatch(AppEvent.NET_REQ_FIRST_PAY_CONFIG);
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.AddToDesk) {
            // 请求添加到桌面活动配置 
            if(this._atyList?.list && !Utils.table_isEmpty(this._atyList.list)){
                for(let i = 0, len = this._atyList?.list.length; i < len; i++ ){
                    if(this._atyList.list[i].act_type == "desktocoin"){
                        data.status = this._atyList.list[i].status;
                        break;
                    }
                }
            }
            // if (data.status == 1) {
            //     // 添加桌面：已领取奖励，排序序号+100
            //     data.sort = data.sort % 100 + 100
            // }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.Kefugift) {
            // 订阅客服
            if(this._atyList?.list && !Utils.table_isEmpty(this._atyList.list)){
                for(let i = 0, len = this._atyList?.list.length; i < len; i++ ){
                    if(this._atyList.list[i].act_type == "kefugift"){
                        data.status = this._atyList.list[i].status;
                        break;
                    }
                }
            }
            // if (data.status == 1) {
            //     // 订阅客服：已领取奖励，排序序号+100
            //     data.sort = data.sort % 100 + 100
            // }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.AddToProgram) {
            // 已领奖励时，php接口不返回数据
            // if (data.status == 0) {
            //     // 从我的小程序进入：已领取奖励，排序序号+100
            //     data.sort = data.sort % 100 + 100
            // }
            data.status = 1;
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.Holiday) {
            //折扣礼包
            if (!Utils.table_isEmpty(this._discountGiftData)) {
                if (!this.hasRedDot(GConstants.RedDotConf.Holiday)) {
                    // 折扣礼包：已领取（购买）所有奖励，排序序号+100
                    data.sort = data.sort % 100 + 100
                }
            } else {
                if (data.status == 0) {
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE);
                }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.GiftRedBag) {
            //幸运红包
            if (!Utils.table_isEmpty(this._giftRedBag)) {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.GiftRedBag)
                data.status = hasRed ? 1 : 0;
            } else {
                if (data.status == 0) {
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG);
                }
            }
            // if (!this.canRedBagShow()) {
            //     // // 入口不可见，从列表中删除数据
            //     // remove = true
            //     // 幸运红包：已领取所有分享红包，排序序号+100
            //     data.sort = data.sort % 100 + 100
            // }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.Turntable) {
            //幸运转盘
            if (!Utils.table_isEmpty(this._turnTableData)) {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.Turntable)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.Turntable)) {
                //     // 幸运转盘：已领取奖励，排序序号+100
                //     data.sort = data.sort % 100 + 100
                // }
            } else {
                if (data.status == 0) {
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_TURN_TABLE_CONFIG);
                }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityCollectionNew) {
            // 活动合集
            if (Utils.table_isEmpty(this.getActivityCollectionConf())) {
                if (!this.__User.getTodayLocalRecord("hasOpenActivityCollectionNew", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                    EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
                }else{
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
                }
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.ActivityCollectionNew)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.ActivityCollectionNew)) {
                //     data.sort = data.sort % 100 + 100
                // }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityCollectionReturn) {
            // 活动合集
            if (Utils.table_isEmpty(this.getActivityCollectionConf())) {
                if (!this.__User.getTodayLocalRecord("hasOpenActivityCollectionReturn", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                }else{
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
                }
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.ActivityCollectionReturn)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.ActivityCollectionReturn)) {
                //     data.sort = data.sort % 100 + 100
                // }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityWeekCard) {
            // 周卡活动
            if (Utils.table_isEmpty(this.getWeekCardConf())) {
                if (!this.__User.getTodayLocalRecord("hasOpenWeekCard", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                }else{
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_WEEKCARD_CONFIG);
                }
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.ActivityWeekCard)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.ActivityWeekCard)) {
                //     data.sort = data.sort % 100 + 100
                // }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityCashCow) {
            // 摇钱树
            if (Utils.table_isEmpty(this.getCashCowConf())) {
                if (!this.__User.getTodayLocalRecord("hasOpenCashCow", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                }else{
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_CASH_COW_CONFIG);
                }
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.ActivityCashCow)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.ActivityCashCow)) {
                //     data.sort = data.sort % 100 + 100
                // }
            }
        }  else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityLucklySilver) {
            // 幸运银币
            if (Utils.table_isEmpty(this.getLucklySilverConf())) {
                if (!this.__User.getTodayLocalRecord("hasOpenLucklySilver", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                }else{
                    // 通知刷新配置
                    EventManager.dispatch(AppEvent.NET_REQ_LUCKLY_SILVER_CONFIG);
                }
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.ActivityLucklySilver)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.ActivityLucklySilver)) {
                //     data.sort = data.sort % 100 + 100
                // }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityLiveact) {
            // 直播活动
            if(this._liveactData == null){
                EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_CONFIG, param: {}}); 
            }else{
                let hasRed = this.hasRedDot(GConstants.RedDotConf.ActivityLiveact)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.ActivityLiveact)) {
                //     // 已领取所有奖励，排序序号+100
                //     data.sort = data.sort % 100 + 100
                // }
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.ActivityCardGod) {
            // 牌神令
            if (!this.__User.getTodayLocalRecord("hasOpenCardGod", false)) {
                // 今日首次打开，默认显示红点
                data.status = 1;
            }else{
                // 通知刷新配置
                EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_CONFIG);
            }
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.GiftClub) {
            if (Utils.table_isEmpty(this._giftClub)) {
                if (!this.__User.getTodayLocalRecord("hasOpenClub", false)) {
                    // 今日首次打开，默认显示红点
                    data.status = 1;
                }
                this._checkGiftClubConf(data.status == 0)
            } else {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.GiftClub)
                data.status = hasRed ? 1 : 0;
                // if (this.hasRewarded(GConstants.RedDotConf.GiftClub)) {
                //     // 游戏圈好礼：已领取所有奖励，排序序号+100
                //     data.sort = data.sort % 100 + 100
                // }
            }
        }else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.GiftVisitor) {
            //新游体验
            if (!Utils.table_isEmpty(this._giftVisitor)) {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.GiftVisitor)
                data.status = hasRed ? 1 : 0;
                if (this.hasRewarded(GConstants.RedDotConf.GiftVisitor)) {
                    // 新游奖励：已领取当日全部奖励，排序序号+100
                    data.sort = data.sort % 100 + 100
                }
            }
            this._checkGiftVisitorData()
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.PiggyBank) {
            // 存钱罐
            if (!this.__User.getTodayLocalRecord("hasOpenPiggyBank", false)) {
                // 今日首次打开，默认显示红点
                data.status = 1;
            }
            EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG);
        } else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.FreeReward) {
            //免费奖励
            if (!Utils.table_isEmpty(this._freeRewardData)) {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.FreeReward)
                data.status = hasRed ? 1 : 0;
            } else {
                if (data.status == 0) {
                    EventManager.dispatch(AppEvent.NET_REQ_FREE_REWARD_CONFIG);
                }
            }
        }else if (GConstants.ActivityIDMap[act_id] == GConstants.RedDotConf.SuperPayGift) {
            //疯狂礼包
            if (!Utils.table_isEmpty(this._suprePayData)) {
                let hasRed = this.hasRedDot(GConstants.RedDotConf.SuperPayGift)
                data.status = hasRed ? 1 : 0;
            } else {
                if (data.status == 0) {
                    EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_SUPER_PAY_ACTIVITY, param: {}}); 
                }
            }
        } 
        // if (data.status == 1){
        //     data.sort = (data.sort + 100) % 100 - 100
        // }
    }

    /**
     * 检查活动是否可见
     * @param _type 活动类型GConstants.RedDotConf
     * @returns 
     */
    canShow(_type: string) {
        let result = false;
        let allData = GCache.SquareData.getData()
        for (let j = 0; j < allData?.length || 0; j++) {
            let tempData = allData[j]
            for (let i = 0; i < tempData.list?.length || 0; i++) {
                let data = tempData.list[i]
                if (GConstants.ActivityIDMap[data.act_id] == _type ) {
                    result = true;
                    return result
                }
            }
        }
        return result
    }

    /**
     * 检查活动是否有红点
     * @param _type 活动类型
     * @returns 
     */
    hasRedDot(_type: string) {
        switch (_type) {
            case GConstants.RedDotConf.LargeDelivery: // 银币大派送
                if (this._largeDeliveryData) {
                    return this._largeDeliveryData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.Holiday: // 折扣礼包
                if (this._discountGiftData) {
                    return this._discountGiftData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.FirstPay: // 首充礼包
                if (this._firstPayData) {
                    return this._firstPayData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.Sign: // 签到
                return this.signCanShow();
                break;
            case GConstants.RedDotConf.GiftRedBag: // 幸运红包
                if (this._giftRedBag) {
                    return this._giftRedBag?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.Turntable: // 幸运转盘
                if (this._turnTableData) {
                    return this._turnTableData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.ActivityLucklySilver: // 幸运银币
                if (this._lucklySilverData) {
                    return this._lucklySilverData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.ActivityCashCow: // 摇钱树
                if (this._cashCowData) {
                    return this._cashCowData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.ActivityWeekCard: // 周卡
                if (this._weekCardData) {
                    return this._weekCardData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.ActivityLiveact: // 直播活动
                if (this._liveactData) {
                    return this._liveactData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.ActivityCardGod: // 牌神令
                if (this._cardGodData) {
                    return this._cardGodData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.GiftClub: // 游戏圈
                if (this._giftClub) {
                    return this._giftClub?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.GiftVisitor: //新游体验
                if (this._giftVisitor) {
                    return this._giftVisitor?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.PiggyBank: // 存钱罐
                if (this._piggyBankData) {
                    return this._piggyBankData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break;
            case GConstants.RedDotConf.FreeReward: //免费奖励
                if (this._freeRewardData) {
                    return this._freeRewardData?.checkRedFun();
                } else {
                    return this.getSquareRedDotByTpye(_type);
                }
                break
            case GConstants.RedDotConf.SuperPayGift: // 疯狂礼包
                if (this._suprePayData) {
                    return this._suprePayData.checkRedFun();
                }
                break;
            default:
                return this.getSquareRedDotByTpye(_type);
                break;
        }
    }

    /**
     * 奖励是否已经全部领取完成
     * @param _type 活动类型
     * @returns false：所有奖励都已领取完成
     */
    hasRewarded(_type: string) {
        switch (_type) {
            case GConstants.RedDotConf.LargeDelivery: // 银币大派送
                return this._largeDeliveryData?.hasRewarded()
                break;
            case GConstants.RedDotConf.Turntable: // 幸运转盘
                return this._turnTableData?.hasRewarded()
            case GConstants.RedDotConf.GiftClub: // 游戏圈好礼
                return this._giftClub?.hasRewarded()
                break;
            case GConstants.RedDotConf.ActivityLiveact: // 直播活动
                return this._liveactData?.hasRewarded()
                break;
            case GConstants.RedDotConf.ActivityWeekCard: // 周卡
                return this._weekCardData?.hasRewarded()
                break;
            case GConstants.RedDotConf.ActivityCardGod: // 牌神令
                return this._cardGodData?.hasRewarded()
                break;
            case GConstants.RedDotConf.GiftVisitor: // 新游体验
                return this._giftVisitor?.hasRewarded();
                break;
            case GConstants.RedDotConf.FreeReward: // 新游体验
                return this._freeRewardData?.hasRewarded();
                break;
            default:
                return false;
                break;
        }
    }

    /**
     * 是否可领取奖励
     * @param _type 活动类型
     * @returns false：当前没有可领取的奖励
     */
    canReward(_type: string) {
        switch (_type) {
            case GConstants.RedDotConf.LargeDelivery: // 银币大派送
                return this._largeDeliveryData?.canReward()
                break;
            case GConstants.RedDotConf.ActivityWeekCard: // 周卡
                return this._weekCardData?.canReward();
                break;
            case GConstants.RedDotConf.ActivityLiveact: // 直播活动
                return this._liveactData?.canReward();
                break;
            case GConstants.RedDotConf.ActivityCardGod: // 牌神令
                return this._cardGodData?.canReward();
                break;
            case GConstants.RedDotConf.GiftVisitor: // 新游体验
                return this._giftVisitor?.canReward();
                break;
            case GConstants.RedDotConf.PiggyBank: // 存钱罐
                return this._piggyBankData?.canReward();
            case GConstants.RedDotConf.FreeReward: // 免费奖励
                return this._freeRewardData?.canReward();
            default:
                return false;
                break;
        }
    }

	/**********************************************广场 end***************************************************/

	/*********************************************活动中心配置(福利中心)****************************************************/
    updateActData(body) {
        this._atyList = {
            list: body.activity.sort((a, b) => { return Number(b.sort) - Number(a.sort) }) || [],
            _allowShareTime: 0
        }
        this.print("添加桌面----- this._atyList", this._atyList)
    }
    
    getActData() {
        return this._atyList
    }

    /**检测用户是否可领取桌面进入大厅的奖励 */
    checkUserReceiveInToByDesk() {
        let activity_id = ""
        let referrerInfo = GCache.WxShareData.getShareDataByType(GConstants.ShareType.ADDTODESK)
        GCache.WxShareData.updateShareStatus(GConstants.ShareType.ADDTODESK, 0);
        if (Utils.table_isEmpty(this._atyList?.list) || Utils.table_isEmpty(referrerInfo)) {
            return
        }
        this.print("添加桌面----- referrerInfo", referrerInfo, this._atyList)
        this.print("添加桌面----- referrerInfo------------1")
        for (let index = 0; index < this._atyList.list.length; index++) {
            const item = this._atyList.list[index];
            this.print("添加桌面----- referrerInfo------------item=", item)
            if (item['is_jump']) {
                let _jumpData = Encrypt.JsonDecode(item['jump_code']) || {}
                let _jumpCmd = Number(_jumpData['cmd']) || 0
                let mallScene = _jumpData['tag'] || 0
                // 存 删 查 key
                let key = Utils.string_format(StoreKey.USER_REWARD_BY_DESK, this.__User.getUserMid());
                this.print("添加桌面----- referrerInfo------------key=", key)
                this.print("添加桌面----- referrerInfo------------_jumpCmd=", _jumpCmd, " mallScene=", mallScene)
                if (_jumpCmd == GConstants.JumpViewConf.POS_ACT_DESK_SIGN_POS_ACT_SPECIALGIFT
                    && mallScene == GConstants.JumpViewConf.POS_ACT_DESK_TAG) {
                    if (Platform.isWXPlatform()) {
                        if (Number(referrerInfo['scene']) == GConstants.AppLunchScene["1023"]) {
                            this.print('添加桌面-----从添加桌面进入了:', referrerInfo['scene'], this.__User.getUserMid())
                            // 判断时间是否允许领 允许从本地删除
                            let allowShareTime = Number(item['limit_time']) * 24 * 60 * 60
                            let startTime = new CountTime();
                            if (this._atyList._allowShareTime - Utils.time() > allowShareTime) {
                                LocalStorage.remove(key)
                                startTime.Stop(); // 关闭计时
                            }
                            let _uid = LocalStorage.get(key, 0)
                            // 不存在就去发奖
                            if (!_uid) {
                                activity_id = item['activity_id']
                                // 发奖之后开始计时
                                startTime.StartTime = 0;
                                startTime.Start();
                                this._atyList._allowShareTime = startTime.StartTime
                                LocalStorage.set(key, this.__User.getUserMid());
                                console.log('添加桌面-----终止循环，', index)
                                break;
                            }
                        }
                    } else {
                        let key = Utils.string_format(StoreKey.USER_REWARD_BY_DESK, this.__User.getUserMid());
                        let _uid = LocalStorage.get(key, 0)
                        // 不存在就去发奖
                        if (!_uid) {
                            activity_id = item['activity_id']
                            let key_uid = Utils.string_format(StoreKey.USER_REWARD_BY_DESK, this.__User.getUserMid())
                            LocalStorage.set(key_uid, this.__User.getUserMid()); // 缓存第一次领奖成功的uid
                            console.log('添加桌面-----终止循环', index)
                            break;
                        }
                    }
                }
            }
        }
        return activity_id
    }
    /*********************************************添加到桌面 end****************************************************/

    /*********************************************添加到我的小程序 start****************************************************/
    updateAddMyWxAmp(body) {
        body = Utils.table_verify(body)
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.AddToProgram, false)
    }

    /*********************************************添加到我的小程序 end****************************************************/

	//更新新手福利活动配置
	updateNewPlayerActivityCfg(body) {
		let imgCFG = {
			["helpBtn"]: "",  // 帮助按钮
			["closeBtn"]: "", // 关闭按钮
			["oldBg"]: "", // 邀请页背景
			["copyBtn"]: "", // 复制邀请码按钮
			["shareBtn"]: "", // 分享按钮
			["goFillBtn"]: "", // 去填码按钮
			["newBg"]: "", // 新人页背景图
			["getBtn"]: "", // 领奖按钮
			["goShareBtn"]: "", // 去分享按钮
			["itemBtn"]: "",  // 奖励背景
			["seletImg"]: "", // 触发时的奖励框上的闪光框
			["bubble"]: "",  // 气泡
			["TipsViewBg"]: "",   // 提示 规则页背景

			// 进度条
			["progress1"]: "",  // 第一个进度条未达到时的图片
			["progress2"]: "",  // 中间进度条未达到时的图片
			["progress3"]: "",  // 最后一个进度条未达到时的图片
			["progress_acheive1"]: "",  // 第一个进度条达到时的图片
			["progress_acheive2"]: "",  // 中间进度条达到时的图片
			["progress_acheive3"]: "",  // 最后一个进度条达到时的图片
		}
		body = Utils.table_verify(body)

		if (body["imageCfg"]) {
			for (let key in body["imageCfg"]) {
				if (Object.prototype.hasOwnProperty.call(body["imageCfg"], key)) {
					let value = body["imageCfg"][key];
					imgCFG[key] = value;
				}
			}
		}
		this._newPlayerActivityConfig = {
			status: body["status"],
			oldUserDouble: body["oldUserDouble"],
			oldDayPopNum: body["oldDayPopNum"],
			oldWeekPopNum: body["oldWeekPopNum"],
			NewPopNum: body["NewPopNum"],
			baseIcon: body["baseIcon"],
			firstIcon: body["firstIcon"],
			rule: body["rule"],
			newRule: body["newRule"],
			hallTip: body["hallTip"],
			newUserTip: body["newUserTip"],
			shareTip: body["shareTip"],
			inviteTip: body["inviteTip"],
			imageCfg: imgCFG,
			effectiveDate: body["effectiveDate"],
			id: body["id"],
			edit_time: body["edit_time"],
			sdate: body["sdate"],
			edate: body["edate"],
			userType: body["userType"],  // 2是新用户 1是老用户
		}
		/**
		 * "status": 1,
		"oldUserDouble": "1.2",
		"oldDayPopNum": 5,
		"oldWeekPopNum": 5,
		"NewPopNum": 5,
		"baseIcon": "",
		"firstIcon": "https://dfqppic.266.com/dfqp/pic/shop/ixoc4d7p.png",
		"rule": "1.每个用户进入活动页面可以生成自己的分享码，复制给新用户，新用户注册后在活动页面输入分享码，即可领取分享礼
		2. 新用户输入分享码， 并玩牌3局后， 老用户即可领取相应奖励
		3. 被邀请的对象必须是： 新注册玩家。 每人最多邀请10位好友
		4. 系统会对被邀请者做判断， 如被邀者领取不到奖励， 则说明他不符合条件 ",
		"newRule ":"
		2. 新用户输入分享码， 并玩牌3局后， 老用户即可领取相应奖励
		3. 被邀请的对象必须是： 新注册玩家。 每人最多邀请10位好友
		4. 系统会对被邀请者做判断， 如被邀者领取不到奖励， 则说明他不符合条件 ","
		hallTip ":"
		最高送6W银币 ","
		newUserTip ":"
		价\ n值\ n6\ n万\ n银\ n币 ","
		shareTip ":"
		价\ n值\ n6\ n万\ n银\ n币 ","
		inviteTip ":"#
		n邀请# s24# cffe62e 30# n天以上未登录的朋友， 可获# s24# cffe62e 2# n倍奖励 ","
		imageCfg ":{"
			helpBtn ":"
			","
			closeBtn ":"
			","
			oldBg ":"https: //dfqppic.266.com/dfqp/pic/shop/txxvlec0.png",
			"copyBtn":"",
			"shareBtn":"",
			"goFillBtn":"",
			"newBg":"https://dfqppic.266.com/dfqp/pic/shop/3bx1gu0s.png",
			"getBtn":"",
			"goShareBtn":"",
			"itemBtn":"",
			"seletImg":"",
			"descBubble":"",
			"goldTextBtn":"",
			"TipsViewBg":"",
			"progress1":"","progress2":"",
			"progress3":"",
			"progress_acheive1":"",
			"progress_acheive2":"",
			"progress_acheive3":""
		},
		"effectiveDate":"2022-05-01 00:00:00 至 2022-05-31 23:59:59",
		"id":1,
		"edit_time":1652783831,
		"sdate":1651334400,
		"edate":1654012799,
		"userType":1
		 */
	}
	//获取新手福利活动配置的某一个值
	getNewPlayerActivityCfgBykey(key: string, del: any = null) {
		if (Utils.isNull(key) || Utils.isNull(this._newPlayerActivityConfig)) {
			return null
		}
		return this._newPlayerActivityConfig[key] || del
	}

	//更新新手活动(main)
	updateNewPlayerActivityMain(body) {
		this._newPlayerActivityMain = body
	}
	//获取新手活动(main)
	getNewPlayerActivityMain() {
		return this._newPlayerActivityMain
	}
	//更新限时折扣礼包
	updateHolidaysGiftPackage(body) {
		body = Utils.table_verify(body)
		if (Utils.isNull(body["giftpack"]) || Utils.isNull(body["sdate"]) || Utils.isNull(body["edate"])) {
			return false
		}
		body["sdate"] = Utils.number_valueOf(body["sdate"])
		body["edate"] = Utils.number_valueOf(body["edate"])
		//保存的key
		let keyArray = [
			"add_time",
			"appid",
			"basemap",
			"buyBtn",
			"edate",
			"edit_time",
			"firstIcon",
			"giftpack", //商品道具
			"id",
			"sdate",   //开始时间
			"sedate",  //结束时间
			"status"
		]
		this._discountGiftData = this.mergeArray(keyArray, body)
		// ios:还未领取当天分享红包时, android: 未购买时显示红点
        // checkHoliday
        this._discountGiftData.checkRedFun = () => {
            let giftpack = this._discountGiftData['giftpack'];
            if (!Utils.table_isEmpty(giftpack)) {
                for (let i in giftpack) {
                    let goodsId = Utils.number_valueOf(giftpack[i].gid, 0)
                    if (goodsId > 0) {
                        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.limitPack, goodsId);

                        let boughtNum = Utils.number_valueOf(giftpack[i]["num"], 0); // 当前已经购买次数
                        let maxNum = Utils.number_valueOf(payData["limitNum"], 0)
                        let isLimit = Utils.number_valueOf(payData['limit_buy_way'], 0);// 限购方式；0：不限购
                        if (isLimit != 0 && boughtNum >= maxNum && maxNum > 0) {
                            // 该商品购买次数已达上限
                        } else {
                            // 不限购或当前还有剩余购买次数
                            return true;
                        }
                    }
                }
            }
            return false;
        }
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.Holiday, this._discountGiftData.checkRedFun())
	}
	/** 获取限时折扣礼包 */
	getHolidaysGiftPackage() {
		return this._discountGiftData
	}
	/** 是否有限时折扣礼包 */
	checkHaveHolidaysGiftPackage(): boolean {
		if (Platform.isCanPay() == false) {
			return false;
		}
		if (this._discountGiftData) {
			if (this._discountGiftData["sdate"] && this._discountGiftData["edate"]) {
				let currowTime = Utils.time();
				if (currowTime >= this._discountGiftData["sdate"] && currowTime < this._discountGiftData["edate"]) {
					return true
				}
			}
		}
		return false;
	}

	/**********************************************签到(signCtr) ***************************************************/
    /** 更新签到数据(服务端下发) */
    updateSigninData(body) {
        body = Utils.table_verify(body)
        console.log('签到 updateSigninData', body)
        if (Utils.isNull(body.today) || Utils.isNull(body.signAward)) {
            return
        }

        body.today = Utils.number_valueOf(body.today);

        for (let k in body.signAward) {
            body.signAward[k].today = body.today;
        }

        this._signinData = body;

        this.print("updateSigninData: ", body);

        this.__User.RedDot.update_signin(this._signinData);
    }

    /** 更新签到数据(成功之后) */
    updateSigninBySuccess(body) {

        body = Utils.table_verify(body)
        console.log('签到成功 updateSigninData', body)
        if (Utils.isNull(this._signinData)) {
            return null;
        }
        let signinDataToday = null;

        let day = 0;
        if(this._sign_day == 0){
            this._signinData.todayStatus = 1; // 已签到
            day = this._signinData.today;
        }else{
            day = this._sign_day;
        }
        
        //更新连续签到数据
        if (!Utils.table_isEmpty(this._signinData.signAward)) {
            let itemData = this._signinData.signAward[day - 1]
            if (!Utils.table_isEmpty(itemData)) {
                itemData.status = 3;
                if(body.video){
                    itemData = this._signinData.signAward[this._signinData.today - 1]
                    itemData.saw_video = 1; // 标记视频领奖了
                }
                signinDataToday = itemData;
            }
        }

        // 更新累计签到数据
        if (Utils.isNotNull(body.ctDay) && body.ctDay > 0) {
            if (!Utils.table_isEmpty(this._signinData.continueAward)) {
                for (let index = 0; index < this._signinData.continueAward.length; index++) {
                    let itemData = this._signinData.continueAward[index]
                    if (!Utils.table_isEmpty(itemData) && itemData.day == body.ctDay) {
                        itemData.status = 1;
                    }
                }
            }
        }

        this.__User.RedDot.update_signin(this._signinData);
        this.updateSquareRedDot(GConstants.RedDotConf.Sign, GCache.RedDot.hasRedDot(GConstants.RedDotConf.Sign))
        return signinDataToday;
    }

    updateContinusAward(body, day: number) {
        let continueAwardToday = null;

        body = Utils.table_verify(body)

        if (Utils.isNull(this._signinData)) {
            return continueAwardToday;
        }

        if (Utils.isNotNull(day) && day > 0) {
            if (!Utils.table_isEmpty(this._signinData.continueAward)) {
                for (let index = 0; index < this._signinData.continueAward.length; index++) {
                    let itemData = this._signinData.continueAward[index]
                    if (!Utils.table_isEmpty(itemData) && itemData.day == day) {
                        itemData.status = 2;
                        continueAwardToday = itemData;
                    }
                }
            }
        }

        this.__User.RedDot.update_signin(this._signinData);
        return continueAwardToday;
    }

    updateSignDay(day: number = 0){
        this._sign_day = day;
    }

    // 有可领取的奖励时，入口可见
    signCanShow() {
        if (Utils.table_isEmpty(this._signinData)) {
            return false;
        }
         
        // 累计签到：(0：不可领取，1：可领取；2：补签；3：已领取)
        if (!Utils.table_isEmpty(this._signinData.signAward)) {
            let itemData = this._signinData.signAward[this._signinData.today - 1]
            if (!Utils.table_isEmpty(itemData)) {
                if(Utils.string_isEmpty(ClientInfo.deviceInfo.adunitId)){
                    if(itemData.status == 1){
                        // 有奖励待领取
                        return true;
                    } 
                } else{
                    if(itemData.status == 1 || (itemData.status == 3 && itemData.saw_video == 0)){
                        // 有奖励待领取
                        return true;
                    }
                }
            }
        }
        
        let falg = false;
        // 连续签到：(0：不可领取，1：可领取；2：已领取) 
        let continueAward = this._signinData.continueAward
        if (!Utils.table_isEmpty(continueAward)) {
            for (let index = 0; index < continueAward.length; index++) {
                let itemData = continueAward[index]
                if (!Utils.table_isEmpty(itemData) && itemData.status == 1) {
                    // 有奖励待领取
                    falg = true;
                    break;
                }
            }
        }
        return falg;
    }

    /**
     * 领取连续签到奖励
     * @param data 
     */
    updateContinueReward(data) {
        if (data && data["day"]) {
            let continueAward = this._signinData.continueAward
            if (!Utils.table_isEmpty(continueAward)) {
                for (let index = 0; index < continueAward.length; index++) {
                    if (!Utils.table_isEmpty(continueAward[index]) && Number(continueAward[index].day) == Number(data["day"])) {
                        this._signinData.continueAward[index].status = 2; // 标记已经领奖了
                    }
                }
            }
        }
    }

    /** 获取签到数据 */
    getSigninData() {
        return this._signinData;
    }

    /** 是否有签到数据 */
    checkHaveSignin(): boolean {
        return Utils.isNotNull(this._signinData);
    }

    /** 今日是否打开签到 */
    checkTodayIsOpenSign(): boolean {
        return this.__User.getTodayLocalRecord("hasShowSignin", false)
    }
    /** 更新今日签到状态 */
    updateTodayOpenSign() {
        this.__User.setTodayLocalRecord("hasShowSignin", true)
    }
    /** 今日是否分享签到了 */
    checkTodayIsShareSign(): boolean {
        return this.__User.getTodayLocalRecord("hasShareSignin", false)
    }
    /** 更新今日签到类型 */
    updateTodayShareSign() {
        this.__User.setTodayLocalRecord("hasShareSignin", true)
    }

    setContinusAwardDay(value: number) {
        this._continueAwardDay = value;
    }

    getContinusAwardDay() {
        return this._continueAwardDay;
    }
    /**********************************************签到(signCtr) end***************************************************/

	/*********************************************首充礼包(giftFirstPayPrefabCtr) end****************************************************/
    /** 设置首充礼包 */
    updateFirstPayPackage(body) {
        body = Utils.table_verify(body)
        this._firstPayData = {};
        if (!Utils.table_isEmpty(body)) {
            if (Utils.isNull(body["giftpack"]) || Utils.isNull(body["gid"]) || Utils.isNull(body["price"])) {
                return false
            }
            body["gid"] = Utils.number_valueOf(body["gid"])
            body["price"] = Utils.number_valueOf(body["price"])
            //保存的key
            let keyArray = [
                "gid",
                "price", // 折扣价格
                "goodsBaseMap",
                "firstIcon",
                "giftpack",
                "button",
                "popNum",
                "original_price",// 原价

            ];
            this._firstPayData = this.mergeArray(keyArray, body)
        }
        this._firstPayData.checkRedFun = () => {
            if (!Utils.table_isEmpty(this._firstPayData?.giftpack)) {
                return true;
            }
        }

        // 进入了活动
        this._firstPayData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenFirstPay", true); // 记录进入打开过活动
            this.updateSquareRedDot(GConstants.RedDotConf.FirstPay, this._firstPayData.checkRedFun())
        }
        
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.FirstPay, this._firstPayData.checkRedFun())
    }

    canShowFirstPay() {
        if (this._firstPayData != null && Utils.table_isEmpty(this._firstPayData?.giftpack)) {
            return false;
        }
        return true;
    }

    /** 获取首充礼包 */
    getFirstPayPackage() {
        return this._firstPayData;
    }
    /*********************************************首充礼包 end****************************************************/

	/*********************************************银币大派送活动(largeDeliveryPrefabCtr) ****************************************************/
    updateGiftLargeDeliveryConf(body) {
        body = Utils.table_verify(body)
        //保存的key
        let keyArray = [
            "sharetext", // 分享文字
            "sharebg", // 分享背景图
            "rule", // 规则介绍
            "maxcycle", // 任务最大次数
            "task" // 任务列表
        ]
        this._largeDeliveryData = this.mergeArray(keyArray, body) || {};
        /**
        如果有奖励可领取时：显示红点；
        如果无奖励可领取，且当天未进入界面，显示红点；
         */
        this._largeDeliveryData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenLargeDelivery", false)) {
                // 今日首次打开，默认显示红点
                return true;
            }
            if (Object.prototype.hasOwnProperty.call(this._largeDeliveryData, "task")) {
                for (let i in this._largeDeliveryData['task']) {
                    let tmp = this._largeDeliveryData['task'][i];
                    if (tmp && tmp['status'] == 2) {
                        return true; // 有奖励未领取
                    }
                }
            }
            return false;
        }
        // 奖励是否已经全部领取
        this._largeDeliveryData.hasRewarded = () => {
            if (Object.prototype.hasOwnProperty.call(this._largeDeliveryData, "task")) {
                for (let i in this._largeDeliveryData['task']) {
                    let tmp = this._largeDeliveryData['task'][i];
                    if (tmp['status'] != 3) {
                        return false;
                    }
                }
                return true;
            } else {
                return false;
            }
        }
        // 当前是否有可领取的奖励
        this._largeDeliveryData.canReward = () => {
            if (Object.prototype.hasOwnProperty.call(this._largeDeliveryData, "task")) {
                for (let i in this._largeDeliveryData['task']) {
                    let tmp = this._largeDeliveryData['task'][i];
                    if (tmp['status'] == 2) {
                        return true;
                    }
                }
            }
            return false;
        }
        // 进入了活动
        this._largeDeliveryData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenLargeDelivery", true); // 记录进入打开过活动
            this.updateSquareRedDot(GConstants.RedDotConf.LargeDelivery, this._largeDeliveryData.checkRedFun())
        }
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.LargeDelivery, this._largeDeliveryData.checkRedFun())
        console.log("activity  银币大派送活动配置：", this._largeDeliveryData)
    }

    getGiftLargeDeliveryConf() {
        return this._largeDeliveryData;
    }

    /** 更新银币大派送邀请列表数据 */
    updateGiftLargeDeliveryInviteList(body) {
        this._largeDeliveryInviteList = Utils.table_verify(body);
        console.log("updateGiftLargeDeliveryInviteList:", this._largeDeliveryData)
    }

    /** 获取银币大派送邀请列表数据 */
    getGiftLargeDeliveryInviteList() {
        return this._largeDeliveryInviteList;
    }
    /*********************************************银币大派送活动 end****************************************************/

    /*********************************************幸运红包活动(giftRedBagCtr) start ****************************************************/
    /** 更新幸运红包数据 */
    updateGiftRedBagData(body) {
        body = Utils.table_verify(body)
        if (!Utils.table_isEmpty(body) && Utils.isNotNull(body["icon"])) {
            this._giftRedBag = body
        } else {
            this._giftRedBag = {};
        }
        this._giftRedBag.errorCode = body.errorType || 0
        this._giftRedBag.checkRedFun = () => {
            if (Utils.isNotNull(this._giftRedBag)) {
                // 当日还有可以分享次数时显示红点
                let leftNum = Utils.number_valueOf(this._giftRedBag?.remain_num)
                return leftNum > 0;
            }
        }
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.GiftRedBag, this._giftRedBag.checkRedFun())
    }

    /** 获取幸运红包配置数据 */
    getGiftRedBagConf() {
        return this._giftRedBag;
    }

    /** 是否有幸运红包数据 */
    checkHavrRedBag(): boolean {
        return Utils.isNotNull(this._giftRedBag);
    }

    canRedBagShow() {
        if (Utils.isNotNull(this._giftRedBag)) {
            // 有分享次数时入口可见
            let leftNum = Utils.number_valueOf(this._giftRedBag?.remain_num)
            return leftNum > 0;
        }
        return true;
    }

    /** 今日是否勾选订阅幸运红包 */
    checkTodayRedbagSub(): boolean {
        return this.__User.getTodayLocalRecord("redbagsub", false)
    }

    /** 更新今日幸运红包订阅信息 */
    updateTodayRedbagSub(status: number) {
        this.__User.setTodayLocalRecord("redbagsub", status)
    }
    /**
     * 消息订阅状态
     * 1 是勾选 2 是未勾选
     * @param status 
     */
    updateTodayRedbagCheck(status: number) {
        this.__User.setTodayLocalRecord("redbagcheck", status)
    }
    /** 是否已经订阅了消息 */
    getTodayRedbagCheck() {
        return this.__User.getTodayLocalRecord("redbagcheck", 0)
    }
    /*********************************************幸运红包活动 end****************************************************/

    /**********************************************幸运转盘活动(TurnTableCtr) start***************************************************/
    updateTurnTableData(body) {
        body = Utils.table_verify(body)
        this._turnTableData = body || {};
        //当天还有可以通过分享获得次数时显示红点
        this._turnTableData.checkRedFun = () => {
            let leftNum = Utils.number_valueOf(this._turnTableData?.extra)
            return leftNum > 0;
        }
        // 奖励是否都已经领取完
        this._turnTableData.hasRewarded = () => {
            let leftNum = Utils.number_valueOf(this._turnTableData?.extra)
            return leftNum <= 0;
        }
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.Turntable, this._turnTableData.checkRedFun())
    }

    getTurnTableData() {
        return this._turnTableData;
    }
    /*********************************************幸运转盘活动 end****************************************************/

    /*********************************************幸运银币活动(lucklySilver) ****************************************************/
    updateLucklySilverConf(body) {
        this._lucklySilverData = {}
        if(body){
            this._lucklySilverData = Utils.table_verify(body) || {};
        }

        // 检测是否有红点
        this._lucklySilverData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenLucklySilver", false)) {
                // 今日首次打开，默认显示红点
                return true;
            }
            
            return false;
        }
        
        // 进入了活动
        this._lucklySilverData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenLucklySilver", true);
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityLucklySilver, this._lucklySilverData.checkRedFun())
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.ActivityLucklySilver, this._lucklySilverData.checkRedFun())
        console.log("activity 幸运银币活动配置：", this._lucklySilverData)
    }

    getLucklySilverConf() {
        return this._lucklySilverData || null;
    }

    /*********************************************幸运银币活动(lucklySilver) end****************************************************/

    /*********************************************摇钱树活动(cashCow) ****************************************************/
    updateCashCowConf(body) {
        this._cashCowData = {}
        if(body){
            this._cashCowData = Utils.table_verify(body) || {};
        }

        // 检测是否有红点
        this._cashCowData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenCashCow", false)) {
                // 今日首次打开，默认显示红点
                return true;
            }
            return false;
        }
        
        // 进入了活动
        this._cashCowData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenCashCow", true);
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityCashCow, this._cashCowData.checkRedFun())
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.ActivityCashCow, this._cashCowData.checkRedFun())
        //通知显示倒计时
        EventManager.dispatch(AppEvent.NOTIFY_UPDATE_COUNTDOWN, GConstants.RedDotConf.ActivityCashCow);
        console.log("activity 摇钱树活动配置：", this._cashCowData)
    }

    getCashCowConf() {
        return this._cashCowData || null;
    }

    getShakeEndTimeConf() {
        let time = 0;
        if(this._cashCowData){
            time = this._cashCowData.shake_end - Utils.time();
        }
        return time;
    }

    /*********************************************摇钱树活动(cashCow) end****************************************************/

    /*********************************************新手/回归活动合集(activityCollection) ****************************************************/
    updateActivityCollectionConf(body) {
        this._activityCollection = Utils.table_verify(body) || {};
        // 处理签到、玩牌红点
        let siginData = [];
        let playGameData = [];
        this._activityCollection.data.forEach(item => {
            if(item['tab'] == 1){
                siginData = item['days'];
            }else if(item['tab'] == 2){
                playGameData = item;
            }
        });
        // 累计签到
        let isSignRed = false;
        siginData.forEach(item => {
            if(item['status'] == 1){
                isSignRed = true;
            }
        })
        this._activityCollection.isSignRed = isSignRed;

        // 玩牌任务
        let isPlayRed = false;
        playGameData['scores'].forEach(item => {
            if(item['status'] == 1){
                isPlayRed = true;
            }
        })
        playGameData['tasks'].forEach(item => {
            if(item['status'] == 1){
                isPlayRed = true;
            }
        })
        this._activityCollection.isPlayRed = isPlayRed;

        if(this._activityCollection['u_type'] == 2){
            // 回归
            this._activityCollection.checkRedFun = () => {
                if (!this.__User.getTodayLocalRecord("hasOpenActivityCollectionReturn", false)) {
                    // 今日首次打开，默认显示红点
                    return true;
                }
                if(isSignRed || isPlayRed){
                    return true;
                }
                return false;
            }
            
            // 进入了活动
            this._activityCollection.openCallBack = () => {
                this.__User.setTodayLocalRecord("hasOpenActivityCollectionReturn", true); // 记录进入打开过活动
                this.updateSquareRedDot(GConstants.RedDotConf.ActivityCollectionReturn, this._activityCollection.checkRedFun())
            }
            //更新福利中心红点数据
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityCollectionReturn, this._activityCollection.checkRedFun())
        }else{
            // 新手
            this._activityCollection.checkRedFun = () => {
                if (!this.__User.getTodayLocalRecord("hasOpenActivityCollectionNew", false)) {
                    // 今日首次打开，默认显示红点
                    return true;
                }
                if(isSignRed || isPlayRed){
                    return true;
                }
                return false;
            }
            
            // 进入了活动
            this._activityCollection.openCallBack = () => {
                this.__User.setTodayLocalRecord("hasOpenActivityCollectionNew", true); // 记录进入打开过活动
                this.updateSquareRedDot(GConstants.RedDotConf.ActivityCollectionNew, this._activityCollection.checkRedFun())
            }
            //更新福利中心红点数据
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityCollectionNew, this._activityCollection.checkRedFun())
        }
        console.log("activity 实物拉新活动配置：", this._activityCollection)
    }

    getActivityCollectionConf() {
        return this._activityCollection;
    }
    /*********************************************新手/回归活动合集 end****************************************************/

    /*********************************************周卡活动(weekCard) ****************************************************/
    updateWeekCardConf(body) {
        this._weekCardData = {}
        if(body){
            this._weekCardData = Utils.table_verify(body) || {};
        }

        this._weekCardData.canReward = () => {
            let data = this._weekCardData?.cfg;
            if (data) {
                for (let i in data) {
                    let tmp = data[i];
                    if (Number(tmp['status']) == 1) {
                        return true;
                    }
                }
                return false;
            }
            return false;
        }
        
        this._weekCardData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenWeekCard", false)) {
                // 今日首次打开，默认显示红点
                return true;
            }
            
            return this._weekCardData.canReward() || false;
        }

        this._weekCardData.hasRewarded = () => {
            let data = this._weekCardData?.cfg;
            if (data) {
                for (let i in data) {
                    let tmp = data[i];
                    if (Number(tmp['status']) == 1) {
                        return false;
                    }
                }
                return true;
            }
            return false;
        }

        
        // 进入了活动
        this._weekCardData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenWeekCard", true); // 记录进入打开过活动
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityWeekCard, this._weekCardData.checkRedFun())
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.ActivityWeekCard, this._weekCardData.checkRedFun())
        console.log("activity 周卡活动配置：", this._weekCardData)
    }

    getWeekCardConf() {
        return this._weekCardData || null;
    }

    /*********************************************周卡活动(weekCard) end****************************************************/

    /*********************************************牌神令(cardGod) ****************************************************/
    updateCardGodConf(body) {
        this._cardGodData = {}
        if(body){
            let data = Utils.table_verify(body) || {};
            // 处理每日任务排序
            data.day_tasks = dealSort(data.day_tasks || []);
            // 处理每周任务排序
            data.week_tasks = dealSort(data.week_tasks || []);
            // 等级奖励第一个可领取位置下标
            data.activeIndex = -1;
            // 等级奖励第一个未完成位置下标
            data.unActiveIndex = -1;
            this._cardGodData = data;
        }

        // 检测是否有红点
        this._cardGodData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenCardGod", false) || this._cardGodData.canReward()) {
                console.log('牌神令checkRedFun true')
                return true;
            }
            console.log('牌神令checkRedFun false')
            return false;
        }

        // 检测是否有红点
        this._cardGodData.canReward = () => {
            return this._cardGodData.checkCanRewardLevel() || this._cardGodData.checkCanRewardDaily() || this._cardGodData.checkCanRewardWeekly();
        }

        // 检测是否有可以领取的等级奖励
        this._cardGodData.checkCanRewardLevel = () => {
            let result = false;
            let listData = this._cardGodData.level_awards;
            this._cardGodData.activeIndex = -1;
            this._cardGodData.unActiveIndex = -1;
            for(let i = 0; i < listData.length; i++){
                let item = listData[i];
                if(this._cardGodData.activeIndex == -1 && (item?.free_status == 1 || item?.active_status == 1)){
                    result = true;
                    this._cardGodData.activeIndex = i;
                }
                if(this._cardGodData.unActiveIndex == -1 && item?.free_status == 0){
                    this._cardGodData.unActiveIndex = i;
                }
            }
            console.log('牌神令checkCanRewardLevel', result)
            return result;
        }

        this._cardGodData.hasRewarded =  () => {
            console.log('牌神令checkCanRewardDaily');
            return !this._cardGodData.canReward();
        }

        // 检测是否有可以领取的每日任务奖励
        this._cardGodData.checkCanRewardDaily = () => {
            console.log('牌神令checkCanRewardDaily', this._cardGodData.day_tasks[0] ? this._cardGodData.day_tasks[0]['status'] == 1 : false)
            return this._cardGodData.day_tasks[0] ? this._cardGodData.day_tasks[0]['status'] == 1 : false;
        }

        // 检测是否有可以领取的每周任务奖励
        this._cardGodData.checkCanRewardWeekly = () => {
            console.log('牌神令checkCanRewardWeekly', this._cardGodData.week_tasks[0] ? this._cardGodData.week_tasks[0]['status'] == 1 : false)
            return this._cardGodData.week_tasks[0] ? this._cardGodData.week_tasks[0]['status'] == 1 : false;
        }
        
        // 进入了活动
        this._cardGodData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenCardGod", true);
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityCardGod, this._cardGodData.checkRedFun())
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.ActivityCardGod, this._cardGodData.checkRedFun())
        console.log("activity 牌神令活动配置：", this._cardGodData);

        function dealSort(data){
            let status0 = [], status1 = [], status2 = [];
            data.forEach(item => {
                switch (item['status']){
                    case 0:
                        status0.push(item);
                        break;
                    case 1:
                        status1.push(item);
                        break;
                    case 2:
                        status2.push(item);
                        break;
                }
            });
            status0.sort((a, b) => {
                return a.sort - b.sort;
            })
            status1.sort((a, b) => {
                return a.sort - b.sort;
            })
            status2.sort((a, b) => {
                return a.sort - b.sort;
            })
            return [].concat(status1, status0, status2);
        }
    }

    getCardGodConf() {
        return this._cardGodData || null;
    }

    /*********************************************牌神令(cardGod) end****************************************************/

    /*********************************************游戏圈 start****************************************************/

    /** 更新数据 */
    updateGiftClubData(body, isAuth) {
        body = Utils.table_verify(body)
        if (!Utils.table_isEmpty(body) && Utils.isNotNull(body["data"])) {
            this._giftClub = body
        } else {
            this._giftClub = {};
        }
        this._giftClubAuth = isAuth;
        /**
         *  如果有奖励可领取时：显示红点；
            如果玩家腊肉票足够兑换奖励时，显示红点；
            如果无奖励可领取，且当天未进入过约局换腊肉界面，显示红点；
        */
        this._giftClub.checkRedFun = () => {
            if (Object.prototype.hasOwnProperty.call(this._giftClub, "data")) {
                for (let i in this._giftClub['data']) {
                    let tmp = this._giftClub['data'][i];
                    if (Number(tmp['status']) == 1) {
                        return true;
                    }
                }
            }
            if (!this.__User.getTodayLocalRecord("hasOpenClub", false)) {
                // 今日首次打开，默认显示红点
                return true;
            }
        }

        // 是否奖励都已经领取了
        this._giftClub.hasRewarded = () => {
            if (Object.prototype.hasOwnProperty.call(this._giftClub, "data")) {
                for (let i in this._giftClub['data']) {
                    let tmp = this._giftClub['data'][i];
                    if (Number(tmp['status']) == 1) {
                        return false;
                    }
                }
                return true;
            }
            return false;
        }
        // 进入了活动
        this._giftClub.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenClub", true); // 记录进入打开过活动
        }
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.GiftClub, this._giftClub.checkRedFun())
    }

    _checkGiftClubConf(isRefresh) {
        if(isRefresh || Utils.isNull(this._giftClub) || Utils.isNull(this._giftClub["data"])){
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_CLUB,true);
        }
    }
    /** 获取游戏圈数据 */
    getGiftClubConf() {
        this._giftClub?.openCallBack();
        return this._giftClub;
    }

    getGiftClubAuth() {
        return this._giftClubAuth;
    }

    /*********************************************游戏圈 end ****************************************************/

    /*********************************************直播活动(GameLive) start****************************************************/
    /**直播活动配置 */
    updateLiveactData(info){
        if(Utils.table_isEmpty(info) || Utils.table_isEmpty(info?.data)){
            this._liveactData = {}
        }else{
            info.data.forEach(element => {
                element.id = Utils.number_valueOf(element.id) 
                element.name = element.name || "";
                element.img = element.img || "";
                element.type = Utils.number_valueOf(element.type) 
                element.award_num = Utils.number_valueOf(element.award_num) 
                element.num = Utils.number_valueOf(element.num) 
                element.finish_num = Utils.number_valueOf(element.finish_num) 
                element.status = Utils.number_valueOf(element.status)
            })
            this._liveactData = info;
        }
        // 检测是否有红点
        this._liveactData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenLiveactCow", false)) {
                // 今日首次打开，默认显示红点
                return true;
            }            
            return this._liveactData.canReward() || false;
        }
        // 当前是否有可领取的奖励
        this._liveactData.canReward = () => {
            if (Object.prototype.hasOwnProperty.call(this._liveactData, "data")) {
                for (let i in this._liveactData['data']) {
                    let tmp = this._liveactData['data'][i];
                    if (tmp['status'] == 1) {
                        return true;
                    }
                }
            }
            return false;
        }

        // 奖励是否都已经领取完了
        this._liveactData.hasRewarded = () => {
            let data = this._liveactData?.data;
            if (data) {
                for (let i in data) {
                    let tmp = data[i];
                    if (Number(tmp['status']) == 1 || Number(tmp['status']) == 0) {
                        return false;
                    }
                }
                return true;
            }
            return false;
        }

        // 进入了活动
        this._liveactData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenLiveactCow", true);
            this.updateSquareRedDot(GConstants.RedDotConf.ActivityLiveact, this._liveactData.checkRedFun())
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.ActivityLiveact, this._liveactData.checkRedFun())
    }

    checkLiveactReport(){
        let time = this._getLiveactTime();
        if(time > 0){
            this.updateLiveactTime(0);
            return time;
        }
    }

    _getLiveactTime(){
        return LocalStorage.get("_game_liveact_end_time", 0);
    }

    updateLiveactTime(time){
        LocalStorage.set("_game_liveact_end_time", time);
    }
    
    getLiveactData(){
        this._liveactData?.openCallBack(); // 记录已经打开过活动了
        return this._liveactData?.data;
    }
    /*********************************************直播活动(GameLive) end****************************************************/

    /*********************************************新游体验活动(giftVisitorPrefabCtr) ****************************************************/
    /** 更新新游体验数据 */
    updateGiftVisitorData(body) {
        body = Utils.table_verify(body)
        this._giftVisitor = body || {}
        // 有任意奖励未领取时：显示红点
        this._giftVisitor.checkRedFun = () => {
            if (Object.prototype.hasOwnProperty.call(this._giftVisitor, "tasks")) {
                for (let i in this._giftVisitor['tasks']) {
                    let tmp = this._giftVisitor['tasks'][i];
                    if (tmp['status'] == 2 || (tmp['status'] == 1 && tmp['finish_num"'] <= 0)) {
                        return true;
                    }
                }
            }
            return false;
        }
        // status:1-未完成 2-待领取 3已领取
        // 奖励是否已经全部领取
        this._giftVisitor.hasRewarded = () => {
            if (Object.prototype.hasOwnProperty.call(this._giftVisitor, "tasks")) {
                for (let i in this._giftVisitor['tasks']) {
                    let tmp = this._giftVisitor['tasks'][i];
                    if (tmp['status'] != 3) {
                        return false;
                    }
                }
                return true;
            }
            return false;
        }
        // 当前是否有奖励可领取
        this._giftVisitor.canReward = () => {
            if (Object.prototype.hasOwnProperty.call(this._giftVisitor, "tasks")) {
                for (let i in this._giftVisitor['tasks']) {
                    let tmp = this._giftVisitor['tasks'][i];
                    if (tmp['status'] == 2) {
                        return true;
                    }
                }
            }
            return false;
        }
        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.GiftVisitor, this._giftVisitor.checkRedFun())
        console.log("activity  新游体验活动配置：", this._giftVisitor)
    }

    _checkGiftVisitorData() {
        if(Utils.isNull(this._giftVisitor) || Utils.isNull(this._giftVisitor["tasks"])){
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_VISITOR);
        }
    }
    /** 获取新游体验数据 */
    getGiftVisitorData() {
        return this._giftVisitor
    }
    /*********************************************新游体验活动 end****************************************************/

    /*********************************************存钱罐活动(piggyBank) ****************************************************/
    updatePiggyBankConf(body) {
        this._piggyBankData = {}
        if(body){
            this._piggyBankData = Utils.table_verify(body) || {};
        }

        if(this._piggyBankData.is_last == 1){
            // 今日已售罄
            this._piggyBankData.status = 4;
        }else{
            if (this._piggyBankData.money <= 0) {
                // 存钱罐为空
                this._piggyBankData.status = 0;
            }else{
                if(this._piggyBankData.money < this._piggyBankData.total_money){
                    if(this._piggyBankData.money < this._piggyBankData.need_money){
                        // 存钱罐已存钱但未满足开启条件
                        this._piggyBankData.status = 1;
                    }else{
                        // 满足开启条件
                        this._piggyBankData.status = 2;
                    }
                }else{
                    // 存钱罐已满
                    this._piggyBankData.status = 3;
                }
            }
        }

        let statusRecord = this.__User.getTodayLocalRecord("piggyBankStatusRecord", []); // [上一次状态， 当前状态]
        if(statusRecord[1] != this._piggyBankData.status){
            statusRecord[0] = statusRecord[1] || 0;
            statusRecord[1] = this._piggyBankData.status;
            this.__User.setTodayLocalRecord("piggyBankStatusRecord", statusRecord);
            if(this._piggyBankData.status == 2 || this._piggyBankData.status == 3){
                GCache.User.setTodayLocalRecord("hasClickMenuPiggyBank", false);
            }
        }

        // 检测是否可以领取奖励
        this._piggyBankData.canReward =  () => {
            console.log('存钱罐活动 canReward');
            return this._piggyBankData.status == 2 || this._piggyBankData.status == 3;
        }

        // 检测是否有红点
        this._piggyBankData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenPiggyBank", false) || this._piggyBankData.canReward()) {
                return true;
            }
            return false;
        }
        
        // 进入了活动
        this._piggyBankData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenPiggyBank", true);
            this.updateSquareRedDot(GConstants.RedDotConf.PiggyBank, this._piggyBankData.checkRedFun())
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.PiggyBank, this._piggyBankData.checkRedFun())
        console.log("activity 存钱罐配置：", this._piggyBankData)
    }

    getPiggyBankConf() {
        if(Utils.table_isEmpty(this._piggyBankData)){
            return null;
        }
        return this._piggyBankData;
    }

    isShowPiggyBank() {
        if(!this._piggyBankData || !GameSwitchConf.ShopFlag){
            return false;
        }
        let num = this._piggyBankData.pop_num - this.__User.getTodayLocalRecord("PiggyBankPopNum", 0)
        return num > 0 && this._piggyBankData.canReward();
    }

    updatePiggyBankRemainPopNum() {
        let num = this.__User.getTodayLocalRecord("PiggyBankPopNum", 0);
        this.__User.setTodayLocalRecord("PiggyBankPopNum", num + 1);
    }
    /*********************************************存钱罐活动(piggyBank) end****************************************************/

    /*********************************************对局宝箱(gameBox) ****************************************************/
    updateGameBoxConf(body) {
        this._gameBoxData = {}
        if(body){
            this._gameBoxData = Utils.table_verify(body) || {};
        }

        // 当日所有任务做完，则不显示活动
        if(this._gameBoxData.is_rcv == 1){
            this._gameBoxData = null;
        }

        console.log("activity 对局宝箱配置：", this._gameBoxData)
        EventManager.dispatch(AppEvent.EVENT_UPDATE_GAME_BOX_CONFIG);
    }

    updateGameBoxConfByPhp(data) {
        if(data){
            if(!Utils.table_isEmpty(this._gameBoxData)){
                this._gameBoxData.finish_num = data.finish_num;
                this._gameBoxData.total_num = data.total_num;
                this._gameBoxData.is_rcv = data.is_rcv;

                // 当日所有任务做完，则不显示活动
                if(this._gameBoxData.is_rcv == 1){
                    this._gameBoxData = null;
                }

                console.log("activity 对局宝箱配置更新：", this._gameBoxData)
                EventManager.dispatch(AppEvent.EVENT_UPDATE_GAME_BOX_CONFIG);
            }else{
                EventManager.dispatch(AppEvent.NET_REQ_GAME_BOX_CONFIG);
            }
        }
    }

    getGameBoxConf() {
        return this._gameBoxData || null;
    }

    /*********************************************对局宝箱(gameBox) end****************************************************/

    /*********************************************免费奖励(freeReward) ****************************************************/
    updateFreeRewardConf(body) {
        this._freeRewardData = {}
        if(body){
            let _activityData = Utils.table_verify(body) || {};

            if(!Utils.table_isEmpty(_activityData)){
                let _processTasks = _activityData.process_tasks;
                let _tasksLength = _processTasks.length;
    
                // 默认按钮类型和索引为最后一个任务
                _activityData._taskId = _tasksLength - 1;
                _activityData._btnStatus = _processTasks[_tasksLength - 1].status;
                _activityData._btnType = _processTasks[_tasksLength - 1].type;
                
                // 获取当前任务按钮的按钮类型和索引
                for(let i = 0; i < _tasksLength; i++){
                    if(_processTasks[i].status == 0){
                        _activityData._taskId = i;
                        _activityData._btnType = _processTasks[i].type;
                        _activityData._btnStatus = _processTasks[i].status;
                        break;
                    }
                }
            }

            this._freeRewardData = _activityData;
        }

        // 进入了活动
        this._freeRewardData.openCallBack = () => {
            this.__User.setTodayLocalRecord("hasOpenFreeReward", true);
            this.updateSquareRedDot(GConstants.RedDotConf.FreeReward, this._freeRewardData.checkRedFun())
        }

        // 检测是否可以领取奖励
        this._freeRewardData.canReward =  () => {
            let _canReward = false;
            if(this._freeRewardData.process_awards){
                let _awardsLength = this._freeRewardData.process_awards.length;
                for(let i = 0; i < _awardsLength; i++){
                    if(this._freeRewardData.process_awards[i].status == 1){
                        console.log('免费奖励 canReward true');
                        _canReward = true;
                        break;
                    }
                }
            }
            console.log('免费奖励 canReward false');
            return _canReward;
        }

        // 检测是否有红点
        this._freeRewardData.checkRedFun = () => {
            if (!this.__User.getTodayLocalRecord("hasOpenFreeReward", false) || this._freeRewardData.canReward()) {
                return true;
            }
            return false;
        }

        //更新福利中心红点数据
        this.updateSquareRedDot(GConstants.RedDotConf.FreeReward, this._freeRewardData.checkRedFun())

        console.log("activity 免费奖励配置：", this._freeRewardData)
        EventManager.dispatch(AppEvent.UPDATE_FREE_REWARD_CONFIG);
    }

    getFreeRewardConf() {
        return this._freeRewardData || null;
    }

    updateFreeRewardAwards(index) {
        if(this._freeRewardData['process_awards']){
            this._freeRewardData['process_awards'][index]['status'] = 2;
            //更新福利中心红点数据
            this.updateSquareRedDot(GConstants.RedDotConf.FreeReward, this._freeRewardData.checkRedFun())
        }
    }

    updateFreeRewardTasks(data) {
        console.log('更新免费奖励任务', data);
        if(Utils.table_isEmpty(data) || !this._freeRewardData['process_tasks']){
            return;
        }
        if(data.get_process > 0){
            this._freeRewardData.current_process = data.total_process;
            this._freeRewardData._get_process = data.get_process;
            this._freeRewardData['process_tasks'][data.idx]['status'] = 1;
            this._freeRewardData._btnStatus = 1;
            let _tasksLength = this._freeRewardData['process_tasks'].length;
            if(data.idx < _tasksLength - 1){
                // 如果完成的任务不是最后一个任务，则设置下一个任务为当前任务
                this._freeRewardData._taskId = data.idx + 1;
                this._freeRewardData._btnStatus = this._freeRewardData['process_tasks'][data.idx + 1]['status'];
                this._freeRewardData._btnType = this._freeRewardData['process_tasks'][data.idx + 1]['type'];
            }
            // 更新奖励状态
            this._freeRewardData.process_awards.forEach(item => {
                if(item.process <= data.total_process && item.status == 0){
                    item.status = 1;
                }
            });
            EventManager.dispatch(AppEvent.UPDATE_FREE_REWARD_PROGRESS);
            //更新福利中心红点数据
            this.updateSquareRedDot(GConstants.RedDotConf.FreeReward, this._freeRewardData.checkRedFun())
        }
        
    }
    /*********************************************免费奖励(freeReward) end****************************************************/
    /*********************************************超级狂欢付费活动(_suprePayData) start****************************************************/
    updateSuperPayConf(data:in_SuperPayConfig) {
        this._suprePayData = data;
        if(this._suprePayData == null){
            return;
        }
        
        // 奖励是否已经全部领取
        this._suprePayData.hasRewarded = () => {
            let gifts = Utils.shallowCopy(this._suprePayData.gifts);
            gifts = gifts.filter((item)=> item.status != 1); // 过滤已经领奖的
            return gifts?.length == 0
        }

        // 当前是否有可领取的奖励
        this._suprePayData.canReward = () => {
            if(this._suprePayData.gifts?.length > 0){
                let gifts = Utils.shallowCopy(this._suprePayData.gifts);
                gifts = gifts.filter((item)=> item.status != 1); // 过滤已经领奖的
                if(gifts?.length > 0 && gifts[0].good_price == 0){
                    return true;
                }
            }
        }
        // 是否有红点
        this._suprePayData.checkRedFun = () => {
            if(this._suprePayData.gifts?.length > 0){
                // 有免费商品未领奖的
                let gifts = Utils.shallowCopy(this._suprePayData.gifts);
                gifts = gifts.filter((item)=> item.status != 1); // 过滤已经领奖的
                if(gifts?.length > 0 && gifts[0].good_price == 0){
                    return true;
                }
            }
            return false;
        }
    }

    rewardSuperPayConf(acId, goodId) {
        if(this._suprePayData?.gifts?.length > 0){
            this._suprePayData.gifts.forEach((item,index)=>{
                if(item.id == acId || item.gid == goodId){
                    item.status = 1; // 标记已领奖了
                    if(this._suprePayData.gifts[index + 1]){
                        this._suprePayData.gifts[index + 1].valid = true; // 标记下一个商品可点击了
                    }
                }
            })
        }
        this.updateSquareRedDot(GConstants.RedDotConf.SuperPayGift, this._suprePayData.checkRedFun())
    }

    getSuperPayConf():in_SuperPayConfig {        
        if(this._suprePayData?.gifts?.length > 0){
            let gifts = Utils.shallowCopy(this._suprePayData.gifts);
            let tempData = Utils.clone(this._suprePayData);
            tempData.gifts = tempData.gifts.filter((item)=> item.status != 1); // 筛选未领奖的数据
            if(tempData.gifts.length < 4){
                if(tempData.gifts.length > 0){
                    tempData.gifts[0].valid = true;
                }
                // 剩余数据小于4个，补充
                gifts = gifts.filter((item)=> item.status != 0); // 获取已经领奖的数据
                // 补充数据
                let len = 4 - tempData.gifts.length
                for(let i = 0; i < len; i++){
                    tempData.gifts.unshift(gifts[gifts.length - i - 1]);
                }
            }else{
                if(tempData.gifts.length > 0){
                    tempData.gifts[0].valid = true;
                }
            }           
            return tempData
        }
        return null;
    }
}

