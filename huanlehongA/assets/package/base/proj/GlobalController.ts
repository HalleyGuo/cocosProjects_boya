/**
 * Name = GlobalController
 * URL = db://assets/proj/GlobalController.ts
 * Time = Mon Apr 18 2022 11:04:41 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { director, EventKeyboard, Game, game, Input, input, KeyCode, Scene, SceneAsset, sys, view } from "cc";
import { ClientInfo } from "../../../config/ClientInfo";
import { APPState, GameConfig } from "../../../config/GameConfig";
import { GameTxt } from "../../../config/GameTxt";
import { Logger } from "../../../utils/Logger";
import { Utils } from "../../../utils/Utils";
// import { PlayerMgr } from "../../game/gameScript/cache/PlayerMgr";
import { GCache } from "../cache/GCache";
import { AppEvent } from "../config/AppEvent";
import { AppSound } from "../config/AppSound";
import { GConstants } from "../config/GameConstant";
import { GameRes } from "../config/GameRes";
import { UIConfigData, UIID } from "../config/UIConfig";
import { Encrypt } from "../framework/crypto/Encrypto";
import { inf_GetPropItem } from "../framework/InterfaceDefines";
import { LayerManager } from "../framework/layer/LayerManager";
import { resLoader } from "../framework/loader/ResLoader";
import { AudioManager } from "../framework/manager/AudioManager";
import { EventManager } from "../framework/manager/EventManager";
import { PkgLoaderManager } from "../framework/manager/PkgLoaderManager";
import { ResLoaderManager } from "../framework/manager/ResLoaderManager";
import { SpineAniManager } from "../framework/manager/SpineAniManager";
import { INetMessage, INetPHPMessage } from "../framework/network/NetInterface";
import { Network, NetworkEvent, NetworkState } from "../framework/network/NetState";
import { BaseController } from "../framework/vc/BaseController";
import { Platform } from "../platform/Platform";
import { ActivityController } from "./controllers/ActivityController";
import { GameController } from "./controllers/GameController";
import { GoodsDataController } from "./controllers/GoodsDataController";
import { HallController } from "./controllers/HallController";
import { LadderController } from "./controllers/LadderController";
import { LoginController } from "./controllers/LoginController";
import { MatchController } from "./controllers/MatchController";
import { MessageController } from "./controllers/MessageController";
import { PopupController } from "./controllers/PopupController";
import { PrivateController } from "./controllers/PrivateController";
import { RankController } from "./controllers/RankController";
import { ReportController } from "./controllers/ReportController";
import { ShareController } from "./controllers/ShareController";
import { UserController } from "./controllers/UserController";
import { GCmdMapping } from "./gnet/GCmdMapping";
import { GlobalCmdBinding, GlobalCmdHead, GlobalCmdHeadPHP } from "./gnet/GlobalCmd";
import { GPBWriteAndRead } from "./gnet/GPBWriteAndRead";
import { GSocket } from "./gnet/GSocket";

class _GlobalController extends BaseController {
    //切换场景次数
    private countChangeScene: number = 0;
    /** 生命周期队列 */
    private _cycleLifeQuene: Array<any> = [];

    private static _instance = null;
    public static get instance(): _GlobalController {
        if (!this._instance || this._instance == null) {
            this._instance = new _GlobalController("GlobalController");
        }
        return this._instance;
    }
    //重连超时句柄
    _handlerNetOutTime = null;
    //实例化
    constructor(name: string) {
        super(name)
        PkgLoaderManager.init();
        this.initInput();
    };

    /** 初始化基础事件监听 */
    initInput() {
        
        Network.getInstance();
        this.clearAllListener();
        /** 系统后台事件 */
        game.on(Game.EVENT_HIDE, function () {
            GameConfig.instance.ApplicationState = APPState.HIDE

            EventManager.dispatch(AppEvent.SYS_SHOW_OR_HIDE, GameConfig.instance.ApplicationState)
        })
        /** 系统前台事件 */
        game.on(Game.EVENT_SHOW, function () {
            GameConfig.instance.ApplicationState = APPState.SHOW
            EventManager.dispatch(AppEvent.SYS_SHOW_OR_HIDE, GameConfig.instance.ApplicationState)
        })
        /** 按键监听 */
        if (sys.platform == sys.Platform.DESKTOP_BROWSER) {
            input.on(Input.EventType.KEY_DOWN, this.onkeyDownCallback, this);
        }
        /** 网络名称变化 */
        game.on(NetworkEvent.CHANGE_NAME, function () {
            EventManager.dispatch(AppEvent.SYS_NET_CHANGE_NAME, Network.getInstance().name)
        })
        /** 网络状态变化 */
        game.on(NetworkEvent.CHANGE_STATE, function () {
            EventManager.dispatch(AppEvent.SYS_NET_CHANGE_STATE, Network.getInstance().state)
        })
        /** 窗口尺寸大小变化 */
        view.setResizeCallback(() => {
            EventManager.dispatch(AppEvent.SYS_WINDOW_ADAPTIVE);
            EventManager.dispatch(AppEvent.SYS_WINDOW_CHANGE);
        })
    }

    //清理事件监听
    clearAllListener() {
        game.off(Game.EVENT_HIDE);
        game.off(Game.EVENT_SHOW);
        game.off(NetworkEvent.CHANGE_STATE);
        game.off(NetworkEvent.CHANGE_NAME);
        if (sys.platform == sys.Platform.DESKTOP_BROWSER) {
            input.off(Input.EventType.KEY_DOWN);
        }
    }

    //按键监听
    onkeyDownCallback(event: EventKeyboard) {
        console.log(`***********按键监听 keyCode:${event.keyCode}********`);
        switch (event.keyCode) {
            case KeyCode.F1:
                EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: 1 })
                break;


            case KeyCode.F2:
                break;
            case KeyCode.F3:
                EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: GConstants.GoodsListID.limitPack })
                break;

            case KeyCode.F5: //请求重连
                break;
            case KeyCode.F6: //请求重连
                // EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_KOUDI, null)
                break;

            case KeyCode.ESCAPE: //踢到登录
                break;
            default:
                break;
        }
    }
    
    public init() {
        /** 初始化音效控制器 */
        AudioManager.init();
        /** 初始化资源管理控制器 */
        ResLoaderManager.init();
        /** 初始化Spine管理控制器 */
        SpineAniManager.init();
		/** 初始化弹窗控制器 */
		PopupController.init();
        /** 初始化登录控制器 */
        LoginController.init();
        /** 初始化大厅控制器 */
        HallController.init();
        /** 初始化游戏场景控制器 */
        GameController.init();
        /** 初始化活动控制器 */
        ActivityController.init();
        /** 初始化信箱控制器 */
        MessageController.init();
        LadderController.init();
        RankController.init();
        /** 初始化物品控制器 */
        GoodsDataController.init();
	/** 初始化私人房控制器 */
        MatchController.init()
        /** 初始化私人房控制器 */
        PrivateController.init()
        /**初始化分享 */
        ShareController.init();
        /** 初始化数据上报控制器 */
        ReportController.init();
        /** 初始化用户控制器 */
        UserController.init()
    }
    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        /**重连失败弹窗 */
        this.addModelListener(AppEvent.NET_RECONNECT_TIMEOUT_DIALOG, this.onShowConnectTimeOutDialog)
        /**检查网络连接状态 */
        this.addModelListener(AppEvent.NET_CHECK_NET_STATUS, this.checkNetStatus);
        
        this.addModelListener(AppEvent.SYS_APP_START, this.onAppStart)
        //程序生命周期
        this.addModelListener(AppEvent.SYS_APP_LIFE, this.appLifeChange)
        //前后台事件
        this.addModelListener(AppEvent.SYS_SHOW_OR_HIDE, this.processApplicationActions)
        //网络状态切换
        this.addModelListener(AppEvent.SYS_NET_CHANGE_STATE, this.networkChange)
        //开启聊天服
        this.addModelListener(AppEvent.NET_START_CONNECT, this.startGSConnect)
        //开启心跳
        this.addModelListener(AppEvent.NET_HEART_BEAT_ONLOADING, this.heartbeatOnLoading)

        //发送数据
        this.addModelListener(AppEvent.NET_SEND_MSG, this.sendSocketMsg)

        //切换场景
        this.addModelListener(AppEvent.VIEW_SCENE_TO_CHANGE, this.changeScene)

        //更新协议解析
        this.addModelListener(AppEvent.SYS_UPDATE_PROTOBUF, this.updatePBConf)
        //更新命令绑定映射
        this.addModelListener(AppEvent.SYS_UPDATE_CMDMAPPING, this.updateCmdMapping)
        //分包加载任务被中断
        this.addModelListener(AppEvent.SYS_PACKAGE_LOAD_TASK_CANCLE, this.receiveCanclePkgLoadTask)
        //更新心跳间隔
        this.addModelListener(AppEvent.SYS_UPDATE_HEART_TIME, this.updateHeartTime)

        //新大厅事件
        this.addModelListener(AppEvent.NET_RECEIVE_MSG_PHPNEW, this.receiveNetPhpMsg)

        //推送消息
        this.addModelListener(AppEvent.NET_RECEIVE_PHP_PUSH_MSG, this.receivePhpPushMsg)
        //广播支付银币
        this.addModelListener(AppEvent.NET_RECEIVE_PHP_PUSH_PAY_MONEY, this.receivePhpPushPayMoney)
        /** 调用IOS支付 */
        this.addModelListener(AppEvent.NOTIFY_IOS_PAY, this.reqIosPay)

    }
    /** 程序的生命周期 */
    appLifeChange(event: string, param) {
        this.print(`*******【Sys cycle change to ${param}】*********`);
        if (param == GConstants.AppRunLife.MainScence) {
        } else if (param == GConstants.AppRunLife.RunScence) {
            GCache.firstRunLoading = true;
            Logger.open(ClientInfo.DEBUG);
            GCache.init();
            this._cycleLifeQuene = [];
            //全局控制器初始化附加载
            this.init();
            this.addScheduler(0.01, Utils.handler(this, this.onSchedulerUpdate))
        } else if (param == GConstants.AppRunLife.Login_Will_Open) {
            // GCache.User.initSubClass();
            // GCache.reloadSubClass();
        } else if (param == GConstants.AppRunLife.Login_Closed) {
            // OrderRecode.instance.startRun();
        }
        this._cycleLifeQuene.push(param);

        // this.print("当前生命周期队列", this._cycleLifeQuene);
    }

    /** 监听app启动消息 */
    onAppStart(eventId: string, param: Object){
        
        console.log("分享---监听app启动消息", param != null ? param["query"] : "null");
        if(!Utils.isNull(param) && !Utils.isNull(param["query"]) && GCache.WxShareData){
            console.log("分享---监听app启动分享消息，param[query]=", param["query"])
            GCache.WxShareData.resetXShareQuery(); // 重置分享数据
            param["query"]["scene"] = param["scene"]; //来源场景id 
            GCache.WxShareData.updateWXShareQuery(param["query"] || {shareType: -1 }, true);
        }
    }

    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        this.print(`[系统前后台事件]:${state == APPState.SHOW && "前台" || "后台"}`);
        if (!GCache.firstRunLoadSuccess) {
            return;
        }
        if (state == APPState.SHOW) {
            AudioManager.getInstance().resumeAll();
        } else if (state == APPState.HIDE) {
            AudioManager.getInstance().pauseAll();
        }
    }

    // 重连超时弹窗
    onShowConnectTimeOutDialog(event: string, param){
        if(param != null){
            if (param["tag"] == "show") {
                PopupController.getInstance().onOpenView("", UIID.PopWindow, param["param"]);
            }else{
                PopupController.getInstance().onCloseView("", UIID.PopWindow);
            }
        }
    }
    
    /**检查网络连接状态 */
    checkNetStatus(){
        if(Network.getInstance().state == NetworkState.ONLINE){
            Platform.updateNetWorkType()
        }
    }

    /** 网络状态改变 */
    networkChange(event: string) {
        // if (Network.getInstance().state == NetworkState.OFFLINE) {
        //     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.netWorkDisconnected })
        // }else{
        //     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.netWorkConnected })
        // }
        // 网络连接状态
        GSocket.instance.checkReConnect(Network.getInstance().state == NetworkState.ONLINE)
    }

    /**开启网络连接 */
    startGSConnect(event: string, urlOption: any) {
        this.print("net---开启网络连接===>url= " + urlOption, "网络状态:" + Network.getInstance().state)
        if (Network.getInstance().state != NetworkState.ONLINE) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.netWorkErrorTips })
            EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
            EventManager.dispatch(AppEvent.NET_RECEIVE_LOGIN_FAIL)
            return;
        }
        this.print("输出网络连接状态:", GSocket.instance.isConnected())
        if (GSocket.instance.isConnected() == false) {
            EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING);
        }
        GSocket.instance.startConnect(urlOption)
        EventManager.dispatch(AppEvent.SYS_START_CONNECT); // 开始连接
    }
    /** 心跳 */
    heartbeatOnLoading(event: string, state: boolean = false) {
        GSocket.instance.heartbeatOnLoading(state)
    }
    /** 发送socket消息 */
    sendSocketMsg(event: string, param: INetMessage) {
        if (param && param.cmd) {
            GSocket.instance.sendMsg(param.cmd, param.body, param.timeout)
        }
    }

    /**切换场景 */
    changeScene(event: string, param: any) {
        this.print(`即将切换场景：>>>${param?.next}`)
        if (this.countChangeScene < 1) {
            //首次切换 预加载资源
            resLoader.load(GameRes.Prefab_Login.bundle, GameRes.Prefab_Login.path)
        }
        if (param && param.next) {
            director.preloadScene(param.next, (error: null | Error, sceneAsset?: SceneAsset) => {
                if (!error) {
                    LayerManager.clear()
                    director.loadScene(param.next, (error: null | Error, scene?: Scene) => {
                        if (scene) {
                            this.countChangeScene = this.countChangeScene + 1
                            if (param.success) {
                                param.success.call(param.next)
                            }
                        }
                    })
                } else {
                    Logger.error(error)
                    if (param.fail) {
                        param.fail.call(param.next)
                    }
                }
            });
        } else {
            Logger.error("场景切换失败，param.next 不存在")
            if (param.fail) {
                param.fail.call(param.next)
            }
        }
    }

    /** 协议解析更新  0读 1写*/
    updatePBConf(event, type, arrayList) {
        if (type == 0) {
            GPBWriteAndRead.Read.updateCmdArrayFunc(arrayList)
        } else if (type == 1) {
            GPBWriteAndRead.Write.updateCmdArrayFunc(arrayList)
        }
    }
    /** 更新命令绑定映射 */
    updateCmdMapping(event, cmdBindingList) {
        if (Utils.table_isEmpty(cmdBindingList)) {
            GCmdMapping.initCommonMapping();
            return;
        }
        cmdBindingList = Utils.table_verify(cmdBindingList)
        GCmdMapping.pushHeadMapping(cmdBindingList)

    }
    /** 更新心跳间隔 */
    updateHeartTime(event, time: number) {
        GSocket.instance.setHeartTime(time)
    }
    /** 定时器的回调 */
    onSchedulerUpdate() {
        GSocket.instance.checkReceiveQueve()
    }
    /** 收到php端的消息 */
    receiveNetPhpMsg(event: string, respData: INetPHPMessage, reqData) {
        if (!respData.cmd || !respData.body) {
            return
        }
        let reqSSID = null
        //php请求参数
        if (reqData) {
            reqSSID = reqData.ssid
        }
        let errorInfo = this.generateErrorInfo(respData.body, reqSSID)
        let eventBindindCmd = GlobalCmdHead.PHP_CMD_CONSTANT + respData.cmd

        let p_ISSuccess = false
        let p_RespData = errorInfo
        let p_ReqParam = reqData
        if (!errorInfo.errorTips && respData.body) {
            p_ISSuccess = true
            p_RespData = respData.body["info"]
        }
        if (eventBindindCmd == GlobalCmdHeadPHP.PHP_KEEPALIVE) {
            GSocket.instance.stopKeepAliveTimeOuter()
        }
        Logger.logModel(`[NetReceive] ：收到来自大厅的消息cmd = {[16进制] ${Utils.number_formatToHex(eventBindindCmd)}} action = ${GCmdMapping.getActionByCmd(eventBindindCmd)}`)
        let eventID = GCmdMapping.getEventIDByCmd(eventBindindCmd)
        if (eventID) {
            EventManager.dispatch(eventID, p_ISSuccess, p_RespData, p_ReqParam)
        } else {
            Logger.logNet(`undifine ==>收到cmd = ${eventBindindCmd} 的消息 但是没有找到对应的事件绑定`)
        }

    }
    /**
     * 获取通用错误信息
     * @param packetInfo 下发的数据包
     * @param ssid 请求的ssid
     */
    generateErrorInfo(packetInfo, ssid) {
        let errorArray = {
            errorType: "",
            errorTips: null,
            extraInfo: {},
        }

        if (!packetInfo) {
            return errorArray
        }
        let errorType = packetInfo.type
        let errorTips = null;
        let status = packetInfo.status;

        if (Utils.isNull(errorType)) {
            errorType = ""
        }
        if (Utils.isNull(status)) {
            status = 1
        }
        if (Utils.isArray(packetInfo) == false && Utils.isObject(packetInfo) == false) {
            errorTips = GameTxt.networkReqError
        } else {
            if (status == 1) {
                errorTips = packetInfo.msg
            }
            if (errorTips == "") {
                errorType = errorType.toString()
                let majorType = errorType.substring(0, 0)
                let minorType = errorType.substring(2, 2)

                errorType = `phpError${majorType}_${minorType}`
                errorTips = GameTxt[errorType] || GameTxt.networkReqError
            }
            if (errorType == 2 && Utils.string_isEmpty(ssid) == false) {//会话超时
                //登录成功后会话超时 需要重新登录
                this.print("会话超时 需要重新登录 还没做")
            }
        }

        errorArray = {
            errorType: errorType,
            errorTips: errorTips,
            extraInfo: packetInfo.info || {},
        }
        return errorArray
    }
    /** receive：PHP推送消息 */
    receivePhpPushMsg(event: string, respData) {
        if (!respData.result) {
            return
        }
        respData.result = Utils.table_verify(respData.result)
        let mtype = respData.result["mtype"];
        this.print("PHP推送: 收到一条消息 mtype = " + mtype)
        let str = "PHP推送:"
        let body = null;
        console.log('receivePhpPushMsg', respData)
        switch (mtype) {
            //1 和 17 是私信
            case 1:  //此时是私信,兼容老四川

                break;
            case 2:  //此时是房间任务消息
                body = respData.result["info"];
                this.dump(body, str + "房间任务消息")
                break;
            case 6:
            case 10:
            case 11:
            case 12:
                break;
            case 13:
                let field = Utils.number_valueOf(respData.result["info"]["field"], null); //0:银币, 1:金条 3:兑换券
				let value = Utils.number_valueOf(respData.result["info"]["value"], null);
				if (!Utils.isNull(field) && !Utils.isNull(value)) {
					if (field == 0 || field == 1 || field == 2 || field == 3) {
						GCache.User.updateUserMoneyByID(field, value);
                        // let myPlayer = PlayerMgr.getInstance().myPlayerInfo;
						// if (myPlayer) {
						// 	let moneyID = GCache.Desk.MoneyTypeID;
						// 	let money = GCache.User.getUserMoneyByID(moneyID);
						// 	myPlayer.money = money;
						// }
						//用户信息有更新
						EventManager.dispatch(AppEvent.USER_UPDATE_INFO);
                    }
                }
                this.dump(body, str + "刷新用户信息");
                break;
            case 15:
                break;
            case 16:
                body = respData.result["info"];
                this.dump(body, str + "完成牌局任务");
                break;
            case 17:
                body = respData.result["info"];
                this.dump(body, str + "收到私信");
                EventManager.dispatch(AppEvent.NET_CMD_REQ_WATCH);
                break;
            case 19:
                this.dump(body, str + "代理商注册成功");
                break;
            case 20:
                body = respData.result["info"];
                body["ip"] = body["ip"]
                body["port"] = body["port"]
                this.dump(body, str + "立即切换大厅IP与端口");
                break;
            case 21:
                break;
            case 27:
                body = respData.result["info"];
                this.dump(body, str + "推送银元场当前牌局数");
                break;
            case 28:
                this.dump(body, str + "新物品箱 线下物品兑换推送");
                break;
            case 29:
                body = respData.result["info"];
                this.dump(body, str + "物品箱 刷新物品箱数据 入口显示小红点消息体 ");
                // GCache.BackPack.updateBagDataByChangeData(body)
                break;
            case 30:
                this.dump(body, str + "物品箱 领奖记录入口显示小红点");
                break;
            case 31:
                body = respData.result["info"];
                body["agentphone"] = body["agentphone"]
                this.dump(body, str + "代理商电话");
                break;
            case 32:
                this.dump(body, str + "推送银元场当前牌局数");
                break;
            case 34:
                this.dump(body, str + "接收子游戏 | 子模块的推送信息");
                break;
            case 36:
                body = respData.result["info"];
                body["propsId"] = body["propsId"]
                this.dump(body, str + "装扮道具Id");
                break;
            case 999:
                body = respData.result["info"];
                this.dump(body, str + "刷新服务器地址");
                break;
            case 998:
                body = respData.result["info"];
                let param = {
                    txt_desc: body,         //正文内容
                    alignLeftTop: true,
                    notshowClose: true,
                    buttonsMap: [{}],
                }
				EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.PopWindow, param)
                this.dump(body, str + "推送弹窗");
                break;
            case 996:
                body = respData.result["giftTip"];
                this.dump(body, str + "礼包推送文案(用于已拥有的头像框，先弹购买成功，再弹折现成其他道具)");
                break;
            case 997:
                body = {
                    notice_msg: respData.result["notice_msg"],
                    notice_type: respData.result["notice_type"],
                };
                this.dump(body, str + "强制实名弹窗");
                break;
            case 1001:
                this.dump(body, str + "存钱罐集满了");
                break;
            case 1010:
                let dataLadder = Encrypt.JsonDecode(respData.result.info);
                if (Utils.table_isEmpty(dataLadder)){
                    return;
                }
        
                for (let i = 0; i < dataLadder.length; i++) {
                    const element = dataLadder[i];
                    if (element.mid == GCache.User.getUserMid()){
                        let curGameId = GCache.SelectGame.getCurGameId();
                        if(curGameId == ClientInfo.CurrentGameID){
                            // 只更新主游戏好友天梯分
                            Platform.setPlatformCloudStorage([{
                                key: 'ttScoreRank',
                                value: element.WinPoint || 0
                            }], (res)=>{
                                console.log('设置天梯分数=>', element.WinPoint || 0);
                                // 更新游戏好友数据
                                if(Platform.isWXPlatform() && Platform.WxAuthSettingFriends == 1){
                                    let data = {}
                                    data["reLoad"] = true;
                                    GCache.SubContext.postMessage(data);
                                }
                            })
                        }

                        let ladderScoreChange = element.WinPoint - GCache.User.getGamePlayRecordByKey(curGameId, GConstants.UserGameRecodeKey.LadderScore);
                        GCache.User.updateGamePlayRecordByKey(curGameId, GConstants.UserGameRecodeKey.LadderScore, element.WinPoint)
                        GCache.User.updateGamePlayRecordByKey(curGameId, GConstants.UserGameRecodeKey.LadderScoreChange, ladderScoreChange)
                        
                        GCache.User.setVipProtectionCount(element.Protect || 0);
                    }
                }
                EventManager.dispatch(AppEvent.LADDER_SCORE_CHANGE, dataLadder);
                break;
            case 1011:
                body = respData.result["info"];
                this.dump(body, str + "邀请消息");
                PrivateController.getInstance().receivePrivateRoonInviteBroadcast(body)
                break;
            case 1012:
                let info = respData.result["info"];
                body = {
                    "asrData": info["asrData"],
                    "url": info["url"],
                    "mid": info["mid"]
                };
                this.dump(body, str + "语音广播消息");
                EventManager.dispatch(AppEvent.NOTIFY_CHAT_VOICE, body);
                break;
            case 1013:
                let infoData = respData.result["info"];
                GCache.Activity.updateGameBoxConfByPhp(infoData);
                // 对局宝箱奖励推送
                EventManager.dispatch(AppEvent.EVENT_GAME_BOX_REWARD, infoData);
                break;
            case 1014:// 看视频免费领取奖励
                GCache.Activity.updateFreeRewardTasks(respData.result["info"]);
                break;
            default:
                this.print(str + "未识别的推送数据 ");
                break;
        }
    }
    /** 广播支付银币 */
    receivePhpPushPayMoney(event: string, respData) {
        respData = Utils.table_verify(respData);
        this.print("PHP推送: 广播支付银币", respData)

        let detailData = Encrypt.JsonDecode(respData.data);
        this.print("PHP推送: 数据解析", detailData)
        switch (respData.type) {
            case 0:   //老的支付广播接口

                break;
            case 1:   //购买金条

                break;
            case 3:   //购买VIP

                break;
            case 4:   //新的支付广播接口(特价礼包)
                this.detailPaySuccess(detailData);
                break;
            case 6:   //首充购买推送

                break;

            case 7:   //保险箱购买

                break;

            case 8://充值礼包推送(首充)
                this.detailBuyGiftSuccess(detailData);
                break;
            case 9://激活破产回馈
                break;

            case 10://存钱罐


                break;
            case 19://周卡
                this.detailPaySuccess(detailData);
                break;
            case 21://幸运银币
                this.detailPaySuccess(detailData);
                break;
            case 22://摇钱树
                this.detailPaySuccess(detailData);
                break;
            case 24://新手、回归活动
                this.detailPaySuccess(detailData);
                break;
            case 25:// 超级存钱罐
                this.detailPaySuccess(detailData);
                GCache.User.setTodayLocalRecord("hasClickMenuPiggyBank", false);
                break;
            case 26:// 超级疯狂礼包
                this.detailPaySuccess(detailData);
                GCache.Activity.rewardSuperPayConf(null, Number(detailData["item_id"]))
                break;
            default:
                break;
        }
        EventManager.dispatch(AppEvent.NET_REQ_VIP_CONFIG); //刷新VIP配置
        EventManager.dispatch(AppEvent.NOTIFY_PAY_SUCCESS, {type: respData.type, detailData: detailData});
    }
    /** 处理支付成功 */
    detailPaySuccess(detailData) {
        this.print("处理支付成功====>", detailData);
        if (Utils.table_isEmpty(detailData)) {
            return;
        }
        //获得的物品信息
        let awardData: Array<inf_GetPropItem> = [];

        if (Utils.number_valueOf(detailData["gold"]) > 0) {
            let prop = Utils.clone(GConstants.GoodsType.SILVER_COIN);
            let propInfo = GCache.PropsConf.getPropsInfoById(prop["id"]);
            let url = GCache.PropsConf.getPropIconUrlByID(prop["id"])
            if (propInfo && propInfo["item_name"]) {
                let oneData: inf_GetPropItem = {
                    icon: url,
                    name: propInfo["item_name"],
                    num: Utils.number_valueOf(detailData["gold"]),
                }
                awardData.push(oneData)
            }
        }
        if (Utils.number_valueOf(detailData["diamond"]) > 0) {
            let prop = Utils.clone(GConstants.GoodsType.DIAMOND);
            let propInfo = GCache.PropsConf.getPropsInfoById(prop["id"]);
            let url = GCache.PropsConf.getPropIconUrlByID(prop["id"])
            if (propInfo && propInfo["item_name"]) {
                let oneData: inf_GetPropItem = {
                    icon: url,
                    name: propInfo["item_name"],
                    num: Utils.number_valueOf(detailData["diamond"]),
                }
                awardData.push(oneData)
            }
        }
        
        // let myPlayer = PlayerMgr.getInstance().myPlayerInfo;
        // if (myPlayer) {
        //     let moneyID = GCache.Desk.MoneyTypeID;
        //     let money = GCache.User.getUserMoneyByID(moneyID);
        //     myPlayer.money = money;
        // }

        let payMoney = Utils.number_valueOf(detailData["gold"]); //获得银币

        let award_gold = 0; //加赠得到的银币信息
        let award_diamond = 0; //获得的兑换券新
        let award_props = {}; //加赠信息

        //合并加赠信息
        let privilege = Utils.table_verify(detailData.privilege);
        if (privilege["status"] != null) {
            award_gold = award_gold + Utils.number_valueOf(privilege["gold"]);
            award_diamond = award_diamond + Utils.number_valueOf(privilege["diamond"]);
            if (Utils.table_isEmpty(privilege["props"]) == false) {
                award_props = privilege["props"];
            }
        }
        let bouns = Utils.table_verify(detailData["bouns"]);
        award_gold = award_gold + Utils.number_valueOf(bouns["gold"], 0);
        award_diamond = award_diamond + Utils.number_valueOf(bouns["diamond"], 0);
        if (Utils.table_isEmpty(bouns["props"]) == false) {
            for (let key in bouns["props"]) {
                if (Object.prototype.hasOwnProperty.call(bouns["props"], key)) {
                    if (isNaN(Number(key)) == false) {
                        award_props[Number(key)] = bouns["props"][key];
                    } else {
                        award_props[key] = bouns["props"][key];
                    }

                }
            }
        }
        let desc = String("成功购买*银币").replace("*", Utils.string_moneyToShortNumber(payMoney,true));
        //加赠银币
        if (award_gold > 0) {
            desc = desc + String(",加赠*银币").replace("*", String(award_gold));

            let prop = Utils.clone(GConstants.GoodsType.SILVER_COIN);
            let propInfo = GCache.PropsConf.getPropsInfoById(prop["id"]);
            let url = GCache.PropsConf.getPropIconUrlByID(prop["id"])
            if (propInfo && propInfo["item_name"]) {
                let oneData: inf_GetPropItem = {
                    icon: url,
                    name: propInfo["item_name"],
                    num: award_gold,
                    newAdd: true,
                }
                awardData.push(oneData)
            }
        }
        //加赠兑换券
        if (award_diamond > 0) {
            desc = desc + String(",加赠*兑换券").replace("*", String(award_diamond));
            let prop = Utils.clone(GConstants.GoodsType.DIAMOND);
            let propInfo = GCache.PropsConf.getPropsInfoById(prop["id"]);
            let url = GCache.PropsConf.getPropIconUrlByID(prop["id"])
            if (propInfo && propInfo["item_name"]) {
                let oneData: inf_GetPropItem = {
                    icon: url,
                    name: propInfo["item_name"],
                    num: award_diamond,
                    newAdd: true,
                }
                awardData.push(oneData)
            }
        }
        //加赠道具
        for (let propID in award_props) {
            if (Object.prototype.hasOwnProperty.call(award_props, propID)) {
                let num = award_props[propID];
                let propInfo = GCache.PropsConf.getPropsInfoById(propID);
                let url = GCache.PropsConf.getPropIconUrlByID(propID)
                if (propInfo && propInfo["item_name"]) {
                    desc = desc + ",加赠" + propInfo["item_name"] + "x" + num;
                    let oneData: inf_GetPropItem = {
                        icon: url,
                        name: propInfo["item_name"],
                        num: num,
                        newAdd: true
                    }
                    awardData.push(oneData);
                }
            }
        }
        console.log("支付成功，描述文本:" + desc);
        console.log("支付成功，获得的物品:" + awardData)
        if (awardData.length > 0) {
            console.log("显示恭喜获得===>", awardData);
            //通知:恭喜获得
            PopupController.getInstance().onOpenView("", UIID.GetPropPrefab, awardData)
        }
        //请求更新道具 待定
        EventManager.dispatch(AppEvent.NET_REQ_PROPS_INFO);
        //更新本地资产
        if (Utils.isNotNull(detailData["cur_money"])) {
            let value = 0;
            value = Utils.number_valueOf(detailData["cur_money"]);
            GCache.User.updateUserMoneyByID(0, value);
        }
    }
    //处理礼包支付成功 type = 8
    detailBuyGiftSuccess(detailData) { 
        this.print("detailBuyGiftSuccess 处理支付成功====>", detailData);
        if (Utils.table_isEmpty(detailData)) {
            return;
        }
        //获得的物品信息
        let awardData = [];
        if (Utils.isNotNull(detailData["buy"])) {
            for (let key in detailData["buy"]) {
                if (Object.prototype.hasOwnProperty.call(detailData["buy"], key)) {
                    let num = Utils.number_valueOf(detailData["buy"][key]);
                  
                    if (num > 0) { 
                        let conf = GCache.PropsConf.getPropsInfoById(key);
                        let icon = detailData["gicons"][key];
                        if (Utils.string_isEmpty(icon)) { 
                            let url = GCache.PropsConf.getPropIconUrlByID(key)
                            icon = url;
                        }
                        let tmp:inf_GetPropItem = {
                            num: num,
                            icon: icon,
                            name: conf['item_name'],
                            newAdd: false,
                        }
                        awardData.push(tmp);
                    }
                    
                }
            }
        }
        
        if (Utils.isNotNull(detailData["extra"])) {
            for (let key in detailData["extra"]) {
                if (Object.prototype.hasOwnProperty.call(detailData["extra"], key)) {
                    let obj = detailData["extra"][key];
                    let gname = obj['gname'];
                    let num = Utils.number_valueOf(obj['gnum']);
                    let icon = obj['gicon'];
                    if (num > 0) {
                        let tmp:inf_GetPropItem = {
                            name:gname,
                            num: num,
                            icon: icon,
                            newAdd: true,
                        }
                        awardData.push(tmp);
                    }                   
                    
                }
            }
        }
        //恭喜获得
        if (awardData.length > 0) {
            console.log("显示恭喜获得===>", awardData);
            //通知:恭喜获得
            // PopupController.getInstance().onOpenView("", UIID.GongXiHuoDePrefab, awardData)
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GetPropPrefab, awardData)
        }
        EventManager.dispatch(AppEvent.NET_REQ_PROPS_INFO);
        //更新本地资产
        if (Utils.isNotNull(detailData["total_property"])) {
            for (let key in detailData["total_property"]) {
                if (Object.prototype.hasOwnProperty.call(detailData["total_property"], key)) {
                    let value = Utils.number_valueOf(detailData["total_property"][key]);
                    GCache.User.updateUserMoneyByID(Number(key), value);
                }
            }
        }
    }
    /** 取消了分包加载任务 */
    receiveCanclePkgLoadTask(event, taskID) {
        if (taskID == GConstants.PkgLoaderTaskList.Game) {
            this.print("游戏分包任务加载取消了 重置cmd绑定命令和pb协议解析");
            //初始化绑定绑定映射
            EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING);
            GPBWriteAndRead.Write.initCommonCmd(GlobalCmdBinding, true);
            GPBWriteAndRead.Read.initCommonCmd(GlobalCmdBinding, true);
            //初始化UI配置
            LayerManager.initUIConfig(UIConfigData);
        }
    }

    /**请求ios支付 */
    reqIosPay(event, param:any){
        PopupController.getInstance().onOpenView("", UIID.IosRechargePrefab,param);
    }

    /**加载音效资源包 */
    loadRemoteAudio(bundle: string){
        let onProgress = (finished: number, total: number, item) => {
			let progress = (finished / total) * 100;
		}
		let onComplete = (err: Error | null, data) => {
			EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC, AppSound.BgHall);
		}
		AudioManager.getInstance().preLoadAudioDir(bundle, "",onProgress, onComplete)
    }
}

export const GlobalController = _GlobalController.instance