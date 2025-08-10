import { GCache } from "../../base/cache/GCache";
import { BaseCache } from "../../base/framework/vc/BaseCache";

export class RoomMgr extends BaseCache {

    private static instance: RoomMgr | null = null;
    
    constructor(name = "") {
		super(name);
	};
    public static getInstance(): RoomMgr {
        if (!RoomMgr.instance) {
            RoomMgr.instance = new RoomMgr();
        }
        return RoomMgr.instance;
    }

    get mySeatId(): number {
        let seatId = GCache.Desk.mySelfPlayer.serverSeatID;
        return seatId;
    }
}