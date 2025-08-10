/**
 * Name = PaiXingTongZhang
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXingTongZhang.ts
 * Time = Tue Jul 23 2024 17:41:15 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../../utils/Utils";
import { AiManager } from "../AiManager";
import { Card } from "../Card";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXing } from "./PaiXing";

// 寻找手牌中的同张
export class PaiXingTongZhang extends PaiXing {
    protected _minNum: number = 0; // 最短数量
    protected _maxNum: number = 0; // 最长数量

    constructor(config: PaiXingConfig, minNum: number, maxNum: number) {
        super(config);
        this._minNum = minNum;
        this._maxNum = maxNum;
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 同张牌型",this._minNum, data)
        let [outCardList, invalidCardList] = this.getValidCard(data.cardInfo.cardList);
        let totalList = data.cardInfo.cardList;

        let enableLaiZi = this.config.enableLaiZi;
        if (enableLaiZi != 1 && outCardList.length != data.cardInfo.cardList.length) {
            return false;
        }

        if (enableLaiZi == 1 && (outCardList.length + invalidCardList.length) != data.cardInfo.cardList.length) {
            return false;
        }

        let cardByte = 0;
        if (enableLaiZi != 1) {
            let value = outCardList[0].value;
            if (outCardList.length < this._minNum || outCardList.length > this._maxNum) {
                return false;
            }

            for (let i = 0; i < outCardList.length; i++) {
                if (outCardList[i].value != value) {
                    return false;
                }
            }
            cardByte = outCardList[0].byte;
        } else {
            for (let i = 0; i < invalidCardList.length; i++) {
                if (!AiManager.getInstance().isLaiZi(invalidCardList[i])) {
                    return false;
                }
            }

            if (outCardList.length + invalidCardList.length < this._minNum || outCardList.length + invalidCardList.length > this._maxNum) {
                return false;
            }

            // 先对outCardList进行牌值降序排序
            outCardList.sort((a, b) => {
                return b.value - a.value;
            })

            this.print("牌型校验 同张 outCardList", outCardList)

            // 首先找到outCardList中的第一张非癞子牌做为原生牌
            let value: number = null;
            let targetCard: GameAiCard = null;
            for (let i = 0; i < outCardList.length; i++) {
                if (!AiManager.getInstance().isLaiZi(outCardList[i])) {
                    value = outCardList[i].value;
                    cardByte = outCardList[i].byte;
                    targetCard = outCardList[i];
                    break;
                }
            }

            // 如果都是癞子牌，则取牌点最大的牌做为原生牌
            if (value == null) {
                targetCard = outCardList[0]
			    value = outCardList[0].value
			    cardByte = outCardList[0].byte
            }

            for (let i = 0; i < totalList.length; i++) {
                if (AiManager.getInstance().isLaiZi(totalList[i])) {
                    if (!AiManager.getInstance().isTargetLaizi(totalList[i], targetCard)) {
                        return false;
                    }
                } else {
                    if (value != totalList[i].value) {
                        return false;
                    }
                }
            }
        }

        data.cardInfo.args = this.config.sortRule[0].args;
        data.cardInfo.byteToSize = this.getByteToSize();
        data.cardInfo.cardByte = cardByte;
        data.cardInfo.opData && data.cardInfo.opData.sort((a, b) => {
            return b - a;
        })
        
        this.print("牌型校验 同张牌型匹配成功", data)
        
        return true;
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
        if (outCardList.length == outCardListTarget.length) {
            let byteToSize = this.getByteToSize();
            this.print("牌型比较 同牌型", byteToSize[data.cardInfo.cardByte], byteToSize[data.cardInfoTaget.cardByte])
            return byteToSize[data.cardInfo.cardByte] > byteToSize[data.cardInfoTaget.cardByte];
        } else if (outCardList.length > outCardListTarget.length) {
            this.print("牌型比较 不同牌型", outCardList, outCardListTarget);
            return true;
        }
        return false;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 同张牌型",this._minNum, data);
        let laisziList = [];
        let [outCardList, invalidCardList] = this.getValidCard(data.srcCardStack.getCardList());
        let queue = 0;
        if (data.queue) {
            queue = data.queue;
        }
        let length = null;
        if (data.targetCardInfo && data.targetCardInfo.cardList) {
            length = data.targetCardInfo.cardList.length;
        }
        let cardByte = null;
        if (data.targetCardInfo) {
            cardByte = data.targetCardInfo.cardByte;
        }
        let outCardStack = Card.getCardStackFromCards(outCardList);
        let invalidCardStack = Card.getCardStackFromCards(invalidCardList);
        let targetLength = length || this._minNum;
        let returnList = [];
        let tempMap: {[key: number]: GameAiCard[]} = outCardStack.getValueMap();
        let temp: {[key: number]: GameAiCard[]} = Utils.clone(tempMap);
        let map: GameAiCard[][] = [];
        let byteToSize = this.getByteToSize();
        for (let key in temp) {
            let cards = temp[key];
            cards.sort((a, b) => {
                if (byteToSize[a.byte] == byteToSize[b.byte]) {
                    return b.color - a.color; // 花色降序
                } else {
                    return byteToSize[b.byte] - byteToSize[a.byte]; // 大到小
                }
            });
            map.push(cards);
        }

        map.sort((a, b) => {
            return byteToSize[b[0].byte] - byteToSize[a[0].byte] // 大到小
        });

        this.print("牌型查找 同张牌型 map", map);

        // 对map中的元素排序，优先使用非癞子牌
        if (this.config.enableLaiZi == 1) {
            map.forEach((value, index, array) => {
                value.sort((a, b) => {
                    return a.flag - b.flag;
                })
            });
        }

        // let laiziList = AiManager.getInstance().getLaiZiList(invalidCardList);//只可做癞子牌的癞子
        // let exLaiZiList = AiManager.getInstance().getLaiZiList(outCardList);//可以做原生牌或者癞子牌的癞子
        if (this.config.enableLaiZi != 1) {
            if (length) {
                if (length < this._minNum || length > this._maxNum) {
                    this.print("牌型查找 同张牌型 长度不符合要求", length);
                    return null;
                }
            }

            if (length && outCardList.length < length) {
                this.print("牌型查找 同张牌型 数量不符合", outCardList.length, length);
                return null;
            }

            if (outCardList.length < this._maxNum) {
                this.print("牌型查找 同张牌型 数量不符合", outCardList.length, this._maxNum);
                return null;
            }
        }

        let max = -1;
        map.forEach((value, index, array) => {
            if ((index + 1) >= max) {
                max = (index + 1);
            }
        });

        // 不用癞子的牌型直接走这里
        if (this.config.enableLaiZi != 1) {
            if (queue == 0) {
                for (let i = max; i >= 1; i--) {
                    if (map[i-1] && map[i-1].length != 0) {
                        let isBigger = true;
                        if (cardByte && byteToSize[cardByte] >= byteToSize[map[i-1][0].byte]) {
                            isBigger = false;
                        }
    
                        if (map[i-1].length >= targetLength && isBigger) {
                            for (let j = 1; j <= targetLength; j++) {
                                returnList.push(map[i-1][j-1]);
                            }
                            break;
                        }
                    }
                }
            } else {
                for (let i = 1; i <= max; i++) {
                    if (map[i-1] && map[i-1].length != 0) {
                        let isBigger = true;
                        if (cardByte && byteToSize[cardByte] >= byteToSize[map[i-1][0].byte]) {
                            isBigger = false;
                        }
    
                        if (map[i-1].length >= targetLength && isBigger) {
                            for (let j = 1; j <= targetLength; j++) {
                                returnList.push(map[i-1][j-1]);
                            }
                            break;
                        }
                    }
                }
            }
        }

        //再去找补癞子的牌型
        if (returnList.length == 0 && this.config.enableLaiZi == 1) {
            // 待实现
        }

        this.print("牌型查找 同张牌型 returnList", returnList);
        if (returnList.length > 0 && returnList.length == this._minNum) {
            
            returnList.sort(function(a, b) {
                return b.byte - a.byte;
            });

            let cardInfo: GameAiCardInfo = {
                cardList: returnList,
                cardByte: returnList[0].byte,
                cardType: this.config.uniqueId,
            };
            this.print("牌型查找 同张牌型 找到成功", cardInfo);
            return cardInfo;
        }

        return null;
    }
}