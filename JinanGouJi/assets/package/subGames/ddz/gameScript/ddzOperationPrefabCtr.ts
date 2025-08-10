import { Button, EventTouch, Label, Node, Sprite, Tween, Vec3, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { DDZConstant } from './common/DDZConstant';
import { DDZController } from './common/DDZController';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';
import { PokerHelper } from './common/PokerHelper';
import { AiManager } from './common/ai/AiManager';
import { Card } from './common/ai/Card';
import { GameAiCard, GameAiCardInfo } from './common/ai/CardConfig';
import { Game } from './common/idl/Game';
import { ddzCardPrefabCtr } from './ddzCardPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzOperationPrefabCtr
 * URL = db://assets/packge/subGames/ddz/gameScript/ddzOperationPrefabCtr.ts
 * Time = Sun Apr 24 2022 11:45:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzOperationPrefabCtr')

//方便编辑器识别的菜单项目
@menu('package/ddz/ddzOperationPrefabCtr')

export class ddzOperationPrefabCtr extends BaseComponent {

	//准备节点
	@property({ tooltip: "准备操作节点", type: Node })
	prepareNode: Node = null!;

	//准备提示文字
	@property({ tooltip: "准备提示文字", type: Node })
	prepareTipsLabel: Node = null!;

	//出牌操作节点
	@property({ tooltip: "出牌操作节点", type: Node })
	outCardNode: Node = null!;

    //出牌操作节点
	@property({ tooltip: "出牌操作节点", type: Node })
	outCardPassNode: Node = null!;

	//叫分节点
	@property({ tooltip: "叫分节点", type: Node })
	callScoreNode: Node = null!;

	//叫抢地主节点
	@property({ tooltip: "叫抢地主节点", type: Node })
	landLordNode: Node = null!;

	//加倍节点
	@property({ tooltip: "加倍节点", type: Node })
	multipleNode: Node = null!;

	//亮牌节点
	@property({ tooltip: "亮牌节点", type: Node })
	showCardsNode: Node = null!;

	//准备倒计时文字组件
	@property({ tooltip: "准备倒计时文字组件", type: Label })
	readyTime: Label = null!;
	@property({ tooltip: "换桌倒计时文字组件", type: Label })
	matchTime: Label = null!;

	/** 当前提示索引 */
	currowPromitIndex: number = 0;
	/** 当前提示结果集 */
	currowPromitMaps = [];

	//所有操作节点
	_allNodeOption = [];
	//上一个操作
	_lastOpt = null;
	//当前的操作
	_currowOpt = null;
	//传入的数据
	_currowData = null;
	//当前选中的牌值
	_currowChooseHanderCardsMap: [];
	//当前选中手牌对象
	_currowChooseHanderCards: [];
	//操作记录(非重复)
	_optRecordList = [];

	//匹配中动画句柄
	_handlerMatchingAni = null;
	//当前匹配文本索引
	_currowMathingTxtIndex = 0;
	//当前匹配文本索引
	_noBiggerSchedule = 0;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//隐藏操作的回调
		this.addModelListener(DDZEvent.GAME_OPTION_HIDE, this.onOptionCallback);
		//通知手牌记录有更新
		this.addModelListener(DDZEvent.GAME_TOAST_HANDCARD_RECORD, this.onToastHanderCardsUpdate);
		//通知倒计时有更新
		this.addModelListener(DDZEvent.GAME_TOAST_CLOCK_UPDATE, this.onToastClockUpdate);
		//通知倒计时停止
		this.addModelListener(DDZEvent.GAME_TOAST_CLOCK_STOP, this.onToastClockStop);
		//网络重连
		this.addModelListener(DDZEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//房间状态有改变
		this.addModelListener(AppEvent.GAME_ROOM_STATE_CHANGE, this.receiveRoomStateChange)
	}

	onLoad() {
		this._allNodeOption = [
			this.prepareNode,
			this.outCardNode,
			this.callScoreNode,
			this.landLordNode,
			this.multipleNode,
		]
		this.updateOption();
	};

	start() {

	};
	//设置当前操作code
	setCurState(code, data = null) {
		this._currowOpt = code;

		if (this._optRecordList.length == 0) {
			this._optRecordList.push(this._currowOpt);
			this._lastOpt = null;
		} else {

			if (this._optRecordList[this._optRecordList.length - 1] != this._currowOpt) {
				this._optRecordList.push(this._currowOpt);
			}
			this._lastOpt = this._optRecordList[this._optRecordList.length - 1];
		}

		if (data != null && data != undefined) {
			this._currowData = data;
		}
		this.updateOption();
	}
	//获取当前操作code
	getCurState(code) {
		this._currowOpt = code;
		this.updateOption()
	}

	//更新操作
	updateOption(data = null) {
		this.chooseShowOne();
		switch (this._currowOpt) {
			case DDZConstant.OPT_STATE.START_READY://准备
				this.showOptReady();
				break;
			case DDZConstant.OPT_STATE.REFRESH_READY://刷新准备
				this.refreshShowReady();
				break;
			case DDZConstant.OPT_STATE.START_CHUPAI://出牌
				this.showOptOutCard();
				break;
			case DDZConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
				this.showOptOutCard(true);
				break;
			case DDZConstant.OPT_STATE.START_CALL_SCORE://叫分
				this.showCallScore();
				break;
			case DDZConstant.OPT_STATE.START_LAND_LORD://叫抢地主
				this.showLandLord();
				break;
			case DDZConstant.OPT_STATE.START_MULTIPLE://加倍
				this.showMultiple()
				break;
			case DDZConstant.OPT_STATE.START_SHOW_CARDS://亮牌
				this.showShowCards()
				break;
			default:
				break;
		}
	}
	//操作事件的回调函数
	onOptionCallback(event, state) {
		console.log("操作回调", state)
		if (state == DDZConstant.OPT_STATE.FINISH_SHOW_CARDS) {
			this.showCardsNode.active = false;
			return;
		}
		if (state == DDZConstant.OPT_STATE.FINISH_CHUPAI) {
			this.outCardNode.active = false;
		} else if (state == DDZConstant.OPT_STATE.FINISH_REQ_READY) {
			this.prepareNode.active = false;
		} else if (state == DDZConstant.OPT_STATE.FINISH_CALL_SCORE) {
			this.callScoreNode.active = false;
		} else if (state == DDZConstant.OPT_STATE.FINISH_LAND_LORD) {
			this.landLordNode.active = false;
		}else if (state == DDZConstant.OPT_STATE.FINISH_MULTIPLE) {
			this.multipleNode.active = false;
		}else if (state == DDZConstant.OPT_STATE.FINISH_SHOW_CARDS) {
			this.showCardsNode.active = false;
		}
		this.btnDisable();
		if (state != null && state != undefined) {
			EventManager.dispatch(DDZEvent.GAME_OPT_TIPS_HIDE);
		}
		else {
			this._allNodeOption.forEach(node => {
				node.active = false;
			})
		}

		this.stopSchedulerOnce(this._noBiggerSchedule);
	}

	//点击音效
	clickEffect() {
		EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Button_Click);
	}

	//通知:手牌有更新
	onToastHanderCardsUpdate(event, chooseCardsRecord: Map<any, any>) {
		let currowChooseCards: any = [];
		let currowCardsMap: any = [];

		chooseCardsRecord.forEach((card, key) => {
			if (card && card.isValid == true) {
				let comp = card.getComponent(ddzCardPrefabCtr);
				if (comp && comp.cardMap) {
					currowCardsMap.push(comp.cardMap);
				}
				currowChooseCards.push(card);
			}
		})
		this._currowChooseHanderCardsMap = currowCardsMap;
		this._currowChooseHanderCards = currowChooseCards;

		let canReset = this._currowChooseHanderCardsMap.length > 0;
		let resetNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_reselect");
		// 重置
		resetNode.getComponent(Sprite).grayscale = !canReset;
		resetNode.getComponent(Button).interactable = canReset;
	}
	//通知倒计时有更新
	onToastClockUpdate(event, time, key) {
		if (key == DDZConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			this.prepareTipsLabel.active = Utils.number_valueOf(time) > 0;
		}
	}
	//通知倒计时停止了
	onToastClockStop(event, time, key) {
		if (key == DDZConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			console.log("准备 倒计时结束====>>");
		} else if (key == DDZConstant.COUNT_TIME_TYPE.OPT_GAIZHU) {
			//隐藏闹钟
			// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
			console.log("改主 倒计时结束====>>");
		}
	}

	//点击准备
	onPrepareClick(e: any) {
		this.clickEffect();
		if(!GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			return;
		}
		EventManager.dispatch(DDZEvent.NET_REQ_PLAYER_READY);
		this.btnDisable();
	}

	private _resetMatchState(){
		this.matchTime.string = "重新匹配";
		this.matchTime.unscheduleAllCallbacks();
		let btnChangeTable = this.prepareNode.getChildByName("btn_changeTable");
		btnChangeTable.getComponent(Button).interactable = true;
		btnChangeTable.getComponent(Sprite).grayscale = false;
	}

	//重新匹配
	onClickReMatch(e: any) {
		let btnChangeTable = this.prepareNode.getChildByName("btn_changeTable");
		btnChangeTable.getComponent(Button).interactable = false;
		btnChangeTable.getComponent(Sprite).grayscale = true;
		let time = 3
		this.matchTime.string = `匹配(${time})`;
		this.matchTime.schedule(()=>{
			time --;
			this.matchTime.string = `匹配(${time})`;
			if(time == 0){
				this._resetMatchState();
			}
		},1)

		this.clickEffect();
		if(!GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			return;
		}
		EventManager.dispatch(DDZEvent.NET_REQ_GAME_CHANGE_DESK,true);
	}

	//显示准备操作
	showOptReady() {
		let btnChangeTable = this.prepareNode.getChildByName("btn_changeTable");
		let btnReady = this.prepareNode.getChildByName("btn_ready");

		let myPlayer = PlayerMgr.getInstance().getMyPlayerInfo();
		if (myPlayer != null) {
			if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
                btnChangeTable.active = false;
                btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";
                this.prepareNode.active = false;
            } else if (myPlayer.isReady == 1) {//已准备 只显示换桌
				if (GCache.Desk.isHaveChangeTable == false) {
					btnChangeTable.active = false;
				} else {
					btnChangeTable.position = new Vec3(0, btnChangeTable.position.y, btnChangeTable.position.z);
					btnChangeTable.active = true;
				}
				btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";
			} else if (GCache.User.LoginRoomState == false) {//未登录 只显示换桌

				btnChangeTable.position = new Vec3(0, btnChangeTable.position.y, btnChangeTable.position.z);
				btnChangeTable.active = true;
				btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";

			} else {//显示准备和换桌
				if (GCache.Desk.isHaveChangeTable == false) {//只显示准备
					btnReady.position = new Vec3(0, btnReady.position.y, btnReady.position.z);
					btnChangeTable.active = false;
					btnReady.active = true;
				} else {
					btnChangeTable.position = new Vec3(-200, btnChangeTable.position.y, btnChangeTable.position.z);
					btnReady.position = new Vec3(200, btnReady.position.y, btnReady.position.z);
					btnChangeTable.active = GCache.Desk.isPlayIng() == false;
					btnReady.active = true;
				}
				if (DDZController.getInstance().CheckCountTimeState(DDZConstant.COUNT_TIME_TYPE.READY)) {
					this.prepareTipsLabel.active = true;
				} else {
					this.prepareTipsLabel.active = false;
				}
			}
			this.prepareNode.active = (myPlayer.isAi != 1)
		} else {
            if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
                btnChangeTable.active = false;
                btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";
                this.prepareNode.active = false;
            } else {
                this.prepareNode.active = true;
    
                this.prepareTipsLabel.active = false;
                this.readyTime.string = "";
            }
		}

	}
	//刷新显示的准备操作
	refreshShowReady() {
		let isTrueRefresh = this._lastOpt == DDZConstant.OPT_STATE.START_READY || this._lastOpt == DDZConstant.OPT_STATE.REFRESH_READY
		if (isTrueRefresh != true) {
			return;
		}

		if(GCache.Desk.getRoomStates() >= GConstants.GameRoomState.STATUS_START) {
			return;
		}
		console.log("刷新显示的准备操作: 上一个操作：", this._lastOpt, isTrueRefresh, GCache.Desk.isHaveChangeTable)
		this.showOptReady();
	}
	
	//出牌提示
	onClickOutCardTip() {
		this.clickEffect();

        let tiShiInfo = AiManager.getInstance().getTips();
        if (tiShiInfo) {
            let cardsMap = [];
            let cards = tiShiInfo.cardList;
            cards.forEach(card => {
                cardsMap.push(PokerHelper.key2Local(card.byte))
            })
            EventManager.dispatch(DDZEvent.GAME_PLAY_TIPS, cardsMap);
        }
		else {
			EventManager.dispatch(DDZEvent.NET_REQ_PLAY_CARD_PASS)
		}
	}

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		
		let lastCards = [];
		let cardType = DDZConstant.CARD_TYPE.ERROR;
		let lastOutCardInfo = GCache.Desk.getLastOpData(DDZConstant.PlayCardOPCode.PLAY_OP_CALL);
		if (lastOutCardInfo) {
			lastCards = lastOutCardInfo.cards;
			cardType = lastOutCardInfo.type;
		}
		this.outCardNode.active = true;
        
        let bigger = AiManager.getInstance().getOutCardFlag();
        // if (bigger) {
			this.outCardPassNode.active = false;
            if (isFailError) {
                this.outCardNode.active = true;
            } else {
                
                if (GCache.Desk) {
                    this.outCardNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
                } else {
                    this.outCardNode.active = true;
                }
            }
		// }
		if (!bigger) {
			this.outCardPassNode.active = true;

			let seatId = 0
			let clockData = {
				seatId: seatId,
				countdown: 5
			}
			EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, clockData);

			this._noBiggerSchedule = this.addSchedulerOnce(5, () => {
				EventManager.dispatch(DDZEvent.NET_REQ_PLAY_CARD_PASS);
			})
        }

		
		let resetNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_reselect");
		let passNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_pass");
		let isPass = true
		// 让牌是否显示
		if(this._currowData && this._currowData.isNew == 1) {
			isPass = false;
		}
		

		let canRest = this._currowChooseHanderCards ? this._currowChooseHanderCards.length > 0 : false;
		// 重置
		resetNode.getComponent(Sprite).grayscale = !canRest;
		resetNode.getComponent(Button).interactable = canRest;
		// 过牌
		passNode.getComponent(Sprite).grayscale = !isPass
		passNode.getComponent(Button).interactable = isPass;

		// 是否有牌可出
		let playBtnNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_outCard");
		let noPlayNode = this.outCardNode.getChildByName("no_bg");
		// 是否有牌
		playBtnNode.getComponent(Sprite).grayscale = !bigger;
		playBtnNode.getComponent(Button).interactable = bigger;
		noPlayNode.active = !bigger;
	}

	//显示叫分
	showCallScore() {
		let multiple = 0;
		if(RoomMgr.getInstance().roomCfg && RoomMgr.getInstance().roomCfg.multipleTotal) {
			multiple = RoomMgr.getInstance().roomCfg.multipleTotal
		}
		let callBtnList = [];
		callBtnList.push(this.callScoreNode.getChildByName("btn_no"));
		callBtnList.push(this.callScoreNode.getChildByName("btn_call1"));
		callBtnList.push(this.callScoreNode.getChildByName("btn_call2"));
		callBtnList.push(this.callScoreNode.getChildByName("btn_call3"));
		// 必叫处理
		let isMustCall = this._currowData.isMustCall;
		callBtnList[0].getComponent(Sprite).grayscale = isMustCall;
		callBtnList[0].getComponent(Button).interactable = !isMustCall;
		if(isMustCall) {
			EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW,DDZConstant.PlayTipTextConfig.MUST_CALL, 3);
		}
		// 不能叫的分置灰
		for(let index = 1; index < 4; ++index) {
			let btnNode = callBtnList[index];
			let isCanCall = multiple < index;
			
			btnNode.getComponent(Sprite).grayscale = !isCanCall;
			btnNode.getComponent(Button).interactable = isCanCall;
			
		}
		this.callScoreNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//叫抢地主
	showLandLord() {
		let isCall = this._currowData.actionStatus == 1;
		
		let noCallNode = this.landLordNode.getChildByName("btn_noCall");
		let callNode = this.landLordNode.getChildByName("btn_call");
		let noContendNode = this.landLordNode.getChildByName("btn_noContend");
		let contendNode = this.landLordNode.getChildByName("btn_contend");
		
		noCallNode.active = isCall;
		callNode.active = isCall;
		noContendNode.active = !isCall;
		contendNode.active = !isCall;
		// 必叫处理
		let isMustCall = this._currowData.isMustCall;
		noCallNode.getComponent(Sprite).grayscale = isMustCall;
		noCallNode.getComponent(Button).interactable = !isMustCall;
		noContendNode.getComponent(Sprite).grayscale = isMustCall;
		noContendNode.getComponent(Button).interactable = !isMustCall;
		if(isMustCall) {
			EventManager.dispatch(DDZEvent.GAME_PLAYER_OPT_TIPS_SHOW,DDZConstant.PlayTipTextConfig.MUST_CALL, 3);
		}

		this.landLordNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示加倍 
	showMultiple() {
		let superBtn = this.multipleNode.getChildByName("btn_super");
		let countLabel = superBtn.getChildByName("tag").getChildByName("numLabel").getComponent(Label);

		let propInfo = GCache.BackPack.getDataByBoxItemID(GConstants.UserPropsType.TYPE_SUPER_MULTIPLE);
		let superPropNum = 0
		if(propInfo){
            superPropNum = propInfo['number'] || 0;
        }
		countLabel.string = superPropNum.toString();

		let canSuper = superPropNum > 0;
		
		superBtn.getComponent(Sprite).grayscale = !canSuper;
		superBtn.getComponent(Button).interactable = canSuper;

		this.multipleNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示亮牌 
	showShowCards() {
		this.showCardsNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_SHOW, {});
	}


	//出牌操作
	onClickOutCard() {
		this.clickEffect();
		EventManager.dispatch(DDZEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this._currowChooseHanderCards)
        let tipsView = this.outCardNode.getChildByName("tipsView");
        Tween.stopAllByTarget(tipsView);
        tipsView.active = false;

        let localCards = this._currowChooseHanderCardsMap;
        // 出牌操作牌型校验逻辑
        if (Utils.table_isEmpty(localCards)) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请选择要出的牌"})
            return;
        }

        let cardList: GameAiCard[] = [];
        localCards.forEach((value, index, array) => {
            let byte = PokerHelper.key2Server(value[0], value[1]);
            let card: GameAiCard = Card.getCardsFromByte(byte);
            cardList.push(card);
        });

        let cardInfo: GameAiCardInfo = {
            cardList: cardList,
        }
        // let [result, data] = AiManager.getInstance().checkOutCard(cardInfo);
        // if (result) {
            EventManager.dispatch(DDZEvent.NET_REQ_PLAY_CARD, this._currowChooseHanderCardsMap, 1)
        // } else {
        //     EventManager.dispatch(DDZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
            
        //     tipsView.active = true;
        //     tween(tipsView)
        //         .delay(1)
        //         .call(() => {
        //             if (tipsView && tipsView.isValid) {
        //                 tipsView.active = false;
        //             }
        //         })
        //         .start();
        // }

	}

	//过牌操作
	onClickPassOutCard() {
		this.clickEffect();
		EventManager.dispatch(DDZEvent.NET_REQ_PLAY_CARD_PASS)
	}

    //重选
	onClickReSelect() {
		this.clickEffect();
		AiManager.getInstance().resetTipsIndex();
        EventManager.dispatch(DDZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
	}

	//让牌操作
	onClickLeftOtherOutCard() {
		this.clickEffect();
		EventManager.dispatch(DDZEvent.NET_REQ_PLAY_CARD, [])
	}

	// 点击叫分
	onClickCallScore(event: EventTouch, custom: string) {
		this.clickEffect();
		let score = Number(custom);
		
		EventManager.dispatch(DDZEvent.NET_REQ_CALL_SCORE, score);
	}

	// 点击叫抢地主
	onClickLandLord(event: EventTouch, custom: string) {
		this.clickEffect();
		let score = Number(custom);
		
		EventManager.dispatch(DDZEvent.NET_REQ_LANDLORD, score);
	}

	// 点击加倍
	onClickMultiple(event: EventTouch, custom: string) {
		this.clickEffect();
		let score = Number(custom);
		
		EventManager.dispatch(DDZEvent.NET_REQ_ROOM_MULTIPLE, score);
	}
	// 点击亮牌
	onClickShowCards() {
		this.clickEffect();
		
		EventManager.dispatch(DDZEvent.NET_REQ_SHOW_CARDS, 0);
	}

	//隐藏操作界面
	btnDisable() {
		this._allNodeOption.forEach(node => {
			node.active = false;
		})
		// EventManager.dispatch(DDZEvent.GAME_VIEW_CLOCK_HIDE);
	}


	//只显示一个操作界面
	chooseShowOne(node = null) {
		this._allNodeOption.forEach((child, index) => {
			child.active = (child == node);
		})
	}
	onReconnect(event, respData: Game.LoginRequest) {
		// // 宣点选择
		// if(respData.roomInfo.roomStat == DDZConstant.GameStatus.XUAN_DIAN) {
		// 	if(PlayerMgr.getInstance().myPlayerInfo.xuanStat == DDZConstant.PlayXuanStat.CHOOSE) {
		// 		this.showXuanDian();
		// 	}
		// }
		// // 买4选择
		// if(respData.roomInfo.roomStat == DDZConstant.GameStatus.BUY_4) {
		// 	if(PlayerMgr.getInstance().myPlayerInfo.buy4Stat == GConstants.BuyStat.CHOOSE) {
		// 		this.showBuy4();
		// 	}
		// }
		// // 出牌选择
		// if(respData.roomInfo.roomStat == DDZConstant.GameStatus.REVO_PLAY ||
		// 	respData.roomInfo.roomStat == DDZConstant.GameStatus.PLAY_CARD
		// ) {
		// 	let curRound = respData.roomInfo.curRound;
		// 	if(curRound.users.indexOf(GCache.User.getUserMid()) != -1) {
		// 		this.showOptOutCard();
		// 	}
		// }
		// // 烧牌选择
		// if(PlayerMgr.getInstance().myPlayerInfo.shaoStat == GConstants.SHAOSTAT.CHOOSE) {
		// 	this.showShaoCard();
		// }
	}
	/** 房间状态改变 */
	protected receiveRoomStateChange(event = null, curStat, param = null) {
		if(curStat >= GConstants.GameRoomState.STATUS_START) {
			this.prepareNode.active = false;
		}
	}

	//销毁
	onDestroy() {

	};
}
