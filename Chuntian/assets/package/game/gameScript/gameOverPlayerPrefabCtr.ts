
import { Color, Label, Node, Sprite, SpriteAtlas, SpriteFrame, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { RoomMgr } from './cache/RoomMgr';
import { Game } from './common/idl/Game';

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

    @property(Node)
	nodeWinTag: Node = null!;

    @property(Node)
	nodeSelfBkg: Node = null!;

	//钱币标签
	@property(Label)
	labelName: Label = null!;

    @property(Sprite)
    spriteChunTian: Sprite = null!;

    @property(SpriteFrame)
    ZiRanCHunSF: SpriteFrame = null!;

    @property(Label)
	labelLeftCard: Label = null!;

    @property(Label)
	labelTimes: Label = null!;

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
    @property(Node)
	public additiveBubble: Node | null = null;
	@property(Label)
	public additiveBubbleLabel: Label | null = null;
    // @property(Sprite)
    // spriteGold: Sprite = null!;
    // @property(SpriteFrame)
    // spriteFrameGold: SpriteFrame = null!;
    // @property(SpriteFrame)
    // spriteFramePrivate: SpriteFrame = null!;
    // @property(SpriteFrame)
    // spriteFrameMatch: SpriteFrame = null!;

    
    private uid: number = 0;
    private iswin: boolean;

	onLoad() {
	};

    protected onInitModuleEvent() {
        this.addModelListener(AppEvent.LADDER_SCORE_CHANGE, this._updateLadderInfo);
	}

    _updateLadderInfo(): void {
		let info = RoomMgr.getInstance().getRoomSettleInfoBySeatId(this.uid);
		if(info && info?.gameUserInfo){
			let score = info.gameUserInfo.ladderScore			
			let scoreChange = info.gameUserInfo["ladderScoreChange"]
			if (typeof(scoreChange) == "number"){
				let moneyStr: string = scoreChange.toString()
				if (scoreChange >= 0){
					moneyStr = "+" + moneyStr
				}
				this.ladderChangeScore.string = moneyStr
			}
            else {
                this.ladderChangeScore.string = "0";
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

        // 本人赢了，判断是否有新手、回归活动、显示气泡
        if (this.uid == GCache.User.getUserMid() && this.iswin) {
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

	setPlayerInfo(playerInfo: Game.UserResultResp) {

        this.uid = playerInfo.uid;
		let isSelf = playerInfo.uid == GCache.User.getUserMid();
		if(isSelf) {

            let color = new Color(246,59,59);
			this.labelName.color = color;
		}
        this.nodeSelfBkg.active = isSelf;

        this.nodeWinTag.active = playerInfo.isWiner == 1;

        this.labelLeftCard.string = String(playerInfo.leftCards.length);
        
        this.labelTimes.string = playerInfo.multiple.toString();

        if (playerInfo.winMoney >= 0) {
            this.spriteLabelMoney.spriteAtlas = this.spriteAtlasWin;
            this.spriteLabelMoney.string = Utils.string_format("+{0}", playerInfo.winMoney);
        } else {
            this.spriteLabelMoney.spriteAtlas = this.spriteAtlasLose;
            this.spriteLabelMoney.string = Utils.string_format("{0}", playerInfo.winMoney);
        }

        this.spriteChunTian.node.active = playerInfo.isBaoChun == 1 || playerInfo.isChuntian == 1|| playerInfo.isZiranChun == 1;
        if(playerInfo.isZiranChun == 1) {
            this.spriteChunTian.spriteFrame = this.ZiRanCHunSF;
        }
        this.spriteChunTian.grayscale = playerInfo.isBaoChun == 1 && playerInfo.isChuntian != 1;

        if (GCache.SelectGame.isInPrivateRoom()) {
            this.nodePoChang.active = false;
        } else {
            let isBankrup = GCache.BankrupData.checkIsBankrupt(playerInfo.leftMoney);
            this.nodePoChang.active = isBankrup;
        }

		let gameUserInfo = playerInfo["gameUserInfo"];
		if(gameUserInfo) {
			this.labelName.string = Utils.string_subNameString(gameUserInfo.nickName, 6, 10);

			let node = this.headSprite.getComponent(SpriteLoad);
			let headArray = gameUserInfo.avatar_b;
			console.log(headArray, "玩家头像")
			if (gameUserInfo.sex == 2) {
				node.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
			} else {
				node.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);	
			}
			if (headArray && headArray != "") {
	
				let self = this
				resLoader.loadRemote(headArray, { ext: '.jpg' }, (err, imageAsset) => {
					if (!imageAsset) { //资源可能还在加载中
						return
					}
					if (!self.node || !self.node.isValid) {
						return;
					}
					self.headSprite.node.removeAllChildren()
					let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
					if (spriteFrame) {
						this.headSprite.spriteFrame = spriteFrame;
					}
	
				})
			}
		}

        this._updateLadderInfo();
	}
}

