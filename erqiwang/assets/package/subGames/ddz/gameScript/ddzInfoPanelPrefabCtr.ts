
import { AnimationComponent, Label, Layers, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, v3 } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { PopupController } from '../../../base/proj/controllers/PopupController';
import { BottomCardsMoveAnimCtr } from './animationCtr/BottomCardsMoveAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { CardNumCtr } from './cardNum/CardNumCtr';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes, DDZUIID } from './common/DDZRes';
import { GameEvent } from './common/GameEvent';
import { PokerHelper } from './common/PokerHelper';
import { Game } from './common/idl/Game';
import { ddzTributePrefabCtr } from './ddzTributePrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzInfoPanelPrefabCtr
 * URL = db://assets/packge/subGames/ddz/gameScript/ddzInfoPanelPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:02:19 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzInfoPanelPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzInfoPanelPrefabCtr')
export class ddzInfoPanelPrefabCtr extends BaseComponent {

	//用户银币
	@property(Label)
	userCoin: Label = null!;

	//低分标签
	@property(Label)
	baseChipLabel: Label = null!;

	//倍数标签
	@property(Label)
	multipleLabel: Label = null!;

	//UI根节点
	@property(Node)
	contentFrame: Node = null!;
	//倍数动画标签
	@property(Sprite)
	multipleAnimSprite: Sprite = null!;
	//倍数动画标签
	@property(Node)
	multipleAnimNode: Node = null!;
	

	//打滚子子游戏操作与信息节点
	@property(Node)
	gjPanelNode: Node = null!;

	/**左上角底牌 */
	@property(Node)
	bottomCardsNode: Node = null!;

	//底牌节点
	@property(Node)
	bottomCardsSmallHideNode: Node = null!;

	/**看牌器操作view */
	@property(Node)
	bottomCardsHideNode: Node = null!;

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
	
    /**左上角底牌上显示倍数图标 */
    @property(Sprite)
    bottomCardsMultiSprite: Sprite = null!;
    @property([SpriteFrame])
    bottomCardsMultiSFList: SpriteFrame[] = [];
	
    @property({ tooltip: "记牌器节、底牌点", type: Node })
    private gameInfoNode: Node | null = null;
    @property({ tooltip: "记牌器节点", type: Node })
    private cardNumNode: Node | null = null;

