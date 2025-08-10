/**
 * Name = PrivateChatCtr
 * URL = db://assets/package/private/scripts/PrivateChatCtr.ts
 * Time = Fri Dec 08 2023 16:58:10 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */
import { Label, Node, ProgressBar, _decorator } from 'cc';
import { ClientInfo } from 'db://assets/config/ClientInfo';
import { GameConfig } from 'db://assets/config/GameConfig';
import { GCache } from '../cache/GCache';
import { AppEvent } from '../config/AppEvent';
import { AudioManager } from '../framework/manager/AudioManager';
import { EventManager } from '../framework/manager/EventManager';
import { BaseComponent } from '../framework/vc/BaseComponent';
import { Platform } from '../platform/Platform';
const { ccclass, property, menu } = _decorator;
 /**
  * 房间内发送语音
  */
@ccclass('PrivateChatCtr')
@menu('prefab/base/PrivateChatCtr')
export class PrivateChatCtr extends BaseComponent {
    
    /** 语音按钮 */
    @property({ tooltip: "语音按钮", type: Node })
    private btnChat: Node;

    /** 房间内语音按钮 */
    @property({ tooltip: "房间内语音按钮", type: Node })
    private btnChatInRoom: Node;

    /** 语音按钮 */
    @property({ tooltip: "聊天记录语音按钮", type: Node })
    private btnChatHistory: Node;

    /** 房间内语音按钮 */
    @property({ tooltip: "聊天记录房间内语音按钮", type: Node })
    private btnChatInRoomHistory: Node;

    /** 录音剩余时间进度节点 */
    @property({ tooltip: "录音剩余时间进度节点", type: ProgressBar })
    private nodeProgressBar: ProgressBar;

    /** 取消发送节点 */
    @property({ tooltip: "取消发送节点", type: Node })
    private nodeCancel: Node;

    /** 录音中节点 */
    @property({ tooltip: "录音中节点", type: Node })
    private nodeRecording: Node;

    /** 录音时间节点 */
    @property({ tooltip: "录音中节点", type: Label })
    private nodeRecordTime: Label;

    // 音效开关
    private _switchEffect = false;
    private _switchMusic = false;

