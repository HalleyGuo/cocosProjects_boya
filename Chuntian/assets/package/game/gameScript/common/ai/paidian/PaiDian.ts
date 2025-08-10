/**
 * Name = PaiDian
 * URL = db://assets/package/game/gameScript/common/ai/paidian/PaiDian.ts
 * Time = Mon Jul 22 2024 11:07:59 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Logger } from "../../../../../../utils/Logger";
import { GameAiCardSortInfo, PaiXingConfig } from "../CardConfig";

 
export class PaiDian {
    public config: PaiXingConfig;

    constructor(config: PaiXingConfig) {
        this.config = config;
    }

    main(data: GameAiCardSortInfo): {[key: number]: number} {
        return {};
    }

    print(...args: any[]) {
		Logger.logView(5, args);
	}
}