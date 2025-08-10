
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { GConstants } from "../../../base/config/GameConstant";
import { BaseCache } from "../../../base/framework/vc/BaseCache";
import { Common } from "../common/idl/Common";
import { Observer } from "./PlayerMgr";
export class RoomMgr extends BaseCache {
    public roomInfo?: Common.RoomInfo = null;
    public roomCfg?:Common.RoomInfo = null;
    public mySeatId: number = null;
    public totalCardCount?: number = null;
    public remainCardsCount?: number = 0;
    public selectFanGangCards: number = null;
    public timePass?: number = 0;
    public paoCards: number[]  = null;
    public paoCardsMap: {[key: number] : boolean} = null;
    public gameData: {[key: string]: any} = {};
    public roomSettleInfo: any[] = null;
    public multipleTimes: number = 1;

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

    public updateRoomInfo(resp: Common.LoginInfo){
        GCache.Desk.updateRoomInfo(resp.roomInfo);
        
        this.roomCfg = resp.roomInfo;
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

    public updateGameData(field: string, data: any) {
        this.gameData[field] = data;
    }

    public getGameData(field: string): any {
        return this.gameData[field];
    }

    //清理房间数据
	public clear(): void {
		this.resetPaoCards();
        this.gameData = {};
        this.multipleTimes = 1;
	}

    getRoomStat() {
        // if(this.roomInfo) {
        //     return this.roomInfo.roomStat;
        // }

        return GConstants.GamePlayState.STOP;
    }

    setRoomStat(stat) {
        // if(this.roomInfo) {
        //     this.roomInfo.roomStat = stat;
        // }
    }

    updateRoomSettleInfo(data: any[]) {
        this.roomSettleInfo = data;
    }

    getRoomSettleInfo(): any[] {
        return this.roomSettleInfo;
    }

    getRoomSettleInfoBySeatId(uid: number): any {
        return this.roomSettleInfo.filter(item => item.uid === uid)[0];
    }

     /**更新用户天梯信息 */
     updatePlayersLadderInfo(ladderInfos:any[]){
		ladderInfos.forEach((info)=>{
			for (let i = 0; i < this.roomSettleInfo.length; i++) {
				const element = this.roomSettleInfo[i];
				if (info.uid == element.uid){
					if (info.ladderScore !== undefined && info.ladderScore !== null){
						element.gameUserInfo.ladderScore = info.ladderScore;
					}
					element.gameUserInfo["ladderScoreChange"] = info.ladderScoreChange;
					break
				}
			}
		})

        this.roomSettleInfo.forEach((player)=>{            
            if (player.gameUserInfo["ladderScoreChange"] === undefined || player.gameUserInfo["ladderScoreChange"] === null){
                let totalInfo = this.roomSettleInfo || []
                let ladderScoreChange
                let winMoney = totalInfo[player.seatId-1]?.turnMoney
                if (!winMoney){
                    ladderScoreChange = 0
                }else{
                    if (winMoney == 0){
                        ladderScoreChange = 0
                    }else if (winMoney > 0){
                        ladderScoreChange = GCache.LadderData.getLadderWinScore(GCache.SelectGame.getCurGameId());
                    }else{
                        ladderScoreChange = 0 - GCache.LadderData.getLadderLoseScore(GCache.SelectGame.getCurGameId())
                    }
                }
                player.gameUserInfo["ladderScoreChange"] = ladderScoreChange
                player.gameUserInfo.ladderScore = Math.max( (player.gameUserInfo.ladderScore || 0) + ladderScoreChange, 0)
            }
        })
	}

    addMultipleTimes(times) {
        this.multipleTimes = times;
    }

    getLaiZiCardList() {
        let laiZiList = this.getGameData("c_laiziList");
        if(!laiZiList || typeof laiZiList != "object") {
            return {};
        }

        return laiZiList;
    }

    getYaoACard() {
        let yaoAList = this.getGameData("c_yaoCardInfo");
        if(!yaoAList || typeof yaoAList != "object") {
            return 0;
        }

        return yaoAList[0];;
    }

    getAnGanCard() {
        let anCardList = this.getGameData("u_anCardInfo");
        if(!anCardList || typeof anCardList != "object") {
            return {};
        }

        return anCardList;;
    }
}