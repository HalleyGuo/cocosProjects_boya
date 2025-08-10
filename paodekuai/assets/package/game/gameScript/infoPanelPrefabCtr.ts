
import { Button, Label, Node, Prefab, Sprite, SpriteFrame, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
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

	//联邦分
	@property(Label)
	scoreLabel: Label = null!;

	//UI根节点
	@property(Node)
	contentFrame: Node = null!;

	//进贡节点
	@property(Node)
	tributeNode: Node = null!;
	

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

        this.addModelListener(GJEvent.GAME_BUY_3_RESULT, this.onBuyCard);
        this.addModelListener(GJEvent.GAME_BUY_4_RESULT, this.onBuyCard);
        this.addModelListener(GJEvent.GAME_PAY_TRIBUTE_RESULT, this.onTributeCard);
        this.addModelListener(GJEvent.GAME_ANTI_TRIBUTE, this.onAntiTribute);
		//网络重连
		this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//网络重连
		this.addModelListener(GJEvent.GAME_DO_OVER, this.onGameOver);
		this.addModelListener(GJEvent.GAME_CLEAR_PREPARE, this.clearTribute);

        this.addModelListener(GJEvent.GAME_START_FAPAI, this.onDealCard);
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
		this.gjPanelNode.active = false;
		this.scoreLabel.string = "0";
		this.updateMySelfMoney();

		// @ts-ignore
		this.tributeNode.getComponent("tributePrefabCtr").clear();
		this.tributeNode.parent = this.node.parent;

		//设置昵称
		this.nick.string = Utils.string_subNameString(GCache.User.getUserName(), 6, 10);

        this.sortBtn.interactable = false;
        if (GCache.SelectGame.isInMatchRoom()) {
            this.chatBtn.active = false;
        } else {
            this.chatBtn.active = true;
        }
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

	//查看贡牌信息
	onTributeClicked(e: any) {
		this.clickEffect();

		//@ts-ignore
		let num = this.tributeNode.getComponent("tributePrefabCtr").getTributeNum()
		if(num <= 0) {
			
			AppControler.getInstance().showToast("暂无进贡信息");
			return;
		}

		this.tributeNode.active = true;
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

		this.scoreLabel.string = "0";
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

	onBuyCard(event, respData: Game.BuyCardResult) {
		if(respData) {
			this.addTributeItem({buyCards: respData.buyCards});
		}
	}

	onTributeCard(event, respData: Game.PayTributeResult) {
		this.addTributeItem({payCards: respData.payCards});
	}

	onAntiTribute(event, respData: Game.AntiTributeResult) {
		this.addTributeItem({antiTributes: respData.antiTributes});
	}

	addTributeItem(info) {
		// @ts-ignore
		this.tributeNode.getComponent("tributePrefabCtr").addTributeInfo(info);
	}

	onReconnect(event, respData: Game.LoginRequest) {
		// let roomInfo = respData.roomInfo;
		// // @ts-ignore
		// this.tributeNode.getComponent("tributePrefabCtr").clear();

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

	clearTribute() {
		// @ts-ignore
		this.tributeNode.getComponent("tributePrefabCtr").clear();
	}

    onDealCard(event) {
        this.sortBtn.interactable = true;
    }

    onGameOver(event) {
        this.clearTribute();
        this.sortBtn.interactable = false;
    }
    

}

