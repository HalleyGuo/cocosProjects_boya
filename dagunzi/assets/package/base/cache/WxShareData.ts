
import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { GConstants } from "../config/GameConstant";
import { inf_PrivateRoomSearchInfo, inf_PrivateRoomSearchType, inf_PrivateRoomShareInfo } from "../framework/InterfaceDefines";
import { Encrypt } from "../framework/crypto/Encrypto";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";
import { GCache } from "./GCache";

/**
 * Name = WxShareData
 * URL = db://assets/cache/WxShareData.ts
 * Time = Tue Nov 10 2023 18:09:37 GMT+0800 (中国标准时间)
 * Author = sllyli
 *
 */
export class WxShareData extends BaseCache {

    /** 实例化 */
    constructor(superClass) {
        super("WxShareData");
    };

    // /** 是否第一次打开私人房相关界面 */
    // private _privateIsFrist: boolean = true;
    /** 缓存分享信息 */
    private _shareParamCache: object = {};

    /** 缓存分享的时间戳 */
    private _recodeShareStart: number = 0;

    /** 临时分享缓存信息 */
    private _shareData = [];

    /** 是否跳过推荐弹窗 */
    isSkipRecommedPop() {
        return !Utils.table_isEmpty(this._shareParamCache)
    }

    /** 获取私人房分享参数 */
    getShareParam(shareType: number, data: any): string {
        let shareValue = "";
        if (shareType == GConstants.ShareType.Invite) {
            if (Utils.isNotNull(data) && Utils.isNotNull(data["tableId"]) && data["tableId"] > 0) {
                shareValue = String(data["tableId"]);
            }
        } else if (shareType == GConstants.ShareType.Record) {
            if (Utils.isNotNull(data) && !Utils.string_isEmpty(data["table_key"])) {
                shareValue = data["table_key"];
            }
        }

        let shareInfo: inf_PrivateRoomShareInfo = {
            shareType: shareType,
            shareValue: shareValue
        }
        return Encrypt.JsonEncode(shareInfo);
    }

