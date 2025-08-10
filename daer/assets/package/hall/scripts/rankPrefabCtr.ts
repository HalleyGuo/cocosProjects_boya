/**
 * Name = rankPrefabCtr
 * URL = db://assets/package/hall/modules/rank/rankPrefabCtr.ts
 * Time = Mon Jan 08 2024 18:10:55 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 *  大厅排行榜
 */

import { _decorator, Node, Widget } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { APPState } from '../../../config/GameConfig';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants, StoreKey } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import ListView from '../../base/framework/gui/tableView/ListView';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { LocalStorage } from '../../base/framework/LocalStorage';
import { EventManager } from '../../base/framework/manager/EventManager';
import { Network, NetworkState } from '../../base/framework/network/NetState';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { rankItemCtr } from './rankItemCtr';

const { ccclass, property, menu } = _decorator;

@ccclass('rankPrefabCtr')
export class rankPrefabCtr extends BaseComponent {

    @property({ tooltip: "好友tab", type: Node })
    private friendTab: Node | null = null;

    @property({ tooltip: "好友列表", type: Node })
    private friendList: Node | null = null;

    @property({ tooltip: "好友子域节点", type: Node })
    private subContextNode: Node | null = null;
    
    @property({ tooltip: "授权按钮", type: Node })
    private authorBtn: Node | null = null;

    @property({ tooltip: "全服tab", type: Node })
    private globalTab: Node | null = null;

    @property({ tooltip: "全服列表", type: Node })
    private globalList: Node | null = null;

    @property({ tooltip: "全服榜列表节点", type: ListView })
    private nodeAllList: ListView | null = null;

    @property({ tooltip: "我的节点", type: rankItemCtr })
    private myRankPrefab: rankItemCtr | null = null;

    @property({ tooltip: "好友榜分享按钮", type: Node })
    private shareBtn: Node | null = null;

    @property({ tooltip: "排行榜无数据", type: Node })
    private noData: Node | null = null;

    @property({ tooltip: "两个tab节点", type: Node })
    private twoTabNode: Node | null = null;

    @property({ tooltip: "一个tab节点", type: Node })
    private oneTabNode: Node | null = null;

    @property({ tooltip: "红点", type: Node })
	private redDot: Node | null = null;
    @property({ tooltip: "红点", type: Node })
	private redDot2: Node | null = null;

    @property({ tooltip: "全服榜我的排名节点", type: Node })
	private myRankNode: Node | null = null;

    private _currowTab = '1';
    private _isOpen: number = -1;
    private _authorizeSucc: boolean = false;
    private _currowGameID = ClientInfo.deviceInfo.CurrentGameID;

    // 监听事件定义
    event_defents = {
        //监听开放数据域信息
        [AppEvent.UPDATE_SUBCONTEXT]: "onUpdateSubContext",
        //更新排行榜数据
        [AppEvent.NET_CMD_RANK_DATA_UPDATE]: "initAllRankView",
        [AppEvent.UPDATE_SEND_REWARD_CONF]: "updateRewardConf",
        //前后台事件
        [AppEvent.SYS_SHOW_OR_HIDE]: 'processApplicationActions',
        //网络变化事件
        [AppEvent.SYS_NET_CHANGE_STATE] : 'networkChange',
        
        [AppEvent.EVENT_UPDATE_RANK_RED_DOT]: "updateRankRedDot",
    }

    onLoad() {
        this.getComp()
        // 设置授权按钮显隐
		if(Platform.isWXPlatform()){
            this.authorBtn.active = Platform.WxAuthSettingFriends != 1;
            this.shareBtn.active = Platform.WxAuthSettingFriends == 1;
        }else{
            this.authorBtn.active = true;
            this.shareBtn.active = false;
        }
        this.setSafePos();

        EventManager.dispatch(AppEvent.NET_REQ_SEND_REWARD_CONF);
        // 获取全服榜数据
        EventManager.dispatch(AppEvent.NET_CMD_REQ_RANK_DATA, { game_id: this._currowGameID });

        let bool = GCache.LadderData.hasRedDot(GCache.SelectGame.getCurGameId());
        this.redDot.active = bool;
        this.redDot2.active = bool;
	}

    start() {
        
    }

