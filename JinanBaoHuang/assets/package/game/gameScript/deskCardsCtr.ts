
import { Animation, Layout, Node, Prefab, SpriteAtlas, _decorator, instantiate, isValid, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GamePackage } from '../../base/config/GameRes';
import { NodePoolCache } from '../../base/framework/extend/NodePoolCache';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';
import { BHPokerhHelper } from './common/BHPokerhHelper';
import { BHRes } from './common/BHRes';
import { Common } from './common/idl/Common';
import { Game } from './common/idl/Game';
import { dealCardsPrefabCtr } from './dealCardsPrefabCtr';
import { outCardDecoratePrefabCtr } from './outCardDecoratePrefabCtr';

const { ccclass, menu, property } = _decorator;

/**
 * Name = card
 * URL = db://assets/package/game/script/card.ts
 * Time = Fri May 13 2022 12:14:59 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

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

	// 压手节点列表
	playerLeftCardNodeList: Node[] = [];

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

	//初始化模块事件
	onInitModuleEvent() {
		//屏幕中间显示牌
		this.addModelListener(BHEvent.GAME_PLACE_SHOW_CENTER_CARD, this.showCenterCard);
		//清理显示牌
		this.addModelListener(BHEvent.GAME_CLEAR_SHOWCARD, this.clearShowCard)
		//清理显示牌
		this.addModelListener(BHEvent.GAME_USER_PLAY_START, this.onUserPlayStart);
		//清理出的牌
		this.addModelListener(BHEvent.GAME_CLEAR_OUTCARD, this.clearOutCard)
		//有人出牌
		this.addModelListener(BHEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard)
		//初始化牌桌
		this.addModelListener(BHEvent.GAME_INIT_DESK, this.clearDesk);

		//保存出牌对象记录
		this.addModelListener(BHEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this.saveHandCardRecord);

		//预加载牌的图片资源
		this.addModelListener(BHEvent.GAME_PRELOAD_CARD, this.preLoadRes)
		//重连时预加载资源
		this.addModelListener(BHEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);

        //开始发牌
        this.addModelListener(BHEvent.GAME_START_FAPAI, this.onDealCard);
        //显示出牌着火
        this.addModelListener(BHEvent.GAME_SHOW_OUT_CARD_FIRE, this.onShowOutCardFireAnim);
        //显示出牌着火
        this.addModelListener(BHEvent.GAME_REMOVE_OUT_CARD_FIRE, this.onRemoveFireAnim);
		//网络重连
		this.addModelListener(BHEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//结算显示压手牌
		this.addModelListener(BHEvent.GAME_OVER_SHOW_LEFT_CARDS, this.onGameOverShowLeftCards);

		//房间状态有改变
		this.addModelListener(AppEvent.GAME_ROOM_STATE_CHANGE, this.receiveRoomStateChange)

	}
	//预加载
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		if (event) {
			resLoader.preload(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, SpriteAtlas);
			//牌类预制体
			this.getPreLoaderRes(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, Prefab);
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
		//重置手牌
		EventManager.dispatch(BHEvent.GAME_RESET_HAND_CARD);

		for (let card of this.node_OutCard.children) {
			card.destroy();
		}
		this.playerOutCardNodeList = [];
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
		this.getPreLoaderRes(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, Prefab, (res) => {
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
			let comp = node.getComponent(cardPrefabCtr)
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
		this.playerOutCardNodeList.forEach(cardNode => {
			if(cardNode.isValid) {
				cardNode.removeAllChildren();
			}
		})

		EventManager.dispatch(BHEvent.PLAYER_OUT_CARD_STATUS_CHANGE, 0, BHConstant.UseOutCardStatus.STATUS_NO);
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
	playerOutCard(event, param: Common.PlayInfo, isReconnect = false) {

		// this.clearOutCard();

		
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid)
		// 清除上次出牌
		if(this.playerOutCardNodeList[seatId] && isValid(this.playerOutCardNodeList[seatId])) {
			this.playerOutCardNodeList[seatId].removeAllChildren();
		}
		
		let cardList = param.opdata;
		BHPokerhHelper.SortCardsNew(cardList);
		let cardsMap = BHPokerhHelper.key2LocalList(cardList);
		
		//隐藏闹钟
		// EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_HIDE);

		//清理手牌
		if (seatId == 0) {
			//整理刷新手牌
			EventManager.dispatch(BHEvent.GAME_REFRESH_HAND_CARDS, cardsMap, this.sendChoiceCardRecord, true);
		}
		if(!this.playerOutCardNodeList[seatId]) {
			this.playerOutCardNodeList[seatId] = new Node();
			this.playerOutCardNodeList[seatId].parent = this.node_OutCard;
		}

		let sexStr = "M";
		let player = PlayerMgr.getInstance().findPlayerWithUserId(param.uid);
		if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
			sexStr = "W";
		}

		//显示出的牌
            let cardValue = 0;
            let cardNum = 0;
		for (let i = 0; i < cardList.length; i++) {
			let node = this.getCardPrefab();
			let cardNode = instantiate(node);

			let comp = cardNode.getComponent(cardPrefabCtr)
			let cardMap = BHPokerhHelper.key2Local(cardList[i]);
			comp.cardMap = cardMap;
			cardNode.scale = v3(0.5, 0.5, 0);

			// 检查是否有保子牌
			if(RoomMgr.getInstance().roomInfo.guardType != BHConstant.PlayGuardOPCode.GUARD_OP_OPEN) {
				if(cardMap[2] == BHConstant.BHCardMainType.Guard) {
					EventManager.dispatch(BHEvent.GAME_UPDATE_USER_ROLE, param.uid, BHConstant.PLAYER_ROLE_TYPE.GUARD);
				}
			}
			
			// 显示炸弹
			let roomCfg = RoomMgr.getInstance().roomCfg;
			if(roomCfg && roomCfg.bombFlag != -1) {
				if(cardMap[0] < 5 && cardMap[1] < 16) {
					if(cardValue == cardList[i]) {
						cardNum += 1;
						if(cardNum == 4) {
							comp.setBombVisible(true);
							for(let bombIndex = 0; bombIndex < 3; ++bombIndex) {
                                let bombNode = this.playerOutCardNodeList[seatId].children[i - 3 + bombIndex];
                                let bombComp = bombNode.getComponent(cardPrefabCtr);
                                bombComp.setBombVisible(true);
                            }
							
							EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes["Audio_Bomb_"+ sexStr]);

							RoomMgr.getInstance().addMultiple(BHConstant.MULTIPLE_TYPE.Bomb);
							
							EventManager.dispatch(BHEvent.GAME_MULTIPLE_TIMES_CHANGE);
						}
					}
					else {
						cardValue = cardList[i];
						cardNum = 1;
					}
				}
			}

			this.playerOutCardNodeList[seatId].addChild(cardNode);
			this.setOutCardPos(cardNode, seatId, i, cardList.length);

			// 个数
			if(i  == cardList.length - 1) {
				let cardNum = cardsMap.length;

				if(cardNum >= BHConstant.BHOutCardShowNum) {
					this.getPreLoaderRes(BHRes.Prefab_OutCardDecorate.bundle, BHRes.Prefab_OutCardDecorate.path, Prefab, (res) => {
						res.parent = cardNode;

						res.getComponent(outCardDecoratePrefabCtr).setInfo(cardNum);
					})
				}
				if(!isReconnect) {
					// 玩家状态文字
						this._goujiTimes = 0;
	
						let audioPath = this.getAudioEffectStrByTypeAndSex(param, sexStr);
	
						if(audioPath != "") {
							EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, 
								{
									bundle: GamePackage.GAME_REMOTE,
									path: audioPath,
								}
							);
						}
				}
			}
		}
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];
		EventManager.dispatch(BHEvent.GAME_OPTION_HIDE, BHConstant.OPT_STATE.FINISH_CHUPAI)

		// 玩家出牌状态修改
		if(param.opcode & BHConstant.PlayCardOPCode.PLAY_OP_PASS){
			EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes["Audio_Pass"+ sexStr]);
			EventManager.dispatch(BHEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, BHConstant.UseOutCardStatus.STATUS_PASS);
		}
		else {
			EventManager.dispatch(BHEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, BHConstant.UseOutCardStatus.STATUS_NO);
		}
	}

	getAudioEffectStrByTypeAndSex(data: Common.PlayInfo,sexStr) {
		let len = data.opdata.length;
		if (len > 5){
			len = 6;
		}

		let audioEffect = "";
		let cardsMap = [];
		data.opdata = BHPokerhHelper.SortCardsNew(data.opdata);
		cardsMap = BHPokerhHelper.key2LocalList(data.opdata);

		let minValue = cardsMap[cardsMap.length - 1][1];
		let maxValue = cardsMap[0][1];

		if(BHPokerhHelper.checkIsBomb(cardsMap)) {
			return BHRes["Audio_Bomb_" + sexStr].path;
		}

		if(maxValue == 18) {
			audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[6]].path
			audioEffect += sexStr;
		}
		else if(maxValue == 17 && minValue == 16) {
			audioEffect = BHRes["AudioCardHuDX"].path
			audioEffect += sexStr;
		}
		else if(maxValue == 17) {
			if(len > 2) {
				let isDx = this.isDx(cardsMap);
				if(isDx)  {
					audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[2]].path;
					audioEffect += minValue.toString() + sexStr;
					return audioEffect;
				}
			}
			if(maxValue == minValue) {
				if(len == 1) {
					audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[5]].path
					audioEffect += sexStr;
				}
				else {
					audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[5]].path;
					audioEffect += len.toString() + sexStr;
				}
			}
			else {
				audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[1]].path;
				audioEffect += minValue.toString() + sexStr;
			}
			
		}
		else if(maxValue == 16) {
			if(maxValue == minValue) {
				audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[4]].path;
				audioEffect += len.toString() + sexStr;
			}
			else {
				audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARDTYPE[3]].path;
				audioEffect += minValue.toString() + sexStr;
			}
			
		}
		else {
			audioEffect = BHRes["Audio_Card_" + BHConstant.AUDIO_CARD[len]].path;
			audioEffect += minValue.toString() + sexStr;
		}
		return audioEffect;
	}


	setOutCardPos(node, seatId, index, total) {
		let outPutPos = BHConstant.outPutCardPos;
		let pos = {
			[0]: v3(index * 30, 0 ,0).add(outPutPos[0]),
			[1]: v3(index * 30 - (total - 1) * 30, 0 ,0).add(outPutPos[1]),
			[2]: v3(index * 30 - (total - 1) * 30, 0 ,0).add(outPutPos[2]),
			// [3]: v3(index * 30, 0 ,0).add(outPutPos[3]),
			[3]: v3(index * 30, 0 ,0).add(outPutPos[3]),
			[4]: v3(index * 30, 0 ,0).add(outPutPos[4]),
		}

		// 出牌入场动画
		let movePos = {
			[0]: v3(0, 0, 0),
			[1]: v3(-250, 0, 0),
			[2]: v3(-250, 0, 0),
			// [3]: v3(250, 0, 0),
			[3]: v3(250, 0, 0),
			[4]: v3(250, 0, 0),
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
		keyFrames.push(keyFrames[0] + Math.abs(moveDist.x + (total - 1) * 30 * -symbol) / 2);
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

	onUserPlayStart(event, param: Common.PlayInfo) {
		if(param.isNew) {
			this.clearOutCard();
		}

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid)

		if(this.playerOutCardNodeList[seatId] && this.playerOutCardNodeList[seatId].isValid) {
			this.playerOutCardNodeList[seatId].removeAllChildren();
		}

		if(seatId == 0) {
			EventManager.dispatch(BHEvent.GAME_OPTION_SHOW, BHConstant.OPT_STATE.START_CHUPAI, param)
		}
		else {
		
			let clockData = {
				seatId: seatId,
				countdown: param.countdown
			}
			EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		}

		// 玩家出牌状态修改
		EventManager.dispatch(BHEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, BHConstant.UseOutCardStatus.STATUS_NO);
		
	}

	/**接收到发牌消息*/
	onDealCard(event) {
		let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌

		let dealCardNode = this.node.getChildByName("dealCardNode");
		this.getPreLoaderRes(BHRes.Prefab_DealCard.bundle, BHRes.Prefab_DealCard.path, Prefab, (node) => {
			node.parent = dealCardNode;
			let comp = node.getComponent(dealCardsPrefabCtr);
			
			if(comp) {
				comp.setData(handCardMap.length, () => {
					EventManager.dispatch(BHEvent.GAME_FINISH_FAPAI);
				})
			}
		})
	}

	onShowOutCardFireAnim(event, seatId) {
		if(this.playerOutCardNodeList[seatId]) {
			let cardList = this.playerOutCardNodeList[seatId].children;

			cardList.forEach(cardNode => {
				if(!cardNode.getChildByName("fire")) {
					let resConf = BHRes.Spine_CardFireAnim
					let cb = (err, data) => {
						if (!err){
							let rankAnim = SpineAniUtils.createSpineNode(cardNode, data, "5huoqiu", 0, true)
							rankAnim.scale = v3(1.954, 1.954, 1.954)
							rankAnim.name = "fire";
						}
					}
					SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb)
				}
			})
		}
	}

	onRemoveFireAnim(event, seatId) {
		if(this.playerOutCardNodeList[seatId]) {
			let cardList = this.playerOutCardNodeList[seatId].children;

			cardList.forEach(cardNode => {
				let fireNode = cardNode.getChildByName("fire");
				if(fireNode) {
					cardNode.removeChild(fireNode);
				}
			})
		}
	}

	onReconnect(event, respData: Common.RoomInfo) {
		let curRound = respData.last;

		if(!curRound) {
			return;
		}

		let lastPlay = curRound;
		if(!lastPlay) {
			return;
		}

		this.playerOutCard(event, lastPlay, true);
	}

	onGameOverShowLeftCards(event, respData: Game.GameResult) {
		this.clearOutCard();

		for(let index = 0; index < respData.results.length; ++index) {
			let result = respData.results[index];
			if(result.leftCards.length == 0) {
				continue;
			}
			let seatId = index;
			// 清除上次出牌
			if(this.playerLeftCardNodeList[seatId] && isValid(this.playerLeftCardNodeList[seatId])) {
				this.playerLeftCardNodeList[seatId].removeAllChildren();
			}
			
			BHPokerhHelper.SortCardsNew(result.leftCards);
			let cardsMap = BHPokerhHelper.key2LocalList(result.leftCards);
			if(!this.playerLeftCardNodeList[seatId]) {
				this.playerLeftCardNodeList[seatId] = new Node();
				this.playerLeftCardNodeList[seatId].parent = this.node;
			}

			//显示出的牌
			let cardDistX = 20;
			let maxNum = BHConstant.gameOverLeftCardMaxNum;
			let rowCount = cardsMap.length;
			if(cardsMap.length > maxNum * 2) {
				rowCount = Math.floor((cardsMap.length - 1) / 3) + 1;
			}
			else if(cardsMap.length > maxNum) {
				rowCount = Math.floor((cardsMap.length - 1) / 2) + 1;
			}
			let leftPos = BHConstant.gameOverLeftCardPos[seatId];
			this.playerLeftCardNodeList[seatId].setPosition(leftPos);

			for (let i = 0; i < cardsMap.length; i++) {
				
				let node = this.getCardPrefab();
				let cardNode = instantiate(node);
	
				let comp = cardNode.getComponent(cardPrefabCtr)
				comp.cardMap = cardsMap[i];
				cardNode.scale = v3(0.5, 0.5, 0);
	
				this.playerLeftCardNodeList[seatId].addChild(cardNode);
				
				// 设置位置
				let x = 0;
				let y = 0;
				if(cardsMap.length > maxNum * 2) {
					if(i >= cardsMap.length - rowCount) {
						x = (i - cardsMap.length + rowCount) * cardDistX;
						y = -30;
					}
					else if(i >= cardsMap.length - rowCount * 2) {
						x = (i - cardsMap.length + rowCount * 2) * cardDistX;
						y = 0;
					}
					else {
						x = i * cardDistX;
						y = 30;
					}
				}
				else if(cardsMap.length > maxNum) {
					if(i >= cardsMap.length - rowCount) {
						x = (i - cardsMap.length + rowCount) * cardDistX;
						y = 0;
					}
					else {
						x = i * cardDistX;
						y = 30;
					}
				}
				else {
					x = i * cardDistX;
					y = 0;
				}
				x -= (rowCount - 1) / 2 * cardDistX;
				// 自己的话，只显示一行
				if(seatId == 0) {
					x = i * cardDistX - (cardsMap.length - 1) / 2 * cardDistX;
					y = 50;
				}

				cardNode.position = v3(x, y, 0);
			}
		}
	}
	/** 房间状态改变 */
	protected receiveRoomStateChange(event = null, currowRoomState, param = null) {
		if(currowRoomState < GConstants.GameRoomState.STATUS_GAMEOVER) {
			this.playerLeftCardNodeList.forEach(node => {
				node.removeFromParent();
			});
			this.playerLeftCardNodeList = [];
		}
	}

	isDx(cardsMap) {
		let isD = false;
		let isX = false;
		cardsMap.forEach(card => {
			if(card[1] == 17) {
				isD = true;
			}
			if(card[1] == 16) {
				isX = true;
			}
		})

		if(isD && isX) {
			return true;
		}

		return false;
	}
}

