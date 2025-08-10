
import { Label, Sprite, SpriteFrame, _decorator } from 'cc';
import { GCache } from '../../base/cache/GCache';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { DGZEvent } from './common/DGZEvent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = gameTimePrefab
 * URL = db://assets/resources/game_dgz/gameTimePrefab.ts
 * Time = Sun Apr 24 2022 12:02:13 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('gameTimePrefab')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/gameTimePrefabCtr')

export class gameTimePrefab extends BaseComponent {

	//主牌花色精灵
	@property(Sprite)
	mainColorSprite: Sprite = null!;

	//主牌花色精灵
	@property([SpriteFrame])
	mainColorSFList: SpriteFrame[] = [];

	//叫分分数标签
	@property(SpriteLabel)
	callScoreSpriteLabel: SpriteLabel = null!;

	//底分标签
	@property(Label)
	baseChipLabel: Label = null!;

	//初始化模块事件
	onInitModuleEvent() {
		this.addModelListener(DGZEvent.GAME_VIEW_BOTTOM_UPDATE, this.onBaseChipUpdate)
		//刷新级牌和庄家显示
		this.addModelListener(DGZEvent.GAME_MAIN_COLOR_UPDATE, this.onMainColorUpdate)
		//刷新级牌和庄家显示
		this.addModelListener(DGZEvent.GAME_BANKER_SCORE_CHANGE, this.onBankerScoreChange)
		this.addModelListener(DGZEvent.GAME_PLAYER_PREPARE, this.onPlayerPrepare)
	}

	onLoad() {
		this.onBaseChipUpdate()
	}

	start() {
	}

	onBankerScoreChange() {
		this.callScoreSpriteLabel.string = GCache.Desk.bankerScore.toString();
	}

	onBaseChipUpdate() {
		if(GCache.Desk && GCache.Desk.gameRoomInfo) {
			this.baseChipLabel.string = GCache.Desk.gameRoomInfo.baseChip;
		}
	}

	onMainColorUpdate() {
		this.mainColorSprite.spriteFrame = this.mainColorSFList[GCache.Desk.mainColor - 1];;
	}
	
	onPlayerPrepare(event, userId) {
		if(userId == GCache.User.getUserMid()) {
			this.callScoreSpriteLabel.string = "";
			this.mainColorSprite.spriteFrame = null;
		}
	}

	//销毁
	onDestroy() {

	};

}

