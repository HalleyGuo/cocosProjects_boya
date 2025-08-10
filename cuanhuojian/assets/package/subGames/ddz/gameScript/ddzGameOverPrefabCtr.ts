
import { Label, Node, Prefab, Sprite, SpriteFrame, _decorator, instantiate } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../../base/framework/vc/SpriteLabel';
import { Platform } from '../../../base/platform/Platform';
import { DDZController } from './common/DDZController';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';
import { GameEvent } from './common/GameEvent';
import { ddzGameOverPlayerPrefabCtr } from './ddzGameOverPlayerPrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzGameOverPrefabCtr
 * URL = db://assets/packge/subGames/ddz/gameScript/ddzGameOverPrefabCtr.ts
 * Time = Tue Apr 26 2022 15:32:31 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzGameOverPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzGameOverPrefabCtr')
export class ddzGameOverPrefabCtr extends BaseComponent {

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
    labelMultiple: SpriteLabel = null!;

    @property(SpriteLabel)
    labelBaseChip: SpriteLabel = null!;

    @property(Node)
    multipleLabelItem: Node = null!;
	
	//结算数据
	_gameOverData = null;

	/**
	 * 类初始化
	 */
	constructor() {
		super();
		this.preLoadRes();
	}

	/**模块事件定义 */
	protected onInitModuleEvent() {
		this.addModelListener(DDZEvent.GAME_DO_OVER_CLOSE, this.onCloseView);
	}
	/** 设置结算数据 */
	setGameOverData(data) {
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
	updateView(param) {
		console.log(param, "结算数据")
		if (param == null && param == undefined) {
			return;
		}
        
        let [gameType, itemList] = this.getGameType(param, GCache.User.getUserMid());
        // this.updateViewTab(gameType);
        
		//音效
		EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, gameType == 1 ? DDZRes.Audio_You_Lose : DDZRes.Audio_You_Win);

        this.updateViewTitle(gameType);
        this.updateViewUserList(itemList);

        let gameInfo = param.gameInfo;
        
        let multipleInfo = [
            {name: "叫地主", value: gameInfo.multipleCallLord},
            {name: "明牌", value: gameInfo.multipleShowCards},
            {name: "加倍", value: gameInfo.multipleMultiple},
            {name: "炸弹", value: (gameInfo.multipleRocket > 0 ? gameInfo.multipleRocket : 1) *
                (gameInfo.multipleBomb > 0 ? gameInfo.multipleBomb : 1)
            },
            {name: "春天", value: gameInfo.multipleSpring},
            {name: "底牌", value: gameInfo.multiplelandCard},
        ]

        multipleInfo.forEach(info => {
            if(info.value > 0) {
                if((info.name != "叫地主" && info.value <= 1)) {
                    return;
                }
                let multipleLabel = instantiate(this.multipleLabelItem);
                multipleLabel.getComponent(Label).string = info.name + " x" + info.value;
                multipleLabel.active = true;
                multipleLabel.parent = this.multipleLabelItem.parent;
            }
        });

        this.labelBaseChip.string = gameInfo.baseChip.toString();
        this.labelMultiple.string = gameInfo.multipleTotal.toString();

		//按钮显示更新
		this.updateBottomBtns()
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
        let itemList = [];
        let team1 = [];
        let team2 = [];
        let selfTeamId = 0;
        settleData.playerInfo.forEach((value, index, array) => {
            if (value.userId == selfUid) {
                selfTeamId = value.turnMoney / Math.abs(value.turnMoney);
                // itemList.push(value);
            }
        });
        settleData.playerInfo.forEach((value, index, array) => {
            if (value.userId == selfUid) {
                itemList.push(value);
            } else {
                let teamId = value.turnMoney / Math.abs(value.turnMoney);
                if(teamId == selfTeamId) {
                    team1.push(value);
                }
                else {
                    team2.push(value);
                }
            }
        });

        itemList = itemList.concat(team1);
        itemList = itemList.concat(team2);

        let gameType = selfTeamId == 1 ? 2 : 1;

        // itemListAll.forEach((value, index, array) => {
        //     if (value.uid != selfUid) {
        //         itemList.push(value);
        //     }
        // });
        
        this.print("结算 getGameType", gameType, itemList);
        return [gameType, itemList];
    }

    updateViewUserList(param: []) {
        this.itemView.destroyAllChildren();
        for (let i = 0; i < param.length; i++) {
            let item = instantiate(this.itemPrefab);
            this.itemView.addChild(item);
            let comp = item.getComponent(ddzGameOverPlayerPrefabCtr)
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
                // 资产不符合条件，请求换桌操作
                 
            }else{
                DDZController.getInstance().StartAutoReady(true);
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
			EventManager.dispatch(DDZEvent.NET_REQ_GAME_CHANGE_DESK,true);
		}
	}

    /**点击截屏 */
	onClickAlbum() {
        EventManager.dispatch(AppEvent.VIEW_SCREENSHOT_TO_ALBUM);
	}

	//分享按钮
	onClickShare() {
		this.clickEffect();
		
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
        //                             title: "经典斗地主，好玩又刺激",
        //                         })
        //                     },
        //                     complete: (res) => {
        //                         this.node.setScale(1, 1)
        //                     }
		// 				})
        //         }, 0.1);
        //     }
		// }

        let _shareOptions = {
            title: `经典斗地主，好玩又刺激`,
            imageUrl: DDZRes.AppCommon_Game_Share.path
        }
        Platform.shareWXFriends(_shareOptions);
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
            }else{
                // 当前资产不足
                GCache.Desk.canExitGame = true;
                EventManager.dispatch(DDZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
            }
        }
		this.node.destroy();
	}



	clickEffect() {
		EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Button_Click);
	}

	/** 外部事件传递 销毁界面 */
	onCloseView(event) {
		this.node.destroy();
	}
	//销毁
	onDestroy() {
		//清除出的牌
		// EventManager.dispatch(DDZEvent.GAME_CLEAR_OUTCARD)
        // 请求存钱罐数据
        if(GCache.Activity.getPiggyBankConf() && !(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom())){
			EventManager.dispatch(AppEvent.NET_REQ_PIGGY_BANK_CONFIG);
		}
	};

	/** 天梯分变化响应函数 */
	onLadderScoreChange(event = null, ladderScore, ladderScoreChange) {
		// this.pointLabel.string = (ladderScoreChange > 0 ? "+" : "") + ladderScoreChange + "分";
	}

}

