/**
 * Name = PaiXing_1575_1
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1575_1.ts
 * Time = Mon Jul 22 2024 16:05:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { CardStack } from "../CardStack";
import { PaiXing } from "./PaiXing";

// 双炸
export class PaiXing_1575_1 extends PaiXing {
    
    constructor(config: PaiXingConfig) {
        super(config);
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 双炸牌型", data);
        this.sort(data)
        let cardList = data.cardInfo.cardList;

        let cardStack = new CardStack({cards : cardList});

        let valueCount = 0;
        let valueList = cardStack.getValueMap();

        let byteToSize = this.getByteToSize();
        for(let value = 3; value <= 18; ++value) {
            let cardList = valueList[value];
            if(cardList && cardList.length > 0) {
                // 炸弹最小长度为3
                if(cardList.length < 3) {
                    return false;
                }

                if (!byteToSize[cardList[0].byte]) {
                    this.print("牌型校验 双炸牌型, 缺少牌值")
                    return false;
                }

                valueCount += 1;
            }
        }
            
        if(valueCount != 2) {
            return false;
        }

        data.cardInfo.cardByte = cardList[0].byte;
        return true;
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 双炸牌型", data);
        
        let bomb1Value = 0;
        let bomb2Value = 0;
        let bomb1Num = 0;
        let bomb2Num = 0;
        let targetBomb1Value = 0;
        let targetBomb2Value = 0;
        let targetBomb1Num = 0;
        let targetBomb2Num = 0;

        data.cardInfo.cardList.forEach(card => {
            if(bomb1Value == 0 || bomb1Value == card.value) {
                bomb1Value = card.value;
                bomb1Num += 1;
            }
            else {
                bomb2Value = card.value;
                bomb2Num += 1;
            }
        });

        data.cardInfoTaget.cardList.forEach(card => {
            if(targetBomb1Value == 0 || targetBomb1Value == card.value) {
                targetBomb1Value = card.value;
                targetBomb1Num += 1;
            }
            else {
                targetBomb2Value = card.value;
                targetBomb2Num += 1;
            }
        });

        // 比较炸弹大小
        let bomb1BiggerTime = 0;
        let bomb2BiggerTime = 0;
        if(bomb1Num > targetBomb1Num || (bomb1Num == targetBomb1Num && bomb1Value > targetBomb1Value)) {
            bomb1BiggerTime += 1;
        }
        if(bomb1Num > targetBomb2Num || (bomb1Num == targetBomb2Num && bomb1Value > targetBomb2Value)) {
            bomb1BiggerTime += 1;
        }
        if(bomb2Num > targetBomb1Num || (bomb2Num == targetBomb1Num && bomb2Value > targetBomb1Value)) {
            bomb2BiggerTime += 1;
        }
        if(bomb2Num > targetBomb2Num || (bomb2Num == targetBomb2Num && bomb2Value > targetBomb2Value)) {
            bomb2BiggerTime += 1;
        }

        if(bomb1BiggerTime + bomb2BiggerTime < 3) {
            return false;
        }

        return true;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 双炸牌型", data);

        let cardStack = data.srcCardStack;
        let cards = [];
        let srcCardList = cardStack.getCardList();
        let cardValueList = cardStack.getValueMap();

        let cardMapList = [];
        for(let value = 3; value <= 15; ++value) {
            if(cardValueList[value] && cardValueList[value].length >= 3) {
                cardMapList.push(cardValueList[value]);
            }
        }
        // 按照炸弹从小到大排序
        let byteToSize = this.getByteToSize();
        cardMapList.sort((cardMap1, cardMap2) => {
            if(cardMap1.length == cardMap2.length) {
                return byteToSize[cardMap1[0].byte] - byteToSize[cardMap2[0].byte];
            }
            return (cardMap1.length - cardMap2.length) * 100;
        })

        let targetBomb1Value = 0;
        let targetBomb2Value = 0;
        let targetBomb1Num = 0;
        let targetBomb2Num = 0;
        if(data.targetCardInfo && data.targetCardInfo.cardList) {
            data.targetCardInfo.cardList.forEach(card => {
                if(targetBomb1Value == 0 || targetBomb1Value == card.value) {
                    targetBomb1Value = card.value;
                    targetBomb1Num += 1;
                }
                else {
                    targetBomb2Value = card.value;
                    targetBomb2Num += 1;
                }
            });
        }

        // 找到第一个大于两个的
        for(let index = 0; index < cardMapList.length; ++index){
            let cardMap = cardMapList[index];
            if(cardMap.length > targetBomb1Num || (
                cardMap.length == targetBomb1Num && 
                cardMap[0].value > targetBomb1Value
            )) {
                if(cardMap.length > targetBomb2Num || (
                    cardMap.length == targetBomb2Num && 
                    cardMap[0].value > targetBomb2Value
                )) {
                    cardMapList.splice(index, 1);
                    cards = cards.concat(cardMap);
                    break;
                }
            }
        }

        let cardLength = cards.length;
        // 没找到
        if(cardLength <= 0) {
            return null;
        }

        // 找到第一个大于至少两个的
        for(let index = 0; index < cardMapList.length; ++index){
            let cardMap = cardMapList[index];
            if((cardMap.length > targetBomb1Num || (
                cardMap.length == targetBomb1Num && 
                cardMap[0].value > targetBomb1Value)
            ) || 
            (cardMap.length > targetBomb2Num || (
                cardMap.length == targetBomb2Num && 
                cardMap[0].value > targetBomb2Value
            ))) {
                cards = cards.concat(cardMap);
                break;
            }
        }
        // 没找到
        if(cardLength == cards.length) {
            return;
        }

        let cardInfo: GameAiCardInfo = {
            cardList: cards,
            cardByte: cards[0].byte,
            cardType: this.config.uniqueId,
        }

        this.print("牌型查找 双炸牌型 查找成功", cardInfo);
        return cardInfo;
    }
}