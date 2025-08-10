
import { Animation, Layers, Layout, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, instantiate, isValid, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { SPINE_ANI_TYPE } from '../../base/config/GameRes';
import { NodePoolCache } from '../../base/framework/extend/NodePoolCache';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { AiManager } from './common/ai/AiManager';
import { Common } from './common/idl/Common';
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

	//初始化模块事件
	onInitModuleEvent() {
		//屏幕中间显示牌
		this.addModelListener(GJEvent.GAME_PLACE_SHOW_CENTER_CARD, this.showCenterCard);
		//清理显示牌
		this.addModelListener(GJEvent.GAME_CLEAR_SHOWCARD, this.clearShowCard)
		//清理显示牌
		this.addModelListener(GJEvent.GAME_USER_PLAY_START, this.onUserPlayStart);
		//清理出的牌
		this.addModelListener(GJEvent.GAME_CLEAR_OUTCARD, this.clearOutCard)
		//有人出牌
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
        //显示出牌着火
        this.addModelListener(GJEvent.GAME_SHOW_OUT_CARD_FIRE, this.onShowOutCardFireAnim);
        //显示出牌着火
        this.addModelListener(GJEvent.GAME_REMOVE_OUT_CARD_FIRE, this.onRemoveFireAnim);
		//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
        
        this.addModelListener(GJEvent.GAME_OVER_SHOW_LEFT_CARDS, this.onGameOver)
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
			//出牌动画
			// let num = [1, 2, 3];
			// let name = ["bottomOutCard", "leftOutCard", "rightOutCard", "topOutCard"];
			// name.forEach((value) => {
			// 	num.forEach((index) => {
			// 		let key = `${value}_${index}`;
			// 		this.getPreLoaderRes(GameRes.AniConf[key].bundle, GameRes.AniConf[key].path, AnimationClip);
			// 	})
			// })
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
		EventManager.dispatch(GJEvent.GAME_RESET_HAND_CARD);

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
		this.playerOutCardNodeList.forEach(cardNode => {
			if(cardNode.isValid) {
				cardNode.removeAllChildren();
			}
		})

		EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, 0, GJConstant.UseOutCardStatus.STATUS_NO);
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
		
		let cardsMap = [];
		param.cards = GJPokerhHelper.SortCardsNew(param.cards);
		param.cards.forEach(card => {
			cardsMap.push(GJPokerhHelper.key2Local(card))
		})
		// let lastOutCardData = GCache.Desk.getLastOutCardData();
		// let lastLastOutCardData = GCache.Desk.getLastLastOutCardData();
		// if (lastLastOutCardData.length == GJConstant.GjPlayerMaxNum && lastOutCardData.length == 1) {
		// 	this.clearOutCard();
		// }
		//隐藏闹钟
		EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		// this.showOutCardAnim(cardsMap, seatId);
		// this.showCardsAnim(cardsMap, seatId)

		// let musicEffect = GJRes.Audio_Card_Sha;//音效:杀
		let sexType = "M";
            //播放音效
		let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(param.uid);
		if (palyerObj) {
			let sex = palyerObj.gameUserInfo.sex;
			sexType = sex == 2? "W" : "M";   
		}

        if (param.opcode == GJConstant.PlayCardOPCode.PLAY_OP_CALL) {
            AiManager.getInstance().resetTips();

			let cardAudio = this.getAudioEffectStrByTypeAndSex(param, sexType);
			if(cardAudio && GJRes[cardAudio]) {
				let res = GJRes[cardAudio];
				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, res);
			}

			let audio = this.getAudioEffectStrByType(param);
			if(audio && GJRes[audio]) {
				let res = GJRes[audio];
				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, res);
			}

			// 播放动画
			let animType = "";
			if(param.type == GJConstant.CARDTYPE.CARDTYPE_JIEMEIDUI) {
				animType = SPINE_ANI_TYPE.PLAY_JIE_MEI_DUI;
			}
			else if(param.type == GJConstant.CARDTYPE.CARDTYPE_TUOLAJI) {
				animType = SPINE_ANI_TYPE.PLAY_TUI_TU_JI;
			}
			else if(param.type == GJConstant.CARDTYPE.CARDTYPE_SHUNZI) {
				animType = SPINE_ANI_TYPE.PLAY_SHUN_ZI;
			}
			else if(param.type == GJConstant.CARDTYPE.CARDTYPE_4BOMB) {
				if(seatId == 0) {
					animType = SPINE_ANI_TYPE.PLAY_ZHA_DAN_SELF;
				}
				else if(seatId == 1 || seatId == 2) {
					animType = SPINE_ANI_TYPE.PLAY_ZHA_DAN_RIGHT;
				}
				else {
					animType = SPINE_ANI_TYPE.PLAY_ZHA_DAN_LEFT;
				}
			}
			if(animType != "") {
				EventManager.dispatch(GJEvent.GAME_PLAYING_SPINE_ANI, animType, seatId); 
			}
			
        } else if (param.opcode == GJConstant.PlayCardOPCode.PLAY_OP_PASS) {
            // 音效
			EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, param.uid, GJConstant.PlayCardStateShowCode.STATE_PASS);
            let path = Utils.string_format(GJRes.Audio_Pass.path, sexType)
            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Pass.bundle, path: path });
        }
		//清理手牌
		if (seatId == 0) {
			//整理刷新手牌
			EventManager.dispatch(GJEvent.GAME_REFRESH_HAND_CARDS, cardsMap, this.sendChoiceCardRecord, true);
		}
		if(!this.playerOutCardNodeList[seatId]) {
			this.playerOutCardNodeList[seatId] = new Node();
			this.playerOutCardNodeList[seatId].parent = this.node_OutCard;
		}
		// let isGouji = (param.type & GJConstant.CARDTYPE.GOU_JI) > 0;

		// // 够级，要清空以前出牌
		// if(isGouji) {
		// 	this.clearOutCard();
		// }
		let sexStr = "M";
		let player = PlayerMgr.getInstance().findPlayerWithUserId(param.uid);
		if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
			sexStr = "W";
		}

		//显示出的牌
		for (let i = 0; i < cardsMap.length; i++) {
			let node = this.getCardPrefab();
			let cardNode = instantiate(node);

			let comp = cardNode.getComponent(cardPrefabCtr)
			comp.cardMap = cardsMap[i];
			cardNode.scale = v3(0.5, 0.5, 0);

			this.playerOutCardNodeList[seatId].addChild(cardNode);
			// comp.updateMainCardEnable = true;
			this.setOutCardPos(cardNode, seatId, i, cardsMap.length);

			// 显示玩牌标志
			if(i == cardsMap.length - 1) {
				let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(param.uid);
				if(playerInfo.cardCount <= 0 && playerInfo.cards.length == 0) {
					this.getPreLoaderRes(GJRes.Picture_Finish_Card.bundle, 
						GJRes.Picture_Finish_Card.path, 
						SpriteFrame, 
						(res) => {
							let overNode = new Node();
							overNode.layer = Layers.Enum.UI_2D;
							overNode.addComponent(Sprite).spriteFrame = res;
							overNode.parent = cardNode;
							overNode.scale = v3(1.5, 1.5, 1.5);
							overNode.position = v3(46, 73, 0);
						})
				}
			}
		}
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_CHUPAI)

		// 玩家出牌状态修改
		if(param.opcode & GJConstant.PlayCardOPCode.PLAY_OP_CHECK) {
			// EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes["Audio_Rang"+ sexStr]);
			EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, GJConstant.UseOutCardStatus.STATUS_CHECK);
		}
		else if(param.opcode & GJConstant.PlayCardOPCode.PLAY_OP_PASS){
			// EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes["Audio_Pass"+ sexStr]);
			EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, GJConstant.UseOutCardStatus.STATUS_PASS);
		}
		else {
			EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, GJConstant.UseOutCardStatus.STATUS_NO);
		}
	}

	// getAudioEffectStrByTypeAndSex(data: Common.PlayInfo,sexStr) {
	// 	let len = data.cards.length;
	// 	if (len > 5){
	// 		len = 6;
	// 	}

	// 	let type = data.type;
	// 	let audioEffect = "";
	// 	let cardsMap = [];
	// 	data.cards = GJPokerhHelper.SortCardsNew(data.cards);
	// 	data.cards.forEach(card => {
	// 		cardsMap.push(GJPokerhHelper.key2Local(card))
	// 	})

	// 	let minValue = cardsMap[cardsMap.length - 1][1];
	// 	let maxValue = cardsMap[0][1];

	// 	if (minValue == 4){
	// 		let player = data.uid;
	// 		let dianPlayer = GCache.Desk.dianUid;
	// 		if (player != dianPlayer) {
	// 			return GJRes["Audio_Kaidian_No_" + sexStr].path;
	// 		}
	// 		else {
	// 			return "";
	// 		}
	// 	}
	// 	if((data.type & GJConstant.CARDTYPE.WITH_JKRB) > 0 && 
	// 		(data.type & GJConstant.CARDTYPE.WITH_JKRS) > 0) {
	// 		if (minValue == 16) {
	// 		   audioEffect = GJRes.Audio_Card_HuDX_.path + sexStr;
	// 		}
	// 		else {
	// 			audioEffect = GJRes["Audio_Card_" + GJConstant.AUDIO_CARDTYPE[2]].path;
	// 			audioEffect += minValue.toString() + sexStr;
	// 		}
	// 	}
	// 	else if((data.type & GJConstant.CARDTYPE.WITH_JKRB) > 0) {
	// 		if(minValue == maxValue) {
	// 			audioEffect = GJRes["Audio_Card_" + GJConstant.AUDIO_CARDTYPE[5]].path;
	// 			audioEffect += len.toString() + sexStr;
	// 		}
	// 		else {
	// 			audioEffect = GJRes["Audio_Card_" + GJConstant.AUDIO_CARDTYPE[1]].path;
	// 			audioEffect += minValue.toString() + sexStr;
	// 		}
	// 	}
	// 	else if((data.type & GJConstant.CARDTYPE.WITH_JKRS) > 0) {
	// 		if(minValue == maxValue) {
	// 			audioEffect = GJRes["Audio_Card_" + GJConstant.AUDIO_CARDTYPE[4]].path;
	// 			audioEffect += len.toString() + sexStr;
	// 		}
	// 		else {
	// 			audioEffect = GJRes["Audio_Card_" + GJConstant.AUDIO_CARDTYPE[3]].path;
	// 			audioEffect += minValue.toString() + sexStr;
	// 		}
	
	// 	}
	// 	else if((data.type & GJConstant.CARDTYPE.NORMAL) > 0) {
	// 		audioEffect = GJRes["Audio_Card_" + GJConstant.AUDIO_CARD[len]].path;
	// 		audioEffect += minValue.toString() + sexStr;
	// 	}
	// 	return audioEffect;
	// }

    setOutCardPos(node, seatId, index, total) {
		let outPutPos = GJConstant.outPutCardPos;
		let pos = {
			[0]: v3(index * 30 - (total - 1) * 30 / 2, 0 ,0).add(outPutPos[0]),
			[1]: v3(index * 30 - (total - 1) * 30, 0 ,0).add(outPutPos[1]),
			[2]: v3(index * 30 - (total - 1) * 30, 0 ,0).add(outPutPos[2]),
			[3]: v3(index * 30, 0 ,0).add(outPutPos[3]),
			[4]: v3(index * 30, 0 ,0).add(outPutPos[4]),
		}

		// 出牌入场动画
		let movePos = {
			[0]: v3(0, 0, 0),
			[1]: v3(-250, -50, 0),
			[2]: v3(-250, -50, 0),
			[3]: v3(250, -50, 0),
			[4]: v3(250, -50, 0),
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

	onUserPlayStart(event, param: Game.PlayStartResp) {
		if(param.isNew) {
			this.clearOutCard();
		}

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid)

		if(this.playerOutCardNodeList[seatId] && this.playerOutCardNodeList[seatId].isValid) {
			this.playerOutCardNodeList[seatId].removeAllChildren();
		}

		if(seatId == 0) {
			param["time"] = param.countdown;
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI, param)
		}
		else {
		
			let clockData = {
				seatId: seatId,
				countdown: param.countdown
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		}

		// 玩家出牌状态修改
		EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, GJConstant.UseOutCardStatus.STATUS_NO);
		
	}

	/**接收到发牌消息*/
	onDealCard(event) {
		let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌

		let dealCardNode = this.node.getChildByName("dealCardNode");
		this.getPreLoaderRes(GJRes.Prefab_DealCard.bundle, GJRes.Prefab_DealCard.path, Prefab, (node) => {
			node.parent = dealCardNode;
			let comp = node.getComponent("dealCardsPrefabCtr");
			
			if(comp) {
				comp.setData(handCardMap.length, () => {
					EventManager.dispatch(GJEvent.GAME_FINISH_FAPAI);
				})
			}
		})
	}

	onShowOutCardFireAnim(event, seatId) {
		if(this.playerOutCardNodeList[seatId]) {
			let cardList = this.playerOutCardNodeList[seatId].children;

			cardList.forEach(cardNode => {
				if(!cardNode.getChildByName("fire")) {
					let resConf = GJRes.Spine_CardFireAnim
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

	onReconnect(event, respData: Game.UserLoginRoomResp) {
		// let curRound = respData.roomInfo.curRound;

		// if(!curRound) {
		// 	return;
		// }

		let lastPlay = respData.last;
		if(lastPlay && lastPlay.uid > 0) {
			this.playerOutCard(event, lastPlay, true);
		}

		if(respData.current && respData.current.length > 0) {
			let current = respData.current[respData.current.length - 1];
			let playData = {
				uid: current.uid,
				countdown: current.countdown,
				opcode: current.opcode,
				isNew: 0
			}

			this.onUserPlayStart(null, playData);
		}
	}

    onGameOver(event, respData: Game.GameOVerResp) {
        if (respData && respData.results.length > 0) {
            // this.playerOutCardNodeList.forEach(cardNode => {
            //     if(cardNode.isValid) {
            //         cardNode.removeAllChildren();
            //     }
            // })
            respData.results.forEach((value, index, array) => {
                if (value.uid != GCache.User.getUserMid()) {
                    let seatId = value["localSeatId"];
					if(!seatId) {
						seatId = 0;
					}
                    if(!this.playerOutCardNodeList[seatId]) {
                        this.playerOutCardNodeList[seatId] = new Node();
                        this.playerOutCardNodeList[seatId].parent = this.node_OutCard;
                    }
					if(value.leftCards.length > 0) {
						this.playerOutCardNodeList[seatId].removeAllChildren();
					}
                    
                    let cards = GJPokerhHelper.SortCardsNew(value.leftCards);
                    let cardsMap = [];
                    if (!Utils.table_isEmpty(cards)) {
                        cards.forEach(card => {
                            cardsMap.push(GJPokerhHelper.key2Local(card))
                        })
                    }
                    
                    //显示出的牌
                    for (let i = 0; i < cardsMap.length; i++) {
                        let node = this.getCardPrefab();
                        let cardNode = instantiate(node);
    
                        let comp = cardNode.getComponent(cardPrefabCtr)
                        comp.cardMap = cardsMap[i];
                        cardNode.scale = v3(0.5, 0.5, 0);
    
                        this.playerOutCardNodeList[seatId].addChild(cardNode);
                        // comp.updateMainCardEnable = true;
                        this.setOutCardPos(cardNode, seatId, i, cardsMap.length);
                    }

                }
            })
        }
    }
	getCardMinValue(cards) {
		GJPokerhHelper.SortCardsSmallAhead(cards);
		let minCard = GJPokerhHelper.key2Local(cards[0]);

		return minCard[1];
	}
	
	//语音
	getAudioEffectStrByTypeAndSex(data,sexType) {

		let minValue = this.getCardMinValue(data.cards);
		let cardType = data.type;
		let audioEffect = "";
		if(cardType == GJConstant.CARDTYPE.CARDTYPE_JIEMEIDUI){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+"_"+sexType;
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_DAN){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+ minValue +"_"+sexType;
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_SHUANG){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+ minValue +"_"+sexType;
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_3ZHANG){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+ minValue +"_"+sexType;
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_SHUNZI){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+"_"+sexType;
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_TUOLAJI){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+"_"+sexType;
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_4BOMB){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType]+"_"+sexType;
		}

		return audioEffect;
	}
	
	//音效
	getAudioEffectStrByType(data) {
		let cardType = data.type;
		let audioEffect = "";
		if(cardType == GJConstant.CARDTYPE.CARDTYPE_JIEMEIDUI){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType];
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_SHUNZI){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType];
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_TUOLAJI){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType];
		}else if(cardType == GJConstant.CARDTYPE.CARDTYPE_4BOMB){
			audioEffect = "AudioCard_"+GJConstant.AUDIO_CARD[cardType];
		}
	
		return audioEffect;
	}
}

