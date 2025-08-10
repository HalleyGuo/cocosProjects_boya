import { GCache } from "../../base/cache/GCache";
import { BaseCache } from "../../base/framework/vc/BaseCache";
import { Common } from "../common/idl/Common";

export class PlayerMgr extends BaseCache {
    private static instance: PlayerMgr | null = null;
    constructor(name = "") {
		super(name);
	};
    public static getInstance(): PlayerMgr {
        if (!PlayerMgr.instance) {
            PlayerMgr.instance = new PlayerMgr();
        }
        return PlayerMgr.instance;
    }

	public findPlayerWithUserId( userId: number): Common.IPlayerInfo {
		return this.playerList.filter(user => user.userId === userId)[0];
	}

	public findPlayerWithSeatId( seatId: number): Common.IPlayerInfo {
		return this.playerList.filter(user => user.seatId === seatId)[0];
	}

	public getMyPlayerInfo(): Common.IPlayerInfo{
		return this.findPlayerWithUserId(GCache.User.getUserMid());
	}

    get playerList(): Common.IPlayerInfo[] {
        let playerList = GCache.Desk.getPlayerSortSeat();

        let list: Common.IPlayerInfo[] = [];
        playerList.forEach((value, index, array) => {
            let info: Common.IPlayerInfo = {
                seatId: value.serverSeatID,
                userId: value.mid,
                isReady: GCache.Desk.getPlayerReadyStateByMid(value.mid)? 1: 0,
                money: value.money,
                gameUserInfo: {
                    appid: 0,
                    avatar_b: value.head,
                    avatar_m: value.head,
                    avatar_s: value.head,
                    cid: 0,
                    city: "",
                    crystal: 0,
                    diamond: 0,
                    drawCount: value.drawCount,
                    exp: value.exp,
                    gold: 0,
                    headBox: "",
                    ladderScore: value.ladderScore,
                    level: "",
                    loseCount: value.loseCount,
                    m_identity: 0,
                    money: value.money,
                    nickName: value.nickname,
                    sex: value.sex,
                    userId: value.mid,
                    winCount: value.winCount,
                    friendTotal: value["friendTotal"] || 0,
                    friendWin: value["friendWin"] || 0,
                    vipLevel: value["vipLevel"] || 0,
                }
            };

            list.push(info);
        });

        return list;
    }

    // //清理房间数据
	// public clear(): void {
	// 	// this.playerList = [];
	// }
    
    /** 校验用户信息是否存在 */
	private _checkPlayer(player :Common.IPlayerInfo): boolean{
		if(player !== null && player !== undefined){
			return true;
		}
		return false;
	}
    
	// getPlayerReadyStatus(userId:number):number{
	// 	let player :Common.IPlayerInfo = this.findPlayerWithUserId(userId);
	// 	if(this._checkPlayer(player)){
	// 		return player.isReady;
	// 	}
	// 	return 0;
	// }

	/**更新准备状态 */
	updatePlayerReadyStatus(userId:number, isReady: number):void {
		// let player :Common.IPlayerInfo = this.findPlayerWithUserId(userId);
		// if(this._checkPlayer(player)){
		// 	player.isReady = isReady;
        //     // mark
		// }
        GCache.Desk.updatePlayerOnReady(userId, isReady)
	}

    /**更新用户资产 */
    updateUserProperty(property,value){
        if (GCache.SelectGame.isNormalRoom()) {
            GCache.User.updateUserMoneyByID(property,value);
        }
    }
}