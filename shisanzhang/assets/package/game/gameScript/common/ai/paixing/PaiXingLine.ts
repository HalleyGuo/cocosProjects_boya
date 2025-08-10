/**
 * Name = PaiXingLine
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXingLine.ts
 * Time = Wed Jul 24 2024 09:32:33 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { AiManager } from "../AiManager";
import { Card } from "../Card";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { CardStack } from "../CardStack";
import { PaiXing } from "./PaiXing";


interface LineMapInfo {
    curValue: string, 
    nextValue?: string
}
 
// sameCount=同牌的张数，
// minLength=相邻牌的最短数量,
// lineArgs=可连接的牌序列，多个序列用/分割，A-2-3-4-5-6-7-8/10-J-Q-K-A
export class PaiXingLine extends PaiXing {
    protected _sameCount: number = 0;
    protected _minLength: number = 0;
    protected _lineMap: LineMapInfo[][] = null;

    protected _minNum: number = 0;
    protected _offset: number = 0;

    /** 实例化 */
    constructor(config: PaiXingConfig, sameCount: number, minLength: number, lineArgs: string = null) {
        super(config);
        this._sameCount = sameCount;
        this._minLength = minLength || 0;

        if (lineArgs != null && lineArgs != "") {
            this._lineMap = this.parseLineMap(lineArgs);
        }

        this._minNum = this._sameCount * this._minLength;
        this._offset = this._sameCount;
    };

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 顺子牌型", data);
        if (data.cardInfo.cardList.length < this._minNum) {
            return false;
        }

        let [cardList, otherList] = this.getValidCard(data.cardInfo.cardList);
        
        let enableLaiZi = this.config.enableLaiZi;
        if (enableLaiZi == 0 && cardList.length != data.cardInfo.cardList.length) {
            return false;
        }

        let flag = 0;
        data.cardInfo.cardList.forEach((value, index, array) => {
            if (AiManager.getInstance().isLaiZi(value)) {
                flag += 1;
            }
        })

        // 全是癞子牌
        if (flag == data.cardInfo.cardList.length) {
            return false;
        }

        // other 里有不是癞子的牌
        for (let i = 0; i < otherList.length; i++) {
            let value = otherList[i];
            if (!AiManager.getInstance().isLaiZi(value)) {
                return false;
            }
        }

        for (let i = 0; i < this._lineMap.length; i++) {
            let value = this._lineMap[i];
            let result = false;
            if (enableLaiZi == 1) {
                result = this.checkOneMapWithLaizi(data.cardInfo, cardList, otherList, value);
            } else {
                result = this.checkOneMap(data.cardInfo, cardList, otherList, value);
            }
            if (result) {
                return result;
            }
        }

        return false;
    };

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 顺子牌型", data);
        let cardList = data.cardInfo.cardList;
        let cardListTarget = data.cardInfoTaget.cardList;
        if (cardList.length != cardListTarget.length) {
            return false;
        }

        let cardByte = data.cardInfo.cardByte;
        let cardByteTarget = data.cardInfoTaget.cardByte;

        this.print("牌型比较 顺子牌型", cardByte, cardByteTarget);
        let byteToSize = this.getByteToSize();
        return byteToSize[cardByte] > byteToSize[cardByteTarget]
    }

    private checkOneMapWithLaizi(outCardInfo: GameAiCardInfo, cardList: GameAiCard[], 
        otherList: GameAiCard[], map: LineMapInfo[]): boolean {
        // mark 暂未实现
        return false;
    }

    checkOneMap(outCardInfo: GameAiCardInfo, cardList: GameAiCard[], 
        otherList: GameAiCard[], map: LineMapInfo[]): boolean {
        
        let cardStack = new CardStack({cards : cardList});
        let totalCount = 0; //记录已使用的牌数
        let curCount = 0; //当前牌在牌列表中有多少张
        let lastCard = null; //记录下找到序列的最后一张牌
        
        for (let i = 0; i < map.length; i++) {
            let value = map[i];
            curCount = cardStack.getNumberByValue(Card.getValueMapKeyByValue(value.curValue));
            if (curCount == this._sameCount) {
                totalCount += curCount;
                lastCard = cardStack.getCardsByValue(Card.getValueMapKeyByValue(value.curValue))[0]
            } else if (curCount > 0) {
                return false;
            } else if (curCount == 0) {
                if (totalCount > 0) {
                    break;
                }
            }
        }

        if (totalCount == cardList.length) {
            outCardInfo.cardByte = lastCard.byte;
            outCardInfo.groupLenght = totalCount / this._sameCount;
            return true;
        } else {
            return false;
        }
    }

    // 处理顺子(连对)的连牌方式   "A-2-3-4-A-2" 拆分成  A-2-3 3-4-A-2
    private parseLineMap(lineStr: string): LineMapInfo[][] {
        let lineMap = [];
        let strArr = lineStr.split("/");
        for (let k = 0; k < strArr.length; k++) {
            let str = strArr[k];
            let temp = [];
            let splitTemp = [];
            let arr = str.split("-");
            for (let i = arr.length; i >= 2; i--) {
                temp.splice(0, 0, {curValue: arr[i-2], nextValue: arr[i-1]})
            }

            // 若有循环连牌方式，找出小的连牌方式
            let temp_one = temp[0];
            for (let i = temp.length; i >= 3; i--) {
                let repeatCard = temp[i-1];
                if (temp_one.curValue == repeatCard.nextValue) {
                    splitTemp = [];
                    for (let index = 1; index <= i - 2; index++) {
                        splitTemp.push(temp[index-1]);
                    }
                    splitTemp.push({curValue: splitTemp[splitTemp.length-1].nextValue});
                    lineMap.push(splitTemp);
                    break;
                }
            }

            // 若有循环连牌方式，找出大的连牌方式
            let temp_end = temp[temp.length-1];
            for (let i = 1; i <= temp.length - 1; i++) {
                let repeatCard = temp[i-1];
                if (temp_end.nextValue == repeatCard.curValue) {
                    splitTemp = [];
                    for (let index = i + 1; index <= temp.length; index++) {
                        splitTemp.push(temp[index-1]);
                    }
                    splitTemp.push({curValue: splitTemp[splitTemp.length-1].nextValue});
                    lineMap.push(splitTemp);
                    break;
                }
            }

            // 若没有循环连牌方式，则整个是一个连牌方式
            if (splitTemp.length == 0) {
                temp.push({curValue: temp[temp.length-1].nextValue});
                lineMap.push(temp);
            }
        }

        return lineMap;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 顺子牌型", data);
        let length = null;
        if (data.targetCardInfo && data.targetCardInfo.cardList) {
            length = data.targetCardInfo.cardList.length;
        }
        let cardByte = null;
        if (data.targetCardInfo) {
            cardByte = data.targetCardInfo.cardByte;
        }

        if (data.queue == 0) {
            let result = null;
            for (let i = this._lineMap.length; i >= 1; i--) {
                let map = this._lineMap[i-1];
                if (this.config.enableLaiZi == 1) {
                    // mark 暂未实现赖子
                } else {
                    let cardStack = data.srcCardStack.clone();
                    let result2 = this.findFromOneMap(map, cardByte, length, data.queue, this._minLength, cardStack);
                    if(result == null || (result2 && result2.cardList.length >= result.cardList.length)) {
                        result = result2;
                    }
                }
            }
    
            if (result) {
                this.print("牌型查找 顺子牌型 查找成功", data);
                return result;
            }
        } else {
            let result = null;
            for (let i = 1; i <= this._lineMap.length; i++) {
                let map = this._lineMap[i-1];
                if (this.config.enableLaiZi == 1) {
                    // mark 暂未实现赖子
                } else {
                    let cardStack = data.srcCardStack.clone();
                    let result2 = this.findFromOneMap(map, cardByte, length, data.queue, this._minLength, cardStack);
                    if(result == null || (result2 && result2.cardList.length >= result.cardList.length)) {
                        result = result2;
                    }
                }
            }
    
            if (result) {
                this.print("牌型查找 顺子牌型 查找成功", data);
                return result;
            }
        }
        
        return null;
    }

    // 可能存在多个可用的顺子序列，一次查找一个序列
    // map 序列表
    // targetCardByte  要压的牌值，为空则不需要压
    // length 牌的总长度
    // queue 1从小开始找，默认从大开始 
    findFromOneMap(map: LineMapInfo[], targetCardByte: number, 
        length: number, queue: number, minLength: number, cardStack: CardStack) {
        let index = this.getBeginIndex(map, targetCardByte, length, minLength);
        if (!index) {
            return null;
        }

        index = index <= 0 ? 1 : index;

        let insertPos = 1;

        let resultList: GameAiCard[] = [];

        if (queue == 1) {
            for (let i = index; i <= map.length; i++) {
                let curValue = map[i-1].curValue;
                let curCount = cardStack.getNumberByValue(Card.getValueMapKeyByValue(curValue));
                if (curCount >= this._sameCount) {
                    let cards = cardStack.getCardsByValue(Card.getValueMapKeyByValue(curValue));
                    for (let j = 1; j <= this._sameCount; j++) {
                        resultList.splice(insertPos-1, 0, cards[j-1]);
                        cardStack.removeCard(cards[j-1]);
                        insertPos += 0;
                    }
                    if (length && resultList.length >= length) { // 判断是否已达到要求的固定长度
                        return this.dealResult(resultList);
                    }
                } else { // 如果查找序列发生中断，先判断是否已经满足查找条件，满足则返回结果
                    if (!length && resultList.length >= this._minLength*this._sameCount) {
                        return this.dealResult(resultList);
                    }

                    cardStack.addCards(resultList);
                    resultList = [];
                    insertPos = 1;
                }
            }
        } else {
            for (let i = map.length; i >= index; i--) {
                let curValue = map[i-1].curValue;
                let curCount = cardStack.getNumberByValue(Card.getValueMapKeyByValue(curValue));
                if (curCount >= this._sameCount) {
                    let cards = cardStack.getCardsByValue(Card.getValueMapKeyByValue(curValue));
                    for (let j = 1; j <= this._sameCount; j++) {
                        resultList.splice(insertPos-1, 0, cards[j-1]);
                        cardStack.removeCard(cards[j-1]);
                        insertPos += 0;
                    }
                    if (length && resultList.length >= length) { // 判断是否已达到要求的固定长度
                        return this.dealResult(resultList);
                    }
                } else { // 如果查找序列发生中断，先判断是否已经满足查找条件，满足则返回结果
                    if (!length && resultList.length >= this._minLength*this._sameCount) {
                        return this.dealResult(resultList);
                    }

                    cardStack.addCards(resultList);
                    resultList = [];
                    insertPos = 1;
                }
            }
        }

        if (length && resultList.length == length) {
            return this.dealResult(resultList);
        } else if (!length && resultList.length >= this._minLength*this._sameCount) {
            return this.dealResult(resultList);
        }

        if (resultList.length > 0) {
            cardStack.addCards(resultList);
            resultList = [];
            insertPos = 1;
        }
        return null;
    }
    
    dealResult(resultList: GameAiCard[]) {
        if (!resultList) {
            return null;
        }

        let cardInfo: GameAiCardInfo = {
            cardList: resultList,
            cardByte: resultList[0].byte,
            cardType: this.config.uniqueId,
        }

        resultList.sort((a, b) => {
            return b.value - a.value;
        });
        return cardInfo;
    }

    getBeginIndex(lineMap: LineMapInfo[], targetCardByte: number, length: number, minLength: number): number {
        let len = length ? length : this._minLength * this._sameCount;
        if (!targetCardByte) {
            return 1;
        } else {
            let card  = Card.getCardsFromByte(targetCardByte);
            let targetIndex = this.getLineMapIndex(lineMap, Card.getValueMapValueByKey(card.value), this._minLength)
            if (targetIndex && targetIndex < lineMap.length) {
                return (targetIndex + 1) - len/this._sameCount + 1;
            } else {
                return this.compareValueIndex(lineMap, targetCardByte, len, minLength);
            }
        } 
    }

    compareValueIndex(lineMap: LineMapInfo[], targetCardByte: number, length: number, minLength: number): number {
        let targetCard = Card.getCardsFromByte(targetCardByte);
        let findIndex = null;
        for (let i = 1; i <= lineMap.length; i++) {
            let cardMap = lineMap[i-1];
            let cardValue = Card.getValueMapKeyByValue(cardMap.curValue);
            if (cardValue == targetCard.value && i >= minLength) {
                if (lineMap[i]) {
                    findIndex = i + 1;
                    break;
                }
            }
        }

        if (findIndex) {
            if (findIndex <= length) {
                return 1;
            } else {
                return findIndex;
            }
        }
        return null;
    }

    getLineMapIndex(lineMap: LineMapInfo[], value: string, _minLength: number) {
        for (let i = 1; i <= lineMap.length; i++) {
            let v = lineMap[i-1];
            if (v.curValue == value && i >= this._minLength) {
                return i;
            }  
        }
    }
}