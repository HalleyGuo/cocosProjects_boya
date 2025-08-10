
import { EventTouch, Label, Node, Sprite, Widget, _decorator } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GConstants } from '../../../base/config/GameConstant';
import { GameRes } from '../../../base/config/GameRes';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { Platform } from '../../../base/platform/Platform';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

/**
 * Name = userInfoPrefabCtr
 * URL = db://assets/resources/prefab/userInfoPrefabCtr.ts
 * Time = Thu Apr 07 2022 11:37:28 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('userInfoPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/hall/playerCenter')

export class userInfoPrefabCtr extends BaseComponent {

    /** 银币icon*/
	@property(Node)
	coinIcon: Node | null = null;

	/** 银币数量*/
	@property(Label)
	coinLabel: Label = null!;

	/** 积分icon*/
	@property(Node)
	scoreIcon: Node | null = null;
	
	/**用户昵称 */
	@property(Label)
	userName: Label = null!;
	
	/** 用户ID*/
	@property(Label)
	userID: Label = null!;

	/** 用户头像*/
	@property(Node)
	headNode: Node | null = null;

	@property(Sprite)
	ladderIcon: Sprite = null!;

	@property(Sprite)
	ladderTxt: Sprite = null!;

	@property(Label)
	gameTotalNumLbl: Label = null!;
	@property(Label)
	gameWinRate: Label = null!;
	@property({ tooltip: "私人房约局数", type: Label })
	friendTotalNum: Label = null!;
	@property({ tooltip: "私人房胜率", type: Label })
	friendWinRate: Label = null!;

	@property(Node)
	bottomTips: Node = null!;
	@property(Node)
	bottomPrivateTips: Node = null!;

	@property({ tooltip: "男性图标", type: Node })
	private maleNode: Node | null = null;

	@property({ tooltip: "女性图标", type: Node })
	private femaleNode: Node | null = null;

	@property({ tooltip: "用户信息tab", type: Node })
	private useTab: Node | null = null;

	@property({ tooltip: "用户信息节点", type: Node })
	private useContent: Node | null = null;

	@property({ tooltip: "tabs", type: Node })
	private tabs: Node | null = null;

	@property({ tooltip: "contents", type: Node })
	private contents: Node | null = null;

	@property({ tooltip: "战绩tab", type: Node })
	private recordTab: Node | null = null;

	@property({ tooltip: "战绩节点", type: Node })
	private recordContent: Node | null = null;

	@property({ tooltip: "背包tab", type: Node })
	private bagTab: Node | null = null;

	@property({ tooltip: "背包节点", type: Node })
	private bagContent: Node | null = null;

	@property(ListView)
	private gameList: ListView;

	@property(ListView)
	private privateGameList: ListView;

	@property({ tooltip: "无战绩数据提示", type: Node })
	private textNoDataGame: Node;

	@property({ tooltip: "无战绩数据提示", type: Label })
	private textTodayNum: Label;

    @property({ tooltip: "无战绩数据提示", type: Label })
	private textTodayRate: Label;
	
	//同步微信用户信息
	@property({ tooltip: "同步微信用户信息", type: Node })
	private btnGetWXInfo: Node | null = null;

	@property({ tooltip: "天梯分", type: Label })
	ladderScore: Label = null!;

	@property({ tooltip: "战绩类型tab", type: Node })
	recordTypeTab: Node = null!;

	@property({ tooltip: "当前段位icon", type: Sprite })
    private currentLadderIcon: Sprite | null = null;

	@property({ tooltip: "当前段位text", type: Sprite })
    private currentLadderText: Sprite | null = null;

	@property({ tooltip: "历史段位icon", type: Sprite })
    private historyLadderIcon: Sprite | null = null;

	@property({ tooltip: "历史段位text", type: Sprite })
    private historyLadderText: Sprite | null = null;
	
	@property(Node)
    vipNode: Node = null;
    @property(Label)
    vipLevel: Label = null;
	
	/** 用户性别 */
	userSexNum: number;
	/** 修改性别缓存 */
	cacheSex = null;
	/** 微信昵称 */
	wechatNick = null;
	/** 头像 */
	avatar = null;

	/** 是否是微信登录 */
	private _isWxLogin = false;

    private _money: number = 0;
	private _isInPrivateRoom: boolean = false;
	private _isGameIn: boolean = false;
	private _currentTab = '';
	private _initTab = 'userInfo';
	private _currentRecordTypeTab = '';
	private _initRecordTypeTab = '1';


	onLoad() {
		this.initView();
        this.getComp()
        this.updateMoneyIcon();
		this.updateUserInfo(null);
		this.updateLadderInfo();
		this.updateWinRateInfo();
		let safeTop = Platform.getSafeTopDisc(5);
		if(safeTop){
			let bgWidget = this.node.getChildByName('bg').getComponent(Widget);
			bgWidget.top = safeTop;
			bgWidget.updateAlignment();
		}
		// 请求玩家约局玩牌数据
		EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_LIST);
		this.updateVipView();
	};
	
	private initView(){
		if(!ClientInfo.deviceInfo.is_support_private){
			// 没有私人房，隐藏私人房战绩信息
			this.recordTypeTab.removeChild(this.recordTypeTab.getChildByName("privateRecord"));
		}
	}

    getComp() {
        let comp = this.node.getComponent(DelegateComponent)
        if (comp) {
            let param = comp.getParams();
            if (Utils.isNotNull(param)) {
                this._isInPrivateRoom = Utils.number_valueOf(param["isInPrivateRoom"]);
                this._money = Utils.number_valueOf(param["money"]);
				if(param['tab']){
					this._initTab = param['tab'];

					if(param['subTab']){
						this._initRecordTypeTab = param['subTab'];
					}
				}
            }
        }
    }

	protected onInitModuleEvent() {
		//用户信息更新
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateUserInfo);
		//用户资产更新
		this.addModelListener(AppEvent.USER_UPDATE_PROPERTY, this.updateUserMoney);
		this.addModelListener(AppEvent.NET_CMD_RESP_LADDER_CONFIG, this.updateLadderInfo);
		this.addModelListener(AppEvent.USER_UPDATE_GAMERECORD, this.updateWinRateInfo);
		// 授权按钮创建成功/授权成功
		this.addModelListener(AppEvent.PLATFORM_AUTHSETTING_UPDATE, this.respAuthButtonCreator);

        this.addModelListener(AppEvent.UPDATE_PRIVATE_ROOM_RECORD_LIST, this.updatePrivateRoomRecordList);
		//更新vip等级
		this.addModelListener(AppEvent.EVENT_UPDATE_VIP_CONFIG, this.updateVipView);
	}


	checkIsInGame() {
		this._isGameIn =  GCache.User.LoginRoomState;
	}

    updateMoneyIcon() {
        if (this._isInPrivateRoom) {
			this.coinIcon.active = false;
			this.scoreIcon.active = true;
        } else {
			this.coinIcon.active = true;
			this.scoreIcon.active = false;
        }
    }

	//更新用户信息
	updateUserInfo(event = null, body = null) {
		console.log('同步信息body', body);
		this.checkIsInGame();
		let gender = GCache.User.getUserSex()
		gender = Utils.number_valueOf(gender);
		gender = gender > 0 ? gender : 1;
		if (this._isGameIn) {
			this.maleNode.active = true;
			this.femaleNode.active = false;
			if (gender==2) {
				let sp = this.femaleNode.getComponent(Sprite).spriteFrame;
				this.maleNode.getComponent(Sprite).spriteFrame = sp;
			} 
		}
		let maxLen = 6;
		let userName = GCache.User.getUserName();
        if (Utils.string_isAllOneBytes(userName)) {
            maxLen = 10;
        }
        userName = Utils.string_subString(userName, maxLen);

		if (body) {
			this.userName.string = userName;
			this.changeSex(gender);
			if (Utils.isNotNull(body['nick'])) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "已同步微信昵称和头像" });
			}	
		} else {
			this.updateUserMoney();
			this.userName.string = userName;
			this.userID.string = "ID:" + GCache.User.getUserMid("");
			this.changeBtnActive();
			this.changeSex(gender);
		}
	}
	/**
	 * 更新用户资产
	 * @param event 
	 * @param body 
	 */
	updateUserMoney(event = null, body = null) {
		if(!this.coinLabel)return;
        if (this._isInPrivateRoom) {
            this.coinLabel.string = Utils.formatMoney(GCache.User.getUserMoneyByID(Utils.number_valueOf(this._money)),{maxLen:4, isSimplify: true});
        } else {
            this.coinLabel.string = Utils.formatMoney(GCache.User.getUserMoneyByID(),{maxLen:4, isSimplify: true});//货币类型 0:银币，1：金条 3：兑换券
        }
	}

	/**更新天梯信息 */
	updateLadderInfo(){
		let score = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LadderScore) || 0
		let config = GCache.LadderData.getLadderConfig(score)
		if (!Utils.table_isEmpty(config)){
			this.ladderScore.string = `${score}/${config.endRange}`; //天梯分
			
			// 渲染历史最高段位
			let historyRankSocre = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.HistoryLadderScore) || 0;
			let historyConfig = GCache.LadderData.getLadderConfig(historyRankSocre);
			let historyLevel = historyConfig?.level || 0;
			let historyRank = 0;
			if(historyLevel == GConstants.RankConstant.RANK_TOP_LEVEL){
				historyRank = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.HistoryRank) || 0;
			}
			let historyIconData = GCache.LadderData.getLadderRankIconByLevel(historyLevel);
			let historyTxtData = GCache.LadderData.getLadderRankTxtByLevel(historyLevel, historyRank);
			this.historyLadderIcon.getComponent(SpriteLoad).setLocalLoad(historyIconData.bundle, historyIconData.path);
			this.historyLadderText.getComponent(SpriteLoad).setLocalLoad(historyTxtData.bundle, historyTxtData.path);
			
			// 渲染当前段位
			let currentLevel = config?.level || 0;
			let currentRank = 0;
			if(currentLevel == GConstants.RankConstant.RANK_TOP_LEVEL){
				currentRank = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.CurrentRank) || 0;
			}
			let currentIconData = GCache.LadderData.getLadderRankIconByLevel(currentLevel);
			let currentTxtData = GCache.LadderData.getLadderRankTxtByLevel(currentLevel, currentRank);
			this.currentLadderIcon.getComponent(SpriteLoad).setLocalLoad(currentIconData.bundle, currentIconData.path);
			this.currentLadderText.getComponent(SpriteLoad).setLocalLoad(currentTxtData.bundle, currentTxtData.path);

			// 渲染顶部段位信息
			this.ladderIcon.getComponent(SpriteLoad).setLocalLoad(currentIconData.bundle, currentIconData.path)
			this.ladderTxt.getComponent(SpriteLoad).setLocalLoad(currentTxtData.bundle, currentTxtData.path)
		}
	}


	updateWinRateInfo(){
        let draw = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.Draw) || 0
		let win = (GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.Win) || 0) + draw
		let total = win + (GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.Lose) || 0)
		this.gameTotalNumLbl.string = total
		this.gameWinRate.string = total === 0 ? "0%" : (win*100 / total).toFixed(0) + "%"

		total = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayTotal) || 0
		win = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayWin) || 0
		this.friendTotalNum.string = total
		this.friendWinRate.string = total === 0 ? "0%" : (win*100 / total).toFixed(0) + "%"
	}

	/**
	 * 修改默认头像,如果有数据则用远程图片,没有则用默认头像
	 * @param value 1:男；2：女
	 */
	changeSex(value: number) {
		let spriteLoad = this.headNode.getComponent(SpriteLoad);
		let headArray = GCache.User.getUserHeadArray();
		console.log('同步信息headArray', headArray);
		if (headArray && headArray.b != "") {
			spriteLoad.setRemoteUrl(headArray.b)
		} else { 
			if (value == 2) {
				spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
			} else {
				spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
			}
		}

		this.maleNode.getChildByName('active').active = value != 2;
		this.femaleNode.getChildByName('active').active = value == 2;
	}

	/**
	 * 请求修改用户信息
	 */
	reqModifyUserInfo(){
		if (this.cacheSex != null) {
			let body = {
				sex: this.cacheSex,
			}
			EventManager.dispatch(AppEvent.NET_REQ_SET_USERINFO, body);
			this.cacheSex = null;
		}
	}

	/**
	 * 修改性别点击监听
	 * @param event 
	 * @param custom 
	 */
	onClickSex(event: EventTouch, custom: string) {
		if (this._isGameIn) { 
			return;
		}
		this.maleNode.getChildByName('active').active = custom != "woman";
		this.femaleNode.getChildByName('active').active = custom == "woman";
		this.userSexNum = custom == "woman" ? 2:1;
		this.cacheSex = custom == "woman" ? 2:1;
		this.changeSex(this.cacheSex);
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.userInfo_2 });
	}


	/**
	 * 修改性别按钮状态:1男2女0保密,如果是0,则为男
	 */
	changeBtnActive() {
		let gender = GCache.User.getUserSex();
		gender = Utils.number_valueOf(gender,0);
		this.userSexNum = gender;
		if (this.userSexNum == 0) {
			this.userSexNum = 1;
			this.cacheSex = 1;
		}
		
		this.maleNode.getChildByName('active').active = this.userSexNum != 2;
		this.femaleNode.getChildByName('active').active = this.userSexNum == 2;
	}

	/**
	 * 复制ID
	 * @param e 
	 */
	onClickCopy(e: any) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		Platform.copyClipboard(GCache.User.getUserMid());	
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.userInfo_3 });
	}


	start() {
		// 请求个人战绩
		EventManager.dispatch(AppEvent.NET_REQ_GAME_RECORD_LIST);
		//请求玩家玩某个游戏的信息
        EventManager.dispatch(AppEvent.NET_REQ_GAME_PLAY_INFO, ClientInfo.CurrentGameID);

		Platform.updateWxAuthSettingButtonVisible(null);
		this._isWxLogin = Platform.isWXPlatform();
		console.log("个人信息---授权按钮的屏幕参数：", Platform.WxAuthSettingButtonParam);
		this.onClickTab(null, this._initTab);

	};

	/**
	 * 更新用户昵称,头像
	 * @param name 
	 * @param avatar 
	 * @returns 
	 */
	private __toChangeInfo(name: string, avatar: string) {
		if (Utils.string_isEmpty(name)) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:昵称不能为空" });
			return;
		}
		let body = {
			nick: String(name),
			avatar: avatar
		}
		EventManager.dispatch(AppEvent.NET_REQ_SET_USERINFO, body)
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.userInfo_4 });
	}


	/**
	 * 销毁
	 */
	onDestroy() {
		
	};

	/**
	 * 点击关闭
	 */
	onClickClose() {
		this.updateWXSettingButtonVisible(false);
		//切换性别
		this.reqModifyUserInfo();
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.node.destroy();
	}

	onClickTab(event: EventTouch, custom: string){
		if(this._currentTab == custom){
			return;
		}
		this._currentTab = custom;
		this.tabs.children.forEach(item => {
			item.getChildByName('active').active = false;
		})
		this.contents.children.forEach(item => {
			item.active = false;
		})
		if(custom == 'userInfo'){
			this.useTab.getChildByName('active').active = true;
			this.useContent.active = true;
			this.updateWXSettingButtonVisible(true);
		}else if(custom == 'record'){
			this.recordTab.getChildByName('active').active = true;
			this.recordContent.active = true;
			this.updateWXSettingButtonVisible(false);
			this.onClickRecordTypeTab(null, this._initRecordTypeTab);
		}else if(custom == 'bag'){
			this.bagTab.getChildByName('active').active = true;
			this.bagContent.active = true;
			this.updateWXSettingButtonVisible(false);
		}
	}

	onClickShare(event: EventTouch, custom: string){
        PopupController.getInstance().onOpenView("", UIID.RecordSharePrefab, {type: custom});
    };

	/**
	 * 授权按钮创建成功/授权成功
	 * @param event 
	 * @param button 
	 */
	respAuthButtonCreator(event, button) {
		if (button) {
			this.updateWXSettingButtonVisible(true);
		} else {
			if (Platform.WxAuthSettingUserInfo == 1) {//授权成功
				console.log("授权成功 平台用户信息", Platform.WxUserInfo)
				this.__toChangeInfo(Platform.WxUserInfo["nickName"], Platform.WxUserInfo["avatarUrl"])
			}
		}
	}

	//更新同步微信用户信息按钮的显示和隐藏状态
	updateWXSettingButtonVisible(visible?: boolean) {
		if (this._isGameIn) { 
			this.btnGetWXInfo.active = false;
			if (this._isWxLogin == true) {
				Platform.updateWxAuthSettingButtonVisible(false);
			}
			return;
		}
		
		if (this._isWxLogin == true) {
			Platform.WxAuthSettingButtonParam = Utils.node_PositionSizeToScreen(this.btnGetWXInfo);
			Platform.WxAuthSettingButtonParam["img"] = GameRes.AppCommon_GetUserInfo_WX.path;
			Platform.updateWxAuthSettingButtonVisible(visible);
			if (this.node && this.node.isValid) {
				this.btnGetWXInfo.active = false;
			}
		} else {
			if (this.btnGetWXInfo && this.btnGetWXInfo.isValid) {
				this.btnGetWXInfo.active = visible;
			}
		}
	}


	initWinRateInfo(){
		let total, win;
		// if(this._currentRecordTypeTab == '1'){
		// 	total = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayTotal) || 0
		// 	win = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayWin) || 0
		// }else{
		// 	total = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.FriendTotal) || 0
		// 	win = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.FriendWin) || 0
		// }

		total = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayTotal) || 0
		win = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayWin) || 0
		
		this.textTodayNum.string = total
		this.textTodayRate.string = total === 0 ? "0%" : (win*100 / total).toFixed(0) + "%";
	}

    updatePrivateRoomRecordList() {
        let recordList = [];
		if(this._currentRecordTypeTab == '1'){
			recordList = GCache.PrivateData.getGameRecordList();
			if(recordList.length){
				this.textNoDataGame.active = false
				this.bottomTips.active = true
			}else{
				this.textNoDataGame.active = true
				this.bottomTips.active = false
			}
			this.gameList.node.active = true;
			this.privateGameList.node.active = false;
			this.gameList.setData(recordList);
		}else{
			recordList = GCache.PrivateData.getPriveteRecordList();
            this.textNoDataGame.active = recordList.length <= 0
			this.bottomPrivateTips.active = recordList.length > 0;
			this.gameList.node.active = false;
			this.privateGameList.node.active = true;
			this.privateGameList.setData(recordList)
		}
		console.log('recordList', recordList)
       	this.initWinRateInfo()
    }

	onClickRecordTypeTab(event: EventTouch, custom: string){
		if(this._currentRecordTypeTab == custom){
			return;
		}
		this._currentRecordTypeTab = custom;
		this.recordTypeTab.children.forEach((node, index) => {
		    node.getChildByName('active').active = this._currentRecordTypeTab == String(index + 1);
		})
		this.updatePrivateRoomRecordList();
	}

	onClickJumpRankReward(event: EventTouch, cursom: string) {
	    // EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "rank");
		this.updateWXSettingButtonVisible(false);
		EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: cursom == 'current' ? ReportConfig.rank_challenge_3 : ReportConfig.rank_challenge_4 });
		EventManager.dispatch(AppEvent.EVENT_OPEN_RANK_CHALLENGE_DIALOG, {'tab': 'reward', 'subTab': 'level'});
		this.node.destroy();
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

