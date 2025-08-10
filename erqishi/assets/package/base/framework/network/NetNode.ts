
import { error } from "cc";
import { GameConfig } from "../../../../config/GameConfig";
import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { AppEvent } from "../../config/AppEvent";
import { EventManager } from "../manager/EventManager";
import { INetworkTips, IProtocolHelper, IRequestProtocol, IResponseProtocol, RequestObject } from "./NetInterface";
import { Network, NetworkState } from "./NetState";
import { WebSocketTask } from "./WebSocketTask";

/*
*   CocosCreator网络节点基类，以及网络相关接口定义
*   1. 网络连接、断开、请求发送、数据接收等基础功能
*   2. 心跳机制
*   3. 断线重连 + 请求重发
*   4. 调用网络屏蔽层
*/
//绑定的回调监听返回的数据结构
type ExecuterFunc = (responseData: IResponseProtocol) => void;
type CheckFunc = (checkedFunc: VoidFunc) => void;
type VoidFunc = () => void;
type ConnectOptions = (connectOptions: NetConnectOptions, event: any, endReconnerNumber: number) => void;
type CloseFunc = (endReconnerNumber: number) => void;
type NotifyCallBack = ({}) => void;

let NetNodeStateStrs = ["已关闭", "关闭中", "连接中", "验证中", "可传输数据"];

export enum NetTipsType {
    Connecting,  // 连接中
    ReConnecting, // 重连中
    Requesting, // 请求中
}

export enum NetNodeState {
    Closed,                     // 已关闭
    Closing,                    // 关闭中
    Connecting,                 // 连接中
    Checking,                   // 验证中
    Working,                    // 可传输数据
}

//请求连接的url结构
export interface NetConnectOptions {
    host?: string,              // 地址
    port?: number,              // 端口
    url?: string,               // url，与地址+端口二选一
    autoReconnect?: number,     // -1 永久重连，0不自动重连，其他正整数为自动重试次数
}
//单个的websocket 节点类
export class NetNode  {
    protected _connectOptions: NetConnectOptions | null = null;             //网络地址
    protected _autoReconnect_old: number = 0;
    protected _autoReconnect: number = 0;
    protected _isSocketInit: boolean = false;                               // Socket是否初始化过
    protected _isSocketOpen: boolean = false;                               // Socket是否连接成功过
    protected _state: NetNodeState = NetNodeState.Closed;                   // 节点当前状态
    protected _socket: WebSocketTask | null = null;                               // Socket对象（可能是原生socket、websocket、wx.socket...)
    protected _isCanCallback: boolean = true;                              // 是否可回调
    protected _networkTips: INetworkTips | null = null;                     // 网络提示ui对象（请求提示、断线重连提示等）
    protected _protocolHelper: IProtocolHelper | null = null;               // 包解析对象

    /**业务实现 */
    protected _callbackExecuter: ExecuterFunc | null = null;                // 回调执行
    public connectOutTimeCallback: CloseFunc | null = null;                 // 连接超时回调 参数为剩余重连的次数
    public connectedCallback: CheckFunc | null = null;                      // 连接完成回调
    public disconnectCallback: CloseFunc | null = null;                     // 断线回调 参数为剩余重连的次数
    public errorConnectedCallback: ConnectOptions | null = null;            // 连接错误回调
    public notifyCallBack: NotifyCallBack | null = null;                    // 通知回调

    protected _isStartHeart: boolean = false;                               // 是否主动开启了心跳
    protected _keepAliveTimer: any = null;                                  // 心跳定时器
    protected _receiveMsgTimer: any = null;                                 // 接收数据定时器
    protected _reconnectTimer: any = null;                                  // 重连定时器
    protected _heartFirstTime: number = 1000;                               // 心跳首次开启间隔:毫秒
    protected _heartTime: number = 10000;                                   // 心跳间隔:毫秒
    protected _receiveTime: number = 20000;                                 // 多久没收到数据断开：毫秒
    protected _reconnetTimeOut: number = 5000;                             //  重连间隔：毫秒
    protected _requests: RequestObject[] = Array<RequestObject>();          // 请求列表

    protected _maxReqQuene: number = 3;                                     //队列请求：每次最多同时请求次数

    protected _cur_reconnect_time: number = 0;                                // 当前重连的时长