    //小牌资源
    _smallCardRes = null;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//显示游戏场景底部信息栏
		this.addModelListener(DDZEvent.GAME_VIEW_BOTTOM_PANE_SHOW, this.showButtomPanel)
		//刷新底部UI显示状态
		this.addModelListener(DDZEvent.GAME_VIEW_BOTTOM_UPDATE, this.updateBottomUI)
		this.addModelListener(DDZEvent.GAME_LOGIN_ROOM_SUCCESS, this._updateBaseChipAndMultip)
		this.addModelListener(AppEvent.NOTIFY_UPDATE_LEVEL, this._updateBaseChipAndMultip)
		//刷新用户金额
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateMySelfMoney)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//网络重连
		this.addModelListener(DDZEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//网络重连
		this.addModelListener(DDZEvent.GAME_DO_OVER, this.onInit);
		
		//用户资产更新
		this.addModelListener(GameEvent.USER_UPDATE_PROPERTY, this.updateMySelfMoney);
		this.addModelListener(DDZEvent.GAME_MULTIPLE_TIMES_CHANGE, this.onMultipleChange);
		this.addModelListener(DDZEvent.GAME_SHOW_BOTTOM_CARDS, this.onBottomCardsShow);
		this.addModelListener(DDZEvent.GAME_START_FAPAI, this.onStartFaPai);
		this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)
	}
	//预加载
	preLoadRes(event = null) {
		if (event) {
			//牌类预制体
			this.getPreLoaderRes(DDZRes.Prefab_GamePoker.bundle, DDZRes.Prefab_GamePoker.path, Prefab);
			// //抓分预制体
			// this.getPreLoaderRes(DDZRes.Prefab_GameScore.bundle, DDZRes.Prefab_GameScore.path, Prefab);
		}
	}

	onLoad() {
		this.initView();
		this.cardNumNode.getComponent(CardNumCtr).initView();
	};

	start() {
		this.multipleAnimNode.parent = this.node.parent.parent;
	};


	initView() {//初始化界面上用户信息
		this.contentFrame.active = true;
		// this.gjPanelNode.active = false;
		this.updateMySelfMoney();

		//设置昵称
		this.nick.string = Utils.string_subNameString(GCache.User.getUserName(), 6, 10);

        if (GCache.SelectGame.isInMatchRoom()) {
            this.chatBtn.active = false;
        } else {
            this.chatBtn.active = true;
        }
		this._updateBaseChipAndMultip();
	}


	onInit() {
		this.multipleLabel.string = "1";
		this.bottomCardsNode.destroyAllChildren();
		this.bottomCardsSmallHideNode.active = false;
		this._updateBottomCardMultSprite(null)
	}

	/**更新底牌倍数 */
	_updateBottomCardMultSprite(frame){
		this.bottomCardsMultiSprite.spriteFrame = frame;
		this.bottomCardsMultiSprite.node.active = frame ? true : false;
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
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Button_Click);
	}

	//查看贡牌信息
	onTributeClicked(e: any) {
		this.clickEffect();

		//@ts-ignore
		let num = this.tributeNode.getComponent(ddzTributePrefabCtr).getTributeNum()
		if(num <= 0) {
			
			AppControler.getInstance().showToast("暂无进贡信息");
			return;
		}
	}

	//聊天按钮
	doChat(e: any) {
		this.clickEffect();
		
		this.clickEffect();
		// EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DDZUIID.GameChatPrefab);
		let param = {}
		if(GCache.SelectGame.isInPrivateRoom()){
			param["openType"] = "private";
			param["getUserListFunc"] = ()=>{
				let ids = []
				let players = PlayerMgr.getInstance().getPlayerList()
				if(players?.length > 0){
					players?.forEach(player =>{
						ids.push(player.userId)
					})
				}
				return ids
			};
		}else{
			param["openType"] = "game";
		}
		
		PopupController.getInstance().onOpenView("", DDZUIID.ChatHistoryInRoomPrefab, param);
	}

    //排序按钮
	doSort(e: any) {
		this.clickEffect();
		EventManager.dispatch(DDZEvent.GAME_HAND_CARD_SORT_CHANGE);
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
		this._updateBaseChipAndMultip();
	}

	/**刷新底注和倍数 */
	private _updateBaseChipAndMultip(){
		let roomInfo = RoomMgr.getInstance().getRoomInfoData(GCache.SelectGame.getCurGameId());
		if(roomInfo) {
			this.baseChipLabel.string = `${roomInfo.base_chip || ""}`;
			this.multipleLabel.string = `${RoomMgr.getInstance().getMultipleTimes() || ""}`;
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
		// // @ts-ignore
		// this.tributeNode.getComponent(ddzTributePrefabCtr).clear();

		// if(roomInfo.buyCards && roomInfo.buyCards.length > 0) {
		// 	this.addTributeItem({buyCards: roomInfo.buyCards})
		// }
		// if(roomInfo.payTributes && roomInfo.payTributes.length > 0) {
		// 	this.addTributeItem({payCards: roomInfo.payTributes})
		// }

		this.initView();
		this.cardNumNode.getComponent(CardNumCtr).onReconnect();
		this.bottomCardsHideNode.active = false;
		this.bottomCardsSmallHideNode.active = false;
	}

	onMultipleChange(event, data, isReconnect) {
		let curTimes = RoomMgr.getInstance().getMultipleTimes();
		// if(curTimes <= 1) {
		// 	return;
		// }
		let multiple = data.multiple;
		if(!multiple) {
			multiple = data.score;
		}
		
		let path = Utils.string_format(DDZRes.Picture_MULTIPLE_ANIM.path, multiple);
		this.getPreLoaderRes(DDZRes.Picture_MULTIPLE_ANIM.bundle, path, SpriteFrame, (res) => {
			this.multipleAnimSprite.spriteFrame = res;
		});
		if(!isReconnect){
			this.multipleAnimNode.active = true;
			this.multipleAnimNode.getComponent(AnimationComponent).play();
		}

		this.scheduleOnce(() => {
			this.multipleLabel.string = curTimes;
		}, 1.3);
	}

	/**
	 * 刷新底牌
	 * @param event 
	 * @param resp 
	 * @param showAnim 
	 */
	onBottomCardsShow(event, resp, showAnim = true) {
		console.log("看底牌--1-----------",resp, showAnim)
		if(this.bottomCardsNode.children.length > 0) {
			console.log("看底牌--1-----------2")
			this.bottomCardsHideNode.active = false;
			this.bottomCardsNode.active = true;
			this.bottomCardsSmallHideNode.active = false;
			return;
		}
		
		let card = resp.poker;
		let cardMaps = PokerHelper.key2LocalList(card);

		this.bottomCardsHideNode.active = false;
		this.getSmallCardsRes((res) => {
			cardMaps.forEach((localMap, index) => {
				let child = this.bottomCardsNode.getChildByName("bottom_card_" + index)
				if(!child){
					child = new Node();
					child.layer = Layers.Enum.UI_2D;
					child.parent = this.bottomCardsNode;
					child.addComponent(Sprite);
					child.name = "bottom_card_" + index
				}
				
				let newSprite = child.getComponent(Sprite);
				let value = localMap[1];
				if(value > 13 && value < 16) {
					value -= 13;
				}
				if(value > 15) {
					value -= 15;
				}
				let sfName = Utils.string_format("card_{0}_{1}", localMap[0] + 1, value)
				console.log("看底牌--2-----------", sfName)
				newSprite.spriteFrame = res.spriteFrames[sfName];
				child.position = v3((index - 1) * 24, 0, 0);
			})
		})

		this.bottomCardsNode.active = !showAnim;
		
		this.bottomCardsSmallHideNode.active = showAnim;
		this._updateBottomCardMultSprite(this.bottomCardsMultiSFList[resp.landCardMul - 2])

		if(showAnim) {
			let node = this.node.getChildByName("bottom_card_move_anim");
			if(node){
				this.node.removeChild(node);
				node.destroy();
			}
			node = new Node();
			node.name = "bottom_card_move_anim";
			node.parent = this.node;
			node.addComponent(BottomCardsMoveAnimCtr);
			let comp = node.getComponent(BottomCardsMoveAnimCtr);
			let data = {
				card: card,
				fromPos: this.bottomCardsHideNode.position,
				toPos: this.bottomCardsNode.worldPosition,
				onComplete: (anim) => {
					console.log("看底牌--3-----------")
					this.bottomCardsNode.active = true;
					this.bottomCardsSmallHideNode.active = false;
				}
			}
			comp.data = data;
			comp.playAnim();
		}else{
			console.log("看底牌--4-----------")
			this.bottomCardsNode.active = true;
			this.bottomCardsSmallHideNode.active = false;
			this.onStartPlay();
		}
	}

	onStartFaPai() {
		this.bottomCardsHideNode.active = true;
		this.bottomCardsSmallHideNode.active = true;
		this.onInit();
	}
    
	onStartPlay(){
		this.bottomCardsHideNode.active = false;
		this.cardNumNode.getComponent(CardNumCtr).onStartPlay();
	}

	notifyExchangeRes(event,data){
		this.cardNumNode.getComponent(CardNumCtr).notifyExchangeRes(event,data)
	}
	
	/**点击记牌器按钮 */
	onClickCardCount(){
		this.cardNumNode.getComponent(CardNumCtr).onClickCardCount()
	}

    getSmallCardsRes(callFunc) {
        if(this._smallCardRes) {
            callFunc(this._smallCardRes);
        }
        else {
			this.getPreLoaderRes(DDZRes.Atlas_Game_Card_Small.bundle, DDZRes.Atlas_Game_Card_Small.path, SpriteAtlas, (res) => {
				this._smallCardRes = res;
                callFunc(this._smallCardRes);
			})
        }
    }
}

