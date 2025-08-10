
import { sys, Vec3 } from "cc";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { GConstants, StoreKey } from "../../../base/config/GameConstant";
import { BaseCache } from "../../../base/framework/vc/BaseCache";
import { Observer } from "./PlayerMgr";
import { LocalStorage } from "../../../base/framework/LocalStorage";
export class RoomMgr extends BaseCache {
    public roomInfo? = null;
    public roomCfg? = null;
    public mySeatId: number = null;
    public totalCardCount?: number = null;
    public remainCardsCount?: number = 0;
    public quanCount?: number = 0;
    public bankSeatId: number = 0;
    public selectFanGangCards: number = null;
    public timePass?: number = 0;
    public paoCards: number[]  = null;
    public paoCardsMap: {[key: number] : boolean} = null;
    public gameData: {[key: string]: any} = {};
    public roomSettleInfo = null;
    public isMyOutCardTurn: boolean = false;
    public lastShowCard: number = 0;

    public discardCardList = [];

    public jiaoBaoCanOutCard = [];

    // 卡牌文字是否显示图片
    private _isCardWordShowImage = false;

    private static instance: RoomMgr | null = null;
    
    private observers: Observer[] = [];

    private _outCardPos: null | Vec3 = null;

    get outCardPos () {
        return this._outCardPos;
    }
    set outCardPos (pos) {
        this._outCardPos = pos;
    }

    constructor(name = "") {
		super(name);

        this._isCardWordShowImage = LocalStorage.get(StoreKey.GAME_IS_CARD_WORD_IMAGE, false);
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
        this.discardCardList = [];
        // this.lastShowCard = 0;
        this.jiaoBaoCanOutCard = [];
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

    getRoomSettleInfoBySeatId(userId: number): any {
        return this.roomSettleInfo?.playerInfo?.filter(item => item.userId === userId)[0];
    }

     /**更新用户天梯信息 */
     updatePlayersLadderInfo(ladderInfos:any[]){
		ladderInfos.forEach((info)=>{
			for (let i = 0; i < this.roomSettleInfo?.playerInfo?.length; i++) {
				const element = this.roomSettleInfo.playerInfo[i];
				if (info.userId == element.userId){
					if (info.ladderScore !== undefined && info.ladderScore !== null){
						element.gameUserInfo.ladderScore = info.ladderScore;
					}
					element.gameUserInfo["ladderScoreChange"] = info.ladderScoreChange;
					break
				}
			}
		})

        this.roomSettleInfo?.playerInfo.forEach((player)=>{            
            if (player.gameUserInfo["ladderScoreChange"] === undefined || player.gameUserInfo["ladderScoreChange"] === null){
                let ladderScoreChange
                let winMoney = player?.turnMoney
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

    switchCardWordImageShow() {
        this._isCardWordShowImage = !this._isCardWordShowImage;

        LocalStorage.set(StoreKey.GAME_IS_CARD_WORD_IMAGE, this._isCardWordShowImage);
    }

    get isCardWordShowImage() {
        return this._isCardWordShowImage;
    }

    addSelfDiscard(discard) {
        this.discardCardList.push(discard);
    }

    checkHasDiscard(card) {
        if(this.discardCardList.indexOf(card) != -1) {
            return true;
        }
        
        return false;
    }
}