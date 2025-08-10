
import { Button, Label, Node, Prefab, Sprite, SpriteFrame, _decorator, instantiate, tween } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GamePackage } from '../../base/config/GameRes';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { GJTxt } from './common/GJTxt';
import { Game } from './common/idl/Game';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameInfoPanelPrefabCtr
 * URL = db://assets/resources/game_gj/gameInfoPanelPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:02:19 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameInfoPanelPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/gameInfoPanelPrefabCtr')
export class gameInfoPanelPrefabCtr extends BaseComponent {

	//用户银币
	@property(Label)
	userCoin: Label = null!;

	//桌面分
	@property(SpriteLabel)
	tableScoreLabel: SpriteLabel = null!;

	//本队分
	@property(Label)
	selfScoreLabel: Label = null!;

	//对方分
	@property(Label)
	rivalScoreLabel: Label = null!;

	//房间名字
	@property(Label)
	roomNameLabel: Label = null!;

	//得分动画
	@property(Label)
	scoreAnimLabel: Label = null!;

	//UI根节点
	@property(Node)
	contentFrame: Node = null!;

	//快捷聊天按钮节点
	@property(Node)
	quickChatBtnNode: Node = null!;
	

	//打滚子子游戏操作与信息节点
	@property(Node)
	gjPanelNode: Node = null!;

	@property({ tooltip: "昵称节点", type: Label })
	nick: Label = null!;
    //聊天按钮
    @property(Node)
    chatBtn: Node = null!;
    // 资产icon
    @property(Sprite)
    spriteGold: Sprite = null!;
    @property(SpriteFrame)
    spriteFrameGold: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFramePrivate: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFrameMatch: SpriteFrame = null!;
    
    //牌型按钮
	@property(Button)
	sortBtn: Button = null!;

	_quickChatBtnNodeList = [];
    /** 聊天发送时间 */
    private _sendTime: number = 0;


	/**模块事件定义 */
	protected onInitModuleEvent() {
		//显示游戏场景底部信息栏
		this.addModelListener(GJEvent.GAME_VIEW_BOTTOM_PANE_SHOW, this.showButtomPanel)
		//刷新底部UI显示状态
		this.addModelListener(GJEvent.GAME_VIEW_BOTTOM_UPDATE, this.updateBottomUI)
		//刷新用户金额
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateMySelfMoney)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//刷新底部UI显示状态
		this.addModelListener(GJEvent.PLAYER_RANK_CHANGE, this.onPlayerRankChange)

      	//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//网络重连
		this.addModelListener(GJEvent.GAME_DO_OVER, this.onGameOver);
		this.addModelListener(GJEvent.GAME_START_FAPAI, this.onDealCard);

        this.addModelListener(GJEvent.GAME_UPDATE_TEAM_SCORE, this.onUpdateTeamScore);

