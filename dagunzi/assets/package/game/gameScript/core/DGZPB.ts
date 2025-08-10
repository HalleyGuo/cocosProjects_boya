/**
 * Name = DGZPB
 * URL = db://assets/package/game/core/DGZPB.ts
 * Time = Fri May 27 2022 19:19:55 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Utils } from "../../../../utils/Utils"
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

	//CLIENT_COMMAND_DEAL_FINISH 0x1031:发牌完成(提示Server进行下一动作)
	onReqFaPaiFinish(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		//请求发牌无内容  空实现
		reqProtocol.isCompress = false
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_HOG 0x1032:玩家抢庄
	onReqDoBanker(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		//玩家抢亮的牌
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data || 0)
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_ROB_MAIN 0x1035:玩家抢主(加固)或反主
	onReqDoRobMain(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["num"] || 0)
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["card"] || 0)

		reqProtocol.data = ""
		return reqProtocol
	}

	//CLIENT_COMMAND_PARTNER_CHANGE_MAIN 0x1041:玩家请求对家改主
	onReqDoChangeRobMain(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false

		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_CONTROL_PLACE_KING 0x1037:玩家改变扣王进度
	onReqReminderPlaceKing(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["opeCode"] || 3)

		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_PLACE_KING_NEW 0x1041:玩家请求扣王
	onReqDoPlaceKing(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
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
	//CLIETN_COMMAND_PLACE_BASE 0x1034:请求扣底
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
			//出牌状态
			WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["state"])

		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_OUT_CARD_SHUAIPAI 0x2003:请求甩牌
	onReqDoShuaiCard(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data && reqProtocol.data["cards"]) {
			let cardNum = reqProtocol.data["cards"].length;
			WebSocketBuffer.Write.writeByte(packetID, cardNum)  //甩牌张数
			for (let index = 0; index < cardNum; index++) {
				//所出的牌
				WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["cards"][index])
			}
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_TRIBUTE 0x1033: 进贡方请求进贡
	onReqDoTribute(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data && reqProtocol.data["cards"]) {
			let cardNum = reqProtocol.data["cards"].length;
			WebSocketBuffer.Write.writeByte(packetID, cardNum)  //进贡张数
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
				"robTimeOut": 0,           //抢主超时
				"tributeTimeOut": 25,      //进贡超时
				"placeBaseTimeOut": 25,    //扣底超时
				"outCardTimeOut": 25,      //出牌超时
				"placeKingTimeOut": 15,    //扣王超时

			},
			"isHuoBang": 1,                //是否是活棒场
			"isYiJu": 0,                   //是否是一局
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

		packetInfo.timeOutInfo.robTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.robTimeOut)
		packetInfo.timeOutInfo.tributeTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.tributeTimeOut);
		packetInfo.timeOutInfo.placeBaseTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.placeBaseTimeOut);
		packetInfo.timeOutInfo.outCardTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTimeOut);
		packetInfo.timeOutInfo.placeKingTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.placeKingTimeOut);

		packetInfo.isHuoBang = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isHuoBang);
		packetInfo.isYiJu = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isYiJu);
		packetInfo.timeOutInfo.placeKingTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 20);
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
			"playerInfo": [],
			"timeOutInfo": {
				"robTimeOut": 0,           //抢主超时
				"tributeTimeOut": 25,      //进贡超时
				"placeBaseTimeOut": 25,    //扣底超时
				"outCardTimeOut": 25,      //出牌超时
				"placeKingTimeOut": 15,    //扣王超时
			},
			"gameStatus": 0,  //游戏状态 详见 DGZConstant.GameStatus
			"gameInfo": {
				"bankerSeatId": -1,    //庄家座位号
				"mainColor": 0,        //主花色
				"robInfo": {   //抢主信息
					"serverSeatId": 0,
					"serverCard": 0,
					"num": 0,
				},
				"tributeNum": 0,       //进贡数
				"isGanGuo": 0,         //是否是干锅场
				"bankerLevel": 0,      //庄家方级别
				"scorerLevel": 0,      //抓分方的级别
				"bankerScore": 0,      //庄家方分数
				"scorerScore": 0,      //抓分方的分数
				"handCards": [],  //手牌
				"bottomCards": [],//底牌
				"scoreCards": [], //分牌
				"leftTime": 0,    //扣王阶段 剩余时间 其余阶段都为0
				"tributeCards": [],    //进贡牌
				"returnCards": [],

			},
			"isHuoBang": 1,            //是否活棒
			"isYiJu": 0,               //是否一局
			"currentInning": 1,
			"placeKingInfo": {         //扣王信息
				"seatid": -1,
				"opeCode": 0,
				"playerState": 0,
				"playerUidOne": 0,
				"playerUidTwo": 0,
				"playerUidThree": 0,
				"playerUidFour": 0,
			}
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

		packetInfo.timeOutInfo.robTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.robTimeOut)
		packetInfo.timeOutInfo.tributeTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.tributeTimeOut);
		packetInfo.timeOutInfo.placeBaseTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.placeBaseTimeOut);
		packetInfo.timeOutInfo.placeKingTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.placeKingTimeOut);
		packetInfo.timeOutInfo.outCardTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTimeOut);
		//游戏状态
		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus);

		if (packetInfo.gameStatus == DGZConstant.GameStatus.GAME_STATUS_STOP) {
			let _packetInfo = {
				"level": packetInfo.level,
				"baseChip": packetInfo.baseChip,
				"seatid": packetInfo.seatid,
				"isReady": packetInfo.isReady,
				"userAi": packetInfo.userAi,
				"money": packetInfo.money,
				"playerInfo": packetInfo.playerInfo,
				"timeOutInfo": packetInfo.timeOutInfo,
				"gameStatus": packetInfo.gameStatus,
			}
			return GetPackPacket(headCmd, null, _packetInfo, dataView)
		}

		packetInfo.gameInfo.bankerSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.bankerSeatId);
		packetInfo.gameInfo.mainColor = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.mainColor);
		//抢主信息
		packetInfo.gameInfo.robInfo.serverSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.robInfo.serverSeatId);
		packetInfo.gameInfo.robInfo.serverCard = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.robInfo.serverCard);
		packetInfo.gameInfo.robInfo.num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.robInfo.num);

		packetInfo.gameInfo.tributeNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.tributeNum);
		packetInfo.gameInfo.isGanGuo = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.isGanGuo);

		packetInfo.gameInfo.bankerLevel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.bankerLevel);
		packetInfo.gameInfo.scorerLevel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.scorerLevel);
		packetInfo.gameInfo.bankerScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.bankerScore);
		packetInfo.gameInfo.scorerScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.scorerScore);

		//手牌信息
		let handCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < handCardsNum; index++) {
			let cardKey = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			packetInfo.gameInfo.handCards.push(cardKey)
		}
		let bottomCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < bottomCardsNum; index++) {
			let cardKey = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			packetInfo.gameInfo.bottomCards.push(cardKey)
		}

		let scoreCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < scoreCardsNum; index++) {
			let cardKey = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			packetInfo.gameInfo.scoreCards.push(cardKey)
		}
		packetInfo.gameInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.leftTime)

		let sign = false

		if (packetInfo.gameStatus == DGZConstant.GameStatus.GAME_STATUS_TRIBUTE) { //进贡状态
			let tributeInfo = {
				"seatid": -1,
				"num": 0,
				"code": 0,
				"flag": 0,
			}
			tributeInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), tributeInfo.seatid);
			tributeInfo.num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), tributeInfo.num);
			tributeInfo.code = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), tributeInfo.code);
			tributeInfo.flag = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), tributeInfo.flag);
			packetInfo.gameInfo["tributeInfo"] = tributeInfo

			sign = true
		} else if (packetInfo.gameStatus == DGZConstant.GameStatus.GAME_STATUS_PLACE_KING) {  //扣王状态
			let placeKingInfo = {
				"seatid": -1,
				"opeCode": 0
			}
			placeKingInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), placeKingInfo.seatid);
			placeKingInfo.opeCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), placeKingInfo.opeCode);
			packetInfo.gameInfo["placeKingInfo"] = placeKingInfo

			sign = true
		} else if (packetInfo.gameStatus == DGZConstant.GameStatus.GAME_STATUS_WAIT_OUT_CARDS) {  //玩家出牌
			let outCardInfo = {
				"seatid": -1,
				"cardInfo": []
			}
			outCardInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), outCardInfo.seatid);
			let count = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < count; index++) {
				let temp = {
					"seatid": -1,
					"cards": [],
				}
				temp.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), temp.seatid);
				let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
				for (let i = 0; i < cardNum; i++) {
					let c_card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
					temp.cards.push(c_card)
				}
				outCardInfo.cardInfo.push(temp)
			}
			packetInfo.gameInfo["outCardInfo"] = outCardInfo

			sign = true
		} else if (packetInfo.gameStatus == DGZConstant.GameStatus.GAME_STATUS_PLACE_BASE) {  //扣底状态
			sign = true
		}
		if (sign) {
			let t_num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < t_num; index++) {
				let t_card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				packetInfo.gameInfo.tributeCards.push(t_card)
			}
			let r_num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < r_num; index++) {
				let r_card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				packetInfo.gameInfo.returnCards.push(r_card)
			}

		}

		packetInfo.isHuoBang = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isHuoBang);
		packetInfo.isYiJu = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isYiJu);
		packetInfo.currentInning = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.currentInning);

		packetInfo.timeOutInfo.placeKingTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 20);
		packetInfo.gameInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);

		packetInfo.placeKingInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.placeKingInfo.seatid);
		packetInfo.placeKingInfo.opeCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.placeKingInfo.opeCode);
		packetInfo.placeKingInfo.playerState = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.placeKingInfo.playerState);
		packetInfo.placeKingInfo.playerUidOne = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.placeKingInfo.playerUidOne);
		packetInfo.placeKingInfo.playerUidTwo = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.placeKingInfo.playerUidTwo);
		packetInfo.placeKingInfo.playerUidThree = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.placeKingInfo.playerUidThree);
		packetInfo.placeKingInfo.playerUidFour = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.placeKingInfo.playerUidFour);
		// console.log("输出解析到的数据==>")
		// Utils.dump(packetInfo)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}


	//SERVER_BROADCAST_BANK_CARDS 0x4002:开始发牌
	onGameStartCards(headCmd, packetID: string) {
		print(0, "开始发牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

		let packetInfo = {
			"newWheel": 0,         //是否新的一轮（决定着是抢庄还是抢亮 需不需要进贡）
			"bankerSeatId": -1,    //庄家座位号 - 1时表明庄家还未确定
			"bankerLevel": 0,      //庄家方的级别(庄家未确定时为3)
			"scorerLevel": 0,      //抓分方的级别
			"bankerMark": 0,       //庄家方的分数(庄家未确定时为0)
			"scorerMark": 0,       //抓分方的分数
			"handCardsNum": 0,     //手牌数目
			"handCards": [],       //手牌池
			"bottomCardsNum": 0,   //底牌数目
			"bottomCards": [],     //底牌池
			"tributeNum": 0        //进贡数目(不为0时表示进贡 完成后公开底牌)
		}

		packetInfo.newWheel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.newWheel)
		packetInfo.bankerSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.bankerSeatId)
		packetInfo.bankerLevel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.bankerLevel)
		packetInfo.scorerLevel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.scorerLevel)
		packetInfo.bankerMark = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.bankerMark)
		packetInfo.scorerMark = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scorerMark)

		//手牌池
		packetInfo.handCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.handCardsNum)
		for (let index = 0; index < packetInfo.handCardsNum; index++) {
			packetInfo.handCards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		//底牌池
		packetInfo.bottomCardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.bottomCardsNum)
		for (let index = 0; index < packetInfo.bottomCardsNum; index++) {
			packetInfo.bottomCards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		//进贡数目(不为0时表示进贡 完成后公开底牌)
		packetInfo.tributeNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.tributeNum)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_AUTO_ROB_MAIN 0x1051:系统抢亮(无人抢庄或抢主时)
	onGameAutoRobMain(headCmd, packetID: string) {
		print(0, "系统抢亮(无人抢庄或抢主时)====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

		let packetInfo = {
			"robBankType": 0,   //类型:0为抢庄 1为抢主
			"cards": [],
			"bankerSeatId": -1, //庄家座位号
		}
		packetInfo.robBankType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.robBankType)
		if (packetInfo.robBankType == 0) {
			let num = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0) // 人数
			for (let i = 0; i < num; i++) {
				packetInfo.cards[i] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0) // i为座号 为玩家随机抽取的牌
			}
			//庄家的座号 即最小牌者
			packetInfo.bankerSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.bankerSeatId)

			return GetPackPacket(headCmd, null, packetInfo, dataView)
		} else {
			let card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			let _packetInfo = {
				"robBankType": packetInfo.robBankType,
				"card": card, //定主的花色
			}
			return GetPackPacket(headCmd, null, _packetInfo, dataView)
		}

	}

	//SERVER_BROADCAST_HOG_SUC 0x4011:玩家抢庄成功(提供庄家和花色信息)
	onGameDoBankerSuccess(headCmd, packetID: string) {
		print(0, "玩家抢庄成功(提供庄家和花色信息)====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"bankerSeatId": -1,  //服务端下发的庄家座位号
			"card": 0,           //亮的牌
		}
		packetInfo.bankerSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.bankerSeatId)
		packetInfo.card = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.card)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_HOG_ERR 0x1052:玩家抢庄失败
	onGameDoBankerFail(headCmd, packetID: string) {
		print(0, "玩家抢庄失败====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errorCode": 0,  //错误码
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errorCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_ROB_MAIN_SUC 0x4013:玩家抢主成功
	onGameDoRobMainSuccess(headCmd, packetID: string) {
		print(0, "玩家抢主成功====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"seatid": -1,
			"num": 0,
			"serverCard": 0,
		}
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid)
		packetInfo.num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.num)
		packetInfo.serverCard = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.serverCard)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_ROB_MAIN_ERR 0x1057:玩家抢主或反主失败
	onGameDoRobMainFail(headCmd, packetID: string) {
		print(0, "玩家抢主失败====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errorCode": 0,  //错误码
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errorCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//CLIENT_COMMAND_PARTNER_CHANGE_MAIN 0x1041:玩家请求了对家改主
	onGameDoRobMainChange(headCmd, packetID: string) {
		print(0, "有玩家请求了对家改主====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"mid": 0,  //用户Mid
		}
		packetInfo.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mid)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_CONTROL_PLACE_KING_NEW 0x4017:扣王进度
	onGameCtrlPlaceKing(headCmd, packetID: string) {
		print(0, "扣王进度====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"seatid": -1,  //服务端座位号
			"opeCode": 0,
			"playerState": 0
		}
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid)
		packetInfo.opeCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.opeCode)
		packetInfo.playerState = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.playerState)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_PLACE_KING 0x4015:玩家扣王
	onGamePlayerPlaceKing(headCmd, packetID: string) {
		print(0, "玩家扣王====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"seatid": -1,  //服务端座位号
			"userCards": [],  //玩家扣王所用的牌
			"baseCards": []   //底牌替换所用的牌
		}
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid)

		let countNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let index = 0; index < countNum; index++) {
			packetInfo.userCards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		for (let index = 0; index < countNum; index++) {
			packetInfo.baseCards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_PLACE_KING_ERROR 0x1058:扣王错误
	onGamePlaceKingError(headCmd, packetID: string) {
		print(0, "扣王错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errorCode": 0,  //错误码
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errorCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_PLACE_BASE 0x1055:扣底完成(为兼容超时系统自动扣底)
	onGamePlayerPlaceBase(headCmd, packetID: string) {
		print(0, "扣底完成(为兼容超时系统自动扣底)====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"cards": []   //扣底的牌
		}
		let countNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let index = 0; index < countNum; index++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_PLACE_KING_ERROR 0x1058:扣底错误
	onGamePlaceBaseError(headCmd, packetID: string) {
		print(0, "扣底错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errorCode": 0,  //错误码
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errorCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_USER_TRIBUTE 0x1059:提示进贡方进贡
	onGameToastTribute(headCmd, packetID: string) {
		print(0, "提示进贡方进贡====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"seatid": -1,  //提示的进贡方服务器座位号
			"num": 0,       //进贡张数
			"code": 0,      //暴动信息
		}
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid)
		packetInfo.num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.num)
		packetInfo.code = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.code)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_EAT_GONG 0x1061:提醒吃贡方返回相同数量的牌
	onGameToastTributeReturn(headCmd, packetID: string) {
		print(0, "提醒吃贡方返回相同数量的牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"seatid": -1,   //提示的吃贡方服务器座位号
			"num": 0,       //返还张数
		}
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid)
		packetInfo.num = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.num)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}


	//SERVER_COMMAND_TRIBUTE 0x1053:有玩家进贡/吃贡/超时通知
	onGamePlayerTribute(headCmd, packetID: string) {
		print(0, "有玩家进贡/吃贡/超时通知====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"oneMid": -1,
			"oneOpeCode": 0,       //操作类型(兼容超时)
			"otherMid": 0,
			"otherOpeCode": 0,
			"cardNum": 0,           //牌数目
			"cards": []
		}

		packetInfo.oneMid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.oneMid)
		packetInfo.oneOpeCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.oneOpeCode)
		packetInfo.otherMid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.otherMid)
		packetInfo.otherOpeCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.otherOpeCode)
		packetInfo.cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.cardNum)

		for (let i = 0; i < packetInfo.cardNum; i++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_TRIBUTE_ERR 0x1054:进贡错误
	onGamePlayerTributeError(headCmd, packetID: string) {
		print(0, "进贡错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errorCode": 0,  //错误码
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errorCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_RIOT_SUC 0x1060:进贡方选择暴动
	onGamePlayerRioTributeSuc(headCmd, packetID: string) {
		print(0, "进贡方选择暴动====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"opeCode": 0,  //操作码
		}
		packetInfo.opeCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.opeCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}



	//SERVER_BROADCAST_STAGE_INFO 0x4012:阶段信息(客户端根据阶段信息执行不同的操作 只发开始)
	onGameStateInfo(headCmd, packetID: string) {
		print(0, "阶段信息(客户端根据阶段信息执行不同的操作)====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"gameStatus": 0,  //错误码
		}
		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_REAL_START 0x4003:真正的开始
	onGameRealStart(headCmd, packetID: string) {
		print(0, "真正的开始 可以出牌了====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		return GetPackPacket(headCmd, null, null, dataView)
	}
	//SERVER_BROADCAST_USER_OUT_CARD 0x4004:玩家出牌
	onGamePlayerOutCards(headCmd, packetID: string) {
		print(0, "有玩家出牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			mid: 0,         //出牌者的mid
			cards: [],      //出的牌
			isThrow: 0,     //打出的牌是否甩牌 1:true 0:false
			state: 0
		}
		packetInfo.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mid)
		let cardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < cardsNum; i++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		packetInfo.isThrow = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isThrow)
		packetInfo.state = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.state)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_OUT_CARD_ERROR 0x3004:出牌错误
	onGamePlayerOutCardsError(headCmd, packetID: string) {
		print(0, "出牌错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"gameStatus": 0,  //错误码
		}
		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_USER_SCORE 0x400a:广播游戏得分
	onGamePlayerScore(headCmd, packetID: string) {
		print(0, "广播游戏得分====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"seatid": -1,  //得分者的seatId 即出牌最大者
			"camp": 0,     //得分者所属的一方 0为庄家方 1为抓分方
			"score": 0,    //得分者所得的分数
			"cards": [],   //记录的分牌
			"canThrow": 0,  //能否甩牌 1:true 0:false

		}
		packetInfo.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatid)
		packetInfo.camp = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.camp)
		packetInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score)

		let cardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < cardsNum; i++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		packetInfo.canThrow = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.canThrow)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_STOP_ROUND 0x4009:一局游戏结束
	onGameOverRound(headCmd, packetID: string) {
		print(0, "一局游戏结束====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"bankerLevel": 0,        //庄家方的级别 
			"scorerLevel": 0,        //抓分方的级别(下一局的级别)
			"bankerScore": 0,        //庄家方的分数
			"scorerScore": 0,        //抓分方的分数
			"placeBaseSeatID": 0,    //抠底的一方座位号 不单独展示抠底分数
			"diScore": 0,            //底分
			"nextBankerSeatID": -1,    //下一局庄家座号(若为-1 表示将开始新的一轮)
			"nextTributeNum": 0,     //下一局进贡牌的数量
			"playerInfo": [],        //玩家信息
		}
		let player = {
			"mid": 0,                       //玩家id
			"totalMoney": 0,                //玩家最终钱数
			"turnMoney": 0,                 //玩家当局输赢的钱数
			"turnExp": 0,                   //玩家当局增加的经验值
			"winMoneyTotalInTable": 0,      //玩家在本桌总的赢钱数目
			"lastOutCard": [],              //最后一手出的牌
		}
		packetInfo.bankerLevel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.bankerLevel)
		packetInfo.scorerLevel = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.scorerLevel)
		packetInfo.bankerScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.bankerScore)
		packetInfo.scorerScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.scorerScore)

		packetInfo.placeBaseSeatID = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.placeBaseSeatID)
		packetInfo.diScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.diScore)
		packetInfo.nextBankerSeatID = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextBankerSeatID)
		packetInfo.nextTributeNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.nextTributeNum)

		let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < playerNum; i++) {
			let user = {}
			user["mid"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.mid)
			user["totalMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.totalMoney)
			user["turnMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.turnMoney)
			user["turnExp"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.turnExp)
			user["winMoneyTotalInTable"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.winMoneyTotalInTable)
			user["lastOutCard"] = []
			let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			for (let m = 0; m < cardNum; m++) {
				user["lastOutCard"].push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
			}

			packetInfo.playerInfo.push(user)
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_COMMAND_SETTLEMENTINFO 0X1063: 结算详情
	onGameClearData(headCmd, packetID: string) {
		print(0, "结算详情====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"nSettlementStatus": 0,     //结算展示状态 0正常输赢 1托管赢 2托管输 3输且对家托管 4降段保护
			"nWinPointBaseScore": 0,    //基础得分
			"nRecordReward": 0,         //连胜奖励
			"nPunishmentScore": 0,      //托管惩罚扣分
			"nGainReward": 0,           //抠底或者保底得分
			"nTributeScore": 0,         //进贡计分
			"nUpGradeScore": 0,         //升级计分
			"nAllDatas": 0,
			"vipProtect": 0,
		}

		packetInfo.nSettlementStatus = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nSettlementStatus)
		packetInfo.nWinPointBaseScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nWinPointBaseScore)
		packetInfo.nRecordReward = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nRecordReward)
		packetInfo.nPunishmentScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nPunishmentScore)
		packetInfo.nGainReward = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nGainReward)
		packetInfo.nTributeScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nTributeScore)
		packetInfo.nUpGradeScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nUpGradeScore)
		packetInfo.nAllDatas = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nAllDatas)
		packetInfo.vipProtect = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.vipProtect)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_MATCH_RULE_INFO 0xb67: 比赛规则
	onGameRule(headCmd, packetID: string) {
		print(0, "比赛规则====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"ruleString": "", //比赛规则
		}

		packetInfo.ruleString = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.ruleString)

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


