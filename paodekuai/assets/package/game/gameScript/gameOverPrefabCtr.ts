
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
import { GJController } from './common/GJController';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { GameEvent } from './common/GameEvent';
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

    @property(Label)
	continueLabel: Label = null!;

    @property(Prefab)
    itemPrefab: Prefab = null!;

    @property(Node)
    itemView: Node = null!;

    @property(Sprite)
    titleBg: Sprite = null!;

    @property(Sprite)
    title: Sprite = null!;

    @property([SpriteFrame])
    titleBgSFList: SpriteFrame[] = [];
    @property([SpriteFrame])
    titleSFList: SpriteFrame[] = [];
    

    @property(Sprite)
    spriteSelfBkg: Sprite = null!;
    @property(SpriteFrame)
    spriteFrameSelfBkgLose: SpriteFrame = null!;
	
	//结算数据
	_gameOverData: inf_GameSettleData[] = null;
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
	setGameOverData(data: inf_GameSettleData[]) {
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
            
            if (GCache.PrivateData.isLastRounds()) {
                this.continueNode.active = false;
            } else {
                this.continueNode.active = true;
                
                let count = 15;
                this.setContinueCount(count);
                this.addScheduler(1, () => {
                    count--;
                    if (count < 0) {
                        this.stopAllScheduler();
                        this.print("私人房结算倒计时自动准备")
                        if (this.node && this.node.isValid) {
                            this.node.destroy();
                        }
                        EventManager.dispatch(AppEvent.NET_REQ_PLAYER_READY);
                    } else {
                        this.setContinueCount(count);
                    }
                })
            }
        }
	};

    setContinueCount(count: number) {
        if (this.continueLabel && this.continueLabel.node && this.continueLabel.node.isValid) {
            this.continueLabel.string = Utils.string_format("下一局({0})", count);
        }
    }
	/** 根据数据更新结算界面 */
	updateView(param: inf_GameSettleData[]) {
		console.log(param, "结算数据")
		if (param == null && param == undefined) {
			return;
		}
        
        let [gameType, itemList] = this.getGameType(param, GCache.User.getUserMid());
        // this.updateViewTab(gameType);
        this.updateViewTitle(itemList);
        this.updateViewUserList(itemList);

		//按钮显示更新
		this.updateBottomBtns()
	}
    
    updateViewTab(gameType: number) {
    }

    updateViewTitle(settleData: inf_GameSettleData[]) {
        if (Utils.table_isEmpty(settleData)) {
            return;
        }

        let settleDataSelf = settleData[0];
        let winType = settleDataSelf.winType
        if (this.titleBgSFList[winType]) {
            this.titleBg.node.active = true;
            this.titleBg.spriteFrame = this.titleBgSFList[winType];
        } else {
            this.titleBg.node.active = false;
        }

        if (this.titleSFList[winType]) {
            this.title.node.active = true;
            this.title.spriteFrame = this.titleSFList[winType];
        } else {
            this.title.node.active = false;
        }

        if(winType == 0) {
            this.spriteSelfBkg.spriteFrame = this.spriteFrameSelfBkgLose;
        }
    }

    private getGameType(settleData: inf_GameSettleData[], selfUid: number): [number, inf_GameSettleData[]] {
        let itemList: inf_GameSettleData[] = []
        let team1: inf_GameSettleData[] = [];
        let team2: inf_GameSettleData[] = [];
        let selfTeamId = 0;
        settleData.forEach((value, index, array) => {
            if (value.teamId == 1) {
                team1.push(value);
            } else {
                team2.push(value);
            }

            if (value.uid == selfUid) {
                selfTeamId = value.teamId;
                itemList.push(value);
            }
        });

        team1.sort((a, b) => {
            return b.rank - a.rank;
        });

        team2.sort((a, b) => {
            return b.rank - a.rank;
        });
        
        let itemListAll: inf_GameSettleData[] = [];
        let gameType = 0;
        if (selfTeamId == 1) {
            if (team1.length == 1 && team2.length == 3) {
                gameType = 0;
            } else if (team1.length == 2 && team2.length == 2) {
                gameType = 1;
            } else if (team1.length == 3 && team2.length == 1) {    
                gameType = 2;
            }
            itemListAll = team1.concat(team2);
        } else {
            if (team2.length == 1 && team1.length == 3) {
                gameType = 0;
            } else if (team2.length == 2 && team1.length == 2) {    
                gameType = 1;  
            } else if (team2.length == 3 && team1.length == 1) {    
                gameType = 2;  
            }
            itemListAll = team2.concat(team1);
        }

        itemListAll.forEach((value, index, array) => {
            if (value.uid != selfUid) {
                itemList.push(value);
            }
        });
        
        this.print("结算 getGameType", gameType, itemList);
        return [gameType, itemList];
    }

    updateViewUserList(param: inf_GameSettleData[]) {
        this.itemView.destroyAllChildren();
        for (let i = 0; i < param.length; i++) {
            let item = instantiate(this.itemPrefab);
            this.itemView.addChild(item);
            let comp = item.getComponent(gameOverPlayerPrefabCtr)
            comp.setPlayerInfo(param[i]);
        }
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
            if (GCache.PrivateData.isLastRounds()) {
                EventManager.dispatch(GameEvent.EXITS_SETTLE_VIEW);
            } else {
                EventManager.dispatch(AppEvent.NET_REQ_PLAYER_READY);
            }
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

