/**
 * Name = DGZPB
 * URL = db://assets/package/game/core/DGZPB.ts
 * Time = Fri May 27 2022 19:19:55 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Utils } from "../../../../utils/Utils"
import { GCache } from "../../../base/cache/GCache"
import { IRequestProtocol } from "../../../base/framework/network/NetInterface"
import { WebSocketBuffer } from "../../../base/framework/network/WebSocketBuffer"
import { DGZConstant } from "../common/DGZConstant"

/** 包装包体 */
const GetPackPacket = function (headCmd: number = null, action: string = null, data: any = null, buffer = null) {
	let resp = {
		/**头部命令 */
		headCmd: headCmd,
		/** 动作名 */
		action: action,
		/** 消息内容 */
		data: data,
		/** 加密成的buffer data 服务端下发*/
		buffer: buffer,
	}
	return resp
}
//当前类日志输出
const print = function (type, arg) {
	if (type == 0) {
		type = "解析"
	} else if (type == 1) {
		type = "包装"
	}
	console.log(`【${type}】${arg}`)
}
/** 校验读 */
const checkRead = function (packetID: string) {
	if (!packetID) {
		return null
	}
	let dataView = WebSocketBuffer.Read.readPacket(packetID, true)
	if (!dataView) {
		return null
	}
	return dataView
}
/** 校验写 */
const checkWrite = function (packetID, reqProtocol): boolean {
	if (!packetID) {
		return false
	}
	if (!reqProtocol || !reqProtocol.data) {
		return false
	}
	return true
}
/** 写 */
class GWriter {

	//实例化
	constructor() {

	};

	//CLIETN_COMMAND_CALL_SCORE: 0x5001, //客户端叫分
	onReqCallScore(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		//客户端叫分
		reqProtocol.isCompress = false

		WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.score || 0);
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIETN_COMMAND_MAIN_COLOR: 0x5007 //客户端确定主色
	onReqMainColor(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		
		WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.color || 0)
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_LAST_TURN_INFO 0x1035:玩家抢主(加固)或反主
	onReqLastTurnInfo(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIETN_COMMAND_PLACE_BASE 0x5010:请求扣底
	onReqDoPlaceBase(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data && reqProtocol.data["cards"]) {
			let cardNum = reqProtocol.data["cards"].length;
			WebSocketBuffer.Write.writeByte(packetID, cardNum)  //王的数目
			for (let index = 0; index < cardNum; index++) {
				//所扣的牌
				WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["cards"][index])
			}
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_OUT_CARD 0x2002:请求出牌
	onReqDoOutCard(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data && reqProtocol.data["cards"]) {
			let cardNum = reqProtocol.data["cards"].length;
			WebSocketBuffer.Write.writeByte(packetID, cardNum)  //出牌张数
			for (let index = 0; index < cardNum; index++) {
				//所出的牌
				WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["cards"][index])
			}

		}
		reqProtocol.data = ""
		return reqProtocol
	}

	//ROOM_USER_FACE_REQ 0x1004:发送表情
	onReqCommonUserFace(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false

		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["faceValue"] || 0);
		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["vipType"] || 0);

		reqProtocol.data = ""
		return reqProtocol;
	}

	//ROOM_USER_CHAT_REQ 0x1003:发送聊天信息
	onReqCommonUserChat(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false

		WebSocketBuffer.Write.writeString(packetID, reqProtocol.data["msg"] || "");
		WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data["index"] || -1);

		reqProtocol.data = "";
		return reqProtocol;
	}
}
//读
class GReader {
	//实例化
	constructor() {

	};

	//ROOM_LOGIN_SUCCESS 0x1007:房间登录成功
	onCommRoomLoginSuccess(headCmd, packetID: string) {
		print(0, "房间登录成功====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"level": 0,
			"baseChip": 0,
			"seatid": -1,
			"money": 0,
			"playerInfo": [],
			"timeOutInfo": {
				"askScoreTime": 0,
				"confirmTypeTime": 25,
				"placeBaseTime": 25,
				"outCardTime": 25,
			},
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatid);

		if (packetInfo.seatid == -1) {
			let _packetInfo = {
				"level": packetInfo.level,
				"baseChip": packetInfo.baseChip,
				"seatid": packetInfo.seatid,
			}
			return GetPackPacket(headCmd, null, _packetInfo, dataView)
		}
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money);

