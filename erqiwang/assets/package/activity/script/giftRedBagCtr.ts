
import { EventTouch, Label, Node, Toggle, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { ReportConfig } from '../../base/config/ReportConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { inf_GameSceneType } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property } = _decorator;

/**
 * Name = giftDiscountCtr
 * URL = db://assets/package/giftbag/scripts/giftDiscountCtr.ts
 * Time = Sun Jan 29 2023 14:47:26 GMT+0800 (中国标准时间)
 * Author = xueya
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 每日特价礼包，支持RMB看视频分享购买
 */
//giftRedBagCtr
@ccclass('giftRedBagCtr')
export class giftRedBagCtr extends BaseComponent {

    //其他领奖页面节点
    @property({ tooltip: "其他领奖页面节点", type: Node })
    private otherView: Node | null = null;

    //我的领奖页面节点
    @property({ tooltip: "我的领奖页面节点", type: Node })
    private myView: Node | null = null;

    //待分享页面节点
    @property({ tooltip: "待分享页面节点", type: Node })
    private waitShareView: Node | null = null;

    //异常领奖页面节点
    @property({ tooltip: "异常领奖页面节点", type: Node })
    private excepView: Node | null = null;

    //关闭按钮节点
    @property({ tooltip: "关闭按钮节点", type: Node })
    private closeBtn: Node | null = null;

    @property({ tooltip: "异常提示节点", type: Label })
    private errorTip: Label | null = null;

    /** 基本配置 */
    private _configData = null;
    private _shareData = null;

    /** 进来方式 */
    private _entryWay = 1; // 1 正常进入  2分享进入

    //订阅按钮节点
    @property({ tooltip: "订阅按钮节点", type: Toggle })
    private subBtn: Toggle | null = null;

    //订阅按钮勾选状态
    private _isCheck = true;

    private _shareErrorTips = {
        1: "分享失败，请勿频繁打扰同一个群！",
        2: "分享失败，请稍后重新进行分享！",
        3: "分享失败，请勿虚假分享！"
    }
    private _errTips = {
        10113: "本日发放次数已上限",
        10115: "红包已超过领取时间",
        10116: "领取次数已上限",
        10117: "您已领取过该红包了",
        10118: "该红包已被全部领完"
    }

    private _redBagErrorTips = {
        1: "红包已超过领取时间",
        2: "今日/本周领取次数已上限",
        3: "您已领取过该红包了",
        4: "该红包已被全部领完"
    }

    //定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_REDBAG_SHARE]: "changeCanRecieve",
        [AppEvent.ACTIVITY_UPDATE_REDBAG]: "updateView",
    }

    onLoad() {
        this.detailData();
        // let shareData = Utils.nullToDefault(GCache.WxShareData.getShareOfRedBag(), {})
        console.log("分享--幸运红包",this._shareData)
        let sign = "";
        if (!Utils.table_isEmpty(this._shareData)) {
            this._entryWay = 2;
        } else {
            this._entryWay = 1;
            console.log("幸运红包onload:", sign)
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG, sign, this._entryWay)
        }
    };

    start() {
        AppControler.getInstance().reportClickEvent("activity_5")
        this.initView()
    }

    /** 初始化界面 */
    initView() {
        this.otherView.active = false;
        this.waitShareView.active = false;
        this.excepView.active = false;
        this.myView.active = false;
        this.closeBtn.active = true;
        this.updateView();
    }

    /** 处理数据 */
    detailData() {
        if(Utils.table_isEmpty(this._configData)){
            let comp = this.node.getComponent(DelegateComponent)
            if (comp) {
                let param = comp.getParams()
                if (param && param["data"] != null) {
                    this._configData = param["data"] || {};
                    this._shareData = param["shareData"] || {};
                }
                console.log("红包数据detailData-----1", this._configData)
            }
            if(Utils.table_isEmpty(this._configData) && Utils.table_isEmpty(this._shareData)){
                // 获取自己的红包配置
                this._configData = GCache.Activity.getGiftRedBagConf() || {}
            }
            console.log("红包数据：", this._configData)
        }
    }

    updateView(event: string = null, data: any = null) {
        this.otherView.active = false;
        this.waitShareView.active = false;
        this.excepView.active = false;
        this.myView.active = false;
        this.detailData();
        if (!Utils.table_isEmpty(this._configData) && this._configData["red_type"] != null) {
            if (this._configData["red_type"] == 1) {
                // GCache.Activity.updateTodayOpenGiftRedBag();
            } else if (this._configData["red_type"] == 2) {
                GCache.RedDot.setData("GIFT_RED_BAG", 1)
            }
            let isMySelf = this._configData["is_self"]
            isMySelf = Number(isMySelf)
            let status = this._configData["status"]
            if (this._entryWay == 2) { //通过分享进来的
                if (isMySelf) { // 如果是点击自己的红包进来
                    if (status == 1) {
                        //自己领取自己的
                        this.myView.active = true
                        this.closeBtn.active = false;
                    } else if (status == 2) {
                        //超时
                        this.excepView.active = true
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = this._redBagErrorTips[1]
                    } else if (status == 3) {
                        //自己的领取次数达到上限
                        this.excepView.active = true
                        let text = '';
                        if (this._configData['day_type'] == 1) {
                            text = "本周领取次数已上限"
                        } else {
                            text = "本日领取次数已上限"
                        }
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = text

                    } else if (status == 4) {
                        //已经被领完
                        this.excepView.active = true
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = this._redBagErrorTips[4]
                    } else if (status == 5) {
                        //已被自己领取过
                        this.excepView.active = true
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = this._redBagErrorTips[3]
                    }
                } else {
                    //如果是点别人的红包进来
                    if (status == 1) {
                        //自己领取别人的的
                        this.otherView.active = true
                        let obj = this.otherView.getChildByName("nickbg")
                        let url = this._configData['avatar']
                        let spriteLoad = obj.getChildByName("Mask").getChildByName("head").getComponent(SpriteLoad)
                        let sex = this._configData.luckyred['sex']
                        spriteLoad.setRemoteUrl(url, () => {
                            if (sex == 2) {
                                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
                            } else {
                                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
                            }
                        })
                        let maxLen = 6;
                        if (Utils.string_isAllOneBytes(this._configData["nick_name"])) {
                            maxLen = 10;
                        }
                        let nick = Utils.string_subString(this._configData["nick_name"], maxLen);
                        obj.getChildByName("nick").getComponent(Label).string = nick + ",发出的红包"
                        this.closeBtn.active = false
                    } else if (status == 2) {
                        //超时
                        this.excepView.active = true
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = this._redBagErrorTips[1]
                    } else if (status == 3) {
                        //自己的领取次数达到上限
                        this.excepView.active = true
                        let text = '';
                        if (this._configData['day_type'] == 1) {
                            text = "本周领取次数已上限"
                        } else {
                            text = "本日领取次数已上限"
                        }
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = text
                    } else if (status == 4) {
                        //已经被领完
                        this.excepView.active = true
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = this._redBagErrorTips[4]
                    } else if (status == 5) {
                        //已被自己领取过
                        this.excepView.active = true
                        this.excepView.getChildByName("moneynumbg").getChildByName("text").getComponent(Label).string = this._redBagErrorTips[3]
                    }
                }
            } else {
                //正常进来
                this.waitShareView.active = false
                this.myView.active = false
                this.waitShareView.active = true
                this.waitShareView.getChildByName("money").getChildByName("moneybg").getComponent(SpriteLoad).setRemoteUrl(this._configData.luckyred['img'])
                this.waitShareView.getChildByName("moneynumbg").getChildByName("num").getComponent(Label).string = this._configData.luckyred['desc']
                this.waitShareView.getChildByName("sharebtn").getComponent(SpriteLoad).setRemoteUrl(this._configData.luckyred['btn_img'])
                this.showSubCheck()
            }
        } else {
            // this.node.destroy();
            this.excepView.active = true;
            var errCode = Number(this._configData?.errorCode)
            if(errCode != 0){
                this.errorTip.string = this._errTips[errCode] || "该红包已被全部领完"
            }
        }
    }

    /**
     * 展示订阅文字
     */
    showSubCheck() {
        let check = GCache.Activity.getTodayRedbagCheck()
        if (check == 2) {
            //不勾选
            this.subBtn.getComponent(Toggle).isChecked = false
            this._isCheck = false
        } else {
            //勾选
            this.subBtn.getComponent(Toggle).isChecked = true
            this._isCheck = true
        }
    }


    /**
     * 点击去分享
     * @param event 
     * @returns 
     */
    onClickShare(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        console.log("幸运红包点击分享", this._configData)
        if (!this.waitShareView.active) {
            console.log("幸运红包的node死了")
            return
        }
        if (!Utils.table_isEmpty(this._configData)) {
            let _shareOptions = {};
            let mid = GCache.User.getUserMid()
            // if (Platform.isWindows()) {
            //     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "幸运红包:windows跳转开始请求" })
            //     EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG_SHARE, this._configData['sign'])
            //     return;
            // }
            let currowTime = Utils.time();
            let data = {
                shareType: GConstants.ShareType.LuckyRedBag,
                shareMid: mid,
                shareTime: currowTime,
                sign: this._configData["sign"],
            }
            let queryData = Utils.obj2str(data);
            _shareOptions = {
                title: this._configData["share"]["title"], //通用标题
                imageUrl: this._configData["share"]["img"], //通用img
                query: queryData,
                scene: GConstants.ActivityRedToAcId[GConstants.RedDotConf.GiftRedBag] || 0
            }
            EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions, null, this.shareResult.bind(this));
        }
    }



    //变成我可以领取的页面
    changeCanRecieve() {
        console.log("幸运红包:变成我可以领取的页面")
        if (this._entryWay == 1) {
            this.waitShareView.active = false;
            this.myView.active = true;
            this.closeBtn.active = false
        }
    }

    /**
     * 分享结果回调
     * @param state 
     * @param isSuccess 
     * @param reqData 
     * @returns 
     */
    shareResult(state, isSuccess, reqData){
        if(this.otherView?.isValid){
            console.log("分享------幸运红包-------shareResult", state, isSuccess, reqData)
            if (Utils.isNull(this._configData) || !this.waitShareView.active) {
                return;
            }
            if(state == GConstants.ShareStateType.START){
                console.log("分享------幸运红包-------shareResult----开始分享")
                // 开始分享
            }else if(state == GConstants.ShareStateType.RESULT){
                // 分享结束
                console.log("分享------幸运红包-------shareResult----分享结束")
                if (isSuccess == true) {
                    EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG_SHARE, this._configData['sign'])
                    EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_redbag_2 });
                } else {
                    let index = Utils.Rand(1, 3)
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: this._shareErrorTips[index] });
                    EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_redbag_3 });
                }
            }
        }
    }

    /**
     *  
     * 请求领取我自己的奖励
     * @param event 
     */
    onClickGetMyReward(event: Event) {
        console.log("点击我领取红包")
        let needPopUp = this.checkPopupSub()
        console.log("幸运红包needPopUp", needPopUp)
        if (needPopUp) {
            console.log("幸运红包测试请求")
            let tempIds = [this._configData["tmpl_id"]]
            console.log("幸运红包:订阅模板ID", tempIds)
            Platform.requestSubscribeMessage(tempIds, Utils.handler(this, this.successCallback), Utils.handler(this, this.failCallback))
        }
        let sign = this._configData["sign"]
        console.log(this._configData, this._configData["sign"])
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_redbag_4 });
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG_REWARD, sign, this._entryWay)
        if (!needPopUp) {
            this.node.destroy();
        }
    }

    /**
     * 领取他人的红包奖励
     * @param event 
     */
    onClickGetOtherReward(event: Event) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_redbag_5 });
        let sign = this._configData["sign"]
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG_REWARD, sign, this._entryWay)
        this.node.destroy();
    }


    /** 点击了关闭 */
    onClickClose(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    }

    // 点击去玩牌
    onClickPlayPoker(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_redbag_6 });
        let currowGameID = ClientInfo.CurrentGameID
        GCache.SelectGame.checkQuickGame(currowGameID, null, inf_GameSceneType.Hall);
        this.node.destroy();
    }

    //销毁
    onDestroy() {
        //刷新自己的红包配置
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG, "", 1)
        if(!GCache.Activity.canRedBagShow()){
            // 红包分享次数用完，通知隐藏入口
			EventManager.dispatch(AppEvent.UPDATE_ACTIVITY_LIST);
		}
    }


    /**
     * 判断是否该弹起授权按钮 true 弹 false 不用弹p
     */
    checkPopupSub(): boolean {
        //未勾选不弹起
        if (!this._isCheck || Utils.isNull(this._configData["tmpl_id"])) {
            console.log("幸运红包:checkpopupsub:", 1)
            return false
        }
        //今天操作过不弹
        if (GCache.Activity.checkTodayRedbagSub()) {
            console.log("幸运红包:checkpopupsub:", 2)
            return false
        }
        let wxSetting = Platform.WxAuthSettingSubscriptions
        console.log("幸运红包:获取微信配置:", Platform.WxAuthSettingSubscriptions)
        console.log("幸运红包:获取微信配置:", wxSetting)
        if (Platform.isWXPlatform()) {
            return true;
        } else {
            console.log("幸运红包非微信平台")
            return false;
        }
    }


    /**
     * 点击订阅勾选
     * @param event 
     * @param customEventData 
     */
    onClickSub(event: Event, customEventData: string) {
        let flag = !this.subBtn.getComponent(Toggle).isChecked
        this._isCheck = flag
        let status = flag ? 1 : 2
        GCache.Activity.updateTodayRedbagCheck(status);
        let str = flag ? "幸运红包勾选了" : "幸运红包未勾选";
        console.log(str);
    }


    successCallback(res) {
        if(Utils.table_isEmpty(this._configData)){
            return;
        }
        console.log("幸运红包:订阅成功", res)
        if (res["errMsg"] == "requestSubscribeMessage:ok") {
            console.log("幸运红包订阅接口调用成功")
            let statusObj = {
                "accept": 1,
                "ban": 2,
                "reject": 3,
            }
            let status = Utils.number_valueOf(statusObj[res[this._configData["tmpl_id"]]])
            console.log("幸运红包订阅状态", status)
            if (status > 0) {
                if (status == 1) {
                    //发送订阅成功请求
                    EventManager.dispatch(AppEvent.NET_REQ_GIFT_REDBAG_SUB, GConstants.SubScene.RedBag)
                }else if (status == 3){
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请点击右上角‘···’图标，进入设置界面，打开订阅消息的接收通知" })
                }
                GCache.Activity.updateTodayRedbagSub(status)
            } else {
                console.log("幸运红包订阅参数错误")
            }
        } else {
            console.log("幸运红包订阅接口调用失败")
        }
        console.log("幸运红包成功回调关闭预制体")
        this.node?.destroy();
    }

    failCallback(res) {
        console.log("幸运红包:订阅失败", res)
        console.log("幸运红包失败回调关闭预制体")
        this.node?.destroy();
    }
}