    private _name = null;
    /********************** 网络相关处理 *********************/
    constructor() {
        this._name = Utils.timeEx() + ""
    };

    /**删除 */
     public dtor() {
        console.log("socket--NetNode onDestroy", `, name:${this._name}`);
        this.clearTimer();
        this._networkTips = null
        this.close()
    }
    
    /**公开：初始化网络配置*/
    /**
     * 公开：初始化网络配置
     * @param socket Websocket类
     * @param protocol  包解析对象
     * @param networkTips 网络提示ui对象（请求提示、断线重连提示等）
     * @param execFunc 回调执行
     */
    public init(socket: WebSocketTask, protocol: IProtocolHelper, networkTips: INetworkTips | null = null, execFunc: ExecuterFunc | null = null) {
        Logger.logNet(`net---网络初始化`);
        this._socket = socket;
        this._protocolHelper = protocol;
        this._networkTips = networkTips;
        this._callbackExecuter = execFunc ? execFunc : (responseData: IResponseProtocol) => {
        }
    }
    /**
     * 开启连接
     * @param options 详见 NetConnectOptions
     * @returns 是否连接成功
     */
    public connect(options: NetConnectOptions): boolean {
        Logger.logNet(`net---socket连接connect,options=${options}, name=${this._name} `);
        if(options?.url == null){
            // websocket地址错误
            options = {url: GameConfig.instance.AppUrlConf.Socket}
        }
        if (this._socket && this._state == NetNodeState.Closed) {
            if (!this._isSocketInit) {
                this.initSocket();
            }
            if (!this._socket.connect(options)) {
                this.updateNetTips(NetTipsType.Connecting, false);
                return false;
            }
            this._state = NetNodeState.Connecting;
            if (this._connectOptions == null && typeof options.autoReconnect == "number") {
                this._autoReconnect_old = options.autoReconnect;
                this._autoReconnect = options.autoReconnect;
            }
            this._connectOptions = options;
            this.updateNetTips(NetTipsType.Connecting, true);
            this._cur_reconnect_time = Utils.time();
            return true;
        } else {
            Logger.logNet(`net---Socket连接已开启 要开启请先关闭`,this._state, `, name:${this._name}`);
        }
        return false;
    }

    /**私有：初始化网络socket */
    protected initSocket() {
        if (this._socket) {

            this._socket.onConnectedCB = (event) => {this.onConnected(event)};
            this._socket.onMessageCB = (msg) => { this.onMessage(msg) };
            this._socket.onErrorCB = (event) => { this.onError(event) };
            this._socket.onCloseCB = (event) => { this.onClosed(event) };
            this._isSocketInit = true;
        }
    }

    /**
     * 主动开启心跳
     */
    public startHeart() {
        if (!this.isSocketOpend()) {
            Logger.logNet("net---主动开启心跳失败，socket从未连接成功", `, name:${this._name}`)
            return
        }
        if (this._keepAliveTimer) {
            return
        }
        this.resetHearbeatTimer(true)
    }
    /**
     * 主动关闭心跳
     */
    public stopHeart() {
        this.resetHearbeatTimer(false)
    }
    /**
     * 设置心跳间隔
     * @param time 毫秒级别
     */
    public setHeartTime(time: number = null) {
        if (time == null) {
            return
        }
        this._heartTime = time
    }
    
    /**私有:更新网络状态提示 */
    protected updateNetTips(tipsType: NetTipsType, isShow: boolean) {
        if (this._networkTips) {
            if (tipsType == NetTipsType.Requesting) {
                this._networkTips.requestTips(isShow);
            }
            else if (tipsType == NetTipsType.Connecting) {
                this._networkTips.connectTips(isShow);
            }
            else if (tipsType == NetTipsType.ReConnecting) {
                this._networkTips.reconnectTips(isShow);
            }
        }
    }

    /**私有: 网络连接成功 */
    protected onConnected(event: any) {
        if(event == null){
            return
        }
        this.resetReconnectNums(3)
        this._stopReconnectTimer();
        this._cur_reconnect_time = Utils.time() - this._cur_reconnect_time;
        Logger.logNet("net----网络已连接", `, name:${this._name}`)
        this._isSocketOpen = true;
        this._autoReconnect = this._autoReconnect_old;
        this.onChecked()
        Logger.logNet(`net---网络已连接当前状态为【${NetNodeStateStrs[this._state]}】`);
        // 如果设置了成功回调，在连接完成后进入检查阶段，等待检查结束
        if (this.connectedCallback !== null && this._isCanCallback) {
            this.connectedCallback(() => { });
        }
    }

