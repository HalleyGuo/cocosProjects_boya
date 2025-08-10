
import { Animation, Layers, Layout, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, instantiate, isValid, tween, v3 } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { NodePoolCache } from '../../../base/framework/extend/NodePoolCache';
import { resLoader } from '../../../base/framework/loader/ResLoader';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { SubGameConfig } from '../../SubGameConfig';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { DDZConstant } from './common/DDZConstant';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';
import { PokerHelper } from './common/PokerHelper';
import { AiManager } from './common/ai/AiManager';
import { Game } from './common/idl/Game';
import { ddzCardPrefabCtr } from './ddzCardPrefabCtr';
import { ddzDealCardsPrefabCtr } from './ddzDealCardsPrefabCtr';

const { ccclass, menu, property } = _decorator;

/**
 * Name = card
 * URL = db://assets/package/subGame/ddz/gameScript/card.ts
 * Time = Fri May 13 2022 12:14:59 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzDeskCardsCtr')
//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzDeskCardsCtr')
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
		this.addModelListener(DDZEvent.GAME_PLACE_SHOW_CENTER_CARD, this.showCenterCard);
		//清理显示牌
		this.addModelListener(DDZEvent.GAME_CLEAR_SHOWCARD, this.clearShowCard)
		//清理显示牌
		this.addModelListener(DDZEvent.GAME_USER_PLAY_START, this.onUserPlayStart);
		//清理出的牌
		this.addModelListener(DDZEvent.GAME_CLEAR_OUTCARD, this.clearOutCard)
		//有人出牌
		this.addModelListener(DDZEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard)
		//初始化牌桌
		this.addModelListener(DDZEvent.GAME_INIT_DESK, this.clearDesk);

		//保存出牌对象记录
		this.addModelListener(DDZEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this.saveHandCardRecord);

		//预加载牌的图片资源
		this.addModelListener(DDZEvent.GAME_PRELOAD_CARD, this.preLoadRes)
		//重连时预加载资源
		this.addModelListener(DDZEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);

        //开始发牌
        this.addModelListener(DDZEvent.GAME_START_FAPAI, this.onDealCard);
        //显示出牌着火
        this.addModelListener(DDZEvent.GAME_SHOW_OUT_CARD_FIRE, this.onShowOutCardFireAnim);
        //显示出牌着火
        this.addModelListener(DDZEvent.GAME_REMOVE_OUT_CARD_FIRE, this.onRemoveFireAnim);
		//网络重连
		this.addModelListener(DDZEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
        
        this.addModelListener(DDZEvent.GAME_SHOW_HAND_CARDS, this.onGameShowHandCards);
		
		this.addModelListener(DDZEvent.GAME_PLAYER_PREPARE, this.onPlayerPrepare)

	}
	//预加载
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		if (event) {
			resLoader.preload(DDZRes.Prefab_GamePoker.bundle, DDZRes.Prefab_GamePoker.path, SpriteAtlas);
			//牌类预制体
			this.getPreLoaderRes(DDZRes.Prefab_GamePoker.bundle, DDZRes.Prefab_GamePoker.path, Prefab);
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
		EventManager.dispatch(DDZEvent.GAME_RESET_HAND_CARD);

		// for (let card of this.node_OutCard.children) {
		// 	card.destroy();
		// }
		// this.playerOutCardNodeList = [];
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
		this.getPreLoaderRes(DDZRes.Prefab_GamePoker.bundle, DDZRes.Prefab_GamePoker.path, Prefab, (res) => {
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
			let comp = node.getComponent(ddzCardPrefabCtr)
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
		this.print("清除手牌>>>>>>>>>>>>>>>>>>");

		for (let card of this.node_OutCard.children) {
			card.destroy();
		}
		this.playerOutCardNodeList = [];

		EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, 0, DDZConstant.PlayCardStateShowCode.STATE_NULL);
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
	playerOutCard(event, param, isReconnect = false) {
		this.print("有人出牌==============>");

		EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, DDZConstant.PlayCardStateShowCode.STATE_NULL);

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.userId)
		// 清除上次出牌
		if(this.playerOutCardNodeList[seatId] && isValid(this.playerOutCardNodeList[seatId])) {
			this.playerOutCardNodeList[seatId].destroyAllChildren();
		}
		else {
			for(let index = DDZConstant.GjPlayerMaxNum - 1; index >= 0; --index) {
				this.playerOutCardNodeList[index] = new Node();
				this.playerOutCardNodeList[index].parent = this.node_OutCard;
			}
		}

		if(param.cards && param.cards.length > 0) {
			EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Out_Card);
		}

		let cardsMap = [];
		if(param.cards) {
			param.cards = AiManager.getInstance().sortCardsByCardType(param.cards);
			param.cards.forEach(card => {
				cardsMap.push(PokerHelper.key2Local(card))
			})
		}
		// let lastOutCardData = GCache.Desk.getLastOutCardData();
		// let lastLastOutCardData = GCache.Desk.getLastLastOutCardData();
		// if (lastLastOutCardData.length == DDZConstant.GjPlayerMaxNum && lastOutCardData.length == 1) {
		// 	this.clearOutCard();
		// }
		//隐藏闹钟
		EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);

		// this.showOutCardAnim(cardsMap, seatId);
		// this.showCardsAnim(cardsMap, seatId)

		// let musicEffect = DDZRes.Audio_Card_Sha;//音效:杀
		let sexType = "M";
            //播放音效
		let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(param.userId);
		if (palyerObj) {
			let sex = palyerObj.gameUserInfo.sex;
			sexType = sex == 2? "W" : "M";   
		}

		let toUid = param.userId;
        if (param.opCode == DDZConstant.PlayCardOPCode.PLAY_OP_CALL) {
            AiManager.getInstance().resetTips();

			let cardAudio = this.getAudioEffectStrByTypeAndSex(param, sexType);
			if(cardAudio && cardAudio != "") {
				let res = {
					bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE,
					path: cardAudio
				}
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, res);
			}
			if(param.cardType == DDZConstant.CARD_TYPE.STRAIGHT) {
                // 动画
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_LINE, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
			}
			else if(param.cardType == DDZConstant.CARD_TYPE.PLANE) {
                // 动画
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_PLANE, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
			}
			// else if(param.cardType == DDZConstant.CARD_TYPE.Rocket) {
            //     // 动画
            //     let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_ROCKET, 
            //         scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
            //     EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
			// }
			else if(param.cardType == DDZConstant.CARD_TYPE.BOMB) {
                // 动画
				toUid = 0
				let lastOp = GCache.Desk.getLastLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
				if(lastOp) {
					toUid = lastOp.userId;
				}
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_BOMB, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
				
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_CardType_Bomb);
                // 动画
                let data2 = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Spine_ZHA_DAN, aniName: "animation"};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGameHudong, data2);
			}
			else if(param.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_TWO) {
                // 动画
				toUid = 0
				let lastOp = GCache.Desk.getLastLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
				if(lastOp) {
					toUid = lastOp.userId;
				}
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_BOMB_TWO, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
				
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_CardType_Bomb);
                // 动画
                let data2 = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Spine_ZHA_DAN, aniName: "animation"};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGameHudong, data2);
			}
			else if(param.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_THREE) {
                // 动画
				toUid = 0
				let lastOp = GCache.Desk.getLastLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
				if(lastOp) {
					toUid = lastOp.userId;
				}
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_BOMB_THREE, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
				
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_CardType_Bomb);
                // 动画
                let data2 = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Spine_ZHA_DAN, aniName: "animation"};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGameHudong, data2);
			}
			else if(param.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_FOUR) {
                // 动画
				toUid = 0
				let lastOp = GCache.Desk.getLastLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
				if(lastOp) {
					toUid = lastOp.userId;
				}
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_BOMB_FOUR, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
				
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_CardType_Bomb);
                // 动画
                let data2 = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Spine_ZHA_DAN, aniName: "animation"};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGameHudong, data2);
			}
			else if(param.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_FIVE) {
                // 动画
				toUid = 0
				let lastOp = GCache.Desk.getLastLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
				if(lastOp) {
					toUid = lastOp.userId;
				}
                let data = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Picture_BOMB_FIVE, 
                    scale: v3(0.7, 0.7, 0.7), offset: v3(0, -18, 0)};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGamePaixing, data);
				
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_CardType_Bomb);
                // 动画
                let data2 = {fromUid: param.userId, toUid: toUid, resConf: DDZRes.Spine_ZHA_DAN, aniName: "animation"};
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGameHudong, data2);
			}
			else if(param.cardType == DDZConstant.CARD_TYPE.Rocket) {
                // 动画
                let data2 = {fromUid: param.userId, toUid: -1, resConf: DDZRes.Spine_HUO_JIAN, aniName: "animation", premultipliedAlpha: true, };
                EventManager.dispatch(DDZEvent.VIEW_DESK_ANI_PLAY, DDZConstant.AnimNormal.PlayGameHudong, data2);
			}
			
        } else if (param.opCode == DDZConstant.PlayCardOPCode.PLAY_OP_PASS) {
            // 音效
			EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, DDZConstant.PlayCardStateShowCode.STATE_PASS);
            // let path = Utils.string_format(DDZRes.Audio_Pass.path, sexType)
            // EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, { bundle: DDZRes.Audio_Pass.bundle, path: path });
        }
		//清理手牌
		if (seatId == 0) {
			//整理刷新手牌
			EventManager.dispatch(DDZEvent.GAME_REFRESH_HAND_CARDS, cardsMap, this.sendChoiceCardRecord, true);
		}

		//显示出的牌
		for (let i = 0; i < cardsMap.length; i++) {
			let node = this.getCardPrefab();
			let cardNode = instantiate(node);

			let comp = cardNode.getComponent(ddzCardPrefabCtr)
			comp.cardMap = cardsMap[i];
			cardNode.scale = v3(0.5, 0.5, 0);

			this.playerOutCardNodeList[seatId].addChild(cardNode);
			// comp.updateMainCardEnable = true;
			this.setOutCardPos(cardNode, seatId, i, cardsMap.length);

			// 显示牌角地主标志
			let landLordUserId = RoomMgr.getInstance().roomCfg?.landLordUserId;
			if(param.userId == landLordUserId) {
				if(i == cardsMap.length - 1) {
					let res = DDZRes.Picture_OutCard_LandLord;
					this.getPreLoaderRes(res.bundle, 
						res.path, 
						SpriteFrame, 
						(res) => {
							if(cardNode?.isValid){
								let overNode = new Node();
								overNode.layer = Layers.Enum.UI_2D;
								overNode.addComponent(Sprite).spriteFrame = res;
								overNode.parent = cardNode;
								// overNode.scale = v3(1.5, 1.5, 1.5);
								overNode.position = v3(38, 79, 0);
							}
						})
				}
			}
		}
		//重置出牌对象记录
		this.sendChoiceCardRecord = [];

		// 玩家出牌状态修改
		// if(param.opCode & DDZConstant.PlayCardOPCode.PLAY_OP_CHECK) {
		// 	// EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes["Audio_Rang"+ sexStr]);
		// 	EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
		// }
		// else if(param.opCode & DDZConstant.PlayCardOPCode.PLAY_OP_PASS){
		// 	// EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes["Audio_Pass"+ sexStr]);
		// 	EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, DDZConstant.PlayCardStateShowCode.STATE_PASS);
		// }
		// else {
		// 	EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, DDZConstant.PlayCardStateShowCode.STATE_NULL);
		// }
	}

	getAudioEffectStrByTypeAndSex(data, sexStr) {
		let audioEffect = "";
		let cardsMap = [];
		data.cards = PokerHelper.SortCardsNew(data.cards);
		data.cards.forEach(card => {
			cardsMap.push(PokerHelper.key2Local(card))
		})
		let minValue = 3;
		if(cardsMap.length > 0) {
			minValue = cardsMap[cardsMap.length - 1][1];
		}
		minValue = cardsMap[cardsMap.length - 1][1];

		let AudioEffectListForType = {
			[DDZConstant.CARD_TYPE.STRAIGHT] : DDZRes.Audio_Card_Effect_One_Line,
			[DDZConstant.CARD_TYPE.PAIRS] : DDZRes.Audio_Card_Effect_Double_Line,
			[DDZConstant.CARD_TYPE.BOMB] : DDZRes.Audio_Card_Effect_Bomb,
			[DDZConstant.CARD_TYPE.PLANE] : DDZRes.Audio_Card_Effect_PLANE,
			[DDZConstant.CARD_TYPE.THREE_ONE] : DDZRes.Audio_Card_Effect_PLANE,
			[DDZConstant.CARD_TYPE.THREE_TWO] : DDZRes.Audio_Card_Effect_PLANE,
			[DDZConstant.CARD_TYPE.FOUR_TWO_SINGLE] : DDZRes.Audio_Card_Effect_PLANE,
			[DDZConstant.CARD_TYPE.FOUR_TWO_PAIR] : DDZRes.Audio_Card_Effect_PLANE,
			[DDZConstant.CARD_TYPE.BOMB_PLANE_TOW_WINGS] : DDZRes.Audio_Card_Effect_PLANE,
			[DDZConstant.CARD_TYPE.BOMB_STRAIGHT_TWO] : DDZRes.Audio_Card_Effect_Bomb_Two,
			[DDZConstant.CARD_TYPE.BOMB_STRAIGHT_THREE] : DDZRes.Audio_Card_Effect_Bomb_Three,
			[DDZConstant.CARD_TYPE.BOMB_STRAIGHT_FOUR] : DDZRes.Audio_Card_Effect_Bomb_Three,
			[DDZConstant.CARD_TYPE.BOMB_STRAIGHT_FIVE] : DDZRes.Audio_Card_Effect_Bomb_Three,
			[DDZConstant.CARD_TYPE.Rocket] : DDZRes.Audio_Card_Effect_Rocket,
		}

		// 播放类型音效
		if(AudioEffectListForType[data.cardType]) {
			// 不是连对，不播放飞机音效
			let PlaneMinCarNum = 0;
			if(data.cardType == DDZConstant.CARD_TYPE.THREE_ONE) {
				PlaneMinCarNum = 4;
			}
			else if(data.cardType == DDZConstant.CARD_TYPE.THREE_TWO) {
				PlaneMinCarNum = 5;
			}
			else if(data.cardType == DDZConstant.CARD_TYPE.FOUR_TWO_SINGLE) {
				PlaneMinCarNum = 6;
			}
			else if(data.cardType == DDZConstant.CARD_TYPE.FOUR_TWO_PAIR) {
				PlaneMinCarNum = 8;
			}
			if(AudioEffectListForType[data.cardType] == DDZRes.Audio_Card_Effect_PLANE &&
				data.cards.length <= PlaneMinCarNum) {
			}
			else {
				EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, AudioEffectListForType[data.cardType]);
			}
		}

		if(data.cardType == DDZConstant.CARD_TYPE.SINGLE) {
			   audioEffect = Utils.string_format(DDZRes.Audio_Card_Single.path, minValue, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.PAIR) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Double.path, minValue, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.THREE) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_THREE.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.STRAIGHT) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_One_Line.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.PAIRS) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Double_Line.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.PLANE) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_PLANE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.THREE_ONE && data.cards.length <= 6) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_THREE_ONE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.THREE_ONE && data.cards.length > 6) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_PLANE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.THREE_TWO && data.cards.length <= 6) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_THREE_TWO.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.THREE_TWO && data.cards.length > 6) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_PLANE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.FOUR_TWO_SINGLE && data.cards.length <= 6) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_FOUR_TWO_SINGLE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.FOUR_TWO_PAIR && data.cards.length <= 8) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_FOUR_TWO_PAIR.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB_LINE) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_PLANE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB_PLANE_TOW_WINGS) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_PLANE.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Bomb.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.Rocket) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Rocket.path, sexStr);
		}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_TWO) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Bomb_Two.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_THREE) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Bomb_Three.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_FOUR) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Bomb_Four.path, sexStr);
	 	}
		else if(data.cardType == DDZConstant.CARD_TYPE.BOMB_STRAIGHT_FIVE) {
			audioEffect = Utils.string_format(DDZRes.Audio_Card_Bomb_Five.path, sexStr);
	 	}
		return audioEffect;
	}

    setOutCardPos(node, seatId, index, total) {
		let outPutPos = DDZConstant.outPutCardPos;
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
			[0]: v3(index * 30 - (total - 1) * 30 / 2, height ,0).add(outPutPos[0]),
			[1]: v3(index * 30 - (total - 1) * 30, height ,0).add(outPutPos[1]),
			// [2]: v3(index * 30 - (total - 1) * 30 / 2, 0 ,0).add(outPutPos[2]),
			[2]: v3(index * 30, height ,0).add(outPutPos[2]),
		}

		// 出牌入场动画
		let movePos = {
			[0]: v3(0, 0, 0),
			[1]: v3(-250, -50, 0),
			// [2]: v3(250, 0, 0),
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

	onUserPlayStart(event, param) {
		this.print("出牌开始============>");

		if(param.isNew) {
			GCache.Desk.resetOpData();
			// this.scheduleOnce(()=> {
				this.clearOutCard();
			// }, 0.5);
		}

		EventManager.dispatch(DDZEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, DDZConstant.PlayCardStateShowCode.STATE_NULL);

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.userId)

		if(this.playerOutCardNodeList[seatId] && this.playerOutCardNodeList[seatId].isValid) {
			this.playerOutCardNodeList[seatId].destroyAllChildren();
		}

		if(seatId == 0) {
			EventManager.dispatch(DDZEvent.GAME_OPTION_SHOW, DDZConstant.OPT_STATE.START_CHUPAI, param)
		}
		else {
		
			let clockData = {
				seatId: seatId,
				countdown: param.time
			}
			EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		}
		
	}

	/**接收到发牌消息*/
	onDealCard(event) {
		let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌

		let dealCardNode = this.node.getChildByName("dealCardNode");
		this.getPreLoaderRes(DDZRes.Prefab_DealCard.bundle, DDZRes.Prefab_DealCard.path, Prefab, (node) => {
            dealCardNode.destroyAllChildren();
            dealCardNode.addChild(node);
			let comp = node.getComponent(ddzDealCardsPrefabCtr);
			
			if(comp) {
				comp.setData(handCardMap.length, () => {
					EventManager.dispatch(DDZEvent.GAME_FINISH_FAPAI);
				})
			}
		})
	}

	onShowOutCardFireAnim(event, seatId) {
		if(this.playerOutCardNodeList[seatId]) {
			let cardList = this.playerOutCardNodeList[seatId].children;

			cardList.forEach(cardNode => {
				if(!cardNode.getChildByName("fire")) {
					let resConf = DDZRes.Spine_CardFireAnim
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
		this.print("显示手牌==============>");

        if (respData && respData.length > 0) {
            // this.playerOutCardNodeList.forEach(cardNode => {
            //     if(cardNode.isValid) {
            //         cardNode.destroyAllChildren();
            //     }
            // })
            respData.forEach((value, index, array) => {
                // if (value.userId != GCache.User.getUserMid()) {
					let seatId = value["localSeatId"];
					if(!seatId) {
						seatId = 0;
					}
                    if(!this.playerOutCardNodeList[seatId]) {
						for(let index = DDZConstant.GjPlayerMaxNum - 1; index >= 0; --index) {
							this.playerOutCardNodeList[index] = new Node();
							this.playerOutCardNodeList[index].parent = this.node_OutCard;
						}
                    }
					this.playerOutCardNodeList[seatId].destroyAllChildren();
                    
                    let cards = AiManager.getInstance().sortCardsNormal(value.handCards);
                    let cardsMap = [];
                    if (!Utils.table_isEmpty(cards)) {
                        cards.forEach(card => {
                            cardsMap.push(PokerHelper.key2Local(card))
                        })
                    }
                    
                    //显示出的牌
                    for (let i = 0; i < cardsMap.length; i++) {
                        let node = this.getCardPrefab();
                        let cardNode = instantiate(node);
    
                        let comp = cardNode.getComponent(ddzCardPrefabCtr)
                        comp.cardMap = cardsMap[i];
                        cardNode.scale = v3(0.5, 0.5, 0);
    
                        this.playerOutCardNodeList[seatId].addChild(cardNode);
                        // comp.updateMainCardEnable = true;
                        this.setOutCardPos(cardNode, seatId, i, cardsMap.length);
                    }

                // }
            })
        }
    }

	onPlayerPrepare(event, userId) {
		if(userId == GCache.User.getUserMid()) {
			for (let card of this.node_OutCard.children) {
				card.destroy();
			}
			this.playerOutCardNodeList = [];
		}
	}
}

