/**
 * Name = PrivateChatHistoryCtr
 * URL = db://assets/package/private/scripts/PrivateChatHistoryCtr.ts
 * Time = Mon Jan 02 2024 11:00:10 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */
import { Button, EventTouch, LabelComponent, Node, ScrollView, Sprite, SpriteAtlas, _decorator, instantiate } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomInviteBroadcastInfo } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PrivateChatCtr } from '../../base/framework/vc/PrivateChatCtr';
import { GameEvent } from './common/GameEvent';
import { GJEvent } from './common/GJEvent';
import { NodeHistoryItenPrefabCtr } from './NodeHistoryItenPrefabCtr';

const { ccclass, property, menu } = _decorator;
 /**
  * 房间内发送语音
  */
@ccclass('PrivateChatHistoryCtr')
@menu('prefab/private/PrivateChatHistoryCtr')
export class PrivateChatHistoryCtr extends BaseComponent {
    

    /** 表情项克隆节点 */
    @property({ tooltip: "表情项克隆节点", type: Node })
    private nodeEmojiClone: Node;

    /** 约牌界面语音按钮 */
    @property({ tooltip: "约牌界面语音按钮", type: Node })
    private btnChatInPrivate: Node;

    /** 约牌界面表情节点按钮 */
    @property({ tooltip: "约牌界面表情节点按钮", type: Node })
    private nodeEmojiInPrivate: Node;

    /** 约牌界面表情列表按钮 */
    @property({ tooltip: "约牌界面表情列表按钮", type: Node })
    private listEmojiInPrivate: Node;

    /** 约牌界面快捷语节点按钮 */
    @property({ tooltip: "约牌界面快捷语节点按钮", type: Node })
    private nodeQuickInPrivate: Node;

    /** 约牌界面快捷语列表按钮 */
    @property({ tooltip: "约牌界面快捷语列表按钮", type: Node })
    private listQuickInPrivate: Node;

    /** 约牌界面快捷语项克隆节点 */
    @property({ tooltip: "约牌界面快捷语项克隆节点", type: Node })
    private nodeQuickCloneInPrivate: Node;

    /** 聊天记录滚动节点 */
    @property({ tooltip: "聊天记录滚动节点", type: ScrollView })
    private scrollViewList: ScrollView;

    /** 聊天记录列表节点 */
    @property({ tooltip: "聊天记录列表节点", type: Node })
    private nodeList: Node;

    /** 聊天记录项克隆节点 */
    @property({ tooltip: "聊天记录项克隆节点", type: Node })
    private nodeItemClone: Node;

    /** 自己聊天记录项克隆节点 */
    @property({ tooltip: "自己聊天记录项克隆节点", type: Node })
    private nodeSelfItemClone: Node;

    /** 无聊天记录 */
    @property({ tooltip: "无聊天记录", type: Node })
    private nodeNoData: Node;

    /** 聊天记录 */
    @property({ tooltip: "语音预制体节点", type: Node })
    private nodeVoice: Node;


    /** 表情按钮 */
    @property({ tooltip: "表情按钮", type: Node })
    private btnEmoji: Node;

    /** 快捷语按钮 */
    @property({ tooltip: "快捷语按钮", type: Node })
    private btnQuick: Node;

