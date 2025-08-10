
import { Label, Node, Sprite, SpriteFrame, Vec3, _decorator, instantiate } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { privilegeBubblePrefabCtr } from '../../base/module/privilegeBubblePrefabCtr';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { RoomMgr } from './cache/RoomMgr';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';
import { BHRes } from './common/BHRes';
import { GameEvent } from './common/GameEvent';
import { Game } from './common/idl/Game';
import { gameOverPlayerPrefabCtr } from './gameOverPlayerPrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameOverPrefabCtr
 * URL = db://assets/resources/game_gj/gameOverPrefabCtr.ts
 * Time = Tue Apr 26 2022 15:32:31 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameOverPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/gameOverPrefabCtr')
export class gameOverPrefabCtr extends BaseComponent {
	//下雨界面
	@property(Node)
	rainNode: Node = null!;

	//金币结算数量
	@property(Label)
	coinLabel: Label = null!;

	//天梯分
	@property(Label)
	ladderLabel: Label = null!;

	//底分
	@property(Label)
	baseChipLabel: Label = null!;
	//倍数
	@property(Label)
	multipleLabel: Label = null!;

	//分享按钮
	@property(Node)
	shareNode: Node = null!;

	//换桌按钮
	@property(Node)
	changeDeskNode: Node = null!;

	//继续按钮
	@property(Node)
	continueNode: Node = null!;

	//左边玩家列表节点
	@property(Node)
	playerListNode: Node = null!;

	//玩家信息节点
	@property(Node)
	playerInfoNode: Node = null!;

	//标题背景精灵
	@property(Sprite)
	titleBkgSprite: Sprite = null!;
	//标题背景精灵图片列表
	@property([SpriteFrame])
	titleBkgSFList: SpriteFrame[] = [];
	//标题精灵
	@property(Sprite)
	titleSprite: Sprite = null!;
	//标题精灵图片列表
	@property([SpriteFrame])
	titleSFList: SpriteFrame[] = [];
	//标题精灵
	@property(Sprite)
	manSprite: Sprite = null!;
	//标题精灵图片列表
	@property([SpriteFrame])
	manSFList: SpriteFrame[] = [];

    //得分标签
	@property(Label)
	goldTitle: Label = null!;
    @property(Sprite)
    spriteGold: Sprite = null!;
    @property(SpriteFrame)
    spriteFrameGold: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFramePrivate: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFrameMatch: SpriteFrame = null!;

	//vip特权节点
	@property(Node)
	vipNode: Node = null!;

	//游戏信息
	gameInfo = null;
	//结算状态
	settlementStatus = null;

	//初始化保存按钮位置
	btnsPosList = {};
	//结算数据
	_gameOverData: Game.GameResult = null;

	// 是否打完一锅 true 需要打完一锅
	_isContinueGame: boolean = false;

	/**
	 * 类初始化
	 */
	constructor() {
		super();
		this.preLoadRes();
	}

	/**模块事件定义 */
	protected onInitModuleEvent() {
		this.addModelListener(BHEvent.GAME_DO_OVER_CLOSE, this.onCloseView);
	}
	/** 设置结算数据 */
	setGameOverData(data) {
		this._gameOverData = data;
	}
	//预加载资源
	preLoadRes() {

	}

	onLoad() {
		this.btnsPosList = {
			[0]: new Vec3(this.changeDeskNode.position.x, this.changeDeskNode.position.y, 0),
			[1]: new Vec3(this.shareNode.position.x, this.shareNode.position.y, 0),
			[2]: new Vec3(this.continueNode.position.x, this.continueNode.position.y, 0),
		}
		if (this._gameOverData) {
			this.updateView(this._gameOverData);
		}

		PopupController.getInstance().onCloseView("", UIID.ChatHistoryInRoomPrefab);

        this.updateGoldIcon();
        this.checkPrivareLastRound();

        if (GCache.SelectGame.isInPrivateRoom()) {
            if (!GCache.PrivateData.isLastRounds()) {
                this.addSchedulerOnce(15, () => {
                    this.print("私人房结算15秒自动准备")
                    if (this.node && this.node.isValid) {
                        this.node.destroy();
                    }
                    EventManager.dispatch(AppEvent.NET_REQ_PLAYER_READY);
                })
            }
        }
	};

    private updateGoldIcon() {
        if (GCache.SelectGame.isInMatchRoom()) {
            let spriteFrame = this.spriteFrameMatch;
            this.spriteGold.spriteFrame = spriteFrame;
            this.goldTitle.string = "积分";
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let spriteFrame = this.spriteFramePrivate;
            this.spriteGold.spriteFrame = spriteFrame;
            this.goldTitle.string = "积分";
        } else {
            let spriteFrame = this.spriteFrameGold;
            this.spriteGold.spriteFrame = spriteFrame;
            this.goldTitle.string = "银币";
        }
    }

