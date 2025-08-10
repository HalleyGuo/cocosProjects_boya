import { PokerManager } from "./PokerManager";

export class PokerPrompManager {
    static MAX_VALUE = 19;

    static PROMP_ORDER = {
        SINGLE: 1,
        ONE_LINE: 2,
        DOUBLE_LINE: 3,
        THREE_LINE: 4,
        FOUR_LINE: 5,
    };

    static m_broadCastCards: any;
    static m_flag: boolean;
    static m_prompOrder: number;
    static m_cards: number[];

    public static release() {
        this.m_cards = [];
    }

    /**
     * 获取符合条件的牌
     * @param handeCard 
     * @param lastCard 
     * @param lastType 
     * @param flag 
     * @param isGetAll: 是否获取所有符合条件的牌组合
     * @returns 
     */
    public static getTips(handeCard:any, lastCard: any, lastType: number, flag?: boolean, isGetAll?: boolean) {
        this.m_cards = handeCard
        let tips;
        this.sortByValue(lastCard);
        if (!flag) {
            this.m_broadCastCards = lastCard;
        }
        let curResult = this.getSameCard(lastCard, lastType);
        if(isGetAll){
            let arrList = [];
            while(curResult?.length > 0){
                arrList.push(curResult);
                curResult = this.getSameCard(curResult, lastType);
            }
            return arrList
        }
        tips = curResult;
        return tips;
    }

    public static getAnyTips(handeCard:any, lastCard?: any, lastType?: number) {
        this.m_cards = handeCard;
        let tips;
        if (!lastCard || lastCard.length == 0) {
            [tips, lastType] = this.findMinCards(5);
            return tips;
        }

        this.sortByValue(lastCard);

        [tips, lastType] = this.getAnySameCard(lastCard, lastType);

        return tips;
    }

    public static getSameCard(lastCard: any, cardType: number) {
        let cardValue = this.getRealValue(lastCard[0]);
        let results;

        // 普通牌
        if (this.findCardValue2(cardValue, cardType) <= 0 || (!this.m_flag)) {
            if (cardType <= PokerManager.TYPE_SEVEN) {
                let cardValue1 = this.findCardValue1(cardValue, cardType);
                if (cardValue1 > 0) {
                    results = this.findNormalCard(this.m_cards, cardValue1, cardType);
                }
            }
        }

        // 组合牌连对
        if (cardType >= PokerManager.TYPE_ONE_LINE) {
            let lineType = cardType - 7;
            let lineDis = lastCard.length / (cardType - 7);
            let cardValue2 = this.findCardLineValue(this.m_cards, cardValue, lineDis, lineType);
            if (cardValue2 > 0) {
                return this.findLineCard(this.m_cards, cardValue2, lineDis, lineType);
            }
        }

        if (!results) {
            if (this.m_broadCastCards && !this.m_flag) {
                cardValue = this.getRealValue(this.m_broadCastCards[0]);
                this.m_flag = true;
            }

            let cardValue3 = this.findCardValue2(cardValue, cardType);
            if (cardValue3 > 0) {
                results = this.findNormalCard(this.m_cards, cardValue3, cardType);
            }

            if (!results) {
                this.m_flag = false;
            }
        }

        return results;
    }

    public static getAnySameCard(lastCard: any, cardType: number) {
        let cardValue = this.getRealValue(lastCard[0]);

        let results = [];

        if (cardType > PokerManager.TYPE_SEVEN) {
            results = this.findLineCardByType(lastCard, cardType);
            if (results) {
                return [results, cardType];
            } else {
                this.m_prompOrder = this.m_prompOrder - 1;
                return this.findMinCards(this.m_prompOrder);
            }
        }

        for (let i = cardValue + 1; i <= PokerPrompManager.MAX_VALUE; i++) {
            let count = this.findValueCount(this.m_cards, i);
            if (count > 0) {
                return [this.findNormalCard(this.m_cards, i, count), count];
            }
        }

        if (!results) {
            return this.findMinCards(5);
        }

        return results;
    }

    public static getSameTips(lastCard: any, cardType: number, index: number) {
        let poker = null;
        for (let i = 0; i < this.m_cards.length; i++) {
            if (i == index) {
                poker = this.m_cards[i];
                break;
            }
        }

        if(poker){
            let cardValue = this.getRealValue(poker);
            let results;
            if (cardType <= PokerManager.TYPE_SEVEN) {
                let count = this.findSameCardCount(cardValue, cardType);
                if (count > 0) {
                    results = this.findIndexNormalCard(cardValue, cardType, index, count);
                }
            }
            return results;
        }else {
            return null;
        }
        
    }

