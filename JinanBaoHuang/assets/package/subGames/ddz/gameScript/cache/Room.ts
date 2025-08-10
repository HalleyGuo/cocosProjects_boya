/**
 * Name = Room
 * URL = db://assets/package/subGame/ddz/gameScripts/cache/Room.ts
 * Time = Mon Jul 24 2023 19:18:24 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏房间缓存
 */
import { Utils } from '../../../../../utils/Utils';
import { Desk } from '../../../../base/cache/Desk';
import { GCache } from '../../../../base/cache/GCache';
import { AppEvent } from '../../../../base/config/AppEvent';
import { Encrypt } from '../../../../base/framework/crypto/Encrypto';
import { EventManager } from '../../../../base/framework/manager/EventManager';
import { GameEvent } from '../common/GameEvent';
import { Common } from '../common/idl/Common';
import { BankerMgr } from "./BankerMgr";
import { PlayerMgr } from "./PlayerMgr";
import { RoomMgr } from "./RoomMgr";

export class Room extends Desk {
	private turnMe:boolean = false;
	private isReconnect:boolean = false;

	//超时配置
	private _timeOutConfig = {};

	//进贡数目
	private _tributeCount = 0;

	//联邦分
	private _UnionScore = 0;
	//当前操作方uid
	private _curOptUid = 0;
	//是否存在中途换人
	private _isChangePlayer = false;

	protected _currentOpData: Common.PlayCardResult[] = [];
	

	//实例化
	constructor() {
		super("Room")
	};
	// fixLaizi: IFixLaizi;
	// RoomMgr.getInstance()
	bankerMgr?:BankerMgr = BankerMgr.getInstance();

	// /** set 进贡数目 */
	// set tritbuteCount(param: number) {
	// 	param = Utils.number_valueOf(param)
	// 	this._tributeCount = param
	// }
	// /** get 进贡数目 */
	// get tritbuteCount() {
	// 	return this._tributeCount
	// }

	// get unionScore() {
	// 	return this._UnionScore;
	// }

	// set unionScore(score) {
	// 	this._UnionScore = score;
	// }
	/** set 当前操作方uid */
    setCurOptUid(userId: number) {
		this._curOptUid = userId
	}
	/** get 当前操作方uid */
    getCurOptUid() {
		return this._curOptUid
	}

	/** set 中途换人 */
    setIsChangePlayer(state: boolean) {
        this._isChangePlayer = state || false;
    }
    /** get 中途换人 */
    getIsChangePlayer(): boolean {
        return this._isChangePlayer
    }

	public enterRoomUpdate(resp) :void{
		RoomMgr.getInstance().updateRoomInfo(resp);
		RoomMgr.getInstance().resetInfo();
		if(resp?.roomInfo?.roomCfg?.level){
			// 同步当前的房间场次
			this._updateLevel(resp?.roomInfo?.roomCfg?.level)
		}
		//新增自己信息
		let userIntoGameInfo = GCache.User.getUserLoginInfoByIntoGame(GCache.Desk.getCurGameID());
		let myPlayerInfo = {
			userId: GCache.User.getUserMid(),
			seatId: resp.seatId,
			isReady: resp.isReady,
			userInfo: Encrypt.JsonEncode2(userIntoGameInfo),
			money: GCache.User.getUserMoneyByID(0),
			isAi: resp.userAi
		}
		PlayerMgr.getInstance().resertPlayer();
		PlayerMgr.getInstance().addPlayerList(myPlayerInfo);
		PlayerMgr.getInstance().addPlayerList(resp.playerInfo);
		// PlayerMgr.getInstance().addPlayerList(resp?.others);
		PlayerMgr.getInstance().getMyPlayerInfo();
	}
	
