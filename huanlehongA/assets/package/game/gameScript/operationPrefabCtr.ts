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

	//进贡节点
	@property({ tooltip: "进贡操作节点", type: Node })
	jingongNode: Node = null!;

	//反贡节点
	@property({ tooltip: "反贡操作节点", type: Node })
	fangongNode: Node = null!;

	//买4节点
	@property({ tooltip: "买4节点", type: Node })
	buy4Node: Node = null!;

	//宣点节点
	@property({ tooltip: "宣点节点", type: Node })
	xuanDianNode: Node = null!;

	//革命节点
	@property({ tooltip: "革命节点", type: Node })
	revolutionNode: Node = null!;

	//烧牌节点
	@property({ tooltip: "烧牌节点", type: Node })
	shaoCardNode: Node = null!;

    //亮牌节点
	@property({ tooltip: "亮牌节点", type: Node })
	liangPaiNode: Node = null!;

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
			this.jingongNode,
			this.fangongNode,
			this.buy4Node,
			this.xuanDianNode,
			this.revolutionNode,
			this.shaoCardNode,
            this.liangPaiNode,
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
			case GJConstant.OPT_STATE.START_BUY4://买4
				this.showBuy4();
				break;
			case GJConstant.OPT_STATE.START_XUAN_DIAN://宣点
				this.showXuanDian();
				break;
			case GJConstant.OPT_STATE.START_REVOLUTION://革命
				this.showRevolution()
				break;
			case GJConstant.OPT_STATE.START_SHAO_CARD://烧牌
				this.showShaoCard();
				break;

			//第二局操作
			case GJConstant.OPT_STATE.START_TRIBUTE://进贡
				this.showOptTribute();
				break;
			case GJConstant.OPT_STATE.START_EAT_TRIBUTE://吃贡
				this.showOptReturnTribute();
				break;
            case GJConstant.OPT_STATE.START_LIANG_PAI://亮牌
				this.showLiangPai();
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
		} else if (state == GJConstant.OPT_STATE.FINISH_TRIBUTE) {
			this.jingongNode.active = false;
		} else if (state == GJConstant.OPT_STATE.FINISH_EAT_TRIBUTE) {
			this.fangongNode.active = false;
		}else if (state == GJConstant.OPT_STATE.FINISH_XUAN_DIAN) {
			this.xuanDianNode.active = false;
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
            let cards = tiShiInfo.cardList;
            cards.forEach(card => {
                cardsMap.push(GJPokerhHelper.key2Local(card.byte))
            })
            EventManager.dispatch(GJEvent.GAME_PLAY_TIPS, cardsMap);
        }

        // // 赖子转换回去
        // if (tiShiInfo && tiShiInfo.cardList) {
        //     tiShiInfo.cardList.forEach((value, index, array) => {
        //         if (AiManager.getInstance().isLaizi(value)) {
        //             tiShiInfo.cardList[index] = AiManager.getInstance().getLaiziOriginalCard(value)
        //         }
        //     })
        // }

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
        
        let bigger = AiManager.getInstance().getOutCardFlag();
        if (bigger) {
            if (isFailError) {
                this.outCardNode.active = true;
            } else {
                
                if (GCache.Desk) {
                    this.outCardNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
                } else {
                    this.outCardNode.active = true;
                }
            }
        } else {
            if (isFailError) {
                this.outCardPassNode.active = true;
            } else {
                
                if (GCache.Desk) {
                    this.outCardPassNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
                } else {
                    this.outCardPassNode.active = true;
                }
            }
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

	//显示买4
	showBuy4() {
		this.buy4Node.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示革命
	showRevolution() {
		this.revolutionNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示宣点
	showXuanDian() {
		this.xuanDianNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

	//显示烧牌
	showShaoCard() {
		this.shaoCardNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
	}

    //显示亮牌
	showLiangPai() {
		this.liangPaiNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();

        if (this.liangPaiNode.active && this._currowData && this._currowData?.liangPaiInfo) {
            let choice = this._currowData.liangPaiInfo?.choice;
            if (!Utils.table_isEmpty(choice)) {
                let opList = [
                    GJConstant.PlayCardOPCode.PLAY_OP_LIANG_PAI, 
                    GJConstant.PlayCardOPCode.PLAY_OP_LIANG_ONE, 
                    GJConstant.PlayCardOPCode.PLAY_OP_LIANG_TWO, 
                    GJConstant.PlayCardOPCode.PLAY_OP_BU_LIANG, 
                    GJConstant.PlayCardOPCode.PLAY_OP_LIANG_SURRENDER, 
                ]

                let choiceMap = {};
                choice.forEach((value, index, array) => {
                    choiceMap[value.opCode] = true;
                })

                this.liangPaiNode.children.forEach((value, index, array) => {
                    let opCode = opList[index];
                    if (choiceMap[opCode]) {
                        value.active = true;
                        value.getComponent(Button).clickEvents[0].customEventData = String(opCode);
                    } else {
                        value.active = false;
                        value.getComponent(Button).clickEvents[0].customEventData = String(opCode);
                    }
                })
            }
        }
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, {});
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
            EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, GJConstant.PlayCardOPCode.PLAY_OP_CALL, this._currowChooseHanderCardsMap, data.cardType, data.cardByte)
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

	// 点击买4
	onClickBuy4() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_BUY_4, GJConstant.PlayBuy4OPCode.BUY4_YES);
	}
	// 点击不买4
	onClickNoBuy4() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_BUY_4, GJConstant.PlayBuy4OPCode.BUY4_NO);
	}

	// 点击革命
	onClickRevolution() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_REVOLUTION, GJConstant.PlayRevolutionOPCode.REVO_OP_YES);
	}
	// 点击不革命
	onClickNoRevolution() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_REVOLUTION, GJConstant.PlayRevolutionOPCode.REVO_OP_NO);
	}

	// 点击宣点
	onClickXuanDian() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_XUAN_DIAN, GJConstant.PlayXuanOPCode.XUAN_OP_OPEN);
	}
	// 点击宣点
	onClickNoXuanDian() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_XUAN_DIAN, GJConstant.PlayXuanOPCode.XUAN_OP_NO);
	}

	// 点击烧牌
	onClickShaoCard() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_SHAO_CARD, GJConstant.PlayShaoCardOPCode.Shao_YES);
	}
	// 点击不烧牌
	onClickNoShaoCard() {
		this.clickEffect();
		
		EventManager.dispatch(GJEvent.NET_REQ_SHAO_CARD, GJConstant.PlayShaoCardOPCode.Shao_NO);
	}

	//显示进贡操作
	showOptTribute() {
		if (this._currowData && this._currowData["error"]) {
			if (GCache.Desk) {
				this.jingongNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi()
			} else {
				this.jingongNode.active = true;
			}
			return;
		}
		let data = this._currowData;
		let pos = {
			[0]: new Vec3(-400, -40, 0),
			[1]: new Vec3(350, 50, 0),
			[2]: new Vec3(200, 250, 0),
			[3]: new Vec3(-350, 50, 0)
		}
		let clockData = {
			pos: pos[data.seatid]
		}
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		if (data.seatid != 0) {
			//等待玩家进贡
			// EventManager.dispatch(GJEvent.GAME_OPT_TIPS_SHOW, GJConstant.OPT_TIPS.TIP_WAIT_PLAYER_JINGONG);
			return;
		}

		if (GCache.Desk) {
			this.jingongNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
		} else {
			this.jingongNode.active = true;
		}
		//toui 进贡提示
		// EventManager.dispatch(GJEvent.GAME_OPT_TIPS_SHOW, GJConstant.OPT_TIPS.TIP_CHOOSE_HANDCARD_JINGONG, null, data.num);
	}

	//进贡操作
	onClickTribute(e: Event) {
		this.clickEffect();
		// //判断
		// let cardsMap = this._currowChooseHanderCardsMap;
		// let serverCards = []
		// let localCards = []
		// for (let index = 0; index < cardsMap.length; index++) {
		// 	if (cardsMap[index] && cardsMap[index][0] != 0 && cardsMap[index][1] != 0) {
		// 		let serverKey = GJPokerhHelper.key2Server(cardsMap[index][0], cardsMap[index][1])
		// 		if (serverKey) {
		// 			localCards.push(cardsMap[index])
		// 			serverCards.push(serverKey)
		// 		}
		// 	}
		// }
		// let txt = null
		// if (serverCards.length < GCache.Desk.tritbuteCount) {
		// 	//选少了 您需要进贡{0}张牌，请再选{1}张
		// 	txt = Utils.string_format(GJTxt.option_tribute_too_little_cards, GCache.Desk.tritbuteCount, GCache.Desk.tritbuteCount - serverCards.length)
		// 	EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: txt })
		// } else if (serverCards.length > GCache.Desk.tritbuteCount) {
		// 	//选多了 您需要进贡{0}张牌，请放下{1}张
		// 	txt = Utils.string_format(GJTxt.option_tribute_too_many_cards, GCache.Desk.tritbuteCount, serverCards.length - GCache.Desk.tritbuteCount)
		// }
		// if (txt) {
		// 	EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: txt })
		// 	return;
		// }
		// EventManager.dispatch(GJEvent.NET_REQ_PLAYER_DO_TIIBUTE, this._currowChooseHanderCardsMap)
	}

	//显示反贡操作
	showOptReturnTribute() {
		if (this._currowData && this._currowData["error"]) {
			if (GCache.Desk) {
				this.fangongNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi()
			} else {
				this.fangongNode.active = true;
			}
		}
		let data = this._currowData;
		let pos = {
			[0]: new Vec3(-400, -40, 0),
			[1]: new Vec3(350, 50, 0),
			[2]: new Vec3(200, 250, 0),
			[3]: new Vec3(-350, 50, 0)
		}
		let clockData = {
			pos: pos[data.seatid]
		}
		// EventManager.dispatch(GJEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		if (data.seatid != 0) {
			//tips:等待玩家反贡
			EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_SHOW, GJConstant.PlayTipTextConfig.WAIT_RTN_TRIBUTE);
			return;
		}
		if (GCache.Desk) {
			this.fangongNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi()
		} else {
			this.fangongNode.active = true;
		}
		//toui 反贡操作提示
		EventManager.dispatch(GJEvent.GAME_PLAYER_OPT_TIPS_SHOW, GJConstant.PlayTipTextConfig.WAIT_RTN_TRIBUTE, null, data.num);
	}

	//反贡操作
	onClickReturnTribute(e: Event) {
		this.clickEffect();
		EventManager.dispatch(GJEvent.NET_REQ_PLAYER_DO_TIIBUTE, this._currowChooseHanderCardsMap)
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

    onClickLiangPai(e: Event, custom: string) {
        this.clickEffect();

        if (this._currowData && this._currowData?.liangPaiInfo) {
            let liangPaiInfo = this._currowData.liangPaiInfo
            let opCode = parseInt(custom)
			let opData = liangPaiInfo.opData;
			if(opCode == GJConstant.PlayCardOPCode.PLAY_OP_LIANG_ONE) {
				opData = opData.splice(0, 1);
			}
            EventManager.dispatch(GJEvent.NET_REQ_LIANG_PAI, opCode, opData);
        }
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

	//销毁
	onDestroy() {

	};
}
