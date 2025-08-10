/**
 * Name = PaiXing
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing.ts
 * Time = Fri Jul 19 2024 16:17:40 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Logger } from "../../../../../../../utils/Logger";
import { DDZConstant } from "../../DDZConstant";
import { AiManager } from "../AiManager";
import { Card } from "../Card";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, GameAiCardSortLogicInfo, PaiXingConfig } from "../CardConfig";

 
export class PaiXing {
    public config: PaiXingConfig;

    constructor(config: PaiXingConfig) {
        this.config = config;
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验未实现", data);
        return false;
    };

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较未实现", data);
        return false;
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找未实现", data);
        return null;
    }

    private _byteToSize: {[key: number]: number} = null;
    private _sizeToByte: {valueList: {[key: number]: number[]}, maxSize: number, minSize: number} = null;
    private _isSizeDirty: boolean = true;

    getByteToSize(): {[key: number]: number} {
        if (this._byteToSize != null && !this.isSizeDirty()) {
            return this._byteToSize;
        }
        this.updateSizeInfo();
        return this._byteToSize;
    }

    getSizeToByte(): {valueList: {[key: number]: number[]}, maxSize: number, minSize: number} {
        if (this._sizeToByte != null && !this.isSizeDirty()) {
            return this._sizeToByte;
        }
        this.updateSizeInfo();
        return this._sizeToByte;
    }

    sort(data: GameAiCardCheckInfo) {
        if (this.isSizeDirty()) {
            this.updateSizeInfo();
        }
        let byteToSize = data.cardInfo.byteToSize;
        let byteToSizeSelf = this.getByteToSize();
        if (byteToSizeSelf != byteToSize) {
            data.cardInfo.cardList.sort((c1, c2) => {
                let s1 = byteToSizeSelf[c1.byte];
                let s2 = byteToSizeSelf[c2.byte];
                if (s1 == s2) {
                    return Card.getNormalByte(c2) - Card.getNormalByte(c1);
                } 
                return s2 - s1;
            });  
        }
        data.cardInfo.byteToSize = byteToSizeSelf;
        data.cardInfo.args = this.config.sortRule[0].args; // mark
    }

    updateSizeInfo() {
        if (this.config.sortRule && this.config.sortRule.length > 0) {
            let data: GameAiCardSortLogicInfo = {
                rule: this.config.sortRule
            }
            this._byteToSize = AiManager.getInstance().getLogicValue(data);
        }

        if (this._byteToSize) {
            let sizeToByte: {[key: number]: number[]} = {};
            let maxSize = Number.MIN_VALUE;
            let minSize = Number.MAX_VALUE;
            for (let key in this._byteToSize) {
                if (sizeToByte[key] != null) {
                    sizeToByte[key].push(Number(key));
                }else{
                    sizeToByte[key] = [Number(key)];
                }
                
                let value = this._byteToSize[key];
                if (value > maxSize) {
                    maxSize = value;
                }
                if (value < minSize) {
                    minSize = value;
                }
            }

            this._sizeToByte = {
                maxSize: maxSize,
                minSize: minSize,
                valueList: sizeToByte,
            }

            this.setSizeDirty(false);
            
            this.print("牌型数据 updateSizeInfo _byteToSize:", this._byteToSize);
            this.print("牌型数据 updateSizeInfo _sizeToByte:", this._sizeToByte);
        }
    }

    isSizeDirty(): boolean {
        return this._isSizeDirty;
    }

    setSizeDirty(value: boolean) {
        this._isSizeDirty = value;
    }

    getValidCard(srcCardList: GameAiCard[]) {
        let validCards: GameAiCard[] = [];
        let invalidCards: GameAiCard[] = [];
        let byteToSize = this.getByteToSize();
        srcCardList.forEach((value, index, array) => {
            if (byteToSize[value.byte] > 0) {
                validCards.push(value);
            } else {
                invalidCards.push(value);
            }
        })

        return [validCards, invalidCards];
    }

    isValidCard(card: GameAiCard) {
        let byteToSize = this.getByteToSize();
        return byteToSize[card.byte] > 0;
    }

    print(...args: any[]) {
		Logger.logView(5, args);
	}

    // 对副牌的牌组进行排序
    // (对于三带二，四带一这种牌型，针对某些牌点不能加入主牌，副牌又可以加入的情况，对副牌按照单牌牌点大小进行排序)
    sortBySingleCardSize(data) {
        if(this.isSizeDirty()) {
            this.updateSizeInfo();
        }
        let cardStack = Card.getCardStackFromCards(data.cardInfo.cardList);
        let singleCard = AiManager.getInstance().getCardRuleByName(DDZConstant.CardType.SINGLE)
        data.cardInfo.cardList.sort((c1, c2) => {
            // 大小王特殊处理, 大小王排最前面
            if(c1.value >= 16 || c2.value >= 16) {
                return (c2.value - c2.value) * 10000;
            }

            let num1 = cardStack.getNumberByValue(c1.value);
            let num2 = cardStack.getNumberByValue(c2.value);
            if(num1 != num2) {
                return (num2 - num1) * 1000;
            }

            let s1 = singleCard.getByteToSize()[c1.byte] 
            let s2 = singleCard.getByteToSize()[c2.byte]
            if(s1 == s2) {
                return c2.color - c1.color;
            }
            return (s2 - s1) * 10
        })
        data.cardInfo.byteToSize = singleCard.getByteToSize()
        data.cardInfo.size = singleCard.config.sortRule[0].args;
    } 
}