

import { _decorator, AssetManager, EventTouch, instantiate, Label, Node, Prefab, Widget } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { APPState, GameSwitchConf } from '../../../config/GameConfig';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants, StoreKey } from '../../base/config/GameConstant';
import { GamePackage, GameRes } from '../../base/config/GameRes';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import ListView from '../../base/framework/gui/tableView/ListView';
import { inf_GameSceneType } from '../../base/framework/InterfaceDefines';
import { CompleteCallback, resLoader } from '../../base/framework/loader/ResLoader';
import { LocalStorage } from '../../base/framework/LocalStorage';
import { EventManager } from '../../base/framework/manager/EventManager';
import { Network, NetworkState } from '../../base/framework/network/NetState';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { SubGameConfig } from '../../subGames/SubGameConfig';
import { activityItemCtr } from './activityItemCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = hallSceneCtr
 * URL = db://assets/model/hall/hallSceneCtr.ts
 * Time = Sat Apr 02 2022 17:35:04 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *	
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('hallSceneCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/hallSceneCtr')

export class hallSceneCtr extends BaseComponent {
    //菜单根节点
    @property({ tooltip: "菜单根节点", type: Node })
    private toolbar: Node | null = null;

    //背景根节点
    @property({ tooltip: "背景根节点", type: Node })
    private nodeBg: Node | null = null;

    //背景动画根节点
    @property({ tooltip: "背景动画根节点", type: Node })
    private spineBgNode: Node | null = null;

    //游戏入口节点
    @property({ tooltip: "游戏入口节点", type: Node })
    private nodeGame: Node | null = null;

    //用户昵称
    @property({ tooltip: "用户昵称", type: Label })
    userName: Label = null!;

    //用户头像
    @property({ tooltip: "用户头像", type: Node })
    headNode: Node = null!;

    //用户段位
    @property({ tooltip: "用户段位", type: Node })
    userRank: Node = null!;

    //用户银币
    @property({ tooltip: "用户银币", type: Label })
    coinLabel: Label = null!;

    //用户兑换券
    @property({ tooltip: "用户兑换券", type: Label })
    dhqLabel: Label = null!;

    //充值银币
    @property({ tooltip: "充值银币", type: Node })
    addCoin: Node = null!;

    //用户头像框
    @property({ tooltip: "用户头像框", type: Node })
    private headBoxNode: Node | null = null;

    //商城按钮节点
    @property({ tooltip: "商城按钮节点", type: Node })
    private nodeShop: Node = null!;

    //快速开始按钮节点
    @property({ tooltip: "快速开始按钮节点", type: Node })
    private nodeQuickStart: Node | null = null;

    //快速开始按钮节点
    @property({ tooltip: "快速开始按钮文字", type: Label })
    private labelQuickStart: Label | null = null;

    //热销商品按钮节点
    @property({ tooltip: "热销商品按钮节点", type: Node })
    private nodeHotActivity: Node = null!;

    //推荐商品按钮节点
    @property({ tooltip: "推荐商品按钮节点", type: Node })
    private nodeTjActivity: Node = null!;

    //待授权列表节点
    @property({ tooltip: "待授权列表节点", type: Node })
    private empowerNode: Node = null!;

    //好友列表节点
    @property({ tooltip: "好友列表节点", type: Node })
    private friendListNode: Node = null!;

    //好友列表子域组件节点
    @property({ tooltip: "好友列表子域组件节点", type: Node })
    private subContextNode: Node = null!;

    //左边列表节点
    @property({ tooltip: "左边列表节点", type: Node })
    private leftNode: Node = null!;

    //推荐活动克隆节点
    @property({ tooltip: "推荐活动克隆节点", type: Node })
    private cloneNode: Node = null!;

    //红点
    @property({ tooltip: "红点", type: Node })
    private redDotNode: Node = null!;

    @property(Node)
    vipNode: Node = null;
    @property(Label)
    vipLevel: Label = null;

