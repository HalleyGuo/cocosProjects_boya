/**
 * Name = GameHistoryItenPrefabCtr
 * URL = db://assets/package/private/scripts/GameHistoryItenPrefabCtr.ts
 * Time = Wed Jan 03 2024 15:42:26 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, Node, Sprite, SpriteAtlas, UITransform, Vec2, _decorator, find } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../base/framework/manager/EventManager';
import { ResLoaderManager } from '../../base/framework/manager/ResLoaderManager';
import { Platform } from '../../base/platform/Platform';
import { DGZRes } from './common/DGZRes';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameHistoryItenPrefabCtr')
@menu('prefab/game/GameHistoryItenPrefabCtr')
export class GameHistoryItenPrefabCtr extends TableCell {
    /** 头像 */
    @property({ tooltip: "头像", type: Node })
    private nodeHead: Node | null = null;

    /** 昵称 */
    @property({ tooltip: "昵称", type: Label })
    private nodeNick: Label | null = null;

    /** 快捷语节点 */
    @property({ tooltip: "快捷语节点", type: Label })
    private nodeQuick: Label | null = null;

    /** 表情节点 */
    @property({ tooltip: "表情节点", type: Node })
    private nodeEmoji: Node | null = null;

    /** 语音节点 */
    @property({ tooltip: "语音节点", type: Node })
    private nodeVoice: Node | null = null;

    /** 语音时间节点 */
    @property({ tooltip: "语音时间节点", type: Label })
    private nodeVoiceTime: Label | null = null;

    /** 语音文本节点 */
    @property({ tooltip: "语音文本节点", type: Label })
    private nodeVoiceText: Label | null = null;

    /** 暂停按钮 */
    @property({ tooltip: "暂停按钮", type: Node })
    private btnStop: Node | null = null;

    /** 语音静态icon */
    @property({ tooltip: "语音静态icon", type: Node })
    private nodeYuYinIcon: Node | null = null;

    /** 语音动态icon */
    @property({ tooltip: "语音动态icon", type: Node })
    private nodeYuYinAnim: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    /** 当前类预加载的资源 */
	private preLoadMap = new Map();
    // 微信innerAudioContext实例
    private _innerAudioContext = null;
    // 语音播放状态
    private _playStatus: number = 0; // 0: 未播放  1：播放中  2:暂停  3：播放结束  -1：播放失败
    // 定时器句柄
    private _timer = null;

    
    private _resGirlUrlObj = {
        bundle: GameRes.Picture_UserBigHead_girl.bundle, 
        path: GameRes.Picture_UserBigHead_girl.path,
        ignore_isValid: true
    }

    private _resBoyUrlObj = {
        bundle: GameRes.Picture_UserBigHead_boy.bundle, 
        path: GameRes.Picture_UserBigHead_boy.path,
        ignore_isValid: true
    }

    private _vocieData = null;

    onLoad() {
        
    };


    updateData(data: any){
        let userList = GCache.PrivateData.getChatHistoryUserData();
        if(userList[data['mid']]){
            // 头像
            this.updateUserHead(this.nodeHead, userList[data['mid']]["sex"], userList[data['mid']]["icon"]);
            // 昵称
            this.nodeNick.string = userList[data['mid']]["nick"];
            // 聊天内容
            if(data['operate'] == 'quickMsg'){
                this.nodeQuick.string = data['param']['text'];
                this.nodeQuick.updateRenderData(true);
            }else if(data['operate'] == 'emoji'){
                let emojiNode = this.nodeEmoji;
                let mojiIndex = data['param']['index'] - Math.pow(2, 16)
                let key = Utils.string_format(DGZRes.Atlas_Game_Desk.plistKey, "emoji_default_" + mojiIndex);
                let resConf = {
                    bundle: DGZRes.Atlas_Game_Desk.bundle,
                    path: DGZRes.Atlas_Game_Desk.path,
                    plistKey: key
                }
                this.getPreLoaderRes(resConf.bundle, resConf.path, SpriteAtlas, (atlas) => {
                    if (!atlas) {
                        return
                    }
                    if (!emojiNode || emojiNode.isValid == false) {
                        return;
                    }
                    let spriteFrame = atlas.getSpriteFrame(resConf.plistKey);
                    if (spriteFrame) {
                        let spriteComponent = emojiNode.getComponent(Sprite);
                        spriteComponent.sizeMode = 0;
                        spriteComponent.spriteFrame = spriteFrame;
                    }
                })
            }else if(data['operate'] == 'voice'){
                this._vocieData = data.param;
                let asrData = data.param.asrData;
                this.nodeVoiceTime.string = `${asrData.AudioDuration >= 10000 ? 10 : (asrData.AudioDuration / 1000).toFixed(1)}''`;
                this.nodeVoiceText.string = asrData.Result;
                this.nodeVoiceText.updateRenderData(true);
            }
            for(let i = 1; i <= 3; i++){
                let chatContent = find(`nodeChatInfo/nodeType${i}`, this.node);
                chatContent.active = false;
                if(data['operate'] == 'quickMsg' && i == 1 || data['operate'] == 'emoji' && i == 2 || data['operate'] == 'voice' && i == 3){
                    chatContent.active = true;
                }
            }
    
            this.scheduleOnce(()=>{
                let height = this.nodeNick.node.getComponent(UITransform).height;
                if(data['operate'] == 'quickMsg'){
                    height += this.nodeQuick.node.parent.getComponent(UITransform).height;
                }else if(data['operate'] == 'emoji'){
                    height += this.nodeEmoji.parent.getComponent(UITransform).height;
                }else {
                    height += this.nodeVoice.getComponent(UITransform).height;
                }
                height = height > 66 ? height: 66
                this.node.getComponent(UITransform).height = height
            }, 0)
        }
        
    }

    getPreLoaderRes(bundle, path, resType = null, callback = null, isReload = false) {
		if (!path) {
			return;
		}
		let self = this;
		ResLoaderManager.getInstance().getPreLoaderRes(bundle, path, resType, (res, key) => {
			if (!self.node) {
				return;
			}
			if (self.node && self.node.isValid == true) {
				self.preLoadMap.delete(key)
				self.preLoadMap.set(key, true);
				if (callback) {
					callback(res);
				}
			}

		}, isReload)
	}


    /** 更新用户头像 */
    updateUserHead(head: Node, sex: number, url: string) {
        let spriteLoad = head.getComponent(SpriteLoad);
        if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(this._resGirlUrlObj.bundle, this._resGirlUrlObj.path);
                } else {
                    spriteLoad.setLocalLoad(this._resBoyUrlObj.bundle,this._resBoyUrlObj.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(this._resGirlUrlObj.bundle, this._resGirlUrlObj.path);
            } else {
                spriteLoad.setLocalLoad(this._resBoyUrlObj.bundle,this._resBoyUrlObj.path);
            }
        }
    }

    getCellSize(data) {
        let height = this.nodeNick.node.getComponent(UITransform).contentSize.height;
        if(data['operate'] == 'quickMsg'){
            this.nodeQuick.string = data['param']['text'];
            this.nodeQuick.updateRenderData(true);
            height += this.nodeQuick.node.getComponent(UITransform).contentSize.height;
        }else if(data['operate'] == 'emoji'){
            height += this.nodeEmoji.parent.getComponent(UITransform).contentSize.height;
        }else {
            height += 100;
        }
        let size = this.node.getComponent(UITransform).contentSize
        height = height > 60 ? height: 60;
        return new Vec2(size.width, height)
    }

    onClickStopPlayVoice(){
        if(Platform.isWXPlatform()){
            if(!this._innerAudioContext ){
                this._innerAudioContext = Platform.createInnerAudioContext({'useWebAudioImplement': true});
                this._innerAudioContext.onEnded(() => {
                    // 音频播放结束
                    console.log('语音结束');
                    this._playStatus = 3;
                    this.setYuYinAnim(false);
                    EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                })
                this._innerAudioContext.onError(() => {
                    console.log('语音出现错误');
                    this._playStatus = -1;
                    this.setYuYinAnim(false);
                    EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                })
                this._innerAudioContext.onPlay(() => {
                    this._stopTimer();
                    this._timer = setTimeout(()=>{
                        console.log('语音播放超时');
                        this._playStatus = 3;
                        this.setYuYinAnim(false);
                        EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                    }, 11 * 1000)
                })
            }
            
            if(this._playStatus == 1){
                EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
                this._playStatus = 2;
                this._innerAudioContext.pause();
                this.btnStop.active = true;
                this.setYuYinAnim(false);
            }else if(this._playStatus != 1){
                EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_START);
                this._playStatus = 1;
                this._innerAudioContext.src = this._vocieData.url;
                this._innerAudioContext.play();
                this.btnStop.active = false;
                this.setYuYinAnim(true);
            }
        }
    }

    setYuYinAnim(bool:boolean){
        if(bool){
            this.nodeYuYinAnim.active = true;
            this.nodeYuYinIcon.active = false;
        }else{
            this.nodeYuYinAnim.active = false;
            this.nodeYuYinIcon.active = true;
        }
    }

    _stopTimer(){
        if(this._timer){
            clearTimeout(this._timer);
            this._timer = null;
        }
    }

    /** 销毁 */
    onDestroy() {
        this._stopTimer();
        this._innerAudioContext && this._innerAudioContext.destroy();
    };
}