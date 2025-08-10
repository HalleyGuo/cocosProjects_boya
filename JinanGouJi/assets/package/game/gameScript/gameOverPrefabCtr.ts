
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
import { Platform } from '../../base/platform/Platform';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { GameEvent } from './common/GameEvent';
import { Game } from './common/idl/Game';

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
	leftPlayerListNode: Node = null!;

	//右边玩家列表节点
	@property(Node)
	rightPlayerListNode: Node = null!;

	//玩家信息节点
	@property(Node)
	playerInfoNode: Node = null!;

	//左得分标签
	@property(Label)
	leftScoreLabel: Label = null!;
	//左加成标签
	@property(Label)
	leftAddScoreLabel: Label = null!;

	//右得分标签
	@property(Label)
	rightScoreLabel: Label = null!;
	//右加成标签
	@property(Label)
	rightAddScoreLabel: Label = null!;

	
	//左圈三户精灵
	@property(Sprite)
	leftQshSprite: Sprite = null!;
	//右圈三户精灵
	@property(Sprite)
	rightQshSprite: Sprite = null!;
	//圈三户精灵图片列表
	@property([SpriteFrame])
	qshSFList: SpriteFrame[] = [];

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

    @property([Sprite])
    spriteGoldList: Sprite[] = [];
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
		this.addModelListener(GJEvent.GAME_DO_OVER_CLOSE, this.onCloseView);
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
        // this.updateLevelState();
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
            this.spriteGoldList.forEach((value, index, array) => {
                value.spriteFrame = spriteFrame;
            })
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let spriteFrame = this.spriteFramePrivate;
            this.spriteGoldList.forEach((value, index, array) => {
                value.spriteFrame = spriteFrame;
            })
        } else {
            let spriteFrame = this.spriteFrameGold;
            this.spriteGoldList.forEach((value, index, array) => {
                value.spriteFrame = spriteFrame;
            })
        }
    }

    private checkPrivareLastRound(){
		if (GCache.SelectGame.isInPrivateRoom()) {
			// 私人房隐藏换桌按钮
			this.changeDeskNode.active = false;
			this.shareNode.active = false;
		}
	}
	
    // //刷新段位相关展示状态
	// updateLevelState() {
	// 	if(GCache.SelectGame.isInPrivateRoom()){
	// 		// 私人房隐藏段位
	// 		return;
	// 	}
	// 	let state = GJConstant.DgzLevelShowState
	// 	this.detailsBtnNode.active = state;
	// 	this.pointLabel.node.active = state;
	// }
    
	/** 根据数据更新结算界面 */
	updateView(param: Game.GameResult) {
		console.log(param, "结算数据")
		if (param == null && param == undefined) {
			return;
		}

		// 计算自己金币，联盟加成，联盟得分
		let selfCoin = 0;
		let leftScore = 0;
		let leftAddScore = 0;
		let rightScore = 0;
		let rightAddScore = 0;

		let leftResult = [];
		let rightResult = [];
		let myResult = param.results[0];
		param.results.forEach((result, index) => {
            if (RoomMgr.getInstance().mySeatId) {
                if((result.seatId - RoomMgr.getInstance().mySeatId + 6) % 2 == 0) {
                    leftResult.push(result);
                }
				else {
					rightResult.push(result);
				}
            }
			else {
				rightResult.push(result);
			}
			if(result.uid == GCache.User.getUserMid()) {
				myResult = result;
			}
		});
		leftResult.sort((a, b) => {
			return a.rank - b.rank;
		});
		rightResult.sort((a, b) => {
			return a.rank - b.rank;
		});

		let winType = myResult.winType;
		if(winType == GJConstant.WINTYPE.MEGA_WIN) {
			this.leftQshSprite.spriteFrame = this.qshSFList[0];
			this.rightQshSprite.spriteFrame = this.qshSFList[1];
		}
		else if(winType == GJConstant.WINTYPE.MEGA_LOSE) {
			this.leftQshSprite.spriteFrame = this.qshSFList[1];
			this.rightQshSprite.spriteFrame = this.qshSFList[0];
		}

		//标题
		if(winType == GJConstant.WINTYPE.DEFAULT ||
			winType == GJConstant.WINTYPE.SMALL_WIN ||
			winType == GJConstant.WINTYPE.BIG_WIN ||
			winType == GJConstant.WINTYPE.MEGA_WIN
		) {
			this.titleBkgSprite.spriteFrame = this.titleBkgSFList[0];
		}
		else {
			this.titleBkgSprite.spriteFrame = this.titleBkgSFList[1];
		}
		this.titleSprite.spriteFrame = this.titleSFList[winType];

		let results = [];
		results = [].concat(leftResult);
		results = results.concat(rightResult);

		results.forEach((result, index) => {
			if(result.uid == GCache.User.getUserMid()) {
				selfCoin = result.turnMoney;
			}

			if(index < 3) {
				leftScore += result.teamScore;
				leftAddScore += result.winAdd;
			}
			else {
				rightScore += result.teamScore;
				rightAddScore += result.winAdd;
			}

			// 添加玩家详情
			let playerNode = instantiate(this.playerInfoNode);
			playerNode.active = true;
			if(index < 3) {
				playerNode.parent = this.leftPlayerListNode;
			}
			else {
				playerNode.parent = this.rightPlayerListNode;
			}

			let comp = playerNode.getComponent("gameOverPlayerPrefabCtr")
			//@ts-ignore
			comp.setPlayerInfo(result);
		})

		this.coinLabel.string = Utils.numToStringWithPlusMinus(selfCoin);
		let ladderScore = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LadderScoreChange);
		if(!ladderScore) {
			ladderScore = 0;
		}
		this.ladderLabel.string = Utils.numToStringWithPlusMinus(ladderScore);
		this.leftScoreLabel.string = Utils.numToStringWithPlusMinus(leftScore);
		this.leftAddScoreLabel.string = Utils.numToStringWithPlusMinus(leftAddScore) + "%";
		this.rightScoreLabel.string = Utils.numToStringWithPlusMinus(rightScore);
		this.rightAddScoreLabel.string = Utils.numToStringWithPlusMinus(rightAddScore) + "%";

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
	    if(winType == GJConstant.WINTYPE.DEFAULT ||
			winType == GJConstant.WINTYPE.SMALL_WIN ||
			winType == GJConstant.WINTYPE.BIG_WIN ||
			winType == GJConstant.WINTYPE.MEGA_WIN){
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
			EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			EventManager.dispatch(GJEvent.NET_REQ_PLAYER_READY);
        }
		this.node.destroy();
	}

	//换桌按钮
	onClickChangeDesk() {
		this.clickEffect();
		this.node.destroy();
		if(GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			EventManager.dispatch(GJEvent.NET_REQ_GAME_CHANGE_DESK,true);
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
        Platform.shareWXFriends(_shareOptions);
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

	//点击了关闭
	onClickClose() {
		this.clickEffect();

        if (GCache.SelectGame.isInPrivateRoom()) {
            EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
        } else {
            // if(GCache.Desk.checkCurLevelMoney()){
                // let isCheckAutoReady = GJController.getInstance().CheckAutoReady();
                // if (isCheckAutoReady == true) {//没有自动准备
                //     GCache.Desk.canExitGame = true;
                //     if (GCache.User.LoginRoomState == true) {
                //         console.log("结算界面关闭：没开启自动准备 已登录了(快速场 死棒场) 则走换桌逻辑");
                //         GJController.getInstance().setChangeDesk(true);
                //         GCache.Desk.canExitGame = false;
                //         EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME);
                //     } else {
                //         console.log("结算界面关闭：没开启自动准备 未登录了 先切换成匹配模式 再开启登录");
                //         EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
                //         EventManager.dispatch(GJEvent.NET_REQ_ROOM_LOGIN);
                //     }
                // } else if (isCheckAutoReady == false) {
                //     console.log("结算界面关闭：开启了自动准备 但是没来得及发送 走继续逻辑");
                //     GJController.getInstance().StartAutoReady(true);
                // } else {
                //     console.error("结算界面关闭：未处理的操作 是否开启自动准备和发送:" + isCheckAutoReady + " 房间状态:" + GCache.Desk.getRoomStates() + " 登录状态:" + GCache.User.LoginRoomState);
        
                //     GCache.Desk.canExitGame = true;
                // }
            // }else{
                // 当前资产不足
                GCache.Desk.canExitGame = true;
                EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
            // }
        }
		this.node.destroy();
	}


	clickEffect() {
		EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Button_Click);
	}

	/** 外部事件传递 销毁界面 */
	onCloseView(event) {
		this.node.destroy();
	}
	//销毁
	onDestroy() {
		//清除出的牌
		EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD)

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

