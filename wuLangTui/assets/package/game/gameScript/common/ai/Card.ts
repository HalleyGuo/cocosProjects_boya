/**
 * Name = Card
 * URL = db://assets/package/game/gameScript/common/ai/Card.ts
 * Time = Mon Jul 22 2024 15:05:49 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { GameAiCard } from "./CardConfig"
import { CardStack } from "./CardStack"

 
export class Card {
    static ByteMap : {
        [0x01] : "方块A", [0x02] : "方块2", [0x03] : "方块3",  [0x04] : "方块4", [0x05] : "方块5", [0x06] : "方块6", [0x07] : "方块7",
        [0x08] : "方块8", [0x09] : "方块9", [0x0a] : "方块10", [0x0b] : "方块J", [0x0c] : "方块Q", [0x0d] : "方块K",
    
        [0x11] : "梅花A", [0x12] : "梅花2", [0x13] : "梅花3",  [0x14] : "梅花4", [0x15] : "梅花5", [0x16] : "梅花6", [0x17] : "梅花7",
        [0x18] : "梅花8", [0x19] : "梅花9", [0x1a] : "梅花10", [0x1b] : "梅花J", [0x1c] : "梅花Q", [0x1d] : "梅花K",
    
        [0x21] : "红桃A", [0x22] : "红桃2", [0x23] : "红桃3",  [0x24] : "红桃4", [0x25] : "红桃5", [0x26] : "红桃6", [0x27] : "红桃7",
        [0x28] : "红桃8", [0x29] : "红桃9", [0x2a] : "红桃10", [0x2b] : "红桃J", [0x2c] : "红桃Q", [0x2d] : "红桃K",
    
        [0x31] : "黑桃A", [0x32] : "黑桃2", [0x33] : "黑桃3",  [0x34] : "黑桃4", [0x35] : "黑桃5", [0x36] : "黑桃6", [0x37] : "黑桃7",
        [0x38] : "黑桃8", [0x39] : "黑桃9", [0x3a] : "黑桃10", [0x3b] : "黑桃J", [0x3c] : "黑桃Q", [0x3d] : "黑桃K",
    
        [0x41] : "小王", [0x42] : "大王"
    }

    static ByteMapReverse = {
        "方块A": 0x01, "方块2": 0x02, "方块3": 0x03, "方块4": 0x04, "方块5": 0x05, "方块6": 0x06, "方块7": 0x07,
        "方块8": 0x08, "方块9": 0x09, "方块10": 0x0a, "方块J": 0x0b, "方块Q": 0x0c, "方块K": 0x0d,
    
        "梅花A": 0x11, "梅花2": 0x12, "梅花3": 0x13, "梅花4": 0x14, "梅花5": 0x15, "梅花6": 0x16, "梅花7": 0x17,
        "梅花8": 0x18, "梅花9": 0x19, "梅花10": 0x1a, "梅花J": 0x1b, "梅花Q": 0x1c, "梅花K": 0x1d,
    
        "红桃A": 0x21, "红桃2": 0x22, "红桃3": 0x23, "红桃4": 0x24, "红桃5": 0x25, "红桃6": 0x26, "红桃7": 0x27,
        "红桃8": 0x28, "红桃9": 0x29, "红桃10": 0x2a, "红桃J": 0x2b, "红桃Q": 0x2c, "红桃K": 0x2d,
    
        "黑桃A": 0x31, "黑桃2": 0x32, "黑桃3": 0x33, "黑桃4": 0x34, "黑桃5": 0x35, "黑桃6": 0x36, "黑桃7": 0x37,
        "黑桃8": 0x38, "黑桃9": 0x39, "黑桃10": 0x3a, "黑桃J": 0x3b, "黑桃Q": 0x3c, "黑桃K": 0x3d,
    
        "小王": 0x41, "大王": 0x42,
    }
    
    static ValueMap = {
        [3]: "3",
        [4]: "4",
        [5]: "5",
        [6]: "6",
        [7]: "7",
        [8]: "8",
        [9]: "9",
        [10]: "10",
        [11]: "J",
        [12]: "Q",
        [13]: "K",
        [14]: "A",
        [15]: "2",
        [17]: "小王",
        [18]: "大王",
    }

    static ValueMapReverse = {
        "3": 3,
        "4": 4,
        "5": 5,
        "6": 6,
        "7": 7,
        "8": 8,
        "9": 9,
        "10": 10,
        "J": 11,
        "Q": 12,
        "K": 13,
        "A": 14,
        "2": 15,
        "小王": 16,
        "大王": 17,
    }
    
    static getByteMapValueByKey = function(key: number): string {
        return Card.ByteMap[key];
    }

    static getByteMapKeyByValue = function(value: string): number {
        return Card.ByteMapReverse[value];
    }

    static getValueMapValueByKey = function(key: number): string {
        return Card.ValueMap[key];
    }

    static getValueMapKeyByValue = function(value: string): number {
        return Card.ValueMapReverse[value];
    }

    static getCardByteFromAttr = function(value: number, color: number, flag: number = null): number {
        let flagValue = flag == null? 0 : flag * 0x100;
        if (value > 15) {
            value = value - 15;
        } else if (value > 13) {
            value = value - 13;
        }
        color = color * 0x10;
        return flagValue + color + value;
    }

    static getNormalByte = function(card: GameAiCard): number {
        return Card.getNormalByte2(card.byte)
    }

    static getNormalByte2 = function(byte: number): number {
        if (byte >= 0x100) {
            byte = byte % 0x100;
        }
        return byte;
    }

    static isTribute = function(card: GameAiCard): boolean {
        if (card.flag > 0) {
            return Card.isTributeByte(card.flag);
        } else {
            return Card.isTributeByte(card.byte);
        }
    }

    static isTributeByte = function(byte: number): boolean {
        return byte > 0x50 && byte < 0xA0;
    }

    static getTributeOrigByte = function(byte: number): number {
        return byte - 0x50;
    }

    static getCardsFromBytes = function(bytes: number[]): GameAiCard[] {
        let cards: GameAiCard[] = [];
        bytes.forEach((value, index, array) => {
            let item = Card.getCardsFromByte(value);
            cards.push(item);
        })
        return cards;
    }

    static getBytesFromCards = function(cards: GameAiCard[]): number[] {
        let bytes: number[] = [];
        cards.forEach((value, index, array) => {
            bytes.push(value.byte);
        })
        return bytes;
    }

    static getCardsFromByte = function(byte: number): GameAiCard {
        let [v, c, f] = Card.getCardAttrFromByte(byte);
        let item: GameAiCard = {
            byte: byte,
            value: v,
            color: c,
            flag: f,
        }
        return item;
    }

    static SpecialCardInfo = {
        [0x40] : { color : 4, value : 0 },
        [0x90] : { color : 4, value : 0 },
        [0x41] : { color : 4, value : 0 },
        [0x91] : { color : 4, value : 0 },
    }

    static getCardAttrFromByte = function(byte: number): [number, number, number] {
        let flag = Math.floor(byte / 0x100);
        let color = -1;
        let value = -1;
        let byte2 = byte % 0x100;
        if (Card.SpecialCardInfo[byte2]) {
            color = Card.SpecialCardInfo[byte2].color;
            value = Card.SpecialCardInfo[byte2].value;
        } else {
            color = Math.floor(byte2 / 0x10);
            value = byte2 % 0x10;
            if (value < 3) {
                value = value + 13;
            } 
            
            if (color == 4) {
                value = value + 2;
            }
            // 花色排序转换，红块黑梅
            if(color == 3) {
                color = 1;
            }
            else if(color == 2) {
                color = 3;
            }
            else if(color == 1) {
                color = 0;
            }
            else if(color == 0) {
                color = 2;
            }
            
            if (color >= 5 && color <= 9) {
                color = color - 5;
            }
        }

        return [value, color, flag];
    }

    static getCardStackFromBytes = function(bytes: number[]): CardStack {
        return new CardStack({bytes: bytes});
    }

    static getCardStackFromCards = function(cards: GameAiCard[]): CardStack {
        return new CardStack({cards: cards});
    }
}