/**
 * Name = PaiXing_1570_9
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1570_9.ts
 * Time = Wed Jul 24 2024 15:25:19 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingLineSameColor } from "./PaiXingLineSameColor";

// 牌型：同花顺
// 特征：5张牌点相连且花色相同的单牌连牌顺序【3-4-5-6-7-8-9-10-J-Q-K-A】只能单向连牌，不能循环连牌，同牌点的牌不能用2次
export class PaiXing_1570_9 extends PaiXingLineSameColor {
    constructor(config: PaiXingConfig) {
        super(config, config.typeRule.args[0], 1);
    };
}