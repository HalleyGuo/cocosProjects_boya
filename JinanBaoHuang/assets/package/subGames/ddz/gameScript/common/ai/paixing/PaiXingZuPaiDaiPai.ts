/**
 * Name = PaiXingZuPaiDaiPai
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXingZuPaiDaiPai.ts
 * Time = Tue Jul 23 2024 17:41:15 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Card } from "../Card";
import { GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXing } from "./PaiXing";
import { PaiXingLine } from "./PaiXingLine";
// 寻找手牌中的同张
export class PaiXingZuPaiDaiPai extends PaiXing {
    protected _minNum: number = 0; // 最短数量
    protected _offset: number = 0; // 步进
    protected _mainType: PaiXingLine = null; // 主类型
    protected _args = {
        sameCount: 0,
        minLength: 0,
        lineArgs: "",
        carryCount: 0,
        isCarrySame: true
    }; // 参数

    constructor(config: PaiXingConfig, sameCount, minLength, carryCount, lineArgs, isCarrySame = true) {
        super(config);
        this._args.sameCount = sameCount;
        this._args.minLength = minLength;
        this._args.carryCount = carryCount;
        this._args.lineArgs = lineArgs;
        this._args.isCarrySame = isCarrySame;
        this._minNum = (this._args.sameCount + this._args.carryCount) * this._args.minLength;
        this._mainType = new PaiXingLine(config, this._args.sameCount, this._args.minLength, this._args.lineArgs);

        this._offset = this._args.sameCount + this._args.carryCount;
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 同张牌型",this._minNum, data)
        this.sort({cardInfo: data.cardInfo, ruleDao: data.ruleDao})
        let totalList = data.cardInfo.cardList;
        let size = totalList.length;
        if(!(size > 0 && (size / this._offset) >= this._args.minLength) && (size % this._offset == 0)) {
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

            if(subCards.length + mainCards.cardList.length != this._minNum) {
                return false;
            }


            data.cardInfo.args = this.config.sortRule[0].args;
            data.cardInfo.byteToSize = this.getByteToSize();
            data.cardInfo.cardByte = mainCards.cardList[0].byte;

            if(this._args.isCarrySame) {
                let valueMap = findData.srcCardStack.getValueMap();
                for(let key in valueMap) {
                    let cardList = valueMap[key]
                    if(cardList.length != 2) {
                        return false;
                    }
                }
            }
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
        data.targetCardInfo = targetCardInfo
        if(mainCards) {
            // 副牌从小到大
            srcCardStack.removeCards(mainCards.cardList)
            let subCards = {cardList: srcCardStack.getCardList()}
            this.sortBySingleCardSize({cardInfo: {cardList: subCards.cardList}, ruleDao: null})

            let subCardList = []
            let mainCardValue = mainCards.cardList[0].value;
            for(let i = subCards.cardList.length - 1; i >= 0; --i) {
                if(subCards.cardList[i].value != mainCardValue) {
                    if(this._args.isCarrySame)  {
                        let valueCount = srcCardStack.getNumberByValue(subCards.cardList[i].value);
                        if(valueCount < 2) {
                            continue;
                        }
                    }
                    subCardList.push(subCards.cardList.splice(i, 1)[0])
                    if(this._args.isCarrySame) {
                        --i;
                        subCardList.push(subCards.cardList.splice(i, 1)[0])

                    }
                }
                if(subCardList.length + mainCards.cardList.length == this._minNum) {
                    break
                }
            }

            for(let i = subCardList.length - 1; i >= 0; --i) {
                mainCards.cardList.push(subCardList[i])
            }

            if(mainCards.cardList.length != this._minNum) { 
                return
            } 

            return {
                cardList: mainCards.cardList, 
                cardByte: mainCards.cardList[0].byte, 
                cardType: this.config.uniqueId
            }
        }
    }
    

    /*[[
        寻找某个合适的最大主牌型
        data数据格式
        { 
            ruleDao 
            srcCardStack
        }
    ]]
        */
    _findRightMainType(mainType, data) {
        // 333 444 555 6 找出 444 555
        let leftSubCards = []
        while(true) {
            let ret = mainType.find(data)
            if(ret) {
                let srcCardStackClone = Card.getCardStackFromCards(ret.cardList);
                srcCardStackClone.removeCards(ret.cardList)
                let left = srcCardStackClone.getCardList()
                if(left && left.length >= (ret.cardList.length / self._args.sameCount) * self._args.carryCount) {
                    // 符合组牌规则
                    return ret
                } else {
                    // 存副牌
                    if(left && left.length > 0) {
                        left.forEach(v => {
                            leftSubCards.push(v);
                        })
                    }
                    
                    // 符合组牌规则
                    if(leftSubCards.length >= (ret.cardList.length / self._args.sameCount) * self._args.carryCount) {
                        return ret
                    } 

                    // 减少主牌型组数
                    if((ret.cardList.length / self._args.sameCount) <= self._args.minLength) {
                        break
                    }
                    for(let i = 0; i < self._args.sameCount; ++i) {
                        leftSubCards.push(ret.cardList.splice(0, 1)[0])
                    }

                    srcCardStackClone = Card.getCardStackFromCards(ret.cardList)
                }
            } else {
                this.print("牌型查找 找不到主牌型");
                break
            }
        } 
    }
}