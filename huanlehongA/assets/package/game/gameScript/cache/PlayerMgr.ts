import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { GConstants } from "../../../base/config/GameConstant";
import { Encrypt } from "../../../base/framework/crypto/Encrypto";
import { BaseCache } from "../../../base/framework/vc/BaseCache";
import { AppControler } from "../../../base/proj/controllers/AppControler";
import { GJConstant } from "../common/GJConstant";
import { Common } from "../common/idl/Common";
import { RoomMgr } from "./RoomMgr";


export interface Observer {
	updatePlayerList(data: Common.UserInfo[]): void;
	updateCardsCount():void;
}


  


export class PlayerMgr extends BaseCache {
    public playerList?: Common.UserInfo[] = [];
    public myPlayerInfo?: Common.UserInfo = null;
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
	public setPlayerList(data: Common.UserInfo[]): void {
		this.parseUseInfo(data);
		this.checkRobotInfo(data)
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
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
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
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		return myPlayer?.cards
	}
	
	public resetMyhands(){
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		if(this._checkPlayer(myPlayer)){
			myPlayer.cards = [];
		}
	}

	public getLastMyhands(): number{
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		return myPlayer?.cards[myPlayer?.cards.length - 1];
	}

	public includesMyhands(opCard?:number): boolean{
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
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
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		return myPlayer?.cards[index];
	}

