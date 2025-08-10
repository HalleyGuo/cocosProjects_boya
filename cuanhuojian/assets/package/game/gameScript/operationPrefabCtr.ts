import { Button, Label, Node, Sprite, Tween, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJConstant } from './common/GJConstant';
import { GJController } from './common/GJController';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { Card } from './common/ai/Card';
import { GameAiCard, GameAiCardInfo } from './common/ai/CardConfig';
import { Game } from './common/idl/Game';
const { ccclass, property, menu } = _decorator;

/**
 * Name = operationPrefabCtr
 * URL = db://assets/resources/game_gj/operationPrefabCtr.ts
 * Time = Sun Apr 24 2022 11:45:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('operationPrefabCtr')

//方便编辑器识别的菜单项目
@menu('package/game_gj/operationPrefabCtr')

export class operationPrefabCtr extends BaseComponent {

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

	//立棍节点
	@property({ tooltip: "立棍操作节点", type: Node })
	liGunNode: Node = null!;

	//同意节点
	@property({ tooltip: "同意操作节点", type: Node })
	agreeNode: Node = null!;

	//撅棍节点
	@property({ tooltip: "撅棍节点", type: Node })
	jueGunNode: Node = null!;

	//叉节点
	@property({ tooltip: "叉节点", type: Node })
	chaNode: Node = null!;

	//勾节点
	@property({ tooltip: "勾节点", type: Node })
	gouNode: Node = null!;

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

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//隐藏操作的回调
		this.addModelListener(GJEvent.GAME_OPTION_HIDE, this.onOptionCallback);
		//通知手牌记录有更新
		this.addModelListener(GJEvent.GAME_TOAST_HANDCARD_RECORD, this.onToastHanderCardsUpdate);
		//通知倒计时有更新
		this.addModelListener(GJEvent.GAME_TOAST_CLOCK_UPDATE, this.onToastClockUpdate);
		//通知倒计时停止
		this.addModelListener(GJEvent.GAME_TOAST_CLOCK_STOP, this.onToastClockStop);
		//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//房间状态有改变
		this.addModelListener(AppEvent.GAME_ROOM_STATE_CHANGE, this.receiveRoomStateChange)
        //托管状态更新
		this.addModelListener(GJEvent.GAME_USER_AI_CHANGE, this.updateRobot)
	}

	onLoad() {
		this._allNodeOption = [
			this.prepareNode,
			this.outCardNode,
			this.liGunNode,
			this.agreeNode,
			this.jueGunNode,
			this.chaNode,
			this.gouNode,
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
			case GJConstant.OPT_STATE.START_READY://准备
				this.showOptReady();
				break;
			case GJConstant.OPT_STATE.REFRESH_READY://刷新准备
				this.refreshShowReady();
				break;
			case GJConstant.OPT_STATE.START_CHUPAI://出牌
				this.showOptOutCard();
				break;
			case GJConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
				this.showOptOutCard(true);
				break;
			case GJConstant.OPT_STATE.START_LIGUN://立棍
				this.showLiGun();
				break;
			case GJConstant.OPT_STATE.START_JUEGUN://撅棍
				this.showJueGun();
				break;
			case GJConstant.OPT_STATE.START_AGREE://同意
				this.showAgree()
				break;
			case GJConstant.OPT_STATE.START_CHA://叉
				this.showCha();
				break;
			case GJConstant.OPT_STATE.START_GOU://勾
				this.showGou();
				break;
			default:
				break;
		}
	}
	//操作事件的回调函数
	onOptionCallback(event, state) {
		console.log("操作回调", state)
		if (state == GJConstant.OPT_STATE.FINISH_CHUPAI) {
			this.outCardNode.active = false;
		} else if (state == GJConstant.OPT_STATE.FINISH_LIGUN) {
			this.liGunNode.active = false;
		} else if (state == GJConstant.OPT_STATE.FINISH_AGREE) {
			this.agreeNode.active = false;
		}else if (state == GJConstant.OPT_STATE.FINISH_JUEGUN) {
			this.jueGunNode.active = false;
		}else if (state == GJConstant.OPT_STATE.FINISH_CHA) {
			this.chaNode.active = false;
		}else if (state == GJConstant.OPT_STATE.FINISH_GOU) {
			this.gouNode.active = false;
		}
		this.btnDisable();
		if (state != null && state != undefined) {
			EventManager.dispatch(GJEvent.GAME_OPT_TIPS_HIDE);
		}
		else {
			this._allNodeOption.forEach(node => {
				node.active = false;
			})
		}
        this._currowOpt = null;
        this._currowData = null;
	}

	//点击音效
	clickEffect() {
		EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Button_Click);
	}

	//通知:手牌有更新
	onToastHanderCardsUpdate(event, chooseCardsRecord: Map<any, any>) {
		let currowChooseCards: any = [];
		let currowCardsMap: any = [];

		chooseCardsRecord.forEach((card, key) => {
			if (card && card.isValid == true) {
				let comp = card.getComponent("cardPrefabCtr");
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
		if (key == GJConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			this.prepareTipsLabel.active = Utils.number_valueOf(time) > 0;
		}
	}
	//通知倒计时停止了
	onToastClockStop(event, time, key) {
		if (key == GJConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			console.log("准备 倒计时结束====>>");
		} else if (key == GJConstant.COUNT_TIME_TYPE.OPT_GAIZHU) {
			//隐藏闹钟
			// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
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
		EventManager.dispatch(GJEvent.NET_REQ_PLAYER_READY);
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
		EventManager.dispatch(GJEvent.NET_REQ_GAME_CHANGE_DESK);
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
				if (GJController.getInstance().CheckCountTimeState(GJConstant.COUNT_TIME_TYPE.READY)) {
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
		let isTrueRefresh = this._lastOpt == GJConstant.OPT_STATE.START_READY || this._lastOpt == GJConstant.OPT_STATE.REFRESH_READY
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
		if (this.currowPromitMaps.length <= 0) {
			
			let lastCards = [];
			let cardType = GJConstant.CARD_TYPE.NoType;
			let lastOutCardInfo = GCache.Desk.getLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);
			if (lastOutCardInfo) {
				lastCards = lastOutCardInfo.cards;
			}
			let handCards = PlayerMgr.getInstance().getMyPlayerInfo().cards;
			this.currowPromitMaps = GJPokerhHelper.getPromptValues(handCards, lastCards);
			this.currowPromitIndex = -1;
		}
		this.currowPromitIndex = this.currowPromitIndex + 1;
		if (this.currowPromitIndex >= this.currowPromitMaps.length) {
			this.currowPromitIndex = 0;
		}
		let cardsMap = this.currowPromitMaps[this.currowPromitIndex];
		if (Utils.table_isEmpty(cardsMap) == false) {
			//toui:玩家点击了提示出牌
			EventManager.dispatch(GJEvent.GAME_PLAY_TIPS, cardsMap);
		}
		else {
			EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, [])
		}
	}

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		
		let lastCards = [];
		let cardType = GJConstant.CARD_TYPE.NoType;
		let lastOutCardInfo = GCache.Desk.getLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);
		if (lastOutCardInfo) {
			lastCards = lastOutCardInfo.cards;
			cardType = lastOutCardInfo.type;
		}

		let handCards = [];

        if (PlayerMgr.getInstance().getMyPlayerInfo() && PlayerMgr.getInstance().getMyPlayerInfo().cards) {
            handCards = PlayerMgr.getInstance().getMyPlayerInfo().cards
        }
		// handCards = [34, 13, 28, 12, 25, 8, 23, 21, 52, 51];
		// lastCards = [];
		this.currowPromitMaps = GJPokerhHelper.getPromptValues(handCards, lastCards);
		this.currowPromitIndex = -1;
        
		this.outCardNode.active = true;
		let bigger = this.currowPromitMaps.length > 0;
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

	//显示立棍
	showLiGun() {
		this.liGunNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示同意
	showAgree() {
		this.agreeNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示撅棍
	showJueGun() {
		this.jueGunNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示烧牌
	showCha() {
		this.chaNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

    //显示勾
	showGou() {
		this.gouNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
	}


	//出牌操作
	onClickOutCard() {
		this.clickEffect();
		EventManager.dispatch(GJEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this._currowChooseHanderCards)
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
            let byte = GJPokerhHelper.key2Server(value[0], value[1]);
            let card: GameAiCard = Card.getCardsFromByte(byte);
            cardList.push(card);
        });

        let cardInfo: GameAiCardInfo = {
            cardList: cardList,
        }
        // let [result, data] = AiManager.getInstance().checkOutCard(cardInfo);
        // if (result) {
            EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, this._currowChooseHanderCardsMap, 1)
        // } else {
        //     EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
            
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
		EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, [])
	}

    //重选
	onClickReSelect() {
		this.clickEffect();
        EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
	}

	//让牌操作
	onClickLeftOtherOutCard() {
		this.clickEffect();
		EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, [])
	}

	// 点击立棍
	onClickLiGun() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_LIGUN, 1);
	}
	// 点击不立棍
	onClickNoLiGun() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_LIGUN, 0);
	}

	// 点击撅棍
	onClickJueGun() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_LIGUN, 1);
	}
	// 点击不撅棍
	onClickNoJueGun() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_LIGUN, 0);
	}

	// 点击同意
	onClickAgree() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_ISAGREE, 1);
	}
	// 点击不同意
	onClickNoAgree() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_ISAGREE, 0);
	}

	// 点击同意
	onClickCha() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_ISCHA, 1);
	}
	// 点击不同意
	onClickNoCha() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_ISCHA, 0);
	}

	// 点击同意
	onClickGou() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_ISGOU, 1);
	}
	// 点击不同意
	onClickNoGou() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_ISGOU, 0);
	}

	//隐藏操作界面
	btnDisable() {
		for (let node of this.node.children) {
			if (node.active == true) {
				node.active = false;
			}
		}
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_HIDE);
	}


	//只显示一个操作界面
	chooseShowOne(node = null) {
		this._allNodeOption.forEach((child, index) => {
			child.active = (child == node);
		})
	}
	onReconnect(event, respData: Game.LoginRequest) {
		// // 宣点选择
		// if(respData.roomInfo.roomStat == GJConstant.GameStatus.XUAN_DIAN) {
		// 	if(PlayerMgr.getInstance().myPlayerInfo.xuanStat == GJConstant.PlayXuanStat.CHOOSE) {
		// 		this.showXuanDian();
		// 	}
		// }
		// // 买4选择
		// if(respData.roomInfo.roomStat == GJConstant.GameStatus.BUY_4) {
		// 	if(PlayerMgr.getInstance().myPlayerInfo.buy4Stat == GConstants.BuyStat.CHOOSE) {
		// 		this.showBuy4();
		// 	}
		// }
		// // 出牌选择
		// if(respData.roomInfo.roomStat == GJConstant.GameStatus.REVO_PLAY ||
		// 	respData.roomInfo.roomStat == GJConstant.GameStatus.PLAY_CARD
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

    updateRobot(event = null, data = null) {
        if (this._currowOpt && this._currowData) {
            if (!PlayerMgr.getInstance().getIsMyPlayerAi()) {
                this.updateOption();
            }
        }
    }
	//销毁
	onDestroy() {

	};
}
