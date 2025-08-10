/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1574_1.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhang } from "./PaiXingTongZhang";

// 牌型：炸弹
// 特征：4张牌点相同的的牌。

// 注意！！！牌张数必须 >= 2
export class PaiXing_1574_1 extends PaiXingTongZhang {
    constructor(config: PaiXingConfig) {
        let num = config.typeRule.args[0]
        super(config, num, num);
    };
}