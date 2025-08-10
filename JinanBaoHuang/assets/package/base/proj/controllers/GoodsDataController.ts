/**
 * Name = GoodsDataController
 * URL = db://assets/proj/controllers/GoodsDataController.ts
 * Time = Wed 2022 09.28 19:03:18 GMT+0800 (中国标准时间)
 * Author = xueya
 * {物品 道具 角色 建造 商城 付费礼包}服务
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { PayAgent } from "../pay/PayAgent";
import { PopupController } from "./PopupController";


export class GoodsDataController extends BaseController {
    private static _instance = null;
    public static getInstance(): GoodsDataController {
        if (!this._instance || this._instance == null) {
            this._instance = new GoodsDataController("GoodsDataController");
        }
        return this._instance;
    }

    /** 上次请求更新的时间 */
    private _lastUpdateTime = {
        ["GoodsData"]: 0,
        ["Props"]: 0,
        ["Roles"]: 0,
        ["RoleSkill"]: 0,
        ["BuildData"]: 0,
    };


    /** 循环的队列 */
    private eventGoodlisteners = {};
    /** 暂存的缓存队列 */
    private tempEventGoodlisteners = {};
    /** 当前请求的创建订单数据 */
    private currowReqCreaterOrder = null;
    /** 分享过期时间判断 */
    private handlerShareExpTime = null;
    /** 是否显示获得弹窗 */
    private isShowGetPropDialog = true;
    //实例化
    constructor(name: string) {
        super(name)
    };
    public static init(): GoodsDataController {
        if (this._instance) {
            this._instance.clear()
        }
        this._instance = null
        GoodsDataController.getInstance();
        return
    }

    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        //请求拉取请求拉取商城列表/详情/数据
        this.addModelListener(AppEvent.NET_REQ_GOODS_INFO, this.reqGoodsInfo)
        //商城数据返回
        this.addModelListener(AppEvent.NET_FORWARD_GOODS_INFO, this.resqGoodsInfo)
        //商城请求购买道具
        this.addModelListener(AppEvent.NET_CMD_REQ_BUY_MALL_PROP, this.reqBuyMallProp)
        //商城请求购买道具返回
        this.addModelListener(AppEvent.NET_CMD_RESP_BUY_MALL_PROP, this.respBuyMallProp)

        /************************第三方相关************************/
        //即将发起支付
        this.addModelListener(AppEvent.OTHER_PAY_WILL, this.reqWillPay)
        //支付的结果
        this.addModelListener(AppEvent.OTHER_PAY_RESULT, this.otherPayResult)
        //分享指定好友的结果
        this.addModelListener(AppEvent.OTHER_SHTRE_FRIEND_RESULT, this.otherShareFriend)

    }
    // /** 请求拉取商城列表/详情 */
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

    //返回商品数据
    resqGoodsInfo(event, isSuccess, respData, reqData) {
        console.log(respData, "商品商城数据返回---" + isSuccess, reqData)
        if (!isSuccess || Utils.table_isEmpty(respData)) {
            if(reqData){
                reqData["reqNum"] = Utils.number_valueOf(reqData["reqNum"]) + 1
                if(reqData["reqNum"] < 2){
                    // 商品列表请求失败，重新请求一次
                    this.reqGoodsInfo(null, reqData)
                }
            }
            return;
        }
        GCache.ShopInfo.update(respData)
        let sceneData = GCache.GoodsData.updateGoods(respData);
        //通知商品列表有更新
        if (sceneData) {
            EventManager.dispatch(AppEvent.ACTIVITY_GOODSLIST_UPDATE, sceneData, reqData);
            GCache.ShopInfo.update(sceneData)
        }
    }

    /** 请求商城兑换 */
    reqBuyMallProp(event = null, itemData) {
        console.log('请求商城兑换', itemData)
        this.isShowGetPropDialog = itemData.isShowGetPropDialog === false ? false : true; //是否显示领取道具弹窗
        let param = {
            gid: itemData.gid, //兑换的商品
            gnum: itemData.gnum, //数量
            scene: GConstants.ShopBigTabType.PROPS
        }
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_BUY_MALL_PROP,
            body: param,
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
    }
    /** 请求商城兑换返回 */
    respBuyMallProp(event, isSuccess, respData, reqData) {
        this.print("请求商城兑换(兑换道具)返回", isSuccess, respData, reqData)

        console.log("看底牌--请求购买看牌器respBuyMallProp-----------",respData)
        //关闭网络loading
        EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
        if (isSuccess && respData['flag'] >= 0) {
            let flag = Utils.number_valueOf(respData["flag"]);
            this._checkUpdateBackPack(respData);
            //购买成功 1：金条diamond 银币:money 3：兑换券
            if (flag == 1) {
                //更新资产数据 银币
                if (respData["money"] != null) {
                    GCache.User.updateUserMoneyByID(GConstants.PropertyType.SILVER_COIN, respData["money"])
                }
                //金条
                if (respData["diamond"] != null) {
                    GCache.User.updateUserMoneyByID(GConstants.PropertyType.GOLD_BAR, respData["diamond"])
                }
                //通知成功兑换结果
                EventManager.dispatch(AppEvent.NOTIFY_EXCHANGE_RESULT, { state: isSuccess, data: respData })
                if(this.isShowGetPropDialog){
                    //打开恭喜获得
                    let url = GCache.PropsConf.getPropIconUrlByID(respData['propsId'])
                    let paramGX = {
                        name: respData.name,
                        icon: url,
                        num: reqData['gnum'],
                    }
                    PopupController.getInstance().onOpenView("", UIID.GetPropPrefab, [paramGX])
                }
            } else if (flag == -2) {//道具已满，私信发放
                //更新资产数据
                if (respData["money"] != null) {
                    GCache.User.updateUserMoneyByID(GConstants.PropertyType.SILVER_COIN, respData["money"])
                }
                if (respData["diamond"] != null) {
                    GCache.User.updateUserMoneyByID(GConstants.PropertyType.GOLD_BAR, respData["diamond"])
                }
                //通知道具已满时候兑换结果
                EventManager.dispatch(AppEvent.NOTIFY_EXCHANGE_RESULT, { state: false, data: respData })
            }
        } else {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData['msg'] })
            //通知失败的兑换结果
            EventManager.dispatch(AppEvent.NOTIFY_EXCHANGE_RESULT, { state: false, data: respData })
        }
    }

    /**校验物品背包中是否存在，不存在则刷新背包数据 */
    _checkUpdateBackPack(respData){
        let propsId = Utils.number_valueOf(respData['propsId']);
        if(propsId != 0){
            // 检查背包中是否存在记录
            let goodsItem = GCache.BackPack.getDataByBoxItemID(propsId);
            if(!goodsItem){
                // 刷新背包数据
                EventManager.dispatch(AppEvent.NET_CMD_REQ_USER_BACKPACK);
            }else{
                // 更新背包道具数量
                GCache.BackPack.updatePropNum({"propsNum": respData['propsNum'], propId: propsId})
            }
        }
    }
        
    /** 平台支付结果 */
    otherPayResult(event, respBody) {
        this.print("平台支付结果==>", respBody);
        if (respBody && respBody["respCode"] == GConstants.AppPayResult.SUCCESS) {

        }
    }
    public clear(): void {
        super.clear();
        this.tempEventGoodlisteners = {};
        this.eventGoodlisteners = {};
    }
    /**
     * 即将请求支付
     * @param event 
     * @param goodID 商品分类ID 详见GoodsListID
     * @param gid 具体商品ID
     */
    reqWillPay(event, goodID, gid, callback = null) {
        if (Utils.isNull(goodID) || Utils.isNull(gid)) {
            return;
        }
        let param = {
            scene: goodID,
            gid: gid,
            callback: callback,
            sceneType: GCache.CurrowPaySceneType,
            otherEx: {}
        }
        if (GCache.Desk) {
            param.otherEx = {
                gameID: GCache.SelectGame.getCurGameId(),
                tableID: GCache.Desk.getCurTableID(),
                levelID: GCache.Desk.getCurLevelID(),
            }
        }

        this.dump(param, "即将请求支付")
        PayAgent.getInstance().startPay(param);
    }
    /**
     * 邀请好友成功之后获取奖励
     * @param  
     * @param  商品分类ID 详见GoodsListID
     * @param  具体商品ID
     */
    otherShareFriend(event, shareResult) {
        if (shareResult) {
            // 获取邀请好友奖励配置
            let shareId = 0
            let friendShareMsg = GCache.ShareInfo.getShareConfigByType(GConstants.ShareSceneConf.friend) || []
            if (Utils.table_isEmpty(friendShareMsg)) {
                return  //拉取不到配置时候默认给的奖励 
            } else {
                if (friendShareMsg && friendShareMsg[0]['share_id'])
                    shareId = friendShareMsg[0]['share_id']
                EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, shareId, GConstants.ReqUrl.shareType.other, false)
            }
        } else {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请分享到指定好友" });
        }

    }
}

