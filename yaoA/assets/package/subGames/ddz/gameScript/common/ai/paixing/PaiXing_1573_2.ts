/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1573_1.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingZuPaiDaiPai } from "./PaiXingZuPaiDaiPai";

// 牌型：飞机
// 特征：二个及以上点数相邻的三张牌，2和王不可以连
export class PaiXing_1573_2 extends PaiXingZuPaiDaiPai {
    constructor(config: PaiXingConfig) {
        let sameCount = 3
		let minLength = config.typeRule.args[0];
		let lineArgs = config.typeRule.args[1];
		let carryCount = config.typeRule.args[2]
        super(config, sameCount, minLength, carryCount, lineArgs);
    };
}