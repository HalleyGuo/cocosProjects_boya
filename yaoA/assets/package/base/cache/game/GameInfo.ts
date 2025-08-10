/**
 * Name = Game
 * URL = db://assets/package/base/cache/game/Game.ts
 * Time = Fri May 24 2024 11:55:38 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 * 保存房间信息
 */

import { Vec3 } from "../../../../../extensions/build-copy-subgame-res/@types/packages/scene/@types/public";
import { BaseCache } from "../../framework/vc/BaseCache";


 
export class GameInfo extends BaseCache {
	// 用户位置
	private userPos: Vec3[] = [];
	// 房间信息位置
	private roomInfoPos: Vec3 = null;
    // 剩余牌数信息位置
    private remainInfoPos: Vec3 = null;
	
	/** 实例化 */
	constructor(superClass) {
        super("GameInfo");
	};

	/** 设置头像位置 */
	setUserPos(pos){
		console.log("nodeUser---设置头像位置")
		this.userPos = pos
	}

	/** 获取头像位置 */
	getUserPosByPosId(id): Vec3{
		return this.userPos[id] as Vec3
	}

	/**设置房间场次信息节点位置 */
	setRoomInfoPos(pos: Vec3){
		this.roomInfoPos = pos;
	}
	getRoomInfoPos(): Vec3{
		return this.roomInfoPos
	}

    /** 获取剩余牌数位置 */
    setRemainInfoPos(pos: Vec3){
		this.remainInfoPos = pos;
	}
	getRemainInfoPos(): Vec3{
		return this.remainInfoPos
	}
}