    /**私有: 连接验证成功，进入工作状态 */
    protected onChecked() {
        Logger.logNet("net---连接验证成功，进入工作状态", `, name:${this._name}`);
        this._state = NetNodeState.Working;
        // 关闭连接或重连中的状态显示
        this.updateNetTips(NetTipsType.Connecting, false);
        this.updateNetTips(NetTipsType.ReConnecting, false);
        this.setCallbackState(true); // 设置为可以继续接收消息
        // 重发待发送信息
        this.checkReqQuene()
    }

    /**私有: 接收到一个完整的消息包 */
    protected onMessage(msg: any): void {
        if(msg == null){
            return
        }
        // Logger.logNet("******[Socket]:onMessage 收到一条消息*******")
        if (this._state == NetNodeState.Closing || this._state == NetNodeState.Closed) {
            Logger.logNet(`net---拒收消息：接受消息状态为【${NetNodeStateStrs[this._state]}】`);
            return;
        }

        // 接受到数据，停止超时检测
        this.resetReceiveMsgTimer(null, true);
        // 重置心跳包发送器
        this.resetHearbeatTimer(false);

        // 进行头部的校验（实际包长与头部长度是否匹配）
        if (!this._protocolHelper!.checkResponsePackage(msg)) {
            return;
        }

        // 开始解包
        let respData = this._protocolHelper?.handlerResponsePackage(msg)
        if (respData) {
            if (this._isCanCallback) {
                //触发回调
                this._callbackExecuter(respData)
            }else{
                Logger.logNet(`net---[Socket]:丢弃消息`)
            }
        } else {
            Logger.logNet(`net---[Socket]:收到一条未知的命令 解包失败`, msg)
        }
        // 触发消息执行
        if (this._state == NetNodeState.Working) {
            this.checkReqQuene()
        }
    }

    /**检查发送队列 */
    protected checkReqQuene() {
        // 待发送信息 每次最多同时发送3条
        let requests = this._requests.concat();
        if (requests.length > 0) {
            let maxCount = requests.length > this._maxReqQuene ? this._maxReqQuene : requests.length
            Logger.logNet(`net---[Socket]:checkReqQuene 队列中有【${this._requests.length}】个待发送的信息,本次发送 ${maxCount} 条`);
            for (let i = 0; i < maxCount; i++) {
                let array = requests[i]
                if (array) {
                    if (array?.reqArray?.buffer) {
                        Logger.logNet(`net---[Socket]:checkReqQuene 发送命令为【${array.reqArray.headCmd}】【${array.reqArray.action}】的请求，等待请求数据的回调`);
                        let sendRes = this._socket!.send(array.reqArray.buffer);
                        this.resetReceiveMsgTimer(array.reqArray.outtime)
                        if (sendRes == 1) {
                            requests.splice(i, 1)
                        } else {
                            break
                        }
                    }

                }
            }
            // 如果还有等待返回的请求，启动网络请求层
            this.updateNetTips(NetTipsType.Requesting, requests.length > 0);
        }
        this._requests = requests
    }

    /**连接错误 */
    protected onError(event: any) {
        if(event == null){
            return
        }
        this._state = NetNodeState.Closed;
        Logger.logNet(`net---[socket]:onError 连接错误`, `, name:${this._name}`);
        if (this.errorConnectedCallback && this._isCanCallback) {
            this.errorConnectedCallback(this._connectOptions, event, this._autoReconnect)
        }
        this._checkNetConnect(true);
    }

