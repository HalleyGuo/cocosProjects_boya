/**
 * Name = PaiXing_1578_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1578_1.ts
 * Time = Mon Jul 22 2024 16:05:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Card } from "../Card";
import { GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXing } from "./PaiXing";

// 双红十
export class PaiXing_1578_1 extends PaiXing {
    private _byteNum: {[key: number]: number} = null;
    private _totalNum: number = 0;
    
    constructor(config: PaiXingConfig) {
        super(config);

        this._byteNum = {};
        this._totalNum = 0;
        let num = Number(config.typeRule.args[1]);
        let argsList: string[] = config.typeRule.args[0].split('、');
        argsList.forEach((value, index, array) => {
            let byte = Card.getByteMapKeyByValue(value);
            this._byteNum[byte] = num;
            this._totalNum += num;
        })
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 红十牌型", data);
        let cardList = data.cardInfo.cardList;
        if (cardList.length != this._totalNum) {
            return false;
        }

        let count = {};

        for (let i = 0; i < cardList.length; i++) {
            let value = cardList[i];
            let normalByte = Card.getNormalByte(value);
            if (Card.isTribute(value)) {
                normalByte = Card.getTributeOrigByte(value.byte)
            }

            if (this._byteNum[normalByte] == null) {
                return false;
            }

            count[normalByte] = (count[normalByte] || 0) + 1;
            if (count[normalByte] > this._byteNum[normalByte]) {
                return false;
            }
        }

        data.cardInfo.cardByte = cardList[0].byte;
        return true;
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 红十牌型", data);
        // 没有相同牌型可以压，牌型的唯一组合
        return false;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 红十牌型", data);

        if (data.targetCardInfo && data.targetCardInfo.cardByte) {
            this.print("牌型查找 没有比红十更大的牌型");
            return null;
        }

        if (data.srcCardStack.getCardList().length < this._totalNum) {
            return null;
        }

        let cardStack = data.srcCardStack;
        let cards = [];
        let srcCardList = cardStack.getCardList();

        for (let key in this._byteNum) {
            let byte = Number(key);
            let count = this._byteNum[key];
            let cnt = 0;
            let result = [];
            srcCardList.forEach((value, index, array) => {
                let normalByte = Card.getNormalByte(value);
                if (Card.isTribute(value)) {
                    normalByte = Card.getTributeOrigByte(value.byte)
                }
                if (normalByte == byte) {
                    cnt++;
                    if (cnt <= count) {
                        result.push(value);
                    }
                }
            });
    
            if (cnt < count) {
                return null;
            }
            cards = cards.concat(result);
        }

        cards.sort((a, b) => {
            return b - a;
        });

        let cardInfo: GameAiCardInfo = {
            cardList: cards,
            cardByte: cards[0].byte,
            cardType: this.config.uniqueId,
        }

        this.print("牌型查找 红十牌型 查找成功", cardInfo);
        return cardInfo;
    }
}