    /** 语音按钮 */
    @property({ tooltip: "语音按钮", type: Node })
    private btnChat: Node;


    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_PRIVATE_ROOM_INVITE_BROADCAST]: "onUpdatePrivateRoomInviteBroadcast",
        [AppEvent.NOTIFY_CHAT_VOICE]: "onUpdateVoiceData",
        //玩家表情聊天通知
        [GameEvent.VIEW_PLAYER_AI_SHOW]: "showChatMsg",
        [GameEvent.VIEW_PLAYER_CHAT_SHOW]: "showChatMsg",
        [GameEvent.VIEW_PLAYER_EMOJ_SHOW]: "showEmojMsg",
    }

    private _currentListNum: number = 0;
    private _openType: string = "private";

    onLoad() {
        let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let _param = comp.getParams();
            let _getUserListFunc = _param.getUserListFunc;
            this._openType = _param.openType;
            if(_getUserListFunc){
                this.nodeVoice.getComponent(PrivateChatCtr).onSetGetPlayerFunc(()=>{
                    return _getUserListFunc() || [];
                })
            }
		}
        EventManager.dispatch(AppEvent.SHOW_HISTORY_VIEW);
        this.createMessageList();
        this.createEmoList();
        this.createHistoryList();
        this.setUi();
    };

    start(){
    };

    setUi() {
        // 普通房调整按钮
        if (this._openType == "game" ){
            this.btnChat.active = false;
            this.btnQuick.setPosition(-34, 0)
            this.btnEmoji.setPosition(154, 0)
        }
    }

    onUpdatePrivateRoomInviteBroadcast(event, key: string, data: {}, info: inf_PrivateRoomInviteBroadcastInfo){
        if (info.operate == "quickMsg" || info.operate == "emoji") {
            this.insertData(info);
        }
    };

    showChatMsg(event, body: any) {
        let info = {};
        info['mid'] = body.mid;
        info["operate"] = "quickMsg";
        info["param"] = {
            "text": body.msg
        };
        this.insertData(info);
    }

    showEmojMsg(event, body: any){
        let info = {};
        info['mid'] = body.mid;
        info["operate"] = "emoji";
        info["param"] = {
            "index": body.index
        };
        this.insertData(info);
    }

    onUpdateVoiceData(event, data){
        let param = {};
        param["mid"] = data.mid;
        param["operate"] = "voice";
        param["param"] = data;
        console.log('聊天记录 onUpdateVoiceData - param', param);
        this.insertData(param);
    };

    // 往列表插入最新的数据
    insertData(data){
        console.log("记录：", data, data.mid, GCache.User.getUserCid());
        this.nodeNoData.active = false;
        let nodeItem = null;
        if(data.mid == GCache.User.getUserMid()){
            nodeItem = instantiate(this.nodeSelfItemClone);
        }else{
            nodeItem = instantiate(this.nodeItemClone);
        }
        nodeItem.getComponent(NodeHistoryItenPrefabCtr).updateData(data)
        nodeItem.active = true;
        this.nodeList.addChild(nodeItem);
        this.scheduleOnce(()=>{
            this.scrollViewList.scrollToBottom(0.1);
        }, 0)
    }

    // 生成聊天记录
    createHistoryList(){
        let data = GCache.PrivateData.getChatHistoryMsgData();
        console.log('聊天记录 createHistoryList - data', data);
        this._currentListNum = data.length;
        if(this._currentListNum == 0){
            this.nodeNoData.active = true;
        }else{
            data.forEach(item => {
                let nodeItem = null;
                if(item.mid == GCache.User.getUserMid()){
                    nodeItem = instantiate(this.nodeSelfItemClone);
                }else{
                    nodeItem = instantiate(this.nodeItemClone);
                }
                let comp = nodeItem.getComponent(NodeHistoryItenPrefabCtr);
                if(comp) {
                    comp.updateData(item);
                }
                nodeItem.active = true;
                this.nodeList.addChild(nodeItem);
            })
            this.scheduleOnce(()=>{
                this.scrollViewList.scrollToBottom(0.1);
            }, 0)
        }
        
    };

    // 生成快捷语列表
    createMessageList(){
        let chatTextData = [];
        let classicTxtConfig = GConstants.PrivateChatText.dialect;
        for (let i = 0; i < classicTxtConfig.length; i++) {
            let data = {
                index: String(i + 1),
                text: classicTxtConfig[i],
            }
            chatTextData.push(data);
        }
        for (let i = 0; i < chatTextData.length; i++) {
            let node = instantiate(this.nodeQuickCloneInPrivate);
            this.updateMsgItem(node, i, chatTextData[i], i == (chatTextData.length - 1));
            this.listQuickInPrivate.addChild(node);
        }
    };

    /** 更新单条消息 */
    updateMsgItem(item: Node, index: number, data, isEndIndx: boolean = false) {
        item.active = true;
        let buttonComp = item.getComponent(Button);

        item["chatMsg"] = data;

        let txtLabel = item.getChildByName("Label");
        let tab_line = item.getChildByName("tab_line");

        tab_line.active = (isEndIndx != true);

        if (data) {
            buttonComp.interactable = true;
            if (data["text"] != null) {
                let labelComponent = txtLabel.getComponent(LabelComponent);
                labelComponent.string = data["text"] || "";
                txtLabel.active = true;
            }
        } else {
            txtLabel.active = false;
            buttonComp.interactable = false;
        }
    }

    // 生成表情列表
    createEmoList(){
        let emojiDataList = [];
        for (let i = 0; i < 16; i++) {
            
			let indexArray = [13, 4, 15, 2, 16, 8, 6, 12, 9, 14, 11, 5, 10, 1, 7, 3];
            let index = indexArray[i];
            let key = Utils.string_format(GameRes.Atlas_Emoji.plistKey, "emoji_default_" + index);
            let resConf = {
                bundle: GameRes.Atlas_Emoji.bundle,
                path: GameRes.Atlas_Emoji.path,
                plistKey: key
            }
            emojiDataList.push(resConf);
        }
        console.log("emojiDataList==>", emojiDataList)
        for (let i = 0; i < emojiDataList.length; i++) {
            let node = instantiate(this.nodeEmojiClone);
            this.updateEmojiItem(node, i, emojiDataList[i], i == (emojiDataList.length - 1));
            this.listEmojiInPrivate.addChild(node);
        }
    };

    /** 更新单个表情 */
    updateEmojiItem(item: Node, index: number, data, isEndIndx: boolean = false) {
        let buttonComp = item.getComponent(Button);
        item["chatMsg"] = String(index + 1);
        if (data) {
            item.active = true;
            buttonComp.interactable = true;
            this.getPreLoaderRes(data.bundle, data.path, SpriteAtlas, (atlas) => {
                if (!atlas) {
                    return
                }
                if (!item || item.isValid == false) {
                    return;
                }
                let spriteFrame = atlas.getSpriteFrame(data.plistKey)
                if (spriteFrame) {
                    let spriteComponent = item.getComponent(Sprite);
                    spriteComponent.sizeMode = 0;
                    spriteComponent.spriteFrame = spriteFrame;
                    item.active = true;
                }
            })
        } else {
            buttonComp.interactable = false;
        }

    }

    // 点击快捷语按钮
    onclickQuickBtn(){
        if(this.nodeQuickInPrivate.active ){
            this.nodeQuickInPrivate.active = false;
            return;
        }
        this.nodeEmojiInPrivate.active = false;
        this.nodeQuickInPrivate.getComponentInChildren(ScrollView).scrollToTop(0);
        this.nodeQuickInPrivate.active = true;
    };

    // 点击发送单条快捷语
    onclickQuickItem(event: EventTouch){
        console.log("点击发送快捷短语", event.currentTarget["chatMsg"]);
        if (event.currentTarget["chatMsg"] == null) {
            return;
        }
        let param = event.currentTarget["chatMsg"];
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_CHAT, param);
        this.nodeQuickInPrivate.active = false;
    };

    // 点击表情按钮
    onclickEmojiBtn(){
        if(this.nodeEmojiInPrivate.active ){
            this.nodeEmojiInPrivate.active = false;
            return;
        }
        this.nodeQuickInPrivate.active = false;
        this.nodeEmojiInPrivate.getComponentInChildren(ScrollView).scrollToTop(0);
        this.nodeEmojiInPrivate.active = true;
    };

    // 点击发送单个表情
    onclickEmojiItem(event: EventTouch){
        console.log("点击发送表情", event.currentTarget["chatMsg"]);
        if (event.currentTarget["chatMsg"] == null) {
            return;
        }
        let param = event.currentTarget["chatMsg"];
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_FACE, 1, param);
        // this.node.destroy();
        this.nodeEmojiInPrivate.active = false;
    };

    // 点击语音按钮
    onclickVoiceBtn(){
        this.nodeQuickInPrivate.active = false;
        this.nodeEmojiInPrivate.active = false;
    };

    // 关闭
    onClose(){
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
        EventManager.dispatch(AppEvent.HIDE_HISTORY_VIEW);
        EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_END);
        EventManager.dispatch(AppEvent.NOTIFY_PRIVATE_CHATMSG_STATUS, {tag : "clear"}); // 退出聊天页面，清空消息红点
    };

}