	public dumpMyHands(){
		let myPlayer:Common.UserInfo = PlayerMgr.getInstance().getMyPlayerInfo();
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
			let player :Common.UserInfo = this.findPlayerWithSeatId(i+1);
			if(this._checkPlayer(player)){
				player.cardCount = cardsCount[i];
			}
		}
	}

	public findOtherPlayer():Common.UserInfo[]{
		return this.playerList.filter(user => user.seatId === RoomMgr.getInstance().mySeatId);
	}

	public findPlayerWithUserId( userId: number): Common.UserInfo {
		return this.playerList.filter(user => user.userId === userId)[0];
	}

	public findPlayerWithSeatId( seatId: number): Common.UserInfo {
		return this.playerList.filter(user => user.seatId === seatId)[0];
	}

	public getMyPlayerInfo(): Common.UserInfo{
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
	public addPlayerList(info: Common.UserInfo | Common.UserInfo[]): void {
		this.parseUseInfo(info);
		if (Array.isArray(info)) {
			const newItems = info.filter(item => !this.playerList.some(({ userId }) => userId === item.userId));
			this.checkRobotInfo(newItems)
			this.playerList.push(...newItems);
		} else {
			
			const exists = this.playerList.some(user => user.userId === info.userId);
			if(!exists){
				this.checkRobotInfo(info)
				this.playerList.push(info);
			}
		}
		this.playerList = this.sortPlayersBySeatId(this.playerList, RoomMgr.getInstance().mySeatId);
	}

	public initRobotInfo(userId: number){
        userId = Utils.number_valueOf(userId);
        if(userId > 9000000 && userId < 10000000){
            // 判断是否为机器人ID
            let result = GCache.User.getRobotInfo(userId)
            if(result){
                return {
                    nick: result.nick, 
                    url: result.icon, 
                    userId: result.mid,
                    cid: result.cid
                };
            }
        }
    }

    /**
     * 校验机器人信息
     * @param info 
     */
    private checkRobotInfo(info: Common.UserInfo | Common.UserInfo[]){
        let self = this;
        function initRotobInfo(data: Common.UserInfo){
            let userId = data?.userId
            if(userId && data?.gameUserInfo){
                let result = self.initRobotInfo(userId);
                if(result){
                    data.gameUserInfo.robotInfo = result;
                }
            }
        }
        if (Array.isArray(info)) {
            info.forEach(item => {
                initRotobInfo(item);
            });
        }else{
            initRotobInfo(info)
        }
    }

    /**
     * 获取用户昵称
     * @param info 
     */
    public getUserNick(gameUserInfo: Common.GameUserInfo){
        let nick = gameUserInfo?.nickName
        if(gameUserInfo?.robotInfo?.nick){
            nick = gameUserInfo?.robotInfo?.nick;
        }
        return nick || "";
    }

    /**
     * 获取用户头像地址
     * @param player 
     * @param isBig: true：大头像；false：小头像 
     */
    public getUserAvatar(gameUserInfo: Common.GameUserInfo, isBig = false){
        let url = isBig == true ? gameUserInfo?.avatar_b :gameUserInfo?.avatar_s;
        if(gameUserInfo?.robotInfo?.url){
            url = gameUserInfo?.robotInfo?.url;
        }
        return url || "";
    }

	//将玩家str解析
	public parseUseInfo(info: Common.UserInfo | Common.UserInfo[]){
		if (Array.isArray(info)) {
			info.forEach(item => {
				item.gameUserInfo = this.checkUserAvatarInfo(Encrypt.JsonDecode(item.strUserInfo), item.userId);
				this.checkAndSetRandomLadderScore(item)
			});
		} else {
			info.gameUserInfo = this.checkUserAvatarInfo(Encrypt.JsonDecode(info.strUserInfo), info.userId);
			this.checkAndSetRandomLadderScore(info)
		}
	}

	/**
	 * 校验用户头像信息
	 * @param gameUserInfo 
	 */
	public checkUserAvatarInfo(gameUserInfo:Common.GameUserInfo, userId:number){
		if(gameUserInfo){
			if(gameUserInfo?.platform == "miniGame"){
				// 小游戏用户
			}else{
				let result = GCache.User.getRobotInfo(userId)
				gameUserInfo.avatar_b = result?.icon || "";
				gameUserInfo.avatar_s = result?.icon || "";
				gameUserInfo.avatar_m = result?.icon || "";
			}
		}else{
			gameUserInfo = {
				appid: 0,
				avatar_b: "",
				avatar_m: "",
				avatar_s: "",
				cid: 0,
				city: "",
				crystal: 0,
				diamond: 0,
				drawCount: 0,
				exp: 0,
				gold: 0,
				headBox: "",
				ladderScore: 0,
				level: "",
				loseCount: 0,
				m_identity: 0,
				money: 0,
				nickName: "",
				sex: 0,
				userId: 0,
				winCount: 0
			}
		}
		return gameUserInfo;
	}

	checkAndSetRandomLadderScore(info: Common.UserInfo): void {
	    if (info.gameUserInfo.ladderScore === null || info.gameUserInfo.ladderScore === undefined){
			info.gameUserInfo.ladderScore = Utils.Rand(10, 900)
		}
	}

	//删除玩家
	public deletePlayerList(info: Common.UserInfo | Common.UserInfo[]): void {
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

	/**
	 * 删除其它玩家的信息
	 */
	public removeOtherPlayers(): void {
		this.playerList = this.playerList.filter(item => item.userId == GCache.User.getUserMid());
	}

	/**游戏结束重置用户状态 */
    resetPlayerStatus():void {
        this.playerList.forEach((value, index, array) => {
            value.isReady = 0;
            value.isAi = 0;
        })
    }

	/** 校验用户信息是否存在 */
	private _checkPlayer(player :Common.UserInfo): boolean{
		if(player !== null && player !== undefined){
			return true;
		}
		return false;
	}
    
	getPlayerReadyStatus(userId:number):boolean{
		let player :Common.UserInfo = this.findPlayerWithUserId(userId);
		if(this._checkPlayer(player)){
			return player.isReady == 1;
		}
		return false;
	}
	/**更新准备状态 */
	updatePlayerReadyStatus(userId:number, isReady: number):void {
		let player :Common.UserInfo = this.findPlayerWithUserId(userId);
		if(this._checkPlayer(player)){
			player.isReady = isReady;
		}
	}

	updatePlayerMoney(moneys:number[]):void {
		for (let i = 0; i < moneys.length; i++) {
			let player :Common.UserInfo = this.findPlayerWithSeatId(i+1);
			if(this._checkPlayer(player)){
				player.money = moneys[i];
                if (GCache.SelectGame.isInMatchRoom()) {
	
				} else if (GCache.SelectGame.isInPrivateRoom()) {
	
				} else {
					if(player.userId === GCache.User.getUserMid()){
						GCache.User.updateUserMoneyByID(0, player.money);
					}
				}
			}
		}
	}

	updateLeftCards(resp: Common.UserCardInfo[]):void {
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
		let player :Common.UserInfo = this.findPlayerWithUserId(userId);
		if(this._checkPlayer(player)){
			player.isAi = isAi;
		}
	}

	// 把要出的牌opCards 从手牌中删除
	removeHandCard(uid: number, opCards: number[]){
        // this.print("removeHandCard",opCards, this.dumpHands(opCards));
        
		let player = this.findPlayerWithUserId(uid);

		if(player) {
			Utils.arrayDeleteItemInArray(player.cards, opCards);
			player.cardCount -= opCards.length;
		}
	}

	// /**更新革命状态 */
	// updatePlayerRevoStatus(userId:number, stat: number):void {
	// 	let player :Common.UserInfo = this.findPlayerWithUserId(userId);
	// 	if(this._checkPlayer(player)){
	// 		player.revoStat = stat;
	// 	}
	// }

	sortPlayersBySeatId(playerList: Common.UserInfo[], mySeatId: number): any[] {
        const sortedPlayers: Common.UserInfo[] = [];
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

    getIsAllReady() {
        if(this.playerList == null || this.playerList.length < GJConstant.GjPlayerMaxNum) {
            return false;
        }

        let isAllReady = true;
        this.playerList.forEach((player) => {
            if(player.isReady == 0) {
                isAllReady = false;
            }
        });
        return isAllReady;
    }

	addSelfWinLoseCount(isWin = false) {
		let selfInfo = this.getMyPlayerInfo();
		if(selfInfo) {
			let updateID = GConstants.UserGameRecodeKey.Win
			if(isWin) {
				selfInfo.gameUserInfo.winCount += 1;
			}
			else {
				updateID = GConstants.UserGameRecodeKey.Lose
				selfInfo.gameUserInfo.loseCount += 1;
			}
			let count = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, updateID);
			count += 1;
			GCache.User.updateGamePlayRecordByKey(ClientInfo.CurrentGameID, updateID, count);
		}
	}
}