    /**socket连接断开了 */
    protected onClosed(event: CloseEvent) {
        if(event == null){
            return
        }
        this._state = NetNodeState.Closed;
        this._cur_reconnect_time = 0;
        event = Utils.table_verify(event);
        Logger.logNet(`net---***socket 连接关闭，code:${event?.code},reason:${event?.reason},netState:${Network.getInstance().state}, _isCanCallback:${this._isCanCallback}, name:${this._name}***`)
        this.clearTimer();
        if(event?.code == -1){
            // 连接错误
            EventManager.dispatch(AppEvent.NET_CONNECT_ERROR);            
            return;
        }
        //主动关闭不回调
        if (!this._isCanCallback) {
            return;
        }
        // 自动重连
        if (this.isAutoReconnect()) {
            // 执行断线回调，参数为剩余重连的次数
            if (this.disconnectCallback) {
                this.disconnectCallback(this._autoReconnect)
            }
            this.updateNetTips(NetTipsType.ReConnecting, true);
            this._checkNetConnect();
        } else {
            // 执行断线回调，参数为剩余重连的次数 此时不再重连
            Logger.logNet(`net---[Socket]:onClosed 断开连接 此时不再重连`);
            if (this.disconnectCallback) {
                this.disconnectCallback(this._autoReconnect)
            }
        }
    }

    protected _checkNetConnect(isConError: boolean = false){
        this._stopReconnectTimer();
        if (Network.getInstance().state == NetworkState.ONLINE) {
            // 当前网络正常，立即重连
            Logger.logNet("net--_checkNetConnect当前网络正常，立即重连")
            if(isConError){
                //查询网络状态
                EventManager.dispatch(AppEvent.NET_CHECK_NET_STATUS)
            }
            if (!this._isCanCallback) {
                console.log("net-----_checkNetConnect 等待5s后重连-------不主动连接-----")
                return true;
            }
            this._reconnectTimer = setInterval(() => {
                this._stopReconnectTimer();
                this.startReconnect();
            }, 1500);
        }else{
            Logger.logNet("net--_checkNetConnect当前网络异常，等待5s后再重连")
            if(this._autoReconnect <= 0){
                Logger.logNet("net--_checkNetConnect当前网络异常，重连超过限制不在重连")
                return;
            }
            // 当前网络异常，等待5s后再重连
            let self = this;
            let checkConn = function(ignoreNet){
                console.log("net-----_checkNetConnect 等待5s后重连------------1", ignoreNet)
                if (Network.getInstance().state == NetworkState.ONLINE || ignoreNet) {
                    console.log("net-----_checkNetConnect 等待5s后重连------------2")
                    self._stopReconnectTimer();
                    //主动关闭不回调
                    if (!self._isCanCallback) {
                        console.log("net-----_checkNetConnect 等待5s后重连-------不主动连接-----")
                        return true;
                    }
                    console.log("net-----_checkNetConnect 等待5s后重连------------4", self._state)
                    if(self._state == NetNodeState.Closed){
                        self.startReconnect();
                        if(self.notifyCallBack){
                            // 超过5s未连接成功，loading提示
                            self.notifyCallBack({tag: "showLoading"}) 
                        }
                    }
                    return true;
                }
            }
            //查询网络状态
            EventManager.dispatch(AppEvent.NET_CHECK_NET_STATUS)
            let _time = this._reconnetTimeOut
            this._reconnectTimer = setInterval(() => {
                _time = _time - 1000;
                console.log("net-----_checkNetConnect 等待5s后重连",_time)
                if(checkConn(false)){
                    return;
                }
                if(_time <= 0){
                    checkConn(true)
                }
            }, 1000);
        }
    }

    // 重连socket
    protected startReconnect(){
        Logger.logNet("net---[socket]:执行重连逻辑 先关闭 再连接...", `, name:${this._name}`, `, socket状态:${this.getSocketState()}`, "重连次数：" , this._autoReconnect);
        if (this._autoReconnect > 0) {
            this._stopReconnectTimer();
            this._reconnectTimer = setInterval(() => {
                this._stopReconnectTimer();
                if(this.notifyCallBack){
                    // 超过5s未连接成功，loading提示
                    this.notifyCallBack({tag: "showLoading"}) 
                }
                this._socket!.close();// 关闭当前链接，重新连接
            }, this._reconnetTimeOut);
                this._autoReconnect -= 1;
            this.connect(this._connectOptions!);
        }
    }

