/**
 * Name = GSocket
 * URL = db://assets/proj/GSocket.ts
 * Time = Wed Apr 13 2022 18:43:26 GMT+0800 (中国标准时间)
 * Author = xueya
 * 全局gloablSocket
 */

import { GameConfig } from "../../../../config/GameConfig";
import { GameTxt } from "../../../../config/GameTxt";
import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { EventManager } from "../../framework/manager/EventManager";
import { SchedulerManager } from "../../framework/manager/SchedulerManager";
import { IRequestProtocol, IResponseProtocol } from "../../framework/network/NetInterface";
import { NetManager } from "../../framework/network/NetManager";
import { NetConnectOptions, NetNode } from "../../framework/network/NetNode";
import { Network, NetworkState } from "../../framework/network/NetState";
import { WebSocketTask } from "../../framework/network/WebSocketTask";
import { BaseController } from "../../framework/vc/BaseController";
import { GCmdMapping } from "./GCmdMapping";
import { GPBAdaptive } from "./GPBAdaptive";
import { GlobalCmdHead, GlobalCmdHeadPHP } from "./GlobalCmd";
import { GlobalProtocol } from "./GlobalProtocol";

//接收到的php消息缓存队列
const ReceivePHPDataQueve: Array<IResponseProtocol> = []
//每次处理的数量
const ReceiveMaxDetail = 3

export class GSocket extends BaseController {

    private static _instance = null;
    public static get instance(): GSocket {
        if (!this._instance || this._instance == null) {
            this._instance = new GSocket();
        }
        return this._instance;
    }
    //发送php数据的队列
    private reqPhpSendDataQuene = [];
    //socket实体
    private netNode: NetNode | null = null;
    private socketIndex: number | null = null;
    //数据包装
    private PB: GPBAdaptive = null;

    private _globalProtocol = null;
    //保活句柄
    private keepAliveHandler = null
    //保活发送间隔(秒)
    private keepAliveTimer = 5 * 60;
    //保活超时句柄
    private keepAliveTimeOuterHandler = null;
    //保活超时检测间隔(秒)
    private keepAliveTimeOuterTimer = 6;

    //最大重连次数
    public static maxReConnectNum = 3;

