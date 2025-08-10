
import { Button, Label, Layout, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, UITransform, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { PlayerMgr } from '../cache/PlayerMgr';
import { GameEvent } from '../common/GameEvent';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';
import { scorePrefabCtr } from './scorePrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameInfoPanelPrefabCtr
 * URL = db://assets/resources/game_dgz/gameInfoPanelPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:02:19 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameInfoPanelPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/gameInfoPanelPrefabCtr')
export class gameInfoPanelPrefabCtr extends BaseComponent {

	//用户银币
	@property(Label)
	userCoin: Label = null!;

	//抓分
	@property(Label)
	getScore: Label = null!;

	//干锅
	@property(Node)
	ganguoNode: Node = null!;

	//进贡
	@property(Node)
	jinGongNode: Node = null!;

	//暴动
	@property(Node)
	baodongNode: Node = null!;


	//进贡数
	@property(Label)
	jinGongLabel: Label = null!;

	//UI根节点
	@property(Node)
	contentFrame: Node = null!;

	//打滚子子游戏操作与信息节点
	@property(Node)
	dgzPanelNode: Node = null!;

	//上轮button组件
	@property(Button)
	lastCardButton: Button;

	//底牌button组件
	@property(Button)
	baseCardButton: Button;

	//抓分节点
	@property(Node)
	scoreNode: Node = null!;

	//抓分牌节点
	@property(Node)
	scoreCardNode: Node = null!;

    //聊天按钮
    @property(Node)
    chatBtn: Node = null!;

	@property({ tooltip: "昵称节点", type: Label })
	nick: Label = null!;

    // 资产icon
    @property(Sprite)
    spriteGold: Sprite = null!;
    @property(SpriteFrame)
    spriteFrameGold: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFramePrivate: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFrameMatch: SpriteFrame = null!;

	//漂分数字节点
	nodeScoreNum: Node = null;

	//抓分初值
	scoreNum = 0;
	//是否创建上轮界面
	isCreateLastCard: boolean = false;
	//抓分牌间隔初始值
	spacingNum: number = -15
	//干锅
	isGanguo: boolean = false;


	/**模块事件定义 */
	protected onInitModuleEvent() {
		//显示游戏场景底部信息栏
		this.addModelListener(DGZEvent.GAME_VIEW_BOTTOM_PANE_SHOW, this.showButtomPanel)
		//刷新底部UI显示状态
		this.addModelListener(DGZEvent.GAME_VIEW_BOTTOM_UPDATE, this.updateBottomUI)
		//刷新抓分数
		this.addModelListener(DGZEvent.GAME_PLAYER_SCORE_UPDATE, this.updateGetScore)
		//刷新用户金额
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateMySelfMoney)
		//结算刷新抓分数与分牌
		this.addModelListener(DGZEvent.GAME_CLEAR_SCORE, this.clearScore)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//用户资产更新
		this.addModelListener(GameEvent.USER_UPDATE_PROPERTY, this.updateMySelfMoney);
		this.addModelListener(DGZEvent.GAME_PLAYER_PREPARE, this.onPlayerPrepare)
	}
	//预加载
	preLoadRes(event = null) {
		if (event) {
			//牌类预制体
			this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab);
			//抓分预制体
			this.getPreLoaderRes(DGZRes.Prefab_GameScore.bundle, DGZRes.Prefab_GameScore.path, Prefab);
		}
	}

	onLoad() {
		this.initView();
	};

	start() {

	};


	initView() {//初始化界面上用户信息
		this.contentFrame.active = true;
		this.dgzPanelNode.active = true;
		this.updateMySelfMoney();

		//设置昵称
		this.nick.string = Utils.string_subNameString(GCache.User.getUserName(), 6, 10);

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
            if (GCache.Desk.mySelfPlayer) {
                money = GCache.Desk.mySelfPlayer.money
            }
            this.userCoin.string = Utils.string_matchStr(money)
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let money = 0;
            if (GCache.Desk.mySelfPlayer) {
                money = GCache.Desk.mySelfPlayer.money
            }
            this.userCoin.string = Utils.string_matchStr(money)
        } else {
            this.userCoin.string = Utils.string_matchStr(GCache.User.getUserMoneyByID(GCache.Desk.MoneyTypeID));//货币类型 0:银币，1：金条 2：兑换券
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
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Button_Click);
	}
	
	onPlayerPrepare(event, userId) {
		if(userId == GCache.User.getUserMid()) {
			this.clearScore(null, null);
		}
	}

	//查看上轮出牌
	lastCard(e?: any) {
		this.clickEffect();
		EventManager.dispatch(DGZEvent.NET_REQ_LAST_TURN_INFO)
	}

	//查看底牌
	bottomCard(e: any) {
		this.clickEffect();
		EventManager.dispatch(DGZEvent.GAME_VIEW_BOTTOM_PANE_SHOW);
	}

	//聊天按钮
	doChat(e: any) {
		this.clickEffect();
		// EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.GameChatPrefab);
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
	//显示底部信息栏
	showButtomPanel(event = null, state: boolean = true) {
		let lastState = this.dgzPanelNode.active;
		if (lastState == false && state == true) {
			this.clearScore(null, null);
			this.updateBottomUI(null);
		}
		this.dgzPanelNode.active = state == true;
	}

	//显示抓分牌
	setScoreCard(cards) {
		let scale = 0.15;
		let oneCardWidth = scale * 198;
		let maxWidth = this.scoreCardNode.getComponent(UITransform).width;

		let len = this.scoreCardNode.children.length;
		let layout = this.scoreCardNode.getComponent(Layout);
		if (-layout.spacingX * (len + cards.length) >= maxWidth) {
			layout.spacingX = this.spacingNum / 5 * 8;
		}

		for (let i = 0; i < cards.length; i++) {
			this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (card) => {
				let comp = card.getComponent(cardPrefabCtr);
				comp.cardMap = cards[i];
				comp.isCanClick = false;
				comp.updateMainCardEnable = false;
				card.scale = new Vec3(scale, scale, 1);
				this.scoreCardNode.addChild(card);
			})
		}
	}

	//清空抓分牌和抓分信息
	clearScore(event, param) {
		this.scoreCardNode.removeAllChildren();
		let layout = this.scoreCardNode.getComponent(Layout);
		layout.spacingX = this.spacingNum;
		this.getScore.string = "0";
		this.scoreNum = 0;
	}

	//刷新抓分数字{
	updateGetScore(event, param) {
		this.dgzPanelNode.active = true;
		if (param.scoreCamp == 0) {
			return;
		} else {
			this.setScoreCard(param.scoreCards);
			this.scoreNum = param.scorerCurScore;

			let scoreSpance = param.scorerCurScore - param.scorerLastScore;

			if (scoreSpance > 0) {
				if (!this.nodeScoreNum || this.nodeScoreNum.isValid == false) {
					this.getPreLoaderRes(DGZRes.Prefab_GameScore.bundle, DGZRes.Prefab_GameScore.path, Prefab, (node) => {
						let comp: any = node.getComponent(scorePrefabCtr);
						comp.updataScore(scoreSpance)
						this.scoreNode.addChild(node);

						this.nodeScoreNum = node;
					})
				} else {
					let comp: any = this.nodeScoreNum.getComponent(scorePrefabCtr);
					comp.updataScore(scoreSpance)
				}
			}
			setTimeout(() => {
				this.getScore.string = `${this.scoreNum}`;
			}, 0)
		}
	}

	//更新底部UI显示
	updateBottomUI(event, isShowBaoDongAni = false) {
		if (!GCache.Desk) {
			return;
		}
		this.dgzPanelNode.active = true;
		//刷新底牌按钮状态
		let gameState = GCache.Desk.getGameStates();
		this.baseCardButton.interactable = gameState >= DGZConstant.GameStatus.NANCEQW_GAME_LEAVEBUTTOM;
		//刷新上轮按钮状态
		let outcardRecord = GCache.Desk.getOutCardMap()
		this.lastCardButton.interactable = outcardRecord.length > 0
		if (this.isCreateLastCard == false && this.lastCardButton.interactable) {
			// this.lastCard();
			this.isCreateLastCard = true;
		}

		//刷新干锅
		let isBaoDong = GCache.Desk.isBaoDong;

		//刷新干锅
		let isGanGuo = GCache.Desk.isGanGuo;


		//干锅
		this.getPreLoaderRes(DGZRes.Atlas_Game_Info_Panel.bundle, DGZRes.Atlas_Game_Info_Panel.path, SpriteAtlas, (res) => {
			if (isGanGuo && this.isGanguo == false) {
				this.ganguoNode.getComponent(Sprite).spriteFrame = res.spriteFrames["ganguo_light"];
				EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, DGZConstant.ANI_TYPE.GAME_GANGUO);
			} else {
				this.ganguoNode.getComponent(Sprite).spriteFrame = res.spriteFrames["ganguo_grey"];
			}
		})
		this.isGanguo = true;

		//刷新暴动
		if (isBaoDong) {
			this.jinGongNode.active = false;
			// this.baodongNode.active = true;
			if (isShowBaoDongAni) {
				//toui:通知UI播放玩家暴动的动作
				EventManager.dispatch(DGZEvent.GAME_PLAYING_ANI, DGZConstant.ANI_TYPE.PLAYER_BAODONG, this.baodongNode.position)
			}
		} else {
			this.jinGongLabel.string = `${GCache.Desk.tritbuteCount}`;
			// this.jinGongNode.active = true;
			this.baodongNode.active = false;
		}
	}

	//销毁
	onDestroy() {

	};

}

