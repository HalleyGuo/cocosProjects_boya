
import { Animation, AnimationClip, Label, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, UITransform, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { privilegeBubblePrefabCtr } from '../../base/module/privilegeBubblePrefabCtr';
import { Platform } from '../../base/platform/Platform';
import { GameEvent } from '../common/GameEvent';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZController } from './common/DGZController';
import { DGZEvent } from './common/DGZEvent';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';
import { DGZTxt } from './common/DGZTxt';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameOverPrefabCtr
 * URL = db://assets/resources/game_dgz/gameOverPrefabCtr.ts
 * Time = Tue Apr 26 2022 15:32:31 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameOverPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/gameOverPrefabCtr')
export class gameOverPrefabCtr extends BaseComponent {

	//详情界面
	@property(Node)
	detailsNode: Node = null!;

	//详情界面按钮
	@property(Node)
	detailsBtnNode: Node = null!;

	//下一局等级
	@property(Node)
	nextLevelNode: Node = null!;

	//下雨界面
	@property(Node)
	rainNode: Node = null!;

	//结果图标
	@property(Sprite)
	logoSprite: Sprite;

	//人物图片
	@property(Sprite)
	peopleSprite: Sprite;

	//金币结算数量
	@property(Label)
	coinLabel: Label = null!;

	//积分结算数
	@property(Label)
	pointLabel: Label = null!;

	//抓分数
	@property(Label)
	getPointLabel: Label = null!;

	//保底显示
	@property(Label)
	baseLabel: Label = null!;

	//进贡显示
	@property(Label)
	payTributeTitle: Label = null!;

	//进贡内容
	@property(Label)
	payTributeContent: Label = null!;

	//坐庄显示
	@property(Label)
	dealerTitle: Label = null!;

	//坐庄内容
	@property(Label)
	dealerContent: Label = null!;

	//底牌父节点
	@property(Node)
	bottomCardNode: Node = null!;

	//保底/扣底牌节点
	@property(Node)
	lastOutCardNode: Node = null!;

	//分享按钮
	@property(Node)
	shareNode: Node = null!;

	//换桌按钮
	@property(Node)
	changeDeskNode: Node = null!;

	//继续按钮
	@property(Node)
	continueNode: Node = null!;

	//等级标注节点
	@property(Node)
	levelShowNode: Node = null!;

	//左边等级图片
	@property(Node)
	leftLevelNode: Node = null!;
	
	@property({ tooltip: "资产icon", type: Sprite })
    private propertyIcon: Sprite | null = null;
	@property({ tooltip: "积分icon", type: SpriteFrame })
	private score_frame: SpriteFrame | null = null;

	//右边等级图片
	@property(Node)
	rightLevelNode: Node = null!;

	//logo动画
	@property(Node)
	animNode: Node = null!;

	//mark背景
	@property(Node)
	markBgNode: Node = null!;

	//vip特权节点
	@property(Node)
	vipNode: Node = null!;


	//游戏信息
	gameInfo = null;
	//结算状态
	settlementStatus = null;

	//初始化保存按钮位置
	btnsPosList = {};
	//结算数据
	_gameOverData = null;

	// 是否打完一锅 true 需要打完一锅
	_isContinueGame: boolean = false;

	//一锅场自动准备句柄
	_handlerAutoReady: any = null;
	/**
	 * 类初始化
	 */
	constructor() {
		super();
		this.preLoadRes();
	}

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//游戏结算数据
		this.addModelListener(DGZEvent.GAME_DO_OVER_DATA_UPDATE, this.updateDetailsView);
		//游戏结算数据
		this.addModelListener(DGZEvent.LADDER_SCORE_CHANGE, this.onLadderScoreChange);