    //当前游戏ID
	private _currowLeaveTabID = null;

    /**微信好友授权状态 */
    _wxAuthSettingFriends = Platform.WxAuthSettingFriends;

    // 监听事件定义
    event_defents = {
        //用户信息更新
        [AppEvent.USER_UPDATE_INFO]: "updateUserInfo",
        //用户资产更新
        [AppEvent.USER_UPDATE_PROPERTY]: "onUpdatePropty",
        //用户背包中兑换券更新
        [AppEvent.UPDATE_USER_EXCHANGE_TICKET_CHANGE]: "onUpdatePropty",
        // 更新房间配置
        // [AppEvent.HALL_UPDATE_GAME_LEVEL_TAB]: "updateGameLevelView",
        // 广场数据返回，渲染活动列表
        [AppEvent.NOTIFY_HALL_SQUARE]: "updateActivityView",
        //监听开放数据域信息
        [AppEvent.UPDATE_SUBCONTEXT]: "onUpdateSubContext", 
        [AppEvent.NOTIFY_SUBCONTEXT_AUTHRIZE]: "onAuthrizeSubContext", 
        //前后台事件
        [AppEvent.SYS_SHOW_OR_HIDE]: 'processApplicationActions',
        //网络变化事件
        [AppEvent.SYS_NET_CHANGE_STATE] : 'networkChange',
        [AppEvent.NOTIFY_EMAIL_CHANGE]: "onUpdateMailRedDot",
        // 监听红点刷新
        [AppEvent.NOTIFY_UPDATE_RED_DOT]: "onUpdateRedDot",
		//自动领取救济金
        [AppEvent.HALL_RECEIVE_BANKRUP_MONEY]: "autoReceiveBankrupMoney",
        [AppEvent.JUMP_HALL_MAIN_VIEW]: "jumpHallMainView",
        //打开新赛季段位继承界面
        [AppEvent.EVENT_OPEN_SEASON_INHERIT]: "onOpenSeasonInherit",
        //打开段位挑战弹窗
        [AppEvent.EVENT_OPEN_RANK_CHALLENGE_DIALOG]: "onOpenRankChallengeDialog",

        [AppEvent.EVENT_UPDATE_RANK_RED_DOT]: "updateRankRedDot",

        //更新vip等级
        [AppEvent.EVENT_UPDATE_VIP_CONFIG]: "updateVipView",
        //商城开关更新
        [AppEvent.EVENT_SHOP_SWITCH]: "initShopView",
        [AppEvent.NOTIFY_UPDATE_HALL_FRIENDLIST]: "onCheckUpdateFriendList",
    }


    constructor() {
        super();
    }

    onLoad() {

        super.onLoad();
        EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC, AppSound.BgHall);
        this.initData();
        this.initView();

