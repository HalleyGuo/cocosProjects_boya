
import { Node, Prefab, UITransform, Widget, _decorator, instantiate, tween, v2, v3, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { NodePoolCache } from '../../base/framework/extend/NodePoolCache';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { baiCardItemPrefabCtr } from './baiCardItemPrefabCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { eqsCardPrefabCtr } from './eqsCardPrefabCtr';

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
export class deskCardsCtr extends BaseComponent {

	//牌节点预制体
	@property(Prefab)
	cardPref: Prefab = null!;

	//摆牌节点预制体
	@property(Prefab)
	baiItemPref: Prefab = null!;

	// 弃牌节点列表
	@property([Node])
	discardNodeList: Node[] = [];

	// 摆节点列表
	@property([Node])
	baiCardNodeList: Node[] = [];

	// 胡数标签列表
	@property([SpriteLabel])
	huNumLabelList: SpriteLabel[] = [];

	//牌资源预制体
	_cardPrefab = null;
	//牌节点缓存
	_cardCacheKey = "HandlerCard";
	_cardCache = new NodePoolCache()

	_huNumList: number[] = [];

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
		//清理显示牌
		this.addModelListener(GJEvent.GAME_CLEAR_SHOWCARD, this.clearShowCard)
		//清理显示牌
		this.addModelListener(GJEvent.GAME_USER_PLAY_START, this.onUserPlayStart);
		//清理出的牌
		this.addModelListener(GJEvent.GAME_CLEAR_OUTCARD, this.clearOutCard)
		//有人出牌
		this.addModelListener(GJEvent.GAME_PLAYER_OUT_CARD, this.playerOutCard);
		//有人出牌
		this.addModelListener(GJEvent.GAME_TURN_OVER_CARD, this.playerTurnoverCard);
		//弃牌
		this.addModelListener(GJEvent.GAME_DISCARD, this.onPlayerDiscard);
		//弃牌
		this.addModelListener(GJEvent.GAME_PLAYER_TAKE_OPERATION, this.onPlayerTakeOperation);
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
		
		this.addModelListener(GJEvent.GAME_OVER_SHOW_HAND_CARDS, this.onGameOverShowHandCards);
				
		//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
	}
	//预加载
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
	}

	onLoad() {
		this.node_OutCard = this.node.getChildByName("outCardNode");
		this.node_HandCard = this.node.getChildByName("handCardNode");
		this.node_ShowCard = this.node.getChildByName("showCardNode");
		this.getCardPrefab();

		// 更新摆牌靠边位置
		let width = view.getVisibleSize().width;
		let height = view.getVisibleSize().height;
		let widthBoarder = (width >= 1440) ? 57 : 0;
		this.baiCardNodeList.forEach(baiNode => {
			if(baiNode.getComponent(Widget).left > 0) {
				baiNode.getComponent(Widget).left += widthBoarder;
			}
			if(baiNode.getComponent(Widget).right > 0) {
				baiNode.getComponent(Widget).right += widthBoarder;
			}
		})
		this.huNumLabelList.forEach(huNumLabel => {
			if(huNumLabel.getComponent(Widget).left > 0) {
				huNumLabel.getComponent(Widget).left += widthBoarder;
			}
			if(huNumLabel.getComponent(Widget).right > 0) {
				huNumLabel.getComponent(Widget).right += widthBoarder;
			}
		})
	};

	//牌桌初始化
	clearDesk() {
		this.print("牌桌初始化============>");
		//重置手牌
		EventManager.dispatch(GJEvent.GAME_RESET_HAND_CARD);

		// for (let card of this.node_OutCard.children) {
		// 	card.destroy();
		// }
		// for (let card of this.node_ShowCard.children) {
		// 	card.destroy();
		// }

		this.node_OutCard.removeAllChildren();
		this.baiCardNodeList.forEach(v => {
			v.removeAllChildren();
		})
		this.discardNodeList.forEach(v => {
			v.removeAllChildren();
		});
		this.huNumLabelList.forEach(v => {
			v.string = '';
		});
		this._huNumList = [];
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
	}

	//清理出的牌
	clearOutCard() {
		this.print("清除手牌>>>>>>>>>>>>>>>>>>");

		this.node_OutCard.removeAllChildren();

		EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, 0, GJConstant.PlayCardStateShowCode.STATE_NULL);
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

		EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, GJConstant.PlayCardStateShowCode.STATE_NULL);

		let seatId = param.seatId;
		//隐藏闹钟
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		this.showOutCard(seatId, param.card, false);
	}

	//翻转牌
	playerTurnoverCard(event, param, isReconnect = false) {
		this.print("翻转牌==============>");

		EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, GJConstant.PlayCardStateShowCode.STATE_NULL);

		let seatId = param.seatId;
		//隐藏闹钟
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);

		this.showOutCard(seatId, param.card, true);
	}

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

	onUserPlayStart(event, param) {
		this.print("出牌开始============>");

		if(param.isNew) {
			GCache.Desk.resetOpData();
			// this.scheduleOnce(()=> {
				this.clearOutCard();
			// }, 0.5);
		}

		EventManager.dispatch(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, param.userId, GJConstant.PlayCardStateShowCode.STATE_NULL);

		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.userId)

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
		
	}

	/**接收到发牌消息*/
	onDealCard(event, isFast, lastCard = 0, isReconnect = false) {
		if(isFast) {
			return;
		}

		let dealCardNode = this.node.getChildByName("dealCardNode");
		this.getPreLoaderRes(GJRes.Prefab_DealCard.bundle, GJRes.Prefab_DealCard.path, Prefab, (node) => {
			dealCardNode.destroyAllChildren();
            dealCardNode.addChild(node);
			let comp = node.getComponent("dealCardsPrefabCtr");
			
			if(comp) {
				let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌
				comp.setData(handCardMap?.length, lastCard, () => {
					EventManager.dispatch(GJEvent.GAME_FINISH_FAPAI);
				}, isReconnect)
			}
		})
	}

	onReconnect(event, respData) {
		// let curRound = respData.roomInfo.curRound;

		// if(!curRound) {
		// 	return;
		// }

		// let lastPlay = curRound.lastPlay;
		// if(!lastPlay) {
		// 	return;
		// }

		// this.playerOutCard(event, lastPlay, true);

		let lastCard = respData.gameInfo.lastCard;
		this.onDealCard(event, false, lastCard, true);
	}

	addBaiCardItem(seatId: number, cards: number[], opCard: number, huNum: number, winCard = -1, isLong = false) {
		if(!this.baiCardNodeList[seatId]) {
			return;
		}

		let baiNode = instantiate(this.baiItemPref)
		baiNode.getComponent(baiCardItemPrefabCtr).init(cards, opCard, winCard, isLong);
		baiNode.parent = this.baiCardNodeList[seatId];
		if(seatId != 0) {
			baiNode.getComponent(UITransform).anchorPoint = v2(0.5, 1);
		}

		// 胡数量增加
		if(!this._huNumList[seatId]) {
			this._huNumList[seatId] = 0;
		}

		this._huNumList[seatId] += huNum;
		if(this._huNumList[seatId] > 0) {
			this.huNumLabelList[seatId].string = this._huNumList[seatId].toString() + "h";
		}
	}

	addDiscard(seatId: number, card: number) {
		if(!this.discardNodeList[seatId]) {
			return;
		}

		let cardNode = instantiate(this.cardPref)
		cardNode.getComponent(eqsCardPrefabCtr).init(card, GJConstant.EqsCardShowType.DISCARD);
		cardNode.parent = this.discardNodeList[seatId];
	}

	// 显示出牌
	showOutCard(seatId: number, card: number, isTurnoverCard: boolean = true) {
		// 删除原来的出牌
		this.node_OutCard.removeAllChildren();

		let cardNode = instantiate(this.cardPref)
		cardNode.getComponent(eqsCardPrefabCtr).init(card, GJConstant.EqsCardShowType.OUT_CARD);
		cardNode.parent = this.node_OutCard;

		// 位置
		let outPutPos = GJConstant.outPutCardPos[seatId];
		let movePosList = [
			-80,
			-80,
			80
		]

		// 移动距离
		let movePosX = movePosList[seatId];
		if(isTurnoverCard) {
			movePosX = -movePosX;
			if(seatId == 0) {
				movePosX = 0;
			}
		}

		cardNode.position = v3(-movePosX, 0, 0).add(outPutPos);
		// 出牌位置
		if(seatId == 0 && !isTurnoverCard) { 
			if(RoomMgr.getInstance().outCardPos) {
				cardNode.worldPosition = RoomMgr.getInstance().outCardPos;
				RoomMgr.getInstance().outCardPos = null;
			}
		}

		//执行入场动画
		tween(cardNode)
		.to(0.3, {position: outPutPos})
		.start()
	}

	// 玩家弃牌
	onPlayerDiscard(event, param) {
		this.addDiscard(param.seatId, param.discard);
	}

	// 玩家操作
	onPlayerTakeOperation(event, param) {
		if(param && param.opts.length > 0) {
			param.opts.forEach(opt => {
				this.addBaiCardItem(param.seatId, opt.baiCards, opt.card, opt.huNum, -1, opt.opCode == GJConstant.EqsOPType.OP_LONG);
			})
		}
	}

	// 游戏结束，显示手牌
	onGameOverShowHandCards(event, settleData, winUserId) {
		settleData.playerInfo.forEach(playerInfo => {
			let seatId = playerInfo.localSeatId;

			let selfHandCards = [];
			// 不显示自己
			// if(seatId != 0) {
				// let cardMap = GJPokerhHelper.sortBySize(playerInfo.handCards);
				// 是别人，又是赢的玩家，刷新摆牌
				if(playerInfo.userId == winUserId && seatId != 0) {
					// 先删除原来的
					if(this.baiCardNodeList[seatId]) {
						this.baiCardNodeList[seatId].removeAllChildren();
					}
					//庄子牌没在手牌列表中，从赢摆牌列表中抽出来
					settleData.winnerBaiCards.forEach(baiInfo => {
						if(baiInfo.opCode != GJConstant.EqsOPType.OP_KANZHANG) {
							let cards = GJPokerhHelper.getCardsByOptCode(baiInfo.opCard, baiInfo.opCode);

							this.addBaiCardItem(seatId, cards, baiInfo.opCard, 0);
						}
					})
				}

				// 增加一个空白行
				let showWinCard = -1;
				this.addBaiCardItem(seatId, [], 0, 0);
				if(playerInfo.userId == winUserId) {
					showWinCard = RoomMgr.getInstance().lastShowCard;

					//庄子牌没在手牌列表中，从赢摆牌列表中抽出来
					settleData.winnerBaiCards.forEach(baiInfo => {
						if(baiInfo.opCode == GJConstant.EqsOPType.OP_KANZHANG) {
							let cards = GJPokerhHelper.getCardsByOptCode(baiInfo.opCard, baiInfo.opCode);

							if(seatId == 0) {
								selfHandCards = selfHandCards.concat(cards);
							}
							else {
								this.addBaiCardItem(seatId, cards, 0, 0, showWinCard);
								if(cards.indexOf(showWinCard) != -1) {
									showWinCard = -1;
								}
							}
						}
					})
				}
				playerInfo.handCards.forEach(info => {
					if(seatId == 0) {
						selfHandCards = selfHandCards.concat(info.cards);
					}
					else {
						this.addBaiCardItem(seatId, info.cards, 0, 0, showWinCard);
						if(info.cards.indexOf(showWinCard) != -1) {
							showWinCard = -1;
						}
					}
				})
			// }

			if(seatId == 0 && playerInfo.userId == winUserId) {
				let handCards = PlayerMgr.getInstance().getMyhands();
				handCards.push(showWinCard);
				PlayerMgr.getInstance().updateMyhands(handCards);
				//toui:通知UI开始发牌
				EventManager.dispatch(GJEvent.GAME_START_FAPAI, true, true);
			}
		});
	}
}