    public static findLineCardByType(lastCard: any, cardType: number) {
        let cardValue = this.getRealValue(lastCard[0]);
        let lineType = cardType - 7;
        let lineDis = lastCard.length / lineType;
        cardValue = this.findCardLineValue(this.m_cards, cardValue, lineDis, lineType);
        if (cardValue > 0) {
            return [this.findLineCard(this.m_cards, cardValue, lineDis, lineType), cardType];
        }
    }

    public static findCardValue1(cardValue: number, len: number) {
        for (let i = 1; i <= PokerPrompManager.MAX_VALUE; i++) {
            if (i > cardValue && this.findValueCount(this.m_cards, i) == len) {
                return i;
            }
        }
        return 0;
    }

    public static findCardValue2(cardValue: number, len: number) {
        for (let i = 1; i <= PokerPrompManager.MAX_VALUE; i++) {
            if (i > cardValue && this.findValueCount(this.m_cards, i) > len) {
                return i;
            }
        }
        return 0;
    }

    public static findSameCardCount(cardValue: number, len: number) {
        for (let i = 1; i <= PokerPrompManager.MAX_VALUE; i++) {
            if (i == cardValue && this.findValueCount(this.m_cards, i) >= len) {
                return this.findValueCount(this.m_cards, i);
            }
        }
        return 0;
    }

    public static findNormalCard(cards: any[], value: number, count: number) {
        let results = [];
        if (count <= 0) {
            return results;
        }

        for (let i = cards.length - 1; i >= 0; i--) {
            if (this.getRealValue(cards[i]) == value && count > 0) {
                results.push(cards[i]);
                count = count - 1;
            }
        }

        return results;
    }

    public static findIndexNormalCard(value: number, count: number, index: number, allCount: number) {
        let results = [];
        if (count <= 0) {
            return results;
        }

        let beginIndex = 0;
        let endIndex = 0;
        for (let i = this.m_cards.length - 1; i >= 0; i--) {
            if (this.getRealValue(this.m_cards[i]) == value) {
                beginIndex = i;
                break;
            }
        }

        if (index + count - 1 == beginIndex) {
            endIndex = index;
        } else if (index + count - 1 < beginIndex) {
            beginIndex = index + count - 1;
            endIndex = index;
        } else {
            endIndex = beginIndex - count + 1;
        }

        for (let i = this.m_cards.length - 1; i >= 0; i--) {
            if (i <= beginIndex && i >= endIndex && count > 0) {
                results.push(this.m_cards[i]);
                count = count - 1;
            }
        }

        return results;
    }

    public static findCardLineValue(cards: any[], cardValue: number, lineDis: number, lineType: number) {
        let backLineDis = lineDis;
        for (let i = 1; i <= PokerPrompManager.MAX_VALUE - 5; i++) {
            if (i > cardValue && this.findValueCount(cards, i) >= lineType) {
                lineDis = lineDis - 1;
            } else {
                lineDis = backLineDis;
            }
            if (lineDis <= 0) {
                return i - backLineDis + 1;
            }
        }
        return 0;
    }

    public static findLineCard(cards: any[], value: number, lineDis: number, count: number) {
        let results = [];
        let backLineDis = lineDis;
        let backCount = count;
        if (lineDis <= 0 || count <= 0) {
            return results;
        }

        for (let i = cards.length - 1; i >= 0; i--) {
            if (count <= 0) {
                count = backCount;
                value = value + 1;
                lineDis = lineDis - 1;
            }

            if (lineDis <= 0) {
                return results;
            }

            if (this.getRealValue(cards[i]) == value && count > 0) {
                results.push(cards[i]);
                count = count - 1;
            }
        }

        return results;
    }

    public static comparisonCard(card1: any, card2: any) {
        let c1 = this.getRealValue(card1);
        let c2 = this.getRealValue(card2);

        if (c1 > c2) {
            return true;
        }
        return false;
    }

    public static sortByValue(cards: any[]) {
        cards.sort((a, b) => {
            const aVal = this.getRealValue(a);
            const bVal = this.getRealValue(b);
            return aVal - bVal;
        });
    }

