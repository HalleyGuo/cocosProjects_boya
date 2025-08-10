/**
 * Name = PokerManager
 * URL = db://assets/package/game/common/PokerManager.ts
 * Time = Tue May 31 2022 12:23:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * POKER扩展帮助类
 */


export class PokerManager {
	// 牌型枚举
    static readonly TYPE_ONE = 1;             // 单张
    static readonly TYPE_TWO = 2;             // 一对
    static readonly TYPE_THREE = 3;           // 三条
    static readonly TYPE_FOUR = 4;            // 四条
    static readonly TYPE_FIVE = 5;            // 五条
    static readonly TYPE_SIX = 6;             // 六条
    static readonly TYPE_SEVEN = 7;           // 七条
    static readonly TYPE_ONE_LINE = 8;        // 顺子
    static readonly TYPE_DOUBLE_LINE = 9;     // 连对
    static readonly TYPE_THREE_LINE = 10;     // 连三条
    static readonly TYPE_FOUR_LINE = 11;      // 连四条
    static readonly TYPE_EIGHT = 12;          // 八同张

    // 花色枚举
    static readonly TYPE_SQUARE = 0;          // 方块
    static readonly TYPE_PLUM = 1;            // 梅花
    static readonly TYPE_HEART = 2;           // 红桃
    static readonly TYPE_SPADE = 3;           // 黑桃

    private static m_cards: number[] = [];

    // 检查牌型是否合法
    static checkPoker(cards: number[]): [boolean, number?, number?] {
        if (cards.length <= 0) return [false];

        const sortedCards = [...cards];
        this.sortByValue(sortedCards, 1);
        this.m_cards = sortedCards;

        const cardValue = this.getRealValue(sortedCards[0]);
        const maxLineCount = 5;

        // 检查连四条
        for (let i = maxLineCount; i >= 3; i--) {
            const count = this.findCardLineValue(cardValue, i, 4);
            if (count > 0 && i * 4 === cards.length) {
                return [true, this.TYPE_FOUR_LINE];
            }
        }

        // 检查连三条
        for (let i = maxLineCount; i >= 3; i--) {
            const count = this.findCardLineValue(cardValue, i, 3);
            if (count > 0 && i * 3 === cards.length) {
                return [true, this.TYPE_THREE_LINE];
            }
        }

        // 检查连对
        for (let i = maxLineCount; i >= 3; i--) {
            const count = this.findCardLineValue(cardValue, i, 2);
            if (count > 0 && i * 2 === cards.length) {
                return [true, this.TYPE_DOUBLE_LINE];
            }
        }

        // 检查顺子
        for (let i = maxLineCount; i >= 4; i--) {
            const count = this.findCardLineValue(cardValue, i, 1);
            if (count > 0 && i === cards.length) {
                return [true, this.TYPE_ONE_LINE];
            }
        }

        // 检查单类型牌型
        for (let i = 0; i < this.m_cards.length; i++) {
            if (this.getRealValue(this.m_cards[i]) != cardValue) {
                return [false];
            }
        }

        return [true, cards.length, cardValue];
    }

    // 查找符合条件的连牌起始值
    private static findCardLineValue(startValue: number, lineDis: number, lineType: number): number {
        let currentLineDis = lineDis;
        for (let i = 1; i <= 14; i++) {
            if (i >= startValue && this.findValueCount(i) >= lineType) {
                currentLineDis--;
            } else {
                currentLineDis = lineDis;
            }

            if (currentLineDis <= 0) {
                return i - lineDis + 1;
            }
        }
        return 0;
    }

    // 统计指定值的牌数
    private static findValueCount(targetValue: number): number {
        return this.m_cards.filter(v => this.getRealValue(v) === targetValue).length;
    }

    // 排序方法
    public static sortByValue(cards: number[], sortType: 1 | 2): void {
        cards.sort((a, b) => {
            const aVal = this.getRealValue(a);
            const bVal = this.getRealValue(b);
            return sortType === 1 ? aVal - bVal : bVal - aVal;
        });
    }

    // 获取牌的实际比较值
    public static getRealValue(byte: number): number {
        const pokerType = byte >> 4;
        let pokerValue = byte & 0x0F;

        // 处理大小王
        if (pokerType === 4) {
            return pokerValue + 16;
        }

        // 处理A和2
        if (pokerValue === 1) return 14;
        if (pokerValue === 2) return 15;

        // 处理红五和其他5
        if (pokerValue === 5) {
            return pokerType === 2 ? 19 : 16;
        }

        return pokerValue;
    }
}

