
import { Button, Color, EventTouch, Label, Node, Sprite, SpriteAtlas, _decorator, instantiate } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_GameSceneType } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

/**
 * Name = prefab_gj
 * URL = db://assets/resources/prefab/prefab_gj.ts
 * Time = Thu Apr 07 2022 11:24:34 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('prefab_gj')
//方便编辑器识别的菜单项目
@menu('prefab/hall/game_gj')

export class prefab_gj extends BaseComponent {

	//选场房间节点
	@property({ tooltip: "选场房间节点", type: Node })
	private roomNode: Node | null = null;

	@property({ tooltip: "选场房间信息容器", type: Node })
	private roomListNode: Node | null = null;

	//玩法节点
	@property({ tooltip: "玩法节点", type: Node })
	private game_tab: Node | null = null;

	//玩法列表节点
	@property({ tooltip: "玩法列表节点", type: Node })
	private game_tab_view: Node | null = null;
	
	// 当前选中的玩法标签
	private curTabNode: Node | null = null;

	@property({ tooltip: "拼图图集", type: SpriteAtlas })
	private imgAtlas: SpriteAtlas | null = null;

    //规则按钮
	@property({ tooltip: "规则按钮", type: Node })
	private ruleNode: Node | null = null;

	@property({ tooltip: "拼图图集", type: SpriteAtlas })
	private imgAtlasForSubGame: SpriteAtlas | null = null;

	//当前出战角色ID
	curRoleID: string = null;

	//当前角色性别
	curRoleSex = null;

	//当前场次配置缓存
	curRoomConf = null;

	//当前房间玩法标签
	curRoomTab: number = 0;
	// 加载成功回调
	private _loadedCallBack = {};
	/** 场次等级  */
	roomAnteLevel = {
		"初级场": 1,    //"初级",     
		"中级场": 2,   // "中级",     
		"高级场": 3      // "高级",
	}
	// 场次玩法配置
	roomTabs = [];

	//当前游戏ID
	_currowGameID = null
	// //当前选中玩法(tabid 当前写死)
	// _currowLeaveTabID = null;
	//当前选中房间
	_currowLeaveRoomID = null;
	//当前房间列表信息
	_currowLeaveData = null;

	//玩法选中颜色
	private playModleColor = {
		sel: new Color(133, 70, 29),
		unSel: new Color(255, 204, 95),
	}

	private itemColors = {
		money:{
			["12"]: new Color(45, 199, 152),
			["13"]: new Color(129, 184, 254),
			["1012"]: new Color(45, 199, 152),
			["2012"]: new Color(45, 199, 152),
			["2013"]: new Color(129, 184, 254),
		}
	}

	private itemTips = {
		text:{
			["12"]: '',
			["13"]: '',
			["1012"]: '每局进贡，连打三局',
			["2012"]: '标准规则，没有579',
			["2013"]: '标准规则，没有579',
		}
	}
	

	// 定义监听事件
    event_defents = {
        [AppEvent.HALL_UPDATE_GAME_LEVEL_TAB]: "onRefreshList", // 场次列表数据刷新
        [AppEvent.HALL_UPDATE_GAME_LEVEL_PERSON]: "updateOnlineNum",
        [AppEvent.NET_CMD_RESP_ACT_ENTER]: "initActBtn",
        [AppEvent.NOTIFY_UPDATE_RED_DOT]: "updateActBtnByID",
        [AppEvent.JUMP_QUICK_START_GAME]: "onClickQuickStart",
		//更新排行榜数据
        [AppEvent.NET_CMD_RANK_DATA_UPDATE]: "initAllRankView",
	}

	onLoad() {
		this.getComp();
		this.initData();
		this.initView();
		AppControler.getInstance().reportClickEvent("hall_2")
		GCache.User.resetRobotInfo(); // 退出房间后重置机器人信息
	};

	onEnable(): void {
		//请求游戏场次人数
		EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_PERSON_COUNT, this._currowGameID)
    }

	start() {
		this._checkCallBack();
		// 校验游戏天梯配置
		GCache.LadderData.checkUpdateLadderData(GCache.SelectGame.getCurGameId());
		let gameInfo = GCache.User.getGamePlayRecordByKey(GCache.SelectGame.getCurGameId());
		if(Utils.table_isEmpty(gameInfo)){
			EventManager.dispatch(AppEvent.NET_REQ_GAME_PLAY_INFO, GCache.SelectGame.getCurGameId());
		}
		
		// 获取全服榜数据
        // EventManager.dispatch(AppEvent.NET_CMD_REQ_RANK_DATA, { game_id: this._currowGameID });
	};

	private _checkCallBack(){
		this.scheduleOnce(()=>{
			if(this._loadedCallBack && this._loadedCallBack["eventId"] && this._loadedCallBack["tag"]){
				console.log("HallController---_checkCallBack---------回调通知加载大厅");
				EventManager.dispatch(this._loadedCallBack["eventId"], this._loadedCallBack["tag"]);
				this._loadedCallBack = null;
			}
		},0)
	}

	getComp() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._currowGameID = param["game_id"];
				this.curRoomTab = param["tab_id"];
				this._loadedCallBack = param["callBack"] || {};
			}
		}
	}

	initData() {
		if (this._currowGameID != null) {
			//请求游戏房间信息
			EventManager.dispatch(AppEvent.NET_REQ_GAME_LEVEL_ROOM_TAB, this._currowGameID)
		}
	}

	//初始化界面
	initView() {
		this.selectLanternTab()
	}


	/**选场数据有更新 */
	onRefreshList(event, param) {
		console.log("选场数据有更新")
		this.selectLanternTab()
	}

	/**玩法标签 */
	selectLanternTab() {
		this.game_tab_view.destroyAllChildren();
		let data = GCache.SelectGame.getServerGameLevelTabListByGameID(this._currowGameID)
		if(Utils.table_isEmpty(data)){
			this.game_tab_view.active = false;
			return;
		}
		this.game_tab_view.active = true;
		this.roomTabs = [];
		let defaultItem = null
		let abandonTabList = [3, 5];
		for(let k = 0; k < data.length; k ++){
			data[k].tab_name = data[k].tab_name == null ? "银币场" : data[k].tab_name
			if(this._currowGameID == GConstants.GameID.DDZ) {
				this.imgAtlas = this.imgAtlasForSubGame;
				if(abandonTabList.indexOf(Number(data[k].tab_id)) != -1) {
					continue;
				}
			}
			this.roomTabs[data[k].tab_id] = {tab_id: data[k].tab_id, tab_name: data[k].tab_name}
			let item = instantiate(this.game_tab)
			item.active = true;
			this.game_tab_view.addChild(item)
			let label = item.getChildByName("play_type_name").getComponent(Label);
			label.color = this.playModleColor.unSel;// 字体颜色
			label.string = data[k].tab_name;
			item.getChildByName("play_type_name").getComponent(Label);
			// label 固定宽度自动换行
			// let len = data[k].tab_name.length;
			// label.getComponent(UITransform).setContentSize(len == 3 ? 20: 40,0)
			item.getComponent(Button).clickEvents[0].customEventData = data[k].tab_id
			if(k == 0) {
				defaultItem = item;
			}
			if(data[k].tab_id == this.curRoomTab){
				defaultItem = item;
			}
		}
		defaultItem.getChildByName("layout_select").active = true;
		defaultItem.getChildByName("play_type_name").getComponent(Label).color = this.playModleColor.sel;// 选中的字体颜色
		this.curTabNode = defaultItem;
		this.showLevlelList();
	}

	updateLevelList() {
		this.showLevlelList();
	}

	/**
	 * 显示场次列表
	 * @returns 
	 */
	showLevlelList() {
		if(this.roomTabs[this.curRoomTab] == null){
			if(this.roomTabs.length > 0){
				this.curRoomTab = 0;
			}else{
				return;
			}
		}
		let currowLeaveTabID = this.roomTabs[this.curRoomTab]?.tab_id
		if (Utils.isNull(currowLeaveTabID)) {
			return;
		}
		this._currowLeaveData = GCache.SelectGame.getGameLevelTabInfo(this._currowGameID, currowLeaveTabID)
		let levelData = GCache.SelectGame.getGameLevelRoomSortList(this._currowGameID, currowLeaveTabID)
		if (Utils.table_isEmpty(levelData)) {
			return;
		}
		let numData = GCache.SelectGame.getServerGameLevelPersonListByGameID(this._currowGameID) || {}
		console.log("显示场次列表", levelData)
		let currentMaxIndex = this.hightLightGameLevel(levelData)
		let maxLen = this.roomListNode.children.length > levelData.length ? this.roomListNode.children.length :levelData.length
		for (let i = 0; i < maxLen; i++) {
			let value = levelData[i];
			let layout_item = this.roomListNode.children[i]
			if(value){
				if(layout_item == null){
					layout_item = instantiate(this.roomNode);
					this.roomListNode.addChild(layout_item);
				}
				if (i == currentMaxIndex) {
					this.createCommonItem(layout_item, value, numData, true);
				} else {
					this.createCommonItem(layout_item, value, numData);
				}
			}else{
				if(layout_item){
					layout_item.active = false;
				}
			}

		}
	}

	updateOnlineNum(event){
		let numData = GCache.SelectGame.getServerGameLevelPersonListByGameID(this._currowGameID)
		if(numData){
			this.roomListNode.children.forEach((item) => {
				let params = item.getComponent(DelegateComponent)?.params;
				let level = 12
				if(typeof(params) == "number"){
					level = params
				}else if(typeof(params) == "object"){
					level = Utils.number_valueOf(params?.level)
				}
				let num = numData[level] || 0;
				item.getChildByName("peopleNode").getChildByName("num").getComponent(Label).string = Utils.string_moneyToShortNumber(num);
			})
		}
	}

	/** 通用:创建房间条目 */
	createCommonItem(layout_item:Node, itemData: any, playerNumData:any, isHightLight = false) {
		let level = itemData.level.toString()
		// room:ante:level 该场次的等级，初级，中级，高级，精英，大师
		let bg = layout_item.getChildByName("bg").getComponent(Sprite); // 场次底图
		
		let abandonGameId = 203;
		if(this._currowGameID != abandonGameId) {
			layout_item.getChildByName("tips").getComponent(Label).string = this.itemTips.text[level];
		}

		// let score_bg = layout_item.getChildByName("scoreNode").getChildByName("score_bg").getComponent(Sprite); // 底分底图
		let bottomScore = layout_item.getChildByName("scoreNode").getChildByName("label_score"); // 底分
		let goinScore = layout_item.getChildByName("coinNode").getChildByName("money"); //底注
		bottomScore.getComponent(Label).string = String(itemData.base_chip || 0);
		bottomScore.getComponent(Label).updateRenderData(true); // 强制刷新节点大小
		layout_item.getChildByName("peopleNode").getChildByName("num").getComponent(Label).string = playerNumData[itemData.level] || 0;;
		let lowScore = Utils.string_moneyToShortNumber(itemData.min_money, true)
		let hightScore = Utils.string_moneyToShortNumber(itemData.max_money, true)
		// //小于等于0代表无上限
		if (itemData.max_money <= 0) {
			goinScore.getComponent(Label).string = Utils.string_formatByLua("%s以上", lowScore)
		}
		else {
			goinScore.getComponent(Label).string = Utils.string_formatByLua("%s-%s", lowScore, hightScore)
		}
		goinScore.getComponent(Label).updateRenderData(true); // 强制刷新节点大小
		layout_item.getChildByName("select").active = isHightLight;
		// 添加数据组件
		let comp = layout_item.getComponent(DelegateComponent);
		if(!comp){
			comp = layout_item.addComponent(DelegateComponent);
		}
		comp.params = itemData
		layout_item.active = true;
		let index = String(level)
		// goinScore.getComponent(Label).color = this.itemColors.money[index] ? this.itemColors.money[index] : this.itemColors.money[2012];// 字体颜色
		let levelBg = this.imgAtlas.spriteFrames["level_bg_" + index]
		// let scoreBg = this.imgAtlas.spriteFrames["score_bg_" + index]
		if(levelBg != null && levelBg != undefined){
			bg.spriteFrame = levelBg
		}else{
			let levelIndex = Number(level) % 100;
			let imgName = "level_bg_" + levelIndex
			levelBg = this.imgAtlas.spriteFrames[imgName]
			if(levelBg != null && levelBg != undefined){
				bg.spriteFrame = levelBg
			}else{
				bg.spriteFrame = this.imgAtlas.spriteFrames["level_bg_14"]
			}
		}
		// if(scoreBg != null && scoreBg != undefined){
		// 	score_bg.spriteFrame = scoreBg
		// }else{
		// 	score_bg.spriteFrame = this.imgAtlas.spriteFrames["score_bg_2012"]
		// }
	}

	// 高亮显示
	hightLightGameLevel(data) {
		let currentMaxIndex = 0;
		let currentMin = GCache.User.getUserMoneyByID(0)
		for (let i = 0; i < data.length; i++) {
			let v = data[i];
			let lowLimit = v.min_money || 0;
			let different = GCache.User.getUserMoneyByID(0) - lowLimit;
			if (different >= 0 && different <= currentMin) {
				currentMaxIndex = i;
				currentMin = different;
			}
		}
		return currentMaxIndex;
	}

	//点击房间Item
	onClickLevelRoom(event: EventTouch) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let node = event.target;
		let itemData = node.getComponent(DelegateComponent).params;
		GCache.SelectGame.checkIntoRoom(this._currowGameID, itemData, inf_GameSceneType.Select);
	}

	//点击返回大厅按钮
	onReturnClick(event: EventTouch) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.node.destroy();
		GCache.SelectGame.updateCurGameId(ClientInfo.CurrentGameID); // 恢复当前的游戏id
	}

	//点击切换玩法按钮
	onClickTab(event: EventTouch,  tabId: number) {
		console.log("")
		if (this.curRoomTab == tabId) {
			return;
		}
		let name = this.curTabNode.getChildByName("play_type_name")
		this.curTabNode.getChildByName("layout_select").active = false;
		name.getComponent(Label).color = this.playModleColor.unSel;// 未选中的字体颜色
		
		this.curTabNode = event.target;
		name = this.curTabNode.getChildByName("play_type_name")
		this.curTabNode.getChildByName("layout_select").active = true;
		name.getComponent(Label).color = this.playModleColor.sel;// 选中的字体颜色

		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.curRoomTab = tabId;
		this.updateLevelList()
	}

	//快速开始
	onClickQuickStart() {
		AppControler.getInstance().reportClickEvent("hall_4")
		if(this.roomTabs[this.curRoomTab]){
			EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
			let currowLeaveTabID = this.roomTabs[this.curRoomTab].tab_id
			if (Utils.isNull(currowLeaveTabID)) {
				return;
			}
			GCache.SelectGame.checkQuickGame(this._currowGameID, currowLeaveTabID, inf_GameSceneType.Select);
		}
	}

	/** 点击了规则按钮 */
	onClickBtnRule(event: EventTouch) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let param = {
			game_id: this._currowGameID,
		}
		PopupController.getInstance().onOpenView("", UIID.GameRuleDialog, param, null, null, true)
	}

	//销毁
	onDestroy() {
		this._checkCallBack();
	};

	onClickRank(){
        PopupController.getInstance().onOpenView("", UIID.RankPrefab, {'game_id': GCache.SelectGame.getCurGameId()});
    }
}

