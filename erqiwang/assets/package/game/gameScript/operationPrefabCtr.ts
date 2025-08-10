import { Button, Label, Node, Sprite, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { KouDiCardsCtr } from './KouDiCardsCtr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZController } from './common/DGZController';
import { DGZEvent } from './common/DGZEvent';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';
import { DGZTxt } from './common/DGZTxt';
const { ccclass, property, menu } = _decorator;

/**
 * Name = operationPrefabCtr
 * URL = db://assets/resources/game_dgz/operationPrefabCtr.ts
 * Time = Sun Apr 24 2022 11:45:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('operationPrefabCtr')

//方便编辑器识别的菜单项目
@menu('package/game_dgz/operationPrefabCtr')

export class operationPrefabCtr extends BaseComponent {

	//匹配中节点
	@property({ tooltip: "匹配操作节点", type: Node })
	matchingNode: Node = null!;

	//匹配中标签节点
	@property({ tooltip: "匹配中标签节点", type: Label })
	matchingLabel: Label = null!;

	//准备节点
	@property({ tooltip: "准备操作节点", type: Node })
	prepareNode: Node = null!;

	//准备提示文字
	@property({ tooltip: "准备提示文字", type: Node })
	prepareTipsLabel: Node = null!;

	//出牌节点
	@property({ tooltip: "出牌节点", type: Node })
	outCardNode: Node = null!;

	//叫分节点
	@property({ tooltip: "叫分节点", type: Node })
	callScoreNode: Node = null!;

	//叫分剩余时间标签
	@property({ tooltip: "叫分剩余时间标签", type: Label })
	callScoreLeftTimeLabel: Label = null!;

	//叫分剩余时间标签
	@property({ tooltip: "叫分分数标签", type: Label })
	callScoreScoreLabel: Label = null!;

	//叫分减按钮
	@property({ tooltip: "叫分减按钮", type: Button })
	callScoreDecreaseBtn: Button = null!;

	//叫分加按钮
	@property({ tooltip: "叫分加按钮", type: Button })
	callScoreAddBtn: Button = null!;

	//叫分分数按钮列表
	@property({ tooltip: "叫分分数按钮列表", type: [Button] })
	callScoreScoreBtnList: Button[] = [];

	//叫分不叫按钮
	@property({ tooltip: "叫分不叫按钮", type: Button })
	callScoreNoCallBtn: Button = null!;

	//扣底节点
	@property({ tooltip: "扣底操作节点", type: Node })
	koudiNode: Node = null!;

	//扣底所选牌节点
	@property({ tooltip: "扣底所选牌节点", type: Node })
	koudiCardNode: Node = null!;

	//扣底未选牌节点
	@property({ tooltip: "扣底未选牌节点", type: Node })
	notkoudiCardNode: Node = null!;

	//扣底未选牌节点
	@property({ tooltip: "扣底未选牌节点", type: Node })
	mainColorCardNode: Node = null!;

	//扣底牌个数标签
	@property({ tooltip: "扣底牌个数标签", type: SpriteLabel })
	koudiCardNumLabel: SpriteLabel = null!;

	//选择主色节点
	@property({ tooltip: "选择主色节点", type: Node })
	chooseMainColorNode: Node = null!;

	//主色牌个数标签列表
	@property({ tooltip: "主色牌个数标签列表", type: [Label] })
	mainColorCardNumLabelList: Label[] = [];

	//准备倒计时文字组件
	@property({ tooltip: "准备倒计时文字组件", type: Label })
	readyTime: Label = null!;

	//选中的牌
	choiceCardList = [];

	/** 当前提示索引 */
	currowPromitIndex: number = -1;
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
	//扣王按钮的间隔
	_kouWangButtonSpance = 200;
	//操作记录(非重复)
	_optRecordList = [];

	//匹配中动画句柄
	_handlerMatchingAni = null;
	//当前匹配文本索引
	_currowMathingTxtIndex = 0;

	_callScoreScore = 0;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//隐藏操作的回调
		this.addModelListener(DGZEvent.GAME_OPTION_HIDE, this.onOptionCallback);
		//通知手牌记录有更新
		this.addModelListener(DGZEvent.GAME_TOAST_HANDCARD_RECORD, this.onToastHanderCardsUpdate);
		//通知倒计时有更新
		this.addModelListener(DGZEvent.GAME_TOAST_CLOCK_UPDATE, this.onToastClockUpdate);
		//通知倒计时停止
		this.addModelListener(DGZEvent.GAME_TOAST_CLOCK_STOP, this.onToastClockStop);
        //托管状态更新
		this.addModelListener(DGZEvent.GAME_USER_AI_CHANGE, this.updateRobot);
		
	}

	onLoad() {
		this._allNodeOption = [
			this.matchingNode,
			this.prepareNode,
			this.chooseMainColorNode,
			this.koudiNode,
			this.callScoreNode,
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
		this.stopMatchingAni();
		switch (this._currowOpt) {
			case DGZConstant.OPT_STATE.START_MATCHING://匹配中
				this.showOptMatching();
				break;
			case DGZConstant.OPT_STATE.START_READY://准备
				this.showOptReady();
				break;
			case DGZConstant.OPT_STATE.REFRESH_READY://刷新准备
				this.refreshShowReady();
				break;
			case DGZConstant.OPT_STATE.START_CALL_SCORE://叫分
				this.showOptCallScore();
				break;
			case DGZConstant.OPT_STATE.START_KOUDI://扣底
				this.showOptKoudi();
				break;
			case DGZConstant.OPT_STATE.START_CHOOSE_MAIN_COLOR://扣王
				this.showOptChooseMainColor(data);
				break;
			case DGZConstant.OPT_STATE.START_CHUPAI://出牌
				this.showOptOutCard();
				break;
			case DGZConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
				this.showOptOutCard(true);
				break;
			default:
				break;
		}
	}
	//操作事件的回调函数
	onOptionCallback(event, state) {
		console.log("操作回调", state)
		if (state == DGZConstant.OPT_STATE.FINISH_CALL_SCORE) {
			this.callScoreNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_KOUDI) {
			this.koudiNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_CHOOSE_MAIN_COLOR) {
			this.chooseMainColorNode.active = false;

		} else if (state == DGZConstant.OPT_STATE.FINISH_CHUPAI) {
			this.outCardNode.active = false;
		}
		this.btnDisable();
		this.stopMatchingAni();
		this.choiceCardList = [];
		if (state != null && state != undefined) {
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
		}
        this._currowOpt = null;
        this._currowData = null;
	}

	//点击音效
	clickEffect() {
		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Button_Click);
	}

	//通知:手牌有更新
	onToastHanderCardsUpdate(event, chooseCardsRecord: Map<any, any>) {
		let currowChooseCards: any = [];
		let currowCardsMap: any = [];

		chooseCardsRecord.forEach((card, key) => {
			if (card && card.isValid == true) {
				let comp = card.getComponent(cardPrefabCtr);
				if (comp && comp.cardMap) {
					currowCardsMap.push(comp.cardMap);
				}
				currowChooseCards.push(card);
			}
		})
		this._currowChooseHanderCardsMap = currowCardsMap;
		this._currowChooseHanderCards = currowChooseCards;

		let canReset = this._currowChooseHanderCardsMap.length > 0;
		let resetNode = this.outCardNode.getChildByName("btn_reChoose");
		// 重置
		// resetNode.getComponent(Sprite).grayscale = !canReset;
		resetNode.getComponent(Button).interactable = canReset;
	}
	//通知倒计时有更新
	onToastClockUpdate(event, time, key) {
		if (key == DGZConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			this.prepareTipsLabel.active = Utils.number_valueOf(time) > 0;
		}
		else if (key == DGZConstant.COUNT_TIME_TYPE.OPT_CALL_SCORE) {
			let str = time.toString();
			if(time >= 10) {
				str = "00:" + str;
			}
			else {
				str = "00:0" + str;
			}
			this.callScoreLeftTimeLabel.string = str;
		}
	}
	//通知倒计时停止了
	onToastClockStop(event, time, key) {
		if (key == DGZConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			console.log("准备 倒计时结束====>>");
		}
		else if (key == DGZConstant.COUNT_TIME_TYPE.OPT_CALL_SCORE) {
			let str = time.toString();
			if(time >= 10) {
				str = "00:" + str;
			}
			else {
				str = "00:0" + str;
			}
			this.callScoreLeftTimeLabel.string = str;
			console.log("叫分 倒计时结束====>>");
		}
	}

	//点击准备
	onPrepareClick(e: any) {
		this.clickEffect();
		if(!GCache.Desk.checkLevelValid()){
            // 资产符合条件，请求换桌操作
            return;
        }
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_READY);
		this.btnDisable();
	}

	//重新匹配
	onClickReMatch(e: any) {
		this.clickEffect();
		if(!GCache.Desk.checkLevelValid()){
            // 资产符合条件，请求换桌操作
            return;
        }
		EventManager.dispatch(DGZEvent.NET_REQ_GAME_CHANGE_DESK,true);
	}

	//显示匹配中
	showOptMatching() {
        if (GCache.Desk.isInMatchRoom() || GCache.Desk.isInPrivateRoom()) {
            return;
        }

		this._currowMathingTxtIndex = 0;
		this.matchingLabel.string = DGZTxt.option_matching_label_list[this._currowMathingTxtIndex];
		this.stopMatchingAni();
		this._handlerMatchingAni = this.addScheduler(DGZConstant.DgzTimeConfig.MatchingTxtChange, () => {
			this._currowMathingTxtIndex = this._currowMathingTxtIndex + 1;
			if (DGZTxt.option_matching_label_list[this._currowMathingTxtIndex]) {
				this.matchingLabel.string = DGZTxt.option_matching_label_list[this._currowMathingTxtIndex];
			} else {
				this._currowMathingTxtIndex = 0;
				this.matchingLabel.string = DGZTxt.option_matching_label_list[this._currowMathingTxtIndex];
			}
		})
		// this.matchingNode.active = true;

	}
	//停止匹配中动画
	stopMatchingAni() {
		this.stopScheduler(this._handlerMatchingAni);
		this._handlerMatchingAni = null;
		this._currowMathingTxtIndex = 0;
	}

	//显示准备操作
	showOptReady() {
		let btnChangeTable = this.prepareNode.getChildByName("btn_changeTable");
		let btnReady = this.prepareNode.getChildByName("btn_ready");

		if (GCache.Desk.mySelfPlayer != null) {

            if (GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()) {
                btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";
                this.prepareNode.active = false;
            } else if (GCache.Desk.getPlayerReadyStateByMid(GCache.Desk.mySelfPlayer.mid) == true) {//已准备 只显示换桌
				if (GCache.Desk.isHaveChangeTable == false) {
					btnChangeTable.active = false;
				} else {
					btnChangeTable.position = new Vec3(0, btnChangeTable.position.y, btnChangeTable.position.z);
					btnChangeTable.active = true;
				}
				btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";
                this.prepareNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
			} else if (GCache.User.LoginRoomState == false) {//未登录 只显示换桌

				btnChangeTable.position = new Vec3(0, btnChangeTable.position.y, btnChangeTable.position.z);
				btnChangeTable.active = true;
				btnReady.active = false;
				this.prepareTipsLabel.active = false;
				this.readyTime.string = "";
                this.prepareNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
			} else {//显示准备和换桌
				if (GCache.Desk.isHaveChangeTable == false) {//只显示准备
					btnReady.position = new Vec3(0, btnReady.position.y, btnReady.position.z);
					btnChangeTable.active = false;
					btnReady.active = true;
				} else {
					btnChangeTable.position = new Vec3(-200, btnChangeTable.position.y, btnChangeTable.position.z);
					btnReady.position = new Vec3(200, btnReady.position.y, btnReady.position.z);
					btnChangeTable.active = true;
					btnReady.active = true;
				}
				if (DGZController.getInstance().CheckCountTimeState(DGZConstant.COUNT_TIME_TYPE.READY)) {
					this.prepareTipsLabel.active = true;
				} else {
					this.prepareTipsLabel.active = false;
				}
                this.prepareNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
			}
		} else {
			this.prepareNode.active = true;

			this.prepareTipsLabel.active = false;
			this.readyTime.string = "";
		}

	}
	//刷新显示的准备操作
	refreshShowReady() {
		let isTrueRefresh = this._lastOpt == DGZConstant.OPT_STATE.START_READY || this._lastOpt == DGZConstant.OPT_STATE.REFRESH_READY
		if (isTrueRefresh != true) {
			return;
		}
		console.log("刷新显示的准备操作: 上一个操作：", this._lastOpt, isTrueRefresh, GCache.Desk.isHaveChangeTable)
		this.showOptReady();
	}
	//显示亮分操作
	showOptCallScore() {
		this.callScoreNode.active = true;

		this.callScoreScoreLabel.string = this._currowData.maxScore;
		this.callScoreAddBtn.interactable = false;
		this.callScoreDecreaseBtn.interactable = this._currowData.maxScore > 5;
		let btnScoreList = [55, 35, 5];
		this.callScoreScoreBtnList.forEach((btn, index) => {
			btn.interactable = btnScoreList[index] <= this._currowData.maxScore;
		});
		this.callScoreNoCallBtn.interactable = this._currowData.isMuskCall != 1

		this._callScoreScore = this._currowData.maxScore;
	}
	//显示扣底界面
	showOptKoudi() {

		let bottomCardList = GCache.Desk.bottomCardsMap;
		let handCardMap = GCache.Desk.originalCardsMap;  //手牌

		// for (let bottomCard of bottomCardList) {
		// 	handCardMap.push(bottomCard);
		// }
		let compCtr = this.notkoudiCardNode.getComponent(KouDiCardsCtr);
		compCtr.startLoad(handCardMap, bottomCardList);
		
		if (GCache.Desk) {
			this.koudiNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
		} else {
			this.koudiNode.active = true;
		}
	}

	//显示选主色操作
	showOptChooseMainColor(isReturn: boolean = false) {
		this.chooseMainColorNode.active = (GCache.Desk.mySelfPlayer.isAI == false)

		let bottomCardList = GCache.Desk.bottomCardsMap;
		let handCardMap = GCache.Desk.originalCardsMap;  //手牌
		let cardsMap = [];
		cardsMap = cardsMap.concat(handCardMap);
		cardsMap = cardsMap.concat(bottomCardList);

        let mainColor = GCache.Desk.mainColor;           //主花色
		
        let commonZhuNum = DGZPokerhHelper.getZhuCardNum(cardsMap, mainColor);
		let commonCardList = DGZPokerhHelper.getCommonCardNum(cardsMap);
		
		this.mainColorCardNumLabelList.forEach((label, color) => {
			let num = commonZhuNum;
			if(commonCardList[color + 1]) {
				num += commonCardList[color + 1];
			}
			label.string = num.toString();
		});

		let compCtr = this.mainColorCardNode.getComponent(KouDiCardsCtr);
		compCtr.startLoad(handCardMap, bottomCardList);
	}

	//出牌提示
	onClickOutCardTip() {
		this.clickEffect();
		// if (this.currowPromitMaps.length <= 0) {
		// 	let handCards = GCache.Desk.originalCardsMap;
		// 	let firstCards = GCache.Desk.curFirstOutCardMap;
		// 	let mainColor = GCache.Desk.mainColor;
		// 	let cardLevel = GCache.Desk.bankerLevel;

		// 	LocalStorage.set("handCards", handCards);
		// 	LocalStorage.set("firstCards", firstCards);
		// 	LocalStorage.set("mainColor", mainColor);
		// 	LocalStorage.set("cardLevel", cardLevel);
		// 	this.currowPromitMaps = DGZPokerhHelper.getPromptValues(handCards, firstCards, mainColor, cardLevel);
		// 	this.currowPromitIndex = -1;
		// }
		let tipsCardList = GCache.Desk.outCardTipsInfo.tipTab;

		this.currowPromitIndex = this.currowPromitIndex + 1;
		if (this.currowPromitIndex >= tipsCardList.length) {
			this.currowPromitIndex = 0;
		}
		let cardsMap = tipsCardList[this.currowPromitIndex];
		cardsMap = DGZPokerhHelper.key2LocalList(cardsMap);
		if (Utils.table_isEmpty(cardsMap) == false) {
			//toui:玩家点击了提示出牌
			EventManager.dispatch(DGZEvent.GAME_PLAY_TIPS, cardsMap);
		}
	}

    //重选
	onClickReSelect() {
		this.clickEffect();
        this.currowPromitIndex = -1;
        EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE)
	}

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		//重置提示操作
		this.currowPromitIndex = -1;
		this.currowPromitMaps = [];

		if (isFailError) {
			this.outCardNode.active = true;
		} else {
				if (GCache.Desk) {
					this.outCardNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
				} else {
					this.outCardNode.active = true;
				}
		}
	}

	//出牌操作
	onClickOutCard() {
		this.clickEffect();
		if(this._currowChooseHanderCardsMap.length <= 0) {
			let txt = DGZTxt.option_outcard_no_cards
			//请选择要出的牌
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return
		}
		EventManager.dispatch(DGZEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this._currowChooseHanderCards)
		EventManager.dispatch(DGZEvent.NET_REQ_OUT_CARD, this._currowChooseHanderCardsMap)

		this.outCardNode.active = false;
	}

	//点击叫分分数按钮
	onClickCallScoreScore(event: TouchEvent, customEventData: string) {
		this.clickEffect();

		let score = Number(customEventData)
		EventManager.dispatch(DGZEvent.NET_REQ_CALL_SCORE, score);

		this.callScoreNode.active = false;
	}

	//点击叫分按钮
	onClickCallScoreBtn() {
		this.clickEffect();
		
		let score = this._callScoreScore;
		EventManager.dispatch(DGZEvent.NET_REQ_CALL_SCORE, score);

		this.callScoreNode.active = false;
	}

	//点击叫分不叫按钮
	onClickCallScoreNoBtn() {
		this.clickEffect();
		
		EventManager.dispatch(DGZEvent.NET_REQ_CALL_SCORE, 0);

		this.callScoreNode.active = false;
	}

	//点击叫分加按钮
	onClickCallScoreAdd() {
		this.clickEffect();
		
		if(this._callScoreScore < this._currowData.maxScore) {
			this._callScoreScore += 5;
		}

		this.callScoreScoreLabel.string = this._callScoreScore.toString();
	}

	//点击叫分减按钮
	onClickCallScoreDecrease() {
		this.clickEffect();
		
		if(this._callScoreScore > 5) {
			this._callScoreScore -= 5;
		}

		this.callScoreScoreLabel.string = this._callScoreScore.toString();
	}

	//点击叫分分数按钮
	onClickChooseMainColor(event: TouchEvent, customEventData: string) {
		this.clickEffect();

		let color = Number(customEventData)
		EventManager.dispatch(DGZEvent.NET_REQ_MAIN_COLOR, color);

		this.chooseMainColorNode.active = false;
	}

	//隐藏操作界面
	btnDisable() {
		for (let node of this.node.children) {
			if (node.active == true) {
				node.active = false;
			}
		}
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_HIDE);
	}

    updateRobot(event = null, data = null) {
        if (this._currowOpt && this._currowData) {
            if (GCache.Desk.mySelfPlayer.isAI == false) {
                this.updateOption();
            }
        }
    }


	//只显示一个操作界面
	chooseShowOne(node = null) {
		this._allNodeOption.forEach((child, index) => {
			child.active = (child == node);
		})
	}

	//销毁
	onDestroy() {

	};
}