        // 请求破产线
        EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_CONFIG);
        // 请求返回破产次数
        EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT_COUNT);
        // 获取互动数据发奖
        EventManager.dispatch(AppEvent.NET_CMD_REQ_INTERACTIVE_DATA);
        if (Platform.isWXPlatform()) {
            // 监听定向分享回调
            // WXSdk.instance.onShareMessageToFriend(Utils.handler(this, this.onShareMessageToFriend));
            console.log('好友 Platform.WxAuthSettingFriends == 1', Platform.WxAuthSettingFriends)
            if(Platform.WxAuthSettingFriends == 1){
                this.scheduleOnce(()=>{
                    this.showAndHideRankSubContext(true);
                }, 0.1)
            }else{
                this.empowerNode.active = true;
            }
        }else{
            this.empowerNode.active = true;
        }

        this.onUpdateMailRedDot();
        this.onUpdateRedDot(null, GConstants.RedDotConf.Shop);

        this.updateVipView();
        this._preloadGameRes();
    }

    /**预加载子游戏资源 */
	private _preloadGameRes(){
        this.scheduleOnce(()=>{
            // 预加载其它子游戏的资源
            let packages = [
                SubGameConfig.SubGamePackage.SUBGAME_DDZ,
            ];
            let prefabs = [
                {name: SubGameConfig.SubGamePackage.SUBGAME_DDZ, prefab: SubGameConfig.ResConfig.Prefab_GameScene_SubGame_DDZ},
            ]
            let onComplete: CompleteCallback = (err: Error | null, data: AssetManager.Bundle) => {
                console.log("分包--资源预加载: ---login---buldle下载结果：", err, data?.name, data);
                if (!err) {
                    let temp = prefabs.filter((value)=> value.name == data?.name);
                    if(temp?.length > 0){
                        // 加载预制体
                        console.log("分包--资源预加载: ---login---开始下载预制体=", temp[0].prefab.bundle);
                        resLoader.preload(temp[0].prefab.bundle, temp[0].prefab.path, null,(err, res)=>{
                            console.log("分包--资源预加载: ---login---预制体加载结果=", res);
                        }); 
                    }
                }
            }
            // 下载代码包
            packages.forEach((bundleName)=>{
                console.log("分包--资源预加载: ---login---开始下载=", bundleName);
                resLoader.loadBundle(bundleName, onComplete, null, true);
            })
        })
	}
    
    initData() {
        this.updateUserInfo();
        this.updateQuickStartBtn();
        this.onUpdatePropty();

        let bool = GCache.LadderData.hasRedDot(ClientInfo.CurrentGameID);
        this.redDotNode.active = bool;
    }

    initView() {
        // this.updateUserInfo();
        this.setSafePos();
        this.initShopView();
        this.updateActivityView();
    }

    //根据开关初始化商城的显示状态
    initShopView() {
        let status = GameSwitchConf.ShopFlag;
        this.nodeShop.active = status;
        this.addCoin.active = status;
    }

    onClickGame(e: any, custom: string) {
		this.clickEffect();
		if (custom == "quickStart") {   //快速开始
			let info = GCache.SelectGame.getLastIntoRoomData()
            if(info?.gameId && info?.tab_id != null){
                GCache.SelectGame.checkQuickGame(info?.gameId, info?.tab_id, inf_GameSceneType.Hall);
            }else{
                let tab_id = GCache.SelectGame.getLastGameTabId(ClientInfo.CurrentGameID);
                GCache.SelectGame.checkQuickGame(ClientInfo.CurrentGameID, tab_id, inf_GameSceneType.Hall);
            }
		}
	}

    onRoomClick(e: any, custom: string) {
		this.clickEffect();
        GCache.SelectGame.updateCurGameId(ClientInfo.CurrentGameID)
		if (custom == "mainGame") {  //快速场
			this._currowLeaveTabID = 0
			this.gotoGameLeave(GCache.SelectGame.getLastGameTabId(GCache.SelectGame?.getCurGameId()))
		} else if (custom == "more") {//更多游戏
			EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_35 });
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.MoreGamePrefab);
		} else if (custom == "match") {//比赛
			PopupController.getInstance().onOpenView("", UIID.MatchHallPrefab, null, {});
		} else if (custom == "private") {//私人房
            GCache.PrivateData.initPrivateRoomInviteInfo();
            EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivatePrefab);
			PopupController.getInstance().onOpenView("", UIID.PrivatePrefab, null, {});
		}else if (custom == "203") {//斗地主
            GCache.SelectGame.updateCurGameId(GConstants.GameID.DouDiZhu)
			this.gotoGameLeave(GCache.SelectGame.getLastGameTabId(GCache.SelectGame?.getCurGameId()))
		}
	}

    //前往单个场次
	gotoGameLeave(tab_id) {
       
		let currentGameId = GCache.SelectGame?.getCurGameId() || ClientInfo.CurrentGameID;
		tab_id = GCache.SelectGame.checkGameTabId(currentGameId, tab_id);
		if (currentGameId == ClientInfo.CurrentGameID && GCache.SelectGame.getGameConfigByGameID(currentGameId) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_game_not_have })
			return
		}
		let param = {
			game_id: currentGameId,
			tab_id: tab_id
		}
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.DgzPrefab, param);
	}

    // 设置安全距离
    setSafePos(){
        let safeArea = Platform.getScreenSafeAreaRect()
        if(safeArea && Utils.isNotNull(safeArea["x"])){
            let x = safeArea["x"];
            this.leftNode.getComponent(Widget).left = x > 46 ? x : 46;
        }
    }

    //更新用户头像
    updateUserHead() {
        let userSex = GCache.User.getUserSex();
        let spriteLoad = this.headNode.getComponent(SpriteLoad);
        let headArray = GCache.User.getUserHeadArray();

        if (headArray && headArray.s != "") {
            let self = this;
            spriteLoad.setRemoteUrl(headArray.s)
        } else {
            if (userSex == 2) {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
            }
        }
    }

    //更新用户信息
    updateUserInfo() {
        let maxLen = 6;
        let name = GCache.User.getUserName();
        if (Utils.string_isAllOneBytes(name)) {
            maxLen = 10;
        }
        this.userName.string = Utils.string_subString(name, maxLen);
        let score = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LadderScore) || 0
        let config = GCache.LadderData.getLadderConfig(score);
        let rank = 0;
        if(config?.level == GConstants.RankConstant.RANK_TOP_LEVEL){
            rank = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.CurrentRank) || 0;
        }
        Platform.setPlatformCloudStorage([{
            key: 'ttScoreRank',
            value: score || 0
        }], (res)=>{
            console.log('大厅设置玩家天梯分数=>', score || 0);
        })
        Platform.setPlatformCloudStorage([{
            key: 'ttRank',
            value: rank || 0
        }], (res)=>{
            console.log('大厅设置玩家天梯排名=>', rank || 0);
        })
		if (!Utils.table_isEmpty(config)){
			let iconData = GCache.LadderData.getLadderRankIconByLevel(config.level)
			this.userRank.getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path)
		}
        this.updateUserHead();
        this.coinLabel.string = Utils.formatMoney(GCache.User.getUserMoneyByID(0),{maxLen:4, isSimplify: true})
        this.dhqLabel.string = Utils.formatMoney(GCache.User.getUserMoneyByID(3),{maxLen:4, isSimplify: true})
    }

    onClickMenu(event: EventTouch, custom: string) {
        this.clickEffect();
        this.print("hallSceneCtr", "onClickMenu", custom);
        switch (custom) {
            case "quickStart": //快速开始
                let lastRoom = GCache.SelectGame.getLastIntoRoomData();
                let gameId = ClientInfo.CurrentGameID;
                if (lastRoom && lastRoom.gameId) {
                    gameId = lastRoom.gameId;
                }
                EventManager.dispatch(AppEvent.HALL_QUICK_START, gameId);
                break;
            case "personalCenter": //打开个人中心
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_1 });
                PopupController.getInstance().onOpenView("", UIID.PlayerInfoCenter, null, null, null, true);
                break;
            case "kefu": //客服
                EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_20 });
                PopupController.getInstance().onOpenView("", UIID.CustomerCarePrefab, {'from': 'hall'})
                break;
            case "rank": //排行榜
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_21 });
                PopupController.getInstance().onOpenView("", UIID.RankPrefab, {'from': 'hall'})
                // EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
                // PopupController.getInstance().onOpenView("", UIID.MailPrefab, null, null, null, true);
                break;
            case "mail": //邮件
                EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
                PopupController.getInstance().onOpenView("", UIID.MailPrefab, null, null, null, true);
                break;
            case "shop": //打开商城界面
                if (GameSwitchConf.ShopFlag) {
                    EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_8 });
                    EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.SpecialClick);
                    PopupController.getInstance().onOpenView("", UIID.MallPrefab, { id: GConstants.ShopBigTabType.SILVER_COIN }, {});
                }
                break;
            case "setting": // 设置
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_30 });
                PopupController.getInstance().onOpenView("", UIID.SettingPrefab, {'from': 'hall'})
                break;
            case "signin": // 签到
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_33 });
                PopupController.getInstance().onOpenView("", UIID.SigninPrefab, null, null, null, true);
                break;
            case "bag": // 背包
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_36 });
                PopupController.getInstance().onOpenView("", UIID.PlayerInfoCenter, {'tab': 'bag'}, null, null, true);
                break;
            case "welfareCenter": // 福利中心
                EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_29 });
                PopupController.getInstance().onOpenView("", UIID.WelfareCenterPrefab, null, null, null, true);
                break;
            case "moreMenu": //更多菜单
                // this._updateFriendListen(1)
                // this.moreMenuView.active = !this.moreMenuView.active;
                break;
            case "exchange": // 兑换中心
                PopupController.getInstance().onOpenView("", UIID.ExchangeSopPrefab, null, {});
                break;
            default:
                break;
        }
    }

    updateActivityView(){
        let listData = GCache.SquareData.getData() || [];
        listData.forEach(item => {
            if(item['module_id'] == 5){
                let hotActivities = item['list'];
                if(hotActivities.length > 0){
                    this.nodeHotActivity.getComponent(ListView).setData(hotActivities);
                }
            }
            
            if(item['module_id'] == 3){
                this.nodeTjActivity.destroyAllChildren();
                let tjActivities = item['list'];
                if(tjActivities.length > 0){
                    if(tjActivities.length > 10){
                        tjActivities.length = 10;
                    }
                    tjActivities.forEach(item => {
                        let cloneItem = instantiate(this.cloneNode);
                        cloneItem.active = true;
                        cloneItem.getComponent(activityItemCtr).updateData(item);
                        this.nodeTjActivity.addChild(cloneItem);
                    });
                }
            }

            // 福利中心逻辑处理
            if(item['module_id'] == 2){
                let welfareActivities = item['list'];
                let showRedDot = false;
                welfareActivities.forEach(item => {
                    if(item?.status == 1){
                        showRedDot = true;
                    }
                });
                this.onUpdateRedDot(null, GConstants.RedDotConf.WelfareCenter, showRedDot);
            }
        });
    }

    // 点击授权
    onClickAuthorize(){
        let self = this;
        console.log('好友 点击授权 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
        if(Platform.WxAuthSettingFriends == -1){
            Platform.openSetting(false, ()=>{
                Platform.reqPlatformFriendInteraction(() => {
                    console.log('好友 授权回调1 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
                    if (Platform.WxAuthSettingFriends == 1) {
                        self.showAndHideRankSubContext(true);
                    } else if (Platform.WxAuthSettingFriends == -1) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                    }
                });
            })
        }else{
            Platform.reqPlatformFriendInteraction(() => {
                console.log('好友 授权回调2 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
                if (Platform.WxAuthSettingFriends == 1) {
                    self.showAndHideRankSubContext(true);
                } else if (Platform.WxAuthSettingFriends == -1) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                }
            });
        }
    }

    showAndHideRankSubContext(bool: Boolean){
        console.log('好友 showAndHideRankSubContext bool', bool, Platform.WxAuthSettingFriends);
        if(Platform.WxAuthSettingFriends == 1){
            if(bool){
                this.empowerNode.active = false;
                this.friendListNode.active = true;
                this.friendListNode.getChildByName('list').destroyAllChildren();
                let itemNode = instantiate(this.subContextNode);
                itemNode.active = true;
                this.friendListNode.getChildByName('list').addChild(itemNode);
                let data = {};
                // 开放数据域实际尺寸和位置
                let nodeSize = Utils.node_PositionSizeToScreen(this.subContextNode);
                data["size"] = {
                    x: nodeSize.pos.x,
                    y: nodeSize.pos.y,
                    width: nodeSize.size.width,
                    height: nodeSize.size.height,
                }
                data["UIKey"] = "friendListInHall";
                data["RankKey"] = "ttScoreRank";
                data["reloadUI"] = true;
                GCache.SubContext.postMessage(data);
            }else{
                let data = {};
                data["UIKey"] = "friendListInHall";
                data["close"] = true;
                GCache.SubContext.postMessage(data);
                this.friendListNode.active = false;
                this.friendListNode.getChildByName('list').destroyAllChildren();
            }
        }else{
            this.empowerNode.active = true;
        } 
    }

    /**
     * 更新开放数据域
     * @param event 
     * @param scene 
     * @param param 
     */
    onUpdateSubContext(event, scene, param){
        console.log("好友hall 开放数据域监听-----",scene, param)
        if(scene == GConstants.SubContextScenes.RANK_HALL){
            console.log("好友hall 开放数据域监听-----",scene, param)
            if(param.tag == "close"){ 
                // 关闭好友列表
                this._onRemoveSubContext();
            }else if(param.tag == "reloadUI"){
                // 重新加载好友列表
                // this._onRemoveSubContext();
                this.showAndHideRankSubContext(true);
            }else if(param.tag == "show"){
                // 显示开放数据域节点
                this.scheduleOnce(()=>{
                    this.friendListNode.active = true;
                },0.1)
            }else if(param.tag == "hide"){
                // 隐藏开放数据域节点
                this.friendListNode.active = false;
            }
        }
    }

    /** 删除好友列表信息 */
    _onRemoveSubContext(){
        if(this.friendListNode){
            this.friendListNode.active = false;
            this.friendListNode.getChildByName('list').destroyAllChildren();
        }
    }

    /** 删除好友列表 */
    _removeFriendList(recoverLast:boolean = false){
        GCache.SubContext.postMessage({
            UIKey: GConstants.SubContextScenes.RANK_HALL,
            close: true,
            recoverLast: recoverLast
        });
    }

    // 点击查看更多按钮
    onClickOpenRank(){

    }
    

    //检查添加桌面的任务
    checkAddDesk() {
        
    }

    /**
     * 资产变化
     */
    onUpdatePropty() {
        this.coinLabel.string = Utils.formatMoney(GCache.User.getUserMoneyByID(0),{maxLen:4, isSimplify: true});
        // 兑换券数量
        let _dhqNum = GCache.User.getUserMoneyByID(GConstants.PropertyType.DIAMOND) || 0;
        this.dhqLabel.string = Utils.formatMoney(_dhqNum,{maxLen:4, isSimplify: true});
        this.updateGameLevelView();
    }

    //更新房间信息
    updateGameLevelView() {
        this.updateQuickStartBtn();
    }

    start() {
        // 提前加载游戏内容
        resLoader.loadBundle(GamePackage.GAME, (err, bundle: AssetManager.Bundle) => {
            if (err) {
                console.log(err);
                console.error(`${self._className} 加载本地包出错，bundle:${bundle}`);
                return;
            }
            resLoader.load(GameRes.Prefab_GameScene.bundle, GameRes.Prefab_GameScene.path, (err: Error | null, res: Prefab) => {
                if (err) {
                    console.log("load game", err);
                }
            })
        })

        this.scheduleOnce(() => {
            this.showInheritLadderView();
        }, 0.5)
    };

    showInheritLadderView(){
        let sTime = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.STime) || 0;
        if(!sTime){
            return;
        }
        let key = Utils.string_format(StoreKey.USER_INHERIT_LADDER_CACHE, GCache.User.getUserMid());
        let startTime = LocalStorage.get(key);
        if(Number(startTime) < sTime){
            PopupController.getInstance().onOpenView("", UIID.SeasonInheritPrefab);
        }
    }

	//自动领取救济金
	autoReceiveBankrupMoney(event = null) {
		console.log("大厅 领取救济金 是否满足:", GCache.BankrupData.isMineBankrupt(), GCache.BankrupData.isBankruptRewardRemain());
		if (GCache.BankrupData.isMineBankrupt() && GCache.BankrupData.isBankruptRewardRemain()) {
			//领取救济金
			EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT, { to: "HALL" });
		}
	}

    clickEffect() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
    }

    // 更新快速开始
    updateQuickStartBtn() {
        let info = GCache.SelectGame.getLastIntoRoomData()
        let str = ""
        if(info?.gameId && info?.tab_id != null){
            str = GCache.SelectGame.getBestLevelPlayModeName(info?.gameId,info?.tab_id)
        }else{
            let tab_id = GCache.SelectGame.getDefaultTabId(ClientInfo.CurrentGameID);
            str = GCache.SelectGame.getBestLevelPlayModeName(ClientInfo.CurrentGameID,tab_id)
        }        
        if (!Utils.string_isEmpty(str)) {
            this.labelQuickStart.string = str;
        }
    }

    // 更多游戏
    onClickMoreGame(event: EventTouch, gameId: string) {
        // if(gameId == "0"){
        //     PopupController.getInstance().onOpenView("", UIID.MoreGamesPrefabCtr, null, {});
        //     return;
        // }
        // let data =GCache.SelectGame.getGameConfigByGameID(Utils.number_valueOf(gameId));
        // if(Utils.table_isEmpty(data)){
        //     return;
        // }
        // this.onJumpToGame(data)
    }

    /**
     * 跳转到其它的小程序
     * @param param
     */
    onJumpToGame(param: any){
        if(!param['applets_jump']){
            AppControler.getInstance().showToast(GameTxt.navigate_to_mini_program_error);
            return;
        }
        if(Platform.isWindows()){
            AppControler.getInstance().showToast("跳转：" + param.name);
            return;
        }
        Platform.navigateToMiniProgram({
            shortLink: param['applets_jump'],
            envVersion: 'release',
            success(res) {
                console.log("跳转小程序成功！",res);
            },
            fail(res) {
                console.log("跳转小程序失败！",res);
            },
            complete(res) {
                console.log("跳转小程序结束回调！",res);
            } 
        })
    }

    // 打开商城
    onClickAddCoinBtn(){
        if(GameSwitchConf.ShopFlag){
            AppControler.getInstance().reportClickEvent("hall_6")
            PopupController.getInstance().onOpenView("", UIID.MallPrefab, {id: GConstants.ShopBigTabType.SILVER_COIN}, {});
        }
    }

    // 打开兑换商城
    onClickAddExchangeBtn(){
        PopupController.getInstance().onOpenView("", UIID.ExchangeSopPrefab);
    }

    /** 隐藏更多菜单 */
    onHideMoreMenus(){
        
    }

    ////////////////////个人信息 跳转商城相关逻辑 ///////////////////////////////////////////////////////

    updateMoreMenuRed(){
        // let dot = this.btn_more_menu.getChildByName("img_dot")
        // if(dot){
        //     dot.active = false;
        //     let layer = this.moreMenuView.getChildByName("bg").getChildByName("layer")
        //     layer.children.forEach(child =>{
        //         if(child.active){
        //             if(child.getChildByName("img_dot") && child.getChildByName("img_dot").active){
        //                 dot.active = true;
        //             }
        //         }
        //     })
        // }
    }


    notifyClosedUI(event, viewParam) {
        this.welfareCenterRedDot()
    }


    //福利中心红点是否显示
    welfareCenterRedDot() {
        // let funcArr = [
        //     "welfare_reservePoker_can_receive_award",
        //     "welfare_turntable_can_receive_award",
        //     "welfare_signin_can_receive_award",
        //     "welfare_visitor_can_receive_award"
        // ]
        // let flag = false
        // for (let i = 0; i < funcArr.length; i++) {
        //     let funcName = funcArr[i];
        //     flag = GCache.RedDot[funcName]()
        //     if (flag) {
        //         break
        //     }
        // }
        // this.nodeWelfareCenter.getChildByName("img_dot").active = flag;
    }


    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        console.log('前后台事件', APPState)
        if (state == APPState.SHOW) {
            this.scheduleOnce(()=>{
                this.friendListNode.active = true;
            }, 0.1)
        } else if (state == APPState.HIDE) {
            this.friendListNode.active = false;
        }
    }

    /**网络变化*/
    networkChange(event: string){
        console.log('前后台网络', Network.getInstance().state)
        if(Platform.isIOS()){
            if (Network.getInstance().state == NetworkState.OFFLINE) {
                this.friendListNode.active = false;
            }
    
            if (Network.getInstance().state == NetworkState.ONLINE) {
                this.scheduleOnce(()=>{
                    this.friendListNode.active = true;
                }, 0.1)
            }
        }
    }

    /** 在其他地方授权的好友权限 */
    onAuthrizeSubContext(){
        // this.showAndHideRankSubContext(true);
    }
    
    onCheckUpdateFriendList(){
        if(this._wxAuthSettingFriends != Platform.WxAuthSettingFriends){
            this._wxAuthSettingFriends == Platform.WxAuthSettingFriends
            this.showAndHideRankSubContext(true);
        }
    }

    onUpdateRedDot(event = null, keyType = null, redDot = false){
        console.log('onUpdateRedDot', event, keyType, redDot);
        if(keyType && keyType == GConstants.RedDotConf.Email){
            this.onUpdateMailRedDot();
        }else if(keyType && keyType == GConstants.RedDotConf.Shop){
            this.onUpdateMenuRedDot("btn_shop",GCache.RedDot.has_reddot_shop())
        }else if(keyType && keyType == GConstants.RedDotConf.Sign){
            this.onUpdateMenuRedDot("btn_signin", GCache.Activity.hasRedDot("Sign"))
        }else if(keyType && keyType == GConstants.RedDotConf.WelfareCenter){
            this.onUpdateMenuRedDot("btn_welfare", redDot)
        }
    }

    // 刷新红点
    onUpdateMailRedDot(){
        this.onUpdateMenuRedDot("btn_mail",GCache.RedDot.has_reddot_mail())
    }

    // 刷新红点
    onUpdateMenuRedDot(menuName = null, hasRedDot = false){
        for(let i = this.toolbar.children.length-1; i >= 0; i--){
            if (this.toolbar.children[i].name == menuName){
                let reddot = this.toolbar.children[i].getChildByName("img_dot")
                if(reddot){
                    reddot.active = hasRedDot;
                }
            }
        }
    }

    jumpHallMainView(event, viewName, data:any = null){
        console.log("hall----jumpHallMainView", viewName, data)
        if (viewName == "private") {
            EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivatePrefab);
            PopupController.getInstance().onOpenView("", UIID.PrivatePrefab, null, {});
        } else if (viewName == "match") {
            PopupController.getInstance().onOpenView("", UIID.MatchHallPrefab, null, {});
        }
    }
    
    ////////////////////////////////////////////////////////////////////////////////////////

    //销毁
    onDestroy() {
        let data = {}
        data["UIKey"] = "friendList";
        data["close"] = true;
        Platform.postMessage(data);
        // super.onDestroy();
    };

    onOpenSeasonInherit(){
        PopupController.getInstance().onOpenView("", UIID.SeasonInheritPrefab);
    }

    /** 打开段位挑战弹窗 */
    onOpenRankChallengeDialog(event, tab: object){
        PopupController.getInstance().onOpenView("", UIID.RankChallengePrefab, tab);
    }

    updateRankRedDot(event, bool: boolean = false){
        this.redDotNode.active = bool;
    }

    updateVipView(){
        let vipConfigData = GCache.User.getVipConfigData();
        if(Utils.table_isEmpty(vipConfigData)){
            this.vipNode.active = false;
        }else{
            this.vipNode.active = true;
            this.vipLevel.string = GCache.User.getUserCurrentVipLevel();
            this.vipNode.getChildByName("redDot").active = vipConfigData?.hasRedDot;
        }
	}

    onClickVipBtn(){
        EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.VipPrefab);
    }
}