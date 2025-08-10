/**
 * Name = GamePrivatePrefabCtr
 * URL = db://assets/package/game/scripts/GamePrivatePrefabCtr.ts
 * Time = Wed Oct 25 2023 10:16:45 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { AudioManager } from '../../base/framework/manager/AudioManager';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GamePriveteInfoCtr } from './GamePriveteInfoCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJEvent } from './common/GJEvent';
import { GameEvent } from './common/GameEvent';
const { ccclass, property, menu } = _decorator;

@ccclass('GamePrivatePrefabCtr')
@menu('prefab/game/GamePrivatePrefabCtr')
export class GamePrivatePrefabCtr extends BaseComponent {
    /** 房号 */
    @property({ tooltip: "房号", type: Label })
    private tableId: Label | null = null;

    /** 邀请按钮节点 */
    @property({ tooltip: "邀请按钮节点", type: Node })
    private nodeBtnInvite: Node | null = null;

    /** 开始按钮节点 */
    @property({ tooltip: "开始按钮节点", type: Node })
    private nodeBtnStart: Node | null = null;

    /** 再来一轮按钮节点 */
    @property({ tooltip: "再来一轮按钮节点", type: Node })
    private nodeBtnAgain: Node | null = null;

    /** 再来一轮按钮节点 */
    @property({ tooltip: "我的好友按钮节点", type: Node })
    private nodeBtnFriendList: Node | null = null;

     /** 约局有奖节点 */
    @property({ tooltip: "约局有奖节点", type: Node })
    private nodeBtnReservePoker: Node | null = null;
    
    @property({ tooltip: "房间信息节点", type: Node })
    private nodeRoomInfo: Node | null = null;
    
    @property({ tooltip: "语音节点", type: Node })
    private node_voice: Node | null = null;

    /** 腊肉节点 */
    @property({ tooltip: "腊肉节点", type: Node })
    private nodeBtnBacon: Node | null = null;

    // 语音播放状态
    private _voicePlayStatus = false;
    // 语音播放定时器句柄
    private _voicePlayTimer = null;
    // 音效开关
    private _switchEffect = -1;  // -1:未获取  0：关闭  1：开启
    private _switchMusic = -1;


    // 定义需要监听的事件
    event_defents = {
        [GJEvent.GAME_PLAYER_INTO]: "updatePlayerInfo",
        [GJEvent.GAME_PLAYER_PREPARE]: "palyerReady",
        [GJEvent.GAME_PLAYER_ENTER]: "playerEnter",
        [GJEvent.GAME_PLAYER_EXIT]: "playerExit",
        [GJEvent.GAME_START_FAPAI]: "onDealCard",
        [AppEvent.UPDATE_PRIVATE_ROOM_TABLE_INFO]: "updateViewTableInfo",
        [AppEvent.UPDATE_PRIVATE_SETTLE_INFO]: "updateViewTableInfo",
        [AppEvent.UPDATE_PRIVATE_ROOM_ROUNDS_INFO]: "updateViewTableInfo",
        [AppEvent.PRIVATE_SETTLE_FINAL]: "onShowPlayAgain",
        [AppEvent.UPDATE_PRIVATE_ROOM_MASTER_INFO]: "updateViewMasterInfo",
        // [GameEvent.VIEW_BROADCAST_PLAYER_READY]: "palyerReady",
        // [GameEvent.VIEW_BROADCAST_PLAYER_ENTER]: "playerEnter",
        // [GameEvent.VIEW_BROADCAST_PLAYER_EXIT]: "playerExit",
        [GJEvent.GAME_REAL_START]: "gameStart",
        // [GameEvent.VIEW_BROADCAST_DEAL_CARD]: "onDealCard",
        [GameEvent.VIEW_BROADCAST_CHANGE_SEAT]: "onChangeSeat",
        [GameEvent.PRIVATE_PLAY_AGAIN]: "onRspPlayAgain",
        [GameEvent.PRIVATE_INVITE]: "onClickInvite",
        [GameEvent.PRIVATE_SETTLE]: "onGameOver", // 广播一局结束
        [GameEvent.PRIVATE_CACEL_READY]: "onCancelReady", // 房主变更，取消准备，需要点击再来一轮
        [AppEvent.CHAT_VOICE_PLAY_START]: "playChatVoice",
        [AppEvent.CHAT_VOICE_PLAY_START_NEW]: "playChatVoice",
        [AppEvent.CHAT_VOICE_LIST_EMPTY]: "playChatVoiceEnd",
    }
    
    onLoad() {
        this.initView();
        this.updateView();
        this.checkFriendListNeedOpen();
    };

    start() {

    };

    /** 初始化界面 */
    initView() {
        this.tableId.node.getParent().active = false;
        // 注册方法获取当前的用户信息
        // this.node_voice.getComponent(PrivateChatCtr).onSetGetPlayerFunc(()=>{
        //     let ids = []
        //     if(PlayerMgr.getInstance().playerList){
        //         PlayerMgr.getInstance().playerList.forEach(player =>{
        //             ids.push(player.userId)
        //         })
        //     }
        //     return ids
        // })
    };

    /** 更新界面 */
    updateView() {
        this.updateViewTableInfo();
        this.updateViewBtnStart();
        this.updateViewBtnInvite();
        this.updateBtnGiftReservePoker();
        this.updateBtnGiftBacon();
    }

    /** 更新房号 */
    updateViewTableInfo() {
        let tableInfo = GCache.PrivateData.getPrivateRoomTableInfo();
        if (Utils.isNotNull(tableInfo)) {
            this.tableId.string = Utils.string_format(GameTxt.private_room_table_info, tableInfo.tableId);
            this.tableId.node.getParent().active = true;

            this.nodeRoomInfo.active = false; // 显示房间信息
            let roundsData = GCache.PrivateData.getPrivateRounds();
            if ((PlayerMgr.getInstance().getMyPlayerInfo() && PlayerMgr.getInstance().getMyPlayerInfo().isReady)
            || GCache.Desk?.isPlayIng() == true || (roundsData != null && roundsData.current > 0)) {
                // 已准备或游戏中时，不显示
                return
            }
            this.nodeRoomInfo.active = true; // 显示房间信息
            this.nodeRoomInfo.getComponent(GamePriveteInfoCtr).updateView({
                title: ClientInfo.AppName + "(" + this.tableId.string + ")",
            })
        }
    };

    /** 更新开始按钮 */
    updateViewBtnStart() {
        if(!this._checkBtns()){
            return;
        }
        this.nodeBtnStart.active = this._isNotReady();
    }

    /** 玩家自己是否已经准备 */
    private _isNotReady():boolean{
        if(this.nodeBtnAgain.active == true){
            return false;
        }
        if (PlayerMgr.getInstance().getMyPlayerInfo()) {
            return PlayerMgr.getInstance().getMyPlayerInfo().isReady == 0;
        }
        return false;
    }

    /** 更新邀请按钮 */
    updateViewBtnInvite() {
        if (PlayerMgr.getInstance().getMyPlayerInfo()) {
            this.nodeBtnInvite.active = PlayerMgr.getInstance().playerList.length < 4;
        } else {
            this.nodeBtnInvite.active = false;
        }
    }

    _checkBtns(){
        if (GCache.Desk?.isPlayIng() == true) {
            //游戏中 
            this.nodeBtnInvite.active = false;
            this.nodeBtnStart.active = false;
            this.nodeBtnAgain.active = false;
            this.nodeBtnFriendList.active = false;
            return false;
        }
        return true;
    }

    /** 再来一轮 */
    updateContinueBtn(isShow: boolean){
        if(!this._checkBtns()){
            return;
        }
        this.nodeBtnAgain.active = isShow;
        if(isShow){
            this.nodeBtnStart.active = false; // 开始按钮和再来一轮不能同时出现
        }
    }

    /** 邀请 */
    onClickInvite(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let tableId = GCache.PrivateData.getPrivateRoomTableInfo()?.tableId;
        let queryData = Utils.obj2str(Encrypt.JsonDecode(GCache.WxShareData.getShareParam(GConstants.ShareType.Invite, GCache.PrivateData.getPrivateRoomData())));
        let _shareOptions = {};
        let roomConfig = GCache.PrivateData.getPrivateRoomConfigByGameId(ClientInfo.CurrentGameID);
        let roomData = GCache.PrivateData.getPrivateRoomData();
        let currentPlayers = PlayerMgr.getInstance().playerList.length;
        let shareText = Utils.string_format(GameTxt.share_wx_friends_in_room_text, ClientInfo.AppName, tableId, roomData?.rounds || 4, roomData?.baseChip || 1, currentPlayers, 4 - currentPlayers)
        _shareOptions = {
            title: shareText,
            imageUrl: roomConfig['friend_share'] || GameRes.AppCommon_Share_Friend_Comm.path,
            query: queryData
        }
        Platform.shareWXFriends(_shareOptions);
    }
    
    /** 开始 */
    onClickStart(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        if (this._isNotReady()) {
            EventManager.dispatch(AppEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);

            EventManager.dispatch(AppEvent.NET_REQ_PLAYER_READY);
		}
    }

    /** 准备 */
    palyerReady(event, uid) {
        if (uid && uid == GCache.User.getUserMid()) {
            this.nodeRoomInfo.active = false;
            this.updateViewBtnStart();
        }
    }

    /** 玩家进入 */
    playerEnter(event, uid) {
        this.updateViewBtnInvite();
        this.closeFriendListNeedOpen();
    }

    /** 玩家退出 */
    playerExit(event, uid, param) {
        this.updateViewBtnInvite();
        if(!this.isMaster()){
            if(param != null && param["nickName"] != null)
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: param["nickName"] + "退出了房间！" });
        }
    }

    /** 游戏开始 */
    gameStart(event) {
        this._hideViews();
        GCache.PrivateData.onGameStart(); // 通知私人房游戏开始了
    }

    // 广播发牌
    onDealCard(){
        this._hideViews();
    }

    _hideViews(){
        this.nodeBtnFriendList.active = false;
        this.nodeRoomInfo.active = false;
        this.nodeBtnInvite.active = false;
        this.nodeBtnStart.active = false;
        this.nodeBtnAgain.active = false;
        this.nodeBtnReservePoker.active = false;
        this.nodeBtnReservePoker.getChildByName('img_dot').active = false;
    }

    /** 战绩 */
    onClickRecord(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        PopupController.getInstance().onOpenView("", UIID.GamePrivateRecordPrefab);
    }

    /**再来一轮 */
    onClickAgain(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.NET_REQ_PLAYER_AGAIN);
    }

    /**
     * 自己是否为房主
     * @returns 
     */
    private isMaster(){
        let myMid = GCache.User.getUserMid()
		let data = GCache.PrivateData.getPrivateRoomMasterInfo();
        return data?.userId == myMid;
    }

    updateViewMasterInfo() {
        if (this.nodeBtnStart.active) {
            this.updateViewBtnStart();
        }
    }
    
    /**换座位成功 */
    onChangeSeat(event: EventTouch, custom: string) {
        this.onUpdateAgainBtn();
    }
    /**再来一轮操作结果 */
    onRspPlayAgain(){
        if(this.isMaster()){
            this.updateContinueBtn(false);
            if(this._isNotReady()){
                // 再来一轮成功，如果当前房主未准备，默认请求准备
                this.onClickStart(null,null)
            }
        }else{
            this.updateViewBtnStart();
        }
    }

    /**一轮结束，再来一轮显示 */
    onShowPlayAgain(){
        this.nodeBtnFriendList.active = true; // 显示好友
        if(this.isMaster()){
            this.updateContinueBtn(true);
        }else{
            this.updateViewBtnStart();
        }
    }

    /**房主信息变更 */
    onCancelReady(respData = null){        
        this.onUpdateAgainBtn();
    }
    private onUpdateAgainBtn(){
        if(this.isMaster()){
            if((GCache.PrivateData.getPrivateRoomSettleInfo() != null && GCache.PrivateData.getPrivateRoundFinish())
				 || GCache.PrivateData.isLastRounds()){
                // 显示再来一轮
                this.updateContinueBtn(true);
                return;
            }
        }
        // 显示开始游戏
        this.updateViewBtnStart();
    }
    
    /** 一局结束，显示开始游戏按钮 */
    onGameOver(){
        this.updateViewBtnStart();
        //牌局结束,展示约局有奖按钮
        this.updateBtnGiftReservePoker()
    }

    /**我的好友 */
    onClickFriendList(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        PopupController.getInstance().onOpenView("", UIID.PrivateFriendPrefab, null, null, null, true);
    }
    /** 销毁 */
    onDestroy() {
        if(this._switchEffect == 1){
            AudioManager.getInstance().setSwitchEffect(true);
        }
        if(this._switchMusic == 1){
            AudioManager.getInstance().setSwitchMusic(true);
        }
        clearTimeout(this._voicePlayTimer);
        EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivateFriendPrefab);
    };

    /**
     *  约局有奖图标和红点是否显示 
    */
    updateBtnGiftReservePoker():void {        
        let flag = GCache.Activity.canShow(GConstants.RedDotConf.ReservePoker);
        this.nodeBtnReservePoker.active = flag;
        this.nodeBtnReservePoker.getChildByName('img_dot').active = GCache.Activity.hasRedDot(GConstants.RedDotConf.ReservePoker);
    }
    
    /**
     * 约局有奖
     */
    onClickReservePoker():void {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let playerCount = PlayerMgr.getInstance().playerList.length;
        console.log("约局有奖传入人数:",playerCount)
        // //传入人数
        // PopupController.getInstance().onOpenView("", UIID.GiftReservePokerPrefab, { play_num: playerCount }, null, null, true);
    }

    /**
    * 腊肉
    */
    onClickBacon(): void {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_bacon_2 });
        // EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GiftBaconPrefab, { from : "room"}, {});
    }


    /**
     *  腊肉图标和红点是否显示 
    */
    updateBtnGiftBacon(): void {
        let flag = GCache.Activity.canShow(GConstants.RedDotConf.GiftBacon);
        this.nodeBtnBacon.active = flag;
        this.nodeBtnBacon.getChildByName('img_dot').active = GCache.Activity.hasRedDot(GConstants.RedDotConf.GiftBacon);
    }

    /**
     * 进入房间之后，检测房间内当前人数，如果不满4个人，则弹出好友列表
     */
    checkFriendListNeedOpen():void {
        if (GCache.SelectGame.intoGameData.isReconn) {
            if (GCache.Desk?.isPlayIng() == true) {
                this._hideViews();
            }
            return;
        }
        
        let currentCount = PlayerMgr.getInstance().playerList.length;
        if(currentCount < 4){
            PopupController.getInstance().onOpenView("", UIID.PrivateFriendPrefab, {player_num: currentCount}, null, null, true);
        }
    }

    /**
     * 房间满4个人，关闭好友列表
     */
    closeFriendListNeedOpen():void {
        let currentCount = PlayerMgr.getInstance().playerList.length;
        if(currentCount == 4){
            EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivateFriendPrefab);
        }
    }

    // 设置语音播放时的音效开关
    playChatVoice(event, data){
        if( this._switchEffect == -1 || this._switchMusic == -1 ){
            // 先记录用户的音效开关状态
            this._switchEffect =  AudioManager.getInstance().getSwitchEffect() ? 1 : 0;
            this._switchMusic =  AudioManager.getInstance().getSwitchMusic() ? 1 : 0;
            // 关闭音效和背景音乐
            if(this._switchEffect){
                AudioManager.getInstance().setSwitchEffect(false);
            }
            if(this._switchMusic){
                AudioManager.getInstance().setSwitchMusic(false);
            }
        }
    };

    // 语音播放结束
    playChatVoiceEnd(){
        console.log('playChatVoiceEnd', this._switchEffect, this._switchMusic);
        if(this._switchEffect == 1){
            AudioManager.getInstance().setSwitchEffect(true);
            this._switchEffect = -1;
        }
        if(this._switchMusic == 1){
            AudioManager.getInstance().setSwitchMusic(true);
            this._switchEffect = -1;
        }
    }

    /**用户信息刷新 */
    updatePlayerInfo(){
        let roomStates = GCache.Desk.getRoomStates();
        if (roomStates == GConstants.GameRoomState.STATUS_GAMEOVER) {
            return;
        }

        if (GCache.Desk.isPlayIng()) {
            return;
        }

        this.updateViewBtnStart();
        this.updateViewBtnInvite();
    }
}