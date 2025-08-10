/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1575_3.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhangDaiPai } from "./PaiXingTongZhangDaiPai";

// 牌型：四带3
// 特征：4张牌点相同的的牌+任意3张其它牌

// 注意！！！牌张数必须 >= 2
export class PaiXing_1575_3 extends PaiXingTongZhangDaiPai {
    constructor(config: PaiXingConfig) {
        let sameCount = 4
        let num = config.typeRule.args[0]
        super(config, sameCount, num);
    };
}