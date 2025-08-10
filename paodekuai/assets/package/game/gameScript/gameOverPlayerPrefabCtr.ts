
import { Label, Node, Prefab, Sprite, SpriteAtlas, SpriteFrame, _decorator, instantiate, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { inf_GameSettleData } from '../../base/framework/InterfaceDefines';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { privilegeBubblePrefabCtr } from '../../base/module/privilegeBubblePrefabCtr';
import { RoomMgr } from './cache/RoomMgr';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { AiManager } from './common/ai/AiManager';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameClockPrefab
 * URL = db://assets/resources/game_gj/gameClockPrefab.ts
 * Time = Tue Apr 26 2022 15:31:49 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameOverPlayerPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/gameOverPlayerPrefabCtr')
export class gameOverPlayerPrefabCtr extends BaseComponent {

    @property(Sprite)
    headSprite: Sprite = null!;

	//钱币标签
	@property(Label)
	labelName: Label = null!;

    @property(Label)
	labelLeftNum: Label = null!;

    @property(SpriteLabel)
	spriteLabelMoney: SpriteLabel = null!;

    @property(Node)
	nodePoChang: Node = null!;

    @property(SpriteAtlas)
    spriteAtlasWin: SpriteAtlas = null!;

    @property(SpriteAtlas)
    spriteAtlasLose: SpriteAtlas = null!;

    @property(Node)
	public ladderIcon: Node | null = null;
	@property(Label)
	public ladderChangeScore: Label | null = null;
	// @property(Sprite)
	// public ladderProgrssImg: Sprite | null = null;
	// @property(Sprite)
	// public ladderProgrssBgImg: Sprite | null = null;
    @property(Node)
	public additiveBubble: Node | null = null;
	@property(Label)
	public additiveBubbleLabel: Label | null = null;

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

    @property(Node)
	nodeCardList: Node = null!;

    @property(Node)
	nodeRunFast: Node = null!;

	_cardPrefab: null;
    
    private uid: number = 0;
    private iswin: boolean;

    protected onInitModuleEvent() {
        this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this._updateLadderInfo);
	}

    /**更新天梯信息 */
    _updateLadderInfo(): void {
		let info = RoomMgr.getInstance().getRoomSettleInfoBySeatId(this.uid);
		if(info && info?.gameUserInfo){
			let score = info.gameUserInfo.ladderScore			
			let scoreChange = info.gameUserInfo["ladderScoreChange"]
			if (typeof(scoreChange) == "number"){
				let moneyStr: string = scoreChange.toString()
				if (scoreChange > 0){
					moneyStr = "+" + moneyStr
				}else if (scoreChange > 0){
					moneyStr = "-" + moneyStr
				}
				this.ladderChangeScore.string = moneyStr
			}
	
			if (typeof(score) == "number"){
				let config = GCache.LadderData.getLadderConfig(score)
				if (!Utils.table_isEmpty(config)){
					let iconData = GCache.LadderData.getLadderRankIconByLevel(config.level)
					this.ladderIcon.getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path)
				}
				// this.ladderProgrssImg.fillRange = score / (config.endRange || 1)
			}

		}

        // 如果赢了，又有贵族特权和新手、回归特权，则显示贵族特权
        let isShowVipPrivilege = false;
        // 判断是否有vip特权
        if (this.uid == GCache.User.getUserMid() && !GCache.SelectGame.isInPrivateRoom()) {
            if(this.iswin){
                // 赢则加成
                let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('laddergradescore');
                if(vipPrivilege){
                    this.vipNode.getComponent(privilegeBubblePrefabCtr).initView(`加成${vipPrivilege}%`);
                    this.vipNode.active = true;
                    isShowVipPrivilege = true;
                }
            }else{
                // 输并且有保护次数，则显示保护
                let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('laddergradeprotect');
                let protectCount = GCache.User.getVipProtectionCount();
                if(vipPrivilege && protectCount > 0){
                    this.vipNode.getComponent(privilegeBubblePrefabCtr).initView("掉分保护");
                    this.vipNode.active = true;
                    isShowVipPrivilege = true;
                }
            }
        }

        // 本人赢了，判断是否有新手、回归活动、显示气泡
        if (this.uid == GCache.User.getUserMid() && this.iswin && !isShowVipPrivilege) {
            let data = GCache.Activity.getActivityCollectionConf()
            if (data == null || data == undefined) {
                return;
            }
            let giftType = data['u_type'] || 1;
            let num = 20;
            data.data.forEach((item, index) => {
                if (item['tab'] == 4) {
                    let privilegesData = item || {};
                    // 更新特权图片
                    let privileges = privilegesData['privileges'] || {};
                    for (let i = 0; i < privileges.length; i++) {
                        if (privileges[i]["type"] == "rankscorerate") {
                            num = privileges[i]["num"] || 20;
                        }
                    }
                }
            })
            if(!GCache.SelectGame.isInPrivateRoom()){
                if (giftType == 1) {
                    this.additiveBubble.active = true;
                    this.additiveBubbleLabel.string = "新手加成" + num + "%";
                } else if (giftType == 2) {
                    this.additiveBubble.active = true;
                    this.additiveBubbleLabel.string = "回归加成" + num + "%";
                }
                this.scheduleOnce(()=>{
                    this.additiveBubble.active = false;
                }, 3)
            }
        }
	}
    
	start() {
	};

	setPlayerInfo(playerInfo: inf_GameSettleData) {
        if (GCache.SelectGame.isInMatchRoom()) {
            this.spriteGold.spriteFrame = this.spriteFrameMatch;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            this.spriteGold.getComponent(Sprite).spriteFrame = this.spriteFramePrivate;
        } else {
            this.spriteGold.getComponent(Sprite).spriteFrame = this.spriteFrameGold;
        }

        this.uid = playerInfo.uid;
        this.iswin = playerInfo.winType == 1;

        let cardNum = playerInfo.cards.length ? playerInfo.cards.length : 0
        this.labelLeftNum.string = "剩" + cardNum + "张";

        if (playerInfo.turnMoney >= 0) {
            this.spriteLabelMoney.spriteAtlas = this.spriteAtlasWin;
            this.spriteLabelMoney.string = Utils.string_format("+{0}", playerInfo.turnMoney);
        } else {
            this.spriteLabelMoney.spriteAtlas = this.spriteAtlasLose;
            this.spriteLabelMoney.string = Utils.string_format("{0}", playerInfo.turnMoney);
        }


        if (GCache.SelectGame.isInPrivateRoom()) {
            this.nodePoChang.active = false;
        } else {
            let isBankrup = GCache.BankrupData.checkIsBankrupt(playerInfo.money);
            this.nodePoChang.active = isBankrup;
        }

		let gameUserInfo = playerInfo["gameUserInfo"];
		if(gameUserInfo) {
			this.labelName.string = Utils.string_subNameString(gameUserInfo.nickName, 6, 10);

			let node = this.headSprite.getComponent(SpriteLoad);
			let headArray = gameUserInfo.avatar_b;
			console.log(headArray, "玩家头像")
			if (headArray && headArray != "") {
                node.setRemoteUrl(headArray, () => {
                    if (gameUserInfo.sex == 2) {
                        node.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
                    } else {
                        node.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);	
                    }
                });
			} else {
                if (gameUserInfo.sex == 2) {
                    node.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
                } else {
                    node.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);	
                }
            }
		}

        this._updateLadderInfo();

        if(playerInfo.cards.length === undefined || playerInfo.cards.length == 0) {
            this.nodeRunFast.active = true;
        }
        else {
            this.nodeRunFast.active = false;
        }
        // 剩余牌显示
        AiManager.getInstance().sortCardsNormal(playerInfo.cards);
        playerInfo.cards.forEach && playerInfo.cards.forEach(card => {
			let cardMap = GJPokerhHelper.key2Local(card);

			this.getCardPrefab((prefab) => {
				let cardNode = instantiate(prefab);
                cardNode.scale = v3(0.17, 0.17, 0.17)
				// cardNode.position = v3(index * 30, 0, 0);

				let comp = cardNode.getComponent("cardPrefabCtr");
				if(comp) {
					comp.cardMap = cardMap;
				}
				cardNode.parent = this.nodeCardList;
			})
        })
	}
    


	/** 获取牌类预制体 */
	getCardPrefab(callback) {
		if (!this._cardPrefab) {
			this.updateCardPrefab(callback);
			return;
		}
		callback && callback(this._cardPrefab);
	}
	//更新加载牌类预制体
	updateCardPrefab(callback) {
		this._cardPrefab = null;
		this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab, (res) => {
			this._cardPrefab = res;

			callback && callback(this._cardPrefab);
		})

	}

}

