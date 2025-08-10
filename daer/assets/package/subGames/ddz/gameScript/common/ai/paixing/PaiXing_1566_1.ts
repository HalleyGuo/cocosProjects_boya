/**
 * Name = PaiXingDanPai
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXingDanPai.ts
 * Time = Fri Jul 19 2024 16:25:05 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../../../utils/Utils";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo } from "../CardConfig";
import { PaiXing } from "./PaiXing";

// 单牌牌型
export class PaiXing_1566_1 extends PaiXing {
    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 单牌牌型", data);
        this.sort(data)
        let cardInfo = data.cardInfo;
        let cardList = data.cardInfo.cardList;

        let byteToSize = this.getByteToSize();
        for (let i = 0; i < cardList.length; i++) {
            let value = cardList[i];
            if (!byteToSize[value.byte]) {
                this.print("牌型校验 单牌牌型, 缺少牌值")
                return false;
            }
        }

        cardInfo.args = this.config.sortRule[0].args;
        cardInfo.byteToSize = byteToSize;

        if (cardList.length == 1) {
            cardInfo.cardByte = cardList[0].byte;
            this.print("牌型校验 单牌牌型, 匹配成功", cardInfo)
            return true;
        }
        return false;
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 单牌牌型", data);
        if (data.cardInfo.cardList.length != 1 || data.cardInfoTaget.cardList.length != 1) {
            return false;
        }
        let byteToSize = this.getByteToSize();
        this.print("牌型比较 单牌牌型", byteToSize[data.cardInfo.cardByte], byteToSize[data.cardInfoTaget.cardByte]);
        return byteToSize[data.cardInfo.cardByte] > byteToSize[data.cardInfoTaget.cardByte];
    }
    
    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 单牌牌型", data);
        let sortData: GameAiCardCheckInfo = {
            cardInfo: {
                cardList: data.srcCardStack.getCardList()
            }
        }
        this.sort(sortData);
        let cardByte = null;
        if (data.targetCardInfo) {
            cardByte = data.targetCardInfo.cardByte;
        }

        let handCardList: GameAiCard[] = Utils.clone(sortData.cardInfo.cardList);
        let resultCard: GameAiCard[]  = [];
        let leftCards: GameAiCard[]  = [];
        let byteToSize = this.getByteToSize();
        if (!cardByte || !byteToSize[cardByte]) {
            if (data.queue == 1) {
                resultCard[0] = handCardList.pop();
            } else {
                resultCard[0] = handCardList[0];
                handCardList.shift();
            }
        } else {
            let targetCardByte = cardByte;
            let size = handCardList.length;
            if (data.queue == 1) {
                for (let i = size; i >= 1; i--) {
                    if (byteToSize[handCardList[i-1].byte] > byteToSize[targetCardByte]) {
                        resultCard[0] = handCardList[i-1];
                        handCardList.splice(i-1, 1);
                        break;
                    }
                }
            } else {
                for (let i = 1; i <= size; i++) {
                    if (byteToSize[handCardList[i-1].byte] > byteToSize[targetCardByte]) {
                        resultCard[0] = handCardList[i-1];
                        handCardList.splice(i-1, 1);
                        break;
                    }
                }
            }
        }

        leftCards = handCardList;
        if (resultCard.length == 0) {
            return null;
        }
        
        for (let i = 0; i < resultCard.length; i++) {
            if (byteToSize[resultCard[i].byte] == 0) {
                return null;
            }
        }

        let cardInfo: GameAiCardInfo = {
            cardList: resultCard,
            cardByte: resultCard[0].byte,
            cardType: this.config.uniqueId
        }

        this.print("牌型查找成功 单牌牌型", cardInfo);
        return cardInfo;
    }
}