        this.addModelListener(GJEvent.GAME_UPDATE_TABLE_SCORE, this.onUpdateTableScore);
		this.addModelListener(GJEvent.GAME_PLAYER_SCORE_ADD, this.onPlayerGetScore);
		//用户资产更新
		this.addModelListener(AppEvent.USER_UPDATE_PROPERTY, this.updateMySelfMoney);
	}
	//预加载
	preLoadRes(event = null) {
		if (event) {
			//牌类预制体
			this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab);
			// //抓分预制体
			// this.getPreLoaderRes(GJRes.Prefab_GameScore.bundle, GJRes.Prefab_GameScore.path, Prefab);
		}
	}

	onLoad() {
		this.initView();
	};

	start() {

	};


	initView() {//初始化界面上用户信息
		this.contentFrame.active = true;
		this.tableScoreLabel.string = "000";
		this.selfScoreLabel.string = "0";
		this.rivalScoreLabel.string = "0";
		this.gjPanelNode.active = true;
		this.updateMySelfMoney();

		//设置昵称
		this.nick.string = Utils.string_subNameString(GCache.User.getUserName(), 6, 10);

        this.sortBtn.interactable = false;
        if (GCache.SelectGame.isInMatchRoom()) {
            this.chatBtn.active = false;
        } else {
            this.chatBtn.active = true;
        }

		this.updateBottomUI(null);

		this.tableScoreLabel.node.parent.parent = this.node.parent.parent.getChildByName("gj_bg");

		// 快捷聊天按钮
		GJTxt.quickChatConfig.forEach(chatInfo => {
			let btnNode = instantiate(this.quickChatBtnNode);
			btnNode.parent = this.quickChatBtnNode.parent;
			this.getPreLoaderRes(GamePackage.GAME_REMOTE, 
				chatInfo.btn_file, 
				SpriteFrame, 
			(res) => {
				btnNode.getComponent(Sprite).spriteFrame = res;
			});

			this._quickChatBtnNodeList.push(btnNode);
		});
		this.quickChatBtnNode.active = false;
	}
	//更新我自己的金额
	updateMySelfMoney(event = null) {
		if (!this.userCoin || this.userCoin.isValid == false || !GCache.Desk) {
			return;
		}

        if (GCache.SelectGame.isInMatchRoom()) {
            let money = 0;
            if (PlayerMgr.getInstance().getMyPlayerInfo()) {
                money = PlayerMgr.getInstance().getMyPlayerInfo().money
            }
            this.userCoin.string = Utils.string_matchStr(money)
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let money = 0;
            if (PlayerMgr.getInstance().getMyPlayerInfo()) {
                money = PlayerMgr.getInstance().getMyPlayerInfo().money
            }
            this.userCoin.string = Utils.string_matchStr(money)
        } else {
		this.userCoin.string = Utils.formatMoney(GCache.User.getUserMoneyByID(GCache.Desk.MoneyTypeID),{maxLen:4, isSimplify: true});//货币类型 0:银币，1：金条 2：兑换券
        }

        if (GCache.SelectGame.isInMatchRoom()) {
            this.spriteGold.spriteFrame = this.spriteFrameMatch;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            this.spriteGold.spriteFrame = this.spriteFramePrivate;
        } else {
            this.spriteGold.spriteFrame = this.spriteFrameGold;
        }
	}

	clickEffect() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GJRes.Audio_Button_Click);
	}

	//聊天按钮
	doChat(e: any) {
		this.clickEffect();
		
		this.clickEffect();
		// EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, GJUIID.GameChatPrefab);
		let param = {}
		if(GCache.SelectGame.isInPrivateRoom()){
			param["openType"] = "private";
			param["getUserListFunc"] = ()=>{
				let ids = []
				if(PlayerMgr.getInstance().playerList){
					PlayerMgr.getInstance().playerList.forEach(player =>{
						ids.push(player.userId)
					})
				}
				return ids
			};
		}else{
			param["openType"] = "game";
		}
		
		PopupController.getInstance().onOpenView("", UIID.ChatHistoryInRoomPrefab, param);
	}

    //排序按钮
	doSort(e: any) {
		this.clickEffect();
		EventManager.dispatch(GJEvent.GAME_HAND_CARD_SORT_CHANGE);
	}

	//显示底部信息栏
	showButtomPanel(event = null, state: boolean = true) {
		let lastState = this.gjPanelNode.active;
		if (lastState == false && state == true) {
			this.updateBottomUI(null);
		}
		this.gjPanelNode.active = state == true;
	}

	//更新底部UI显示
	updateBottomUI(event, isShowBaoDongAni = false) {
		if (!GCache.Desk) {
			return;
		}
		this.gjPanelNode.active = true;

		this.tableScoreLabel.string = "000";
		this.selfScoreLabel.string = "0";
		this.rivalScoreLabel.string = "0";
		
		let roomInfo = RoomMgr.getInstance().getRoomInfoData(GCache.SelectGame.getCurGameId());
		if (roomInfo) {
			this.roomNameLabel.string = roomInfo.levelname;
		}
	}

	//销毁
	onDestroy() {

	};

	onPlayerRankChange(event, uid, rank) {
		// let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);

		// // 只算自己势力分数
		// if(seatId % 2 == 0) {
		// 	let scoreList = [
		// 		3, 2, 1, -1, -2, -3
		// 	];

		// 	let score = scoreList[rank - 1];
		// 	if(score) {
		// 		GCache.Desk.unionScore = GCache.Desk.unionScore + score;
		// 		this.scoreLabel.string = GCache.Desk.unionScore.toString();
		// 	}
		// }
	}

	onReconnect(event, respData: Game.LoginRequest) {
		// let roomInfo = respData.roomInfo;
		// if(roomInfo.buyCards && roomInfo.buyCards.length > 0) {
		// 	this.addTributeItem({buyCards: roomInfo.buyCards})
		// }
		// if(roomInfo.payTributes && roomInfo.payTributes.length > 0) {
		// 	this.addTributeItem({payCards: roomInfo.payTributes})
		// }
        if (GCache.Desk?.isPlayIng() == true) {
            this.sortBtn.interactable = true;
        } else {
            this.sortBtn.interactable = false;
        }
	}

    onDealCard(event) {
        this.sortBtn.interactable = true;
    }

    onGameOver(event) {
        this.sortBtn.interactable = false;
    }
    
	onUpdateTeamScore(event) {
		this.selfScoreLabel.string = RoomMgr.getInstance().getSelfScore().toString();
		this.rivalScoreLabel.string = RoomMgr.getInstance().getRivalScore().toString();
	}
    
	onUpdateTableScore(event) {
		let tableScore = RoomMgr.getInstance().getTableScore().toString();
		while (tableScore.length < 3) {
			tableScore = "0" + tableScore;
		}
		this.tableScoreLabel.string = tableScore;
	}

	onPlayerGetScore(event, score:Number, isSelf: boolean) {
		this.scoreAnimLabel.string = "+" + score;

		// 播放动画
		this.scoreAnimLabel.node.worldPosition = this.tableScoreLabel.node.worldPosition;

		let toPosition = isSelf ? this.selfScoreLabel.node.worldPosition : this.rivalScoreLabel.node.worldPosition;

		this.onUpdateTableScore(null);
		tween(this.scoreAnimLabel.node)
		.to(0.7, {worldPosition: toPosition})
		.call(() => {
			this.onUpdateTeamScore(null);

			this.scoreAnimLabel.string = "";
		})
		.start();
	}
	
	/**
	 * 检查是否可以发送消息
	 * @returns 
	 */
	private _checkCanSendMsg(){
		if(Utils.time() - this._sendTime < GConstants.ChatDelayTime){
			AppControler.getInstance().hideToast();
			AppControler.getInstance().showToast("您操作有点频繁啦，请稍作休息再继续吧～")
			return false;
		}
		this._sendTime = Utils.time();
		return true;
	}

	onQuickChatBtnClicked(event: Event) {
		if(!this._checkCanSendMsg()) {
			return;
		}
		let target = event.target;

		let index = this._quickChatBtnNodeList.indexOf(target);
		if(index != -1 && GJTxt.quickChatConfig[index]) {
			let quickChatConfig = GJTxt.quickChatConfig[index];
			
			EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_CHAT, {
				text: quickChatConfig.chat_str,
				index: quickChatConfig.index,
			})
		}
	}
}

