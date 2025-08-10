
import { Label, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, instantiate } from 'cc';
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
import { baiCardItemPrefabCtr } from './baiCardItemPrefabCtr';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { GameEvent } from './common/GameEvent';
import { eqsCardPrefabCtr } from './eqsCardPrefabCtr';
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
    people: Sprite = null!;

    @property([SpriteFrame])
    peopleSFList: SpriteFrame[] = [];

    @property(SpriteLabel)
    coinLabel: SpriteLabel = null!;

    // 摆节点
    @property(Node)
    baiItemNode: Node = null!;

    // 胡数量标签
    @property(Label)
    huNumLabel: Label = null!;

    // 胡类型标签
    @property(Label)
    huTypeLabel: Label = null!;

    // 番节点
    @property(Node)
    fanItemNode: Node = null!;

    // 倍数标签
    @property(SpriteLabel)
    timesNumLabel: SpriteLabel = null!;

    // 底牌节点
    @property(Node)
    baseCardNode: Node = null!;

	//牌预制体
	@property(Prefab)
	cardPrefab: Prefab = null!;
	
	//结算数据
	_gameOverData = null;

    @property(SpriteAtlas)
    spriteAtlasWin: SpriteAtlas = null!;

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
        this.updateViewTitle(gameType);
        this.updateViewUserList(itemList);
        //音效
        EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, gameType == 1 ? GJRes.Audio_You_Lose : GJRes.Audio_You_Win);
        if(gameType == 2) {
            this.coinLabel.spriteAtlas = this.spriteAtlasWin;
        }

        // 钱币
        let turnMoney = itemList[0].turnMoney;
        this.coinLabel.string = turnMoney.toString();

		//按钮显示更新
		this.updateBottomBtns();

        this.showBaiItems();
        this.showBaseCards();
        this.showHuInfo();
	}

    showBaiItems() {
        this.baiItemNode.active = false;

        if(this._gameOverData.winUserId <= 0) {
            return;
        }

        // 增加一个空白行
        let showWinCard = RoomMgr.getInstance().lastShowCard;

        let baiInfoList = [];
        
        let baiList = this._gameOverData.winnerBaiCards;
        baiList.forEach(v => {
            let card = v.opCard;
            // 胡数量
            let info = {
                cards: GJPokerhHelper.getCardsByOptCode(card, v.opCode),
                opCode: v.opCode,
                huNum: GJPokerhHelper.getHuCountByOptCode(card, v.opCode)
            }
            baiInfoList.push(info);
        });

        this._gameOverData.playerInfo.forEach(playerInfo => {
            // 找到赢的玩家
            if(playerInfo.userId == this._gameOverData.winUserId) {
                let cardInfoList = playerInfo.handCards;
                cardInfoList.forEach(v => {
                    let card = v.cards[0];
                    let info = {
                        cards: v.cards,
                        huNum: GJPokerhHelper.getHuCountByOptCode(card, v.opCode)
                    }
                    baiInfoList.push(info);
                })
            }
        })
        
        baiInfoList.forEach(v => {
            // 牌数修正
            let cards = v.cards;

            // 胡数量
            let huNum = v.huNum;

            let baiItemNode = instantiate(this.baiItemNode);
            baiItemNode.active = true;
            baiItemNode.parent = this.baiItemNode.parent;

            let typeImgName = this.getBaiPicName(v.opCode);
            if(typeImgName != '')  {
                let imgPath = Utils.string_format(GJRes.Picture_GameOver_BaiType.path, typeImgName);
                // 摆类型
                let baiNameNode = baiItemNode.getChildByName("baiTypeSprite");
                this.getPreLoaderRes(GJRes.Picture_GameOver_BaiType.bundle, imgPath, SpriteFrame, (res) => {
                    baiNameNode.getComponent(Sprite).spriteFrame = res;
                });
            }
            // 胡次数
            let huNumNode = baiItemNode.getChildByName("huNumLabel");
            huNumNode.getComponent(SpriteLabel).string = huNum.toString();
            // 牌列表
            let cardListNode = baiItemNode.getChildByName("baiCardItemPrefab");

            let winCard = v.opCode ? -1 : showWinCard;
            cardListNode.getComponent(baiCardItemPrefabCtr).init(cards, v.opCode, winCard, v.opCode == GJConstant.EqsOPType.OP_LONG);
            if(cards.indexOf(winCard) != -1) {
                showWinCard = -1;
            }
        })
    }

    showBaseCards() {
        let cardList = this._gameOverData.cardStack;
        cardList.forEach(v => {
            let cardNode = instantiate(this.cardPrefab)
            cardNode.getComponent(eqsCardPrefabCtr).init(v, GJConstant.EqsCardShowType.BAI_CARD);
            cardNode.parent= this.baseCardNode;
        })
    }

    showHuInfo() {
        this.fanItemNode.active = false;

        // 胡数量
        let huNum = this._gameOverData.huCount;
        this.huNumLabel.string = huNum.toString() + "胡";
        // 有地胡时，不显示地胡和点炮

        if(this._gameOverData.dianpaoUserId != -1) {
            this.huTypeLabel.string = "(点炮)";
        }

        let huTypeData = []

        if(this._gameOverData.typeOfHu > 0) {
            huTypeData.push({
                huType: this._gameOverData.typeOfHu,
                huFanNum: this._gameOverData.fanshu
            })
        }
        // 将叫暴胡，杀暴胡，地暴胡加入数据
        if(this._gameOverData.jiaoBaoFan > 0) {
            let tmp = {
                huType: GJConstant.EqsHuType.JIAOBAO_HU,
                huFanNum: this._gameOverData.jiaoBaoFan
            };
            huTypeData.push(tmp);
        }
        if(this._gameOverData.shaBaoFan > 0) {
            let tmp = {
                huType: GJConstant.EqsHuType.SHABAO_HU,
                huFanNum: this._gameOverData.shaBaoFan
            };
            huTypeData.push(tmp);
        }
        if(this._gameOverData.diBaoFan > 0) {
            let tmp = {
                huType: GJConstant.EqsHuType.DIBAO_HU,
                huFanNum: this._gameOverData.diBaoFan
            };
            huTypeData.push(tmp);
        }

        let fanData = this.parseHuTypeData(huTypeData);
        fanData.forEach(v => {
            let fanItemNode = instantiate(this.fanItemNode)
            fanItemNode.active = true;
            fanItemNode.parent = this.fanItemNode.parent;

            //番类型
            let fanTypeNode = fanItemNode.getChildByName("fanType");
            let imgPath = Utils.string_format(GJRes.Picture_GameOver_FanType.path, v.name);
            this.getPreLoaderRes(GJRes.Picture_GameOver_FanType.bundle, imgPath, SpriteFrame, (res) => {
				fanTypeNode.getComponent(Sprite).spriteFrame = res;
			});
            // 番数
            let fanNumNode = fanItemNode.getChildByName("fanLabel");
            fanNumNode.getComponent(Label).string = v.huFanNum.toString() + "番";
        })

        // 倍数
        this.timesNumLabel.string = this._gameOverData.totalFanshu.toString() + "b";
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

        // 输
        if(winType == 0) {
            this.people.spriteFrame = this.peopleSFList[0];
        }
    }

    private getGameType(settleData, selfUid: number): [number, any]{
        let itemList: inf_GameSettleData[] = []
        let team1: inf_GameSettleData[] = [];
        let team2: inf_GameSettleData[] = [];
        settleData.playerInfo.forEach((value, index, array) => {

            if (value.userId == selfUid) {
                itemList.push(value);
            }else {
                team2.push(value);
            }
        });
        let gameType = 3;
        if(settleData.winUserId == -1) {
                gameType = 3;
        }
        else if(settleData.winUserId == selfUid) {
                gameType = 2;
        }
        else{
                gameType = 1;
        }

        team2.forEach((value, index, array) => {
            if (value.userId != selfUid) {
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
            imageUrl: GameRes.AppCommon_Share_Friend_Hall.path
        }
        EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions);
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

    getBaiPicName(opCode) {
        let path = "";
        if(opCode == GJConstant.EqsOPType.OP_LONG) {
            path = "long";
        }
        else if(opCode == GJConstant.EqsOPType.OP_KAI_SHUI) {
            path = "zhao";
        }
        else if(opCode == GJConstant.EqsOPType.OP_KANZHANG) {
            path = "kan";
        }
        else if(opCode == GJConstant.EqsOPType.OP_DUI) {
            path = "peng";
        }
        else if(opCode == GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN ||
            opCode == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX ||
            opCode == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME ||
            opCode == GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI ||
            opCode == GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI ||
            opCode == GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI ||
            opCode == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE
        ) {
            path = "chi";
        }

        return path;
    }
    parseHuTypeData(huTypeData ) {
        let multipleTable = [];
        huTypeData.forEach(v => {
            let tmp = {
                huType: 0,
                name: "",
                huFanNum: 0
            };
            if(v) {
                tmp.huType = v.huType;
                tmp.huFanNum = v.huFanNum;
                if(v.huType == GJConstant.EqsHuType.TIAN_HU) {
                    tmp.name = "tian_hu";
                } else if(v.huType == GJConstant.EqsHuType.DI_HU) {
                    tmp.name = "di_hu";
                }else if(v.huType == GJConstant.EqsHuType.KUN_HU) {
                    tmp.name = "kun_hu";
                } else if(v.huType == GJConstant.EqsHuType.BLACK_HU) {
                    tmp.name = "hei_hu";
                } else if(v.huType == GJConstant.EqsHuType.RED_HU) {
                    tmp.name = "hong_hu";
                } else if(v.huType == GJConstant.EqsHuType.BANG_HU) {
                    tmp.name = "bang_hu";
                } else if(v.huType == GJConstant.EqsHuType.LUAN_HU) {
                    tmp.name = "luan_hu";
                } else if(v.huType == GJConstant.EqsHuType.JIAOBAO_HU) {
                    tmp.name = "bao";
                } else if(v.huType == GJConstant.EqsHuType.SHABAO_HU) {
                    tmp.name = "sha_bao";
                } else if(v.huType == GJConstant.EqsHuType.DIBAO_HU) {
                    tmp.name = "di_bao";
                }
            } 
            if(tmp.huType > 0) {
                multipleTable.push(tmp);
            }
        })

        return multipleTable;
    }

}

