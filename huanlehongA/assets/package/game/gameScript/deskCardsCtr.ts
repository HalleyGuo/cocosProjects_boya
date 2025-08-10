
import { Animation, AnimationClip, Layers, Layout, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, Vec3, _decorator, instantiate, isValid, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { GameRes } from '../../base/config/GameRes';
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
import { Card } from './common/ai/Card';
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

	_hasFirstOutCard = false;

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
        
        this.addModelListener(GJEvent.GAME_SHOW_HAND_CARDS, this.onGameShowHandCards);
        this.addModelListener(GJEvent.GAME_LIANG_PAI_RESULT, this.onGameLiangPaiShow);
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

	//播放出牌动画
	showOutCardAnim(cardsMap, seatId: number) {
		let len: number = cardsMap.length;
		let a = "";
		let b = "";
		switch (seatId) {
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
				// if (cardsMap[0][0] == mainColor || cardsMap[0][1] == 2 || cardsMap[0][0] == 5 || cardsMap[0][1] == bankerLevel) {
					b = "_1";
				// }
			}
		} else if (len > 1) {
			if (GJPokerhHelper.isAllSame(cardsMap)) {
				// if (cardsMap[0][0] == mainColor || cardsMap[0][1] == 2 || cardsMap[0][0] == 5 || cardsMap[0][1] == bankerLevel) {
					b = "_2"
				// }
			}

		}

		if (b == "") {
			return;
		}
		let animName = a + b;
		let pos = {
			[0]: v3(0, -100, 0),
			[1]: v3(300, 150, 0),
			[2]: v3(0, 150, 0),
			[3]: v3(-300, 150, 0),
		}
		this.getPreLoaderRes(GameRes.AniConf[animName].bundle, GameRes.AniConf[animName].path, AnimationClip, (res) => {
			this.cardAnim.defaultClip = res;

		})
		this.cardAnim.node.position = pos[seatId];
		this.cardAnim.node.active = true;
		this.cardAnim.play();
		this.cardAnim.on(Animation.EventType.FINISHED, () => {
			this.cardAnim.node.active = false;
		})

	}

	//清理出的牌
	clearOutCard() {
		this.playerOutCardNodeList.forEach(cardNode => {
			if(cardNode.isValid) {
				cardNode.removeAllChildren();
			}
		})

		// EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, 0, GJConstant.UseOutCardStatus.STATUS_NO);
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
	playerOutCard(event, param: Common.PlayCardResult, isReconnect = false) {

		// this.clearOutCard();

		
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid)
		// 清除上次出牌
		if(this.playerOutCardNodeList[seatId] && isValid(this.playerOutCardNodeList[seatId])) {
			this.playerOutCardNodeList[seatId].removeAllChildren();
		}
		
		let cardsMap = [];
		param.opData = AiManager.getInstance().sortCardsByCardType(param.opData);
		param.opData.forEach(card => {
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

		let sexType = "m";
		//播放音效
		let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(param.uid);
		if (palyerObj) {
			let sex = palyerObj.gameUserInfo.sex;
			sexType = sex == 2? "w" : "m";   
		}
        if (param.opCode == GJConstant.PlayCardOPCode.PLAY_OP_CALL) {
            AiManager.getInstance().resetTips();

            let toUid = param.uid;
            let opData =  GCache.Desk.getOpData();
            if (opData.length >= 2) {
                for (let i = opData.length - 2; i >= 0; i--) {
                    let item = opData[i];
                    if (item.opCode == GJConstant.PlayCardOPCode.PLAY_OP_CALL) {
                        toUid = opData[i].uid;
                        break;
                    }
                }
            }

            
            if (param.cardType == 1) {
                // 音效
                let cardInfo = Card.getCardsFromByte(param.cardByte)
				let valueType = Utils.string_format("{0}_{1}", param.cardType, cardInfo.value)
				let path = Utils.string_format(GJRes.Audio_CardType.path, valueType, sexType)
				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_CardType.bundle, path: path });
				this.print("牌型音效", path);
            } else if (param.cardType == 2) {
                let cardInfo = Card.getCardsFromByte(param.cardByte)
                let valueType = Utils.string_format("{0}_{1}", param.cardType, cardInfo.value)
                let path = Utils.string_format(GJRes.Audio_CardType.path, valueType, sexType)
                EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_CardType.bundle, path: path });
                this.print("牌型音效", path);
            } else if (param.cardType == 3) {
                // 动画
                let data = {fromUid: param.uid, toUid: toUid, resConf: GJRes.Picture_DAN_LONG, 
                    scale: new Vec3(0.7, 0.7, 0.7), offset: new Vec3(0, -18, 0)};
                EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGamePaixing, data);

                // 音效
                let path = Utils.string_format(GJRes.Audio_CardType.path, param.cardType, sexType)
                EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_CardType.bundle, path: path });
                this.print("牌型音效", path);
            } else if (param.cardType == 4 || param.cardType == 5) {
                // 动画
                let data = {fromUid: param.uid, toUid: toUid, resConf: GJRes.Spine_ZHA_DAN, aniName: "animation"};
                EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGameHudong, data);

                // 音效
                EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_CardType_Bomb);
                let path = Utils.string_format(GJRes.Audio_CardType.path, param.cardType, sexType)
                EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_CardType.bundle, path: path });
                this.print("牌型音效", path);
            } else if (param.cardType == 6) {        
                // 动画
				let data = {fromUid: param.uid, toUid: param.uid, resConf: GJRes.Picture_PaiXing_ChanPai};
				EventManager.dispatch(GJEvent.VIEW_DESK_ANI_PLAY, GJConstant.AnimNormal.PlayGamePaixing, data);
                // 音效
                // let path = Utils.string_format(GJRes.Audio_CardType.path, param.cardType, sexType)
                // EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_CardType.bundle, path: path });
                // this.print("牌型音效", path);
            }

            //播放音效
            // if (palyerObj) {
            //     let cardCount = palyerObj.cardCount;
            //     if (cardCount == 1 || cardCount == 2) {
            //         let pathCount = Utils.string_format(GJRes.Audio_CardCount.path, cardCount, sexType)
            //         EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_CardCount.bundle, path: pathCount });
            //     }
            // }
        } else if (param.opCode == GJConstant.PlayCardOPCode.PLAY_OP_PASS) {
			// 过
			let randomIndex = Utils.Rand(1, 3);
			let path = Utils.string_format(GJRes.Audio_Operation.path, param.opCode, randomIndex, sexType)
			
			EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Operation.bundle, path: path });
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
			if(i == cardsMap.length - 1 && !this._hasFirstOutCard) {
				this._hasFirstOutCard = true;
				this.getPreLoaderRes(GJRes.Picture_First_OutCard.bundle, 
					GJRes.Picture_First_OutCard.path, 
					SpriteFrame, 
					(res) => {
						let overNode = new Node();
						overNode.layer = Layers.Enum.UI_2D;
						overNode.addComponent(Sprite).spriteFrame = res;
						overNode.parent = cardNode;
						overNode.scale = v3(1.5, 1.5, 1.5);
						overNode.position = v3(25, 66, 0);
					})
			}

			// // 显示够级，挂王，个数
			// if(i  == cardsMap.length - 1) {
			// 	let cardNum = cardsMap.length;

			// 	let isGuaWang = cardsMap[0][1] >= 16;
			// 	if(isGuaWang || isGouji || cardNum >= GJConstant.GJOutCardShowNum) {
			// 		this.getPreLoaderRes(GJRes.Prefab_OutCardDecorate.bundle, GJRes.Prefab_OutCardDecorate.path, Prefab, (res) => {
			// 			res.parent = cardNode;

			// 			res.getComponent("outCardDecoratePrefabCtr").setInfo(isGuaWang, isGouji, cardNum);
			// 		})
			// 	}

			// 	if(!isReconnect) {
			// 		// 玩家状态文字
			// 		if(isGouji) {
			// 			++this._goujiTimes;
			// 			EventManager.dispatch(GJEvent.GAME_USER_STATE_TXT_SHOW, {
			// 				msg: "够级",
			// 				seatid: seatId,
			// 				index: -1
			// 			});
	
			// 			// 够级语音
			// 			let goujiAudio = {};
			// 			if(this._goujiTimes == 1) {
			// 				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Gou1);
			// 				let isTheSame = true;
			// 				let firstCard = cardsMap[0];
			// 				cardsMap.forEach(card => {
			// 					if(card[1] != firstCard[1]) {
			// 						isTheSame = false;
			// 					}
			// 				});
			// 				if(isTheSame) {
			// 					goujiAudio = GJRes["Audio_Gouji_2" + sexStr];
			// 				}
			// 				else {
			// 					goujiAudio = GJRes["Audio_Gouji_1" + sexStr];
			// 				}
			// 			}
			// 			else if(this._goujiTimes == 2) {
			// 				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Gou2);
			// 				goujiAudio = GJRes["Audio_Buhuo_1" + sexStr];
			// 			}
			// 			else if(this._goujiTimes == 3) {
			// 				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Gou3);
			// 				goujiAudio = GJRes["Audio_Buhuo_2" + sexStr];
			// 			}
			// 			else if(this._goujiTimes == 4) {
			// 				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Gou3);
			// 				goujiAudio = GJRes["Audio_Buhuo_3" + sexStr];
			// 			}
			// 			else if(this._goujiTimes >= 5) {
			// 				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Gou3);
			// 				goujiAudio = GJRes["Audio_Buhuo_4" + sexStr];
			// 			}
	
			// 			EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, goujiAudio);

			// 		}
			// 		else {
			// 			this._goujiTimes = 0;
	
			// 			let audioPath = this.getAudioEffectStrByTypeAndSex(param, sexStr);
	
			// 			if(audioPath != "") {
			// 				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, 
			// 					{
			// 						bundle: GamePackage.GAME_REMOTE,
			// 						path: audioPath,
			// 					}
			// 				);
			// 			}
			// 		}
			// 	}
			// }
		}
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];
		EventManager.dispatch(GJEvent.GAME_OPTION_HIDE, GJConstant.OPT_STATE.FINISH_CHUPAI)

		// 玩家出牌状态修改
		if(param.opCode & GJConstant.PlayCardOPCode.PLAY_OP_CHECK) {
			// EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes["Audio_Rang"+ sexStr]);
			EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, GJConstant.UseOutCardStatus.STATUS_CHECK);
		}
		else if(param.opCode & GJConstant.PlayCardOPCode.PLAY_OP_PASS){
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

	// 	let cardType = data.type;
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
			[2]: v3(index * 30 - (total - 1) * 30 / 2, 0 ,0).add(outPutPos[2]),
			[3]: v3(index * 30, 0 ,0).add(outPutPos[3]),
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

	onUserPlayStart(event, param: Common.PlayCardStart) {
		if(param.isNew) {
			this.clearOutCard();
		}

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid)

		if(this.playerOutCardNodeList[seatId] && this.playerOutCardNodeList[seatId].isValid) {
			this.playerOutCardNodeList[seatId].removeAllChildren();
		}

		if(seatId == 0) {
			EventManager.dispatch(GJEvent.GAME_OPTION_SHOW, GJConstant.OPT_STATE.START_CHUPAI, param)
		}
		else {
		
			let clockData = {
				seatId: seatId,
				countdown: param.time
			}
			EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		}

		// 玩家出牌状态修改
		EventManager.dispatch(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, param.uid, GJConstant.UseOutCardStatus.STATUS_NO);
		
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

		this._hasFirstOutCard = false;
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

	onReconnect(event, respData: Game.LoginRequest) {
		this._hasFirstOutCard = true;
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

    onGameShowHandCards(event, respData: any[]) {
        if (respData && respData.length > 0) {
            this.playerOutCardNodeList.forEach(cardNode => {
                if(cardNode.isValid) {
                    cardNode.removeAllChildren();
                }
            })
            respData.forEach((value, index, array) => {
                if (value.uid != GCache.User.getUserMid()) {
                    let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(value.uid)
                    if(!this.playerOutCardNodeList[seatId]) {
                        this.playerOutCardNodeList[seatId] = new Node();
                        this.playerOutCardNodeList[seatId].parent = this.node_OutCard;
                    }
                    
                    let cards = AiManager.getInstance().sortCardsNormal(value.cards);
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

	onGameLiangPaiShow(event, data: Common.LiangPaiMsg) {
		let uid = data.uid;
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);
		if(!this.playerOutCardNodeList[seatId]) {
			this.playerOutCardNodeList[seatId] = new Node();
			this.playerOutCardNodeList[seatId].parent = this.node_OutCard;
		}
		
		let cardsMap = [];
		data.opData = AiManager.getInstance().sortCardsNormal(data.opData);
		data.opData.forEach(card => {
			cardsMap.push(GJPokerhHelper.key2Local(card))
		})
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

		this.scheduleOnce(() => {
			this.clearOutCard();
		}, 1);
	}
}