		packetInfo.playerInfo = [];

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < playerCount; index++) {
			let player = {
				"mid": 0,
				"seatid": -1,
				"isReady": 0,   //0未准备 1准备
				"userInfo": "",
				"money": 0
			}
			player.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.mid);
			player.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.seatid);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isReady);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}

		packetInfo.timeOutInfo.askScoreTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.askScoreTime)
		packetInfo.timeOutInfo.confirmTypeTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.confirmTypeTime);
		packetInfo.timeOutInfo.placeBaseTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.placeBaseTime);
		packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTime);
// console.log("输出解析到的数据==>")
		// Utils.dump(packetInfo)
		return GetPackPacket(headCmd, null, packetInfo, dataView)

	}

	//ROOM_RECONNECT 0x1009:重连成功
	onRoomReconnectSuccess(headCmd, packetID: string) {
		print(0, "重连房间成功====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"level": 0,
			"baseChip": 0,
			"seatid": -1,
			"isReady": 0,
			"userAi": 0,
			"money": 0,
			"playerNum": 0,
			"playerInfo": [],
			"timeOutInfo": {
				"askScoreTime": 0,           //叫分时间
				"confirmTypeTime": 25,      //确定花色时间
				"placeBaseTime": 25,    //扣底超时
				"outCardTime": 25,      //出牌超时
			},
			"gameStatus": 0,  //游戏状态 详见 DGZConstant.GameStatus
			"curLeftTime": 0, //当前轮次剩余时间
			"gameInfo": {
				"handCards": [],  //手牌

			},
			"isHuoBang": 1,            //是否活棒
			"isYiJu": 0,               //是否一局
			"currentInning": 1,
			"scoreInfo": {         //扣王信息
				"userId": -1,
				"maxScore": 0,
				"isMuskAsk": 0,
				"score1": 0,
				"score2": 0,
				"score3": 0,
				"playerCount": 0,
				"playerScoreList": []
			},
			"confirmColorInfo": {         //扣王信息
				"userId": -1,
				"score": 0,
				"buttomCardNum": 0,
				"cards": []
			},
			"leaveCardInfo": {         //扣王信息
				"userId": -1,
				"score": 0,
				"zhuType": 0,
				"buttomCardNum": 0,
				"cards": []
			},
			"outCardInfo": {         //扣王信息
				"userId": -1,
				"score": 0,
				"zhuType": 0,
				"currentOutUid": 0,
				"playerCount": 0,
				"playerOutCardInfo": [],
				"scoreTotalNum": 0,
				"scoreCardNum": 0,
				"scoreCardList": [],
				"buttomCardNum": 0,
				"cards": []
			},
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid);
		packetInfo.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isReady);
		packetInfo.userAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.userAi);
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money);

		if (packetInfo.seatid == -1) {
			let _packetInfo = {
				"level": packetInfo.level,
				"baseChip": packetInfo.baseChip,
				"seatid": packetInfo.seatid,
				"isReady": packetInfo.isReady,
				"userAi": packetInfo.userAi,
				"money": packetInfo.money,
			}
			return GetPackPacket(headCmd, null, _packetInfo, dataView)
		}
		packetInfo.playerInfo = [];

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < playerCount; index++) {
			let player = {
				"mid": 0,
				"seatid": -1,
				"isReady": 0,
				"userAi": 0,
				"userInfo": "",
				"money": 0
			}
			player.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.mid);
			player.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.seatid);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isReady);
			player.userAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.userAi);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}

		packetInfo.timeOutInfo.askScoreTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.askScoreTime)
		packetInfo.timeOutInfo.confirmTypeTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.confirmTypeTime);
		packetInfo.timeOutInfo.placeBaseTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.placeBaseTime);
		packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTime);
		//玩家人数
		packetInfo.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus);

		//手牌信息
		let handCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < handCardsNum; index++) {
			let cardKey = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			packetInfo.gameInfo.handCards.push(cardKey)
		}
		
		//游戏状态
		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus);
		packetInfo.curLeftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.curLeftTime);

		// 叫分状态
		if (packetInfo.gameStatus == DGZConstant.GameStatus.NANCEQW_GAME_ASKSCOR) {
			packetInfo.scoreInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreInfo.userId);
			packetInfo.scoreInfo.maxScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreInfo.maxScore);
			packetInfo.scoreInfo.isMuskAsk = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.scoreInfo.isMuskAsk);
			packetInfo.scoreInfo.score1 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreInfo.score1);
			packetInfo.scoreInfo.score2 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreInfo.score2);
			packetInfo.scoreInfo.score3 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreInfo.score3);
			
			packetInfo.scoreInfo.playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.scoreInfo.playerCount);
			for (let index = 0; index < packetInfo.scoreInfo.playerCount; index++) {
				let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				let playerScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				let scoreInfo = {
					userId, playerScore
				}
				packetInfo.scoreInfo.playerScoreList.push(scoreInfo);
			}
		}
		// 确定花色
		else if (packetInfo.gameStatus == DGZConstant.GameStatus.NANCEQW_GAME_CONFIRMTYPE) {
			packetInfo.confirmColorInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.confirmColorInfo.userId);
			packetInfo.confirmColorInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.confirmColorInfo.score);
			
			if(GCache.User.getUserMid() != packetInfo.confirmColorInfo.userId) {
				packetInfo.confirmColorInfo.buttomCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.confirmColorInfo.buttomCardNum);
				for (let index = 0; index < packetInfo.confirmColorInfo.buttomCardNum; index++) {
					let card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
					packetInfo.confirmColorInfo.cards.push(card);
				}
			}
		}
		// 扣底牌状态
		else if (packetInfo.gameStatus == DGZConstant.GameStatus.NANCEQW_GAME_LEAVEBUTTOM) {
			packetInfo.leaveCardInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.leaveCardInfo.userId);
			packetInfo.leaveCardInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.leaveCardInfo.score);
			packetInfo.leaveCardInfo.zhuType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.leaveCardInfo.zhuType);
			
			if(GCache.User.getUserMid() != packetInfo.leaveCardInfo.userId) {
				packetInfo.leaveCardInfo.buttomCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.confirmColorInfo.buttomCardNum);
				for (let index = 0; index < packetInfo.leaveCardInfo.buttomCardNum; index++) {
					let card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
					packetInfo.leaveCardInfo.cards.push(card);
				}
			}
		}
		// 玩牌阶段
		else if (packetInfo.gameStatus == DGZConstant.GameStatus.NANCEQW_GAME_OUTCARD) {
			packetInfo.outCardInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outCardInfo.userId);
			packetInfo.outCardInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outCardInfo.score);
			packetInfo.outCardInfo.zhuType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outCardInfo.zhuType);
			packetInfo.outCardInfo.currentOutUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outCardInfo.currentOutUid);
			
			packetInfo.outCardInfo.playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.outCardInfo.playerCount);
			for (let index = 0; index < packetInfo.outCardInfo.playerCount; index++) {
				let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				let cards = [];
				for (let index2 = 0; index2 < cardNum; index2++) {
					let card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
					cards.push(card);
				}
				let isTurnFirstOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				let outCardInfo = {
					userId, cardNum,cards, isTurnFirstOut
				}
				packetInfo.outCardInfo.playerOutCardInfo.push(outCardInfo);
			
			}
			
			packetInfo.outCardInfo.scoreTotalNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outCardInfo.scoreTotalNum);
			packetInfo.outCardInfo.scoreCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outCardInfo.scoreCardNum);
			for (let index = 0; index < packetInfo.outCardInfo.scoreCardNum; index++) {
				let card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				packetInfo.outCardInfo.scoreCardList.push(card);
			}

			packetInfo.outCardInfo.buttomCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.outCardInfo.buttomCardNum);
			for (let index = 0; index < packetInfo.outCardInfo.buttomCardNum; index++) {
				let card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				packetInfo.outCardInfo.cards.push(card);
			}
		}

		// console.log("输出解析到的数据==>")
		// Utils.dump(packetInfo)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}


	//SERVER_BROADCAST_GAME_START: 0x4003:游戏开始
	onGameStart(headCmd, packetID: string) {
		print(0, "游戏开始====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

		return GetPackPacket(headCmd, null, {}, dataView)
	}

	//SERVER_BROADCAST_DEAL_CARDS 0x4002:开始发牌
	onDealCard(headCmd, packetID: string) {
		print(0, "开始发牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

		let packetInfo = {
			"handCardsNum": 0,     //手牌数目
			"handCards": [],       //手牌池
		}
		//手牌池
		packetInfo.handCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.handCardsNum)
		for (let index = 0; index < packetInfo.handCardsNum; index++) {
			packetInfo.handCards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_CALL_SCORE: 0x5002:server发送某人叫分回应
	onGameCallScore(headCmd, packetID: string) {
		print(0, "server发送某人叫分回应====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

		let packetInfo = {
			"userId": 0,   //玩家ID
			"score": -1, //叫分数
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_CALL_SCORE_START: 0x5003:server发送轮到谁叫分
	onGameCallScoreStart(headCmd, packetID: string) {
		print(0, "server发送轮到谁叫分====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"newTurn": -1, //是否是新的一轮 1--- 新的一轮，
			"maxScore": 0, //当前可叫最高分数
			"score1": 0,
			"score2": 0,
			"score3": 0,
			"isMuskCall": 0 //1 -- 必叫
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.newTurn = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.newTurn)
		packetInfo.maxScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.maxScore)
		packetInfo.score1 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score1)
		packetInfo.score2 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score2)
		packetInfo.score3 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score3)
		packetInfo.isMuskCall = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isMuskCall)


		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_CALL_SCORE_ERROR: 0x5015:叫分错误
	onGameCallScoreError(headCmd, packetID: string) {
		print(0, "叫分错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"leftTime": -1, //当前剩余时间
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.leftTime)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_BANKER: 0x5006:广播庄家
	onGameConfirmBanker(headCmd, packetID: string) {
		print(0, "广播庄家====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"score": -1, //叫分数
			"cardNum": 0,
			"cards": []
		}
		
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score)
		//手牌池
		packetInfo.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.cardNum)
		for (let index = 0; index < packetInfo.cardNum; index++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_MAIN_COLOR: 0x5008//广播主色
	onGameMainColor(headCmd, packetID: string) {
		print(0, "广播主色====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"zhuType": -1, //主色
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.zhuType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.zhuType)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_MAIN_COLOR_ERROR: 0x5016:确定花色出错
	onGameMainColorError(headCmd, packetID: string) {
		print(0, "确定花色出错====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"leftTime": -1, //当前剩余时间
		}
		packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.leftTime)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_PLACE_BASE_START: 0x5009, //server广播开始扣底牌
	onGamePlaceBaseStart(headCmd, packetID: string) {
		print(0, "server广播开始扣底牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_PLACE_BASE: 0x5011:server广播扣底牌结束
	onGamePlaceBaseEnd(headCmd, packetID: string) {
		print(0, "server广播扣底牌结束====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"cardNum": 0,
			"cards": []
		}
		
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		//手牌池
		packetInfo.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.cardNum)
		for (let index = 0; index < packetInfo.cardNum; index++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	
	//SERVER_BROADCAST_PLACE_BASE_ERROR: 0x5025:server广播扣底牌错误
	onGamePlayerPlaceBaseError(headCmd, packetID: string) {
		print(0, "server广播扣底牌错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"leftTime": -1, //当前剩余时间
		}
		packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.leftTime)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_OUT_CARD_START: 0x5021 server广播哪个用户出牌
	onGameOutCardStart(headCmd, packetID: string) {
		print(0, "server广播哪个用户出牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"newTurn": 0,	//是否是新的一轮 1--- 新的一轮，
			"scoreTotalNum": 0, //闲家总得分
			"scorePo": 0,		//是否破牌 1--- 播放破牌动画
			"scoreTurnNum": 0,		//闲家上一轮得分
			"cardNum": 0,		//得分牌数
			"cards": [],
			"getScoreUserId": 0,   //玩家ID
		}
		
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.newTurn = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.cardNum)
		if(packetInfo.newTurn == 1) {
			packetInfo.scoreTotalNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreTotalNum)
			packetInfo.scorePo = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.scorePo)
			packetInfo.scoreTurnNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scoreTurnNum)
			//得分牌
			packetInfo.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.cardNum)
			for (let index = 0; index < packetInfo.cardNum; index++) {
				let info = {
					card: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
					uid: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				}
				packetInfo.getScoreUserId = info.uid;
				packetInfo.cards.push(info.card);
			}
		}
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_USER_OUT_CARD_RESULT: 0x5022:玩家出牌
	onGamePlayerOutCards(headCmd, packetID: string) {
		print(0, "有玩家出牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"cardNum": 0,
			"cards": []
		}
		
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		//手牌池
		packetInfo.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.cardNum)
		for (let index = 0; index < packetInfo.cardNum; index++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_USER_OUT_CARD_ERROR: 0x5023:出牌错误
	onGamePlayerOutCardsError(headCmd, packetID: string) {
		print(0, "出牌错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errCode": 0,   //玩家ID
			"leftTime": 0,
			"cardNum": 0,
			"cards": []
		}
		
		packetInfo.errCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errCode)
		packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.leftTime)
		
		//手牌池
		packetInfo.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.cardNum)
		for (let index = 0; index < packetInfo.cardNum; index++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_USER_MAIN_CARDS_INFO: 0x5024:server广播用户有主、无主情况
	onGameUserMainCardsInfo(headCmd, packetID: string) {
		print(0, "server广播用户有主、无主情况====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0,   //玩家ID
			"haveMain": 0, //1--有主 0-- 无主
			"mainCont": 0,	//主牌数量
			"mainDoubleCont": 0	//主牌对子数量
		}
		
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.haveMain = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.haveMain)
		
		if(packetInfo.haveMain == 1) {
			packetInfo.mainCont = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mainCont)
			packetInfo.mainDoubleCont = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mainDoubleCont)
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_STOP_ROUND 0x4009:一局游戏结束
	onGameOver(headCmd, packetID: string) {
		print(0, "一局游戏结束====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"baseCardNum": 0,        //底牌， 投降底牌为0
			"baseCardList": [],        //底牌牌值
			"callScore": 0,        //庄家叫分数
			"getScore": 0,        //抓分方分数
			"winBase": 0,    // 是否保底成功 1 --成功， 0 -- 失败
			"baseScore": 0,            //底分
			"baseScoreMul": 0,            //底分倍数
			"callScoreMul": -1,    //叫分倍数
			"getScoreMul": 0,     //得分倍数
			"playerNum": 0,     //玩家数目
			"playerInfo": [],        //玩家信息
			"chongguang": 0,     //是否有玩家冲关 0-- 无， 1-- 有
			"chongguangList": [],     //玩家冲关列表
		}
		
		packetInfo.baseCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.baseCardNum)
		for (let index = 0; index < packetInfo.baseCardNum; index++) {
			packetInfo.baseCardList.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		packetInfo.callScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.callScore)
		packetInfo.getScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.getScore)
		packetInfo.winBase = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.winBase)
		if(packetInfo.winBase == 0) {
			packetInfo.baseScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.baseScore)
			packetInfo.baseScoreMul = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.baseScoreMul)
		}
		
		packetInfo.callScoreMul = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.callScoreMul)
		packetInfo.getScoreMul = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.getScoreMul)
		
		packetInfo.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < packetInfo.playerNum; i++) {
			let player = {
				"userId": 0,                       //玩家id
				"totalMoney": 0,                //玩家最终钱数
				"turnMoney": 0,                 //玩家当局输赢的钱数
				"turnExp": 0,                   //玩家当局增加的经验值
				"multiple": 0,      			//玩家倍数
				"isZhuang": 0,      			//是否是庄家 0 -- 不是， 1-- 是
			}
			player.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId)
			player.totalMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.totalMoney)
			player.turnMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.turnMoney)
			player.turnExp = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.turnExp)
			player.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.multiple)
			player.isZhuang = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isZhuang)
			
			packetInfo.playerInfo.push(player)
		}
		
		// 冲关信息
		packetInfo.chongguang = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		if(packetInfo.chongguang == 1) {
			let chongguanNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			
			for (let i = 0; i < chongguanNum; i++) {
				let player = {
					"userId": 0,                       //玩家id
					"cardNum": 0,                //冲关牌数
					"cards": [],                 //牌值
					"multiple": 0,      			//冲关倍数
					"typeMultiple": 0,                   //缺花色倍数	
				}
				player.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId)
				//手牌池
				player.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.cardNum)
				for (let index = 0; index < player.cardNum; index++) {
					player.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
				}
				player.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.multiple)
				player.typeMultiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.typeMultiple)
				
				packetInfo.chongguangList.push(player)
			}
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_LAST_TURN_INFO: 0x5030 server请求上一轮出牌数据
	onGameLastTurnInfo(headCmd, packetID: string) {
		print(0, "server请求上一轮出牌数据====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userNum": 0,   //玩家人数
			"haveCards": false,	// 表明是否有牌
			"fromServer": true, //表明数据来源于server
			"lastCardInfoList": []
		}
		
		packetInfo.userNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.userNum)
		
		for (let index = 0; index < packetInfo.userNum; index++) {
			let info = {
				userId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
				cardNum: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
				cards: []
			}

			for (let index2 = 0; index2 < info.cardNum; index2++) {
				info.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
				packetInfo.haveCards = true;
			}

			packetInfo.lastCardInfoList.push(info);
		}
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分
	onBroadcastLadderScore(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			userList: [],
			userCount: 0,
		};
		packetInfo.userCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < packetInfo.userCount; index++) {
			let player = {
				"mid": 0,
				"ladderScore": 0,
				"ladderScoreChange": 0,
			}
			player.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.mid);
			player.ladderScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.ladderScore);
			player.ladderScoreChange = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.ladderScoreChange);

			packetInfo.userList.push(player)
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

}
//游戏解析
export const DGZPB = { Write: new (GWriter), Read: new (GReader) }


