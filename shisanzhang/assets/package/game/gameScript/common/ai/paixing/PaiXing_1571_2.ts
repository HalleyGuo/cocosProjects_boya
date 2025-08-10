/**
 * Name = PaiXing_1571_2
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1571_2.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhangDaiPai } from "./PaiXingTongZhangDaiPai";

// 牌型：三带一
// 特征：3张牌点相同的牌+任意1张其它牌
export class PaiXing_1571_2 extends PaiXingTongZhangDaiPai {
    constructor(config: PaiXingConfig) {
        let sameCount = 3
        let carryCount = 2;
        super(config, sameCount, carryCount);
    };
}