    /** 主动关闭连接 （停止所有定时器 停止重连）*/
    public close(code?: number, reason?: string) {
        Logger.logNet("net---=====================主动关闭连接======================", `, name:${this._name}`)
        this.clearTimer();
        this.rejectReconnect();
        this._requests = Array<RequestObject>();
        this._requests.length = 0
        this._stopKeepAliveTimer()
        if (this._networkTips) {
            this._networkTips.connectTips(false);
            this._networkTips.reconnectTips(false);
            this._networkTips.requestTips(false);
        }
        if (this._socket) {
            this._state = NetNodeState.Closing;
            this._socket.close(code, reason);
        }
        else {
            this._state = NetNodeState.Closed;
        }
    }

    /** 只是关闭Socket套接字（仍然重用缓存与当前状态） */
    public closeSocket(code?: number, reason?: string) {
        if (this._socket) {
            this._socket.close(code, reason);
        }
    }

    /** 发起包，如果当前处于重连中，进入缓存列表等待重连完成后发送 */
    public send(reqProtocol: IRequestProtocol, force: boolean = false): number {
        let res = this._protocolHelper!.handlerRequestPackage(reqProtocol);

        if (!res || !reqProtocol.buffer) {
            error(`发送数据格式有误 缓存发送失败`);
            return -1
        }
        if (this._state == NetNodeState.Working || force) {
            // Logger.logNet("[Send]:心跳包发送成功")
            let sendRes = this._socket!.send(reqProtocol.buffer)
            this.resetReceiveMsgTimer(reqProtocol.outtime)
            return sendRes;
        }
        else if (this._state == NetNodeState.Checking ||
            this._state == NetNodeState.Connecting) {
            this._requests.push({
                reqArray: reqProtocol,
            });
            Logger.logNet(`net---当前状态为【${NetNodeStateStrs[this._state]}】,繁忙并缓冲发送数据`);
            return 0;
        }
        else {
            error(`net---当前状态为【${NetNodeStateStrs[this._state]}】,请求错误`);
            return -1;
        }
    }

    /**发起请求，并进入缓存列表
     * 此处要对 data进行包装加密
     * @param reqProtocol 
     * @param force 
     */
    public request(reqProtocol: IRequestProtocol, force: boolean = false) {
        let res = this._protocolHelper!.handlerRequestPackage(reqProtocol);
        if (res) {
            this.base_request(reqProtocol, force);
        }
    }

    /** 唯一request(利用action唯一)，确保没有同一响应的请求（避免一个请求重复发送） */
    public requestUnique(reqProtocol: IRequestProtocol, force: boolean = false): boolean {
        let action = reqProtocol.action
        if (!action) {
            return
        }
        for (let index = 0; index < this._requests.length; index++) {
            let _req = this._requests[index];
            if (_req && _req.reqArray && _req.reqArray.action == action) {
                Logger.logNet(`net---[Socket]:requestUnique 命令 action【${_req.reqArray.action}】重复请求 已拒绝再次执行`);
                return false;
            }

        }
        this.request(reqProtocol, force)
        return true;
    }
    /**
     * 将要发送的数据命令保存起来，要不缓存要不立即发送
     * @param reqProtocol 请求的结构体
     * @param force 强制发送
     * @returns 
     */
    private base_request(reqProtocol: IRequestProtocol, force: boolean = false) {
        let buf = null
        try {
            buf = JSON.stringify(reqProtocol);
        } catch (error) {
            error(`缓存数据失败 当前action${reqProtocol.action}`)
        }
        if (buf && reqProtocol && reqProtocol.buffer != null) {
            // 进入发送缓存列表
            this._requests.push({
                reqArray: reqProtocol
            });
        }
        if (this._state == NetNodeState.Working || force) {
            this.checkReqQuene()
        }
    }
    /********************** 心跳、超时相关处理 *********************/
    //重置超时定时器
    protected resetReceiveMsgTimer(outTime?: number, isOnlyStop?: boolean) {
        if (this._receiveMsgTimer !== null) {
            clearTimeout(this._receiveMsgTimer);
        }
        if (isOnlyStop) {
            return
        }
        this._receiveMsgTimer = setTimeout(() => {
            Logger.logNet("net--接收消息定时器超时 关闭网络连接");
            // 执行超时回调，参数为剩余重连的次数
            if (this.connectOutTimeCallback && this._isCanCallback) {
                this.connectOutTimeCallback(this._autoReconnect)
                Logger.logNet(`net---[Socket]:网络连接超时`, `, name:${this._name}`);
            }
            this._socket!.close();
        }, outTime || this._receiveTime);
    }
    //重置心跳定时器
    protected resetHearbeatTimer(isFirstStart: boolean = false) {
        this._stopKeepAliveTimer()
        //必须主动开启
        this.sendHeartbeatPacket(isFirstStart)
    }

