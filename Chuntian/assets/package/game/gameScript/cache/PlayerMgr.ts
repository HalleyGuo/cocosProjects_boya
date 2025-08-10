import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { BaseCache } from "../../../base/framework/vc/BaseCache";
import { AppControler } from "../../../base/proj/controllers/AppControler";
import { GJConstant } from "../common/GJConstant";
import { Common } from "../common/idl/Common";
import { Game } from "../common/idl/Game";
import { RoomMgr } from "./RoomMgr";


export interface Observer {
	updatePlayerList(data: Game.UserInfo[]): void;
	updateCardsCount():void;
}


  


export class PlayerMgr extends BaseCache {
    public playerList?: Game.UserInfo[] = [];
    public myPlayerInfo?: Game.UserInfo = null;
	public gangCount?: number = 0;
	public observers: Observer[] = [];
	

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
	addObserver(observer: Observer) {
		this.observers.push(observer);
	}
	
	  // 取消注册观察者
	removeObserver(observer: Observer) {
		const index = this.observers.indexOf(observer);
		if (index !== -1) {
			this.observers.splice(index, 1);
		}
	}
	public setPlayerList(data: Game.UserInfo[]): void {
		this.parseUseInfo(data);
		this.playerList = this.sortPlayersBySeatId(data,RoomMgr.getInstance().mySeatId);
	}

	public resertPlayer():void{
		this.playerList = [];
	}

	updatePlayersLadderInfo(ladderInfos:any[]){
		ladderInfos.forEach((info)=>{
			for (let i = 0; i < this.playerList.length; i++) {
				const element = this.playerList[i];
				if (info.uid === element.userId){
					if (info.ladderScore !== undefined && info.ladderScore !== null){
						element.gameUserInfo.ladderScore = info.ladderScore;
					}
					element.gameUserInfo["ladderScoreChange"] = info.ladderScoreChange;
					break
				}
			}
		})
	}

	resetPlayerLadderInfo(){
		for (let i = 0; i < this.playerList.length; i++) {
			this.playerList[i].gameUserInfo["ladderScoreChange"] = null;
		}
	}

	public notifyObservers(): void {
		for (const observer of this.observers) {
		  	observer.updatePlayerList(this.playerList);
		}
	}

	public updateMyhands(nums:number[]){
		// this.print("updateMyhands",nums, this.dumpHands(nums))
        this.dumpMyHands();
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		if(this._checkPlayer(myPlayer)){
			myPlayer.cards = nums;
			if(ClientInfo.DEBUG == true && myPlayer.cards.length == 0){
				// throw new Error('手牌数据异常，手牌被清空了');
				AppControler.getInstance().showToast('手牌数据异常，手牌被清空了');
			}
		}
        this.dumpMyHands();
	}

	public getMyhands(): number[]{
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		return myPlayer?.cards
	}
	
	public resetMyhands(){
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		if(this._checkPlayer(myPlayer)){
			myPlayer.cards = [];
		}
	}

	public getLastMyhands(): number{
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		return myPlayer?.cards[myPlayer?.cards.length - 1];
	}

	public includesMyhands(opCard?:number): boolean{
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		let inList = false;
		for (let i = 0; i < myPlayer?.cards.length; i++) {
            let cardNum = myPlayer.cards[i]
            if(cardNum === opCard){
                inList = true;
                break;
            }
        }
		return inList;
	}

	public getHandCardByIndex(index:number):number{
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		return myPlayer?.cards[index];
	}

	public dumpMyHands(){
		let myPlayer:Game.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		let majiangMap:string[] = [];
		if(myPlayer && myPlayer.cards){
			
			this.print("dumpMyHands", myPlayer.cards)
		}
	}

	// public dumpHands(leftCards){
	// 	let majiangMap:string[] = [];
	// 	for (let i = 0; i < leftCards.length; i++) {
    //         let cardStr = CardUtil.getCardValue(leftCards[i]);
	// 		majiangMap.push(MahjongMap.get(cardStr));
    //     }
    //     return majiangMap;
	// }

