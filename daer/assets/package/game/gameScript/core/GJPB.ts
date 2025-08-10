/**
 * Name = GJPB
 * URL = db://assets/package/game/core/GJPB.ts
 * Time = Fri May 27 2022 19:19:55 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Utils } from "../../../../utils/Utils"
import { IRequestProtocol } from "../../../base/framework/network/NetInterface"
import { WebSocketBuffer } from "../../../base/framework/network/WebSocketBuffer"
import { GJConstant } from "../common/GJConstant"
import { GJPokerhHelper } from "../common/GJPokerhHelper"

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

	//CLIENT_COMMAND_PLAY_REQUEST: 0x2002, //出牌
	onReqDoOutCard(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["outCard"])
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_TAKE_OPERATION: 0x2004, //用户执行操作
	onReqTakeOperation(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data.optCodes.length);
			for(let i = 0; i < reqProtocol.data.optCodes.length; ++i) {
				WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.optCodes[i]);
			}
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_COMMAND_USER_JIAO_BAO: 0x4013, //用户选择叫暴
	onJiaoBao(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["opt"])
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
            "roomName": "",
            "roomId": 0,
            "playerCount": 0,
			"seatId": -1,
			"money": 0,
			"playerInfo": [],
			"timeOutInfo": {
				"operationTime": 8,           //抢主超时
				"outCardTime": 8,      	//出牌超时
				"nullOpTime": 8,      	//进贡超时
				"jiaoBaoTimeOut": 8 	//叫暴的超时时间

			},
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId);
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money);

		packetInfo.playerInfo = [];

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        packetInfo.playerCount = playerCount;
		for (let index = 0; index < playerCount; index++) {
			let player = {
				"userId": 0,
				"seatId": -1,
				"isReady": 0,   //0未准备 1准备
				"userInfo": "",
				"money": 0
			}
			player.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId);
			player.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.seatId);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isReady);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}

		packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTime)
		packetInfo.timeOutInfo.operationTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.operationTime);
		packetInfo.timeOutInfo.nullOpTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.nullOpTime);
		packetInfo.timeOutInfo.jiaoBaoTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.jiaoBaoTimeOut);
		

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
            "roomName": "",
            "roomId": 0,
            "playerCount": 0,
			"seatId": -1,
			"money": 0,
			"isReady": 0,
			"userAi": 0,
			"rank": 0,
			"playerInfo": [],
			"timeOutInfo": {
				"operationTime": 8,           //抢主超时
				"outCardTime": 8,      //出牌超时
				"nullOpTime": 8,      //进贡超时
				"jiaoBaoTimeOut": 8 	//叫暴的超时时间

			},
            "pokerNumList": [], //牌数
            "pokers": [],
			"pokerCount": 0,
			"gameStatus": 0,  //游戏状态 详见 DGZConstant.GameStatus
			"gameStatusInfo": {
			},
			"gameInfo": {
				"bankSeat": -1,
				"quanNum": -1,
				"leftCardNum": -1,
				"lastCard": -1,		//底牌
				"myCardInfo": {},
				"otherCardInfo": {},
				"extraInfo": {},
				"isJiaoBao": 0,
				"canOutCards": [],
				"jiaoBaoUser": [],
			},
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
       packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId);
		packetInfo.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isReady);
		
		packetInfo.userAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.userAi);
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money);

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        packetInfo.playerCount = playerCount;
		for (let index = 0; index < playerCount; index++) {
			let player = {
				"userId": 0,
				"seatId": -1,
				"isReady": 0,
				"isAi": 0,
				"userInfo": "",
				"money": 0
			}
			player.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId);
			player.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.seatId);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isReady);
			player.isAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isAi);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}

		packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTime)
		packetInfo.timeOutInfo.operationTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.operationTime);
		packetInfo.timeOutInfo.nullOpTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.nullOpTime);
		
		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus);

		// 非停止状态的公共部分
		packetInfo.gameInfo.bankSeat = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.bankSeat);
		packetInfo.gameInfo.quanNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.quanNum);
		packetInfo.gameInfo.leftCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameInfo.leftCardNum);
		packetInfo.gameInfo.lastCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), packetInfo.gameInfo.leftCardNum));

		let myCardInfo = {
			"handCardNum": 0,
			"handCards": [],
			"longCards": [],
			"inCards": [],
			"disCards": [],
		}
		// 自己的手牌
		myCardInfo.handCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), myCardInfo.handCardNum);
        for (let index = 0; index < myCardInfo.handCardNum; index++) {
            let poker = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
            myCardInfo.handCards.push(GJPokerhHelper.key2Local(poker));
        }
		// 自己的拢牌
		let longCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        for (let index = 0; index < longCardNum; index++) {
            let poker = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
            myCardInfo.longCards.push(GJPokerhHelper.key2Local(poker));
        }
		// 自己的进张区
		let inCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < inCardNum; index++) {
			let temp = {
				"opCard": 0,
				"opCode": 0
			}
            temp.opCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
            temp.opCode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
            myCardInfo.inCards.push(temp);
        }
		// 自己的弃牌区
		let disCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < disCardNum; index++) {
            let poker = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
            myCardInfo.disCards.push(GJPokerhHelper.key2Local(poker));
        }
		packetInfo.gameInfo.myCardInfo = myCardInfo;

		// 其他玩家的牌面信息
		let otherCardInfo = [];
		let otherPlayerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < otherPlayerNum; index++) {
            
			let otherPlayerInfo = {
				"seatId": -1,
				"handCardNum": 0,
				"handCards": [],
				"longCards": [],
				"inCards": [],
				"disCards": [],
			}
			otherPlayerInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), otherPlayerInfo.seatId);
			// 拢牌区
			let longCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < longCardNum; index++) {
				let poker = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
				otherPlayerInfo.longCards.push(GJPokerhHelper.key2Local(poker));
			}
			otherPlayerInfo.handCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), otherPlayerInfo.handCardNum);
			
			// 进张区
			let inCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < inCardNum; index++) {
				let temp = {
					"opCard": 0,
					"opCode": 0
				}
				temp.opCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
				temp.opCode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
				otherPlayerInfo.inCards.push(temp);
			}
			// 弃牌区
			let disCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < disCardNum; index++) {
				let poker = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
				otherPlayerInfo.disCards.push(GJPokerhHelper.key2Local(poker));
			}
			otherCardInfo.push(otherPlayerInfo);
        }
		packetInfo.gameInfo.otherCardInfo = otherCardInfo;

		// GAME_STATUS_STOP					= 0;--游戏停止状态也是初始状态
		// GAME_STATUS_SHUFFLE 				= 1;--洗牌中即广播开始与第一次发牌之间的状态
		// GAME_STATUS_WAIT_OUT_CARDS			= 2;--等待玩家出牌中
		// GAME_STATUS_AUTO_DISCSRD			= 3;--玩家自动弃牌中
		// GAME_STATUS_WAIT_OP_TIAN_HU			= 4;--庄家天胡时等待庄家确定中
		// GAME_STATUS_WAIT_OP_AFTER_TURN_OVER = 5;--翻牌后等待玩家操作中
		// GAME_STATUS_WAIT_OP_AFTER_OUTCARD	= 6;--出牌后等待玩家操作中
		// GAME_STATUS_WAIT_OP_JIAO_BAO        = 7;--等待玩家叫暴

		let extraInfo = {
			"leftTime": 0,		// 剩余操作时间
			"seatId": 0,		// 天胡的庄家\翻牌者\出牌者的seatId(可通过状态判断具体的角色)
			"card": 0,			// 亮出的牌(庄家的天胡的操作状态时showCard == 0)
			"optCode": 0,		// 自己的操作码
			"optStatus": 0,		// 操作状态，0表示没有提交操作
			"canBaoJiao": 0, 
		}
		packetInfo.gameInfo.extraInfo = extraInfo;
		if (packetInfo.gameStatus == 2) {
            extraInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.leftTime);
            extraInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.seatId);
            extraInfo.optCode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), extraInfo.optCode);
            extraInfo.card = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.card));
		}
        else if(packetInfo.gameStatus == 3) {
            extraInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.leftTime);
            extraInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.seatId);
            extraInfo.card = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.card));
		}
		else if(packetInfo.gameStatus == 4 || packetInfo.gameStatus == 5
			|| packetInfo.gameStatus == 6
		) {
            extraInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.leftTime);
            extraInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.seatId);
            extraInfo.card = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.card));
			extraInfo.optCode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), extraInfo.optCode);
            extraInfo.optStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.optStatus);
		}
        else if(packetInfo.gameStatus == 7) {
			extraInfo.canBaoJiao = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.canBaoJiao);
            
			if(extraInfo.canBaoJiao == 1) {
				extraInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), extraInfo.leftTime);
			}
        }
		
		// 玩家是否叫暴，叫暴之后，只能出这些牌
		packetInfo.gameInfo.isJiaoBao = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		if(packetInfo.gameInfo.isJiaoBao == 1) {
			let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			for (let index = 0; index < cardNum; index++) {
				let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
				packetInfo.gameInfo.canOutCards.push(GJPokerhHelper.key2Local(poker));
			}
		}

		packetInfo.timeOutInfo.jiaoBaoTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.jiaoBaoTimeOut);
		
		let userNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < userNum; index++) {
			let info = {
				userId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
				isJiaoBao: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			}
			if(info.isJiaoBao == 1) {
				packetInfo.gameInfo.jiaoBaoUser.push(info.userId);
			}
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
    }

	//SERVER_BROADCAST_GAME_START 0x4002:真正的开始
	onGameStart(headCmd, packetID: string) {
		print(0, "游戏开始====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"opcode": 0, 
			"isShouldOutCard": -1, 	//庄家是否能出牌
		}
        packetInfo.opcode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.opcode);
        packetInfo.isShouldOutCard = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isShouldOutCard);
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

    //SERVER_BROADCAST_DEAL_CARD_INFO:0x4003, // 开始发牌
	onGameDealCard(headCmd, packetID: string) {
		print(0, "开始发牌")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"bankSeat": -1,  //玩家列表
            "curQuanNum": -1,
            "pokers": [],
			"pokerCount": 0,
			lastCard: 0,
		}
        packetInfo.bankSeat = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.bankSeat);
        packetInfo.curQuanNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.curQuanNum);
        packetInfo.pokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.pokerCount);

        for (let index = 0; index < packetInfo.pokerCount; index++) {
            packetInfo.pokers.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
        }

		packetInfo.lastCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_DISCARD: 0x4008, // 广播弃牌
	onGamePlayerDiscard(headCmd, packetID: string) {
		print(0, "广播弃牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			seatId: 0,         //出牌者的mid
			discard: 0
		}
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId)
		packetInfo.discard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), packetInfo.discard));
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_TAKE_OPERATION 	= 0x4005;	//广播用户进行了什么操作
	onGamePlayerTakeOperation(headCmd, packetID: string) {
		print(0, "广播用户操作====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			seatId: -1,         //出牌者的mid
			opCard: -1,
			isShouldOutCard: -1,
			numOps: -1,
			opcodes: [],
			HandsNum: 0,
			zhaoNum: 0,
		}
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId);
		packetInfo.opCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), packetInfo.opCard));
		packetInfo.isShouldOutCard = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isShouldOutCard);
		packetInfo.numOps = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.numOps);
		for (let index = 0; index < packetInfo.numOps; ++index) {
            let poker = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
            packetInfo.opcodes.push(poker);
        }

		packetInfo.zhaoNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.numOps);
		
		// packetInfo.HandsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.HandsNum);
		// for (let index = 0; index < packetInfo.HandsNum; ++index) {
        //     let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        //     packetInfo.leftHandCards.push(GJPokerhHelper.key2Local(poker));
        // }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_TURN_OVER_CARD: 0x3002, //通知client翻牌
	onGameTurnoverCard(headCmd, packetID: string) {
		print(0, "通知client翻牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			seatId: -1,         //出牌者的座位号
			turnOverCard: 0,
			flag: 0,
			isSomeoneHasOp: 0, // 表示是否有其他人可以操作，0表示没有，非0表示有
		}
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId)
		packetInfo.turnOverCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), packetInfo.turnOverCard));
		packetInfo.flag = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.flag)
		packetInfo.isSomeoneHasOp = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isSomeoneHasOp);
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_OUT_CARD 0x4004:玩家出牌
	onGamePlayerOutCards(headCmd, packetID: string) {
		print(0, "有玩家出牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			userId: 0,         //出牌者的mid
			card: 0,      //出的牌
		    flag: 0,		// 自己可以的所有操作（注意可能有多个操作行为）
			isSomeoneHasOp: 0,	//表示是否有其他人可以操作，0表示没有，非0表示有
            HandsNum: 0,		//接收手牌信息，校验手牌是否正确，确认是否刷新手牌
            leftHandCards: [],
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId);
		packetInfo.card = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), packetInfo.card));
		packetInfo.flag = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.flag)
		packetInfo.isSomeoneHasOp = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isSomeoneHasOp)
        
		// packetInfo.HandsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.HandsNum);
		// for (let index = 0; index < packetInfo.HandsNum; ++index) {
        //     let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        //     packetInfo.leftHandCards.push(GJPokerhHelper.key2Local(poker));
        // }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_CALL_STONE: 0x4006,	// 广播某玩家叫X块
	onGameCallStone(headCmd, packetID: string) {
		print(0, "通知client翻牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			seatId: -1,         //出牌者的mid
			stone: 0,			//玩家叫几块（8块、12块，16块）
			shouldInsertToHand: 0,
			showCard: 0,
		}
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId)
		packetInfo.stone = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.stone)
		packetInfo.shouldInsertToHand = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.shouldInsertToHand)
		packetInfo.showCard = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), packetInfo.showCard));
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_WAIT_OTHER_OP: 0x3005,   // 通知等待其他人操作
	onGameWaitOtherOp(headCmd, packetID: string) {
		print(0, "通知等待其他人操作====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_INVALID_OPERATION: 0x3002, //无效操作
	onGameInvalidOperation(headCmd, packetID: string) {
		print(0, "无效操作====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_COMMAND_OUT_CARD_ERROR: 0x3004, //出牌错误
	onGameOutCardError(headCmd, packetID: string) {
		print(0, "出牌错误====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_SETTLE: 0x401B, // 广播结算
	onGameOver(headCmd, packetID: string) {
		print(0, "一局游戏结束====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"winUserId": -1,        //-1表示黄庄
			"dianpaoUserId": -1,    //-1表示非点炮
			"huCount": -1,        	//胡的数量
			"fanshu": -1,
			"totalFanshu": -1,        //抓分方的分数
			"typeOfHu": -1,        //胡的类型
			"playerCount": 0,    //抠底的一方座位号 不单独展示抠底分数
			"playerInfo": [],        //玩家信息
			"type": 0,    //任务类型
			"times": 0, 
			"huTypeData": [], 
			"cardStack": [], 
			"winnerBaiCards": [], 
			"huangHandCard": [], 
			"jiaoBaoFan": 0, 	//叫暴番数,为0表示没有,不显示
			"shaBaoFan": 0, 	//杀暴番数,为0表示没有,不显示
			"diBaoFan": 0, 		//地暴番数,为0表示没有,不显示
		}
		let player = {
			"userId": 0,                       //玩家id
			"totalMoney": 0,                //玩家最终钱数
			"turnMoney": 0,                 //玩家当局输赢的钱数
			"turnExp": 0,                   //玩家当局增加的经验值
            "winMoneyTotalInTable": 0,
			"handCards": [],              //最后一手出的牌
		}
		packetInfo.winUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.winUserId)
		packetInfo.dianpaoUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.dianpaoUserId)
		packetInfo.huCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.huCount)
		packetInfo.fanshu = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.fanshu)
		packetInfo.typeOfHu = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.typeOfHu)
		packetInfo.totalFanshu = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.totalFanshu)
		
		let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        

		let typeCardCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < typeCardCount; ++i) {
			let tmp = {}
			tmp["opCode"] = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
			
			tmp["opCard"] = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
			packetInfo.winnerBaiCards.push(tmp);
		}
		
		let leftNumOfCardStack = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let m = 0; m < leftNumOfCardStack; m++) {
			packetInfo.cardStack.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
		}
		
		packetInfo.playerCount = playerNum;
		for (let i = 0; i < playerNum; i++) {
			let user = {}
			user["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId)
			user["totalMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.totalMoney)
			user["turnMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.turnMoney)
			user["turnExp"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.turnExp)
			user["winMoneyTotalInTable"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.winMoneyTotalInTable)
            
			user["handCards"] = []
			let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			for (let m = 0; m < cardNum; m++) {
				// user["handCards"].push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)));

				let huInfo = {
					cards: [],
					opCode: 0,
				};
				huInfo.opCode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), huInfo.opCode);
				if(huInfo.opCode == GJConstant.EqsOPType.OP_ZHUANGZI) {
					huInfo.cards.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
					huInfo.cards.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
				}
				else {
					huInfo.cards.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
					huInfo.cards.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
					huInfo.cards.push(GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)));
				}

				user["handCards"].push(huInfo);
			}

			packetInfo.playerInfo.push(user)
		}

		packetInfo.type = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.type)
		packetInfo.times = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.times)
		
		let huTypeCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < huTypeCount; ++i) {
			let tmp = {}
			tmp["huType"] = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), player.userId)
			tmp["huFanNum"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.totalMoney)
			
			packetInfo.huTypeData.push(tmp)
		}

		// 黄庄时，每个玩家的手牌
		if(packetInfo.winUserId == -1) {
			let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);//玩家数量
			for (let m = 0; m < playerNum; m++) {
				let cardInfo = {
					userId: 0,
					handCards: []
				}
				cardInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
				let count = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);//剩余手牌数
				for (let n = 0; n < count; n++) {
					let card = GJPokerhHelper.key2Local(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
					cardInfo.handCards.push(card);
				}
				packetInfo.huangHandCard.push(cardInfo);
			}
		}

		// 大贰V5，是否叫暴
		for (let i = 0; i < playerNum; i++) {
			let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			let isJiaoBao = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);

			packetInfo.playerInfo.forEach(playerInfo => {
				if(playerInfo.userId == userId) {
					playerInfo.isJiaoBao = isJiaoBao;
				}
			})
		}

		packetInfo.jiaoBaoFan = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.jiaoBaoFan);
		packetInfo.shaBaoFan = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.shaBaoFan);
		packetInfo.diBaoFan = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.diBaoFan);
		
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

	//SERVER_BROADCAST_LONG: 0x4010,	//开局广播拢牌
	onBroadcastLong(headCmd, packetID: string) {
		print(0, "开局广播拢牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			longCount: 0,
			seatId: -1,
			longCards: [],
			drawCards: [],
		};
		packetInfo.longCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.longCount);
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId);
		for (let index = 0; index < packetInfo.longCount; index++) {
			let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
			packetInfo.longCards.push(GJPokerhHelper.key2Local(card))
		}

		let drawCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < drawCount; index++) {
			let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
			packetInfo.drawCards.push(GJPokerhHelper.key2Local(card))
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_WAIT_JIAO_BAO: 0x4011, // 通知玩家可以叫暴
	onBroadcastWaitUserJiaoBao(headCmd, packetID: string) {
		print(0, "通知玩家可以叫暴====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			canBaoJiao: -1
		}
		packetInfo.canBaoJiao = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.canBaoJiao);
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_JIAO_BAO: 0x4012, // 广播玩家叫暴的选择
	onBroadcastUserJiaoBao(headCmd, packetID: string) {
		print(0, "广播玩家叫暴的选择====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			userId: 0, 
			isJiaoBao: 0
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.isJiaoBao = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isJiaoBao);
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_JIAO_BAO_ERROR: 0x4014, // 叫暴错误
	onBroadcastUserJiaoBaoError(headCmd, packetID: string) {
		print(0, "叫暴错误====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			errorCode: -1
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.errorCode);
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_JIAO_BAO_CAN_OUT_CARD: 0x4015, // 叫暴能出的牌
	onBroadcastUserJiaoBaoCanOutCard(headCmd, packetID: string) {
		print(0, "叫暴能出的牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			cards: []
		}

		let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < cardNum; index++) {
			let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
			packetInfo.cards.push(GJPokerhHelper.key2Local(card))
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_WAIT_OTHER_JIAO_BAO: 0x4016, // 等待玩家叫暴
	onBroadcastWaitOtherJiaoBao(headCmd, packetID: string) {
		print(0, "等待玩家叫暴====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
}
//游戏解析
export const GJPB = { Write: new (GWriter), Read: new (GReader) }


