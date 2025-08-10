
import { Label, Node, Prefab, Sprite, SpriteFrame, _decorator, instantiate, screen } from 'cc';
// import { Common } from 'electron';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { inf_GameSettleData } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { RoomMgr } from './cache/RoomMgr';
import { GJController } from './common/GJController';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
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
	//分享按钮
	@property(Node)
	shareNode: Node = null!;

	//换桌按钮
	@property(Node)
	changeDeskNode: Node = null!;

	//继续按钮
	@property(Node)
	continueNode: Node = null!;


    @property(Prefab)
    itemPrefab: Prefab = null!;

    @property(Node)
    itemView: Node = null!;

    @property(Sprite)
    titleBg: Sprite = null!;

    @property([SpriteFrame])
    titleBgSFList: SpriteFrame[] = [];

    @property(Label)
	labelBaseChip: Label = null!;
	
	//结算数据
	_gameOverData: Game.GameOVerResp = null;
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
	setGameOverData(data: Game.GameOVerResp) {
		this._gameOverData = data;
	}
	//预加载资源
	preLoadRes() {

	}

	onLoad() {
		if (this._gameOverData) {
			this.updateView(this._gameOverData);
		}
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
	
	/** 根据数据更新结算界面 */
	updateView(param: Game.GameOVerResp) {
		console.log(param, "结算数据")
		if (param == null && param == undefined) {
			return;
		}
        
        let [isWin, itemList] = this.getGameType(param, GCache.User.getUserMid());
        this.updateViewTitle(isWin);
        this.updateViewUserList(itemList);

		//按钮显示更新
		this.updateBottomBtns()
	}
    updateViewTitle(isWin) {
            this.titleBg.spriteFrame = this.titleBgSFList[isWin ? 0 : 1];
    }

    private getGameType(settleData: Game.GameOVerResp, selfUid: number): [boolean, Game.UserResultResp[]]{
        let itemList: Game.UserResultResp[] = settleData.results
        let isWin = false;
        settleData.results.forEach((value) => {

            if (value.uid == selfUid) {
                isWin = value.isWiner == 1;
            }
        });

        itemList.sort((a, b) => {
            if(a.uid == selfUid) {
                return -1000000;
            }
            else if(b.uid == selfUid) {
                return 1000000;
            }

            return b.winMoney - a.winMoney;
        });
        
        this.print("结算 getGameType", isWin, itemList);
        return [isWin, itemList];
    }

    updateViewUserList(param: Game.UserResultResp[]) {
        this.itemView.destroyAllChildren();
        for (let i = 0; i < param.length; i++) {
            let item = instantiate(this.itemPrefab);
            this.itemView.addChild(item);
            item.active = true;
            let comp = item.getComponent(gameOverPlayerPrefabCtr)
            comp.setPlayerInfo(param[i]);
        }

        this.labelBaseChip.string = RoomMgr.getInstance().roomCfg.baseChip.toString();
    }
	
	//更新底部按钮显示
	updateBottomBtns() {
        this.changeDeskNode.active = false;
        this.continueNode.active = true;
        this.shareNode.active = true;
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
    
            let isCheckAutoReady = GJController.getInstance().CheckAutoReady();
            if (isCheckAutoReady == true) {//没有自动准备
                GCache.Desk.canExitGame = true;
                // if (GCache.User.LoginRoomState == true) {
                // 	if (GCache.Desk.isChangePlayer == true) {
                // 		console.log("点击继续：没开启自动准备 已登录了(快速场 死棒场) 本局换人了 走换桌逻辑");
                // 		GJController.getInstance().setChangeDesk(true);
                // 		GCache.Desk.canExitGame = false;
                // 		//请求一次后本局不在有重新匹配了
                // 		GCache.Desk.isHaveChangeTable = false;
                // 		EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME);
                // 	} else {
                        console.log("点击继续：没开启自动准备 已登录了(快速场 死棒场) 本局没有换人 走自动准备逻辑");
                        EventManager.dispatch(GJEvent.NET_REQ_GAME_NEXT);
                    // }
                // } else {
                // 	console.log("点击继续：没开启自动准备 未登录了 先切换成匹配模式 再开启登录");
                // 	EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
                // 	EventManager.dispatch(GJEvent.NET_REQ_ROOM_LOGIN);
                // }
            } else if (isCheckAutoReady == false) {
                console.log("点击继续：开启了自动准备 但是没来得及发送 走继续逻辑 此时一锅场已结束");
                GJController.getInstance().StartAutoReady(true);
            } else {
                console.error("点击继续：未处理的操作 是否开启自动准备和发送:" + isCheckAutoReady + " 房间状态:" + GCache.Desk.getRoomStates() + " 登录状态:" + GCache.User.LoginRoomState);
                GCache.Desk.canExitGame = true;
            }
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

	//分享按钮
	onClickShare() {
		this.clickEffect();
		
		if (Platform.isWXPlatform()){
            if (window["canvas"]?.toTempFilePath){
                let scale = 1
                this.node.setScale(scale, scale)
                this.scheduleOnce(() => {
                    let canvas = window["canvas"]
						let ratio = screen.devicePixelRatio

						// 当前的屏幕大小px
						let windowHeight = Platform.windowHeight * ratio;
						let windowWidth = Platform.windowWidth * ratio;
						if (windowHeight > windowWidth){
							[windowHeight, windowWidth] = [windowWidth, windowHeight]
						}
						
						let height = windowHeight
						let width = height / 4 * 5

						canvas.toTempFilePath({
							x: Math.max(0, (windowWidth - width) / 2),
							y: 0,
							width: width,
							height: height,
							destWidth: Math.min(1000, width),
							destHeight: Math.min(800, height),
                            success: (res) => {
                                Platform.shareWXFriends({
                                    imageUrl: res.tempFilePath,
                                    title: GameTxt.share_wx_friends_txt,
                                })
                            },
                            complete: (res) => {
                                this.node.setScale(1, 1)
                            }
						})
                }, 0.1);
            }
		}
	}

	//点击了关闭
	onClickClose() {
		this.clickEffect();

        if (GCache.SelectGame.isInPrivateRoom()) {
            EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
        } else {
            if(GCache.Desk.checkCurLevelMoney()){
                let isCheckAutoReady = GJController.getInstance().CheckAutoReady();
                if (isCheckAutoReady == true) {//没有自动准备
                    GCache.Desk.canExitGame = true;
                    if (GCache.User.LoginRoomState == true) {
                        console.log("结算界面关闭：没开启自动准备 已登录了(快速场 死棒场) 则走换桌逻辑");
                        GJController.getInstance().setChangeDesk(true);
                        GCache.Desk.canExitGame = false;
                        EventManager.dispatch(GJEvent.NET_REQ_LOGOUT_IN_GAME);
                    } else {
                        console.log("结算界面关闭：没开启自动准备 未登录了 先切换成匹配模式 再开启登录");
                        EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_NORMAL);
                        EventManager.dispatch(GJEvent.NET_REQ_ROOM_LOGIN);
                    }
                } else if (isCheckAutoReady == false) {
                    console.log("结算界面关闭：开启了自动准备 但是没来得及发送 走继续逻辑");
                    GJController.getInstance().StartAutoReady(true);
                } else {
                    console.error("结算界面关闭：未处理的操作 是否开启自动准备和发送:" + isCheckAutoReady + " 房间状态:" + GCache.Desk.getRoomStates() + " 登录状态:" + GCache.User.LoginRoomState);
        
                    GCache.Desk.canExitGame = true;
                }
            }else{
                // 当前资产不足
                GCache.Desk.canExitGame = true;
                EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
            }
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
		// EventManager.dispatch(GJEvent.GAME_CLEAR_OUTCARD)

	};

	/** 天梯分变化响应函数 */
	onLadderScoreChange(event = null, ladderScore, ladderScoreChange) {
		// this.pointLabel.string = (ladderScoreChange > 0 ? "+" : "") + ladderScoreChange + "分";
	}

}

