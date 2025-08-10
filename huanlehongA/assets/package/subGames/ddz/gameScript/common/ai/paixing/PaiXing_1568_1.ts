/**
 * Name = PaiXing_1568_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1568_1.ts
 * Time = Wed Jul 24 2024 15:25:19 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhang } from "./PaiXingTongZhang";

// 牌型：三条(三同张)，（梅花3，方块3，黑桃3）
// 特征：牌点相同的三张牌，不区分花色
export class PaiXing_1568_1 extends PaiXingTongZhang {
    constructor(config: PaiXingConfig) {
        super(config, 3, 3);
    };
}