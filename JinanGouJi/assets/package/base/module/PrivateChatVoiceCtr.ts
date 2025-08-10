/**
 * Name = PrivateChatVoiceCtr
 * URL = db://assets/package/private/scripts/PrivateChatVoiceCtr.ts
 * Time = Fri Dec 08 2023 16:58:10 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, Layout, Node, Vec3, _decorator } from 'cc';
import { GCache } from '../cache/GCache';
import { AppEvent } from '../config/AppEvent';
import { EventManager } from '../framework/manager/EventManager';
import { BaseComponent } from '../framework/vc/BaseComponent';
import { Platform } from '../platform/Platform';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateChatVoiceCtr')
@menu('prefab/base/PrivateChatVoiceCtr')
export class PrivateChatVoiceCtr extends BaseComponent {
    
    /** 语音时间 */
    @property({ tooltip: "语音时间", type: Label })
    private voiceTime: Label;

    /** 语音文字 */
    @property({ tooltip: "语音文字", type: Label })
    private voiceText: Label;
    
    @property({ tooltip: "节点", type: Node })
    private nodePar: Node;

    // 微信innerAudioContext实例
    private _innerAudioContext = null;
    // 定时器句柄
    private _timer1 = null;
    private _timer2 = null;
    private _timer3 = null;

     
    // 用户mid
    private _mid = null;
    // 用戶座位id
    private _pos = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.CHAT_VOICE_PLAY_START_NEW]: "playOneChatVoice",
        [AppEvent.CHAT_VOICE_PLAY_SELF_START]: "playSelfChatVoice",
        [AppEvent.NOTIFY_CHAT_VOICE]: "cacheVoiceData",
    }

    onLoad() {
        
    };

    private _checkInnerAudioContext(){
        if(Platform.isWXPlatform()){
            if(this._innerAudioContext == null){
                this._innerAudioContext = Platform.createInnerAudioContext({'useWebAudioImplement': true});
                this._innerAudioContext.onEnded(() => {
                    // 音频播放结束
                    console.log('语音结束');
                    this.voiceTime.string = '';
                    this.voiceText.string = '';
                    this.nodePar.active = false;
                    clearTimeout(this._timer3);
                    EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                })
                this._innerAudioContext.onError(() => {
                    console.log('语音出现错误');
                    this.voiceTime.string = '';
                    this.voiceText.string = '';
                    this.nodePar.active = false;
                    clearTimeout(this._timer1);
                    clearInterval(this._timer2);
                    clearTimeout(this._timer3);
                    EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                })
                this._innerAudioContext.onPlay(() => {
                    this._timer3 = setTimeout(()=>{
                        console.log('语音播放超时');
                        this.voiceTime.string = '';
                        this.voiceText.string = '';
                        this.nodePar.active = false;
                        clearTimeout(this._timer1);
                        clearInterval(this._timer2);
                        clearTimeout(this._timer3);
                        EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                    }, 11 * 1000)
                })
            }
        }
    }

    setUserMid(mid){
        this._mid = mid;
    }

    setseatPos(pos){
        this._pos = pos;

        // 在游戏内才处理
        if (GCache.User.LoginRoomState == true && GCache.Desk) {
            // 在牌局内，则需要处理显示位置
            if(this._pos == 1 || this._pos == 2 || this._pos == 3){
                // 显示在左边
                let posLeft = new Vec3(-150, 0, 0);
                this.nodePar.setScale(-1,-1,1);
                this.nodePar.getChildByName('nodeIcon').setScale(-1,-1,1);
                this.nodePar.getChildByName('text').setScale(-1,-1,1);
                this.nodePar.getComponent(Layout).verticalDirection = Layout.VerticalDirection.BOTTOM_TO_TOP;
                this.nodePar.setPosition(posLeft);
            // }else if(this._pos == 2){
            //     // 显示在左边
            //     let posLeft = new Vec3(-150, 45, 0);
            //     this.nodePar.setScale(-1,1,1);
            //     this.nodePar.getChildByName('nodeIcon').setScale(-1,1,1);
            //     this.nodePar.getChildByName('text').setScale(-1,1,1);
            //     this.nodePar.getComponent(Layout).verticalDirection = Layout.VerticalDirection.TOP_TO_BOTTOM;
            //     this.nodePar.setPosition(posLeft);
            // }else if(this._pos == 3){
            //     // 显示在下面
            //     let posBottom = new Vec3(120, 0, 0);
            //     this.nodePar.setScale(1,-1,1);
            //     this.nodePar.getChildByName('nodeIcon').setScale(1,-1,1);
            //     this.nodePar.getChildByName('text').setScale(1,-1,1);
            //     this.nodePar.getComponent(Layout).verticalDirection = Layout.VerticalDirection.BOTTOM_TO_TOP;
            //     this.nodePar.setPosition(posBottom);
            }else{
                // 显示在右面
                let posBottom = new Vec3(150, 0, 0);
                this.nodePar.setScale(1,1,1);
                this.nodePar.getChildByName('nodeIcon').setScale(1,1,1);
                this.nodePar.getChildByName('text').setScale(1,1,1);
                this.nodePar.getComponent(Layout).verticalDirection = Layout.VerticalDirection.TOP_TO_BOTTOM;
                this.nodePar.setPosition(posBottom);
            }
        }
    }

    // 播放单条语音
    playOneChatVoice(event, data){
        this._checkInnerAudioContext();
        console.log('语音playOneChatVoice 111', data, this._mid);
        if(data && data.mid === this._mid){
            this.voiceText.node.active = true;
            this.nodePar.active = true;
            // 播放语音
            this._innerAudioContext.volume = 1;
            this._innerAudioContext.src = data.url;
            this._innerAudioContext.play();
            // 显示文字
            this.textEffect(data.asrData.Result, data.asrData.AudioDuration/data.asrData.Result.length/2);
            this.voiceTime.string = `${data.asrData.AudioDuration >= 10000 ? 10 : (data.asrData.AudioDuration / 1000).toFixed(1)}''`
        }
    };

    // 文字效果
    textEffect(text, speed){
        let index = 0;
        let textLength = text.length;
        if(textLength == 0){
            return;
        }
        this._timer2 = setInterval(() => {
            if (index < textLength) {
                if(this.voiceText){
                    this.voiceText.string = text.substr(0, index + 1);
                }
                index++;
            } else {
                clearInterval(this._timer2);
            }
        }, speed);
    };

    // 播放自己的录音
    playSelfChatVoice(event, data){
        this._checkInnerAudioContext();
        console.log('录音playSelfChatVoice', event, data);
        if(data && GCache.User.getUserMid() === this._mid){
            this.voiceText.node.active = false;
            this.nodePar.active = true;
            // 播放语音
            this._innerAudioContext.src = data.tempFilePath;
            this._innerAudioContext.play();
            // 显示语音时长
            this.voiceTime.string = `${data.duration >= 10000 ? 10 : (data.duration / 1000).toFixed(1)}''`
            EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_START, null);
        }
    };

    // 将语音消息存在聊天记录中
    cacheVoiceData(event, data){
        if(data && data.mid === this._mid){
            let param = {}
            param["mid"] = this._mid;
            param["operate"] = "voice";
            param["param"] = data;
            console.log('聊天记录 cacheVoiceData - param', param, data);
            GCache.PrivateData.setChatHistoryMsgData(param);
        }
    };

    /** 销毁 */
    onDestroy() {
        this._innerAudioContext && this._innerAudioContext.destroy();
        this._innerAudioContext = null;
        clearTimeout(this._timer1);
        clearInterval(this._timer2);
        clearTimeout(this._timer3);
    };
}