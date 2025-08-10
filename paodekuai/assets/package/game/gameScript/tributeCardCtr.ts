
import { Label, Sprite, SpriteFrame, _decorator, color, v3 } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GConstants } from '../../base/config/GameConstant';
import { GJConstant } from './common/GJConstant';
const { ccclass, property, menu } = _decorator;

/**
 * Name = tributeCardCtr
 * URL = db://assets/package/game/script/tributeCardCtr.ts
 * Time = Wed May 18 2022 10:30:30 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('tributeCardCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/tributeCardCtr')
export class tributeCardCtr extends BaseComponent {

	//牌类型精灵
	@property({ tooltip: "牌类型精灵", type: Sprite })
	cardTypeSprite: Sprite = null!;

	//牌类型精灵图片列表
	@property({ tooltip: "牌类型精灵图片列表", type: [SpriteFrame] })
	cardTypeSFList: SpriteFrame[] = [];

	//牌点数标签
	@property({ tooltip: "牌点数标签", type: Label })
	cardNumLabel: Label = null!;

	setCardMap(cardMap) {
		let cardType = cardMap[0];
		let cardNum = cardMap[1];

		if(this.cardTypeSFList[cardType]) {
			this.cardTypeSprite.spriteFrame = this.cardTypeSFList[cardType];
		}
		else {
			this.cardTypeSprite.node.active = false;
			this.cardNumLabel.node.position = v3(0, this.cardNumLabel.node.position.y, 0);
		}
		
		let valueMap = {
			[3]: "3",
			[4]: "4",
			[5]: "5",
			[6]: "6",
			[7]: "7",
			[8]: "8",
			[9]: "9",
			[10]: "10",
			[11]: "J",
			[12]: "Q",
			[13]: "K",
			[14]: "A",
			[15]: "2",
			[16]: "小王",
			[17]: "大王",
		};
		let colorMap = {
			[0]: 255,
			[1]: 0,
			[2]: 255,
			[3]: 0,
			[4]: 255,
			[5]: 0,
			[6]: 255,
			[7]: 0,
			[8]: 255,
		};

		let colorR = colorMap[cardType];
		if(cardNum == 16) {
			colorR = 0;
		}

		this.cardNumLabel.string = valueMap[cardNum];
		this.cardNumLabel.color = color(colorR, 0, 0);
	}
}