    public static  findMinCards(index: number) {
        let maxLineCount = 5;
        let result = [];

        if (index > 4) {
            for (let i = maxLineCount; i >= 3; i--) {
                let cardValue = this.findCardLineValue(this.m_cards, 1, i, 4);
                if (cardValue > 0) {
                    this.m_prompOrder = PokerPrompManager.PROMP_ORDER.FOUR_LINE;
                    return [this.findLineCard(this.m_cards, cardValue, i, 4), PokerManager.TYPE_FOUR_LINE];
                }
            }
        }

        if (index > 3) {
            for (let i = maxLineCount; i >= 3; i--) {
                let cardValue = this.findCardLineValue(this.m_cards, 1, i, 3);
                if (cardValue > 0) {
                    this.m_prompOrder = PokerPrompManager.PROMP_ORDER.THREE_LINE;
                    return [this.findLineCard(this.m_cards, cardValue, i, 3), PokerManager.TYPE_THREE_LINE];
                }
            }
        }

        if (index > 2) {
            for (let i = maxLineCount; i >= 3; i--) {
                let cardValue = this.findCardLineValue(this.m_cards, 1, i, 2);
                if (cardValue > 0) {
                    this.m_prompOrder = PokerPrompManager.PROMP_ORDER.DOUBLE_LINE;
                    return [this.findLineCard(this.m_cards, cardValue, i, 2), PokerManager.TYPE_DOUBLE_LINE];
                }
            }
        }

        if (index > 1) {
            for (let i = maxLineCount; i >= 4; i--) {
                let cardValue = this.findCardLineValue(this.m_cards, 1, i, 1);
                if (cardValue > 0) {
                    this.m_prompOrder = PokerPrompManager.PROMP_ORDER.ONE_LINE;
                    return [this.findLineCard(this.m_cards, cardValue, i, 1), PokerManager.TYPE_ONE_LINE];
                }
            }
        }

        if (index > 0) {
            for (let i = 1; i <= PokerPrompManager.MAX_VALUE; i++) {
                let count = this.findValueCount(this.m_cards, i);
                if (count > 0) {
                    this.m_prompOrder = PokerPrompManager.PROMP_ORDER.SINGLE;
                    return [this.findNormalCard(this.m_cards, i, count), count];
                }
            }
        }
        return result;
    }

    public static findAllValueCard(lastCard: any) {
        let cardValue = this.getRealValue(lastCard[0]);
        let count = this.findValueCount(this.m_cards, cardValue);
        if (count > 0) {
            return this.findNormalCard(this.m_cards, cardValue, count);
        }
        return;
    }

    public static findValueCount(cards: any[], cardValue: number) {
        let count = 0;
        for (let i = 0; i < cards.length; i++) {
            if (this.getRealValue(cards[i]) == cardValue) {
                count = count + 1;
            }
        }
        return count;
    }

    public static getValue(byte: number) {
        return byte & 0x0F;
    }

    public static getRealValue(byte: number) {
        let pokerType = byte >> 4;
        let pokerValue = byte & 0x0F;

        if (pokerType == 4) {
            pokerValue = pokerValue + 16;
        }

        if (pokerValue == 1 || pokerValue == 2) {
            pokerValue = pokerValue + 13;
        }

        if (pokerValue == 5) {
            if (pokerType == 2) {
                pokerValue = PokerPrompManager.MAX_VALUE;
            } else {
                pokerValue = 16;
            }
        }

        return pokerValue;
    }

    public static findMaxTypeCard(cards: any[]) {
        let maxLineCount = 5;
        for (let i = maxLineCount; i >= 3; i--) {
            let cardValue = this.findCardLineValue(cards, 1, i, 4);
            if (cardValue > 0) {
                return [this.findLineCard(cards, cardValue, i, 4), PokerManager.TYPE_FOUR_LINE];
            }
        }

        for (let i = maxLineCount; i >= 3; i--) {
            let cardValue = this.findCardLineValue(cards, 1, i, 3);
            if (cardValue > 0) {
                return [this.findLineCard(cards, cardValue, i, 3), PokerManager.TYPE_THREE_LINE];
            }
        }

        for (let i = maxLineCount; i >= 3; i--) {
            let cardValue = this.findCardLineValue(cards, 1, i, 2);
            if (cardValue > 0) {
                return [this.findLineCard(cards, cardValue, i, 2), PokerManager.TYPE_DOUBLE_LINE];
            }
        }

        for (let i = maxLineCount; i >= 4; i--) {
            let cardValue = this.findCardLineValue(cards, 1, i, 1);
            if (cardValue > 0) {
                return [this.findLineCard(cards, cardValue, i, 1), PokerManager.TYPE_ONE_LINE];
            }
        }

        for (let i = 1; i <= PokerPrompManager.MAX_VALUE; i++) {
            let count = this.findValueCount(cards, i);
            if (count > 1) {
                return [this.findNormalCard(cards, i, count), count];
            }
        }
    }

