/**
 * Name = PaiXing_1578_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1578_1.ts
 * Time = Mon Jul 22 2024 16:05:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhang } from "./PaiXingTongZhang";

// 双红十
export class PaiXing_1580_1 extends PaiXingTongZhang {
    _cardColor = 0;
    
    constructor(config: PaiXingConfig) {
        super(config, 2, 2);

        this._cardColor = Number(config.typeRule.args[1]);
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 铲牌牌型", data);
        let cardList = data.cardInfo.cardList;
        if(cardList[0].color != this._cardColor) {
            return false;
        }

        return super.check(data);
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 铲牌牌型", data);
        // 没有相同牌型可以压，牌型的唯一组合
        return false;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 铲牌牌型", data);

        if (data.targetCardInfo && data.targetCardInfo.cardByte) {
            this.print("牌型查找 没有比铲牌更大的牌型");
            return null;
        }

        let cardStack = data.srcCardStack;
        let cards = [];
        let cardList = cardStack.getCardsByColor(this._cardColor);
        if(cardList.length < 2) {
            return null;
        }

        cards = cardList.splice(0, 2);

        cards.sort((a, b) => {
            return b - a;
        });

        let cardInfo: GameAiCardInfo = {
            cardList: cards,
            cardByte: cards[0].byte,
            cardType: this.config.uniqueId,
        }

        this.print("牌型查找 铲牌牌型 查找成功", cardInfo);
        return cardInfo;
    }
}