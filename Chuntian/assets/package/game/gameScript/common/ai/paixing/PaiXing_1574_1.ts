/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXing_1574_1.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhang } from "./PaiXingTongZhang";

// 牌型：一个参数的同张牌型，根据参数决定是几同张
// 特征：牌点相同的N张牌，不区分花色

// 注意！！！牌张数必须 >= 2
export class PaiXing_1574_1 extends PaiXingTongZhang {
    constructor(config: PaiXingConfig) {
        let num = config.typeRule.args[0]
        super(config, num, num);
    };
}