    public static findMaxTypeCardByIndex(cards: any[], firstCard: any, secondCard: any) {
        let maxLineCount = 5;
        for (let i = maxLineCount; i >= 3; i--) {
            let cardValue = this.findCardLineValueByIndex(cards, 1, i, 4, firstCard, secondCard);
            if (cardValue > 0) {
                return [this.findLineCardByIndex(cards, cardValue, i, 4, firstCard, secondCard), PokerManager.TYPE_FOUR_LINE];
            }
        }

        for (let i = maxLineCount; i >= 3; i--) {
            let cardValue = this.findCardLineValueByIndex(cards, 1, i, 3, firstCard, secondCard);
            if (cardValue > 0) {
                return [this.findLineCardByIndex(cards, cardValue, i, 3, firstCard, secondCard), PokerManager.TYPE_THREE_LINE];
            }
        }

        for (let i = maxLineCount; i >= 3; i--) {
            let cardValue = this.findCardLineValueByIndex(cards, 1, i, 2, firstCard, secondCard);
            if (cardValue > 0) {
                return [this.findLineCardByIndex(cards, cardValue, i, 2, firstCard, secondCard), PokerManager.TYPE_DOUBLE_LINE];
            }
        }

        if (this.getRealValue(firstCard) != this.getRealValue(secondCard)) {
            for (let i = maxLineCount; i >= 4; i--) {
                let cardValue = this.findCardLineValueByIndex(cards, 1, i, 1, firstCard, secondCard);
                if (cardValue > 0) {
                    return [this.findLineCardByIndex(cards, cardValue, i, 1, firstCard, secondCard), PokerManager.TYPE_ONE_LINE];
                }
            }
        }

        if (this.getRealValue(firstCard) == this.getRealValue(secondCard)) {
            return this.findNormalCardByIndex(cards, this.getRealValue(firstCard));
        }
    }

    public static findLineCardByIndex(cards: any[], value: number, lineDis: number, count: number, firstCard: any, secondCard: any) {
        let results = [];
        let backLineDis = lineDis;
        let backCount = count;
        if (lineDis <= 0 || count <= 0) {
            return results;
        }

        let firstFlag = true;
        let secondFlag = true;

        for (let i = 0; i < results.length; i++) {
            if (firstCard == results[i]) {
                firstFlag = false;
            }
            if (secondCard == results[i]) {
                secondFlag = false;
            }
        }

        if (firstFlag) {
            for (let i = 0; i < results.length; i++) {
                if (this.getRealValue(firstCard) == this.getRealValue(results[i])) {
                    results.splice(i, 1);
                    results.push(firstCard);
                    break;
                }
            }
        }

        if (secondFlag) {
            for (let i = 0; i < results.length; i++) {
                if (results[i] != firstCard && this.getRealValue(secondCard) == this.getRealValue(results[i]) && secondFlag) {
                    results.splice(i, 1);
                    results.push(secondCard);
                    break;
                }
            }
        }

        return results;
    }

    public static findNormalCardByIndex(cards: any[], value: number) {
        let results = [];

        for (let i = cards.length - 1; i >= 0; i--) {
            if (cards[i] == value) {
                results.push(cards[i]);
            }
        }

        return results;
    }

    public static findCardLineValueByIndex(cards: any[], cardValue: number, lineDis: number, lineType: number, firstCard: any, secondCard: any) {
        let backLineDis = lineDis;
        for (let i = 1; i <= PokerPrompManager.MAX_VALUE - 5; i++) {
            if (i > cardValue && this.findValueCount(cards, i) >= lineType) {
                lineDis = lineDis - 1;
            } else {
                lineDis = backLineDis;
            }

            if (lineDis <= 0) {
                let maxLen = i;
                let minLen = i - backLineDis + 1;
                if (this.getRealValue(firstCard) >= minLen && this.getRealValue(firstCard) <= maxLen && this.getRealValue(secondCard) >= minLen && this.getRealValue(secondCard) <= maxLen) {
                    return minLen;
                }
                return 0;
            }
        }

        return 0;
    }
}


// // ==================== 类型定义 ====================
// interface Card {
//     getValue(): number;
//     getStatus(): number;
//     getType?(): number;  // 可选花色获取方法
// }

// enum CardState {
//     Normal = 0,
//     End = 1
// }

