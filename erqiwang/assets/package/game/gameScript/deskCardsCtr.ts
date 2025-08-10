
import { Animation, AnimationClip, Layout, Node, Prefab, SpriteAtlas, Vec3, _decorator, instantiate, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { GameRes } from '../../base/config/GameRes';
import { NodePoolCache } from '../../base/framework/extend/NodePoolCache';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';

const { ccclass, menu, property } = _decorator;

const OutCardDistance = 35;
/**
 * Name = card
 * URL = db://assets/package/game/script/card.ts
 * Time = Fri May 13 2022 12:14:59 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

const OutCardScale = 0.6;

@ccclass('deskCardsCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/deskCardsCtr')
//批量创建、批量删除 指定删除 检查牌 滑动 （上下移动） 整理牌动画 排序 
export class card extends BaseComponent {

	@property(Animation)
	cardAnim: Animation = null!;

	@property(Node)
	handlerCardNode: Node = null!;

	@property(Node)
	kouDiNode: Node = null!;

	@property(Node)
	baoDiNode: Node = null!;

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

	//牌资源预制体
	_cardPrefab = null;
	//牌节点缓存
	_cardCacheKey = "HandlerCard";
	_cardCache = new NodePoolCache()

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
		this.addModelListener(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, this.showCenterCard);
		//清理显示牌
		this.addModelListener(DGZEvent.GAME_CLEAR_SHOWCARD, this.clearShowCard)
		//清理出的牌
		this.addModelListener(DGZEvent.GAME_CLEAR_OUTCARD, this.clearOutCard)
		//亮主显示牌
		this.addModelListener(DGZEvent.GAME_LIANGZHU_CARD, this.showLightMain)
		//有人出牌
		this.addModelListener(DGZEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard)
		//初始化牌桌
		this.addModelListener(DGZEvent.GAME_INIT_DESK, this.clearDesk);

		//保存出牌对象记录
		this.addModelListener(DGZEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this.saveHandCardRecord);

		//预加载牌的图片资源
		this.addModelListener(DGZEvent.GAME_PRELOAD_CARD, this.preLoadRes)
		//重连时预加载资源
		this.addModelListener(DGZEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//扣底情况
		this.addModelListener(DGZEvent.GAME_KOUDI_STATUS, this.showKouDiStatus);

        //开始发牌
        this.addModelListener(DGZEvent.GAME_START_FAPAI, this.onDealCard);

	}
	//预加载
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		if (event) {
			resLoader.preload(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, SpriteAtlas);
			//牌类预制体
			this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab);
			//出牌动画
			let num = [1, 2, 3];
			let name = ["bottomOutCard", "leftOutCard", "rightOutCard", "topOutCard"];
			name.forEach((value) => {
				num.forEach((index) => {
					let key = `${value}_${index}`;
					this.getPreLoaderRes(GameRes.AniConf[key].bundle, GameRes.AniConf[key].path, AnimationClip);
				})
			})
		}
	}

	/**接收到发牌消息*/
	onDealCard(event, isFast = false) {
		if(!isFast) {
			let dealCardNode = this.node.getChildByName("dealCardNode");
			this.getPreLoaderRes(DGZRes.Prefab_DealCard.bundle, DGZRes.Prefab_DealCard.path, Prefab, (node) => {
				dealCardNode.destroyAllChildren();
				dealCardNode.addChild(node);
				let comp = node.getComponent("dealCardsPrefabCtr");
				
				if(comp) {
					let handCardMap = GCache.Desk.originalCardsMap;  //手牌
					comp.setData(handCardMap?.length, () => {
						EventManager.dispatch(DGZEvent.GAME_FINISH_FAPAI);
					})
				}
			})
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
		EventManager.dispatch(DGZEvent.GAME_RESET_HAND_CARD);

		for (let card of this.node_OutCard.children) {
			card.destroy();
		}
		this.baoDiNode.active = false;
		this.kouDiNode.active = false;
		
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
		this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (res) => {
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
		layout.spacingX = 0 - (198 * OutCardScale / 2);
		for (let i = 0; i < len; i++) {
			let node = instantiate(this.getCardPrefab());
			node.scale = new Vec3(OutCardScale, OutCardScale, 1);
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

	//播放出牌动画
	showOutCardAnim(cardsMap, seatid: number) {
		let mainColor = GCache.Desk.mainColor;
		let bankerLevel = GCache.Desk.bankerLevel;
		let len: number = cardsMap.length;
		let a = "";
		let b = "";
		switch (seatid) {
			case 0:
				a = "bottomOutCard"
				break;
			case 1:
				a = "rightOutCard"
				break;
			case 2:
				a = "topOutCard"
				break;
			case 3:
				a = "leftOutCard"
				break;
			default:
				break;
		}
		if (len == 1) { //单张时仅主牌显示出牌动画
			for (let i = 0; i < len; i++) {
				if (cardsMap[0][0] == mainColor || cardsMap[0][1] == 2 || cardsMap[0][0] == 5 || cardsMap[0][1] == bankerLevel) {
					b = "_1";
				}
			}
		} else if (len > 1) {
			if (DGZPokerhHelper.isAllSame(cardsMap)) {
				if (cardsMap[0][0] == mainColor || cardsMap[0][1] == 2 || cardsMap[0][0] == 5 || cardsMap[0][1] == bankerLevel) {
					b = "_2"
				}
			}

		}

		if (b == "") {
			return;
		}
		let animName = a + b;
		let pos = {
			[0]: new Vec3(0, -100, 0),
			[1]: new Vec3(300, 150, 0),
			[2]: new Vec3(0, 150, 0),
			[3]: new Vec3(-300, 150, 0),
		}
		this.getPreLoaderRes(GameRes.AniConf[animName].bundle, GameRes.AniConf[animName].path, AnimationClip, (res) => {
			this.cardAnim.defaultClip = res;

		})
		this.cardAnim.node.position = pos[seatid];
		this.cardAnim.node.active = true;
		this.cardAnim.play();
		this.cardAnim.on(Animation.EventType.FINISHED, () => {
			this.cardAnim.node.active = false;
		})

	}

	//清理出的牌
	clearOutCard() {
		let childMaps = this.node_OutCard.children
		if (childMaps && childMaps?.length > 0) {
			for (let i = 0; i < childMaps.length; i++) {
				let child = childMaps[i];
				child.destroy();
			}
		}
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
	showCardsAnim(cardsMap, seatid) {
		let lastOutCardData = GCache.Desk.getLastOutCardData();
		let lastOutCardMaps = Utils.table_verify(lastOutCardData[0]);
		let roundnum = lastOutCardData.length;
		//当前首轮出牌
		let currowFirstOutCards = Utils.nullToDefault(lastOutCardMaps["cardsMap"], null);
		let mainColor = GCache.Desk.mainColor;
		let bankerLevel = GCache.Desk.bankerLevel;          //主花色
		let pos = {
			[0]: new Vec3(0, -60, 0),
			[1]: new Vec3(200, 60, 0),
			[2]: new Vec3(0, 120, 0),
			[3]: new Vec3(-200, 60, 0)
		}

		let isShowGunzi = false
		let len = cardsMap.length



		let isCanSha = false;
		if (roundnum > 1 && currowFirstOutCards) {
			if (currowFirstOutCards[0][0] != mainColor && currowFirstOutCards[0][1] != 2 && currowFirstOutCards[0][0] != 5 && currowFirstOutCards[0][1] != 7) {
				if (len > 1) {
					if (DGZPokerhHelper.isAllSame(cardsMap)) {
						if (cardsMap[0][0] == mainColor || cardsMap[0][1] == 2 || cardsMap[0][0] == 5 || cardsMap[0][1] == 7) {
							isCanSha = true;
						} else {
						}
					}
				} else {
					if (cardsMap[0][0] == mainColor || cardsMap[0][1] == 2 || cardsMap[0][0] == 5 || cardsMap[0][1] == 7) {
						isCanSha = true;
					} else {
					}
				}
			}
		}
		if (roundnum == 1 && currowFirstOutCards) {
			this.zidanAniPos = pos[seatid];
		}

		// 播放拖拉机动画
		let cardInfo = DGZPokerhHelper.getCardType(cardsMap, mainColor);
		if(cardInfo.cardType == DGZConstant.Card_Type.TuoLaJi) {
			let data = {fromSeatId: seatid, resConf: DGZRes.Picture_TuoLaJi, 
				scale: v3(1, 1, 1), offset: v3(90, -48, 0)};
			EventManager.dispatch(DGZEvent.VIEW_DESK_ANI_PLAY, DGZConstant.AnimNormal.PlayGamePaixing, data);
		}
		else if (isCanSha == true) {
			//动画——杀
			let data = {fromSeatId: seatid, resConf: DGZRes.Picture_Sha, 
				scale: v3(1, 1, 1), offset: v3(90, -48, 0)};
			EventManager.dispatch(DGZEvent.VIEW_DESK_ANI_PLAY, DGZConstant.AnimNormal.PlayGamePaixing, data);

			//动画——杀
			// EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, DGZConstant.ANI_TYPE.PLAYER_SHA, pos[seatid]);
			// //动画——子弹
			// EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, DGZConstant.ANI_TYPE.ANI_ZIDAN, this.zidanAniPos);
			//音效:杀
			// EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Card_Sha);

			//播放音效
			// let sexType = "M";
			// let palyerObj = GCache.Desk.getPlayerByLocalSeatID(seatid)
			// if (palyerObj) {
			// 	let sex = palyerObj.Player.sex;
			// 	sexType = sex == 2? "W" : "M";   
			// }
			// let effectPath = Utils.string_format(DGZRes.Audio_Card_Sha.path, sexType);
			// EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle:DGZRes.Audio_Card_Sha.bundle, path: effectPath });
		}

		// for (let i = 0; i < len; i++) {
		// 	if (len == 3 && !isShowGunzi && !isCanSha) {
		// 		if (cardsMap[0] == cardsMap[1] && cardsMap[1] == cardsMap[2]) {

		// 			//动画——滚子
		// 			EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, DGZConstant.ANI_TYPE.GMAE_GUNZI, pos[seatid]);
		// 			//音效:滚子
		// 			EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Card_GunZi);

		// 			isShowGunzi = true;
		// 		}
		// 	}
		// }
	}

	//有人出牌
	playerOutCard(event, param) {
		this.print(param.cardsMap);

		if (this.node_ShowCard.children.length != 0) {
			for (let node of this.node_ShowCard.children) {
				node.destroy();
			}
		}

		let isCurrentCardMax = false;
		let isThrow = param.isThrow;
		let seatid = param.seatid;
		let cardsMap = param.cardsMap;
		let lastOutCardData = GCache.Desk.getLastOutCardData();
		let lastLastOutCardData = GCache.Desk.getLastLastOutCardData();
		if (lastLastOutCardData.length == DGZConstant.DgzPlayerMaxNum && lastOutCardData.length == 1) {
			this.clearOutCard();
			isCurrentCardMax = true;
		}

		// // 播放调主语音
		// if (lastOutCardData.length == 1) {
		// 	let card = cardsMap[0];
		// 	if(card && (DGZPokerhHelper.isCommonZhu(card) || card[0] == GCache.Desk.mainColor || card[1] == GCache.Desk.bankerLevel)) {
		// 		let effect = DGZRes.Audio_Card_Tempt_Main_M;
		// 		let player = GCache.Desk.getPlayerByMID(param.mid).Player
		// 		if(player.sex == 2) {
		// 			effect = DGZRes.Audio_Card_Tempt_Main_W;
		// 		}
		// 		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, effect);
		// 	}
		// }

		//隐藏闹钟
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_HIDE);

		this.showOutCardAnim(cardsMap, seatid);
		this.showCardsAnim(cardsMap, seatid)

		let musicEffect = DGZRes.Audio_Card_Sha;//音效:杀

		//清理手牌
		if (seatid == 0) {
			//整理刷新手牌
			EventManager.dispatch(DGZEvent.GAME_REFRESH_HAND_CARDS, cardsMap, this.sendChoiceCardRecord, true);
		}
		//显示出的牌
		for (let i = 0; i < cardsMap.length; i++) {
			let node = this.getCardPrefab();
			let cardNode = instantiate(node);

			let comp = cardNode.getComponent(cardPrefabCtr)
			comp.cardMap = cardsMap[i];
			cardNode.scale = new Vec3(OutCardScale, OutCardScale, 0);

			// 显示牌的大字
			if(param.isAddMax && i == cardsMap.length - 1) {
				// 显示之前，把其他的大字去掉
				let cardsNode = this.node_OutCard.children;
				cardsNode.forEach(cardNode => {
					let cardComp = cardNode.getComponent(cardPrefabCtr);
					if(cardComp) {
						cardComp.setOutputMaxVisible(false);
					}
				})

				comp.setOutputMaxVisible(true);
			}

			this.node_OutCard.addChild(cardNode);
			comp.updateMainCardEnable = true;
			this.setOutCardPos(cardNode, seatid, i, cardsMap.length);
		}
		// let firstCard = cardsMap[0];
		// 大王或者A，播放摔牌音效
		// if((firstCard[0] == DGZConstant.CardColor.JokerKing && firstCard[1] == 2) || 
		// (firstCard[0] != DGZConstant.CardColor.JokerKing && firstCard[1] == 14))
		// {
		// 	isThrow = true;
		// }

		//音效
		// if (!isThrow) {
			musicEffect = DGZRes.Audio_Smash_Card;
		// } else {
		// 	musicEffect = DGZRes.Audio_Throw_Card;
		// }
		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, musicEffect);
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];
		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_CHUPAI)
	}


	setOutCardPos(node, seatId, index, total) {
		console.log("出牌节点====setOutCardPos==========显示出的牌数据>", seatId, index, total);
		let outPutPos = DGZConstant.outPutCardPos;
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
			[2]: v3(index * OutCardDistance, height, 0).add(outPutPos[2]),
		}

		// 出牌入场动画
		let movePos = {
			[0]: v3(0, 0, 0),
			[1]: v3(-250, -50, 0),
			[2]: v3(250, -50, 0),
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


	//亮主操作
	showLightMain(event, param, isSys = false, respData?) {
		this.isliangzhu = true;
		let seatid = param.seat;
		if (isSys == true) {
			let cards = respData["cards"];
			let cardsMap = {};
			for (let index = 0; index < cards.length; index++) {
				let ServersCardKey = cards[index];
				cardsMap[index] = (DGZPokerhHelper.key2Local(ServersCardKey))
			}
			for (let i in cardsMap) {
				this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (node) => {
					let comp = node.getComponent(cardPrefabCtr)
					comp.isCanClick = false;
					comp.cardMap = cardsMap[i];
					this.node_OutCard.addChild(node);
					comp.updateMainCardEnable = false;
					node.scale = new Vec3(OutCardScale, OutCardScale, 0);
					this.setNodePos(node, i, 0);
					this._lightCard.push(node);
				})
			}
			return;
		}

		for (let i = 0; i < param.mapArray.length; i++) {
			let cardNode = this._cardCache.get(this._cardCacheKey)
			if (!cardNode) {
				cardNode = instantiate(this.getCardPrefab());
				this.addlightMainCard(cardNode, seatid, param.mapArray[i], false, i)

			} else {
				this.addlightMainCard(cardNode, seatid, param.mapArray[i], true, i)
			}
		}
		//手牌排序
		EventManager.dispatch(DGZEvent.GAME_SORT_HAND_CARD);
	}
	//添加亮主牌
	addlightMainCard(node, seatid, mapArray, isOnloadCache = false, i) {

		let comp = node.getComponent(cardPrefabCtr)
		comp.cardMap = mapArray;
		node.scale = new Vec3(OutCardScale, OutCardScale, OutCardScale);
		this.node_OutCard.addChild(node);
		this.setNodePos(node, seatid, i);
		this._lightCard.push(node);
		if (isOnloadCache) {
			comp.onLoad()

		}
	}
	//移除亮主牌
	removelightMainCard(event, param) {
		if (this._lightCard.length <= 0) {
			return;
		}
		//移除
		for (let card of this._lightCard) {
			card.destroy();
		}

	}


	//根据座位号显示亮主的牌
	setNodePos(node, seatid, i) {
		let pos = {
			[0]: new Vec3(0 + i * 30, -2, 0),
			[1]: new Vec3(300 + i * 30, 80, 0),
			[2]: new Vec3(0 + i * 30, 250, 0),
			[3]: new Vec3(-300 + i * 30, 80, 0)
		}
		node.position = pos[seatid];
	}

	showKouDiStatus(event, param) {
		let placeBaseSide = param.winBase; //扣底方(1 --成功， 0 -- 失败)
		
		let effectRes = DGZRes.Audio_BaoZhu_Success;
		let node = this.baoDiNode;
		if(placeBaseSide == 0) {
			node = this.kouDiNode;
			effectRes = DGZRes.Audio_BaoZhu_Lose
		}

		let cardNum = this.node_OutCard.children.length;
		cardNum = Math.floor(cardNum / 4);

		// node.parent = this.node_OutCard;
		node.active = true;
		// this.setOutCardPos(node, placeBaseSeatId, (cardNum - 1) / 2);
		
		node.scale = v3(2, 2, 2);
		tween(node)
		.to(0.15, {scale: v3(0.85, 0.85, 0.85)})
		.to(0.05, {scale: v3(1, 1, 1)})
		.start()

		//播放音效
		let sexType = "M";
		let palyerObj = GCache.Desk.getPlayerByLocalSeatID(GCache.Desk.bankerLocalSeatID)
		if (palyerObj) {
			let sex = palyerObj.Player.sex;
			sexType = sex == 2? "W" : "M";   
		}
		let effectPath = Utils.string_format(effectRes.path, sexType);
		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, { bundle: effectRes.bundle, path: effectPath });
	}

	start() {

	};

	//销毁
	onDestroy() {

	};

	outCards() {

	}

}

