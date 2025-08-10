
import { _decorator, color, Label, Node, Sprite, SpriteFrame } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { BHConstant } from './common/BHConstant';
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

	//角色精灵
	@property(Sprite)
	roleSprite: Sprite;

	//角色精灵图片列表
	@property([SpriteFrame])
	roleSFList: SpriteFrame[];

	//排名标签
	@property(Label)
	rankLabel: Label = null!;

	//昵称标签
	@property(Label)
	nickLabel: Label = null!;

	//得分标签
	@property(Label)
	scoreLabel: Label = null!;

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

	setPlayerInfo(playerInfo: Game.UserResult, role = BHConstant.PLAYER_ROLE_TYPE.NORMAL, menCoin = 0) {
		let isSelf = playerInfo.uid == GCache.User.getUserMid();
		if(isSelf) {
			this.bkgSprite.spriteFrame = this.selfBkgSF;

			// 标签颜色改为自己的
			this.rankLabel.color = this._selfLabelColor;
			
		}
		else {
			this.bkgSprite.spriteFrame = null;
		}
		let strConfig = [
			"头科",
			"二科",
			"三科",
			"二落",
			"大落",
		]

		this.rankLabel.string = strConfig[playerInfo.rank - 1];
		this.scoreLabel.string = playerInfo.score.toString();
		this.menLabel.string = Utils.numToStringWithPlusMinus(menCoin);
		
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
			let result = PlayerMgr.getInstance().initRobotInfo(gameUserInfo.userId)
			let nickName = result?.nick || gameUserInfo.nickName;
			let maxLen = 4;
			if (Utils.string_isAllOneBytes(nickName)) {
				maxLen = 10;
			}
			this.nickLabel.string = Utils.string_subString(nickName, maxLen, false, "");
		}

		this.roleSprite.spriteFrame = this.roleSFList[role];
	}
}