	public updatePlayerCardsNum(cardsCount:number[]){
		for (let i = 0; i < cardsCount.length; i++) {
			let player :Game.UserInfo = this.findPlayerWithSeatId(i+1);
			if(this._checkPlayer(player)){
				player.cardCount = cardsCount[i];
			}
		}
	}

	public findOtherPlayer():Game.UserInfo[]{
		return this.playerList.filter(user => user.seatId === RoomMgr.getInstance().mySeatId);
	}

	public findPlayerWithUserId( userId: number): Game.UserInfo {
		return this.playerList.filter(user => user.userId === userId)[0];
	}

	public findPlayerWithSeatId( seatId: number): Game.UserInfo {
		return this.playerList.filter(user => user.seatId === seatId)[0];
	}

	public getMyPlayerInfo(): Game.UserInfo{
		this.myPlayerInfo = this.findPlayerWithUserId(GCache.User.getUserMid());
		return this.myPlayerInfo;
	}

	/**更新用户自己的资产 */
	public updateMyMoney(money: number){
		for (let i = 0; i < this.playerList.length; i++) {
			if(this.playerList[i].userId === GCache.User.getUserMid()){
				this.playerList[i].money = money;
				break;
			}
		}
	}

    //增加玩家
	public addPlayerList(info: Game.UserInfo | Game.UserInfo[]): void {
		this.parseUseInfo(info);
		if (Array.isArray(info)) {
			const newItems = info.filter(item => !this.playerList.some(({ userId }) => userId === item.userId));
			this.playerList.push(...newItems);
		} else {
			
			const exists = this.playerList.some(user => user.userId === info.userId);
			if(!exists){
				this.playerList.push(info);
			}
		}
		this.playerList = this.sortPlayersBySeatId(this.playerList, RoomMgr.getInstance().mySeatId);
	}
	//将玩家str解析
	public parseUseInfo(info: Game.UserInfo | Game.UserInfo[]){
		if (Array.isArray(info)) {
			info.forEach(item => {
				item.gameUserInfo = this.checkUserAvatarInfo(JSON.parse(item.strUserInfo));
				this.checkAndSetRandomLadderScore(item)
			});
		} else {
			info.gameUserInfo = this.checkUserAvatarInfo(JSON.parse(info.strUserInfo));
			this.checkAndSetRandomLadderScore(info)
		}
	}

	/**
	 * 校验用户头像信息
	 * @param gameUserInfo 
	 */
	public checkUserAvatarInfo(gameUserInfo:Game.GameUserInfo){
		if(gameUserInfo != null){
			if(gameUserInfo?.platform == "miniGame"){
				// 小游戏用户
			}else{
				// app用户，用户头像清空，使用默认头像
				gameUserInfo.avatar_b = "";
				gameUserInfo.avatar_s = "";
				gameUserInfo.avatar_m = "";
			}
		}
		return gameUserInfo;
	}

	checkAndSetRandomLadderScore(info: Game.UserInfo): void {
	    if (info.gameUserInfo.ladderScore === null || info.gameUserInfo.ladderScore === undefined){
			info.gameUserInfo.ladderScore = Utils.Rand(10, 200)
		}
	}

	//删除玩家
	public deletePlayerList(info: Game.UserInfo | Game.UserInfo[]): void {
		if (Array.isArray(info)) {
			this.playerList = this.playerList.filter((item) =>
				!info.some((otherItem) => otherItem.userId === item.userId)
			);
		} else {
			this.playerList = this.playerList.filter(item => item.userId !== info.userId);
		}
		this.playerList = this.sortPlayersBySeatId(this.playerList,RoomMgr.getInstance().mySeatId);
	}
	

    //清理房间数据
	public clear(): void {
		this.playerList = [];
	}

	/**游戏结束重置用户状态 */
    resetPlayerStatus():void {
        this.playerList.forEach((value, index, array) => {
            value.isReady = 0;
            value.isAi = 0;
        })
    }

	/** 校验用户信息是否存在 */
	private _checkPlayer(player :Game.UserInfo): boolean{
		if(player !== null && player !== undefined){
			return true;
		}
		return false;
	}
    
