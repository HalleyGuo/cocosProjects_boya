
import { Utils } from "../../../../../utils/Utils";
import { GCache } from "../../../../base/cache/GCache";
import { AppEvent } from "../../../../base/config/AppEvent";
import { EventManager } from "../../../../base/framework/manager/EventManager";
import { BaseCache } from "../../../../base/framework/vc/BaseCache";
import { DDZConstant } from "../common/DDZConstant";
import { Observer, PlayerMgr } from "./PlayerMgr";
export class RoomMgr extends BaseCache {
    public roomInfo? = null;
    public roomCfg? = null;
    public mySeatId: number = null;
    public totalCardCount?: number = null;
    public remainCardsCount?: number = 0;
    public selectFanGangCards: number = null;
    public timePass?: number = 0;
    public paoCards: number[]  = null;
    public paoCardsMap: {[key: number] : boolean} = null;
    public gameData: {[key: string]: any} = {};
    public roomSettleInfo = null;
    public selfOutCardTimeOut = 0;
    /**输牌广告配置 */
    private _lostAdConfig = {}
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
        let roomInfo = GCache.SelectGame.getCurRoomInfo();
        if(roomInfo){
            roomInfo.play_mode_name = roomInfo.tab_name;
        }
        if(roomInfo == null){
            let gameData = GCache.SelectGame.getServerGameLevelTabListByGameID(GameID);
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
        }
        return roomInfo;
    }

    public updateRoomInfo(resp){
        GCache.Desk.updateRoomInfo(resp);
        
        this.roomCfg = resp;
        resp.playerInfo.forEach(player => {
            if(player.userId == GCache.User.getUserMid()) {
                // this.mySeatId = player.seatId;
            }
        })
        this.mySeatId = resp.seatId;
        if(this.roomCfg && this.roomCfg.level){
			GCache.SelectGame.updateIntoGameLevel(this.roomCfg.level);// 记录当前场次
		}
    }

    public addRoomInfoConfig(resp){

        this.roomCfg = Utils.mergeObject(this.roomCfg, resp);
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
	public clear(isRelease = false): void {
		this.resetPaoCards();
        this.gameData = {};
        if(this.roomCfg) {
            this.roomCfg.landLordUserId = 0;
        }
        if(isRelease){
            this.roomInfo = null;
            this.roomCfg = null;
            this.paoCards  = null;
            this.paoCardsMap = null; 
            this.observers = [];
        }
	}

    getRoomStat() {
        // if(this.roomInfo) {
        //     return this.roomInfo.roomStat;
        // }

        return DDZConstant.GamePlayState.STOP;
    }

    setRoomStat(stat) {
        // if(this.roomInfo) {
        //     this.roomInfo.roomStat = stat;
        // }
    }

    updateRoomSettleInfo(data: any[]) {
        this.roomSettleInfo = data;
        if (GCache.SelectGame.isNormalRoom()) {
            let playerInfo = PlayerMgr.getInstance().getMyPlayerInfo()
            GCache.User.updateUserMoneyByID(0, playerInfo?.money)

            this._checkLostAd();
        }
    }

    /**检查输牌广告显示 */
    _checkLostAd(){
        this.updateLostAdConfig({}); // 清空上一次记录的结算广告配置信息
        let myInfo = this.getRoomSettleInfoBySeatId(RoomMgr.getInstance().mySeatId);
        if(myInfo){
            let isWin = myInfo.score >= 0
            if(isWin == false && !GCache.BankrupData.isMineBankrupt()){
                // 输牌并且是非破产状态下才会显示视频入口
                EventManager.dispatch(AppEvent.REQ_AD_GETLOSEAD,{outcome: 2, outcomeNum: myInfo.winMoney})
            }
        }
    }

    getRoomSettleInfo(): any[] {
        return this.roomSettleInfo;
    }

    getRoomSettleInfoBySeatId(userId: number): any {
        return this.roomSettleInfo.playerInfo.filter(item => item.userId === userId)[0];
    }

     /**更新用户天梯信息 */
     updatePlayersLadderInfo(ladderInfos:any[]){
		ladderInfos.forEach((info)=>{
			for (let i = 0; i < this.roomSettleInfo?.playerInfo?.length; i++) {
				const element = this.roomSettleInfo.playerInfo[i];
				if (info.userId == element.userId){
					if (element.gameUserInfo && info.ladderScore !== undefined && info.ladderScore !== null){
						element.gameUserInfo.ladderScore = info.ladderScore;
					}
                    if(element.gameUserInfo){
                        element.gameUserInfo["ladderScoreChange"] = info.ladderScoreChange;
                    }
					break
				}
			}
		})

        this.roomSettleInfo && this.roomSettleInfo.playerInfo.forEach((player)=>{            
            if (!Utils.table_isEmpty(player?.gameUserInfo)){
                if(player.gameUserInfo["ladderScoreChange"] === undefined || player.gameUserInfo["ladderScoreChange"] === null){
                    let ladderScoreChange
                    let winMoney = player?.turnMoney
                    if (!winMoney){
                        ladderScoreChange = 0
                    }else{
                        if (winMoney == 0){
                            ladderScoreChange = 0
                        }else if (winMoney > 0){
                            ladderScoreChange = GCache.LadderData.getLadderWinScore(GCache.SelectGame.getCurGameId())
                        }else{
                            ladderScoreChange = 0 - GCache.LadderData.getLadderLoseScore(GCache.SelectGame.getCurGameId())
                        }
                    }
                    player.gameUserInfo["ladderScoreChange"] = ladderScoreChange
                    player.gameUserInfo.ladderScore = Math.max( (player.gameUserInfo.ladderScore || 0) + ladderScoreChange, 0)
                }
            }
        })
	}

    resetInfo(){
        this.setMultipleTimes(1);
    }

    // 获取倍数
    setMultipleTimes(multiple) {
        if(!this.roomCfg) {
            return 1;
        }
        this.roomCfg.multipleTotal = multiple;
    }

    // 获取倍数
    getMultipleTimes() {
        if(!this.roomCfg || !this.roomCfg.multipleTotal) {
            return 1;
        }

        return this.roomCfg.multipleTotal;
    }
    /**
     * 获取输牌广告弹窗配置
     * @returns 
     */
    public getLostAdConfig(){
        return this._lostAdConfig;
    }
    /**
     * 更新输牌广告弹窗配置
     * @param data 
     */
    public updateLostAdConfig(data){
        this._lostAdConfig = data;
    }
}