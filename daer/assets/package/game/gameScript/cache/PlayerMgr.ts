import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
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
    public playerList = [];
    public myPlayerInfo = null;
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

	public resetPlayerInfo():void{
		this.playerList.forEach(player => {
			player.isJiaoBao = false;
		})
	}

	updatePlayersLadderInfo(ladderInfos:any[]){
		ladderInfos.forEach((info)=>{
			for (let i = 0; i < this.playerList.length; i++) {
				const element = this.playerList[i];
				if (info.userId === element.userId){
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

	public findOtherPlayer(){
		return this.playerList.filter(user => user.seatId === RoomMgr.getInstance().mySeatId);
	}

	public findPlayerWithUserId( userId: number) {
		return this.playerList.filter(user => user.userId === userId)[0];
	}

	public findPlayerWithSeatId( seatId: number) {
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
	public addPlayerList(info): void {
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
        function mergeRobotInfo(data: Common.UserInfo){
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
                mergeRobotInfo(item);
            });
        }else{
            mergeRobotInfo(info)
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
	public parseUseInfo(info){
		if (Array.isArray(info)) {
			info.forEach(item => {
				if(item.userId == GCache.User.getUserMid()) {
					RoomMgr.getInstance().mySeatId = item.seatId;
				}
				item.gameUserInfo = this.checkUserAvatarInfo(Encrypt.JsonDecode(item.userInfo));
				this.checkAndSetRandomLadderScore(item)
			});
		} else {
			if(info.userId == GCache.User.getUserMid()) {
				RoomMgr.getInstance().mySeatId = info.seatId;
			}
			info.gameUserInfo = this.checkUserAvatarInfo(Encrypt.JsonDecode(info.userInfo));
			this.checkAndSetRandomLadderScore(info)
		}
	}

	/**
	 * 校验用户头像信息
	 * @param gameUserInfo 
	 */
	public checkUserAvatarInfo(gameUserInfo:Common.GameUserInfo){
		if(gameUserInfo){
			if(gameUserInfo?.platform == "miniGame"){
				// 小游戏用户
			}else{
				// app用户，用户头像清空，使用默认头像
				gameUserInfo.avatar_b = "";
				gameUserInfo.avatar_s = "";
				gameUserInfo.avatar_m = "";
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
	public deletePlayerList(info): void {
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

	updatePlayerMoney(moneyList):void {
		for (let i = 0; i < moneyList.length; i++) {
			let userId = moneyList[i].userId;
			let player = this.findPlayerWithUserId(userId);
			if(this._checkPlayer(player)){
				player.money = moneyList[i].totalMoney;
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

	updateLeftCards(resp):void {
		this.print("updateLeftCards",resp)
		let myPlayer = this.getMyPlayerInfo();
		if(myPlayer) {
			myPlayer.cards = resp.pokers;
			myPlayer.cardCount = resp.pokerCount;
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
	removeHandCard(userId: number, opCards: number[]){
        // this.print("removeHandCard",opCards, this.dumpHands(opCards));
        
		let player = this.findPlayerWithUserId(userId);

		if(player && player.cards) {
			Utils.arrayDeleteItemInArray(player.cards, opCards);
		}

		if(player && player.cardCount > 0) {
			player.cardCount -= opCards.length;
		}
	}

	// 把要出的牌opCards 从手牌中删除
	removeMyHandCard(cardList: number[]){
        // this.print("removeHandCard",opCards, this.dumpHands(opCards));
        
		let cards = this.getMyhands();

		Utils.arrayDeleteItemInArray(cards, cardList);

		let player = this.getMyPlayerInfo();
		if(player && player.cardCount > 0) {
			player.cardCount -= cardList.length;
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
        // let sortedPlayers: Common.UserInfo[] = [];
        // let myPlayer = playerList.find((player) => player.seatId === mySeatId);
        // if (Utils.isNotNull(myPlayer)){
		// 	sortedPlayers.push(myPlayer);
		// 	let playerMaxNum = GJConstant.GjPlayerMaxNum;
		// 	for (let i = 1; i < playerMaxNum; i++) {
		// 		let player = playerList.find((p) => (p.seatId - mySeatId + playerMaxNum) % playerMaxNum === i);
		// 		if (player) {
		// 			sortedPlayers.push(player);
		// 		}
		// 	}
        // }
        // return sortedPlayers;

		playerList.forEach((item)=>{
			item.local_seatId = this.getLocalSeatId(item.seatId);
		})
		playerList.sort((a,b)=> a.local_seatId - b.local_seatId);
		return playerList
    }

	getLocalSeatId(seatId: number) {
		let mySeatId = RoomMgr.getInstance().mySeatId;

		let playerMaxNum = GJConstant.GjPlayerMaxNum;
		return (seatId - mySeatId + playerMaxNum) % playerMaxNum;
	}
	getNextSeatId(seatId: number) {
		let playerMaxNum = GJConstant.GjPlayerMaxNum;
		let nextSeatId = seatId + 1;
		if(nextSeatId >= playerMaxNum) {
			nextSeatId = 0;
		}

		return nextSeatId;
	}

	getServerSeatId(localSeatId: number) {
		let mySeatId = RoomMgr.getInstance().mySeatId;
        
		let playerMaxNum = GJConstant.GjPlayerMaxNum;
		return (localSeatId + mySeatId) % playerMaxNum;
	}

	getLocalSeatIdByUid(userId: number) {
		let seatId = 0;
		let playerInfo = this.findPlayerWithUserId(userId);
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
}