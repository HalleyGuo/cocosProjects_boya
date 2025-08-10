/**
 * Name = PaiXingSameColor
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXingSameColor.ts
 * Time = Wed Jul 24 2024 09:32:33 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Card } from "../Card";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { CardStack } from "../CardStack";
import { PaiXingLine } from "./PaiXingLine";
 
interface LineMapInfo {
    curValue: string, 
    nextValue?: string
}
// sameCount=同牌的张数，
// minLength=相邻牌的最短数量,
// lineArgs=可连接的牌序列，多个序列用/分割，A-2-3-4-5-6-7-8/10-J-Q-K-A
export class PaiXingLineSameColor extends PaiXingLine {
    // protected _minLength: number = 0;

    // protected _minNum: number = 0;

    /** 实例化 */
    constructor(config: PaiXingConfig, minNum: number, sameCount: number) {
        super(config, sameCount, minNum, config.typeRule.args[1]);
        // this._minNum = minNum;
    };


    //找到value在序列中的位置
    getLineMapIndex(lineMap: LineMapInfo[],value,minLength) {
        for(let i in lineMap){
            let v = lineMap[i];
            if(v.curValue == value && i >= minLength) { 
                return Number(i)
            }
        }
    }
    
    compareValueIndex(lineMap: LineMapInfo[], targetCardByte, length, minLength) {
        let targetCard = Card.getCardsFromByte(targetCardByte)
        let findIndex: number = 0
        for(let i in lineMap){
            let cardMap = lineMap[i]
            let cardValue = Card.getValueMapKeyByValue(cardMap.curValue)
            if(cardValue == targetCard.value && i >= minLength) {
                findIndex  =  Number(i);
                break
            }
        }
        if(findIndex) {
            if(findIndex <= length) {
                return 1
            } else {
                return findIndex
            }
        }
        return
    }
    
    //-找到序列大于targetCardByte的起始下标
    getBeginIndex(lineMap: LineMapInfo[],targetCardByte, length, minLength) {
        let length2 = length ? length : this._minNum;
        if(!targetCardByte) { 
            return 1
        } else {
            let card = Card.getCardsFromByte(targetCardByte)
            let targetIndex = this.getLineMapIndex(lineMap,Card.getValueMapValueByKey(card.value),this._minLength)
            if(targetIndex && targetIndex <= lineMap.length) {
                return (targetIndex + 1) - length2/this._sameCount;
            } else {
                return this.compareValueIndex(lineMap, targetCardByte, length2, minLength)
            }
        }
    }
    
    //统一处理返回结果
    dealResult(resultList) {
        if(!resultList) { 
            return
        }
        
        return {
            cardList: resultList,
            cardByte: resultList[0].byte,
            cardType: this.config.uniqueId,
        }
    }
    
    
    
    checkOneMap(outCardInfo: GameAiCardInfo, cardList: GameAiCard[], 
        otherList: GameAiCard[], map: LineMapInfo[]) {////检查一个序列里是否有满足的
    
        let cardStack = new CardStack({cards : cardList});
    
        let totalCount = 0 //-记录已使用的牌数
        let curCount = 0   //当前牌在牌列表中有多少张
        let lastCard = null  //记录下找到序列的最后一张牌
    
        for(let v of map){ 
            curCount = cardStack.getNumberByValue(Card.getValueMapKeyByValue(v.curValue));
            if(curCount == this._sameCount) { 
                totalCount = totalCount + curCount
                let curCard = cardStack.getCardsByValue(Card.getValueMapKeyByValue(v.curValue))[0]
                if(lastCard) {  //记录上一张的牌
                    if(curCard.color != lastCard.color) {  //对比上一张和下一张花色是否相同
                        return false;
                    }
                }
                lastCard =  cardStack.getCardsByValue(Card.getValueMapKeyByValue(v.curValue))[0]
            } else if( curCount > 0) {
                return false
            } else if( curCount == 0) { 
                if(totalCount > 0) { 
                    break
                }
            }
        }
        if(totalCount == cardList.length) { 
            outCardInfo.cardByte = lastCard.byte;
            outCardInfo.groupLenght = totalCount / this._sameCount
            return true;
        } else {    
            return false
        }
    }
    
    
    check(data: GameAiCardCheckInfo) {
        if(!(data.cardInfo.cardList.length == this._minNum)) {
            return false
        }
        let [cardList, otherList] = this.getValidCard(data.cardInfo.cardList)
    
        if(cardList.length + otherList.length != this._sameCount * this._minLength) { 
            return false 
        }
    
        for(let map of this._lineMap){  //-可循环匹配多个顺子序列
            let result = this.checkOneMap(data.cardInfo, cardList, otherList, map);
            if(result) {
                return result
            }
        }
        return false
    }
    
    //-是否是相同花色
    isSameColor( resultList ) {
        let isSame= true;
        for(let k in resultList) {
            let v = resultList[k];
            let color = v.color;
            let nextCardIndex = (k + 1) >= resultList.length ? resultList.length : k + 1;
            let nextColor = resultList[nextCardIndex].color;
            if(color != nextColor) {
                isSame = false;
            }
        }
        return isSame
    }
    
    
    findFromOneMap(map: LineMapInfo[], targetCardByte: number, 
        length: number, queue: number, minLength: number, cardStack: CardStack) {
        let index = this.getBeginIndex(map, targetCardByte, length, minLength)
        if(!index) { 
            return
        }
        index = index<=0 ? 1 : index;
        let low = queue == 1 ? index : map.length;
        let up = queue == 1 ? map.length : index;
        let step = queue == 1 ? 1 : -1;
    
        let insertPosChange = queue == 1 ? 0 : 1;
        let insertPos = 0;
        let byteToSize = this.getByteToSize();
        
        for(let _i = low - 1; queue == 1 ? _i < up : _i > up; _i += step){
            for(let color=0; color <= 3; ++color){
                let resultList = []
                for(let i=_i; queue == 1 ? i < up : i > up; i += step){ 
                    let curValue = map[i].curValue
                    let curCount = cardStack.getNumberByByte(Card.getCardByteFromAttr(Number(curValue), color))  //得到每个牌值的手牌数量
                    if(curCount >= this._sameCount) { 
                        let cards = cardStack.getCardsByByte(Card.getCardByteFromAttr(Number(curValue), color))
                        for(let j=0;j < this._sameCount; ++j){ //找到的牌数量满足要求
                            resultList.splice(insertPos, 0, cards[j])
                            cardStack.removeCard(cards[j]);
                            insertPos = insertPos + insertPosChange
                        }
                        
                        if(length && resultList.length == length && length == this._minLength*this._sameCount) { //判断是否已达到要求的固定长度
                            let findCardInfo = this.dealResult(resultList)
                            if(!targetCardByte || byteToSize[findCardInfo.cardByte] > byteToSize[targetCardByte]) {
                                return findCardInfo
                            }
                        }
                    } else { //如果查找序列发生中断，先判断是否已经满足查找条件，满足则返回结果
                        if(!length && resultList.length == this._minLength*this._sameCount) {
                            let findCardInfo = this.dealResult(resultList)
                            if(!targetCardByte || byteToSize[findCardInfo.cardByte] > byteToSize[targetCardByte]) {
                                return findCardInfo
                            }
                        }
                        cardStack.addCards(resultList)
                        resultList = []
                        insertPos = 0
                        break
                    }
                }
                //已查找到序列终点，判断是否满足条件
                if(length && resultList.length == length) {
                    let findCardInfo = this.dealResult(resultList)
                    if(!targetCardByte || byteToSize[findCardInfo.cardByte] > byteToSize[targetCardByte]) {
                        return findCardInfo
                    }
                } else if( !length && resultList.length == this._minLength * this._sameCount) {
                    let findCardInfo = this.dealResult(resultList)
                    if(!targetCardByte || byteToSize[findCardInfo.cardByte] > byteToSize[targetCardByte]) {
                        return findCardInfo
                    }
                }
            }
        }
    }
    
    
    find(data: GameAiCardFindInfo): GameAiCardInfo {
        let cardStack = data.srcCardStack.clone();
        let length  = (data.targetCardInfo && data.targetCardInfo.cardList) ? data.targetCardInfo.cardList.length : 0;
        let cardByte = data.targetCardInfo ? data.targetCardInfo.cardByte : null
        let lineMapStart = 0
        let lineMapEnd = this._lineMap.length
        let step = 1
    
        for(let i=lineMapStart; i < lineMapEnd;  i += step){
            let map = this._lineMap[i];
            let result = this.findFromOneMap(map, cardByte, length, data.queue, this._minLength, cardStack);
            if(result) { 
                return result;
            }
        }
    }
}