    //发送心跳包
    protected sendHeartbeatPacket(isFirstStart) {
        this._stopKeepAliveTimer();
        if (this._state == NetNodeState.Working) {
            let time = 0
            if (isFirstStart) {
                time = this._heartFirstTime;
            }
            this._keepAliveTimer = setInterval(() => {
                this.send(this._protocolHelper!.getHearbeatPackage());
            }, (this._heartTime + time) * 3 / 4);

        }
    }
    //清理所有定时器
    protected clearTimer() {
        if (this._receiveMsgTimer !== null) {
            clearTimeout(this._receiveMsgTimer);
            this._receiveMsgTimer = null;
        }
        this._stopKeepAliveTimer();
        this._stopReconnectTimer();
    }

    // 停止重连超时定时器
    protected _stopReconnectTimer() {
        if (this._reconnectTimer !== null) {
            clearInterval(this._reconnectTimer);
            this._reconnectTimer = null
        }
    }
    
    // 停止心跳定时器
    protected _stopKeepAliveTimer() {
        if (this._keepAliveTimer !== null) {
            clearTimeout(this._keepAliveTimer);
            this._keepAliveTimer = null;
        }
    }
    /**是否开启过 */
    public isSocketOpend() {
        return this._isSocketOpen
    }
    /**是否初始化过 */
    public isSocketInited() {
        return this._isSocketInit
    }
    /** 是否自动重连 */
    public isAutoReconnect() {
        return this._autoReconnect != 0;
    }

    /** 重置重连次数 */
    public resetReconnectNums(nums) {
        this._autoReconnect  = nums;
    }
    /** 停止重连 */
    public rejectReconnect() {
        this._autoReconnect = 0;
        this.clearTimer();
    }
    /**设置是否可回调 */
    public setCallbackState(state: boolean) {
        if (state != null) {
            this._isCanCallback = state
        }
    }
    /** 是否连接成功 */
    public isConnected() {
        if (this._socket) {
            return this._socket.readyState() != WebSocket.CLOSED && this._socket.readyState() != WebSocket.CLOSING;
        }
        return false;
    }

    public getSocketState(){
        if (this._socket) {
            return this._socket.readyState();
        }
    }
    /**
     * 连接是否已经关闭了
     * @returns 
     */
    public isCloseed() {
        if (this._socket) {
            return this._socket.readyState() == WebSocket.CLOSED;
        }
        return false;
    }
    /**
     * 连接是否正在关闭
     * @returns 
     */
    public isCloseIng() {
        if (this._socket) {
            return this._socket.readyState() == WebSocket.CLOSING;
        }
        return false;
    }

    /**获取最近一次的重连时长 */
    public getReconnectDuration(){
        Logger.logNet("net---获取最近一次的重连时长", this._cur_reconnect_time)
        return this._cur_reconnect_time
    }

    // 网络发生变化，检查重连
    public checkReConnect(isOnline:boolean){
        Logger.logNet(`net----------netNode.checkReConnect---检查是否需要重连,this._state=` + this._state, `, name:${this._name}`);
        if(isOnline){            
            this._stopReconnectTimer();
            this.reReConnect(this._isCanCallback)
        }else{
            // 断网了
            this._socket!.close();
        }
    }

    // 网络发生变化，检查重连
    public reReConnect(autoReconnect:boolean = true){
        Logger.logNet("net-------netNode.checkReConnect---reReConnect", this._state, `, name:${this._name}`);
        if(this._state == NetNodeState.Closed){
            if(autoReconnect){
                this.startReconnect();
            }
        }else if(this._state == NetNodeState.Connecting && this._cur_reconnect_time > this._reconnetTimeOut){
            // 连接超时了，断开连接
            Logger.logNet("net-----netNode.checkReConnect- 连接超时了，断开连接", `, name:${this._name}`);
            this._socket!.close();
            this._state = NetNodeState.Closed;
            EventManager.dispatch(AppEvent.NET_CONNECT_ERROR)
        }
    }
}