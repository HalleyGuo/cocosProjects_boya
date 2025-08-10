/**
 * Name = PaiXing_1578_1
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1578_1.ts
 * Time = Mon Jul 22 2024 16:05:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXing } from "./PaiXing";

// 510k腿
export class PaiXing_1578_1 extends PaiXing {
    private _valueList: number[] = [5, 10, 13];
    private _color: number = -1; // -1表示不指定花色
    
    constructor(config: PaiXingConfig) {
        super(config);
        this._color = Number(config.typeRule.args[0]);
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 510k牌型", data);
        let cardList = data.cardInfo.cardList;
        if (cardList.length != this._valueList.length) {
            return false;
        }

        let count = {};

        for (let i = 0; i < cardList.length; i++) {
            let value = cardList[i];
            let normalByte = value.value;

            count[normalByte] = (count[normalByte] || 0) + 1;
            if (count[normalByte] > 1) {
                return false;
            }

            // 是否包含在值列表
            let hasFound = false;
            this._valueList.forEach(v => {
                if(v == value.value) {
                    if(this._color == -1 || this._color == value.color) {
                        hasFound = true;
                        return;
                    }
                }
            });

            if(!hasFound) {
                return false;
            }
        }

        data.cardInfo.cardByte = cardList[0].byte;
        return true;
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 510k牌型", data);
        // 没有相同牌型可以压，牌型的唯一组合
        return false;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 510k牌型", data);

        if (data.targetCardInfo && data.targetCardInfo.cardByte) {
            this.print("牌型查找 没有比红十更大的牌型");
            return null;
        }

        if (data.srcCardStack.getCardList().length < this._valueList.length) {
            return null;
        }

        let cardStack = data.srcCardStack;
        let cards = [];
        let srcCardList = cardStack.getCardList();

        for (let key in this._valueList) {
            let cardValue = this._valueList[key];
            let hasFound = false;
            srcCardList.forEach((value, index, array) => {
                if (value.value == cardValue && !hasFound) {
                    if((this._color == -1) || this._color == value.color) {
                        cards.push(value);
                        hasFound = true;
                    }
                }
            });
        }

        if(cards.length != this._valueList.length) {
            return null;
        }

        cards.sort((a, b) => {
            return a.value - b.value;
        })

        let cardInfo: GameAiCardInfo = {
            cardList: cards,
            cardByte: cards[0].byte,
            cardType: this.config.uniqueId,
        }

        this.print("牌型查找 510k牌型 查找成功", cardInfo);
        return cardInfo;
    }
}