    /**
     * 检测私人房分享参数
     * @param onlyCheck true：只校验数据，不跳转逻辑；false：默认数据有效，符合条件时跳转逻辑
     * @returns true:需要跳转模块，false：链接数据无效
     */
    _checkPrivateShareParam(onlyCheck: boolean) {
        if (!Utils.table_isEmpty(this._shareParamCache)) {
            let shareType = this._shareParamCache["shareType"]
            if (shareType < 0) {
                shareType = this._shareParamCache['shareMessageToFriendScene']
            }
            console.log("分享---检测私人房邀请分享类型：", shareType)
            if (shareType == GConstants.ShareType.Invite) {
                if (!Utils.string_isEmpty(this._shareParamCache["shareValue"]) && Utils.number_valueOf(this._shareParamCache["shareValue"]) > 0) {
                    console.log("分享---检测私人房邀请参数成功")
                    if (GCache.User.LoginRoomState == true && GCache.Desk) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "你正在当前游戏中，无法进入其他的牌局！" });
                    } else {
                        if(!onlyCheck){
                            let searchInfo: inf_PrivateRoomSearchInfo = {
                                searchType: inf_PrivateRoomSearchType.Invite,
                                searchKeyword: this._shareParamCache["shareValue"]
                            }
                            EventManager.dispatch(AppEvent.NET_REQ_SEARCH_PRIVATE_ROOM, searchInfo);
                        }
                        return true;
                    }
                } else {
                    console.log("分享---检测私人房邀请参数失败")
                }
            } else if (shareType == GConstants.ShareType.Record) {
                if (!Utils.string_isEmpty(this._shareParamCache["shareValue"])) {
                    console.log("分享---检测私人房结算参数成功")
                    if(!onlyCheck){
                        EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_DETAIL, { tableKey: this._shareParamCache["shareValue"], from: "game", shareType: shareType });
                    }
                    return true;
                } else {
                    console.log("分享---检测私人房结算参数失败")
                }
            } else if (shareType == GConstants.ShareType.InviteFast) {
                if (!Utils.string_isEmpty(this._shareParamCache["shareValue"])) {
                    console.log("分享---检测私人房快速邀请参数成功")

                    if (GCache.User.LoginRoomState == true && GCache.Desk) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "你正在当前游戏中，无法进入其他的牌局！" });
                    } else {
                        if(!onlyCheck){
                            // if (LayerManager.has(UIID.PrivatePrefab) || LayerManager.isLoading(UIID.PrivatePrefab)) {
                            //     let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
                            //     EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
                            // }
                            console.log("分享---私人房快速邀请", this._shareParamCache["shareValue"])
                            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, this._shareParamCache["shareValue"], "getRoomInfo", { shareType: shareType });
                        }
                        return true;
                    }
                } else {
                    console.log("分享---检测私人房快速邀请参数失败")
                }
            }
        }
        console.log("分享--- 数据为空", this._shareParamCache)
        return false;
    }

    // 重置分享数据
    resetXShareQuery() {
        this._shareParamCache = {}
    }

    /**
     * 更新启动获取的分享参数
     * @param query 链接参数
     * @param onlyCheck true：只校验数据，不跳转逻辑；false：默认数据有效，符合条件时跳转逻辑
     * @returns 0: 链接无效；1：调整私人房；2：打开其它活动
     */
    updateWXShareQuery(query: Object, onlyCheck: boolean = false) {
        if (query == null || query == undefined || typeof (query) != "object") {
            console.log('分享---链接内容：数据不是object格式')
            return;
        }
        query["status"] = 1; // 记录使用状态
        query["r_time"] = Utils.time();
        console.log('分享---链接内容：', query, this._shareParamCache)
        query["shareType"] = Utils.number_valueOf(query["shareType"], -1)
        query["shareMessageToFriendScene"] = Utils.number_valueOf(query["shareMessageToFriendScene"], -1)
        // 私人房相关分享 0：邀请（私人房使用）；1：战绩（私人房使用）；4: 大厅邀请
        if (query["shareType"] == GConstants.ShareType.Invite || query["shareType"] == GConstants.ShareType.Record || query["shareType"] == GConstants.ShareType.InviteFast) {
            if (!onlyCheck || this.setShareParamCache(query)) {
                if (!this._checkPrivateShareParam(onlyCheck)) {
                    this.updateShareStatus(query["shareType"], 0);
                }
            }
        }else if ((query['shareMessageToFriendScene'] == GConstants.ShareType.Invite || query['shareMessageToFriendScene'] == GConstants.ShareType.InviteFast) && query['shareValue']) {
            // 定向邀请进房间   0：邀请； 1：战绩； 2：快速邀请
            if (!onlyCheck || this.setShareParamCache(query)) {
                if (!this._checkPrivateShareParam(onlyCheck)) {
                    this.updateShareStatus(query["shareType"], 0);
                }
            }
        }else if (query["shareType"] == GConstants.ShareType.LargeDelivery) {
            // 银币大派送
            console.log('分享链接内容, 银币大派送')
            this.setShareParamCache(query)
            this._addShareData(query)
            this.updateShareStatus(query["shareType"], 0);
        }else if (query["shareType"] == GConstants.ShareType.PhysicalReward) {
            // 实物拉新
            console.log('分享链接内容, 实物拉新')
            this.setShareParamCache(query)
            this._addShareData(query)
            this.updateShareStatus(query["shareType"], 0);
        }else if (query["shareType"] == GConstants.ShareType.LuckyRedBag && query["sign"]) {
            // 红包分享
            console.log('分享链接内容, 红包分享 ')
            if (!onlyCheck || this.setShareParamCache(query)) {
                EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG, query["sign"], 2)
            }
        }else if (query["shareType"] == GConstants.ShareType.Bacon) {
            // 实物活动分享
            console.log('分享链接内容,实物活动分享 ')
            if (!onlyCheck || this.setShareParamCache(query)) {
                EventManager.dispatch(AppEvent.SHOW_GIFT_BACON_VIEW)
            }
        }else if (query["shareType"] == GConstants.ShareType.MatchNotify) {
            // 比赛通知
            console.log('分享链接内容,比赛通知 ')
            if (!onlyCheck || this.setShareParamCache(query)) {
                // EventManager.dispatch(AppEvent.SHOW_MATCH_NOTIFY, query["matchId"])
            }
        }else if(Utils.number_valueOf(query["scene"]) == 1023){
            // 添加桌面有礼
            console.log('分享链接内容,添加桌面有礼')
            query["shareType"] = GConstants.ShareType.ADDTODESK;
            if(!onlyCheck || this.setShareParamCache(query)){
                EventManager.dispatch(AppEvent.NET_CMD_REQ_TASK_ACT_CONFIG); // 通知刷新活动配置
            }
        }else if(Utils.number_valueOf(query["scene"]) == 1104){
            // 添加桌面有礼
            console.log('分享链接内容,添加我的小程序')
            query["shareType"] = GConstants.ShareType.AddToProgram;
            this.setShareParamCache(query)
        }else if(Utils.number_valueOf(query["scene"]) == 1014){
            // 比赛订比赛通知阅
            console.log('分享链接内容,比赛通知')
            query["shareType"] = GConstants.ShareType.MatchNotify;
            this.setShareParamCache(query)
        }
        if(onlyCheck){
            EventManager.dispatch(AppEvent.APP_NOTIFY_LINK_DATA)
        }
    }
  
    /**检查是否需要进入私人房模块 */
    checkJumpPrivate(){
        if(this.getShareParamCache()){
            return this._checkPrivateShareParam(true)
        }
    }

    _addShareData(data) {
        if (!Utils.table_isEmpty(this._shareData)) {
            let index = -1;
            this._shareData.forEach((value, index) => {
                if (value && value["shareType"] == data["shareType"]) {
                    index = index;
                }
            })
            if (index >= 0) {
                this._shareData.splice(index, 1)
            }
        }
        this._shareData.push(data)
    }

    /**获取启动参数中的银币大派送、实物拉新参数 */
    getWXActivityShareQuery() {
        let data = null;
        if (!Utils.table_isEmpty(this._shareData)) {
            let temp = []
            this._shareData.forEach((value, index) => {
                if (value && (value["shareType"] == GConstants.ShareType.LargeDelivery || value["shareType"] == GConstants.ShareType.PhysicalReward)) {
                    data = {
                        wxinvite_mid: value["shareMid"],
                        wxinvite_scene: value["shareType"]
                    }
                } else {
                    temp.push(value);
                }
            })
            this._shareData = temp;
        }
        return data;
    }

    // 缓存分享参数
    setShareParamCache(data: Object, ignore: boolean = false) {
        if (!ignore) {
            if (!Utils.table_isEmpty(this._shareParamCache)) {
                if (this._shareParamCache["status"] == 1) {
                    if (Utils.time() - this._shareParamCache["r_time"] < 10) {
                        console.log('分享---缓存分享参数,数据重复，丢弃', this._shareParamCache)
                        return;
                    }
                }
            }
        }
        this._shareParamCache = data;
        console.log('分享---缓存分享参数', this._shareParamCache)
        return true;
    }

    // 获取分享参数
    getShareParamCache() {
        if (!Utils.table_isEmpty(this._shareParamCache) && this._shareParamCache["status"] == 1) {
            if (Utils.time() - this._shareParamCache["r_time"] < 30) {
                // 数据30s内没有处理完，继续有效
                return Object.assign({}, this._shareParamCache);
            }
        }
        console.log('分享---获取分享参数,数据过期', this._shareParamCache)
    }

    // 计算当前分享时间范围
    recodeShareFriendStart() {
        this._recodeShareStart = Utils.time();
    }

    // 校验是否可以分享到好友
    checkCanShareToFriend(): boolean {
        let currowTime = Utils.time();
        return (currowTime - this._recodeShareStart) >= GConstants.shareSucConditions.shareUseTime;
    }

    // 获取指定类型的分享数据
    _getShareQuery(shareType: number = -1) {
        this.print("this._shareParamCache")
        if (!Utils.table_isEmpty(this._shareParamCache) && this._shareParamCache["shareType"] == shareType && this._shareParamCache["status"] == 1) {
            return this._shareParamCache;
        }
    }

    // 获取分享数据
    getShareDataByType(shareType) {
        return this._getShareQuery(shareType)
    }

    /** 更新分享数据的使用状态 */
    updateShareStatus(shareType: number = -1, status: number = 0) {
        console.log("test---分享---更新分享数据的使用状态", shareType, status, this._shareParamCache)
        if (!Utils.table_isEmpty(this._shareParamCache) && (this._shareParamCache["shareType"] == shareType || this._shareParamCache['shareMessageToFriendScene'] == shareType)) {
            this._shareParamCache["status"] = status;
        }
    }
}