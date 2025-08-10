
import { Label, Layers, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, instantiate } from 'cc';
// import { Common } from 'electron';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { GameEvent } from '../common/GameEvent';
import { DGZEvent } from './common/DGZEvent';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';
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

    @property({ tooltip: "庄家叫分", type: Label })
    private zhuangCallLabel: Label | null = null;

    @property({ tooltip: "庄家倍数", type: Label })
    private zhuangMultiLabel: Label | null = null;

    @property({ tooltip: "闲家抓分", type: Label })
    private xianGetLabel: Label | null = null;

    @property({ tooltip: "闲家倍数", type: Label })
    private xianScoreLabel: Label | null = null;
	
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
		this.addModelListener(DGZEvent.GAME_DO_OVER_CLOSE, this.onCloseView);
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

		//按钮显示更新
		this.updateBottomBtns()

        //显示具体得分
        this.showChongGuanScoreView();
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
        let itemList = []
        let team1 = [];
        let team2 = [];
        let gameType = 2;
        let selfIsZhuang = false;
        settleData.playerInfo.forEach((value, index, array) => {
            if (value.userId == selfUid) {
                // team1.push(value);
                if(value.turnMoney > 0) {
                    gameType = 2;
                }
                else if(value.turnMoney < 0) {
                    gameType = 1;
                }

                if(value.isZhuang == 1) {
                    selfIsZhuang = true;
                }
            }

            if(value.isZhuang == 1) {
                team1.push(value);
            }
            else {
                team2.push(value);
            }
        });

        if(!selfIsZhuang) {
            team2.sort((a, b) => {
                return Math.abs(a.userId - selfUid) - Math.abs(b.userId- selfUid);
            });
        }

        itemList = itemList.concat(team1);
        itemList = itemList.concat(team2);
        settleData.playerInfo = itemList;
        this.print("结算 getGameType", gameType, itemList);
        return [gameType, settleData.playerInfo];
    }

    updateViewUserList(param) {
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
			EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
			EventManager.dispatch(DGZEvent.NET_REQ_PLAYER_READY);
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
            EventManager.dispatch(DGZEvent.GAME_ROOM_STATE_CHANGE, GConstants.GameRoomState.STATUS_READY);
        }
		this.node.destroy();
	}

	//换桌按钮
	onClickChangeDesk() {
		this.clickEffect();
		this.node.destroy();
		if(GCache.Desk.checkLevelValid()){
			// 资产符合条件，请求换桌操作
			EventManager.dispatch(DGZEvent.NET_REQ_GAME_CHANGE_DESK,true);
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
		EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Button_Click);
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

    showChongGuanScoreView() {
        this.zhuangCallLabel.string = this._gameOverData.callScore;
        this.zhuangMultiLabel.string = this._gameOverData.callScoreMul;

        this.xianGetLabel.string = this._gameOverData.getScore;
        this.xianScoreLabel.string = this._gameOverData.getScoreMul;

        if(this._gameOverData.chongguang != 1) {
            return;
        }
        // 显示自己得分细节
        this._gameOverData.chongguangList.forEach(chongguangInfo => {
            let scoreNode = instantiate(this.scoreInfoNode);
            scoreNode.active = true;
            scoreNode.parent = this.selfScoreListNode;

            let chongGuanNode = scoreNode.getChildByName("detailLayout").getChildByName("chongGuanNode");
            let typeNode = scoreNode.getChildByName("detailLayout").getChildByName("typeNode");
            if(chongguangInfo.multiple && chongguangInfo.multiple > 0) {
                chongGuanNode.active = true;
            }
            else {
                chongGuanNode.active = false;
            }
            if(chongguangInfo.typeMultiple && chongguangInfo.typeMultiple > 0) {
                typeNode.active = true;
            }
            else {
                typeNode.active = false;
            }
            scoreNode.getChildByName("detailLayout").getChildByName("chongGuanNode").getChildByName("chongGuanLabel").getComponent(Label).string = chongguangInfo.multiple;
            scoreNode.getChildByName("detailLayout").getChildByName("typeNode").getChildByName("chongGuanLabel").getComponent(Label).string = chongguangInfo.typeMultiple;

            scoreNode.getChildByName("name").getComponent(Label).string = chongguangInfo.gameUserInfo.nickName;

            let cardNode = scoreNode.getChildByName("cardLayout")

            this.getPreLoaderRes(DGZRes.Atlas_Game_Card_Small.bundle, DGZRes.Atlas_Game_Card_Small.path, SpriteAtlas, (res) => {
                let cardsMap = DGZPokerhHelper.key2LocalList(chongguangInfo.cards);
                cardsMap = DGZPokerhHelper.SortCards(cardsMap, GCache.Desk.mainColor);
                cardsMap.forEach(cardMap => {
                    let cardValue = cardMap[1];
                    if(cardValue == 14) {
                        cardValue = 1;
                    }
                    else if(cardValue > 16) {
                        cardValue -=16;
                    }
                    let path = `card_${cardMap[0]}_${cardValue}`;

                    let cardSpriteNode = new Node();
                    cardSpriteNode.layer = Layers.Enum.UI_2D;
                    cardSpriteNode.addComponent(Sprite).spriteFrame = res.spriteFrames[path];
                    cardSpriteNode.parent = cardNode;
                })
            })
        });
    }

}

