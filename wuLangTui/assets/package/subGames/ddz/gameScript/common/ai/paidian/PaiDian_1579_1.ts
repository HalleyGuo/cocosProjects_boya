/**
 * Name = PaiDian_1579_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paidian/PaiDian_1579_1.ts
 * Time = Mon Jul 22 2024 11:15:08 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Card } from "../Card";
import { GameAiCardSortInfo } from "../CardConfig";
import { PaiDian } from "./PaiDian";

 
export class PaiDian_1579_1 extends PaiDian {
    main(data: GameAiCardSortInfo): {[key: number]: number} {
        let __setCardSize = function(result: {[key: number]: number}, size: number, cardStr: string) {
            let cardByte = Card.getByteMapKeyByValue(cardStr);
            if (cardByte) {
                result[cardByte] = size;
                return;
            }

            let cardValue = Card.getValueMapKeyByValue(cardStr);
            for (let i = 0; i <= 3; i++) {
                let cardByte = Card.getCardByteFromAttr(cardValue, i);
                result[cardByte] = size;
            }

            for (let i = 5; i <= 8; i++) {
                let cardByte = Card.getCardByteFromAttr(cardValue, i);
                result[cardByte] = size;
            }
        }

        let result: {[key: number]: number} = {};
        let arr1 = data.args[0].split(">");
        let totalSize = arr1.length;
        this.print("main, arr1=", arr1)
        this.print("main, totalSize=", totalSize)
        arr1.forEach((value, index, array) => {
            let arr2 = value.split("/");
            arr2.forEach((value2, index2, array2) => {
                __setCardSize(result, totalSize - index, value2);
            });
        })
        this.print("main, result=", result)
        return result;
    }
}