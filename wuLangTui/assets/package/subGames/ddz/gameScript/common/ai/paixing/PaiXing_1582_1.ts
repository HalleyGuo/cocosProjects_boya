/**
 * Name = PaiXing_1574_1
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1572_1.ts
 * Time = Wed Jul 24 2024 15:40:26 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingLine } from "./PaiXingLine";

// 牌型：飞机
// 特征：二个及以上点数相邻的三张牌，2和王不可以连
export class PaiXing_1582_1 extends PaiXingLine {
    
    constructor(config: PaiXingConfig) {
        let sameCount = 4
        let minLength = 2
        let lineArgs = "3-4-5-6-7-8-9-10-J-Q-K-A";
        super(config, sameCount, minLength, lineArgs);
    };
}