import { Button, Label, Node, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { LocalStorage } from '../../base/framework/LocalStorage';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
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

	//亮主节点
	@property({ tooltip: "亮主操作节点", type: Node })
	liangzhuNode: Node = null!;

	//扣底节点
	@property({ tooltip: "扣底操作节点", type: Node })
	koudiNode: Node = null!;

	//扣底所选牌节点
	@property({ tooltip: "扣底所选牌节点", type: Node })
	koudiCardNode: Node = null!;

	//扣底未选牌节点
	@property({ tooltip: "扣底未选牌节点", type: Node })
	notkoudiCardNode: Node = null!;

	//扣王节点
	@property({ tooltip: "扣王操作节点", type: Node })
	kouwangNode: Node = null!;

	//扣王节点
	@property({ tooltip: "对家扣王节点操作节点", type: Node })
	duijiakouNode: Node = null!;

	//我扣节点
	@property({ tooltip: "我扣节点", type: Node })
	wokouNode: Node = null!;

	//扣王二次确认节点
	@property({ tooltip: "扣王二次确认节点", type: Node })
	kouwangChoiceNode: Node = null!;

	//出牌操作节点
	@property({ tooltip: "出牌操作节点", type: Node })
	outCardNode: Node = null!;

	//进贡节点
	@property({ tooltip: "进贡操作节点", type: Node })
	jingongNode: Node = null!;

	//反贡节点
	@property({ tooltip: "反贡操作节点", type: Node })
	fangongNode: Node = null!;

	//改主节点
	@property({ tooltip: "改主操作节点", type: Node })
	gaiZhuNode: Node = null!;

	//改主花色节点
	@property({ tooltip: "改主花色节点", type: Node })
	gaiZhuChoiceNode: Node = null!;

	//对家改节点
	@property({ tooltip: "对家改操作节点", type: Node })
	duijiagaiNode: Node = null!;

	//准备倒计时文字组件
	@property({ tooltip: "准备倒计时文字组件", type: Label })
	readyTime: Label = null!;

	//选中的牌
	choiceCardList = [];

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
	//扣王按钮的间隔
	_kouWangButtonSpance = 200;
	//操作记录(非重复)
	_optRecordList = [];

	//匹配中动画句柄
	_handlerMatchingAni = null;
	//当前匹配文本索引
	_currowMathingTxtIndex = 0;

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
		//通知手牌发牌有更新
		this.addModelListener(DGZEvent.GAME_DEAL_HANDCARD_MAP, this.onDealHandCardMap);
		//发牌结束
		this.addModelListener(DGZEvent.NET_REQ_FAPAI_FINISH, this.onFapaiFinish);
	}

	onLoad() {
		this._allNodeOption = [
			this.matchingNode,
			this.prepareNode,
			this.liangzhuNode,
			this.koudiNode,
			this.kouwangNode,
			this.kouwangChoiceNode,
			this.outCardNode,
			this.jingongNode,
			this.fangongNode,
			this.gaiZhuNode,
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
			case DGZConstant.OPT_STATE.START_LIANGZHU://亮主
				this.showOptLiangZhu();
				break;
			case DGZConstant.OPT_STATE.START_KOUDI://扣底
				this.showOptKoudi();
				break;
			case DGZConstant.OPT_STATE.START_KOUWANG://扣王
				this.showOptKouWang(data);
				break;
			case DGZConstant.OPT_STATE.START_REKOUWANG://扣王确认
				this.showOptKouWangSure();
				break;
			case DGZConstant.OPT_STATE.START_CHUPAI://出牌
				this.showOptOutCard();
				break;
			case DGZConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
				this.showOptOutCard(true);
				break;

			//第二局操作
			case DGZConstant.OPT_STATE.START_TRIBUTE://进贡
				this.showOptTribute();
				break;
			case DGZConstant.OPT_STATE.START_EAT_TRIBUTE://吃贡
				this.showOptReturnTribute();
				break;
			case DGZConstant.OPT_STATE.START_QIANGZHU://抢主
				break;
			case DGZConstant.OPT_STATE.START_GAIZHU://改主
				this.showOptGaiZhu();
				break;
			default:
				break;
		}
	}
	//操作事件的回调函数
	onOptionCallback(event, state) {
		console.log("操作回调", state)
		if (state == DGZConstant.OPT_STATE.FINISH_BANKED) {
			this.liangzhuNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_KOUDI) {
			this.koudiNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_KOUWANG) {
			this.kouwangNode.active = false;
			this.kouwangChoiceNode.active = false;

		} else if (state == DGZConstant.OPT_STATE.FINISH_CHUPAI) {
			this.outCardNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_TRIBUTE) {
			this.jingongNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_EAT_TRIBUTE) {
			this.fangongNode.active = false;
		} else if (state == DGZConstant.OPT_STATE.FINISH_GAIZHU) {
			this.gaiZhuNode.active = false;
			for (let node of this.gaiZhuChoiceNode.children) {
				node.active = false;
			}
		}
		this.btnDisable();
		this.stopMatchingAni();
		this.choiceCardList = [];
		if (state != null && state != undefined) {
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_HIDE);
		}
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
	}
	//通知倒计时有更新
	onToastClockUpdate(event, time, key) {
		if (key == DGZConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			this.prepareTipsLabel.active = Utils.number_valueOf(time) > 0;
		}
	}
	//通知倒计时停止了
	onToastClockStop(event, time, key) {
		if (key == DGZConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			console.log("准备 倒计时结束====>>");
		} else if (key == DGZConstant.COUNT_TIME_TYPE.OPT_GAIZHU) {
			this.gaiZhuNode.active = false;
			//隐藏闹钟
			EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_HIDE);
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
	//亮主操作
	onClickLiangZhu() {
		this.clickEffect();
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_DO_BANK);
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
		this.matchingNode.active = true;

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
	//显示亮主操作
	showOptLiangZhu() {
		this.liangzhuNode.active = true;
	}
	//显示扣底界面
	showOptKoudi() {
		let pos = new Vec3(160, 110, 0);
		let clockData = {
			pos: pos
		}
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData)

		let bottomCardList = GCache.Desk.bottomCardsMap;
		let handCardMap = GCache.Desk.originalCardsMap;  //手牌

		for (let bottomCard of bottomCardList) {
			handCardMap.push(bottomCard);
		}
		let compCtr = this.notkoudiCardNode.getComponent(KouDiCardsCtr);
		compCtr.startLoad(handCardMap);
		if (GCache.Desk) {
			this.koudiNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
		} else {
			this.koudiNode.active = true;
		}
	}

	//显示扣王操作
	showOptKouWang(isReturn: boolean = false) {
		if (GCache.Desk) {
			this.kouwangNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
		} else {
			this.kouwangNode.active = true;
		}

		this.wokouNode.getComponent(Button).interactable = false;
		let handCards = GCache.Desk.originalCardsMap;
		let bottomCard = GCache.Desk.bottomCardsMap;
		let isAllScoreCardOrKing = true;
		for (let i = 0; i < bottomCard.length; i++) {
			if (bottomCard[i][0] != 5 && bottomCard[i][1] != 5 && bottomCard[i][1] != 10 && bottomCard[i][1] != 13) {
				isAllScoreCardOrKing = false;
			} else {
			}
		}
		for (let i = 0; i < handCards.length; i++) {
			if (handCards[i][0] == 5 && !isAllScoreCardOrKing) {
				this.wokouNode.getComponent(Button).interactable = true;
			}
		}
		if (isReturn) {
			EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, {});
			return;
		}
		let pos = new Vec3(-400, -40, 0);
		let clockData = {
			pos: pos
		}
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData)

		let btnList = {
			bukou: this.kouwangNode.getChildByName("btn_bukou"),
			duijiakou: this.kouwangNode.getChildByName("btn_duijiakou"),
			wokou: this.kouwangNode.getChildByName("btn_wokou"),
		}
		//操作提示
		let tips = DGZConstant.OPT_TIPS.TIP_CHOOSE_PLAYER_ISKOUWANG;
		if (this._currowData && this._currowData["opt"]) {
			if (this._currowData["opt"] == "onlyBukou") {
				btnList.duijiakou.active = false;
				btnList.wokou.active = false;
				btnList.bukou.active = true;
				btnList.bukou.position = new Vec3(0, btnList.bukou.position.y, btnList.bukou.position.z);
				tips = DGZConstant.OPT_TIPS.TIP_OTHER_RESP_KOUWANG;
			} else if (this._currowData["opt"] == "kouOrbukou") {
				btnList.duijiakou.active = false;
				btnList.wokou.active = true;
				btnList.bukou.active = true;
				btnList.wokou.position = new Vec3(this._kouWangButtonSpance, btnList.wokou.position.y, btnList.wokou.position.z);
				btnList.bukou.position = new Vec3(0 - this._kouWangButtonSpance, btnList.bukou.position.y, btnList.bukou.position.z);
				tips = DGZConstant.OPT_TIPS.TIP_OTHER_RESP_KOUWANG;
			} else if (this._currowData["opt"] == "duijiakou") {
				btnList.duijiakou.active = true;
				btnList.wokou.active = false;
				btnList.bukou.active = false;
				btnList.duijiakou.position = new Vec3(0, btnList.duijiakou.position.y, btnList.duijiakou.position.z);
				tips = DGZConstant.OPT_TIPS.TIP_ISOTHER_KOUWANG;
			} else {
				btnList.wokou.active = true;
				btnList.duijiakou.active = true;
				btnList.bukou.active = true;
				btnList.wokou.position = new Vec3(this._kouWangButtonSpance, btnList.wokou.position.y, btnList.wokou.position.z);
				btnList.duijiakou.position = new Vec3(0, btnList.duijiakou.position.y, btnList.duijiakou.position.z);
				btnList.bukou.position = new Vec3(0 - this._kouWangButtonSpance, btnList.bukou.position.y, btnList.bukou.position.z);
			}
		} else {
			btnList.wokou.active = true;
			btnList.duijiakou.active = true;
			btnList.bukou.active = true;
			btnList.wokou.position = new Vec3(this._kouWangButtonSpance, btnList.wokou.position.y, btnList.wokou.position.z);
			btnList.duijiakou.position = new Vec3(0, btnList.duijiakou.position.y, btnList.duijiakou.position.z);
			btnList.bukou.position = new Vec3(0 - this._kouWangButtonSpance, btnList.bukou.position.y, btnList.bukou.position.z);
		}
		//toui 请选择是否扣王
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, tips);

	}
	//显示扣王确认操作
	showOptKouWangSure() {
		if (GCache.Desk) {
			this.kouwangChoiceNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
		} else {
			this.kouwangChoiceNode.active = true;
		}
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, {});
		//toui 请选择你要扣的王
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CHOOSE_PLAYER_KOUWANG);
	}

	//扣王操作
	onClickKouWangFunc(e, custom: string) {
		this.clickEffect();
		let param: number = -1;
		if (custom == "not") {
			param = 9;
			EventManager.dispatch(DGZEvent.NET_REQ_REMINDER_PLACE_KING, param)
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_KOUWANG)
		}
		else if (custom == "other") {
			//toui:扣令
			EventManager.dispatch(DGZEvent.GAME_OTHER_OPT, 0);
			param = 15;
			EventManager.dispatch(DGZEvent.NET_REQ_REMINDER_PLACE_KING, param);
			
			// 你扣聊天消息
			EventManager.dispatch(DGZEvent.NET_REQ_GAME_USER_CHAT, {text: "你扣"});

			this.duijiakouNode.active = false;
		}
		else if (custom == "self") {
			let baseCard = {
				mapArray: GCache.Desk.bottomCardsMap,
			}
			if(GCache.Desk.bankerLocalSeatID == 0) {
				EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, baseCard)
			}
			param = 10;
			EventManager.dispatch(DGZEvent.NET_REQ_REMINDER_PLACE_KING, param)
			EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE)
			EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_REKOUWANG)

		}
	}

	//扣王确认
	onClickKouWang(e) {

		this.clickEffect();
		if (Utils.isNull(this._currowChooseHanderCardsMap) || this._currowChooseHanderCardsMap?.length == 0) {
			//请先选择要扣的王
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_no_cards })
			return
		}
		let isAllJoker = true;  //是否全是大小王
		let bigJokerNum = 0;    //大王数量
		let littleJokerNum = 0; //小王数量
		for (let index = 0; index < this._currowChooseHanderCardsMap.length; index++) {
			let card = this._currowChooseHanderCardsMap[index];
			if (card) {
				if (card[0] != DGZConstant.CardColor.JokerKing) {
					isAllJoker = false;
					break;
				} else {
					if (card[1] == 1) {
						littleJokerNum = littleJokerNum + 1
					} else {
						bigJokerNum = bigJokerNum + 1
					}
				}
			}
		}
		if (!isAllJoker) {
			//选的牌中，有非王的牌
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_have_normal_card })
			return
		}
		let handCardMap = GCache.Desk.originalCardsMap;  //手牌
		let mainColor = GCache.Desk.mainColor;           //主花色
		let bankLevel = GCache.Desk.bankerLevel;         //庄家级别

		let sortCardsList = DGZPokerhHelper.SortCards(handCardMap, mainColor, bankLevel)
		if (littleJokerNum > 0 && bigJokerNum != sortCardsList["JokerKingNum"]["Big"]) {
			//需要把大王扣完，才能扣小王
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeKing_have_bigJoker_card })
			return
		}
		let serverCards = DGZPokerhHelper.keyLocalMap2ServerMap(this._currowChooseHanderCardsMap)
		if (!serverCards) {
			return
		}
		EventManager.dispatch(DGZEvent.NET_REQ_DO_PLACE_KING, this._currowChooseHanderCardsMap);
		EventManager.dispatch(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE);
		//toui 等待其它玩家扣王
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_OTHER_KOUWANG);
	}

	//扣王返回
	onClickKouWangReturn(e) {
		this.clickEffect();
		this._currowOpt = DGZConstant.OPT_STATE.START_KOUWANG;
		this.updateOption(true);
	}

	//出牌提示
	onClickOutCardTip() {
		this.clickEffect();
		if (this.currowPromitMaps.length <= 0) {
			let handCards = GCache.Desk.originalCardsMap;
			let firstCards = GCache.Desk.curFirstOutCardMap;
			let mainColor = GCache.Desk.mainColor;
			let cardLevel = GCache.Desk.bankerLevel;

			LocalStorage.set("handCards", handCards);
			LocalStorage.set("firstCards", firstCards);
			LocalStorage.set("mainColor", mainColor);
			LocalStorage.set("cardLevel", cardLevel);
			this.currowPromitMaps = DGZPokerhHelper.getPromptValues(handCards, firstCards, mainColor, cardLevel);
			this.currowPromitIndex = -1;
		}
		this.currowPromitIndex = this.currowPromitIndex + 1;
		if (this.currowPromitIndex >= this.currowPromitMaps.length) {
			this.currowPromitIndex = 0;
		}
		let cardsMap = this.currowPromitMaps[this.currowPromitIndex];
		if (Utils.table_isEmpty(cardsMap) == false) {
			//toui:玩家点击了提示出牌
			EventManager.dispatch(DGZEvent.GAME_PLAY_TIPS, cardsMap);
		}
	}

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		//重置提示操作
		this.currowPromitIndex = 0;
		this.currowPromitMaps = [];

		let clockData = {};
		if (isFailError) {
			this.outCardNode.active = true;
		} else {
			let seatid = this._currowData.seatid
			if (seatid == 0) {
				if (GCache.Desk) {
					this.outCardNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
				} else {
					this.outCardNode.active = true;
				}
			}
			clockData = this._currowData;
		}
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData)
	}


	//出牌操作
	onClickOutCard() {
		this.clickEffect();
		EventManager.dispatch(DGZEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this._currowChooseHanderCards)
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_DO_OUT_CARD, this._currowChooseHanderCardsMap)

	}

	//显示进贡操作
	showOptTribute() {
		if (this._currowData && this._currowData["error"]) {
			if (GCache.Desk) {
				this.jingongNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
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
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		if (data.seatid != 0) {
			//等待玩家进贡
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_PLAYER_JINGONG);
			return;
		}

		if (GCache.Desk) {
			this.jingongNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
		} else {
			this.jingongNode.active = true;
		}
		//toui 进贡提示
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CHOOSE_HANDCARD_JINGONG, null, data.num);
	}

	//进贡操作
	onClickTribute(e: Event) {
		this.clickEffect();
		//判断
		let cardsMap = this._currowChooseHanderCardsMap;
		let serverCards = []
		let localCards = []
		for (let index = 0; index < cardsMap.length; index++) {
			if (cardsMap[index] && cardsMap[index][0] != 0 && cardsMap[index][1] != 0) {
				let serverKey = DGZPokerhHelper.key2Server(cardsMap[index][0], cardsMap[index][1])
				if (serverKey) {
					localCards.push(cardsMap[index])
					serverCards.push(serverKey)
				}
			}
		}
		let txt = null
		if (serverCards.length < GCache.Desk.tritbuteCount) {
			//选少了 您需要进贡{0}张牌，请再选{1}张
			txt = Utils.string_format(DGZTxt.option_tribute_too_little_cards, GCache.Desk.tritbuteCount, GCache.Desk.tritbuteCount - serverCards.length)
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
		} else if (serverCards.length > GCache.Desk.tritbuteCount) {
			//选多了 您需要进贡{0}张牌，请放下{1}张
			txt = Utils.string_format(DGZTxt.option_tribute_too_many_cards, GCache.Desk.tritbuteCount, serverCards.length - GCache.Desk.tritbuteCount)
		}
		if (txt) {
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, { content: txt })
			return;
		}
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_DO_TIIBUTE, this._currowChooseHanderCardsMap)
	}

	//显示反贡操作
	showOptReturnTribute() {
		if (this._currowData && this._currowData["error"]) {
			if (GCache.Desk) {
				this.fangongNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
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
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		if (data.seatid != 0) {
			//tips:等待玩家反贡
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_BENKER_RETURN_CARD);
			return;
		}
		if (GCache.Desk) {
			this.fangongNode.active = (GCache.Desk.mySelfPlayer.isAI == false)
		} else {
			this.fangongNode.active = true;
		}
		//toui 反贡操作提示
		EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_CHOOSE_HANDCARD_FANGONG, null, data.num);
	}

	//反贡操作
	onClickReturnTribute(e: Event) {
		this.clickEffect();
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_DO_TIIBUTE, this._currowChooseHanderCardsMap)
	}


	//显示改主操作
	showOptGaiZhu() {
		console.log("显示改主操作====>");
		let pos = new Vec3(0, 100, 0);
		let clockData = {
			pos: pos
		}
		//显示闹钟
		EventManager.dispatch(DGZEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		this.gaiZhuChoiceNode.active = true;

		this.gaiZhuNode.active = true;
	}

	//让对家改
	onClickOtherGaiZhu(e: Event) {
		this.clickEffect();
		this.duijiagaiNode.active = false;
		let seat = DGZConstant.SEAT_LOCAL_MINE
		//tips:改
		EventManager.dispatch(DGZEvent.GAME_OTHER_OPT, 1);
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_DO_ROB_MAIN_CHANGE, seat);
	}

	//改主操作
	onClickGaiZhu(e: Event, custom: string) {
		this.clickEffect();
		let param = null;
		switch (custom) {
			case "bigJoker":
				param = DGZConstant.ROB_MAIN_TYPE.BigKing
				break;
			case "littleJoker":
				param = DGZConstant.ROB_MAIN_TYPE.SmallKing
				break;
			case "spades":
				param = DGZConstant.ROB_MAIN_TYPE.Spades
				break;
			case "hearts":
				param = DGZConstant.ROB_MAIN_TYPE.Hearts
				break;
			case "clubs":
				param = DGZConstant.ROB_MAIN_TYPE.Clubs
				break;
			case "square":
				param = DGZConstant.ROB_MAIN_TYPE.Diamonds
				break;
			default:
				break;
		}
		console.log(param, "改主操作")
		EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_DO_ROB_MAIN, param)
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


	//只显示一个操作界面
	chooseShowOne(node = null) {
		this._allNodeOption.forEach((child, index) => {
			child.active = (child == node);
		})
	}

	//销毁
	onDestroy() {

	};

	//发牌牌型变化处理
	onDealHandCardMap(event, handCards) {
		if(!this.gaiZhuChoiceNode.active) {
			return;
		}

		let nameList = {};
		let bankerLevel = GCache.Desk.bankerLevel;
		let bigKingNum = 0;
		let smallKingNum = 0;
		let mainNumList = [];
		for (let i = 0; i < handCards.length; i++) {
			if (handCards[i][0] == 5 && handCards[i][1] == 1) {
				smallKingNum++;
			}
			if (handCards[i][0] == 5 && handCards[i][1] == 2) {
				bigKingNum++;
			}
			if (handCards[i][1] == bankerLevel) {
				mainNumList[handCards[i][0]] = Utils.nullToDefault(mainNumList[handCards[i][0]], 0);
				++mainNumList[handCards[i][0]];
			}

			if (bigKingNum == 3) {
				nameList["left_btn"] = true;
				bigKingNum = 0
			}
			if (smallKingNum == 3) {
				nameList["joker_btn"] = true;
				smallKingNum = 0;
			}
		}
		
		for(let i = 1; i <= 4; ++i)
		 {
			let num = mainNumList[i];
			num = Utils.nullToDefault(num, 0);
			if(num > GCache.Desk.robMainCardNum && GCache.Desk.robMainCardNum < 2) {
				switch(i) {
					case 4:
						nameList["flower_btn_1"] = true;
						break;
					case 3:
						nameList["flower_btn_2"] = true;
						break;
					case 2:
						nameList["flower_btn_3"] = true;
						break;
					case 1:
						nameList["right_btn"] = true;
						break;
					default:
						break;
				}
			}
		}

		for (let i = 0; i < this.gaiZhuChoiceNode.children.length; i++) {
			let child: Node = this.gaiZhuChoiceNode.children[i];

			if (nameList[child.name] == true) {
				child.active = true;
			} else {
				child.active = false;
			}
		}
	}

	onFapaiFinish(event) {
		this.gaiZhuNode.active = false;
	}
}
