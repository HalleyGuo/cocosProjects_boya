/**
 * Name = PaiXing_1570_2
 * URL = db://assets/package/subGame/ddz/gameScript/common/ai/paixing/PaiXing_1570_1.ts
 * Time = Wed Jul 24 2024 09:31:12 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { PaiXingConfig } from "../CardConfig";
import { PaiXingLine } from "./PaiXingLine";

// 牌型：顺子/单龙
// 特征：由3组牌点相邻的牌组成，每组都由1张牌组成，对花色无要求
// 例如：(3 4 5)、(6 7 8 9 10)
// 范围：3-4-5-...-Q-K-A
export class PaiXing_1570_1 extends PaiXingLine {
    /** 实例化 */
    constructor(config: PaiXingConfig) {
        let sameCount = 1
	    let minLength = 5
	    let lineArgs = "3-4-5-6-7-8-9-10-J-Q-K-A"
        super(config, sameCount, minLength, lineArgs);
    };
}