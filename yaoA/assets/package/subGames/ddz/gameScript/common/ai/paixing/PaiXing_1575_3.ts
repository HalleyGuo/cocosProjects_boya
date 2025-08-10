/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1575_3.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingZuPaiDaiPai } from "./PaiXingZuPaiDaiPai";

// 牌型：四带2
// 特征：4张牌点相同的的牌+任意2张其它牌

// 注意！！！牌张数必须 >= 2
export class PaiXing_1575_3 extends PaiXingZuPaiDaiPai {
    constructor(config: PaiXingConfig) {
        let sameCount = config.typeRule.args[0];
		let lineArgs = config.typeRule.args[1];
		let carryCount = config.typeRule.args[2];
        let isCarrySame = config.typeRule.args[3]
        super(config, sameCount, 1, carryCount, lineArgs, isCarrySame);
    };
}