    /**是否显示重连提醒 */
    private _isShowConnect: boolean = false;
    
    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        this.addModelListener(AppEvent.NET_RECONNECT_TIMEOUT, this.onSocketConnectTimeOut)
        this.addModelListener(AppEvent.NET_CONNECT_ERROR, this.onSocketConnectError)
        this.addModelListener(AppEvent.HIDE_COMMON_DIALOG, this.onHideCommonDialog)
    }

    //当前已重连
    //实例化
    constructor() {
        super("GSocket");
        this.onCreateNetNode();
        this.PB = new GPBAdaptive();
        //刷新cmd队列
        GCmdMapping.initCommonMapping()
    };

    _releastNetNode(){
        if(this.netNode){
            this.netNode.dtor()
            this.netNode = null;
        }
        NetManager.getInstance().removeNetNodeAll()
    }

    /**网络连接错误 */
    onSocketConnectError(){
        Logger.logNet("net-----------GSocket onSocketConnectError 连接错误，重连", `, index:${this.socketIndex}`)
        this.callNetNodeFun("resetReconnectNums",GSocket.maxReConnectNum)
        this._releastNetNode();
        this.startConnect(GameConfig.instance.AppUrlConf.Socket);
    }
    
    /**创建网络对象 */
    protected onCreateNetNode(){
        [this.netNode, this.socketIndex] = NetManager.getInstance().addNetNode()
        let globalProtocol = new GlobalProtocol()
        if (this.netNode) {
            this.netNode.init(new WebSocketTask(), globalProtocol, null, Utils.handler(this, this.onMessage));
        }
        this._globalProtocol = globalProtocol
    }

    //开启连接
    startConnect(url: string) {
        if(this.isConnected()){
            return;
        }
        if (!url) {
            return
        }
        if(this.isCloseed()){
            // 链接已经被关闭了，销毁重新创建，解决无法再次连接的问题
            NetManager.getInstance().removeNetNode(this.socketIndex)
            this.netNode = null;
        }
        if (!this.netNode) {
            this.onCreateNetNode();
        }
        //发送的数据结构
        let options = {
            url: url,
            autoReconnect: GSocket.maxReConnectNum
        }
        //设置成功与错误的回调
        let optionsCallback = {
            error: Utils.handler(this, this.errorConnectedCallback),
            connected: Utils.handler(this, this.connectedCallback),
            disconnect: Utils.handler(this, this.disconnectCallback),
            connectouttime: Utils.handler(this, this.connectOutTime),
            notifyCallBack: Utils.handler(this, this.notifyCallBack),
        }
        NetManager.getInstance().setNetNodeCallback(this.socketIndex, optionsCallback)
        //开启连接
        Logger.logNet("net---GSocket 主动开启连接")
        NetManager.getInstance().connect(this.socketIndex, options)
    }

    //断开连接
    closeConnect(param = null) {
        Logger.logNet(`net----GSocket---GSocket${param == null ? "主动" : "被动"} 断开连接 `, `, index:${this.socketIndex}`)
        if (this.netNode) {
            Logger.logNet("[GSocket],closeConnect---连接状态码 = ", this.netNode.getSocketState())
            if(this.netNode.isCloseed()){
                Logger.logNet(`net----GSocket---GSocket 已经被关闭了 `)
                return
            }
            if(this.netNode.isCloseIng()){
                Logger.logNet(`net----GSocket---GSocket 正在关闭`)
                return
            }
            
            this.netNode.close()
            if(param == null){
                this.netNode.setCallbackState(false); // 主动断开，不主动重连
            }else{
                // 需要重连回去，重置重连次数
                this.netNode.resetReconnectNums(GSocket.maxReConnectNum);
            }
            // this.netNode = null
            this.reqPhpSendDataQuene = []
        }
    }

    //心跳加载
    heartbeatOnLoading(isStart: boolean = false) {
        this.stopKeepAlive()
        Logger.logNet(isStart ? "net--GSocket 开启心跳" : "net--GSocket 关闭心跳")
        this.callNetNodeFun(isStart ? "startHeart" : "stopHeart")
    }
    /**
     * 设置心跳间隔
     * @param time 毫秒级别
     */
    setHeartTime(time: number = null) {
        if (time == null) {
            time = 10000 * 3 / 4
        }
        this.callNetNodeFun("setHeartTime",time)
    }
    /**
     * 开始保活命令
     * @param isFirst 是否首次开启
     * @returns 
     */
    startKeepAlive(isFirst: boolean = false) {
        if (this.keepAliveHandler) {
            return
        }
        if (isFirst) {
            GSocket.instance.sendKeepAliveCmd()
        }
        this.keepAliveHandler = SchedulerManager.instance.schedulerInterval((dt: number) => {
            GSocket.instance.sendKeepAliveCmd()
        }, this.keepAliveTimer)
        return
    }
    //开启保活超时
    startKeepAliveTimeOuter() {
        Logger.logNet("net----GSocket 开启保活超时", `, index:${this.socketIndex}`)
        this.stopKeepAliveTimeOuter()
        this.keepAliveTimeOuterHandler = SchedulerManager.instance.schedulerTimeout((dt: number) => {
            GSocket.instance.checkKeepAliveTimeOuter()
        }, this.keepAliveTimeOuterTimer)
    }
    //停止保活超时检测
    stopKeepAliveTimeOuter() {
        if (this.keepAliveTimeOuterHandler) {
            Logger.logNet("net----GSocket 停止保活超时检测", `, index:${this.socketIndex}`)
            SchedulerManager.instance.unscheduleTimeout(this.keepAliveTimeOuterHandler)
        }
        this.keepAliveTimeOuterHandler = null
    }

    //发送保活命令
    sendKeepAliveCmd() {
        Logger.logNet("net----GSocket sendKeepAliveCmd")
        this.sendMsg(GlobalCmdHeadPHP.PHP_KEEPALIVE, {})
        this.startKeepAliveTimeOuter()
    }
    //检测保活超时
    checkKeepAliveTimeOuter() {
        Logger.logNet("net----GSocket checkKeepAliveTimeOuter")
        this.sendKeepAliveCmd()
        this.startKeepAlive()
    }
    //停止保活
    stopKeepAlive() {
        Logger.logNet("net----GSocket stopKeepAlive")
        this.stopKeepAliveTimeOuter()
        if (this.keepAliveHandler) {
            SchedulerManager.instance.unscheduleInterval(this.keepAliveHandler)
        }
        this.keepAliveHandler = null
    }

    //连接成功回调
    connectedCallback(info: any) {
        Logger.logNet("net---GSocket 连接成功开启保活会话,并开始登录")
        EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING)
        EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN,null,true)
    }
    //连接超时的回调
    connectOutTime(endReconnerNumber: number) {
        Logger.logNet(`net----GSocket---GSocket连接超时：次数：${endReconnerNumber}`, `, index:${this.socketIndex}`)
        let txt = GameTxt.netWorkTimeout;
        if (endReconnerNumber == GSocket.maxReConnectNum) {
            txt = GameTxt.netWorkTimeout;
        }
        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: txt })
    }
    //连接错误回调（
    errorConnectedCallback(connectOptions: NetConnectOptions, event: any, endReconnerNumber: number) {
        Logger.logNet(`net----errorConnectedCallback---t连接错误回调`, `, index:${this.socketIndex}`, endReconnerNumber)
        this._checkErrorOrClosedConnected(endReconnerNumber)
    }

    //连接关闭的回调
    disconnectCallback(endReconnerNumber: number) {
        Logger.logNet(`net----GSocket---连接失败 是否重连：${endReconnerNumber > 0} 剩余重连次数：${endReconnerNumber}`, `, index:${this.socketIndex}`)
        this._checkErrorOrClosedConnected(endReconnerNumber)
    }

    protected _checkErrorOrClosedConnected(endReconnerNumber) {
        //先停止保活
        GSocket.instance.stopKeepAlive()
        if(endReconnerNumber == GSocket.maxReConnectNum){
            // 第一次静默重连，不提示
            return;
        }
        if (endReconnerNumber <= 0 || GCache.User.getLoginState() != GConstants.UserLoginState.LoginSuccess) {
            EventManager.dispatch(AppEvent.SYS_NET_CONNECT_FAIL)
            Logger.logNet("net-----------_checkErrorOrClosedConnected 重连次数达到限制或未登录成功过，跳转登录页面", endReconnerNumber, GCache.User.getLoginState())
            //重连次数达到限制或未登录成功过，跳转登录页面
            GSocket.instance.closeConnect(true);
            EventManager.dispatch(AppEvent.NET_CHECK_NET_STATUS)
            if(!this._isShowConnect && Network.getInstance().state == NetworkState.ONLINE && !this.isConnected()){
                // 网络连接正常，但socket未连接时弹窗提示
                this.onSocketConnectTimeOut();
            }
            // this.netNode.resetReconnectNums(GSocket.maxReConnectNum);
            // this._releastNetNode();
            // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.netWorkError })
            // EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
            // EventManager.dispatch(AppEvent.LOGIN_GOTO_SHOW, { state: "reconnect_fail" })

        } else {
            // EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING);
            // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.netWorkReconnect });
        }
    }

    /**网络连接通知回调 */
    notifyCallBack(param){
        if(param){
            if(param["tag"] == "showLoading"){
                // EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING);
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.netWorkReconnect });  
            }
        }
    }

    /**发起一个请求 */
    sendMsg(cmd: number, body: any, timeout?: number) {
        if (!cmd) {
            return
        }
        let _cmd = cmd > 0 && Utils.number_formatToHex(cmd) || cmd
        if (!this.isConnected()) {
            // Logger.logNet(`net----GSocket---[GSocket]:sendMsg 发送数据 CMD[16进制]失败，socket未连接 = ${_cmd}`)
            if(this.netNode){
                Logger.logNet("net----[GSocket]:连接状态码 = ", this.netNode.getSocketState())
                this.netNode.reReConnect(true);
            }
            return
        }
        if (cmd < GlobalCmdHead.PHP_CMD_CONSTANT) {
            let [pCmd, pPackageInfo] = this.PB.generatPacket(cmd, body)
            
            Logger.logNet(`net----GSocket---[GSocket]:sendMsg 发送数据 CMD[16进制] = ${Utils.number_formatToHex(pCmd)}`)
            Logger.dump(pPackageInfo)

            let isCompress = this.PB.isCompressByHeadCmd(pCmd)
            let bodyPacket = this.PB.getSendPacket(pCmd, pPackageInfo && pPackageInfo.action || null, null, pPackageInfo, isCompress, timeout)
            if (bodyPacket) {
                Logger.dump(bodyPacket);
                this.request(bodyPacket);
            }
        } else {
            let [pCmd, pPackageInfo] = this.PB.generatPacket(cmd, body)
            if (pCmd) {
                Logger.logNet(`net----GSocket---[GSocket]:sendMsg 发送PHP数据 CMD[16进制] = ${Utils.number_formatToHex(pCmd)}`)
                Logger.dump(pPackageInfo)
                let isCompress = this.PB.isCompressByHeadCmd(pCmd)
                let bodyPacket = this.PB.getSendPacket(pCmd, pPackageInfo && pPackageInfo.action || null, null, pPackageInfo, isCompress, timeout)
                if (bodyPacket) {
                    this.reqPhpSendDataQuene[pPackageInfo["seq"]] = pPackageInfo
                    this.request(bodyPacket)
                }
            } else {
                Logger.logNet(`net----GSocket---sendMbsg：包装数据有误 CMD[16进制] = ${_cmd}`)
            }
        }

    }
    //统一事件回调
    onMessage(response: IResponseProtocol) {
        if (response.headCmd == GlobalCmdHead.SERVER_HEART_RESPONSE) {
            return
        }
        Logger.logNet(`net----GSocket---[GSocket]:onMessage 收到数据 CMD[16进制] = ${Utils.number_formatToHex(response.headCmd)}`)
        //寻找原请求数据
        if (response?.data?.body?.seq != null) {
            response.reqData = this.reqPhpSendDataQuene[response.data.body.seq] || null
            this.reqPhpSendDataQuene[response.data.body.seq] = null
        }

        //如果是命令RESPONSE_PHP_REQUEST_NEW 或者 RESPONSE_HALL_LOGIN_SUCCESS 返回的数据，则需要缓存
        if (response.headCmd == GlobalCmdHead.RESPONSE_PHP_REQUEST_NEW) {
            // 处理收到的PHP消息
            ReceivePHPDataQueve.push(response)
        } else if (response.headCmd == GlobalCmdHead.RESPONSE_HALL_LOGIN_SUCCESS) {
            // 处理大厅登录成功消息
            ReceivePHPDataQueve.push(response)
        } else {
            //收到的消息是已经解析好的数据，不需要进行二次解码，例如PHP消息。
            //绑定的事件ID
            let eventID = null;
            /** 先从headCmd绑定事件中查找 找不到再在cmd绑定的事件中找*/
            eventID = GCmdMapping.getEventIDByHeadCmd(response.headCmd)
            if (!eventID) {
                eventID = GCmdMapping.getEventIDByCmd(response.headCmd)
            }
            if (eventID) {
                // 广播通知业务收到了消息
                EventManager.dispatch(eventID, response.data, response.reqData)
            } else {
                Logger.logNet(`net----GSocket---[GSocket]:onMessage 收到 HeadCmd[16进制] = ${Utils.number_formatToHex(response.headCmd)} 的消息 但是没有找到对应的事件绑定`)
            }
        }

    }
    /** 每1ms检查一次接收队列，并处理其中的数据(每次处理3条) */
    checkReceiveQueve() {
        if (ReceivePHPDataQueve.length > 0) {
            let count = 0
            while (count < ReceiveMaxDetail && ReceivePHPDataQueve.length > 0) {
                count++;
                //绑定的事件ID
                let eventID = null;
                let respData: IResponseProtocol = ReceivePHPDataQueve.shift()
                //计算Action
                let action = null
                if (respData.data && respData.data["cmd"]) {
                    action = GCmdMapping.getActionByCmd(respData.data["cmd"])
                }
                respData.action = action
                
                /** 先从headCmd绑定事件中查找 找不到再在cmd绑定的事件中找*/
                eventID = GCmdMapping.getEventIDByHeadCmd(respData.headCmd)
                if (!eventID) {
                    eventID = GCmdMapping.getEventIDByCmd(respData.headCmd)
                }
                if (eventID) {
                    Logger.logNet(`net----GSocket---[GSocket]:onMessage 广播通知处理 = ${Utils.number_formatToHex(respData.headCmd)} 的消息`)
                    EventManager.dispatch(eventID, respData.data, respData.reqData)
                } else {
                    Logger.logNet(`net----GSocket---[GSocket]:onMessage 收到action = ${respData.action} 的消息 但是没有找到对应的事件绑定`)
                }
            }

        }
    }

    /** 发起请求，并在在结果返回时调用指定好的回调函数 */
    request(reqProtocol: IRequestProtocol, force: boolean = false) {
        NetManager.getInstance().request(this.socketIndex, reqProtocol, force)
    }

    /** 同request，但在request之前会先判断队列中是否已有rspCmd，如有重复的则直接返回 */
    requestUnique(reqProtocol: IRequestProtocol, force: boolean = false): boolean {
        return NetManager.getInstance().requestUnique(this.socketIndex, reqProtocol, force)
    }

    /** 获取连接状态 */
    isConnected(): boolean {
        return this.callNetNodeFun("isConnected")
    }
    /** 获取连接是否已经关闭 */
    isCloseed(): boolean {
        return this.callNetNodeFun("isCloseed")
    }

    /** 网络发生变化，检查重连 */
    checkReConnect(isOnline:boolean){
        Logger.logNet("net-------------------checkReConnect",isOnline)
        if(isOnline){
            if(this.isConnected()){
                Logger.logNet("net-------------------checkReConnect--当前已经连接了")
                EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
                return;
            }
            if (this.netNode) {
                if(this.isCloseed()){
                    Logger.logNet("net-------------------1")
                    this.startConnect(GameConfig.instance.AppUrlConf.Socket);
                }else{
                    Logger.logNet("net-------------------2")
                    this.netNode.checkReConnect(isOnline)
                }
            }else{
                Logger.logNet("net-------------------3")
                this.startConnect(GameConfig.instance.AppUrlConf.Socket);
            }
            Logger.logNet("net-----------===关闭网络加载===-2", this._isShowConnect)
            if(this._isShowConnect){
                // 通知关闭网络异常提示弹窗
                EventManager.dispatch(AppEvent.NET_RECONNECT_TIMEOUT_DIALOG, {tag:"hide"});
            }
            EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
        }else{
            EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING,30,{eventId: AppEvent.NET_RECONNECT_TIMEOUT, showType: "scheduler", showTips: "网络不稳定，正在努力加载中"});
        }
    }
    
    /** 获取最近一次的重连时长 */
    getReconnectDuration(){
        return this.callNetNodeFun("getReconnectDuration")
    }

    protected callNetNodeFun(name,...args){
        if (this.netNode && typeof(this.netNode[name]) == "function") {
            return this.netNode[name](...args);
        }
    }

    // 重连超时
    onSocketConnectTimeOut(){
        let param = {
            title: "温馨提示", 
            txt_desc: "重连失败，是否重试", //正文内容
            notshowClose: true,
            dec_fontSize: 26,      //正文内容大小
            ignore_close: true,
            buttonsMap: [
                {
                    label: "重试",
                    click: () => {
                        this._isShowConnect = false;
                        if(this.isConnected()){
                            return;
                        }
                        this.onSocketConnectError();
                        EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING,30,{eventId: AppEvent.NET_RECONNECT_TIMEOUT, showType: "scheduler", showTips: "网络不稳定，正在努力加载中"});
                    }
                },
                {
                    label: "退出",
                    click: () => {
                        this._isShowConnect = false;
                        EventManager.dispatch(AppEvent.LOGIN_GOTO_SHOW, { state: "reconnect_fail" })
                    }
                },
            ],
        }
        this._isShowConnect = true;
        EventManager.dispatch(AppEvent.NET_RECONNECT_TIMEOUT_DIALOG, {tag:"show", param: param});
    }

    /**弹窗关闭了 */
    onHideCommonDialog(){
        this._isShowConnect = false;
    }
}
