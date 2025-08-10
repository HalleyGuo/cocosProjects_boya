
import { Label, Node, Prefab, Sprite, SpriteFrame, _decorator, instantiate, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GuardCardsMoveAnimCtr } from './animationCtr/GuardCardsMoveAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { BHEvent } from './common/BHEvent';
import { BHPokerhHelper } from './common/BHPokerhHelper';
import { BHRes, BHUIID } from './common/BHRes';
import { GameEvent } from './common/GameEvent';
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

	//UI根节点
	@property(Node)
	contentFrame: Node = null!;

	//打滚子子游戏操作与信息节点
	@property(Node)
	gjPanelNode: Node = null!;

	//保子牌节点
	@property(Node)
	guardCardNode: Node = null!;

	@property({ tooltip: "昵称节点", type: Label })
	nick: Label = null!;
	//底分
	@property(Label)
	baseChipLabel: Label = null!;
	//倍数
	@property(Label)
	multipleLabel: Label = null!;
	//倍数
	@property(Node)
	multipleAnimNode: Node = null!;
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

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//显示游戏场景底部信息栏
		this.addModelListener(BHEvent.GAME_VIEW_BOTTOM_PANE_SHOW, this.showButtomPanel)
		//刷新底部UI显示状态
		this.addModelListener(BHEvent.GAME_VIEW_BOTTOM_UPDATE, this.updateBottomUI)
		//刷新用户金额
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateMySelfMoney)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//刷新底部UI显示状态
		this.addModelListener(BHEvent.PLAYER_RANK_CHANGE, this.onPlayerRankChange);
		//刷新底部UI显示状态
		this.addModelListener(BHEvent.GAME_GUARD_CARD_RESULT, this.onGuardCardResult);

		//网络重连
		this.addModelListener(BHEvent.GAME_DO_OVER, this.onGameOver);
		this.addModelListener(BHEvent.GAME_CLEAR_PREPARE, this.onGameOver);
		this.addModelListener(BHEvent.GAME_MULTIPLE_TIMES_CHANGE, this.onMultipleChange);
		//用户资产更新
		this.addModelListener(GameEvent.USER_UPDATE_PROPERTY, this.updateMySelfMoney);
	}
	//预加载
	preLoadRes(event = null) {
		if (event) {
			//牌类预制体
			this.getPreLoaderRes(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, Prefab);
		}
	}

	onLoad() {
		this.initView();
	};

	start() {

	};


	initView() {//初始化界面上用户信息
		this.contentFrame.active = true;
		this.gjPanelNode.active = true;
		this.updateMySelfMoney();

		//设置昵称
		this.nick.string = Utils.string_subNameString(GCache.User.getUserName(), 6, 10);
        if (GCache.SelectGame.isInMatchRoom()) {
            this.chatBtn.active = false;
        } else {
            this.chatBtn.active = true;
        }

		if(RoomMgr.getInstance().roomCfg) {
			this.baseChipLabel.string = RoomMgr.getInstance().roomCfg.baseChip.toString();
		}

		this.multipleLabel.string = RoomMgr.getInstance().getMultipleTimes().toString();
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
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, BHRes.Audio_Button_Click);
	}

	//聊天按钮
	doChat(e: any) {
		this.clickEffect();
		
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

		this.initView();
		this.gjPanelNode.active = true;
	}

	//销毁
	onDestroy() {

	};

	onPlayerRankChange(event, uid, rank) {
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(uid);

		// 只算自己势力分数
		if(seatId % 2 == 0) {
			let scoreList = [
				3, 2, 1, -1, -2, -3
			];

			let score = scoreList[rank - 1];
			if(score) {
				GCache.Desk.unionScore = GCache.Desk.unionScore + score;
				
			}
		}
	}

	onGuardCardResult(event, resp: Game.GuardCardInfo, showAnim = true) {
		let card = resp.card;
		if(card > 0xa0) {
			card -= 0xa0;
		}
		let cardMap = BHPokerhHelper.key2Local(card);

		this.getPreLoaderRes(BHRes.Prefab_GamePoker.bundle, BHRes.Prefab_GamePoker.path, Prefab, (res) => {
			for(let index = 0; index < 3; ++index) {
				let cardNode = instantiate(res);
				cardNode.getComponent(cardPrefabCtr).cardMap = cardMap;
				cardNode.getComponent(cardPrefabCtr).isCanClick = false;
				cardNode.parent = this.guardCardNode;
				cardNode.position = v3((index - 1) * 130, 0, 0);
			}
		});
		this.guardCardNode.active = !showAnim;

		if(showAnim) {
			let node = new Node();
			let comp = node.addComponent(GuardCardsMoveAnimCtr);
			let data = {
				card: cardMap,
				onComplete: (anim) => {
					this.guardCardNode.active = true;
				}
			}
			comp.data = data;
			node.parent = this.node;
		}


	}

	onGameOver(event) {
		this.guardCardNode.removeAllChildren();
		this.multipleLabel.string = "1";
	}

	onMultipleChange() {
		let curTimes = RoomMgr.getInstance().getMultipleTimes();
		if(curTimes <= 1) {
			return;
		}
		this.multipleAnimNode.active = true;
		this.multipleAnimNode.scale = v3(1, 1, 1);

		this.multipleAnimNode.worldPosition = this.multipleLabel.node.worldPosition;
		let toPos = v3(this.multipleAnimNode.position);
		this.multipleAnimNode.position = v3(0, 0, 0);

		tween(this.multipleAnimNode)
		.to(0.3, {
			position: toPos,
			scale: v3(0.3, 0.3, 0.3),
		})
		.call(() => {
			this.multipleLabel.string = curTimes.toString();
			this.multipleAnimNode.active = false;
		})
		.start()
	}

    //规则按钮
	doRule(e: any) {
		this.clickEffect();
		EventManager.dispatch(BHEvent.GAME_OPEN_POPUP, BHUIID.GameCardRulePrefab);
	}

}

