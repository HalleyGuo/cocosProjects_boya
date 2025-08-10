
import { Label, Layout, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, instantiate } from 'cc';
// import { Common } from 'electron';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { inf_GameSettleData } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { Platform } from '../../base/platform/Platform';
import { PlayerMgr } from './cache/PlayerMgr';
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

    @property(SpriteLabel)
    labelScore1: SpriteLabel = null!;

    @property(SpriteLabel)
    labelScore2: SpriteLabel = null!;

    @property({ tooltip: "基础信息tab", type: Node })
    private baseInfoTab: Node | null = null;

    @property({ tooltip: "基础信息节点", type: Node })
    private baseInfoNode: Node | null = null;

    @property({ tooltip: "详细信息tab", type: Node })
    private detailInfoTab: Node | null = null;

    @property({ tooltip: "详细信息节点", type: Node })
    private detailInfoNode: Node | null = null;

    @property({ tooltip: "得分信息节点", type: Node })
    private scoreInfoNode: Node | null = null;

    @property({ tooltip: "自己得分列表节点", type: Node })
    private selfScoreListNode: Node | null = null;

    @property({ tooltip: "对方得分列表节点", type: Node })
    private rivalScoreListNode: Node | null = null;

    @property({ tooltip: "得分输字体", type: SpriteAtlas})
    private scoreLoseFont: SpriteAtlas | null = null;

	
	//结算数据
	_gameOverData = null;

    private _currowTab = "";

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

        this.onClickTab(null, "1");
	};

    setContinueCount(count: number) {
        if (this.continueLabel && this.continueLabel.node && this.continueLabel.node.isValid) {
            this.continueLabel.string = Utils.string_format("下一局({0})", count);
        }
    }
	/** 根据数据更新结算界面 */
	updateView(param) {
		console.log(param, "结算数据")
		if (param == null && param == undefined) {
			return;
		}
        
        let [gameType, itemList] = this.getGameType(param, GCache.User.getUserMid());
        // this.updateViewTab(gameType);
        this.updateViewTitle(gameType);
        this.updateViewUserList(itemList);

        let score1 = param.redScore;
        let score2 = param.blueScore;
        let serverSeat = PlayerMgr.getInstance().getServerSeatId(0);
        if(serverSeat % 2 != 0) {
            score1 = param.blueScore;
            score2 = param.redScore;
        }

        if(score1 < 0) {
            this.labelScore1.spriteAtlas = this.scoreLoseFont;
        }
        if(score2 < 0) {
            this.labelScore2.spriteAtlas = this.scoreLoseFont;
        }

        this.labelScore1.string = score1.toString();
        this.labelScore2.string = score2.toString();
		//按钮显示更新
		this.updateBottomBtns()

        //显示具体得分
        this.showDetailScoreView();
	}

    updateViewTitle(gameType) {
        let winType = gameType - 1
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
    }

    private getGameType(settleData, selfUid: number): [number, any]{
        let itemList: inf_GameSettleData[] = []
        let team1: inf_GameSettleData[] = [];
        let team2: inf_GameSettleData[] = [];
        let selfTeamId = 0;
        let gameType = 3;
        settleData.playerInfo.forEach((value, index, array) => {
            if (value.userId == selfUid) {
                // team1.push(value);
                if(value.turnMoney > 0) {
                    gameType = 2;
                }
                else if(value.turnMoney < 0) {
                    gameType = 1;
                }
            } else {
                if(value.localSeatId % 2 == 0) {
                    team1.push(value);
                }
                else {
                    team2.push(value);
                }
            }

            if (value.userId == selfUid) {
                selfTeamId = value.teamId;
                itemList.push(value);
            }
        });

        team1.sort((a, b) => {
            return a.rank - b.rank;
        });

        team2.sort((a, b) => {
            return a.rank - b.rank;
        });

        itemList = itemList.concat(team1);
        itemList = itemList.concat(team2);
        settleData.playerInfo = itemList;
        this.print("结算 getGameType", gameType, itemList);
        return [gameType, settleData.playerInfo];
    }

    updateViewUserList(param: inf_GameSettleData[]) {
        this.itemView.destroyAllChildren();
        for (let i = 0; i < param.length; i++) {
            let item = instantiate(this.itemPrefab);
            this.itemView.addChild(item);
            let comp = item.getComponent(gameOverPlayerPrefabCtr)
            comp.setPlayerInfo(param[i], i);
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
			GCache.Desk.canExitGame = true;
			EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			EventManager.dispatch(GJEvent.NET_REQ_PLAYER_READY);
        }
		this.node.destroy();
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
            GCache.Desk.canExitGame = true;
            EventManager.dispatch(GJEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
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

    // tab切换
    onClickTab(event: any, key: string) {
        if(this._currowTab == key){
            return;
        }
        this._currowTab = key;
        this.baseInfoTab.getChildByName('active').active = key == '1';
        this.detailInfoTab.getChildByName('active').active = key == '2';
        this.baseInfoNode.active = key == '1';
        this.detailInfoNode.active = key == '2';
    }

    showDetailScoreView() {
        let selfScoreList = [];
        let rivalScoreList = [];

        this._gameOverData.playerInfo.forEach((playerInfo, index) => {
            let scoreInfo = {
                name: playerInfo.gameUserInfo.nickName,
                score: playerInfo.score
            }
            if(index < 2) {
                selfScoreList.push(scoreInfo);
            }
            else {
                rivalScoreList.push(scoreInfo);
            }
        });

        let ownGraspScore = 0;
        let rivalGraspScore = 0;
        let ownHandScore = 0;
        let rivalHandScore = 0;
        let param = this._gameOverData;
        let serverSeat = PlayerMgr.getInstance().getServerSeatId(0);
        if(serverSeat % 2 == 0) {
            ownGraspScore = param.redGraspScore;
            rivalGraspScore = param.blueGraspScore;
            ownHandScore = param.redHandScore;
            rivalHandScore = param.blueHandScore;
        }
        else {
            ownGraspScore = param.blueGraspScore;
            rivalGraspScore = param.redGraspScore;
            ownHandScore = param.blueHandScore;
            rivalHandScore = param.redHandScore;
        }

        // 单抓，双抓
        let graspStr = "单抓";
        if(Math.abs(ownGraspScore) != 20) {
            graspStr = "双抓";
        }

        selfScoreList.push({
            name: (ownGraspScore < 0 ? "被" : "") + graspStr,
            score: ownGraspScore
        })
        rivalScoreList.push({
            name: (rivalGraspScore < 0 ? "被" : "") + graspStr,
            score: rivalGraspScore
        });

        if(ownHandScore > 0) {
            selfScoreList.push({
                name: "抓底分",
                score: ownHandScore
            })
        }
        if(rivalHandScore > 0) {
            rivalScoreList.push({
                name: "抓底分",
                score: rivalHandScore
            })
        }

        // 显示自己得分细节
        selfScoreList.forEach(scoreInfo => {
            let scoreNode = instantiate(this.scoreInfoNode);
            scoreNode.active = true;
            scoreNode.parent = this.selfScoreListNode;

            scoreNode.getChildByName("name").getComponent(Label).string = scoreInfo.name;
            scoreNode.getChildByName("score").getComponent(Label).string = scoreInfo.score;
        });

        // 显示对方得分细节
        rivalScoreList.forEach(scoreInfo => {
            let scoreNode = instantiate(this.scoreInfoNode);
            scoreNode.active = true;
            scoreNode.parent = this.rivalScoreListNode;

            scoreNode.getChildByName("name").getComponent(Label).string = scoreInfo.name;
            scoreNode.getChildByName("score").getComponent(Label).string = scoreInfo.score;
        });

        if(selfScoreList.length == 4) {
            this.selfScoreListNode.getComponent(Layout).spacingY = 12.2;
        }

        if(rivalScoreList.length == 4) {
            this.rivalScoreListNode.getComponent(Layout).spacingY = 12.2;
        }
    }

}

