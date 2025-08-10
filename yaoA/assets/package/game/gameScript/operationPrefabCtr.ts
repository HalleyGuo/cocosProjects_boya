import { Button, Label, Node, Sprite, Tween, Vec3, _decorator, tween } from 'cc';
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
import { AiManager } from './common/ai/AiManager';
import { Card } from './common/ai/Card';
import { GameAiCard, GameAiCardInfo } from './common/ai/CardConfig';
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

    //干节点
	@property({ tooltip: "干节点", type: Node })
	ganNode: Node = null!;

    //yaoA节点
	@property({ tooltip: "yaoA节点", type: Node })
	yaoANode: Node = null!;

    //yaoA选择节点
	@property({ tooltip: "yaoA选择节点", type: Node })
	yaoASelectNode: Node = null!;

    //yaoA节点列表
	@property({ tooltip: "yaoA节点列表", type: [Node] })
	yaoANodeList: Node[] = [];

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
	}

	onLoad() {
		this._allNodeOption = [
			this.prepareNode,
			this.outCardNode,
            this.outCardPassNode,
			this.ganNode,
			this.yaoANode,
		]
	};

	start() {
		this.updateOption();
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
			case GJConstant.OPT_STATE.START_GAN://进贡
				this.showGanNode();
				break;
			case GJConstant.OPT_STATE.START_YAO_A://吃贡
				this.showYaoANode();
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
            this.outCardPassNode.active = false;
		// } else if (state == GJConstant.OPT_STATE.FINISH_TRIBUTE) {
		// 	this.jingongNode.active = false;
		// } else if (state == GJConstant.OPT_STATE.FINISH_EAT_TRIBUTE) {
		// 	this.fangongNode.active = false;
		// }else if (state == GJConstant.OPT_STATE.FINISH_XUAN_DIAN) {
		// 	this.xuanDianNode.active = false;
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
		
		let resetNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_reselect");
		
		let canRest = this._currowChooseHanderCards ? this._currowChooseHanderCards.length > 0 : false;
		// 重置
		resetNode.getComponent(Sprite).grayscale = !canRest;
		resetNode.getComponent(Button).interactable = canRest;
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
		
		if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
			btnChangeTable.active = false;
		}
	}

	//重新匹配
	onClickReMatch(e: any) {
		let btnChangeTable = this.prepareNode.getChildByName("btn_changeTable");
		btnChangeTable.getComponent(Button).interactable = false;
		btnChangeTable.getComponent(Sprite).grayscale = true;
		
		if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
			btnChangeTable.active = false;
		}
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
			this.prepareNode.active = (myPlayer.isAi == 0)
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
	
	//显示干节点
	showGanNode() {
		this.ganNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
	}
	
	//显示要A节点
	showYaoANode() {
		this.yaoANode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();

		let index = this._currowData.index;
		if(!index) {
			index = 1;
		}
		index -= 1;
		if(this.yaoANodeList[index]) {
			this.yaoASelectNode.position = this.yaoANodeList[index].position;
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

        let tiShiInfo = AiManager.getInstance().getTips();
        if (tiShiInfo) {
            let cardsMap = [];

			// 赖子转换回去
			if (tiShiInfo && tiShiInfo.cardList) {
				tiShiInfo.cardList.forEach((value, index, array) => {
					if (AiManager.getInstance().isLaiZi(value)) {
						tiShiInfo.cardList[index] = AiManager.getInstance().getLaiziOriginalCard(value)
					}
				})
			}
            let cards = tiShiInfo.cardList;
            cards.forEach(card => {
                cardsMap.push(GJPokerhHelper.key2Local(card.byte))
            })
            EventManager.dispatch(GJEvent.GAME_PLAY_TIPS, cardsMap);
        }

        // EventManager.dispatch(GJEvent.GAME_PLAY_TIPS, tiShiInfo?.cardList);

		// if (this.currowPromitMaps.length <= 0) {
		// 	// let handCards = GCache.Desk.originalCardsMap;
		// 	// let firstCards = GCache.Desk.curFirstOutCardMap;
		// 	// let mainColor = GCache.Desk.mainColor;
		// 	// let cardLevel = GCache.Desk.bankerLevel;

		// 	// this.currowPromitMaps = GJPokerhHelper.getPromptValues(handCards, firstCards, mainColor, cardLevel);
		// 	this.currowPromitIndex = -1;
		// }
		// this.currowPromitIndex = this.currowPromitIndex + 1;
		// if (this.currowPromitIndex >= this.currowPromitMaps.length) {
		// 	this.currowPromitIndex = 0;
		// }
		// let cardsMap = this.currowPromitMaps[this.currowPromitIndex];
		// if (Utils.table_isEmpty(cardsMap) == false) {
		// 	//toui:玩家点击了提示出牌
		// 	EventManager.dispatch(GJEvent.GAME_PLAY_TIPS, cardsMap);
		// }
	}

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		//重置提示操作
		this.currowPromitIndex = 0;
		this.currowPromitMaps = [];

		// if(PlayerMgr.getInstance().getIsMyPlayerAi()) {
		// 	return;
		// }
		if (isFailError) {
			EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
			
			let tipsView = this.outCardNode.getChildByName("tipsView");
			Tween.stopAllByTarget(tipsView);
			tipsView.active = true;
			tween(tipsView)
				.delay(1)
				.call(() => {
					if (tipsView && tipsView.isValid) {
						tipsView.active = false;
					}
				})
				.start();
		}
        
        let bigger = AiManager.getInstance().getOutCardFlag();
        if (bigger) { //else {
                
                if (GCache.Desk) {
                    this.outCardNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
                } else {
                    this.outCardNode.active = true;
                }
            // }
        } else {
            // if (isFailError) {
            //     this.outCardPassNode.active = true;
            // } else {
                
                if (GCache.Desk) {
                    this.outCardPassNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
                } else {
                    this.outCardPassNode.active = true;
                }
            // }
        }

		// // 让牌是否显示
		// let leftOtherBtn = this.outCardNode.getChildByName("btn_leftOther").getComponent(Button);
		// if(this._currowData && this._currowData.opcode) {
		// 	leftOtherBtn.interactable = (this._currowData.opcode & GJConstant.PlayCardOPCode.PLAY_OP_CHECK) > 0;
		// }
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)

		// 是否可以不出牌
		let lastOp = GCache.Desk.getLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);
		let canPass = lastOp != null;		
		let passNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_pass");
		passNode.getComponent(Sprite).grayscale = !canPass;
		passNode.getComponent(Button).interactable = canPass;
		
		
		let resetNode = this.outCardNode.getChildByName("btnView").getChildByName("btn_reselect");
		let canRest = this._currowChooseHanderCards ? this._currowChooseHanderCards.length > 0 : false;
		// 重置
		resetNode.getComponent(Sprite).grayscale = !canRest;
		resetNode.getComponent(Button).interactable = canRest;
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
        let [result, data] = AiManager.getInstance().checkOutCard(cardInfo);
        if (result) {
			AiManager.getInstance().changeLaiziCard2TargetCard(data);
            EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, GJConstant.PlayCardOPCode.PLAY_OP_CALL, data.opData, data.cardType, data.cardByte)
        } else {
            EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
            
            tipsView.active = true;
            tween(tipsView)
                .delay(1)
                .call(() => {
                    if (tipsView && tipsView.isValid) {
                        tipsView.active = false;
                    }
                })
                .start();
        }

	}

	//过牌操作
	onClickPassOutCard() {
		this.clickEffect();
		EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, GJConstant.PlayCardOPCode.PLAY_OP_PASS, [])
	}

    //重选
	onClickReSelect() {
		this.clickEffect();
        EventManager.dispatch(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
	}

	//让牌操作
	onClickLeftOtherOutCard() {
		this.clickEffect();
		EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, GJConstant.PlayCardOPCode.PLAY_OP_CHECK, [])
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
	onReconnect(event, respData) {
	}
	/** 房间状态改变 */
	protected receiveRoomStateChange(event = null, curStat, param = null) {
		if(curStat >= GConstants.GameRoomState.STATUS_START) {
			this.prepareNode.active = false;
		}
	}

	onClickGan(event, isGan) {
		let cardData = GJConstant.PlayCardOPCode.PLAY_OP_GAN;
		if(isGan != 1) {
			cardData = GJConstant.PlayCardOPCode.PLAY_OP_NOT_GAN;
		}
		
		EventManager.dispatch(GJEvent.NET_REQ_GAN_CHOICE, cardData)
	}

	onClickYaoA(event, color) {
		let cardData = color * 16 + 1;
		
		EventManager.dispatch(GJEvent.NET_REQ_JIAODIZHU_YAO_CARD_CHOICE, GJConstant.PlayCardOPCode.PLAY_OP_YAO, [cardData])
	}

	//销毁
	onDestroy() {

	};
}
