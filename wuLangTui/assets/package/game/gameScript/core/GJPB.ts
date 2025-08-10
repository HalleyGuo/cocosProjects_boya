/**
 * Name = GJPB
 * URL = db://assets/package/subGame/ddz/gameScripts/core/GJPB.ts
 * Time = Fri May 27 2022 19:19:55 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Utils } from "db://assets/utils/Utils"
import { IRequestProtocol } from "../../../base/framework/network/NetInterface"
import { WebSocketBuffer } from "../../../base/framework/network/WebSocketBuffer"
import { inf_GameRankInfo } from "../cache/GameInterfaceDefines"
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

	//ROOM_USER_CHAT 0x1004:发送聊天
	onReqCommonUserChat(headCmd, packetID: string, reqProtocol: IRequestProtocol) {

		WebSocketBuffer.Write.writeString(packetID, reqProtocol.data["msg"] || "");
		WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data["index"] || -1);

		reqProtocol.data = "";
		reqProtocol.isCompress = false
		return reqProtocol;
	}

	//ROOM_USER_FACE 0x1004:发送表情
	onReqCommonUserFace(headCmd, packetID: string, reqProtocol: IRequestProtocol) {

		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["faceValue"] || 0);
		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["vipType"] || 0);

		reqProtocol.data = "";
		reqProtocol.isCompress = false
		return reqProtocol;
	}

	// WLQ_BROADCAST_OUT_CARD : 0x4018 用户请求出牌 
	reqOutCard(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol && reqProtocol.data) {
			let length = reqProtocol.data.cards.length;
			WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data.cardType)
			WebSocketBuffer.Write.writeByte(packetID, length)
			for (let index = 0; index < length; index++) {
				//所出的牌
				let card = GJPokerhHelper.key2ServerToNet(reqProtocol.data.cards[index])
				WebSocketBuffer.Write.writeByte(packetID, card)
			}
			WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data.splitIndex);
		}
		reqProtocol.data = ""
		return reqProtocol
	}
}
//读
class GReader {
	//实例化
	constructor() {

	};

	// HwSocketReader.broadCastDealCard = function(self, packetId)
	// 	local info = {};
	// 	info.pokerCount = self.m_socket:readShort(packetId, 0);
	// 	info.pokers = {};
	// 	for i = 1, info.pokerCount do
	// 		info.pokers[i] = self.m_socket:readByte(packetId, 0);
	// 	end

	// 	self:log("broadCastDealCard -> ", info);
	// 	return info;
	// end
    // HW_BROADCAST_DEAL_CARD : 0x3001  广播发牌
	broadCastDealCard(headCmd, packetID: string) {
		print(0, "广播发牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"pokerCount": 0,
            "pokers": []
		}
        let pokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        packetInfo.pokerCount = pokerCount;

        for (let index = 0; index < pokerCount; index++) {
			let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
			card = GJPokerhHelper.key2LocalFromNet(card);
            packetInfo.pokers.push(card);
        }
    
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	// WLQ_BROADCAST_START_GAME : 0x4002  广播开始游戏
	broadCastStartGame(headCmd, packetID: string) {
		print(2, "广播开始游戏====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
            "playerCount": 0,
			"userIdList": [],
		}
		packetInfo.playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let index = 0; index < packetInfo.playerCount; index++) {
			let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            packetInfo.userIdList.push(userId);
        }
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	// WLQ_BROADCAST_START_PLAY : 0x4005  广播玩牌开始
	broadCastStartPlay(headCmd, packetID: string) {
		print(2, "广播玩牌开始====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
            "userId": 0,
			"isNew": 0,
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo.isNew = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// HW_BROADCAST_OUT_CARD : 0x3004  广播出牌结果
	broadCastOutCard(headCmd, packetID: string) {
		print(3, "广播出牌结果====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"userId": 0,
			"cardType": 0,
			"cardCount": 0,
			"cards": [],
            "splitIndex": 0,
			"tableScore": 0,
			"nextUserId": 0,
			"voiceType": 0,
			"outCardTime": 0,
		}
        packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)   // 当前准备出牌玩家
		packetInfo.cardType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		packetInfo.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let index = 0; index < packetInfo.cardCount; index++) {
			let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
			card = GJPokerhHelper.key2LocalFromNet(card);
            packetInfo.cards.push(card);
        }
		packetInfo.splitIndex = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)  // 0表示不能出任何牌, 1表示可以出任何牌
		packetInfo.tableScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)	// 上一家
		packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)   // 是否超时出牌 0:false 1:true
		
		packetInfo.voiceType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		packetInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)  	// 是否是最大牌型
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	/**
	 * 出牌错误
	 * @param headCmd HW_RES_OUT_CARD 0x3005
	 * @param packetID 
	 * @returns 
	 */
	broadCastOutCardError(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"errorCode": Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0),
		}        
		console.log( "广播出牌错误====>", packetInfo)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}


	// HwSocketReader.broadCastGameRank = function(self, packetId)
	// 	local info = {};
	// 	info.seatId = self.m_socket:readInt(packetId, 0);
	// 	info.rank = self.m_socket:readByte(packetId, 0);    -- 1,2,3 分别表示第一，第二，第三名

	// 	self:log("broadCastGameRank -> ", info);
	// 	return info;
	// end
	// HW_BROADCAST_GAME_RANK : 0x3007  广播游戏玩家的名次
	broadCastGameRank(headCmd, packetID: string) {
		print(4, "广播游戏玩家的名次====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo:inf_GameRankInfo = {
			userId: 0,
            rank: 0
		}
        packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)  // 1,2,3 分别表示第一，第二，第三名
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// HwSocketReader.broadCastGameOver = function(self, packetId)
	// 	local info = {};
	// 	info.baseChip = self.m_socket:readInt(packetId, 0);   -- 底注
	// 	info.callId = self.m_socket:readInt(packetId, 0);       -- 庄家
	// 	info.callType = self.m_socket:readInt(packetId, 0);     -- 叫庄类型
	// 	info.playerCount = self.m_socket:readInt(packetId, 0);  -- 玩家的人数
	// 	info.playerInfo = {};
	// 	for i = 1, info.playerCount do
	// 		info.playerInfo[i] = {};
	// 		info.playerInfo[i].uid = self.m_socket:readInt(packetId, 0);
	// 		info.playerInfo[i].turnMoney = self.m_socket:readInt(packetId, 0);
	// 		info.playerInfo[i].totalMoney = self.m_socket:readInt64(packetId, 0); 
	// 		info.playerInfo[i].exp = self.m_socket:readInt(packetId, 0);
	// 	end

	// 	info.TypeCount = self.m_socket:readInt(packetId, 0);
	// 	for i = 1, info.TypeCount do
	// 		if info.playerInfo[i] then
	// 			info.playerInfo[i].callType = self.m_socket:readByte(packetId, 0);
	// 		end
	// 	end

	// 	self:log("broadCastGameOver -> ", info);
	// 	return info;
	// end
	// WLQ_BROADCAST_GAEM_OVER : 0x401B  广播游戏结束
	broadCastGameOver(headCmd, packetID: string) {
		print(5, "广播游戏结束====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"redScore": 0,
            "blueScore": 0,
			"redHandScore": 0,
			"blueHandScore": 0,
			"redGraspScore": 0,
			"blueGraspScore": 0,
			"playerCount": 0,
			"playerInfo": [],
			"delayGameOverTime": 0,
		}
        packetInfo.redScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0) //红队总分数
		packetInfo.blueScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)       // 蓝队总分数
		packetInfo.redHandScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)     // 红队手牌得分
		packetInfo.blueHandScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)     // 蓝队手牌得分
		packetInfo.redGraspScore = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)     // 红队抓人分数
		packetInfo.blueGraspScore = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)     // 蓝队抓人分数

		packetInfo.playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let index = 0; index < packetInfo.playerCount; index++) {
            let info = {
				"uid": 0,
				"turnMoney": 0,
				"totalMoney": 0,
				"exp": 0,
				"rank": 0,
				"score": 0,
				"cards": [],
				"cardCount": 0,
				"userId": 0,
            }
			info.uid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info.totalMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
			info.turnMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
			info.exp = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			info.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info.userId = info.uid
			info.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			for (let index = 0; index < info.cardCount; index++) {
				let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
				card = GJPokerhHelper.key2LocalFromNet(card);
				info.cards.push(card);
			}
			packetInfo.playerInfo.push(info)
        }

		packetInfo.delayGameOverTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// HwSocketReader.resOutCard = function(self, packetId)
	// 	local info = {};
	// 	info.errorCode = self.m_socket:readShort(packetId, 0);
		
	// 	self:log("resOutCard -> ", info);
	// 	return info;
	// end
	// HW_RES_OUT_CARD : 0x3005  返回用户出牌
	resOutCard(headCmd, packetID: string) {
		print(7, "返回用户出牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"errorCode": 0
		}
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// SERVER_COMMAND_LOGIN_ROOM_SUCCESS : 0x1007  房间登录成功
	onRoomLoginSuccess(headCmd, packetID: string) {
		print(8, "房间登录成功====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"roomLevel": 0,
			"baseChip": 0,
			"roomName": "",
			"roomId": 0,
			"roomStatus": 0,
			"readyTime": 0,
			"outCardTime": 0,
			"seatId": 0,
			"money": 0,
			"playerCount": 0,
			"playerInfo": [],
		}
		packetInfo.roomLevel = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.roomName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")
		packetInfo.roomStatus = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.roomId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
		packetInfo.readyTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
		packetInfo.playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		for (let index = 0; index < packetInfo.playerCount; index++) {
            let info = {
				"mid": 0,
				"seatId": 0,
				"isReady": 0,
				"userInfo": "",
				"money": 0,
				"userId": 0,
            }
			info.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info.mid = info.userId;
			info.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			let isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			info.isReady = isReady;
			info.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")
			info.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
			packetInfo.playerInfo.push(info)
        }
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// SERVER_COMMAND_RECONNECT_SUCCESS : 0x1009  房间重连成功
	onRoomReconnectSuccess(headCmd, packetID: string) {
		print(9, "房间重连成功====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"roomLevel": 0,
			"baseChip": 0,
			"roomName": "",
			"status": 0,
			"roomId": 0,
			"readyTime": 0,
			"optTime": 0,
			"outCardTime": 0,
			"seatId": 0,
			"isReady": 0,
			"isAi": 0,
			"userIdList": [],
			"money": 0,
			"selfExtra": 0, // 拓展字段 用json格式
			"playerCount": 0,
			"playerInfo": [],
			"pokersCount": 0,
			"pokers": [],
			"leftTimeOut": 0,
			"maxCardType": 0,
			"maxCardSeatId": 0,
			"maxPlayerCount": 0,
			"maxPlayerPoker": [],
			"playerExtraInfo": [],
			"redScore": 0,
			"blueScore": 0,
			"tableScore": 0,
			"curUserId": 0,
			"outCount": 0,
			"outCardInfoList": [],
			"rank": 0,
		}
		packetInfo.roomLevel = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.roomName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")
		packetInfo.status = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.roomId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)

		packetInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
		packetInfo.readyTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
		
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.isAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
		packetInfo.selfExtra = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")

		packetInfo.playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let index = 0; index < packetInfo.playerCount; index++) {
            let info = {
				"mid": 0,
				"seatid": 0,
				"cardCount": 0,
				"rank": 0,
				"isAi": 0,
				"isReady": 0,
				"userInfo": "",
				"money": 0,
				"seatId": 0,
				"userId": 0,
				"extraInfo": "",
            }
			info.userId = info.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info.seatId = info.seatid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			info.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)

			info.isAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			info.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			info.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")
			info.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
			info.extraInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")
			packetInfo.playerInfo.push(info)
        }

		packetInfo.status = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), -1)
		if(packetInfo.status == 1){
			let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
			for (let index = 0; index < playerCount; index++) {
				let userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				packetInfo.userIdList.push(userId);
			}
			packetInfo.pokersCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			for (let index = 0; index < packetInfo.pokersCount; index++) {
				let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
				card = GJPokerhHelper.key2LocalFromNet(card);
				packetInfo.pokers.push(card);
			}
			
			packetInfo.redScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			packetInfo.blueScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			packetInfo.tableScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)

			packetInfo.curUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			packetInfo.leftTimeOut = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
			packetInfo.outCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			for (let index = 0; index < packetInfo.outCount; index++) {
				let info = {
					"userId": 0,
					"cardType": 0,
					"cardCount": 0,
					"cards": [],
					"splitIndex": 0,
				}
			
				info.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
				info.cardType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				info.cardCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
				for (let index = 0; index < info.cardCount; index++) {
					let card = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
					card = GJPokerhHelper.key2LocalFromNet(card);
					info.cards.push(card);
				}
				
				info.splitIndex = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)

				packetInfo.outCardInfoList.push(info);
			}
		}
		packetInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	// CommonGameSocketReader2.onPlayerLogin = function(self, packetId)
	// 	local user = {};
	// 	user.mid = self.m_socket:readInt(packetId,0);
	// 	user.seatid = self.m_socket:readInt(packetId,0);
	// 	user.isReady = self.m_socket:readInt(packetId,0);

	// 	user.userInfo = self.m_socket:readString(packetId) or "";
	// 	user.money = self.m_socket:readInt64(packetId,0);
	// 	user.hp = self.m_socket:readInt(packetId, 0);
	// 	return user;
	// end
	// SERVER_BROADCAST_LOGIN_USER : 0x100D 广播用户进入
	onPlayerLogin(headCmd, packetID: string) {
		print(10, "广播用户进入====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"mid": 0,
            "seatId": 0,
			"isReady": 0,
			"userInfo": "",
			"money": 0,
			"hp": 0,
			"userId": 0,
		}
        packetInfo.mid = packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0)
		packetInfo.hp = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	// WLQ_BROADCAST_PLAYER_SCORE : 0x4022 广播游戏玩家得分
	onPlayerScore(headCmd, packetID: string) {
		print(10, "广播用户进入====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"mid": 0,
            "score": 0,
			"userId": 0,
		}
        packetInfo.mid = packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	// WLQ_BROADCAST_PLAYER_RANK : 0x4023 广播游戏玩家的名次
	onPlayerRank(headCmd, packetID: string) {
		print(10, "广播用户进入====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"mid": 0,
            "rank": 0,
			"userId": 0,
		}
        packetInfo.mid = packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	// WLQ_BROADCAST_PLAYER_PASS : 0x4019 广播不出牌
	onPlayerPass(headCmd, packetID: string) {
		print(10, "广播不出牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"mid": 0,
			"userId": 0,
            "nextUserId": 0,
            "isNew": 0,
			"outCardTime": 0
		}
        packetInfo.mid = packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.isNew = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		packetInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	// WLQ_BROADCAST_OUT_CARD_ERROR : 0x4016 广播出牌错误
	onPlayerOutCardError(headCmd, packetID: string) {
		print(10, "广播出牌错误====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let packetInfo = {
			"leftTime": 0,
			"canPass": 0,
		}
        packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		packetInfo.canPass = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
}
//游戏解析
export const GJPB = { Write: new (GWriter), Read: new (GReader) }


