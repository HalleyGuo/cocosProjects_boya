
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { GConstants } from "../../../base/config/GameConstant";
import { BaseCache } from "../../../base/framework/vc/BaseCache";
import { BHConstant } from "../common/BHConstant";
import { Common } from "../common/idl/Common";
import { Observer } from "./PlayerMgr";
export class RoomMgr extends BaseCache {
    public roomInfo?: Common.RoomInfo = null;
    public roomCfg?:Common.RoomCfg = null;
    public mySeatId: number = null;
    public totalCardCount?: number = null;
    public remainCardsCount?: number = 0;
    public selectFanGangCards: number = null;
    public timePass?: number = 0;
    public paoCards: number[]  = null;
    public paoCardsMap: {[key: number] : boolean} = null;
    private static instance: RoomMgr | null = null;
    
    private observers: Observer[] = [];


    constructor(name = "") {
		super(name);
	};
    public static getInstance(): RoomMgr {
        if (!RoomMgr.instance) {
            RoomMgr.instance = new RoomMgr();
        }
        return RoomMgr.instance;
    }
    //更新房间信息list数据
    public addObserver(observer: Observer): void {
        this.observers.push(observer);
    }
    
    public removeObserver(observer: Observer): void {
        const index = this.observers.indexOf(observer);
        if (index !== -1) {
            this.observers.splice(index, 1);
        }
    }
    
    public notifyObservers(): void {
        for (const observer of this.observers) {
            observer.updateCardsCount();
        }
    }
    
    getRoomInfoData(GameID?: number){
        let gameData = GCache.SelectGame.getServerGameLevelTabListByGameID(GameID);
        let roomInfo = null;
        if(this.roomCfg && gameData){
            gameData?.forEach(gameInfo => {
                let dataArr = gameInfo.data;
                for (const key in dataArr) {
                    if (dataArr.hasOwnProperty(key)) {
                        const info = dataArr[key];
                        if(info.level === this.roomCfg?.level){
                            roomInfo = info;
                            roomInfo.play_mode_name = gameInfo.tab_name;
                        }
                    }
                }
            });
        }
        return roomInfo;
    }

    public updateRoomInfo(resp: Common.RoomInfo){
        // GCache.Desk.updateRoomInfo(resp.roomInfo);
        
        this.roomInfo = resp;
        this.roomCfg = resp.roomCfg;
        this.mySeatId = resp.user.seatId;
        if(this.roomCfg && this.roomCfg.level){
			GCache.SelectGame.updateIntoGameLevel(this.roomCfg.level);// 记录当前场次
		}
    }
    
    public updatePaoCards(paoCard: number[]){
        this.paoCards = paoCard;
        this.paoCardsMap = {};

        if(!Utils.table_isEmpty(paoCard)) {
            paoCard.forEach((value, index, array) => {
                this.paoCardsMap[value] = true;
            })
        }
    }

    public resetPaoCards() {
        this.paoCards = null;
        this.paoCardsMap = null;
    }

    public resetMultiple() {
       if (this.roomInfo) {
            this.roomInfo.multiples = [];
       }
    }

    //清理房间数据
	public clear(): void {
		this.resetPaoCards();
        GCache.PrivateData.clearChatHistoryData();
	}

    getRoomStat() {
        if(this.roomInfo) {
            return this.roomInfo.roomStat;
        }

        return GConstants.GamePlayState.WAIT;
    }

    setRoomStat(stat) {
        if(this.roomInfo) {
            this.roomInfo.roomStat = stat;
        }
    }

    // 增加倍数
    addMultiple(type, times = null) {
        if(!times) {
            times = BHConstant.multipleInfo[type];
        }
        if(!times) {
            return;
        }

        if(!this.roomInfo) {
            return;
        }
        this.roomInfo.multiples.push({
            type,
            multiple: times
        })
    }

    // 获取倍数
    getMultipleTimes() {
        if(!this.roomInfo) {
            return 1;
        }
        let times = 1;
        this.roomInfo.multiples.forEach(v => {
            times *= v.multiple;
        })

        return times;
    }
}