	getPlayerReadyStatus(userId:number):boolean{
		let player :Game.UserInfo = this.findPlayerWithUserId(userId);
		if(this._checkPlayer(player)){
			return player.isReady == 1;
		}
		return false;
	}
	/**更新准备状态 */
	updatePlayerReadyStatus(userId:number, isReady: number):void {
		let player :Game.UserInfo = this.findPlayerWithUserId(userId);
		if(this._checkPlayer(player)){
			player.isReady = isReady;
		}
	}

	updatePlayerMoney(uid, money):void {
			let player :Game.UserInfo = this.findPlayerWithSeatId(uid);
			if(this._checkPlayer(player)){
				player.money = money;
                if (GCache.SelectGame.isInMatchRoom()) {
	
				} else if (GCache.SelectGame.isInPrivateRoom()) {
	
				} else {
					if(player.userId === GCache.User.getUserMid()){
						GCache.User.updateUserMoneyByID(0, player.money);
					}
				}
			}
	}

	updateLeftCards(resp: Game.DealCardInfo[]):void {
		this.print("updateLeftCards",resp)
		
		for(let index = 0; index < resp.length; ++index) {
			let dealCard = resp[index];
			let user = this.findPlayerWithUserId(dealCard.uid);
			if(this._checkPlayer(user)){
				user.cardCount = dealCard.count;
				user.cards = dealCard.cards;
			}
		}
	}
	
	// public userOperationResult(resp:Game.OperationResult) : void {
	// 	PlayerMgr.getInstance().userOperationResult(resp);
	// }

	deletePlayerLeave(userId:number):void {
		this.playerList = this.playerList.filter(item => item.userId !== userId);
	}
	
	updatePlayerAiStatus(userId:number,isAi:number):void {
		let player :Game.UserInfo = this.findPlayerWithUserId(userId);
		if(this._checkPlayer(player)){
			player.isAi = isAi;
		}
	}

	// 把要出的牌opCards 从手牌中删除
	removeHandCard(uid: number, opCards: number[], num: number){
        // this.print("removeHandCard",opCards, this.dumpHands(opCards));
        
		let player = this.findPlayerWithUserId(uid);

		if(player) {
			Utils.arrayDeleteItemInArray(player.cards, opCards);
			player.cardCount = num;
		}
	}

	// /**更新革命状态 */
	// updatePlayerRevoStatus(userId:number, stat: number):void {
	// 	let player :Game.UserInfo = this.findPlayerWithUserId(userId);
	// 	if(this._checkPlayer(player)){
	// 		player.revoStat = stat;
	// 	}
	// }

	sortPlayersBySeatId(playerList: Game.UserInfo[], mySeatId: number): any[] {
        const sortedPlayers: Game.UserInfo[] = [];
        const myPlayer = playerList.find((player) => player.seatId === mySeatId);
      
        if (myPlayer) {
          sortedPlayers.push(myPlayer);
      
		  let playerMaxNum = GJConstant.GjPlayerMaxNum;
          for (let i = 1; i < playerMaxNum; i++) {
              const player = playerList.find((p) => (p.seatId - mySeatId + playerMaxNum) % playerMaxNum === i);
              if (player) {
                sortedPlayers.push(player);
              }
          }
        }
        return sortedPlayers;
    }

	getLocalSeatId(seatId: number) {
		let mySeatId = RoomMgr.getInstance().mySeatId;

		let playerMaxNum = GJConstant.GjPlayerMaxNum;
		return (seatId - mySeatId + playerMaxNum) % playerMaxNum;
	}

	getServerSeatId(localSeatId: number) {
		let mySeatId = RoomMgr.getInstance().mySeatId;
        
		let playerMaxNum = GJConstant.GjPlayerMaxNum;
		return (localSeatId + mySeatId - 1) % playerMaxNum + 1;
	}

	getLocalSeatIdByUid(uid: number) {
		let seatId = 0;
		let playerInfo = this.findPlayerWithUserId(uid);
		if(playerInfo) {
			seatId = this.getLocalSeatId(playerInfo.seatId);
		}
		return seatId;
	}

	getIsMyPlayerAi() {
		if(!this.myPlayerInfo) {
			return false;
		}

		return this.myPlayerInfo.isAi == 1;
	}
}