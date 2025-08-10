import { _decorator } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { GameTxt } from '../../../../config/GameTxt';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../cache/GCache';
import { AppEvent } from '../../config/AppEvent';
import { GConstants } from '../../config/GameConstant';
import { GameRes } from '../../config/GameRes';
import { inf_LayerType, UIConfigData, UIID } from '../../config/UIConfig';
import { Platform } from '../../platform/Platform';
import { PopupController } from '../../proj/controllers/PopupController';
import { inf_UICallbacks } from '../InterfaceDefines';
import { LayerManager } from '../layer/LayerManager';
import { BaseController } from '../vc/BaseController';
import { EventManager } from './EventManager';
const { ccclass } = _decorator;

@ccclass('JumpHelper')
export class JumpHelper extends BaseController {
    private static _instance: JumpHelper;
    public static getInstance(): JumpHelper {
        if (!this._instance || this._instance == null) {
            this._instance = new JumpHelper("JumpHelper");
        }
        return this._instance;
    }

    static activity_modules = {
        ["SIGN"]: UIID.SigninPrefab, // 签到
        ["LUCKYLOTTERY"]: UIID.TurnTablePrefab, // 幸运转盘 
        ["LUCKYRED"]: UIID.GiftRedBagPrefab, // 幸运红包 
        ["CARDGODORDER"]: UIID.CardGodPrefab, // 牌神令 
    }