    private checkPrivareLastRound(){
		if (GCache.SelectGame.isInPrivateRoom()) {
			// 私人房隐藏换桌按钮
			this.changeDeskNode.active = false;
			this.shareNode.active = false;

            if (GCache.PrivateData.isLastRounds()) {
                this.continueNode.active = false;
            } else {
                this.continueNode.active = true;
            }
		}
	}
	
	/** 根据数据更新结算界面 */
	updateView(param: Game.GameResult) {
		console.log(param, "结算数据")
		if (param == null && param == undefined) {
			return;
		}

		// 计算自己金币
		let selfCoin = 0;

		let myResult = param.results[0];
		param.results.forEach((result, index) => {
			if(result.uid == GCache.User.getUserMid()) {
				myResult = result;
			}
		});
		param.results.sort((a, b) => {
			return a.rank - b.rank;
		});

		let winType = myResult.winType;
		//标题
		if(winType == BHConstant.WINTYPE.DEFAULT ||
			winType == BHConstant.WINTYPE.SMALL_WIN ||
			winType == BHConstant.WINTYPE.BIG_WIN ||
			winType == BHConstant.WINTYPE.MEGA_WIN
		) {
			this.titleBkgSprite.spriteFrame = this.titleBkgSFList[0];
		}
		else {
			this.titleBkgSprite.spriteFrame = this.titleBkgSFList[1];
		}
		this.titleSprite.spriteFrame = this.titleSFList[winType + 3];
		this.manSprite.spriteFrame = this.manSFList[winType + 3];

		param.results.forEach((result, index) => {
			if(result.uid == GCache.User.getUserMid()) {
				selfCoin = result.turnMoney;
			}
			// 添加玩家详情
			let playerNode = instantiate(this.playerInfoNode);
			playerNode.active = true;
			playerNode.parent = this.playerListNode;

			let comp = playerNode.getComponent(gameOverPlayerPrefabCtr);
			let role = BHConstant.PLAYER_ROLE_TYPE.NORMAL;
			if(result.uid == param.king) {
				role = BHConstant.PLAYER_ROLE_TYPE.EMPIRE;
			}
			else if(result.uid == param.guard) {
				role = BHConstant.PLAYER_ROLE_TYPE.GUARD;
			}

			// 闷金币
			let menCoin = 0;
			let menList = RoomMgr.getInstance().roomInfo.menList;
			menList.forEach(menInfo => {
				if(result.uid == menInfo.fromUid) {
					menCoin += RoomMgr.getInstance().roomCfg.baseChip;
				}
				if(result.uid == menInfo.toUid) {
					menCoin -= RoomMgr.getInstance().roomCfg.baseChip;
				}
			})
			//@ts-ignore
			comp.setPlayerInfo(result, role, menCoin);
		})

		this.coinLabel.string = Utils.numToStringWithPlusMinus(selfCoin);
		let ladderScore = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LadderScoreChange);
		if(!ladderScore) {
			ladderScore = 0;
		}
		this.ladderLabel.string = Utils.numToStringWithPlusMinus(ladderScore);

		this.baseChipLabel.string = RoomMgr.getInstance().roomCfg.baseChip.toString();
		this.multipleLabel.string = RoomMgr.getInstance().getMultipleTimes().toString();

		//按钮显示更新
		this.updateBottomBtns()

