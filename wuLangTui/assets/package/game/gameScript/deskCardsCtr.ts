
import { Animation, Layout, Node, Prefab, SpriteAtlas, _decorator, instantiate, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { GamePackage } from '../../base/config/GameRes';
import { NodePoolCache } from '../../base/framework/extend/NodePoolCache';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { inf_OutCardInfo } from './cache/GameInterfaceDefines';
import { PlayerMgr } from './cache/PlayerMgr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { AiManager } from './common/ai/AiManager';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { Game } from './common/idl/Game';

const { ccclass, menu, property } = _decorator;

/**
 * Name = card
 * URL = db://assets/package/game/script/card.ts
 * Time = Fri May 13 2022 12:14:59 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */
const OutCardDistance = 35;

@ccclass('deskCardsCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/deskCardsCtr')
//批量创建、批量删除 指定删除 检查牌 滑动 （上下移动） 整理牌动画 排序 
export class card extends BaseComponent {

	@property(Animation)
	cardAnim: Animation = null!;

	@property(Node)
	handlerCardNode: Node = null!;

	//是否已亮主
	isliangzhu: boolean = false;
	//是否已改主
	isgaizhu: boolean = false;

	//选中牌 {node:boolean = false}
	choiceCardList: Map<any, boolean> = new Map();
	//发送的记录选中牌
	sendChoiceCardRecord = [];
	//亮主的牌
	_lightCard = [];

	// 出牌节点列表
	playerOutCardNodeList: Node[] = [];

	//牌资源预制体
	_cardPrefab = null;
	//牌节点缓存
	_cardCacheKey = "HandlerCard";
	_cardCache = new NodePoolCache()

	//够级次数
	_goujiTimes = 0;

	//出牌节点
	node_OutCard = null;
	//手牌节点
	node_HandCard = null;
	//显示牌节点
	node_ShowCard = null;

	//发牌动画定时器
	timeout = null;
	//子弹动画播放位置
	zidanAniPos: number = 0;

	// 炸弹次数
	_bombTimes = 0;

	//初始化模块事件
	onInitModuleEvent() {
		//屏幕中间显示牌
		this.addModelListener(GJEvent.GAME_PLACE_SHOW_CENTER_CARD, this.showCenterCard);
		//清理显示牌
		this.addModelListener(GJEvent.GAME_CLEAR_SHOWCARD, this.clearShowCard)
		//通知用户准备出牌
		this.addModelListener(GJEvent.GAME_USER_PLAY_START, this.onUserPlayStart);
		//清理出的牌
		this.addModelListener(GJEvent.GAME_CLEAR_OUTCARD, this.clearOutCard)
		//有人出牌了
		this.addModelListener(GJEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard)
		//初始化牌桌
		this.addModelListener(GJEvent.GAME_INIT_DESK, this.clearDesk);

		//保存出牌对象记录
		this.addModelListener(GJEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this.saveHandCardRecord);

		//预加载牌的图片资源
		this.addModelListener(GJEvent.GAME_PRELOAD_CARD, this.preLoadRes)
		//重连时预加载资源
		this.addModelListener(GJEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);

        //开始发牌
        this.addModelListener(GJEvent.GAME_START_FAPAI, this.onDealCard);
		//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		/**牌局结束显示手牌 */
		this.addModelListener(GJEvent.EVENT_BROADCAST_SHOW_CARD, this.onOverShowCard)
	}
	//预加载
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		if (event) {
			resLoader.preload(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, SpriteAtlas);
			//牌类预制体
			this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab);
		}
	}

	onLoad() {
		this.node_OutCard = this.node.getChildByName("outCardNode");
		this.node_HandCard = this.node.getChildByName("handCardNode");
		this.node_ShowCard = this.node.getChildByName("showCardNode");
		this.getCardPrefab();
	};

	//牌桌初始化
	clearDesk() {
		this.print("牌桌初始化============>");
		//重置手牌
		EventManager.dispatch(GJEvent.GAME_RESET_HAND_CARD);

		for (let card of this.node_OutCard.children) {
			card.destroy();
		}
		this.playerOutCardNodeList = [];
		console.log("test=================----------清空所有的出牌---clearDesk");
		for (let card of this.node_ShowCard.children) {
			card.destroy();
		}
		this.isliangzhu = false;
		this.isgaizhu = false;
		this.choiceCardList.clear();
		this.sendChoiceCardRecord = [];
		this._lightCard = [];
	}


	/** 获取牌类预制体 */
	getCardPrefab() {
		if (!this._cardPrefab) {
			this.updateCardPrefab();
		}
		return this._cardPrefab;
	}
	//更新加载牌类预制体
	updateCardPrefab() {
		this._cardPrefab = null;
		this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab, (res) => {
			this._cardPrefab = res;
		})

	}

	/**保存当前手牌选中记录*/
	saveHandCardRecord(event, cardsNodeMap) {
		cardsNodeMap = Utils.nullToDefault(cardsNodeMap, [])
		this.sendChoiceCardRecord = cardsNodeMap;
	}

	//屏幕中间显示牌
	showCenterCard(event, param, isBack = false) {
		if (param == null || param == undefined) {
			return;
		}
		this.clearShowCard();
		let len = param.mapArray.length;
		let cardList = [];
		let layout = this.node_ShowCard.getComponent(Layout);
		layout.spacingX = 0 - (198 * 0.6 / 2);
		for (let i = 0; i < len; i++) {
			let node = instantiate(this.getCardPrefab());
			node.scale = v3(0.6, 0.6, 1);
			let comp = node.getComponent("cardPrefabCtr")
			comp.cardMap = param.mapArray[i];

			if (isBack) {
				comp.setCardBack(isBack);
			}
			this.node_ShowCard.addChild(node);
			cardList.push(node)
			// if (i == len - 1 && isClose) {
			// 	let timeout = this.addScheduler(1, () => {
			// 		this.stopScheduler(timeout);
			// 		for (let card of cardList) {
			// 			card.destroy();
			// 		}
			// 		cardList = [];
			// 	})
			// }
		}

	}

	//清理出的牌
	clearOutCard() {
		this._removeOutCard()
		EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, 0, GJConstant.PlayCardStateShowCode.STATE_NULL);
	}

	//清理显示牌
	clearShowCard() {
		let childMaps = this.node_ShowCard.children
		if (childMaps && childMaps?.length > 0) {
			for (let i = 0; i < childMaps.length; i++) {
				let child = childMaps[i];
				child.destroy();
			}
		}
	}

	//游戏牌型动画
	showCardsAnim(cardsMap, seatId) {
	}
	
	//有人出牌
	playerOutCard(event, param:inf_OutCardInfo, isReconnect = false) {
		console.log("出牌节点---有人出牌==============>",param);
		this._onShowOutCard({
			userId: param.userId,
			cards: param.cards,
			cardType: param.cardType,
			voiceType: param.voiceType
		})
	}
	/**
	 * 显示桌牌牌数据
	 * @param event 
	 * @param param 
	 */
	onOverShowCard(event, param) {
		// 清除上次出牌
		this._removeOutCard(0);
		param.forEach(user => {
			if(user.localSeatId != 0) {
				this._onShowSettleOutCard({
					localSeatId: user.localSeatId,
					cards: user.cards
				})
			}
		})
	}

	/**
	 * 显示出的牌
	 * @param param 
	 */
	_onShowOutCard(param:{userId:number, cards:number[], cardType:number, voiceType:number}){
		// 转换为本地座位号
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.userId)
		// 清除上次出牌
		this._removeOutCard(seatId);

		let cardsMap = [];
		if(param.cards) {
			param.cards 
			let [cards, num] = AiManager.getInstance().sortCards_510k(param.cards);
			
			param.cards = cards;
			param.cards.forEach(card => {
				cardsMap.push(GJPokerhHelper.key2Local(card))
			})
		}

		//隐藏闹钟
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		this.print("出牌数据", param.cards);

		//播放音效
		let sexType = "M";
		let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(param.userId);
		if (palyerObj) {
			let sex = palyerObj.gameUserInfo.sex;
			sexType = sex == 2? "W" : "M";   
		}
		let cardType = param.cardType;
		this.playOutCardEffect(cardType, cardsMap[0], sexType, param.voiceType);

		//清理手牌
		if (seatId == 0) {
			//整理刷新手牌
			EventManager.dispatch(GJEvent.GAME_REFRESH_HAND_CARDS, cardsMap, this.sendChoiceCardRecord, true);
		}
		if(!this.playerOutCardNodeList[seatId]) {
			this.playerOutCardNodeList[seatId] = new Node();
			this.playerOutCardNodeList[seatId].parent = this.node_OutCard;
		}

		//显示出的牌
		for (let i = 0; i < cardsMap.length; i++) {
			let node = this.getCardPrefab();
			let cardNode = instantiate(node);

			let comp = cardNode.getComponent(cardPrefabCtr)
			comp.cardMap = cardsMap[i];
			cardNode.scale = v3(0.5, 0.5, 0);

			this.playerOutCardNodeList[seatId].addChild(cardNode);
			this.setOutCardPos(cardNode, seatId, i, cardsMap.length);
		}
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_CHUPAI)

		// 播放炸弹动画
		if(cardType >= GJConstant.CARD_TYPE.CARD3_BOMB &&
			cardType <= GJConstant.CARD_TYPE.DOUBLE_BOMB
		) {
			
			EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Card_Type_Bomb);
			// 动画
			let toUid = 0
			let lastOp = GCache.Desk.getLastLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);
			if(lastOp) {
				toUid = lastOp.userId;
			}
			let data2 = {fromUid: param.userId, toUid: toUid, resConf: GJRes.Spine_ZHA_DAN, aniName: "animation"};
			EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGameHudong, data2);
		}

		// 牌型文字
		let typePicName = [
			"one_line",
			"double_line",
			"bomb3",
			"bomb4",
			"bomb5",
			"bomb6",
			"bomb7",
			"bomb8",
			"double_bomb",
			"510k_fake",
			"double_joker_small",
			"double_joker_big",
			"510k_1",
			"510k_2",
			"510k_3",
			"510k_4",
		]

		let picName = typePicName[cardType - GJConstant.CARD_TYPE.ONE_LINE];
		if(picName) {
			let res = {
				bundle: GamePackage.GAME_REMOTE,
				path: "image/paixing/" + picName + "/spriteFrame"
			}
			let data = {fromUid: param.userId, toUid: param.userId, resConf: res, 
				scale: v3(0.7, 0.7, 0.7), offset: v3(100, -18, 0)};
			EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGamePaixing, data);
		}
	}

	/**
	 * 显示出的牌
	 * @param param 
	 */
	_onShowSettleOutCard(param:{localSeatId:number, cards:number[]}){
		let [cards, ] = AiManager.getInstance().sortCards(param.cards);
		param.cards = cards;
		// 清除上次出牌
		this._removeOutCard(param.localSeatId);

		let cardsMap = [];
		if(param.cards) {
			// param.cards = GJPokerhHelper.SortCardsNew(param.cards);
			param.cards.forEach(card => {
				cardsMap.push(GJPokerhHelper.key2Local(card))
			})
		}
		if(!this.playerOutCardNodeList[param.localSeatId]) {
			this.playerOutCardNodeList[param.localSeatId] = new Node();
			this.playerOutCardNodeList[param.localSeatId].parent = this.node_OutCard;
		}

		//显示出的牌
		for (let i = 0; i < cardsMap.length; i++) {
			let node = this.getCardPrefab();
			let cardNode = instantiate(node);

			let comp = cardNode.getComponent(cardPrefabCtr)
			comp.cardMap = cardsMap[i];
			cardNode.scale = v3(0.5, 0.5, 0);

			this.playerOutCardNodeList[param.localSeatId].addChild(cardNode);
			this.setOutCardPos(cardNode, param.localSeatId, i, cardsMap.length);
		}
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_CHUPAI)
	}

	/**
	 * 删除出牌的牌节点信息
	 * @param seatId 
	 */
	private _removeOutCard(seatId?:number) {
		if(Utils.isNotNull(seatId)){
			console.log(`test========================_removeOutCard=====删除玩家${seatId}的出牌`)
			if(this.playerOutCardNodeList[seatId] && this.playerOutCardNodeList[seatId].isValid){
				this.playerOutCardNodeList[seatId].destroyAllChildren();
			}
		}else{
			console.log(`test========================_removeOutCard=====删除所有玩家的出牌`)
			// 删除所有玩家的出牌
			this.playerOutCardNodeList.forEach((cardNode, index) => {
				if(cardNode.isValid && cardNode.children.length > 0){
					cardNode.destroyAllChildren();
				}
			})
		}
	}
	
	/**
	 * 通知玩家开始出牌
	 * @param event 
	 * @param param 
	 */
	onUserPlayStart(event, param) {
		console.log("出牌----------通知玩家开始出牌======onUserPlayStart======>", param);
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.userId)// 当前出牌的座位id
		console.log("出牌----------通知玩家开始出牌--onUserPlayStart-当前操作的玩家座位号", param.seatId, "---本地位置：",seatId);
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
		// if(param.curSeatId != param.preSeatId){
				
			this._removeOutCard(seatId)
			let timeOutTime = param.time;
	
			let clockData = {
				seatId: seatId,
				countdown: timeOutTime
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData);
			
			if(seatId == 0) {
				EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI, param)
			}
		// }
	}

	/**
	 * 设置玩家的出牌位置
	 * @param node 
	 * @param seatId 
	 * @param index 
	 * @param total 
	 */
    setOutCardPos(node, seatId, index, total) {
		console.log("出牌节点====setOutCardPos==========显示出的牌数据>", seatId, index, total);
		let outPutPos = GJConstant.outPutCardPos;
		// 分两行，每行最多13个
		let height = 0;
		if(seatId != 0) {
			height = index < 13 ? 0 : -45;
			if(seatId == 2) {
				index = index >= 13 ? (index - 13) : index;
			}
			else {
				index = index >= 13 ? (index + 13 - total) : index;
			}
			total = total >= 13 ? 13 : total;
		}
		let pos = {
			[0]: v3(index * OutCardDistance - (total - 1) * OutCardDistance / 2, height ,0).add(outPutPos[0]),
			[1]: v3(index * OutCardDistance - (total - 1) * OutCardDistance, height ,0).add(outPutPos[1]),
			[2]: v3(index * OutCardDistance - (total - 1) * OutCardDistance, 0, height).add(outPutPos[2]),
			[3]: v3(index * OutCardDistance, height ,0).add(outPutPos[3]),
		}

		// 出牌入场动画
		let movePos = {
			[0]: v3(0, 0, 0),
			[1]: v3(-250, -50, 0),
			[2]: v3(250, 0, 0),
			[3]: v3(250, -50, 0),
		}
		node.position = v3(pos[seatId].add(v3(movePos[seatId]).multiplyScalar(-1)));

		let step = 5;
		let itemPos = v3(node.position);
		let moveDist = movePos[seatId];
		let symbol = moveDist.x > 0 ? 1 : -1;
		let factor = moveDist.y / Math.sqrt(Math.abs(moveDist.x));

		let keyFrames = [
			index * step,
		]
		keyFrames.push(keyFrames[0] + Math.abs(moveDist.x + (total - 1) * OutCardDistance * -symbol) / 2);
		keyFrames.push(keyFrames[0] + Math.abs(moveDist.x) / step);
		
		let points = [];
		for(let i = 0; i <= keyFrames[2]; ++i) {
			let x = 0, y = 0;
			if(i > keyFrames[0]) {
				if(i <= keyFrames[1]) {
					x = (i - keyFrames[0]) * step * symbol;
					y = factor * Math.sqrt((i - keyFrames[0]) * step);
				}
				else if(i <= keyFrames[2]) {
					x = (i - keyFrames[0]) * step * symbol;
					y = moveDist.y;
				}
				else {
					x = moveDist.x, y = moveDist.y;
				}
			}

			points.push({x: x, y : y});
		}

		let time = (60 + total*60)/1000;
		node.frameIndex = 0;
		tween({index: 0})
		.to(time, {index: points.length - 1}, {
			onUpdate : (object, ratio:number)=>{ // onUpdate 接受当前缓动的进度
				//@ts-ignore
				let index = Math.floor(object.index);
				if(index >= 0 && index < points.length) {
					if(node && node.isValid) {
						node.position = v3(points[index].x, points[index].y, 0).add(itemPos);
					}
				}
			}
		})
		.start();
	}


	start() {

	};

	outCards() {

	}


	/**接收到发牌消息*/
	onDealCard(event) {
		
		let dealCardNode = this.node.getChildByName("dealCardNode");
		this.getPreLoaderRes(GJRes.Prefab_DealCard.bundle, GJRes.Prefab_DealCard.path, Prefab, (node) => {
			dealCardNode.destroyAllChildren();
            dealCardNode.addChild(node);
			let comp = node.getComponent("dealCardsPrefabCtr");
			
			if(comp) {
				let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌
				comp.setData(handCardMap?.length, () => {
					EventManager.dispatch(GJEvent.GAME_FINISH_FAPAI);
				})
			}
		})
	}

	onReconnect(event, respData: Game.LoginRequest) {
		// let curRound = respData.roomInfo.curRound;

		// if(!curRound) {
		// 	return;
		// }

		// let lastPlay = curRound.lastPlay;
		// if(!lastPlay) {
		// 	return;
		// }

		// this.playerOutCard(event, lastPlay, true);
	}

	playOutCardEffect(cardType, card, sex, voiceType) {
		let cardEffect = null;
		let typeEffect = null;
		if(cardType == GJConstant.CARD_TYPE.SINGLE || 
			cardType == GJConstant.CARD_TYPE.DOUBLE
		) {
			let res = cardType == GJConstant.CARD_TYPE.SINGLE ? GJRes.Audio_Card_Single : GJRes.Audio_Card_Double;

			cardEffect = Utils.string_format(res.path, card[1], sex);
		}
		else if(cardType >= GJConstant.CARD_TYPE.ONE_LINE && cardType <= GJConstant.CARD_TYPE.HEARTWORK_510K) {
			let cardEffectList = [
				GJRes.Audio_Card_Single_Line,
				GJRes.Audio_Card_Double_Line,
				GJRes.Audio_Card_Bomb3,
				GJRes.Audio_Card_Bomb4,
				GJRes.Audio_Card_Bomb5,
				GJRes.Audio_Card_Bomb6,
				GJRes.Audio_Card_Bomb7,
				GJRes.Audio_Card_Bomb8,
				GJRes.Audio_Card_Double_Bomb,
				GJRes.Audio_Card_510kFake,
				GJRes.Audio_Card_Double_Joker,
				GJRes.Audio_Card_Double_Joker,
				GJRes.Audio_Card_510k1,
				GJRes.Audio_Card_510k2,
				GJRes.Audio_Card_510k3,
				GJRes.Audio_Card_510k4,
			]
			let res = cardEffectList[cardType - GJConstant.CARD_TYPE.ONE_LINE];
			cardEffect = Utils.string_format(res.path, sex);
			if(cardType >= GJConstant.CARD_TYPE.CARD3_BOMB && voiceType > 0) {
				if(voiceType > 4) {
					voiceType = 4;
				}
				cardEffect = Utils.string_format(GJRes.Audio_Straight_Bomb.path, voiceType, sex);
			}

			if(cardType == GJConstant.CARD_TYPE.ONE_LINE || 
				cardType == GJConstant.CARD_TYPE.DOUBLE_LINE
			) {
				typeEffect = GJRes.Audio_Card_Type_OneLine
			}
		}

		if(cardEffect) {
			EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Card_Single.bundle, path: cardEffect });
		}

		if(typeEffect) {
			EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, typeEffect);
		}
	}
}