    static jumpCfg = {
        [GConstants.RedDotConf.Sign]: { uiid: UIID.SigninPrefab, actID: 1, params: { type: "activity", tabIndex: 2 } },
        [GConstants.RedDotConf.Kefugift]: { uiid: UIID.KefuAndDeskPrefab, actID: 2, params: { type: "activity", tabIndex: 2 } },
        [GConstants.RedDotConf.AddToDesk]: { uiid: UIID.KefuAndDeskPrefab, actID: 3, params: { type: "activity", tabIndex: 1 } },
        [GConstants.RedDotConf.GiftVisitor]: { uiid: UIID.GiftVisitorPrefab, actID: 4 },
        [GConstants.RedDotConf.GiftRedBag]: { uiid: UIID.GiftRedBagPrefab, actID: 5 },
        [GConstants.RedDotConf.LargeDelivery]: { uiid: UIID.GiftLargeDeliveryPrefab, actID: 6 },
        // [GConstants.RedDotConf.ReservePoker]: { uiid: UIID.GiftReservePokerPrefab, actID: 7 },
        [GConstants.RedDotConf.Turntable]: { uiid: UIID.TurnTablePrefab, actID: 8 },
        // [GConstants.RedDotConf.GiftBacon]: { uiid: UIID.GiftBaconPrefab, actID: 9 },
        [GConstants.RedDotConf.Holiday]: { uiid: UIID.GiftDiscountPrefab, actID: 11 },
        // [GConstants.RedDotConf.ActivityNotice]: { uiid: UIID.PictureDialog, actID: 12, params: {type:"antiCheat", title: "防作弊公告"} },
        [GConstants.RedDotConf.FirstPay]: { uiid: UIID.FirstPayPrefab, actID: 13 },
        [GConstants.RedDotConf.GiftClub]: { uiid: UIID.GiftClubPrefab, actID: 14 },
        [GConstants.RedDotConf.AddToProgram] : {uiid: UIID.AddToProgramPrefab, actID: 15},
        [GConstants.RedDotConf.ActivityCollectionNew] : {uiid: UIID.ActivityCollectionPrefab, actID: 16},
        [GConstants.RedDotConf.ActivityCollectionReturn] : {uiid: UIID.ActivityCollectionPrefab, actID: 17},
        // [GConstants.RedDotConf.PhysicalReward] : {uiid: UIID.PhysicalRewardPrefab, actID: 18},
        // [GConstants.RedDotConf.ActivityAppointment] : {uiid: UIID.AppointmentPrefab, actID: 19},
        // [GConstants.RedDotConf.Mall] : {uiid: UIID.MallPrefab, actID: 20},
        [GConstants.RedDotConf.Rank] : {uiid: UIID.HallPrefab, actID: 21, callBack: () => {
            EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "rank");
        }},
        [GConstants.RedDotConf.GameCoin] : {uiid: UIID.HallPrefab, actID: 23, callBack: () => {
            EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "game");
        }},
        [GConstants.RedDotConf.GamePrivate] : {uiid: UIID.HallPrefab, actID: 24, callBack: () => {
            if(ClientInfo.deviceInfo.is_support_private){
                EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "private");
            }
        }},
        [GConstants.RedDotConf.GameMatch] : {uiid: UIID.HallPrefab, actID: 25, callBack: () => {
            EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "match");
        }},
        [GConstants.RedDotConf.ToMiniGame] : {uiid: null, actID: 26, callBack: (params: any) => {
            Platform.navigateToMiniProgram({
                shortLink: params["link"],
                envVersion: 'release',
                complete(res) {
                    console.log("跳转小程序结束回调！", res);
                }
            })
        }},
        [GConstants.RedDotConf.ActivityWeekCard] : {uiid: UIID.WeekCardPrefab, actID: 27},
        [GConstants.RedDotConf.Square] : {uiid: UIID.HallPrefab, actID: 28, callBack: () => {
            EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "square");
        }},
        [GConstants.RedDotConf.ActivityLucklySilver] : {uiid: UIID.LucklySilverPrefab, actID: 30},
        [GConstants.RedDotConf.ActivityCashCow] : {uiid: UIID.CashCowPrefab, actID: 31},
        [GConstants.RedDotConf.ActivityLiveact] : {uiid: UIID.GameLivePrefab, actID: 32},
        [GConstants.RedDotConf.ActivityCardGod] : {uiid: UIID.CardGodPrefab, actID: 33},
        // 存钱罐
        [GConstants.RedDotConf.PiggyBank] : {uiid: UIID.PiggyBankPrefab, actID: 37},
        // 分享看视频领奖
        [GConstants.RedDotConf.FreeReward] : {uiid: UIID.FreeRewardPrefab, actID: 38},
        // 超级狂欢礼包活动
        [GConstants.RedDotConf.SuperPayGift] : {uiid: UIID.SuperPayGiftPrefab, actID: 39},
    }

    public jumpToViewByName(viewName: string, params?: any, cbParams?: any, callbacks: inf_UICallbacks = null, parent = null, isClickSpanceClose: boolean = false, isAutoRecover: boolean = false) {
        let view = JumpHelper.jumpCfg[viewName]
        if (view) {
            if(view.uiid){
                if(UIConfigData[view.uiid]?.layer == inf_LayerType.UI && LayerManager.has(view.uiid)){
                    // 当前页面已经存在
                }else{
                    let viewId = view.uiid;
                    PopupController.getInstance().onOpenView("", viewId, view.params || params, callbacks, parent, isClickSpanceClose, isAutoRecover);
                }
            }
            if (view.callBack){
                view.callBack(cbParams);
            }
        }
    }

    public jumpToViewByActID(actID: string, 
        params?: any, 
        cbParams?: any, 
        callbacks: inf_UICallbacks = null, 
        parent = null, 
        isClickSpanceClose: boolean = false, 
        isAutoRecover: boolean = false) {
        this.jumpToViewByName(GConstants.ActivityIDMap[actID.toString()], params, cbParams, callbacks, parent, isClickSpanceClose, isAutoRecover)
    }

    public jumpToViewByCode(code, openCallBackFunc = null){
        let jumpCode = JSON.parse(code || '{}');
        if(jumpCode['cmd'] === undefined){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:无cmd字段" });
            return;
        }
        let cmd = Number(jumpCode['cmd']);
        switch(cmd){
            case 1007:
                // 快速进入游戏 "{"cmd":"1007"}" 先跳转大厅界面，再快速开始游戏
                EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "hall");
                EventManager.dispatch(AppEvent.HALL_QUICK_START, ClientInfo.CurrentGameID);
                break;
            case 1008:
                // 充值 "{"cmd":"1008"}"
                PopupController.getInstance().onOpenView("", UIID.MallPrefab, {id: GConstants.ShopBigTabType.SILVER_COIN}, {});
                break;
            case 1009:
                // 赢牌一局 "{"cmd":"1009"}"
                EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "hall");
                break;
            case 1016:
                // 私人房/约局 "{"cmd":"1016"}"
                if(ClientInfo.deviceInfo.is_support_private){
                    EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "private");
                }
                break;
            case 1019:
                // 分享 "{"cmd":"1019"}"
                let shareConf = GCache.ShareInfo.getShareConfigByType(GConstants.ShareSceneConf.friend);
                if (Utils.table_isEmpty(shareConf)) {
                let _shareOptions = {
                    title: GameTxt.share_wx_friends_txt, //通用标题
                    imageUrl: GameRes.AppCommon_Share_Friend_Comm.path, //通用img
                }
                } else {
                    _shareOptions = {
                        title: shareConf[0]['title'],
                        imageUrl: shareConf[0]['img']
                    }
                }
                EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions);
            case 1021:
                // 比赛列表 "{"cmd":"1021"}"
                EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "match");
                break;
            case 1045:
                // 签到 "{"cmd":"1045","tag":"SIGN"}"
                let module = JumpHelper.activity_modules[jumpCode["tag"]];
                if(module){
                    PopupController.getInstance().onOpenView("", module, null, null, null, true);
                }else{
                    switch(jumpCode["tag"]){
                        case "PULLNEWPEOPLE":
                            // 跳转至邀请送好礼
                        case "CHANGZHUHUODONG":
                            // 跳转至常驻活动
                        case "SHENHAIXUNBAO":
                            // 跳转至深海寻宝
                        case "XINCHUNHAOLI":
                            // 跳转至新春好礼
                        case "CHAOZHIFULI":
                            // 跳转至超值福利
                        case "XINNIANJIHAOYUN":
                            // 跳转至新年集好运
                        case "FENXIANG":
                            // 跳转至分享赠好礼
                        case "FREEGOLD":
                            // 跳转至免费金币
                            break;
                        case "QUJINGSQUARE":
                            // 曲靖广场(大厅)
                            EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "hall");
                            break;
                    }
                }
                break;
            default:
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:无效的跳转code" });
        }
        // 打开跳转之后的回调
        openCallBackFunc && openCallBackFunc();
    }
}