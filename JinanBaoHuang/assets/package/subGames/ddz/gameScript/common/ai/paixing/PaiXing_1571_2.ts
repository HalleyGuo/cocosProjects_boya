/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1574_1.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingZuPaiDaiPai } from "./PaiXingZuPaiDaiPai";

// 牌型：三带2
// 特征：3张牌点相同的牌+任意2张其它牌
export class paixing_1571_2 extends PaiXingZuPaiDaiPai {
    constructor(config: PaiXingConfig) {
        let sameCount = 3
		let lineArgs = config.typeRule.args[1];
        let carryCount = 2;
        super(config, sameCount, 1, carryCount, lineArgs);
    };
}