// enum PokerType {
//     TYPE_SINGLE = 1,
//     TYPE_ONE_LINE = 8,
//     TYPE_DOUBLE_LINE = 9,
//     TYPE_THREE_LINE = 10,
//     TYPE_FOUR_LINE = 11,
//     TYPE_SEVEN = 7
// }

// enum PromptOrder {
//     SINGLE = 1,
//     ONE_LINE = 2,
//     DOUBLE_LINE = 3,
//     THREE_LINE = 4,
//     FOUR_LINE = 5
// }

// // ==================== 核心类 ====================
// class HwPrompManager {
//     static MAX_VALUE = 19;
//     private m_cards: Card[];
//     private m_broadCastCards?: Card[];
//     private m_flag = false;
//     private m_prompOrder = 5;

//     constructor(cards: Card[]) {
//         if (!Array.isArray(cards)) throw new Error("Invalid cards");
//         this.m_cards = [...cards].sort((a, b) => this.getRealValue(b.getValue()) - this.getRealValue(a.getValue()));
        
//         // 模拟Lua的内存监控逻辑
//         if ((globalThis as any).g_GameMonitor) {
//             (globalThis as any).g_GameMonitor.addTblToUnderMemLeakMonitor("HwPrompManager", this);
//         }
//     }

//     release() {
//         this.m_cards = [];
//     }

//     // ==================== 主要接口方法 ====================
//     getTips(lastCard: Card[], lastType: PokerType, flag?: boolean): Card[] | undefined {
//         console.log("[HwPrompManager] getTips lastCard:", lastCard);

//         if (!flag) this.m_broadCastCards = lastCard;
//         this.sortByValue(lastCard);
//         return this.getSameCard(lastCard, lastType);
//     }

//     getAnyTips(lastCard: Card[] | null, lastType: PokerType): [Card[] | undefined, number] {
//         console.log("[HwPrompManager] getAnyTips lastCard:", lastCard);

//         if (!lastCard || lastCard.length === 0) {
//             return this.findMinCards(5);
//         }

//         this.sortByValue(lastCard);
//         return this.getAnySameCard(lastCard, lastType);
//     }

//     // ==================== 核心算法 ====================
//     private getSameCard(lastCard: Card[], cardType: PokerType): Card[] | undefined {
//         const cardValue = this.getRealValue(lastCard[0].getValue());
//         let results: Card[] | undefined;

//         // 处理普通牌型
//         if (cardType <= PokerType.TYPE_SEVEN) {
//             const foundValue = this.findCardValue1(cardValue, cardType);
//             if (foundValue > 0) {
//                 results = this.findNormalCard(this.m_cards, foundValue, cardType);
//             }
//         }

//         // 处理连牌类型
//         if (cardType >= PokerType.TYPE_ONE_LINE) {
//             const lineType = cardType - 7;
//             const lineDis = lastCard.length / (cardType - 7);
//             const foundLineValue = this.findCardLineValue(this.m_cards, cardValue, lineDis, lineType);
            
//             if (foundLineValue > 0) {
//                 return this.findLineCard(this.m_cards, foundLineValue, lineDis, lineType);
//             }
//         }

//         // 广播牌处理
//         if (!results && this.m_broadCastCards && !this.m_flag) {
//             const broadcastValue = this.getRealValue(this.m_broadCastCards[0].getValue());
//             this.m_flag = true;
//             const foundValue2 = this.findCardValue2(broadcastValue, cardType);
            
//             if (foundValue2 > 0) {
//                 results = this.findNormalCard(this.m_cards, foundValue2, cardType);
//             }
            
//             if (!results) this.m_flag = false;
//         }

//         return results;
//     }

//     // ==================== 工具方法 ====================
//     private sortByValue(cards: Card[]): void {
//         cards.sort((a, b) => this.getRealValue(a.getValue()) - this.getRealValue(b.getValue()));
//     }

//     private getRealValue(byte: number): number {
//         const pokerType = (byte >> 4) & 0x0F;
//         let pokerValue = byte & 0x0F;

//         // 特殊牌值处理
//         if (pokerType === 4) pokerValue += 16;
//         if ([1, 2].includes(pokerValue)) pokerValue += 13;
//         if (pokerValue === 5) return pokerType === 2 ? HwPrompManager.MAX_VALUE : 16;

//         return pokerValue;
//     }

