/**
 * Name = PaiXing_1570_2
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1570_2.ts
 * Time = Wed Jul 24 2024 09:31:12 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Card } from "../Card";
import { GameAiCardCheckInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXingLine } from "./PaiXingLine";

// 牌型：顺子/单龙
// 特征：由3组牌点相邻的牌组成，每组都由1张牌组成，对花色无要求
// 例如：(3 4 5)、(6 7 8 9 10)
// 范围：3-4-5-...-Q-K-A
export class PaiXing_1570_2 extends PaiXingLine {
    /** 实例化 */
    constructor(config: PaiXingConfig) {
        let sameCount = 1
	    // let minLength = 5
	    let lineArgs = "3-4-5-6-7-8-9-10-J-Q-K-A"
        super(config, sameCount, config.typeRule.args[0], lineArgs);
    };

    check(data: GameAiCardCheckInfo): boolean {
        if(data.cardInfo.cardList.length != this._minNum) {
            return false;
        }

        return super.check(data);
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        let newData: GameAiCardFindInfo = {
            srcCardStack: data.srcCardStack,
            targetCardInfo: data.targetCardInfo,
            queue: data.queue,
            reserveCards: data.reserveCards,
            maxCards: data.maxCards,
        }
        if(!newData.targetCardInfo) {
            newData.targetCardInfo = {
                cardList: []
            }
            for(let i = 0; i < this._minNum; ++i) {
                newData.targetCardInfo.cardList.push(Card.getCardsFromByte(0x3))
            }
        }

        return super.find(newData);
    }
}