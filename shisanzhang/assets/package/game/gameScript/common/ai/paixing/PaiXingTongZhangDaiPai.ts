/**
 * Name = PaiXingTongZhang
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXingTongZhang.ts
 * Time = Tue Jul 23 2024 17:41:15 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Card } from "../Card";
import { GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXing } from "./PaiXing";
import { PaiXingTongZhang } from "./PaiXingTongZhang";

// 寻找手牌中的同张
export class PaiXingTongZhangDaiPai extends PaiXing {
    protected _sameCount: number = 0; // 最短数量
    protected _carryCount: number = 0; // 最长数量
    protected _minNum: number = 0; // 最短数量
    protected _mainType: PaiXingTongZhang = null; // 主类型
    

    constructor(config: PaiXingConfig, sameCount: number, carryCount: number) {
        super(config);
        this._sameCount = sameCount;
        this._carryCount = carryCount;
        this._minNum = this._sameCount + this._carryCount;
        this._mainType = new PaiXingTongZhang(config, sameCount, sameCount);
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 同张牌型",this._minNum, data)
        this.sort({cardInfo: data.cardInfo, ruleDao: data.ruleDao})
        let totalList = data.cardInfo.cardList;

        if(totalList.length != this._minNum) {
            return;
        }

        // 找主牌型
        let findData = {
            ruleDao: data.ruleDao,
            srcCardStack: Card.getCardStackFromCards(totalList)
        }
        let mainCards = this._mainType.find(findData);
        if(mainCards) {
            findData.srcCardStack.removeCards(mainCards.cardList);
            let subCards = findData.srcCardStack.getCardList(true);
            let isSame = false;
            subCards.forEach(card => {
                if(card.value == mainCards.cardList[0].value) {
                    isSame = true;
                }
            })


            data.cardInfo.args = this.config.sortRule[0].args;
            data.cardInfo.byteToSize = this.getByteToSize();
            data.cardInfo.cardByte = mainCards.cardList[0].byte;
            return !isSame;
        }

        return false;
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 同张牌型",this._minNum, data);

        let dataSort: GameAiCardCheckInfo = {
            cardInfo: data.cardInfo,
            ruleDao: data.ruleDao,
        }
        let dataSortTarget: GameAiCardCheckInfo = {
            cardInfo: data.cardInfoTaget,
            ruleDao: data.ruleDao,
        }
        this.sort(dataSort);
        this.sort(dataSortTarget);
        let outCardList = data.cardInfo.cardList;
        let outCardListTarget = data.cardInfoTaget.cardList;
        if(outCardList.length == outCardListTarget.length) {
            let byteToSize = this.getByteToSize();
            this.print("牌型比较 同牌型", byteToSize[data.cardInfo.cardByte], byteToSize[data.cardInfoTaget.cardByte])
            return byteToSize[data.cardInfo.cardByte] > byteToSize[data.cardInfoTaget.cardByte];
        }
        return false;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 同张牌型",this._minNum, data);
        let srcCardStack = Card.getCardStackFromCards(data.srcCardStack.getCardList());
        this.sort({cardInfo: {cardList: data.srcCardStack.getCardList(true)}, ruleDao: this.config.sortRule})
        // 先寻找主牌型对应的牌组
        let targetCardInfo = data.targetCardInfo
        if(targetCardInfo){
            let targetCardData = {
                ruleDao: this.config.sortRule, 
                srcCardStack: Card.getCardStackFromCards(targetCardInfo.cardList)
            }
            let targetmainInfo = this._mainType.find(targetCardData)
            if(targetmainInfo) {
                data.targetCardInfo = targetmainInfo
            }
        }

        let mainCards = this._mainType.find(data)
        if(mainCards) {
            // 副牌从小到大
            srcCardStack.removeCards(mainCards.cardList)
            let subCards = {cardList: srcCardStack.getCardList()}
            this.sortBySingleCardSize({cardInfo: {cardList: subCards.cardList}, ruleDao: null})

            let subCardList = []
            let mainCardValue = mainCards.cardList[0].value
            for(let i = subCards.cardList.length - 1; i >= 0; --i) {
                if(subCards.cardList[i].value != mainCardValue && srcCardStack.getNumberByValue(subCards.cardList[i].value) >= this._carryCount) { 
                    subCardList.push(subCards.cardList.splice(i, 1)[0])
                }
                if(subCardList.length == this._carryCount) {
                    break
                }
            }

            if(subCardList.length != this._carryCount) { 
                return
            } 

            for(let i = subCardList.length - 1; i >= 0; --i) {
                mainCards.cardList.push(subCardList[i])
            }

            return {
                cardList: mainCards.cardList, 
                cardByte: mainCards.cardList[0].byte, 
                cardType: this.config.uniqueId
            }
        }
    }
}