import { Button, Label, Node, Prefab, Sprite, UITransform, Vec3, _decorator, instantiate, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { BHConstant } from './common/BHConstant';
import { BHController } from './common/BHController';
import { BHEvent } from './common/BHEvent';
import { BHPokerhHelper } from './common/BHPokerhHelper';
import { BHRes } from './common/BHRes';
import { BHTxt } from './common/BHTxt';
import { Common } from './common/idl/Common';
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

	//进贡节点
	@property({ tooltip: "进贡操作节点", type: Node })
	jingongNode: Node = null!;

	//反贡节点
	@property({ tooltip: "反贡操作节点", type: Node })
	fangongNode: Node = null!;

	//登基节点
	@property({ tooltip: "登基节点", type: Node })
	ascendNode: Node = null!;

	//登基节点
	@property({ tooltip: "登基有保子牌节点", type: Node })
	ascendNoNode: Node = null!;

	//登基节点
	@property({ tooltip: "登基无保子牌节点", type: Node })
	ascendPayNode: Node = null!;

	//登基节点
	@property({ tooltip: "登基无保子牌节点", type: Node })
	ascendBtnNode: Node = null!;

	//选择保子牌节点
	@property({ tooltip: "选择保子牌节点", type: Node })
	chooseGuardNode: Node = null!;

	//选择保子牌节点
	@property({ tooltip: "选择保子牌节点", type: Node })
	guardCardNode: Node = null!;

	//选择保子牌倒计时标签
	@property({ tooltip: "选择保子牌节点", type: Label })
	chooseGuardClockLabel: Label = null!;

	//保子节点
	@property({ tooltip: "保子节点", type: Node })
	guardNode: Node = null!;

	//造反节点
	@property({ tooltip: "造反节点", type: Node })
	rebelNode: Node = null!;

	//准备倒计时文字组件
	@property({ tooltip: "准备倒计时文字组件", type: Label })
	readyTime: Label = null!;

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
	_currowChooseHanderCardsMap: [] = [];
	//当前选中手牌对象
	_currowChooseHanderCards: [] = [];
	//操作记录(非重复)
	_optRecordList = [];

	//匹配中动画句柄
	_handlerMatchingAni = null;
	_cardPrefab: null;
	//当前匹配文本索引
	_currowMathingTxtIndex = 0;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//隐藏操作的回调
		this.addModelListener(BHEvent.GAME_OPTION_HIDE, this.onOptionCallback);
		//通知手牌记录有更新
		this.addModelListener(BHEvent.GAME_TOAST_HANDCARD_RECORD, this.onToastHanderCardsUpdate);
		//通知倒计时有更新
		this.addModelListener(BHEvent.GAME_TOAST_CLOCK_UPDATE, this.onToastClockUpdate);
		//通知倒计时停止
		this.addModelListener(BHEvent.GAME_TOAST_CLOCK_STOP, this.onToastClockStop);
		//网络重连
		this.addModelListener(BHEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//房间状态有改变
		this.addModelListener(AppEvent.GAME_ROOM_STATE_CHANGE, this.receiveRoomStateChange)
	}

	onLoad() {
		this._allNodeOption = [
			this.prepareNode,
			this.outCardNode,
			this.jingongNode,
			this.fangongNode,
			this.ascendNode,
			this.guardCardNode,
			this.guardNode,
			this.rebelNode,
		]
		this.updateOption();
	};

	start() {
		this.readyTime.string = "(15)";
	};
	//设置当前操作code
	setCurState(code, data = null) {
		console.log("operationPrefabCtr: 操作阶段：", code, data);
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
		this.updateOption(data);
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
			case BHConstant.OPT_STATE.START_READY://准备
				this.showOptReady();
				break;
			case BHConstant.OPT_STATE.REFRESH_READY://刷新准备
				this.refreshShowReady();
				break;
			case BHConstant.OPT_STATE.START_CHUPAI://出牌
				this.showOptOutCard();
				break;
			case BHConstant.OPT_STATE.START_CHUPAI_ERROR://出牌错误
				this.showOptOutCard(true);
				break;
			case BHConstant.OPT_STATE.START_ASCEND://登基
				this.showAscend(data);
				break;
			case BHConstant.OPT_STATE.START_CHOOSE_GUARD://选择保子牌
				this.showChooseGuard();
				break;
			case BHConstant.OPT_STATE.START_GUARD://保子身份是否亮明
				this.showGuard()
				break;
			case BHConstant.OPT_STATE.START_REBEL://造反
				this.showRebel();
				break;

			//第二局操作
			case BHConstant.OPT_STATE.START_TRIBUTE://进贡
				this.showOptTribute();
				break;
			case BHConstant.OPT_STATE.START_EAT_TRIBUTE://吃贡
				this.showOptReturnTribute();
				break;
			default:
				break;
		}
	}
	//操作事件的回调函数
	onOptionCallback(event, state) {
		console.log("操作回调", state)
		if (state == BHConstant.OPT_STATE.FINISH_CHUPAI) {
			this.outCardNode.active = false;
		} else if (state == BHConstant.OPT_STATE.FINISH_TRIBUTE) {
			this.jingongNode.active = false;
		} else if (state == BHConstant.OPT_STATE.FINISH_EAT_TRIBUTE) {
			this.fangongNode.active = false;
		}else if (state == BHConstant.OPT_STATE.FINISH_ASCEND) {
			this.ascendNode.active = false;
		}else if (state == BHConstant.OPT_STATE.FINISH_CHOOSE_GUARD) {
			this.chooseGuardNode.active = false;
		}else if (state == BHConstant.OPT_STATE.FINISH_GUARD) {
			this.guardNode.active = false;
		}else if (state == BHConstant.OPT_STATE.FINISH_REBEL) {
			this.rebelNode.active = false;
		}
		this.btnDisable();
		if (state != null && state != undefined) {
			EventManager.dispatch(BHEvent.GAME_OPT_TIPS_HIDE);
		}
		else {
			this._allNodeOption.forEach(node => {
				node.active = false;
			})
		}
	}

	//点击音效
	clickEffect() {
		EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes.Audio_Button_Click);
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
		
		let canRest = this._currowChooseHanderCards.length > 0;
		let resetNode = this.outCardNode.getChildByName("btn_reset");
		// 重置
		resetNode.getComponent(Sprite).grayscale = !canRest;
		resetNode.getComponent(Button).interactable = canRest;

	}
	//通知倒计时有更新
	onToastClockUpdate(event, time, key) {
		if (key == BHConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			this.prepareTipsLabel.active = Utils.number_valueOf(time) > 0;
		}
		else if (key == BHConstant.COUNT_TIME_TYPE.OPT_CHOOSE_GUARD_CARD) {
			this.chooseGuardClockLabel.string = `${time}`;
		}
	}
	//通知倒计时停止了
	onToastClockStop(event, time, key) {
		if (key == BHConstant.COUNT_TIME_TYPE.READY) {
			this.readyTime.string = `(${time})`;
			console.log("准备 倒计时结束====>>");
		} else if (key == BHConstant.COUNT_TIME_TYPE.OPT_CHOOSE_GUARD_CARD) {
			//隐藏闹钟
			this.chooseGuardClockLabel.string = `${time}`;
			console.log("选保子牌 倒计时结束====>>");
		}else if (key == BHConstant.COUNT_TIME_TYPE.OPT_GAIZHU) {
			//隐藏闹钟
			// EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_HIDE);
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
		EventManager.dispatch(BHEvent.NET_REQ_PLAYER_READY);
		this.btnDisable();
	}

	//重新匹配
	onClickReMatch(e: any) {
		this.clickEffect();
		if(!GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			return;
		}
		EventManager.dispatch(BHEvent.NET_REQ_GAME_CHANGE_DESK);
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
					btnChangeTable.active = true;
					btnReady.active = true;
				}
				if (BHController.getInstance().CheckCountTimeState(BHConstant.COUNT_TIME_TYPE.READY)) {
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
		let isTrueRefresh = this._lastOpt == BHConstant.OPT_STATE.START_READY || this._lastOpt == BHConstant.OPT_STATE.REFRESH_READY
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
			let handCards = PlayerMgr.getInstance().getMyPlayerInfo().cards;
			let handCardMap = BHPokerhHelper.key2LocalList(handCards);

			let preCardsMap = [];
			if(GCache.Desk.LastOutCardInfo) {
				let cards = GCache.Desk.LastOutCardInfo.opdata;
				preCardsMap = BHPokerhHelper.key2LocalList(cards);
			}
			this.currowPromitMaps = BHPokerhHelper.getPromptValues(handCardMap, preCardsMap);
			this.currowPromitIndex = -1;
		}
		this.currowPromitIndex = this.currowPromitIndex + 1;
		if (this.currowPromitIndex >= this.currowPromitMaps.length) {
			this.currowPromitIndex = 0;
		}
		let cardsMap = this.currowPromitMaps[this.currowPromitIndex];
		if (Utils.table_isEmpty(cardsMap) == false) {
			//toui:玩家点击了提示出牌
			EventManager.dispatch(BHEvent.GAME_PLAY_TIPS, cardsMap);
		}
		else {
			this.onClickPassOutCard();
		}
	}

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		if (isFailError) {
			this.outCardNode.active = true;
		} else {
			if (GCache.Desk) {
				this.outCardNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
			} else {
				this.outCardNode.active = true;
			}
		}
		let resetNode = this.outCardNode.getChildByName("btn_reset");
		let passNode = this.outCardNode.getChildByName("btn_pass");
		let isPass = true
		// 让牌是否显示
		if(this._currowData && this._currowData.opcode) {
			isPass = (this._currowData.opcode & BHConstant.PlayCardOPCode.PLAY_OP_PASS) > 0;
		}
		
		let canRest = this._currowChooseHanderCards.length > 0;
		// 重置
		resetNode.getComponent(Sprite).grayscale = !canRest;
		resetNode.getComponent(Button).interactable = canRest;
		// 过牌
		passNode.getComponent(Sprite).grayscale = !isPass
		passNode.getComponent(Button).interactable = isPass;

		// 是否有牌可出
		//重置提示操作
		this.currowPromitIndex = -1;

        if (!PlayerMgr.getInstance().getMyPlayerInfo()) {
            return;
        }

		let handCards = PlayerMgr.getInstance().getMyPlayerInfo().cards;
		let handCardMap = BHPokerhHelper.key2LocalList(handCards);

		let preCardsMap = [];
		if(GCache.Desk.LastOutCardInfo) {
			let cards = GCache.Desk.LastOutCardInfo.opdata;
			preCardsMap = BHPokerhHelper.key2LocalList(cards);
		}
		this.currowPromitMaps = BHPokerhHelper.getPromptValues(handCardMap, preCardsMap);

		let canPlay = this.currowPromitMaps.length > 0;
		
		let playBtnNode = this.outCardNode.getChildByName("btn_outCard");
		let noPlayNode = this.outCardNode.getChildByName("smaller_tips");
		// 是否有牌
		playBtnNode.getComponent(Sprite).grayscale = !canPlay;
		playBtnNode.getComponent(Button).interactable = canPlay;
		// 无牌提示
		noPlayNode.active = !canPlay;
		
	}

	//显示登基
	showAscend(data: Common.PlayInfo) {
		this.ascendNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();

		if(data.opcode == BHConstant.PlayAscendOPCode.ASCEND_OP_YES) {
			// 强制登基
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, {content: BHTxt.TIPS.FORCE_ASCEND, timeOut:data.countdown});
			
			this.ascendNoNode.active = false;
			this.ascendPayNode.active = false;
			this.ascendBtnNode.getComponent(Sprite).grayscale = false;
			this.ascendBtnNode.getComponent(Button).interactable = true;
		}
		else {
			let isPay = (data.opcode & BHConstant.PlayAscendOPCode.ASCEND_OP_PAY) > 0;
			
			this.ascendPayNode.active = isPay;
			this.ascendNoNode.active = (data.opcode & BHConstant.PlayAscendOPCode.ASCEND_OP_NO) > 0;

			let canAscend = (data.opcode & BHConstant.PlayAscendOPCode.ASCEND_OP_YES) > 0;
			
			this.ascendBtnNode.getComponent(Sprite).grayscale = !canAscend;
			this.ascendBtnNode.getComponent(Button).interactable = canAscend;
			// 没有保子牌
			if(!canAscend) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, {content: BHTxt.TIPS.NO_ASCENDCARD, timeOut:data.countdown});
			}
		}
	}

	//显示保子选择是否亮身份
	showGuard() {
		this.guardNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
	}

	//显示造反
	showRebel() {
		this.rebelNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
	}


	//显示选择保子牌
	showChooseGuard() {
		this.chooseGuardNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		
		let data: Game.ChooseGuardCard = this._currowData;
		let cards = data.cards;

		let rowNum = Math.floor((cards.length + 1) / 2);
		if(cards.length == 2) {
			rowNum = 2;
		}
		let width = 200;
		let height = 150;
		let parentFrame = this.guardCardNode.parent.getComponent(UITransform);
		parentFrame.width = 300 + width * (rowNum - 1);
		parentFrame.height = 233 + height * (cards.length >= 2 ? 1 : 0);

        let layout = this.guardCardNode.parent.getChildByName("Layout");
        layout.destroyAllChildren();
		for(let index = 0; index < cards.length; ++index) {
			let card = cards[index];

			let touchNode = instantiate(this.guardCardNode);
			touchNode["card"] = card;
			touchNode.active = true;
			// touchNode.parent = this.guardCardNode.parent;
            layout.addChild(touchNode);

			let rowIndex = index;
			if(index >= rowNum) {
				rowIndex = index - rowNum;
			}
			touchNode.position = v3((rowIndex * 2 - rowNum  + 1) * width / 2, index >= rowNum ? -height : 0, 0);

			this.getCardPrefab((prefab) => {
				for(let cardIndex = 0; cardIndex < 3; ++cardIndex) {
					let cardNode = instantiate(prefab);
					cardNode.scale = v3(0.36, 0.36, 0.36);
					cardNode.position = v3((cardIndex - 1) * 30, 0, 0);
	
					let comp = cardNode.getComponent(cardPrefabCtr);
					if(comp) {
						comp.isCanClick = false;
						let cardMap = BHPokerhHelper.key2Local(card);
						comp.cardMap = cardMap;
					}
					cardNode.parent = touchNode;
				}
			});
		}
	}

	onChooseGuardClicked(event: Event) {
		let touchNode = event.currentTarget;
		let card = touchNode["card"];

		EventManager.dispatch(BHEvent.NET_REQ_GUARD_CARD, card);

		this.chooseGuardNode.active = false;
	}

	//出牌操作
	onClickOutCard() {
		this.clickEffect();
        let localCards = this._currowChooseHanderCardsMap;
        // 出牌操作牌型校验逻辑
        if (Utils.table_isEmpty(localCards)) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "请选择要出的牌"})
            return;
        }
        
		EventManager.dispatch(BHEvent.GAME_SAVE_HANDCARD_OUT_RECORD, this._currowChooseHanderCards)
		EventManager.dispatch(BHEvent.NET_REQ_PLAY_CARD, BHConstant.PlayCardOPCode.PLAY_OP_CALL, this._currowChooseHanderCardsMap)

	}

	//过牌操作
	onClickPassOutCard() {
		this.clickEffect();
		EventManager.dispatch(BHEvent.NET_REQ_PLAY_CARD, BHConstant.PlayCardOPCode.PLAY_OP_PASS, [])
	}
	//重置操作
	onClickResetOutCard() {
		this.clickEffect();
		EventManager.dispatch(BHEvent.GAME_UPDATE_HAND_NOT_CHOOSE);

		this.currowPromitMaps = [];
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
		// EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_SHOW, clockData)
		if (data.seatid != 0) {
			//等待玩家进贡
			// EventManager.dispatch(BHEvent.GAME_OPT_TIPS_SHOW, BHConstant.OPT_TIPS.TIP_WAIT_PLAYER_JINGONG);
			return;
		}

		if (GCache.Desk) {
			this.jingongNode.active = (!PlayerMgr.getInstance().getIsMyPlayerAi())
		} else {
			this.jingongNode.active = true;
		}
		//toui 进贡提示
		// EventManager.dispatch(BHEvent.GAME_OPT_TIPS_SHOW, BHConstant.OPT_TIPS.TIP_CHOOSE_HANDCARD_JINGONG, null, data.num);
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
				let serverKey = BHPokerhHelper.key2Server(cardsMap[index][0], cardsMap[index][1])
				if (serverKey) {
					localCards.push(cardsMap[index])
					serverCards.push(serverKey)
				}
			}
		}
		let txt = null
		if (serverCards.length < GCache.Desk.tritbuteCount) {
			//选少了 您需要进贡{0}张牌，请再选{1}张
			txt = Utils.string_format(BHTxt.option_tribute_too_little_cards, GCache.Desk.tritbuteCount, GCache.Desk.tritbuteCount - serverCards.length)
			EventManager.dispatch(BHEvent.SYS_TOAST_TIP, { content: txt })
		} else if (serverCards.length > GCache.Desk.tritbuteCount) {
			//选多了 您需要进贡{0}张牌，请放下{1}张
			txt = Utils.string_format(BHTxt.option_tribute_too_many_cards, GCache.Desk.tritbuteCount, serverCards.length - GCache.Desk.tritbuteCount)
		}
		if (txt) {
			EventManager.dispatch(BHEvent.SYS_TOAST_TIP, { content: txt })
			return;
		}
		// EventManager.dispatch(BHEvent.NET_REQ_PLAYER_DO_TIIBUTE, this._currowChooseHanderCardsMap)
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
		// EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_SHOW, clockData);
		if (data.seatid != 0) {
			//tips:等待玩家反贡
			EventManager.dispatch(BHEvent.GAME_PLAYER_OPT_TIPS_SHOW, BHConstant.PlayTipTextConfig.WAIT_RTN_TRIBUTE);
			return;
		}
		if (GCache.Desk) {
			this.fangongNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi()
		} else {
			this.fangongNode.active = true;
		}
		//toui 反贡操作提示
		EventManager.dispatch(BHEvent.GAME_PLAYER_OPT_TIPS_SHOW, BHConstant.PlayTipTextConfig.WAIT_RTN_TRIBUTE, null, data.num);
	}

	//反贡操作
	onClickReturnTribute(e: Event) {
		this.clickEffect();
		// EventManager.dispatch(BHEvent.NET_REQ_PLAYER_DO_TIIBUTE, this._currowChooseHanderCardsMap)
	}

	//隐藏操作界面
	btnDisable() {
		for (let node of this.node.children) {
			if (node.active == true) {
				node.active = false;
			}
		}
		// EventManager.dispatch(BHEvent.GAME_VIEW_CLOCK_HIDE);
	}


	//只显示一个操作界面
	chooseShowOne(node = null) {
		this._allNodeOption.forEach((child, index) => {
			child.active = (child == node);
		})
	}

	onReconnect(event, respData: Common.RoomInfo) {
		// // 宣点选择
		// if(respData.roomInfo.roomStat == BHConstant.GameStatus.XUAN_DIAN) {
		// 	if(PlayerMgr.getInstance().myPlayerInfo.xuanStat == BHConstant.PlayXuanStat.CHOOSE) {
		// 		this.showXuanDian();
		// 	}
		// }
		// // 买4选择
		// if(respData.roomInfo.roomStat == BHConstant.GameStatus.BUY_4) {
		// 	if(PlayerMgr.getInstance().myPlayerInfo.buy4Stat == GConstants.BuyStat.CHOOSE) {
		// 		this.showBuy4();
		// 	}
		// }
		// // 出牌选择
		// if(respData.roomInfo.roomStat == BHConstant.GameStatus.REVO_PLAY ||
		// 	respData.roomInfo.roomStat == BHConstant.GameStatus.PLAY_CARD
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


	/** 获取牌类预制体 */
	getCardPrefab(callback) {
		if (!this._cardPrefab) {
			this.updateCardPrefab(callback);
			return;
		}
		callback && callback(this._cardPrefab);
	}
	//更新加载牌类预制体
	updateCardPrefab(callback) {
		this._cardPrefab = null;
		this.getPreLoaderRes(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, Prefab, (res) => {
			this._cardPrefab = res;

			callback && callback(this._cardPrefab);
		})

	}

	//登基选择操作
	onClickAscend() {
		this.clickEffect();
		EventManager.dispatch(BHEvent.NET_REQ_ASCEND, BHConstant.PlayAscendOPCode.ASCEND_OP_YES)
	}

	//登基选择支付牌
	onClickAscendPay() {
		this.clickEffect();
		EventManager.dispatch(BHEvent.NET_REQ_ASCEND, BHConstant.PlayAscendOPCode.ASCEND_OP_PAY)
	}

	//登基选择支付牌
	onClickNoAscend() {
		this.clickEffect();
		EventManager.dispatch(BHEvent.NET_REQ_ASCEND, BHConstant.PlayAscendOPCode.ASCEND_OP_NO)
	}

	//保子选择公开
	onClickGuardTypeYes() {
		this.clickEffect();

		EventManager.dispatch(BHEvent.NET_REQ_GUARD_TYPE, BHConstant.PlayGuardOPCode.GUARD_OP_OPEN)
	}

	//保子选择秘密
	onClickGuardTypeSecret() {
		this.clickEffect();

		EventManager.dispatch(BHEvent.NET_REQ_GUARD_TYPE, BHConstant.PlayGuardOPCode.GUARD_OP_SECRET);
	}

	//销毁
	onDestroy() {

	};
}
