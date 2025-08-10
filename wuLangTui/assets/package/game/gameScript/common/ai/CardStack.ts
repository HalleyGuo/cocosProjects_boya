/**
 * Name = CardStack
 * URL = db://assets/package/game/gameScript/common/ai/CardStack.ts
 * Time = Wed Jul 24 2024 14:28:36 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../utils/Utils";
import { Card } from "./Card";
import { GameAiCard } from "./CardConfig";

 
export class CardStack {
    private __origCardBytes: number[] = null;
    private __curCardList: GameAiCard[] = null;
    private __cache: {} = null;

    /** 实例化 */
    constructor(data) {
        this.__origCardBytes = [];
        this.__curCardList = [];

        if (data) {
            if (data?.bytes) {
                this.initFromBytes(data.bytes);
            } else if (data?.cards) {
                this.initFromCards(data.cards);
            }

            this.resetCache();
        }
    }

    getNumber(): number {
        return this.__curCardList.length;
    }

    getOrigCardBytes(): number[] {
        return this.__origCardBytes;
    }

    getCardList(noCopy: boolean = false): GameAiCard[] {
        if (noCopy) {
            return this.__curCardList;
        }

        let cardList = Utils.clone(this.__curCardList);
        return cardList;
    }

    initFromBytes(bytes: number[]) {
        bytes.forEach((value, index, array) => {
            let [v, c, f] = Card.getCardAttrFromByte(value);
            let item: GameAiCard = {
                byte: value,
                value: v,
                color: c,
                flag: f,
            }
            this.addCard(item);
            this.__origCardBytes.push(value);
        })
    }

    initFromCards(cards: GameAiCard[]) {
        cards.forEach((value, index, array) => {
            this.__origCardBytes.push(value.byte);
            this.addCard(value);
        })
    }

    addCard(card: GameAiCard) {
        this.__curCardList.push(card);
        this.resetCache();
    }

    addCards(cards: GameAiCard[]) {
        cards.forEach((value, index, array) => {
            this.addCard(value);     
        });
    }

    removeCard(card: GameAiCard) {
        // this.__curCardList = this.__curCardList.filter(item => item.byte != card.byte);
        // this.__origCardBytes = this.__origCardBytes.filter(item => item!= card.byte);

        let index = this.__curCardList.findIndex((curCard) => {
            return curCard.byte == card.byte;
        })
        if(index != -1) {
            this.__curCardList.splice(index, 1);
        }

        index = this.__origCardBytes.findIndex((byte) => {
            return byte == card.byte;
        })
        if(index != -1) {
            this.__origCardBytes.splice(index, 1);
        }


        this.resetCache();
    }

    removeCards(cards: GameAiCard[]) {
        cards.forEach((value, index, array) => {
            this.removeCard(value);
        })
    }

    resetCache() {
        this.__cache = {}
    }

    getNumberByValue(val: number): number {
        let number = 0;
        this.__curCardList.forEach((value, index, array) => {
            if (value.value == val) {
                number++;
            }
        })
        return number;
    }

    getNumberByByte(byte: number): number {
        let map = this.getByteMap();
        return map[byte];
    }

    getCardsByValue(val: number, noCopy: boolean = false): GameAiCard[] {
        let map = this.getValueMap();
        if (noCopy) {
            return map[val];
        }
        let t = [];
        map[val].forEach((value, index, array) => {
            t.push(value);
        });
        return t;
    }

    getByteMap(): {[key: number]: number} {
        if (this.__cache["byeMap"]) {
            return this.__cache["byteMap"];
        }

        let t = {};
        this.__curCardList.forEach((value, index, array) => {
            let normalByte = Card.getNormalByte(value);
            if (t[normalByte] == null) {
                t[normalByte] = 1;
            } else {
                t[normalByte] += 1;
            }
        });
        this.__cache["byteMap"] = t;
        return t;
    }

    getColorMap(): {[key: number]: GameAiCard[]} {
        if (this.__cache["colorMap"]) {
            return this.__cache["colorMap"];
        }

        let t = {};
        this.__curCardList.forEach((value, index, array) => {
            if (t[value.color] == null) {
                t[value.color] = [value];
            } else {
                t[value.color].push(value);
            }
        });
        this.__cache["colorMap"] = t;
        return t;
    }

    getValueMap(): {[key: number]: GameAiCard[]} {
        if (this.__cache["valueMap"]) {
            return this.__cache["valueMap"];
        }

        let t = {};
        this.__curCardList.forEach((value, index, array) => {
            if (t[value.value] == null) {
                t[value.value] = [value];
            } else {
                t[value.value].push(value);
            }
        });
        this.__cache["valueMap"] = t;
        return t;
    }

    clone(): CardStack {
        return new CardStack({bytes: this.__origCardBytes});
    }
    getMinCardValue() {
        let valueMap = this.getValueMap();
        for(let value = 3; value <= 17; ++value) {
            if(valueMap[value] && valueMap[value].length > 0) {
                return value;
            }
        }

        return 3;
    }
    getMaxCardValue() {
        let valueMap = this.getValueMap();
        for(let value = 17; value >= 3; --value) {
            if(valueMap[value] && valueMap[value].length > 0) {
                return value;
            }
        }

        return 3;
    }
}