    private _getPlayers: Function = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.CHAT_VOICE_PLAY_START]: "onPlayStart",
        [AppEvent.CHAT_VOICE_PLAY_END]: "onPlayEnd",
        [AppEvent.SHOW_HISTORY_VIEW]: "offEvent",
        [AppEvent.HIDE_HISTORY_VIEW]: "onEvent"
        // [AppEvent.NOTIFY_CHAT_VOICE]: "updateProgress"
    }

    // 录音配置
    private _recorderConfig = { 
        duration: 10000, 
        format: 'mp3', 
        sampleRate: 8000, 
        encodeBitRate: 16000, 
        numberOfChannels: 2 
    }
    // 设置长按时间阈值，300毫秒
    private _longTouchTime = 300;
    // 语音发送冷却时间
    private _chatCDTime = 3000;
    private _chatCDTimer = null;
    // 微信录音管理器
    private _recorderManager = null;
    // 是否取消录音标志 0:默认  1：上移取消  2：时间太短取消
    private _isCancelRecord = 0;
    // 长按触发时间
    private _longPressTimer = null;
    // 开始触摸位置
    private _startPos = null;
    // 结束触摸位置
    private _endPos = null;
    // 是否正在播放语音中
    private _isPlayIngRecord = false;
    // 播放语音计时器
    private _timer = null;
    private _recordTime = 0;
    // 点击间隔计时器
    private _clickTimer = false;

    private _isInRoom = false;
    // 短按标识
    private _shortPressFlag = false;

    onLoad() {
        let _this = this;
        // todo: 获取语言聊天配置开关，根据配置控制显示
        this.scheduleOnce(() =>{
            if(1){
                _this.onEvent();
            }else{
                _this.btnChat.active = false;
                _this.btnChatInRoom.active = false;
                _this.btnChatHistory.active = false;
                _this.btnChatInRoomHistory.active = false;
            }
        },0)
    };

    start(){
        
    };

    // 初始化录音实例
    initRecordManager(){
            // 获取实例
            this._recorderManager = Platform.getRecorderManager();
            if(this._recorderManager == null){
                return;
            }
            // 录音事件监听
            this._recorderManager.onInterruptionBegin((res)=>{
                console.log('录音中断', res);
            clearInterval(this._timer);
            this._timer = null;
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "录音中断" });
            })
            this._recorderManager.onStop((res)=>{
                // 校验语音时长，小于1秒不发送
                if(res.duration < 1000 && this._isCancelRecord == 0){
                    console.log('触摸录音停止111', res);
                    this._isCancelRecord = 2;
                    this.onStopRecord(res);
                }else{
                    console.log('触摸录音停止2222', res);
                    this.onStopRecord(res);
                }
            })
            this._recorderManager.onStart((res)=>{
                if( this._timer ){
                    clearInterval(this._timer);
                    this._timer = null;
                }
                this._timer = setInterval(()=>{
                    this._recordTime += 0.1;
                    if(this._recordTime > 10){
                        this._recordTime = 10;
                    }
                    if(this.nodeRecordTime){
                        this.nodeRecordTime.string = `(${this._recordTime.toFixed(1)}s)`;
                    }
                    // 录音跑圈
                    if(this.nodeProgressBar){
                        this.nodeProgressBar.progress = 1 - (this._recordTime / 10);
                    }
                }, 100)
            })
            console.log('语音initRecordManager')
    };

    onLongTouch(){
        this.startRecord();
    };

    // 开始录音
    startRecord(){
        console.log('触摸startRecord', this.node, this.node?.name)

        if(!this._recorderManager){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "语音模块初始化中，请稍后" });
            return;
        }

        // 如果正在播放语音中，不允许录音
        if(this._isPlayIngRecord){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "正在播放语音中，请稍后" });
            return;
        }

        // 先记录用户的音效开关状态
        this._switchEffect =  AudioManager.getInstance().getSwitchEffect();
        this._switchMusic =  AudioManager.getInstance().getSwitchMusic();
        console.log('语音this._switchEffect', this._switchEffect);
        // 关闭音效和背景音乐
        if(this._switchEffect){
            console.log('语音this._switchEffect111', this._switchEffect);
            AudioManager.getInstance().setSwitchEffect(false);
        }
        if(this._switchMusic){
            AudioManager.getInstance().setSwitchMusic(false);
        }
        if(this.nodeProgressBar){
            this.nodeProgressBar.progress = 1;
        }
            this.nodeRecording.active = true;
        this._recordTime = 0;
        if(this.nodeRecordTime){
            this.nodeRecordTime.string = `(${this._recordTime}s)`;
        }
        this._recorderManager.start(this._recorderConfig);  
    }

    stopRecord() {
        if(this._recorderManager){
            console.log('触摸', 'this._isCancelRecord', this._isCancelRecord);
            this._recorderManager.stop();
        }
    };

    clearRecordTime(){
        clearInterval(this._timer);
        this._timer = null;
        if(this.nodeRecording){
            this.nodeRecording.active = false;
        }
    }

    // 停止录音事件回调（主动停止、时长超时停止）
    onStopRecord(res) {
        console.log('录音onStopRecord', this._isCancelRecord, res)
        if(this._isCancelRecord == 1){
            // 取消录音
            // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "录音已取消" });
        }else if(this._isCancelRecord == 2){
            // 取消录音
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "录音时间太短" });
        }else{
            this.sendChatMessage(res); 
        }
        if(this.nodeCancel){
            this.nodeCancel.active = false;
        }
        this.clearRecordTime();
        this._isCancelRecord = 0;
        // 音效和背景音乐
        if(this._switchEffect){
            AudioManager.getInstance().setSwitchEffect(true);
        }
        if(this._switchMusic){
            AudioManager.getInstance().setSwitchMusic(true);
        }
    };

    // 监听语言播放状态
    onPlayStart(){
        this._isPlayIngRecord = true;
    };

    // 监听语言播放状态
    onPlayEnd(){
        this._isPlayIngRecord = false;
    };

    // 点击授权
    getRecordAuthorize(){
        let _this = this;
        Platform.openSetting(false, ()=>{
            Platform.reqPlatformRecordInteraction(() => {
                if (Platform.WxAuthSettingRecord == 1) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "授权成功，您可使用语音功能" });
                    _this.initRecordManager()
                }
            })
        })
    }

    // 按钮触摸开始
    onTouchStart (event) {
        console.log('触摸','onTouchStart')
        EventManager.dispatch(AppEvent.APP_CLICK_RECORD_VEDIO);

        // 如果之前已经拒绝授权，则弹出设置界面
        if(Platform.WxAuthSettingRecord == -1){
            // 打开授权配置页面
            this.getRecordAuthorize();
        }else if(Platform.WxAuthSettingRecord == 0){
            // 弹出授权弹窗
            console.log('授权开始', new Date().getTime())
            let self = this
            Platform.reqPlatformRecordInteraction(() => {
                if (Platform.WxAuthSettingRecord == 1) {
                    console.log('授权结束', new Date().getTime())
                    console.log('语音reqPlatformRecordInteraction')
                    self.initRecordManager();
                } else if (Platform.WxAuthSettingRecord == -1) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "您已拒绝录音授权" });
                }
            });
        }else{     
            if (!this._longPressTimer) {
                this._shortPressFlag = true;
                this._startPos = event.getLocation();
                console.log('触摸位置_startPos', this._startPos, event)
                this._longPressTimer = setTimeout(() => {
                    this.onLongPress(event);
                }, this._longTouchTime);
            }
        }
    };

    // 按钮触摸结束
    onTouchEnd (event) {
        if(Platform.WxAuthSettingRecord != 1){
            return
        }
        console.log('触摸','onTouchEnd', event)
        clearTimeout(this._longPressTimer);
        this._longPressTimer = null;
        this._startPos = null;
        this._endPos = null;
        this.stopRecord();
        if(this._clickTimer){
            return;
        }
        this._clickTimer = true;
        this.scheduleOnce(()=>{
            this._clickTimer = false;
        }, 1)
        if(this._shortPressFlag){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "长按可发送语音" });
            this._shortPressFlag = false;
        }
    };

    // 按钮触摸结束
    onTouchCancel (event) {
        if(Platform.WxAuthSettingRecord != 1){
            return
        }
        clearTimeout(this._longPressTimer);
        this._longPressTimer = null;
        this._startPos = null;
        this._endPos = null;
        this.nodeCancel.active = false;
        this.stopRecord();
        if(this._clickTimer){
            return;
        }
        this._clickTimer = true;
        this.scheduleOnce(()=>{
            this._clickTimer = false;
        }, 1)
        if(this._shortPressFlag){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "长按可发送语音" });
            this._shortPressFlag = false;
        }
    };

    // 按钮触摸移动
    onTouchMove (event) {
        if(Platform.WxAuthSettingRecord != 1){
            return
        }
        // console.log('触摸','onTouchMove')
        if (this._longPressTimer) {
            this._endPos = event.getLocation();
            let distance = this._endPos.y - this._startPos.y;
            // console.log('触摸', distance);
            if (distance > 80 && this._isCancelRecord == 0) { // 如果滑动距离大于80像素，取消长按
                this.cancelRecord();
            }
        }
    };

    // 长按事件
    onLongPress (event) {
        this._shortPressFlag = false;
        this.onLongTouch();
    };

    cancelRecord(){
        clearTimeout(this._longPressTimer);
        this._longPressTimer = null;
        this._startPos = null;
        this._endPos = null;
        console.log('触发取消');
        this.clearRecordTime();
        this._isCancelRecord = 1;
        if(this.nodeCancel){
            this.nodeCancel.active = true
        }
    };

    // 发送语音广播
    sendChatMessage(res){
        let midList = [];
        // 判断是在约牌界面还是房间内
        if(GCache.User.LoginRoomState == true && GCache.Desk){
            if(this._getPlayers){
                let playerList = this._getPlayers()
                playerList.forEach(uid => {
                    midList.push(uid);
                })
            }
        }else{
            // 获取约牌房内所有的用户id
            midList = GCache.PrivateData.getPrivateRoomInviteUserIdList()
        }
        console.log('sendChatMessage', res, midList)
        // 广播播放自己的录音
        // EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_SELF_START, res);

        // 上传语音
        Platform.uploadFile({
            'url': GameConfig.instance.AppUrlConf.Web,
            'filePath': res.tempFilePath,
            'name': 'voice',
            'header': {},
            'formData': {
                action: 'asr.getFace',
                app: ClientInfo.PlatFormAppID,
                mid: GCache.User.getUserMid(),
                ssid: GCache.User.getDataUser("ssid", ""),
                to: midList.toString(),
            },
            'timeout': 6000,
            'success': (res)=>{
                console.log(res)
            },
            'fail': (res)=>{
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "语音发送失败，请稍后重试" });
                console.log(res)
            },
            'complete': (res)=>{
                console.log(res)
            },
        })
    };

    onEvent(){
        if(!Platform.isWXPlatform()){
            return;        
        }
        console.log('录音onEvent');
        let _this = this;
        if(_this.btnChat && _this.btnChat.active){
            // 监听触摸开始事件
            _this.btnChat.on(Node.EventType.TOUCH_START, _this.onTouchStart, _this);
            // 监听触摸结束事件
            _this.btnChat.on(Node.EventType.TOUCH_END, _this.onTouchEnd, _this);
            // 监听触摸移动事件
            _this.btnChat.on(Node.EventType.TOUCH_MOVE, _this.onTouchMove, _this);
            // 监听触摸移动事件
            _this.btnChat.on(Node.EventType.TOUCH_CANCEL, _this.onTouchCancel, _this);      
        }

        if(_this.btnChatInRoom && _this.btnChatInRoom.active){
            // 监听触摸开始事件
            _this.btnChatInRoom.on(Node.EventType.TOUCH_START, _this.onTouchStart, _this);
            // 监听触摸结束事件
            _this.btnChatInRoom.on(Node.EventType.TOUCH_END, _this.onTouchEnd, _this);
            // 监听触摸移动事件
            _this.btnChatInRoom.on(Node.EventType.TOUCH_MOVE, _this.onTouchMove, _this);
            // 监听触摸移动事件
            _this.btnChatInRoom.on(Node.EventType.TOUCH_CANCEL, _this.onTouchCancel, _this);
        } 

        if(_this.btnChatHistory && _this.btnChatHistory.active){
            // 监听触摸开始事件
            _this.btnChatHistory.on(Node.EventType.TOUCH_START, _this.onTouchStart, _this);
            // 监听触摸结束事件
            _this.btnChatHistory.on(Node.EventType.TOUCH_END, _this.onTouchEnd, _this);
            // 监听触摸移动事件
            _this.btnChatHistory.on(Node.EventType.TOUCH_MOVE, _this.onTouchMove, _this);
            // 监听触摸移动事件
            _this.btnChatHistory.on(Node.EventType.TOUCH_CANCEL, _this.onTouchCancel, _this);  
        }

        if(_this.btnChatInRoomHistory && _this.btnChatInRoomHistory.active){
            // 监听触摸开始事件
            _this.btnChatInRoomHistory.on(Node.EventType.TOUCH_START, _this.onTouchStart, _this);
            // 监听触摸结束事件
            _this.btnChatInRoomHistory.on(Node.EventType.TOUCH_END, _this.onTouchEnd, _this);
            // 监听触摸移动事件
            _this.btnChatInRoomHistory.on(Node.EventType.TOUCH_MOVE, _this.onTouchMove, _this);
            // 监听触摸移动事件
            _this.btnChatInRoomHistory.on(Node.EventType.TOUCH_CANCEL, _this.onTouchCancel, _this);  
        }
        this.initRecordManager();
    };

    offEvent(){
        console.log('录音offEvent');
        if(this.btnChat && this.btnChat.isValid){
            // 监听触摸开始事件
            this.btnChat.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
            // 监听触摸结束事件
            this.btnChat.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
            // 监听触摸移动事件
            this.btnChat.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
            // 监听触摸移动事件
            this.btnChat.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);  
        }

        if(this.btnChatInRoom && this.btnChatInRoom.isValid){
            // 监听触摸开始事件
            this.btnChatInRoom.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
            // 监听触摸结束事件
            this.btnChatInRoom.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
            // 监听触摸移动事件
            this.btnChatInRoom.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
            // 监听触摸移动事件
            this.btnChatInRoom.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);  
        }

        if(this.btnChatHistory && this.btnChatHistory.isValid){
            // 监听触摸开始事件
            this.btnChatHistory.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
            // 监听触摸结束事件
            this.btnChatHistory.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
            // 监听触摸移动事件
            this.btnChatHistory.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
            // 监听触摸移动事件
            this.btnChatHistory.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);  
        }

        if(this.btnChatInRoomHistory && this.btnChatInRoomHistory.isValid){
            // 监听触摸开始事件
            this.btnChatInRoomHistory.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
            // 监听触摸结束事件
            this.btnChatInRoomHistory.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
            // 监听触摸移动事件
            this.btnChatInRoomHistory.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
            // 监听触摸移动事件
            this.btnChatInRoomHistory.off(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);  
        }
    };
    
    /** 销毁 */
    onDestroy() {
        console.log('触发取消onDestroy ')
        this.offEvent();
        this._isCancelRecord = 1;
        this.onTouchEnd(null);
        // 清除定时器
        if(this._longPressTimer){
            clearTimeout(this._longPressTimer);
        }
        this._recorderManager = null; 
    };

    onSetGetPlayerFunc(func){
        this._getPlayers = func
    }

    setBtnScale(bool: boolean = false){
        let scaleNum = bool ? 1.2 : 1;
        if (this.btnChat && this.btnChat.isValid) {
            this.btnChat.setScale(scaleNum, scaleNum, 1);
        }else{
            this.btnChatInRoom.setScale(scaleNum, scaleNum, 1);
        }
    }
}