		// 显示vip特权信息
		this._showVipInfo(winType);
	}

	private _showVipInfo(winType){
		if(GCache.SelectGame.isInPrivateRoom()){
			// 私人房不显示
			return;
		}
	    if(winType == BHConstant.WINTYPE.DEFAULT ||
			winType == BHConstant.WINTYPE.SMALL_WIN ||
			winType == BHConstant.WINTYPE.BIG_WIN ||
			winType == BHConstant.WINTYPE.MEGA_WIN){
			let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('laddergradescore');
			if(vipPrivilege){
				this.vipNode.getComponent(privilegeBubblePrefabCtr).initView(`加成${vipPrivilege}%`);
				this.vipNode.active = true;
			}
		}else{
			// 输并且有保护次数，则显示保护
			let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('laddergradeprotect');
			let protectCount = GCache.User.getVipProtectionCount();
			if(vipPrivilege && protectCount > 0){
				this.vipNode.getComponent(privilegeBubblePrefabCtr).initView("掉分保护");
				this.vipNode.active = true;
			}
		}
	}
	
	//更新底部按钮显示
	updateBottomBtns() {
		// let baseData = this.gameInfo["baseData"];
		// console.log(this.gameInfo, "结算数据-按钮");

		// if (this.gameInfo) {
		// 	if (baseData["isAllFinished"] == true) {
				this.changeDeskNode.active = true;
				this.continueNode.active = true;
				this.shareNode.active = true;

		// 		this.changeDeskNode.position = this.btnsPosList[0];
		// 		this.shareNode.position = this.btnsPosList[1];
		// 		this.continueNode.position = this.btnsPosList[2];

		// 	} else {
		// 		this.changeDeskNode.active = false;
		// 		this.shareNode.active = false;
		// 		this.continueNode.active = true;
		// 		this.continueNode.position = this.btnsPosList[1];
		// 	}
		// } else {
		// 	this.changeDeskNode.active = false;
		// 	this.shareNode.active = false;
		// 	this.continueNode.active = false;
		// }
	}
	//继续按钮
	onClickContinue() {
		this.clickEffect();
		console.log("点击了继续:>>>")

        if (GCache.SelectGame.isInPrivateRoom()) {
            if (GCache.PrivateData.isLastRounds()) {
                EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
            } else {
                EventManager.dispatch(AppEvent.NET_REQ_PLAYER_READY);
            }
        } else {
            if(!GCache.Desk.checkLevelValid()){
                // 资产符合条件，请求换桌操作
                return;
            }
			GCache.Desk.canExitGame = true;
			EventManager.dispatch(BHEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			EventManager.dispatch(BHEvent.NET_REQ_PLAYER_READY);
        }
		this.node.destroy();
	}
	
	//点击了关闭
	onClickClose() {
		this.clickEffect();
        if (GCache.SelectGame.isInPrivateRoom()) {
            EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
        } else {
			GCache.Desk.canExitGame = true;
			EventManager.dispatch(BHEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
        }
		this.node.destroy();
	}

	//换桌按钮
	onClickChangeDesk() {
		this.clickEffect();
		this.node.destroy();
		if(GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			EventManager.dispatch(BHEvent.NET_REQ_GAME_CHANGE_DESK,true);
		}
	}
	/**点击截屏 */
	onClickAlbum() {
		EventManager.dispatch(AppEvent.VIEW_SCREENSHOT_TO_ALBUM);
	}
	
	//分享按钮
	onClickShare() {
		this.clickEffect();
		let _shareOptions = {
            title: GameTxt.share_wx_friends_txt,
            imageUrl: GameRes.AppCommon_Share_Friend_Comm.path
        }
        EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions);

		// if (Platform.isWXPlatform()){
        //     if (window["canvas"]?.toTempFilePath){
        //         let scale = 1
        //         this.node.setScale(scale, scale)
        //         this.scheduleOnce(() => {
        //             let canvas = window["canvas"]
		// 				let ratio = screen.devicePixelRatio

		// 				// 当前的屏幕大小px
		// 				let windowHeight = Platform.windowHeight * ratio;
		// 				let windowWidth = Platform.windowWidth * ratio;
		// 				if (windowHeight > windowWidth){
		// 					[windowHeight, windowWidth] = [windowWidth, windowHeight]
		// 				}
						
		// 				let height = windowHeight
		// 				let width = height / 4 * 5

		// 				canvas.toTempFilePath({
		// 					x: Math.max(0, (windowWidth - width) / 2),
		// 					y: 0,
		// 					width: width,
		// 					height: height,
		// 					destWidth: Math.min(1000, width),
		// 					destHeight: Math.min(800, height),
        //                     success: (res) => {
        //                         Platform.shareWXFriends({
        //                             imageUrl: res.tempFilePath,
        //                             title: GameTxt.share_wx_friends_txt,
        //                         })
        //                     },
        //                     complete: (res) => {
        //                         this.node.setScale(1, 1)
        //                     }
		// 				})
        //         }, 0.1);
        //     }
		// }
	}

	clickEffect() {
		EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes.Audio_Button_Click);
	}

	/** 外部事件传递 销毁界面 */
	onCloseView(event) {
		this.node.destroy();
	}
	//销毁
	onDestroy() {
		//清除出的牌
		EventManager.dispatch(BHEvent.GAME_CLEAR_OUTCARD)

        if(!(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom())){
			// 请求存钱罐数据
			if(!Utils.table_isEmpty(GCache.Activity.getPiggyBankConf())){
				EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG);
			}

			// 请求对局宝箱数据
			// if(!Utils.table_isEmpty(GCache.Activity.getGameBoxConf())){
			// 	EventManager.dispatch(AppEvent.NET_REQ_GAME_BOX_CONFIG);
			// }
		}
	};

	/** 天梯分变化响应函数 */
	onLadderScoreChange(event = null, ladderScore, ladderScoreChange) {
		// this.pointLabel.string = (ladderScoreChange > 0 ? "+" : "") + ladderScoreChange + "分";
	}

}

