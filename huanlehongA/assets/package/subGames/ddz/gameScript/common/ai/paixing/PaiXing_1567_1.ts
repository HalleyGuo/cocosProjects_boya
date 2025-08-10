/**
 * Name = PaiXing_1567_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1567_1.ts
 * Time = Tue Jul 23 2024 17:30:43 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingTongZhang } from "./PaiXingTongZhang";
 
// 牌型：对子
// 特征：牌点相同的两张牌，不区分花色
export class PaiXing_1567_1 extends PaiXingTongZhang {
    constructor(config: PaiXingConfig) {
        super(config, 2, 2);
    }
}