		//关闭结算
		this.addModelListener(DGZEvent.GAME_DO_OVER_CLOSE, this.onCloseView);
	}
	/** 设置结算数据 */
	setGameOverData(data) {
		this._gameOverData = data;
	}
	//预加载资源
	preLoadRes() {

	}

	onLoad() {
		this.logoSprite.node.active = false;
		this.btnsPosList = {
			[0]: new Vec3(this.changeDeskNode.position.x, this.changeDeskNode.position.y, 0),
			[1]: new Vec3(this.shareNode.position.x, this.shareNode.position.y, 0),
			[2]: new Vec3(this.continueNode.position.x, this.continueNode.position.y, 0),
		}
		if (this._gameOverData) {
			this.updateView(this._gameOverData);
		}

		console.log("===>", this.node.getComponent(UITransform).width, this.node.getComponent(UITransform).height)
		this.updateLevelState();
		this.checkPrivareLastRound();
	};

	start() {

	};

	private checkPrivareLastRound(){
		if (GCache.SelectGame.isInPrivateRoom()) {
			// 私人房隐藏换桌按钮
			this.changeDeskNode.active = false;
			this.shareNode.active = false;
		}
	}

	//开启一锅场自动准备倒计时
	startAutoReadyScheduler() {
		this.stopAutoReadyScheduler();
		if (this._isContinueGame == false) {
			return;
		}
		this._handlerAutoReady = this.addScheduler(DGZConstant.DgzTimeConfig.AutoReadyCountByGameOver, () => {
			this.stopAutoReadyScheduler();
			console.log("一锅场倒计时: 到时间了 开始发送自动准备");
			this.onClickContinue();
		})
	}
	//关闭一锅场自动准备倒计时
	stopAutoReadyScheduler() {
		this.stopScheduler(this._handlerAutoReady);
		this._handlerAutoReady = null;
	}

	//刷新段位相关展示状态
	updateLevelState() {
		if(GCache.SelectGame.isInPrivateRoom()){
			// 私人房隐藏段位
			return;
		}
		let state = DGZConstant.DgzLevelShowState
		this.detailsBtnNode.active = state;
		this.pointLabel.node.active = state;
	}

	/** 根据数据更新结算界面 */
	updateView(param) {
		console.log(param, "结算数据")
		this.updateOverScore();
		if (param == null && param == undefined) {
			return;
		}
		let playerData = param.playerData;
		if (playerData == null && playerData == undefined) {
			return;
		}
		// let packetInfo = {
		// 	"bankerLevel": respData["bankerLevel"],        //庄家方的级别 
		// 	"scorerLevel": respData["scorerLevel"],        //抓分方的级别(下一局的级别)
		// 	"bankerScore": respData["bankerScore"],        //庄家方的分数
		// 	"scorerScore": respData["scorerScore"],        //抓分方的分数
		// 	"placeBaseSeatID": respData["placeBaseSeatID"],//抠底的一方座位号 不单独展示抠底分数
		// 	"diScore": respData["diScore"],                //底分
		// 	"nextBankerSeatID": respData["nextBankerSeatID"],  //下一局庄家座号(若为-1 表示将开始新的一轮)
		// 	"nextTributeNum": respData["nextTributeNum"],  //下一局进贡牌的数量
		// 	"playerInfo": respData["playerInfo"],          //玩家信息
		// }

		// let data = {
		// 	"zhuangLevel": packetInfo.bankerLevel,
		// 	"scorerLevel": packetInfo.scorerLevel,
		// 	"zhuangScore": packetInfo.bankerScore,
		// 	"scorerScore": packetInfo.scorerScore,
		// 	"diScore": packetInfo.diScore,
		// 	"curZhuangSeat": GCache.Desk.bankerLocalSeatID,
		// 	"curMeLevel": 3,                       //我方等级
		// 	"curPartnerLevel": 3,                  //对方等级
		// 	"placeBaseSide": 0,                    //扣底方(0我方 1其它方)
		// 	"placeBaseSeatId": 0,                  //扣底方本地座位号
		// 	"nextBankerSeatId": 0,                 //下一局庄家座位号
		// 	"isAllFinished": false,                //是否开始新的一轮
		// 	"isOurPartZhuang": false,              //是否是我方庄
		// 	"nextTributeNum": packetInfo.nextTributeNum,      //进贡数
		// 	"baseCardData": GCache.Desk.bottomCardsMap,  //底牌
		// 	"ownScore": 0,                         //我自己的分数
		// 	"isContinueGame": false,                 //是否打完一锅 true 需要打完一锅
		// };


		// let user = {
		// 	"mid": v["mid"],                      //玩家id
		// 	"totalMoney": v["totalMoney"],        //玩家最终钱数
		// 	"turnMoney": v["turnMoney"],          //玩家当局输赢的钱数
		// 	"turnExp": v["turnExp"],              //玩家当局增加的经验值
		// 	"winMoneyTotalInTable": v["winMoneyTotalInTable"],      //玩家在本桌总的赢钱数目
		// 	"lastOutCard": v["lastOutCard"],      //最后一手出的牌
		// }

		this.gameInfo = param;
		let turnMoney = playerData[DGZConstant.SEAT_LOCAL_MINE].turnMoney;//输赢的钱
		let baseCardData = param.baseData.baseCardData;//底牌

		let zhuangScore = param.baseData.zhuangScore;//庄家得分
		let scorerScore = param.baseData.scorerScore;//抓分
		let diScore = param.baseData.diScore;//底分

		let curMeLevel = param.baseData.curMeLevel;//我方等级
		let curPartnerLevel = param.baseData.curPartnerLevel;//对方等级
		let zhuangLevel = param.baseData.zhuangLevel;//庄家方的等级  
		let scorerLevel = param.baseData.scorerLevel;//抓分方的等级
		let curZhuangSeat = param.baseData.curZhuangSeat;

		let nextTributeNum = param.baseData.nextTributeNum;//下一局进贡牌的数量
		let placeBaseSide = param.baseData.placeBaseSide; //扣底方(0我方 1其它方)
		let placeBaseSeatId = param.baseData.placeBaseSeatId; //扣底方本地座位号
		let isOurPartZhuang = param.baseData.isOurPartZhuang;//是否我方庄
		let ownScore = param.baseData.ownScore;//我自己的分数
		let isAllFinished = param.baseData.isAllFinished; //是否开始新的一轮
		let nextBankerSeatId = param.baseData.nextBankerSeatId; //下一局庄家座位号

		this._isContinueGame = param.baseData.isContinueGame;    //是否打完一锅

		this.startAutoReadyScheduler();
		//输赢显示
		let m_isWin: boolean;
		if (isAllFinished == true) {
			m_isWin = ownScore > 0;
		} else {
			m_isWin = nextBankerSeatId % 2 == DGZConstant.SEAT_LOCAL_MINE;
		}
		if (m_isWin == true) {
			this.showWin()
		} else {
			this.showLose()
		}
		//输赢钱显示
		this.coinLabel.string = turnMoney;
		// 显示vip特权信息
		this._showVipInfo(m_isWin);
		//抓分显示
		let zhuaFenStr = "";
		let isCurSelfBanker = curZhuangSeat % 2 == DGZConstant.SEAT_LOCAL_MINE;
		if (isCurSelfBanker == true) {
			zhuaFenStr = Utils.string_format(DGZTxt.gameover_zhuafeng_desc_other, scorerScore, diScore);
		} else {
			zhuaFenStr = Utils.string_format(DGZTxt.gameover_zhuafeng_desc_self, scorerScore, diScore);
		}
		this.getPointLabel.string = zhuaFenStr;

		//进贡 坐庄信息
		this.jinGongShow(nextTributeNum, nextBankerSeatId);
		//保底 扣底
		this.baseCard(placeBaseSide, placeBaseSeatId);
		//结算底牌展示
		this.showBottomCard(baseCardData);
		//显示扣底牌
		this.showCard(playerData);
		//下一局等级显示
		this.nextLevelShow(isOurPartZhuang, zhuangLevel, scorerLevel, nextBankerSeatId)

		//按钮显示更新
		this.updateBottomBtns()

		this._checkPrivateInfo();
	}

	private _showVipInfo(isWin:boolean){
		if(GCache.SelectGame.isInPrivateRoom()){
			// 私人房不显示
			return;
		}
	    if(isWin){
			let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('laddergradescore');
			if(vipPrivilege){
				this.vipNode.getComponent(privilegeBubblePrefabCtr).initView(`加成${vipPrivilege}%`);
				this.vipNode.active = true;
			}
		}else{
			// 输并且有保护次数，则显示保护
			let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('laddergradeprotect');
			let protectCount = GCache.User.getVipProtectionCount();
			if(vipPrivilege && protectCount > 0){
				this.vipNode.getComponent(privilegeBubblePrefabCtr).initView("掉分保护");
				this.vipNode.active = true;
			}
		}
	}

	private _checkPrivateInfo(){
		if(GCache.SelectGame.isInPrivateRoom()){
			// 积分房，资产显示积分icon，居中显示，隐藏段位信息
			this.propertyIcon.spriteFrame = this.score_frame;
			let pos = this.propertyIcon.node.getPosition();
			this.propertyIcon.node.setPosition(0, pos.y);
			// 总结算，隐藏继续按钮
			if(GCache.PrivateData.getPrivateRoundFinish()){
				this.continueNode.active = false;
			}
			// 隐藏天梯信息
			this.pointLabel.node.active = false;
			this.detailsBtnNode.active = false;
		}
	}

	//下一局等级显示（）
	nextLevelShow(isOurPartZhuang, zhuangLevel: number, scorerLevel: number, nextBankerSeatId: number) {
		let nextMeLevel = 3;
		let nextRivalLevel = 3;
		let pos = {
			"left": new Vec3(-10, -85, 0),
			"right": new Vec3(90, -85, 0)
		}
		if (isOurPartZhuang) {
			nextMeLevel = zhuangLevel;
			nextRivalLevel = scorerLevel;
		} else {
			nextMeLevel = scorerLevel;
			nextRivalLevel = zhuangLevel;
		}
		this.getPreLoaderRes(DGZRes.Atlas_Game_Next_Level.bundle, DGZRes.Atlas_Game_Next_Level.path, SpriteAtlas, (res) => {
			if (nextMeLevel < 10) {
				this.leftLevelNode.position = new Vec3(-10, -150, 0);
				this.leftLevelNode.getComponent(Sprite).spriteFrame = res.spriteFrames[nextMeLevel];
				this.leftLevelNode.getComponentInChildren(Sprite).spriteFrame = null;
			} else if (nextMeLevel >= 10) {
				let a = nextMeLevel / 10;
				let b = nextMeLevel % 10;
				this.leftLevelNode.position = new Vec3(-50, -150, 0);
				this.leftLevelNode.getComponent(Sprite).spriteFrame = res.spriteFrames[a]
				this.leftLevelNode.getComponentInChildren(Sprite).spriteFrame = res.spriteFrames[b]
			}

			if (nextRivalLevel < 10) {
				this.rightLevelNode.position = new Vec3(90, -150, 0);
				this.rightLevelNode.getComponent(Sprite).spriteFrame = res.spriteFrames[nextRivalLevel];
				this.rightLevelNode.getComponentInChildren(Sprite).spriteFrame = null;
			} else if (nextRivalLevel >= 10) {
				let a = nextRivalLevel / 10;
				let b = nextRivalLevel % 10;
				this.rightLevelNode.position = new Vec3(70, -150, 0);
				this.rightLevelNode.getComponent(Sprite).spriteFrame = res.spriteFrames[a]
				this.rightLevelNode.getComponentInChildren(Sprite).spriteFrame = res.spriteFrames[b]
			}

			if (nextBankerSeatId % 2 == DGZConstant.SEAT_LOCAL_MINE) {
				this.levelShowNode.position = pos["left"]
			} else {
				this.levelShowNode.position = pos["right"]
			}

		})
	}

	//进贡 做庄显示
	jinGongShow(nextTributeNum, nextBankerSeatId) {
		let seatDesc = ["自己", "下家", "队友", "上家"];
		if (nextBankerSeatId % 2 == DGZConstant.SEAT_LOCAL_MINE) {
			this.payTributeTitle.string = "我方坐庄";
			this.payTributeContent.string = seatDesc[nextBankerSeatId] || "";
			this.dealerTitle.string = "对手进贡";
			this.dealerContent.string = `${nextTributeNum || 0}张`;
		} else {
			this.payTributeTitle.string = "我方进贡";
			this.payTributeContent.string = `${nextTributeNum || 0}张`;
			this.dealerTitle.string = "对手坐庄";
			this.dealerContent.string = seatDesc[nextBankerSeatId] || "";
		}
	}

	//更新底部按钮显示
	updateBottomBtns() {
		let baseData = this.gameInfo["baseData"];
		console.log(this.gameInfo, "结算数据-按钮");

		if (this.gameInfo) {
			if (GCache.Desk.canExitRound == true || baseData["isAllFinished"] == true) {
				this.changeDeskNode.active = true;
				this.continueNode.active = true;
				this.shareNode.active = true;

				this.changeDeskNode.position = this.btnsPosList[0];
				this.shareNode.position = this.btnsPosList[1];
				this.continueNode.position = this.btnsPosList[2];

			} else {
				this.changeDeskNode.active = false;
				this.shareNode.active = false;
				this.continueNode.active = true;
				this.continueNode.position = this.btnsPosList[1];
			}
		} else {
			this.changeDeskNode.active = false;
			this.shareNode.active = false;
			this.continueNode.active = false;
		}
		// if (GCache.Desk.isInPrivateRoom()) {
		// 	this.changeDeskNode.active = false;
		// 	this.shareNode.active = false;
		// 	this.continueNode.active = true;
		// 	this.continueNode.position = this.btnsPosList[1];
		// }
	}
	//显示底牌
	showBottomCard(baseCardData) {
		for (let i = 0; i < baseCardData.length; i++) {
			this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (card) => {
				let comp = card.getComponent(cardPrefabCtr);
				comp.cardMap = baseCardData[i];
				comp.isCanClick = false;
				comp.updateMainCardEnable = false;
				card.scale = new Vec3(0.25, 0.25, 0);
				this.bottomCardNode.addChild(card);
				card.position = new Vec3(-190 + i * 30, 25, 0);
			})
		}
	}

	//显示扣底牌
	showCard(playerData) {
		if (playerData == null || playerData == undefined) {
			return;
		}
		for (let card of this.lastOutCardNode.children) {
			card.destroy();
		}
		console.log(playerData, "扣底数据");
		let playerNum = DGZConstant.DgzPlayerMaxNum;
		let list = [];
		let len = 0;
		for (let index = 0; index < playerNum; index++) {
			let cardsMap = playerData[index].lastOutCard;
			len = cardsMap.length;
			if (cardsMap.length == 1) {
				list.push(cardsMap[0]);
			} else {
				if (DGZPokerhHelper.isAllSame(cardsMap)) {
					list.push(cardsMap[0]);
				}
			}
		}

		let cardmap = null;
		let mainColor = GCache.Desk.mainColor;           //主花色
		let bankLevel = GCache.Desk.bankerLevel;         //庄家级别
		let sortCardsList = DGZPokerhHelper.SortCards(list, mainColor, bankLevel);
		cardmap = sortCardsList["SortCards"][0];
		if (Utils.isNull(cardmap) || cardmap.length == 0) {
			return
		}
		if (len == 1) {
			this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (card) => {
				let comp = card.getComponent(cardPrefabCtr);
				comp.cardMap = cardmap;
				comp.isCanClick = false;
				comp.updateMainCardEnable = true;
				card.scale = new Vec3(0.25, 0.25, 0);
				this.lastOutCardNode.addChild(card);
			})
		} else {
			for (let i = 0; i < len; i++) {
				this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (card) => {
					let comp = card.getComponent(cardPrefabCtr);
					comp.cardMap = cardmap;
					comp.isCanClick = false;
					comp.updateMainCardEnable = true;
					card.scale = new Vec3(0.25, 0.25, 0);
					card.position = new Vec3(i * 20, 0, 0);
					this.lastOutCardNode.addChild(card);
				})
			}
		}

	}

	//保底、扣底情况
	baseCard(placeBaseSide: number, placeBaseSeatId: number) {
		console.log("保底、扣底情况:placeBaseSide =" + placeBaseSide + " placeBaseSeatId = " + placeBaseSeatId);
		let campStr = "我方";
		let placeStr = "抠底";
		if (placeBaseSide == 0) {
			placeStr = "保底";
		}
		if (placeBaseSeatId % 2 != DGZConstant.SEAT_LOCAL_MINE) {
			campStr = "对手";
		}
		console.log(`结果:${campStr}${placeStr}成功`);
		this.baseLabel.string = `${campStr}${placeStr}成功`;
	}



	/** 更新结算详情界面 */
	updateDetailsView(event = null, param = null) {
		let data = GCache.Desk.clearDatas;
		console.log(data, "游戏结算数==》》》积分")
		if (param) {
			data = param;
		}
		if (data == null && data == undefined) {
			return;
		}

		// let packetInfo = {
		// 	"nSettlementStatus": respData["nSettlementStatus"],     //结算展示状态 0正常输赢 1托管赢 2托管输 3输且对家托管 4降段保护
		// 	"nWinPointBaseScore": respData["nWinPointBaseScore"],   //基础得分
		// 	"nRecordReward": respData["nRecordReward"],             //连胜奖励
		// 	"nPunishmentScore": respData["nPunishmentScore"],       //托管惩罚扣分
		// 	"nGainReward": respData["nGainReward"],                 //抠底或者保底得分
		// 	"nTributeScore": respData["nTributeScore"],             //进贡计分
		// 	"nUpGradeScore": respData["nUpGradeScore"],             //升级计分
		// 	"nAllDatas": respData["nAllDatas"],
		// }

		let normalNode = this.detailsNode.getChildByName("normalNode");
		let selfTuoGuanNode = this.detailsNode.getChildByName("selfTuoGuanNode");
		let otherTuoGuanData = this.detailsNode.getChildByName("otherTuoGuanNode");
		let jiangduanNode = this.detailsNode.getChildByName("jiangduanNode");
		let node = null;
		let settlementStatus = data["nSettlementStatus"];
		this.settlementStatus = settlementStatus;

		switch (settlementStatus) {
			case 0:
				node = normalNode;
				break;
			case 1:
				node = selfTuoGuanNode;
				break;
			case 2:
				node = otherTuoGuanData;
				break;
			case 3:
				node = otherTuoGuanData;
				break;
			case 4:
				node = jiangduanNode;
				break;
			default:
				break;
		}

		if (settlementStatus == 4) {
			return;
		}
		console.log('datadatadata',data);
		let allScore = data["nWinPointBaseScore"] + data["nRecordReward"] + data["nGainReward"] + data["nUpGradeScore"] + data["nTributeScore"] + data["nPunishmentScore"];
		if (settlementStatus == 0) {
			node.children[0].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nWinPointBaseScore"]);//基础得分
			node.children[1].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nRecordReward"]); //连胜奖励
			node.children[2].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nGainReward"]);//抠底或者保底得分
			node.children[3].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nUpGradeScore"]); //升级计分
			node.children[4].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nTributeScore"]); //进贡计分
			node.children[5].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(allScore - data["nPunishmentScore"]);//得分总计
		}
		else if (settlementStatus == 2 || settlementStatus == 3) {
			node.children[0].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nWinPointBaseScore"]);//基础得分
			node.children[1].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nRecordReward"]); //连胜奖励
			node.children[2].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nGainReward"]);//抠底或者保底得分
			node.children[3].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nUpGradeScore"]); //升级计分
			node.children[4].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nTributeScore"]); //进贡计分
			node.children[5].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(data["nPunishmentScore"]);//托管惩罚扣分
			node.children[6].getComponentInChildren(Label).string = Utils.numToStringWithPlusMinus(allScore);//得分总计
		}
		//分数显示
		this.updateOverScore(param);

	}
	//更新输赢分数
	updateOverScore(param = null) {
		let data = GCache.Desk.clearDatas;
		if (param) {
			data = param;
		}

		let num = 0;
		if (data == null && data == undefined) {
			//分数显示
			this.pointLabel.string = Utils.numToStringWithPlusMinus(num) + "分";
			return;
		}

		// let settlementStatus = data["nSettlementStatus"];
		// let allScore = data["nWinPointBaseScore"] + data["nRecordReward"] + data["nGainReward"] + data["nUpGradeScore"] + data["nTributeScore"] + data["nPunishmentScore"];
		// if (settlementStatus == 0) {
		// 	//分数显示
		// 	num = allScore - data["nPunishmentScore"];
		// } else if (settlementStatus == 1 || settlementStatus == 2) {
		// 	//分数显示
		// 	num = allScore;
		// }

		num = Utils.number_valueOf(data["nAllDatas"] || 0);
		//分数显示
		this.pointLabel.string = Utils.numToStringWithPlusMinus(num) + "分";
	}

	/** 显示赢 */
	showWin() {
		let anim = this.animNode.getComponent(Animation)
		this.getPreLoaderRes(GameRes.AniConf[DGZConstant.ANI_TYPE.GMAE_WIN].bundle, GameRes.AniConf[DGZConstant.ANI_TYPE.GMAE_WIN].path, AnimationClip, (res) => {
			anim.defaultClip = res;
			anim.play();
			//音效杀
			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_You_Win);
			anim.on(Animation.EventType.FINISHED, () => {
				this.animNode.active = false;
				this.logoSprite.node.active = true;
			})
		})



		this.getPreLoaderRes(DGZRes.Picture_Win_logo.bundle, DGZRes.Picture_Win_logo.path, SpriteFrame, (res) => {

			this.logoSprite.getComponent(Sprite).spriteFrame = res;
		})
		this.getPreLoaderRes(DGZRes.Picture_Win_people.bundle, DGZRes.Picture_Win_people.path, SpriteFrame, (res) => {

			this.peopleSprite.getComponent(Sprite).spriteFrame = res;
		})
		this.getPreLoaderRes(DGZRes.Picture_Lose_people.bundle, DGZRes.Picture_Win_markBg.path, SpriteFrame, (res) => {

			this.markBgNode.getComponent(Sprite).spriteFrame = res;
		})
		this.rainNode.active = false;
	}

	/** 显示输 */
	showLose() {
		let anim = this.animNode.getComponent(Animation)
		let self = this;
		this.getPreLoaderRes(GameRes.AniConf[DGZConstant.ANI_TYPE.GAME_LOSE].bundle, GameRes.AniConf[DGZConstant.ANI_TYPE.GAME_LOSE].path, AnimationClip, (res) => {

			console.log("动画-游戏失败", res)
			anim.defaultClip = res;
			anim.play();
			//音效杀
			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_You_Lose);

			anim.on(Animation.EventType.FINISHED, () => {
				self.animNode.active = false;
				self.logoSprite.node.active = true;
			})
		})


		this.getPreLoaderRes(DGZRes.Picture_Lose_logo.bundle, DGZRes.Picture_Lose_logo.path, SpriteFrame, (res) => {

			this.logoSprite.getComponent(Sprite).spriteFrame = res;
		})
		this.getPreLoaderRes(DGZRes.Picture_Lose_people.bundle, DGZRes.Picture_Lose_people.path, SpriteFrame, (res) => {

			this.peopleSprite.getComponent(Sprite).spriteFrame = res;
		})
		this.getPreLoaderRes(DGZRes.Picture_Lose_people.bundle, DGZRes.Picture_Lose_markBg.path, SpriteFrame, (res) => {

			this.markBgNode.getComponent(Sprite).spriteFrame = res;
		})
		this.rainNode.active = true;
	}

	//打开计分详情界面
	openDetails(e: any) {
		this.updateDetailsView();
		this.detailsNode.active = true;
		let normalNode = this.detailsNode.getChildByName("normalNode");
		let selfTuoGuanNode = this.detailsNode.getChildByName("selfTuoGuanNode");
		let otherTuoGuanData = this.detailsNode.getChildByName("otherTuoGuanNode");
		let jiangduanNode = this.detailsNode.getChildByName("jiangduanNode");
		if (this.settlementStatus == 0) {
			normalNode.active = true;
		} else if (this.settlementStatus == 1) {
			selfTuoGuanNode.active = true;
		} else if (this.settlementStatus == 3 || this.settlementStatus == 2) {
			otherTuoGuanData.active = true;
		} else {
			jiangduanNode.active = true;
		}
	}

	//关闭计分详情界面
	closeDetails(e: any) {
		for (let node of this.detailsNode.children) {
			node.active = false;
		}
		this.detailsNode.active = false;
	}

	//继续按钮
	onClickContinue() {
		this.clickEffect();
		console.log("点击了继续:>>>")

        if (GCache.SelectGame.isInPrivateRoom()) {
            // if (GCache.PrivateData.isLastRounds()) {
            //     EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
            // } else {
                // EventManager.dispatch(AppEvent.NET_REQ_PLAYER_AGAIN);
            // }
			EventManager.dispatch(DGZEvent.NET_PRIVATE_REQ_PLAYER_READY);
        } else {
            if(!GCache.Desk.checkLevelValid()){
                // 资产符合条件，请求换桌操作
                return;
            }
    
            let isCheckAutoReady = DGZController.getInstance().CheckAutoReady();
            if (this._isContinueGame == false && isCheckAutoReady == true) {//没有自动准备
                GCache.Desk.canExitGame = true;
                if (GCache.User.LoginRoomState == true) {
                    if (GCache.Desk.isChangePlayer == true) {
                        console.log("点击继续：没开启自动准备 已登录了(快速场 死棒场) 本局换人了 走换桌逻辑");
                        DGZController.getInstance().setChangeDesk(true);
                        GCache.Desk.canExitGame = false;
                        //请求一次后本局不在有重新匹配了
                        GCache.Desk.isHaveChangeTable = false;
                        EventManager.dispatch(DGZEvent.NET_REQ_LOGOUT_IN_GAME);
                    } else {
                        console.log("点击继续：没开启自动准备 已登录了(快速场 死棒场) 本局没有换人 走自动准备逻辑");
                        EventManager.dispatch(DGZEvent.NET_REQ_GAME_NEXT);
                    }
                } else {
                    console.log("点击继续：没开启自动准备 未登录了 先切换成匹配模式 再开启登录");
                    EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
                    EventManager.dispatch(DGZEvent.NET_REQ_ROOM_LOGIN);
                }
            } else if (this._isContinueGame == true && isCheckAutoReady == false) {
                console.log("点击继续：开启了自动准备 但是没来得及发送 走继续逻辑 此时一锅场已结束");
                DGZController.getInstance().StartAutoReady(true);
            } else {
                console.error("点击继续：未处理的操作 是否开启自动准备和发送:" + this._isContinueGame + isCheckAutoReady + " 房间状态:" + GCache.Desk.getRoomStates() + " 登录状态:" + GCache.User.LoginRoomState);
                GCache.Desk.canExitGame = true;
            }
        }
		this.node.destroy();
	}

	//换桌按钮
	onClickChangeDesk() {
		this.clickEffect();
		this.node.destroy();
		if(GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			EventManager.dispatch(DGZEvent.NET_REQ_GAME_CHANGE_DESK,true);
		}
	}

	/**点击截屏 */
	onClickAlbum() {
		EventManager.dispatch(AppEvent.VIEW_SCREENSHOT_TO_ALBUM);
	}
	
	//分享按钮
	onClickShare() {
		this.clickEffect();
		let _shareOptions = {
            title: GCache.ShareInfo.getFriendsShareText(),
            imageUrl: GameRes.AppCommon_Share_Friend_Comm.path
        }
        Platform.shareWXFriends(_shareOptions);
		// if (Platform.isWXPlatform()){
        //     if (window["canvas"]?.toTempFilePath){
        //         let scale = 1
        //         this.node.setScale(scale, scale)
        //         this.scheduleOnce(() => {
        //             let canvas = window["canvas"]
		// 				let ratio = screen.devicePixelRatio

		// 				// 当前的屏幕大小px
		// 				let windowHeight = Platform.windowHeight * ratio;
		// 				let windowWidth = Platform.windowWidth * ratio;
		// 				if (windowHeight > windowWidth){
		// 					[windowHeight, windowWidth] = [windowWidth, windowHeight]
		// 				}
						
		// 				let height = windowHeight
		// 				let width = height / 4 * 5

		// 				canvas.toTempFilePath({
		// 					x: Math.max(0, (windowWidth - width) / 2),
		// 					y: 0,
		// 					width: width,
		// 					height: height,
		// 					destWidth: Math.min(1000, width),
		// 					destHeight: Math.min(800, height),
        //                     success: (res) => {
        //                         Platform.shareWXFriends({
        //                             imageUrl: res.tempFilePath,
        //                             title: GCache.ShareInfo.getFriendsShareText(),
        //                         })
        //                     },
        //                     complete: (res) => {
        //                         this.node.setScale(1, 1)
        //                     }
		// 				})
        //         }, 0.1);
        //     }
		// }
	}
	//点击了关闭
	onClickClose() {
		this.clickEffect();

        if (GCache.SelectGame.isInPrivateRoom()) {
            EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
        } else {
			if(GCache.Desk.checkCurLevelMoney()){
				let isCheckAutoReady = DGZController.getInstance().CheckAutoReady();
				if (this._isContinueGame == false && isCheckAutoReady == true) {//没有自动准备
					GCache.Desk.canExitGame = true;
					if (GCache.User.LoginRoomState == true) {
						console.log("结算界面关闭：没开启自动准备 已登录了(快速场 死棒场) 则走换桌逻辑");
						DGZController.getInstance().setChangeDesk(true);
						GCache.Desk.canExitGame = false;
						EventManager.dispatch(DGZEvent.NET_REQ_LOGOUT_IN_GAME);
					} else {
						console.log("结算界面关闭：没开启自动准备 未登录了 先切换成匹配模式 再开启登录");
						EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
						EventManager.dispatch(DGZEvent.NET_REQ_ROOM_LOGIN);
					}
				} else if (this._isContinueGame == true && isCheckAutoReady == false) {
					console.log("结算界面关闭：开启了自动准备 但是没来得及发送 走继续逻辑");
					DGZController.getInstance().StartAutoReady(true);
				} else {
					console.error("结算界面关闭：未处理的操作 是否开启自动准备和发送:" + this._isContinueGame + isCheckAutoReady + " 房间状态:" + GCache.Desk.getRoomStates() + " 登录状态:" + GCache.User.LoginRoomState);
		
					GCache.Desk.canExitGame = true;
				}
			}else{
				GCache.Desk.canExitGame = true;
				EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, DGZConstant.OPT_STATE.START_READY);
			}
        }
		this.node.destroy();
	}


	clickEffect() {
		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Button_Click);
	}

	/** 外部事件传递 销毁界面 */
	onCloseView(event) {
		this.node.destroy();
	}
	//销毁
	onDestroy() {
		//清除出的牌
		EventManager.dispatch(DGZEvent.GAME_CLEAR_OUTCARD)

		if(!(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom())){
			// 请求存钱罐数据
			if(!Utils.table_isEmpty(GCache.Activity.getPiggyBankConf())){
				EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG);
			}

			// 请求对局宝箱数据
			// if(!Utils.table_isEmpty(GCache.Activity.getGameBoxConf())){
			// 	EventManager.dispatch(AppEvent.NET_REQ_GAME_BOX_CONFIG);
			// }
		}
	};

	/** 天梯分变化响应函数 */
	onLadderScoreChange(event = null, ladderScore, ladderScoreChange) {
		// this.pointLabel.string = (ladderScoreChange > 0 ? "+" : "") + ladderScoreChange + "分";
	}

}

