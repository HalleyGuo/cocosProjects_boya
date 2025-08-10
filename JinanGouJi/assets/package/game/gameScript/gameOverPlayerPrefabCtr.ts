
import { _decorator, color, Label, Node, Sprite, SpriteFrame } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJRes } from './common/GJRes';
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

	//背景精灵
	@property(Sprite)
	bkgSprite: Sprite;

	//自己背景精灵
	@property(SpriteFrame)
	selfBkgSF: SpriteFrame;

	//对家背景精灵
	@property(SpriteFrame)
	oppoBkgSF: SpriteFrame;

	//排名精灵
	@property(Sprite)
	rankSprite: Sprite = null!;

	//排名精灵
	@property([SpriteFrame])
	rankSFList: SpriteFrame[] = [];

	//头像精灵
	@property(Sprite)
	headSprite: Sprite = null!;

	//昵称标签
	@property(Label)
	nickLabel: Label = null!;

	//点标签
	@property(Label)
	dianLabel: Label = null!;

	//烧标签
	@property(Label)
	shaoLabel: Label = null!;

	//焖标签
	@property(Label)
	menLabel: Label = null!;

	//钱币标签
	@property(Label)
	coinLabel: Label = null!;

	//托管惩罚节点
	@property(Node)
	tuoGuanPunishNode: Node = null!;

	//破产节点
	@property(Node)
	poChanNode: Node = null!;

	//自己标签颜色
	_selfLabelColor = color(255,244,92);

	// //定时器时长
	// countTime = null;

	//初始化模块事件
	onInitModuleEvent() {

	}

	onLoad() {
	};
	start() {
	};

	setPlayerInfo(playerInfo: Game.UserResult, isOppo: boolean = false) {
		let isSelf = playerInfo.uid == GCache.User.getUserMid();
		if(isSelf) {
			this.bkgSprite.spriteFrame = this.selfBkgSF;

			// 标签颜色改为自己的
			this.nickLabel.color = this._selfLabelColor;
			this.dianLabel.color = this._selfLabelColor;
			this.shaoLabel.color = this._selfLabelColor;
			this.menLabel.color = this._selfLabelColor;
			this.coinLabel.color = this._selfLabelColor;
		}
		if(isOppo) {
			this.bkgSprite.spriteFrame = this.oppoBkgSF;
		}

		this.rankSprite.spriteFrame = this.rankSFList[playerInfo.rank - 1];
		this.dianLabel.string = Utils.numToStringWithPlusMinus(playerInfo.dianScore);
		this.menLabel.string = Utils.numToStringWithPlusMinus(playerInfo.menScore);
		this.shaoLabel.string = Utils.numToStringWithPlusMinus(playerInfo.shaoScore);
		this.coinLabel.string = Utils.numToStringWithPlusMinus(playerInfo.turnMoney);

		this.tuoGuanPunishNode.active = playerInfo.tuoGuanPunish;

        if (GCache.SelectGame.isInMatchRoom()) {
            this.poChanNode.active = false;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            this.poChanNode.active = false;
        } else {
            //是否破产
            if(GCache.BankrupData.checkIsBankrupt(playerInfo.money)) {
                this.poChanNode.active = true;
            }

        }

		let gameUserInfo = playerInfo["gameUserInfo"];
		if(gameUserInfo) {
			let nickName = gameUserInfo.nickName;
			let maxLen = 4;
			if (Utils.string_isAllOneBytes(nickName)) {
				maxLen = 10;
			}
			this.nickLabel.string = Utils.string_subString(nickName, maxLen, false, "");
			
			let url = gameUserInfo.avatar_b || gameUserInfo.avatar_s;
			console.log(url, "玩家头像");
			let spriteLoad = this.headSprite.getComponent(SpriteLoad);
			if (Utils.string_isHttp(url)) {
				spriteLoad.setRemoteUrl(url, () => {
					if (gameUserInfo.sex == 2) {
						spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
					} else {
						spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);
					}
				})
			} else {
				if (gameUserInfo.sex == 2) {
					spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
				} else {
					spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);
				}
			}
		}
	}
}

