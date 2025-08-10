/**
 * Name = GJPB
 * URL = db://assets/package/subGame/ddz/gameScripts/core/GJPB.ts
 * Time = Fri May 27 2022 19:19:55 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Utils } from "../../../../../utils/Utils"
import { IRequestProtocol } from "../../../../base/framework/network/NetInterface"
import { WebSocketBuffer } from "../../../../base/framework/network/WebSocketBuffer"
import { inf_ReconnectCardNumData, inf_UseCardNumData } from "../common/InterfaceDefines"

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

	//LIETN_COMMAND_PLAY_REQUEST: 0x2041, //出牌/不出
	onReqDoOutCard(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data && reqProtocol.data["cards"]) {
			let cardNum = reqProtocol.data["cards"].length;
			WebSocketBuffer.Write.writeByte(packetID, cardNum)  //出牌张数
			for (let index = 0; index < cardNum; index++) {
				//所出的牌
				WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["cards"][index])
				// WebSocketBuffer.Write.writeByte(packetID, 0)
			}
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_PASS: 0x2004,				//不出
	onReqOutCardPass(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_SHOW_CARDS: 0x6060, // 客户端请求明牌
	onReqShowCards(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_SCORE: 0x2002,				//发送叫分
	onReqCallScore(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.action)
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_ROOM_MULTIPLE: 0x6061, // 请求加倍
	onReqMultiple(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.multiple)
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_LANDLORD: 0x2007,			//叫抢地主
	onReqLandLord(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.action)
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_AI: 0x2006,					//托管
	onReqAi(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data.ai)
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
	
	//CLIENT_COMMON_USE_PROP 0x2126:使用记牌器道具
	onReqUseProp(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["propType"] || 0);
		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["toUserId"] || 0);
		WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["useCount"] || 0);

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
            "roomType": 0,
			"seatId": -1,
			"money": 0,
			"playerCount": 0,
			"playerInfo": [],
			owner: 0,
			levelName: "",
			gameMode: 0,
			multipleMode: 0,
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
        packetInfo.roomType = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.roomType);
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatId);
		if(packetInfo.seatId == -1) {
			return GetPackPacket(headCmd, null, packetInfo, dataView)
		}

		// packetInfo.timeOutInfo.liGunTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutInfo.liGunTime)
		// packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutInfo.outCardTime);
		// packetInfo.timeOutInfo.chaGouTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutInfo.chaGouTime);
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money);

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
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
			player.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.seatId);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.isReady);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}

		let flag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);
		packetInfo.owner = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.owner);
		packetInfo.levelName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.levelName);
		packetInfo.gameMode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameMode);
		packetInfo.multipleMode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.multipleMode);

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
			"isAi": 0,
			"rank": 0,
			"playerInfo": [],
			"outCardTimeout": 8,      //出牌超时
            "pokerNumList": [], //牌数
            "pokers": [],
			"cardCount": 0,
			"gameStatus": 0,  //游戏状态 详见 DGZConstant.GameStatus
			
			"isShowBottomCard": -1,
			"gameMode": -1,
			"landScoreWinUserId": -1,
			"curLandScoreUserId": -1,
			"curLandScore": -1,
			"leftTime": -1,
			"outCardInfo": -1,
			"playTime": -1,
			"multiple": 1,
			"multipleTotal": 0,
			"multipleMode": 1,
			"bottomPoker": [],
			"landLordUserId": 0,
			"outcardUserId": 0,
			"bombCount": 0,
			"outPokerInfo": [],
			"roomLevelName": "",
			"userLandInfo": [],
			"isMustCall": 0,
			"playerInfoMultiple": [],
			"leftTimeMultiple": 0,
			"playerCountShowCard": 0,
			"playerInfoShowCard": [],
			"multipleShowCards": 0,
			"landCardType": 0,
			"landCardMul": 0,
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		let typeRoom = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), -1);
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.seatId);
		packetInfo.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.isReady);
		
		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        packetInfo.playerCount = playerCount;
		for (let index = 0; index < playerCount; index++) {
			let player = {
				"userId": 0,
				"seatId": -1,
				"isReady": 0,
				"isAi": 0,
				"userInfo": "",
				"cardCount": 0
			}
			player.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId);
			player.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), player.seatId);
			player.isAi = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), player.isAi);
			player.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), player.cardCount);

			// player.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.rank);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), player.isReady);
			
			packetInfo.playerInfo.push(player)
		}
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
		packetInfo.outCardTimeout = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.outCardTimeout);

		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.gameStatus);

		if (packetInfo.gameStatus == 1) {
			packetInfo.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.cardCount);
			for (let index = 0; index < packetInfo.cardCount; index++) {
				let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
				packetInfo.pokers.push(poker);
			}

			packetInfo.isShowBottomCard = 1;
            packetInfo.gameMode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameMode);
            packetInfo.landScoreWinUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.landScoreWinUserId);
            packetInfo.curLandScoreUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.curLandScoreUserId);
            packetInfo.curLandScore = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.curLandScore);
            packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.leftTime);
            packetInfo.playTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.playTime);
            
			packetInfo.multiple = packetInfo.gameMode == 1 ? 0 : 1;
		}
        else if(packetInfo.gameStatus == 2) {
			
			packetInfo.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.cardCount);
			for (let index = 0; index < packetInfo.cardCount; index++) {
				let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
				packetInfo.pokers.push(poker);
			}
			packetInfo["bottomPoker"] = [];
			for (let index = 0; index < 3; index++) {
				let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
				packetInfo["bottomPoker"].push(poker);
			}

			packetInfo.isShowBottomCard = 1;
			packetInfo.landLordUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.landLordUserId);
			packetInfo.outcardUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.outcardUserId);
			packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.leftTime);
			packetInfo.bombCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.bombCount);
			packetInfo.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.multiple);
			packetInfo.playTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.playTime);

			for (let index = 0; index < 3; index++) {
				let info = {
					"outPokerCount": 0,
					"poker" : []
				}
				info.outPokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
				for (let index = 0; index < info.outPokerCount; index++) {
					let poker = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
					info.poker.push(poker);
				}
				packetInfo.outPokerInfo.push(info);
			}
			for (let index = 0; index < playerCount; index++) {
				packetInfo.playerInfo[index].multiple = packetInfo.multiple;
			}

        }

		packetInfo.roomLevelName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.roomLevelName);

		let gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		if(gameStatus == 1) {
			let count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			for(let index = 0; index < count; ++index) {
				let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
				let landStatus = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
				packetInfo.userLandInfo[userId] = landStatus;
			}
			packetInfo.isMustCall = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		}
		packetInfo.gameMode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameMode);
		packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTotal);
		packetInfo.multipleMode = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.multipleMode);

		gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		if(gameStatus == 2) {
			let count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			for(let index = 0; index < count; ++index) {
				let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
				let isMultiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
				let multiple = 0;
				if(isMultiple == 1) {
					multiple = 2;
				}
				else if(isMultiple == 2) {
					multiple = 4;
				}

				packetInfo.playerInfoMultiple[index] = {
					userId,
					isMultiple,
					multiple
				}
			}
			packetInfo.leftTimeMultiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		}

		packetInfo.playerCountShowCard = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		for(let index = 0; index < packetInfo.playerCountShowCard; ++index) {
			let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			let showCardsCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			let poker = [];
			
			for(let index2 = 0; index2 < showCardsCount; ++index2) {
				poker.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
			}
			packetInfo.playerInfoShowCard[index] = {
				userId,
				showCardsCount,
				poker: poker,
			}
		}
		packetInfo.multipleShowCards = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo.landCardType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo.landCardMul = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);

		// 换三张部分，用不到，暂时不实现

		return GetPackPacket(headCmd, null, packetInfo, dataView)
    }

	//通用：用户进入 SERVER_BROADCAST_PLAYER_LOGIN 0x100D
	comm_receivePlayerInto(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let user = {
			"mid": 0,
			"seatid": -1,
			"isReady": 0,
			"userInfo": "",
			"money": 0,
			"hp": 0,
			"userId": 0,
			"seatId": -1,
		};
		user.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.mid);
		user.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.seatid);
		user.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.isReady);
		user.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), user.userInfo);
		user.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), user.money);
		user.hp = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.hp);
		user.seatId = user.seatid
		user.userId = user.mid

		return GetPackPacket(headCmd, null, user, dataView)

	}
	
	//SERVER_BROADCAST_GAME_START 0x4002:真正的开始
	onGameStart(headCmd, packetID: string) {
		print(0, "游戏开始====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"landlordTimeout": 0,
			"outCardTimeout": 0,
			"multipleTotal": 0,
			"multipleShowCards": 0,
		}
        packetInfo.landlordTimeout = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0) - 1;
        packetInfo.outCardTimeout = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        packetInfo.multipleShowCards = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
	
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
			"cardCount": 0,  //玩家列表
            "pokers": [],
            // "pokerNumList": []
		}
        let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        packetInfo.cardCount = pokerNum;

        for (let index = 0; index < pokerNum; index++) {
            packetInfo.pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
        }
        // let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        // for (let index = 0; index < playerNum; index++) {
        //     let info = {
        //         userId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
        //         pokerCount: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        //     }
        //     packetInfo.pokerNumList.push(info);
        // }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_SCORE: 0x6003,				//用户叫分
	onBroadcastUserScore(headCmd, packetID: string) {
		print(0, "用户叫分====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"userId": 0,
			"score": 0,
			"nextUserId": 0,
			"isMustCall": false,
			"multipleTotal": 0,
		}
        packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId);
        packetInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score);
        packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextUserId);
        packetInfo.isMustCall = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0) == 1;
        packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTotal);
	
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_LANDLORD: 0x6009,			//用户叫抢地主
	onBroadcastLandLard(headCmd, packetID: string) {
		print(0, "用户叫抢地主====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"userId": 0,
			"action": 0,
			"nextUserId": 0,
			"isMustCall": false,
			"multipleTotal": 0,
			"actionStatus": 0,
			"multiple": 0,
		}
        packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId);
        packetInfo.action = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.action);
        packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextUserId);
        packetInfo.isMustCall = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0) == 1;
        packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTotal);
        packetInfo.actionStatus = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.actionStatus);
        packetInfo.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multiple);
	
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_LANDLORD_CARDS: 0x6067,      //广播地主牌
	onBroadcastLandLordCards(headCmd, packetID: string) {
		print(0, "广播地主牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"poker": [],
			"landLordUserId": 0,
		}
        packetInfo.landLordUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.landLordUserId);
        
		let count = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
		for(let index = 0; index < count; ++index) {
			packetInfo.poker.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_PLAY_CARD_START: 0x6004, // 叫抢地主结束，正式开始打牌，告知底牌和地主
	onGamePlayerPlayStart(headCmd, packetID: string) {
		print(0, "玩家出牌开始====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			landLordUserId: 0,         //出牌者的mid
			poker: [],
			multipleTotal: 0,
			firstOutCardTime: 0,
			landCardType: 0,
			landCardMul: 0
		}
		packetInfo.landLordUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.landLordUserId)
		let count = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
		for(let index = 0; index < count; ++index) {
			packetInfo.poker.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
		}
		
		packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTotal)
		packetInfo.firstOutCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.firstOutCardTime)
		packetInfo.landCardType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.landCardType)
		packetInfo.landCardMul = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.landCardMul)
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
			cards: [],      //出的牌
		    cardType: 0,
			count: 0,
            nextUserId: 0,
			multipleTotal: 0
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextUserId)
		packetInfo.cardType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.cardType)
		let cardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        packetInfo.count = cardsNum;
		for (let i = 0; i < cardsNum; i++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
		}
		packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTotal)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_OUT_CARD 0x4004:玩家出牌
	onGamePlayerPass(headCmd, packetID: string) {
		print(0, "有玩家出牌====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			userId: 0,         //出牌者的mid
            nextUserId: 0,
            isNew: 0
		}
		packetInfo.isNew = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.isNew);
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextUserId)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_RANK_INFO: 0x4023, // 广播名次
	// onGamePlayerRank(headCmd, packetID: string) {
	// 	print(0, "广播名次====>packetID = " + packetID)
	// 	let dataView = checkRead(packetID)
	// 	if (!dataView) {
	// 		return null
	// 	}
	// 	let packetInfo = {
	// 		userId: 0,         //出牌者的mid
    //         rank: 0
	// 	}
	// 	packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
	// 	packetInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.rank)
        
	// 	return GetPackPacket(headCmd, null, packetInfo, dataView)
	// }
	//SERVER_BROADCAST_OUTCARD_ERROR: 0x601C,//出牌错误
	onGamePlayerOutCardsError(headCmd, packetID: string) {
		print(0, "出牌错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"leftTime": 0,  //错误码
			"canPass": 0,  //错误码
		}
		packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.leftTime)
		packetInfo.canPass = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.canPass);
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
			"gameInfo": {
				baseChip: 0,
				multipleCallLord: 0,
				multipleGrabLord: [],
				multipleBomb: 0,
				multipleRocket: 0,
				multipleSpring: 0,
				multipleTotal: 0,
				winnerRole: 0, //胜利方。  1.地主    2.农民
				multipleShowCards: 0,
				multipleMultiple: 0, 
				shareCfg: {
					lianshengshare: 0,
					gaobeishare: 0,
					chuntianshare: 0
				},
				multiplelandCard: 0,
			},
			"playerInfo": [],        //玩家信息
		}
		packetInfo.gameInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.gameInfo.baseChip)
		packetInfo.gameInfo.multipleCallLord = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleCallLord)
		packetInfo.gameInfo.multipleGrabLord[0] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.gameInfo.multipleGrabLord[1] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.gameInfo.multipleGrabLord[2] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.gameInfo.multipleBomb = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleBomb)
		packetInfo.gameInfo.multipleRocket = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleRocket)
		packetInfo.gameInfo.multipleSpring = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleSpring)
		packetInfo.gameInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleTotal)
		packetInfo.gameInfo.winnerRole = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.winnerRole)
		let player = {
			"userId": 0,                       //玩家id
			"totalMoney": 0,                //玩家最终钱数
			"turnMoney": 0,                 //玩家当局输赢的钱数
			"turnExp": 0,                   //玩家当局增加的经验值
            "online": 0,
            "roomTotalScore": 0,
            "select": 0,
			"score": 0,      //玩家在本桌总的赢钱数目
			"handCards": [],              //最后一手出的牌
		}
		for (let i = 0; i < 3; i++) {
			let user = {}
			user["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId)
			user["score"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.score)
            user["totalMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.totalMoney)
			user["online"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.online)
			user["turnExp"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.turnExp)
			user["roomTotalScore"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.roomTotalScore)
			// user["turnMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.turnMoney)
			// user["select"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.select)
			user["turnMoney"] = user["score"];

			user["handCards"] = []
			let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
			for (let m = 0; m < cardNum; m++) {
				user["handCards"].push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
			}

			packetInfo.playerInfo.push(user)
		}
		packetInfo.gameInfo.multipleShowCards = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleShowCards)
		packetInfo.gameInfo.multipleMultiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multipleMultiple)
		packetInfo.gameInfo.shareCfg.lianshengshare = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.shareCfg.lianshengshare)
		packetInfo.gameInfo.shareCfg.gaobeishare = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.shareCfg.gaobeishare )
		packetInfo.gameInfo.shareCfg.chuntianshare = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.shareCfg.chuntianshare )

		for (let i = 0; i < 3; i++) {
			let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			let pokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			let pokerList = [];
			for(let index = 0; index < pokerCount; ++index) {
				pokerList.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
			}

			let straightVictoryNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			packetInfo.playerInfo.forEach(player => {
				if(player.userId == userId) {
					player.pokerList = pokerList;
					player.straightVictoryNum = straightVictoryNum;
				}
			})
		}

		packetInfo.gameInfo.multiplelandCard = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameInfo.multiplelandCard);

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_RECONNECTED_BOTTOM_CARDS_PROP: 0x400E,  // 重连看牌器
	onReconnectedBottomCardProp(headCmd, packetID: string) {
		print(0, "重连看牌器====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"poker": [], 
		}
		for(let index = 0; index < 3; ++index) {
			packetInfo.poker.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_MUST_CALLLORD: 0x400C,  // 必叫地主
	onMustCallLord(headCmd, packetID: string) {
		print(0, "必叫地主====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"mustCallLord": 0, 
		}

		packetInfo.mustCallLord = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mustCallLord)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// 0x400D: DDZCMDHead.SERVER_BROADCAST_MUST_CALLLORD 重连记牌器
	onReconnectCards(headCmd, packetID: string){
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo: inf_ReconnectCardNumData = {
			isUseProp: 0,
			pokers: {}
		}
		packetInfo.isUseProp = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		let count = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		if(count > 0){
			for(let i = 3; i <= 15; i ++){
				packetInfo.pokers[i] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			}
			packetInfo.pokers[16] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
			packetInfo.pokers[17] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// SERVER_COMMON_USE_PROP: 0x5009,  // server回复使用道具
	onUsePropResult(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo:inf_UseCardNumData = {
			propType: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
			state: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
			useCount: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
			useTotalCount: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
		}
		if(packetInfo.propType == 56){
			// 看底牌
			packetInfo.bottomPoker = [];
			for(let i = 0; i < 3; i ++){
				packetInfo.bottomPoker.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0))
			}
		}
		packetInfo.landCardType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo.landCardMul = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_SLOW_OUT_CARD_HINT: 0x6020, // 缓慢出牌提示
	onOutCardHint(headCmd, packetID: string) {
		print(0, "缓慢出牌提示====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"timeOutCount": 0, 
			"outCardTimeout": 0, 
		}

		packetInfo.timeOutCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutCount)
		packetInfo.outCardTimeout = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.outCardTimeout)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_SHOW_CARDS: 0x6011, // 服务端广播明牌
	onBroadcastShowCards(headCmd, packetID: string) {
		print(0, "服务端广播明牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"pokerCount": 0, 
			"pokers": [], 
			"multiple": 0, 
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.pokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.pokerCount)
		
		for(let index = 0; index < packetInfo.pokerCount; ++index) {
			packetInfo.pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0));
		}
		packetInfo.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multiple)
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_NOTIFY_MULTIPLE: 0x6062, // 服务端通知加倍
	onMultipleNotify(headCmd, packetID: string) {
		print(0, "服务端通知加倍====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"multipleTotal": 0, 
			"multipleTimeout": 0,
			"multiple": 0, 
			"multipleEnable": 0,
			"multipleLimit": 0, 
		}

		packetInfo.multipleTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTotal)
        packetInfo.multipleTimeout = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleTimeout)
        packetInfo.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multiple)
        packetInfo.multipleEnable = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.multipleEnable)
        packetInfo.multipleLimit = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.multipleLimit)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_MULTIPLE : 0x6063, // 服务端广播加倍
	onMultipleBroadcast(headCmd, packetID: string) {
		print(0, "服务端通知加倍====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"isMultiple": 0,
			"multiple": 0, 
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
        packetInfo.isMultiple = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.isMultiple)
        packetInfo.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.multiple)
        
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


	//通用:广播 玩家准备 SERVER_BROADCAST_PLAYER_READY 0x6001
	comm_receivePlayerReady(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let user = {
			"userId": 0
		}
		user.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.userId)
		return GetPackPacket(headCmd, null, user, dataView)

	}

}
//游戏解析
export const GJPB = { Write: new (GWriter), Read: new (GReader) }