//     // ==================== 查找算法 ====================
//     private findCardValue1(targetValue: number, len: number): number {
//         for (let i = 1; i <= HwPrompManager.MAX_VALUE; i++) {
//             if (i > targetValue && this.findValueCount(this.m_cards, i) === len) {
//                 return i;
//             }
//         }
//         return 0;
//     }

//     private findValueCount(cards: Card[], value: number): number {
//         return cards.filter(card => 
//             this.getRealValue(card.getValue()) === value && 
//             card.getStatus() !== CardState.End
//         ).length;
//     }

//     private findNormalCard(cards: Card[], value: number, count: number): Card[] {
//         const result: Card[] = [];
//         for (let i = cards.length - 1; i >= 0 && count > 0; i--) {
//             if (this.getRealValue(cards[i].getValue()) === value) {
//                 result.push(cards[i]);
//                 count--;
//             }
//         }
//         return result;
//     }

//     // ==================== 连牌处理 ====================
//     private findCardLineValue(cards: Card[], baseValue: number, lineLength: number, lineType: number): number {
//         let consecutiveCount = 0;
//         for (let i = 1; i <= HwPrompManager.MAX_VALUE - 5; i++) {
//             if (i > baseValue && this.findValueCount(cards, i) >= lineType) {
//                 consecutiveCount++;
//                 if (consecutiveCount >= lineLength) {
//                     return i - lineLength + 1;
//                 }
//             } else {
//                 consecutiveCount = 0;
//             }
//         }
//         return 0;
//     }

//     private findLineCard(cards: Card[], startValue: number, lineLength: number, lineType: number): Card[] {
//         const result: Card[] = [];
//         let currentValue = startValue;

//         for (let i = 0; i < lineLength; i++) {
//             const found = this.findNormalCard(cards, currentValue, lineType);
//             if (found.length < lineType) return [];
            
//             result.push(...found.slice(0, lineType));
//             currentValue++;
//         }

//         return result.reverse();
//     }

//     // ==================== 最小牌查找 ====================
//     private findMinCards(priority: number): [Card[] | undefined, number] {
//         const checkTypes = [
//             { type: PokerType.TYPE_FOUR_LINE, minPriority: 4, lineType: 4 },
//             { type: PokerType.TYPE_THREE_LINE, minPriority: 3, lineType: 3 },
//             { type: PokerType.TYPE_DOUBLE_LINE, minPriority: 2, lineType: 2 },
//             { type: PokerType.TYPE_ONE_LINE, minPriority: 1, lineType: 1 }
//         ];

//         for (const { type, minPriority, lineType } of checkTypes) {
//             if (priority > minPriority) {
//                 for (let lineLength = 5; lineLength >= 3; lineLength--) {
//                     const startValue = this.findCardLineValue(this.m_cards, 1, lineLength, lineType);
//                     if (startValue > 0) {
//                         this.m_prompOrder = type - 7 + 1;
//                         return [this.findLineCard(this.m_cards, startValue, lineLength, lineType), type];
//                     }
//                 }
//             }
//         }

//         // 单牌处理
//         for (let value = 1; value <= HwPrompManager.MAX_VALUE; value++) {
//             const count = this.findValueCount(this.m_cards, value);
//             if (count > 0) {
//                 this.m_prompOrder = PromptOrder.SINGLE;
//                 return [this.findNormalCard(this.m_cards, value, count), count];
//             }
//         }

//         return [undefined, 0];
//     }

//     // ==================== 其他接口方法实现 ====================
//     // 注意：以下方法需要根据具体业务逻辑补充完整
//     private getAnySameCard(lastCard: Card[], cardType: PokerType): [Card[] | undefined, number] {
//         // 实现逻辑与Lua版本类似
//         // 此处省略具体实现...
//         return [undefined, 0];
//     }

//     findMaxTypeCard(cards: Card[]): [Card[], PokerType] {
//         // 实现最大牌型查找
//         // 此处省略具体实现...
//         return [[], PokerType.TYPE_SINGLE];
//     }
// }

// // ==================== 使用示例 ====================
// // 初始化卡牌（示例）
// const sampleCards: Card[] = [
//     { getValue: () => 0x21, getStatus: () => CardState.Normal }, // 红桃5
//     { getValue: () => 0x32, getStatus: () => CardState.Normal }, // 方块2
//     // ...其他卡牌
// ];

// // 创建提示管理器
// const prompManager = new HwPrompManager(sampleCards);

// // 获取提示
// const lastPlayed = [sampleCards[0]];
// const tips = prompManager.getTips(lastPlayed, PokerType.TYPE_SINGLE);
// console.log("Generated tips:", tips);