	public reconnectionRoomUpdate(resp) :void{
		// if(resp != null && resp.players != null){
		// 	resp.players.forEach(player =>{
		// 		player.isReady = 1; // 重连成功，修改为已准备
		// 	})	
		// }
		
		RoomMgr.getInstance().updateRoomInfo(resp);
		PlayerMgr.getInstance().setPlayerList(resp?.players);
		PlayerMgr.getInstance().addPlayerList(resp.roomInfo.user);
		RoomMgr.getInstance().timePass = resp.timePass;

		let myPlayerInfo = PlayerMgr.getInstance().getMyPlayerInfo();
		if(Utils.isNotNull(myPlayerInfo)) {
            let opExtend = null //JSON.parse(myPlayerInfo.opExtend);
            if (Utils.isNotNull(opExtend)) {
                if (!Utils.table_isEmpty(opExtend["paoCardTBytes"])) {
                    RoomMgr.getInstance().updatePaoCards(opExtend["paoCardTBytes"]);
                }
            }
        }

        this.isReconnect = true;
		if(resp.operation){
			// this.userOperation(resp.operation);
			EventManager.dispatch(GameEvent.VIEW_USER_OPERATION,resp.operation);
		}else{
			this.turnMe = false;
		}
		if(resp.settleItems){
			// resp.settleItems.forEach((item:Game.SettleItem) => {
			// 	SettleMgr.getInstance().onReceiveSettleInfo(item);
			// });
		}
		
	}
	
	// public userOperation(resp:Game.Operation) : void {
	// 	OperationMgr.getInstance().updateMyselfOpration(resp);
	// 	this.turnMe = true;
	// }
	
	public gameOverResult() : void {
        PlayerMgr.getInstance().resetPlayerStatus();
        RoomMgr.getInstance().resetInfo();
		// this.setRoomChangeLevelInfo({})
	}

	/**更新当前记录的游戏场次 */
	public updateLastIntoRoomData(respData){
		this.setRoomChangeLevelInfo(respData)
		// 记录当前的场次id
		let info = GCache.SelectGame.getCurRoomInfo()
		if(info){
			this._curLevel = info.level; // 进入房间时的场次id
			if(respData && respData["level"] != null){
				GCache.SelectGame.updateLastIntoRoomData({
					level: respData["level"],
				})
			}
		}
	}

	public setRoomChangeLevelInfo(info){
		this._roomLevelChange = info;
	}

	public getRoomChangeLevelInfo(){
		return this._roomLevelChange;
	}

	/**
	 * 点击再来一局、开始游戏时校验升降场和资产
	 * @returns true:可以继续当前场次玩牌；false：不能在当前场次继续玩牌
	 */
	public checkLevelValid(){
		if(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
			//比赛私人房忽略资产校验
			return true;
		}
		if(!Utils.table_isEmpty(this._roomLevelChange)){
			if(this._roomLevelChange.flag == 1){ 
				// 升级，换桌操作
				console.log("RoomLogic----checkIsLevelUp", "升级");
				this._checkLevel();
				this._jumpUpLevel();
				return false
			}else if(this._roomLevelChange.flag == -1){
				// 降级,调用支付
				console.log("RoomLogic----checkIsLevelUp", "降级");
				// 修正数据
				this._checkLevel();
				this._showRoomLevelGift(1,this._curLevel || this._roomLevelChange.level)
				return false
			}
		}else{
			return !this._checkLevelChange();
		}
	}

	// 跨多级场次，svr返回的数据异常，客户端修正数据
	_checkLevel(){
		let tabId = GCache.SelectGame.getCurRoomInfo()?.tab_id;
		let roomInfo = GCache.SelectGame.getBestLevelByLevel(GCache.SelectGame.getCurGameId(),tabId,this._roomLevelChange.level)
		if(roomInfo){
			let bestLevel = roomInfo.level; // 当前游戏下，最佳场次
			if(this._roomLevelChange.level != bestLevel){
				this._updateLevel(bestLevel)
				this._roomLevelChange.level = bestLevel
			}
		}
	}

	/**升场 */
	_jumpUpLevel(){
		// EventManager.dispatch(FXJEvent.NOTIFY_CHANGETABLE_READY,{tag : "up"});
		this.setRoomChangeLevelInfo({});
	}

	/**是否需要换桌 */
	isChangeTable(){
		if(GCache.BankrupData.isMineBankrupt()){
			return false; // 破产了
		}
		if(!Utils.table_isEmpty(this._roomLevelChange)){
			if(this._roomLevelChange.flag == 1 || this._roomLevelChange.flag == -1){ 
				// 升级/降级
				return true
			}
		}else{
			let info = GCache.SelectGame.getCurRoomInfo();
			if(info){
				let level = info.level; // 进入房间时的场次id
				let roomInfo = GCache.SelectGame.getBestLevelByLevel(GCache.SelectGame.getCurGameId(),info.tab_id,level)
				if(roomInfo){
					let bestLevel = roomInfo.level; // 当前游戏下，最佳场次
					if(level != bestLevel){
						this._updateLevel(bestLevel)
					}
					return level != bestLevel
				}
			}
		}
	}

