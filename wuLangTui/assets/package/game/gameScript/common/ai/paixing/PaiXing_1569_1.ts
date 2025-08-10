/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1569_1.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingLine } from "./PaiXingLine";

// 牌型：三带一
// 特征：3张牌点相同的牌+任意1张其它牌
export class PaiXing_1569_1 extends PaiXingLine {
    constructor(config: PaiXingConfig) {
        let sameCount = 2
        let minLength = config.typeRule.args[0];
        let args = config.typeRule.args[1];
        super(config, sameCount, minLength, args);
    };
}