    getComp() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param && param["game_id"]) {
				this._currowGameID = param["game_id"];
			}
		}
        if(this._currowGameID != ClientInfo.deviceInfo.CurrentGameID){
            this.oneTabNode.active = true;
            this.twoTabNode.active = false;
            this.friendList.active = false;
            this.globalList.active = true;
        }
	}

    // 设置安全距离
    setSafePos(){
        let safeArea = Platform.getScreenSafeAreaRect()
        if(safeArea && Utils.isNotNull(safeArea["x"])){
            let x = safeArea["x"];
            this.node.getChildByName('bg').getComponent(Widget).left = x > 0 ? x : 0;
        }
    }

    initAllRankView(){
        let id = this._currowGameID.toString()
        let data = GCache.RankData.getData(id);
        if(!Utils.table_isEmpty(data)){
            // 初始化列表内容
            this.nodeAllList.setData(data.rank);
            this.myRankPrefab.updateData(data.info);
            this.myRankNode.active = true;
        }
        this._checkGlobalRankData()
    }

    updateRewardConf(event, data){
        this._isOpen = data ? data['open'] : 0;
        this.showAndHideRankSubContext(true);
    }

    // tab切换
    onClickTab(event: any, key: string) {
        if(this._currowTab == key){
            return;
        }
        this._currowTab = key;
        this.friendTab.getChildByName('active').active = key == '1';
        this.globalTab.getChildByName('active').active = key == '2';
        this.friendList.active = key == '1';
        this.globalList.active = key == '2';
        this._checkGlobalRankData()
    }

    _checkGlobalRankData(){
        console.log("检查全服排行榜数据，当前标签页：", this._currowTab)
        if(this._currowTab == "2"){
            let id = this._currowGameID.toString()
            let data = GCache.RankData.getData(id);
            // 当前显示的是全服排行
            this.noData.active = data.rank.length == 0;
        }else{
            this.noData.active = false;
        }
    }

    // 点击授权
    onClickAuthorize(){
        if(!Platform.isWXPlatform()){
            return;
        }
        let self = this;
        console.log('好友 点击授权 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
        if(Platform.WxAuthSettingFriends == -1){
            Platform.openSetting(false, ()=>{
                Platform.reqPlatformFriendInteraction(() => {
                    console.log('好友rank 授权回调1 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
                    if (Platform.WxAuthSettingFriends == 1) {
                        if(self.shareBtn?.isValid){
                            self._authorizeSucc = true;
                            self.shareBtn.active = true;
                            self.showAndHideRankSubContext(true);
                        }
                    } else if (Platform.WxAuthSettingFriends == -1) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                    }
                });
            })
        }else{
            Platform.reqPlatformFriendInteraction(() => {
                console.log('好友rank 授权回调2 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
                if (Platform.WxAuthSettingFriends == 1) {
                    if(self.shareBtn?.isValid){
                        self._authorizeSucc = true;
                        self.shareBtn.active = true;
                        self.showAndHideRankSubContext(true);
                    }
                } else if (Platform.WxAuthSettingFriends == -1) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                }
            });
        }
    }

    // 显示隐藏好友列表
    showAndHideRankSubContext(bool: Boolean){
        console.log('好友rank showAndHideRankSubContext bool', bool, Platform.WxAuthSettingFriends);
        if(Platform.WxAuthSettingFriends == 1){
            if(this._currowGameID != ClientInfo.deviceInfo.CurrentGameID){
                return;
            }
            this.redDot2.getParent().active = true;
            if(bool){
                this.resetFriendSubContext();
                this.authorBtn.active = false;
                this.friendList.active = true;
                let data = {};
                // 开放数据域实际尺寸和位置
                let nodeSize = Utils.node_PositionSizeToScreen(this.subContextNode);
                data["size"] = {
                    x: nodeSize.pos.x,
                    y: nodeSize.pos.y,
                    width: nodeSize.size.width,
                    height: nodeSize.size.height,
                }
                data["UIKey"] = "friendRankList";
                data["RankKey"] = "ttScoreRank";
                data["reloadUI"] = true;
                data["open"] = this._isOpen;
                //当前用户openID的数据
                let key_openid = Utils.string_format(StoreKey.LOGIN_USER_OPENID, GCache.User.getUserMid());
                let currentOpenid = LocalStorage.get(key_openid, '');
                data["userInfo"] = {
                    "myOpenId": currentOpenid,
                    "myNickName": GCache.User.getUserName(),
                    "myHeadImgUrl": GCache.User.getDataUser("avatar_s", '')
                };
                // 天梯排行配置
                let rankConfg = GCache.LadderData.getLadderData(GCache.SelectGame.getCurGameId());
                data["rankConfg"] = rankConfg && rankConfg["data"] ? rankConfg["data"] : [];
                GCache.SubContext.postMessage(data);
            }else{
                this.resetFriendSubContext();
            }
        }else{
            this.authorBtn.active = true;
            this.redDot2.getParent().active = false;
        } 
    }

    private resetFriendSubContext(){
        let data = {};
        data["UIKey"] = "friendRankList";
        data["close"] = true;
        GCache.SubContext.postMessage(data);
        this.friendList.active = false;
    }

    /**
     * 更新开放数据域
     * @param event 
     * @param scene 
     * @param param 
     */
    onUpdateSubContext(event, scene, param){
        console.log("好友rank 开放数据域监听-----",scene, param)
        if(scene == GConstants.SubContextScenes.RANK){
            console.log("好友rank 开放数据域监听-----",scene, param)
            if(param.tag == "close"){ 
                // 关闭好友列表
                this._removeFriendList(true);
            }else if(param.tag == "reloadUI"){
                // 重新加载好友列表
                this.showAndHideRankSubContext(true);
            }else if(param.tag == "show"){
                // 显示开放数据域节点
                if(this._currowTab == '1'){
                    this.scheduleOnce(()=>{
                        this.friendList.active = true;
                    },0.1)
                }
            }else if(param.tag == "hide"){
                // 隐藏开放数据域节点
                this.friendList.active = false;
            }
        }
    }

    /** 删除好友列表 */
    _removeFriendList(recoverLast:boolean = false){
        GCache.SubContext.postMessage({
            UIKey: GConstants.SubContextScenes.RANK,
            close: true,
            recoverLast: recoverLast
        });
    }

    // 分享游戏好友排名数据
    onClickGameFriendRankShare(){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let shareText = Utils.string_format(GameTxt.share_wx_friends_rank, GCache.User.getUserName());
        let _shareOptions = {
            title: shareText,
            imageUrl: GameRes.AppCommon_Share_Friend_Rank.path,
            scene:  GConstants.ActivityRedToAcId[GConstants.RedDotConf.Rank] || 0
        }
        EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions);
    }

    /**
     * 好友全服榜分享
     */
    onClickGlobalRankShare(){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let score = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LadderScore) || 0
		let config = GCache.LadderData.getLadderConfig(score);
        let shareText = Utils.string_format(GameTxt.share_wx_global_rank, config?.name || "下士");
        let _shareOptions = {
            title: shareText,
            imageUrl: GameRes.AppCommon_Share_Global_Rank.path,
            scene:  GConstants.ActivityRedToAcId[GConstants.RedDotConf.Rank] || 0
        }
        EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions);
    }

    onClickClose(){
        this.node.destroy();
    }

    onDestroy() {
        this._removeFriendList(true);
        EventManager.dispatch(AppEvent.NOTIFY_UPDATE_HALL_FRIENDLIST);
        // if(this._authorizeSucc){
        //     EventManager.dispatch(AppEvent.NOTIFY_SUBCONTEXT_AUTHRIZE);
        // }
        // AppControler.getInstance().showToast("关闭页面")
        // super.onDestroy();
    }

    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        console.log('前后台事件', APPState)
        if (state == APPState.SHOW) {
            if(this._currowTab == '1'){
                this.scheduleOnce(()=>{
                    this.friendList.active = true;
                }, 0.1)
            }
        } else if (state == APPState.HIDE) {
            if(this._currowTab == '1'){
                this.friendList.active = false;
            }
        }
    }

    /**网络变化*/
    networkChange(event: string){
        console.log('前后台网络', Network.getInstance().state)
        if(Platform.isIOS()){
            if (Network.getInstance().state == NetworkState.OFFLINE) {
                if(this._currowTab == '1'){
                    this.friendList.active = false;
                }
            }
    
            if (Network.getInstance().state == NetworkState.ONLINE) {
                if(this._currowTab == '1'){
                    this.scheduleOnce(()=>{
                        this.friendList.active = true;
                    }, 0.1)
                }
            }
        }
    }

    /** 打开段位挑战弹窗 */
    onClickRankChallengeIcon(event){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_5 });
        PopupController.getInstance().onOpenView("", UIID.RankChallengePrefab, {'tab': 'reward'});
        this.node.destroy();
    }

    updateRankRedDot(event, bool: boolean = false){
        this.redDot.active = bool;
        this.redDot2.active = bool;
    }
    
}