	/**更新当前最新的场次信息 */
	_updateLevel(bestLevel:number){
		GCache.SelectGame.updateLastIntoRoomData({
			level: bestLevel,
		})
		//通知刷新场次数据
		EventManager.dispatch(AppEvent.NOTIFY_UPDATE_LEVEL)
	}

	/**根据当前资产校验是否需要升降场 */
	_checkLevelChange(){
		let info = GCache.SelectGame.getCurRoomInfo();
		if(info){
			let level = info.level; // 进入房间时的场次id
			let roomInfo = GCache.SelectGame.getBestLevelByLevel(GCache.SelectGame.getCurGameId(),info.tab_id,level)
			if(roomInfo){
				let bestLevel = roomInfo.level; // 当前游戏下，最佳场次
				if(level < bestLevel){
					// 需要升场
					console.log("RoomLogic----_checkLevelChange", "升级");
					// this._showRoomLevelGift(0,bestLevel)
					this._updateLevel(bestLevel)
					this._jumpUpLevel();
					return true;
				}else if(level > bestLevel){
					// 降场
					console.log("RoomLogic----_checkLevelChange", "降级");
					this._updateLevel(bestLevel)
					this._showRoomLevelGift(1,level)
					return true;
				}else{
					// 可以继续当前场次，判断是否破产了
					if(GCache.BankrupData.isMineBankrupt()){
						EventManager.dispatch(AppEvent.VIEW_SHOW_BANKRUPT)
					    return true;
					}
					this.setRoomChangeLevelInfo({});
				}
			}
		}
		return false;
	}

	/**升降场调用升降场礼包 
	 * 0: 升场
	 * 1：降场
	*/
	_showRoomLevelGift(_type:number, level: number){
		let data = GCache.SelectGame.getGameRoomInfoByRoomLevelID(GCache.SelectGame.getCurGameId(),level)
		let money = GCache.User.getUserMoneyByID(data.base_chip_type)
		let param = {
			diff: (money > data.min_money) ? (money - data.min_money) : (data.min_money - money),
			level: level,
			type: _type
		}
		EventManager.dispatch(AppEvent.NET_RESQ_ROOM_LEVEL_GIFT,param)
	}

	/**校验当前场次的资产是否足够 */
	checkCurLevelMoney(){
		let info = GCache.SelectGame.getCurRoomInfo();
		if(info){
			let level = info.level; // 进入房间时的场次id
			let roomInfo = GCache.SelectGame.getGameRoomInfoByRoomLevelID(GCache.SelectGame.getCurGameId(),level)
			if(roomInfo){
				let moneyId = Utils.number_valueOf(roomInfo["base_chip_type"])
				let minMoney = Utils.number_valueOf(roomInfo["min_money"])
				let currowMoney = Utils.number_valueOf(GCache.User.getUserMoneyByID(moneyId))
				if(currowMoney < minMoney){
					// 当前资产小于入场限制
					return false;
				}
			}
		}
		return true;
	}

	/** 获取超时配置 */
	setRoomTimeOutConf(conf) {
		this._timeOutConfig = Utils.table_verify(conf);
		return
	}
	/** 获取超时配置 */
	getRoomTimeOutConf() {
		return Utils.table_verify(this._timeOutConfig)
	}
 
    addOpData(data: Common.PlayCardResult) {
        this._currentOpData.push(data);
    }

    getOpData(): Common.PlayCardResult[] {
        return this._currentOpData;
    }

	/** 重置游戏数据 */
	resetGameData() {
        this.resetOpData();
	}

    getLastOpData(opCode: number) {
        for (let i = this._currentOpData.length - 1; i >= 0; i--) {
            if (this._currentOpData[i].opCode == opCode) {
                return this._currentOpData[i];
            }
        }
    }

    getLastLastOpData(opCode: number) {
		let isLast = true;
        for (let i = this._currentOpData.length - 1; i >= 0; i--) {
            if (this._currentOpData[i].opCode == opCode) {
				if(isLast) {
					isLast = false;
				}
				else {
					return this._currentOpData[i];
				}
            }
        }
    }

    resetOpData() {
        this._currentOpData = [];
    }

	hasReady(){
        // 用户是否已经准备
        if(this.isPlayIng()){
            return true
        }
        if(!GCache.User.LoginRoomState){
            return false;
        }
        return PlayerMgr.getInstance().getMyPlayerInfo().isReady == 1
    }
}