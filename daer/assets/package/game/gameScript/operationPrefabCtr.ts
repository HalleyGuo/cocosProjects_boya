import { Button, Label, Node, Sprite, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { chiViewPrefabCtr } from './chiViewPrefabCtr';
import { GJConstant } from './common/GJConstant';
import { GJController } from './common/GJController';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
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

	//操作节点
	@property({ tooltip: "操作节点", type: Node })
	operationNode: Node = null!;

	//操作按钮节点
	@property({ tooltip: "操作按钮节点", type: Node })
	operationBtnNode: Node = null!;

	//操作吃控件
	@property({ tooltip: "操作吃控件", type: chiViewPrefabCtr })
	chiViewComp: chiViewPrefabCtr = null!;

	//出牌提示节点
	@property({ tooltip: "出牌提示节点", type: Node })
	discardTipNode: Node = null!;

	//叫暴节点
	@property({ tooltip: "出牌提示节点", type: Node })
	jiaoBaoNode: Node = null!;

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
		//通知倒计时有更新
		this.addModelListener(GJEvent.GAME_TOAST_CLOCK_UPDATE, this.onToastClockUpdate);
		//通知倒计时停止
		this.addModelListener(GJEvent.GAME_TOAST_CLOCK_STOP, this.onToastClockStop);
		//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//房间状态有改变
		this.addModelListener(AppEvent.GAME_ROOM_STATE_CHANGE, this.receiveRoomStateChange)
        //托管状态更新
		this.addModelListener(GJEvent.GAME_USER_AI_CHANGE, this.updateRobot);
		//隐藏操作的回调
		this.addModelListener(GJEvent.GAME_INVALID_OPERATION, this.onInvalidOperation);
	}

	onLoad() {
		this._allNodeOption = [
			this.prepareNode,
			this.discardTipNode,
			this.operationNode,
			this.jiaoBaoNode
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
			case GJConstant.OPT_STATE.START_OPERATION://操作
				this.showOperationView();
				break;
			case GJConstant.OPT_STATE.START_JIAO_BAO://叫暴
				this.showJiaoBaoView();
				break;
			default:
				break;
		}
	}
	//操作事件的回调函数
	onOptionCallback(event, state) {
		console.log("操作回调", state)
		if (state == GJConstant.OPT_STATE.FINISH_CHUPAI) {
			this.discardTipNode.active = false;
		} else if (state == GJConstant.OPT_STATE.FINISH_OPERATION) {
			this.operationNode.active = false;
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

	private _resetMatchState(){
		this.matchTime.string = "重新匹配";
		this.matchTime.unscheduleAllCallbacks();
		let btnChangeTable = this.prepareNode.getChildByName("btn_changeTable");
		btnChangeTable.getComponent(Button).interactable = true;
		btnChangeTable.getComponent(Sprite).grayscale = false;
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
				//初始化牌桌
				EventManager.dispatch(GJEvent.GAME_INIT_DESK);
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

	//显示出牌界面
	showOptOutCard(isFailError: boolean = false) {
		this.discardTipNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
	}

	//显示叫暴界面
	showJiaoBaoView() {
		this.jiaoBaoNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
	}

	//显示操作界面
	showOperationView() {
		//只有一个操作，为过，不显示
		if(this._currowData.optCodes.length <= 0) {
			return;
		}

		// 只有开的时候，不显示
		if(this._currowData.optCodes.length == 1) {
			if(this._currowData.optCodes[0] == GJConstant.EqsOPType.OP_KAI_SHUI) {
				return;
			}
		}

		this.operationNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		this.operationBtnNode.active = true;
		this.chiViewComp.node.active = false;

		// 按钮列表，胡，吃，对，过
		let isHasHu = false;
		let isHasChi = false;
		let isHasDui = false;
		this._currowData.optCodes.forEach(v => {
			if(v == GJConstant.EqsOPType.OP_HU) {
				isHasHu = true;
			}
			else if(v == GJConstant.EqsOPType.OP_DUI) {
				isHasDui = true;
			}
			else if(v == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX ||
				v == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME ||
				v == GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI ||
				v == GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI ||
				v == GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI ||
				v == GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN ||
				v == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE
			) {
				isHasChi = true;
			}
		});

		let btnList = this.operationBtnNode.children;
		btnList[0].active = isHasHu;
		btnList[1].active = isHasChi;
		btnList[2].active = isHasDui;
	}

	onInvalidOperation() {
		this.chooseShowOne();
		this.operationNode.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		this.operationBtnNode.active = true;
		this.chiViewComp.node.active = false;
	}

	onHuClicked() {
		EventManager.dispatch(GJEvent.NET_REQ_TAKE_OPERATION, [GJConstant.EqsOPType.OP_HU]);

		this.operationNode.active = false;
	}

	onDuiClicked() {
		EventManager.dispatch(GJEvent.NET_REQ_TAKE_OPERATION, [GJConstant.EqsOPType.OP_DUI]);

		this.operationNode.active = false;
	}

	onCancelClicked() {
		EventManager.dispatch(GJEvent.NET_REQ_TAKE_OPERATION, [GJConstant.EqsOPType.OP_CANCEL]);

		this.operationNode.active = false;
	}

	onChiClicked() {
		this.operationBtnNode.active = false;
		this.chiViewComp.node.active = !PlayerMgr.getInstance().getIsMyPlayerAi();
		let handCardList = PlayerMgr.getInstance().getMyhands();;
		this.chiViewComp.init(this._currowData.card, handCardList, this._currowData.optCodes, this.onCloseChiView.bind(this));
	}

	onJiaoBaoCancelClicked() {
		EventManager.dispatch(GJEvent.NET_REQ_JIAO_BAO, 0);

		this.jiaoBaoNode.active = false;
	}

	onJiaoBaoClicked() {
		EventManager.dispatch(GJEvent.NET_REQ_JIAO_BAO, 1);
		this.jiaoBaoNode.active = false;
	}

	onCloseChiView() {
		this.operationBtnNode.active = true;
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
