/**
 * Name = GJPB
 * URL = db://assets/package/game/core/GJPB.ts
 * Time = Fri May 27 2022 19:19:55 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Utils } from "../../../../utils/Utils"
import { GCache } from "../../../base/cache/GCache"
import { IRequestProtocol } from "../../../base/framework/network/NetInterface"
import { WebSocketBuffer } from "../../../base/framework/network/WebSocketBuffer"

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
			//出牌状态
			WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["cardType"])
			WebSocketBuffer.Write.writeByte(packetID, cardNum)  //出牌张数
			for (let index = 0; index < cardNum; index++) {
				//所出的牌
				WebSocketBuffer.Write.writeByte(packetID, reqProtocol.data["cards"][index])
				WebSocketBuffer.Write.writeByte(packetID, 0)
			}
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_LIGUN: 0x5103,	//立棍客户端选择
	onReqLiGun(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.select)
		}
		reqProtocol.data = ""
		return reqProtocol
	}
	//CLIENT_REQUEST_ISAGREE: 0x5106,      //  是否同意立棍，截棍
	onReqIsAgree(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		if (reqProtocol.data) {
			WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data.isAgree)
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
            "roomName": "",
            "roomId": 0,
            "playerCount": 0,
			"seatId": -1,
			"money": 0,
			"playerInfo": [],
			"timeOutInfo": {
				"liGunTime": 8,           //抢主超时
				"outCardTime": 8,      //出牌超时
				"chaGouTime": 8,      //进贡超时

			},
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.baseChip);
        packetInfo.roomName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.roomName);
		packetInfo.roomId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.roomId);


		packetInfo.timeOutInfo.liGunTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutInfo.liGunTime)
		packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutInfo.outCardTime);
		packetInfo.timeOutInfo.chaGouTime = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.timeOutInfo.chaGouTime);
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
			player.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.seatId);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isReady);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}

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
			"timeOutInfo": {
				"liGunTime": 8,           //抢主超时
				"outCardTime": 8,      //出牌超时
				"chaGouTime": 8,      //进贡超时

			},
            "pokerNumList": [], //牌数
            "pokers": [],
			"pokerCount": 0,
			"gameStatus": 0,  //游戏状态 详见 DGZConstant.GameStatus
			"gameStatusInfo": {
			},
		};

		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.baseChip);
        packetInfo.roomName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.roomName);
		packetInfo.roomId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.roomId);


		packetInfo.timeOutInfo.liGunTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.liGunTime)
		packetInfo.timeOutInfo.outCardTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.outCardTime);
		packetInfo.timeOutInfo.chaGouTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.timeOutInfo.chaGouTime);
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.seatId);
		packetInfo.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isReady);
		packetInfo.isAi = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isAi);
		packetInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.rank);
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money);

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        packetInfo.playerCount = playerCount;
		for (let index = 0; index < playerCount; index++) {
			let player = {
				"userId": 0,
				"seatId": -1,
				"rank": 0,
				"isReady": 0,
				"isAi": 0,
				"userInfo": "",
				"money": 0
			}
			player.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId);
			player.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.seatId);
			player.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.rank);
			player.isReady = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isReady);
			player.isAi = 0;
			Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.isAi);
			player.userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), player.userInfo);
			player.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.money);

			packetInfo.playerInfo.push(player)
		}
        
		playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        for (let index = 0; index < playerCount; index++) {
            let pokerNumInfo = {
                "userId": 0,
                "pokerCount": 0
            }
			pokerNumInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), pokerNumInfo.userId);
			pokerNumInfo.pokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), pokerNumInfo.pokerCount);
            packetInfo.pokerNumList.push(pokerNumInfo);
        }

		let myPokerCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		packetInfo.pokerCount = myPokerCount;
        for (let index = 0; index < myPokerCount; index++) {
            let poker = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
            packetInfo.pokers.push(poker);
        }

		packetInfo.gameStatus = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.gameStatus);

		if (packetInfo.gameStatus == 2) {
            let statusInfo = {
                "userId": 0,
                "fuserId": 0,
                "leftTime": 0,
                "stage": 0,
                "liGunPlayer": {

                },
                "lookingInfo": {},
                "outCardInfo": {},
                "readyOutInfo": {}
            }
            statusInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), statusInfo.userId);
            statusInfo.fuserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), statusInfo.fuserId);
            statusInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), statusInfo.leftTime);
            statusInfo.stage = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), statusInfo.stage);
            
            let liGunCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            let liGunInfo = [];
            let lookingInfo = [];
            let lookingNum = 0;
            for (let index = 0; index < liGunCount; index++) {
                let info = {
                    userId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                    fuserId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                    stage: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
                }
                liGunInfo[index] = info;
                if(info.stage == 0) {
                    info["select"] = 0;
                }
                else {
                    let info2 = {
                        userId: info.fuserId,
                    }
                    lookingInfo[lookingNum] = info2;
                    info["select"] = 1;
                    if(info.fuserId == GCache.User.getUserMid()) {
                        let pokers = [];
                        let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
                        for (let index = 0; index < pokerNum; index++) {
                            pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
                        }
                        info["cards"] = pokers;
                        info2["cards"] = pokers;
                    }

                    ++lookingNum;
                }
            }

            statusInfo.liGunPlayer = liGunInfo;
            
            let lookingInfo1 = [];
            lookingNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            for (let index = 0; index < lookingNum; index++) {
                let info = {};
                info["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
                let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
                let pokers = [];
                for (let index = 0; index < pokerNum; index++) {            
                    pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
                }
                info["cards"] = pokers;

                lookingInfo1.push(info);
            }
            statusInfo.lookingInfo = lookingInfo;
			packetInfo.gameStatusInfo = statusInfo
		}
        else if(packetInfo.gameStatus == 3) {
            let statusInfo = {};
            statusInfo["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            statusInfo["chaUserId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            statusInfo["gouId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            statusInfo["leftTime"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);

            
            let liGunCount = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            let liGunInfo = [];
            let lookingInfo = [];
            let lookingNum = 0;
            for (let index = 0; index < liGunCount; index++) {
                let info = {
                    userId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                    fuserId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                    stage: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0),
                }
                liGunInfo[index] = info;
                if(info.stage == 0) {
                    info["select"] = 0;
                }
                else {
                    let info2 = {
                        userId: info.fuserId,
                    }
                    lookingInfo[lookingNum] = info2;
                    info["select"] = 1;
                    if(info.fuserId == GCache.User.getUserMid()) {
                        let pokers = [];
                        let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
                        for (let index = 0; index < pokerNum; index++) {
                            pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
                        }
                        info["cards"] = pokers;
                        info2["cards"] = pokers;
                    }

                    ++lookingNum;
                }
            }

            statusInfo["liGunPlayer"] = liGunInfo;
            
            let lookingInfo1 = [];
            lookingNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            for (let index = 0; index < lookingNum; index++) {
                let info = {};
                info["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
                let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
                let pokers = [];
                for (let index = 0; index < pokerNum; index++) {
                    pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
                }
                info["cards"] = pokers;

                lookingInfo1.push(info);
            }
            statusInfo["lookingInfo"] = lookingInfo;
            
            //打出去牌的数据
            let outCardInfo = [];
            let outCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            for (let index = 0; index < outCardNum; index++) {
                let info = {};
                info["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
                let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
                let pokers = [];
                if(pokerNum > 0) {
                    for (let index = 0; index < pokerNum; index++) {
                        pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
						
                        Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0);
                    }
                    info["type"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
                    info["result"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
                }
                info["cards"] = pokers;
                outCardInfo.push(info);
            }
            statusInfo["outCardInfo"] = outCardInfo;
            
            //预出牌
            let readyOutInfo = {};
            let readyCardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            let pokers = [];
            if(readyCardNum > 0) {
                for (let index = 0; index < readyCardNum; index++) {
                    pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
                    Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
                }
                readyOutInfo["pokerType"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            }
            readyOutInfo["cards"] = pokers;
            statusInfo["readyOutInfo"] = readyOutInfo;

            packetInfo.gameStatusInfo = statusInfo;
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
			"userList": [],  //玩家列表
		}
        let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        for (let index = 0; index < playerNum; index++) {
            packetInfo.userList.push(Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0));
        }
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
			"pokerCount": 0,  //玩家列表
            "pokers": [],
            "pokerNumList": []
		}
        let pokerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        packetInfo.pokerCount = pokerNum;

        for (let index = 0; index < pokerNum; index++) {
            packetInfo.pokers.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0));
        }
        let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        for (let index = 0; index < playerNum; index++) {
            let info = {
                userId: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                pokerCount: Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
            }
            packetInfo.pokerNumList.push(info);
        }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_PLAY_CARD_START: 0x4005, // 广播玩牌开始
	onGamePlayerPlayStart(headCmd, packetID: string) {
		print(0, "玩家出牌开始====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			userId: 0,         //出牌者的mid
			isNew: 0
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		
		packetInfo.isNew = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isNew)
		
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
		    type: 0,
			count: 0,
            tableScore: 0,
            nextUserId: 0,
            chaUserId: 0
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.type = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.type)
		
		let cardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        packetInfo.count = cardsNum;
		for (let i = 0; i < cardsNum; i++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
            Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		}
		packetInfo.tableScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.tableScore)
		packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextUserId)
        packetInfo.chaUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.chaUserId);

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
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.nextUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.nextUserId)
        packetInfo.isNew = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.isNew);

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_USER_RANK_INFO: 0x4023, // 广播名次
	onGamePlayerRank(headCmd, packetID: string) {
		print(0, "广播名次====>packetID = " + packetID)
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			userId: 0,         //出牌者的mid
            rank: 0
		}
		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.rank)
        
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
			"leftTime": 0,  //错误码
			"canPass": 0,  //错误码
		}
		packetInfo.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.leftTime)
		packetInfo.canPass = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.canPass);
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
			"seatId": -1,  //得分者的seatId 即出牌最大者
			"camp": 0,     //得分者所属的一方 0为庄家方 1为抓分方
			"score": 0,    //得分者所得的分数
			"cards": [],   //记录的分牌
			"canThrow": 0,  //能否甩牌 1:true 0:false

		}
		packetInfo.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.seatId)
		packetInfo.camp = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.camp)
		packetInfo.score = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.score)

		let cardsNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
		for (let i = 0; i < cardsNum; i++) {
			packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
		}
		packetInfo.canThrow = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.canThrow)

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
			"win": 0,        //庄家方的级别 
			"redScore": 0,        //抓分方的级别(下一局的级别)
			"ligunSelect": 0,        //庄家方的分数
			"jueOrGunSelect": 0,        //抓分方的分数
			"playerCount": 0,    //抠底的一方座位号 不单独展示抠底分数
			"playerInfo": [],        //玩家信息
		}
		let player = {
			"userId": 0,                       //玩家id
			"totalMoney": 0,                //玩家最终钱数
			"turnMoney": 0,                 //玩家当局输赢的钱数
			"turnExp": 0,                   //玩家当局增加的经验值
            "rank": 0,
            "stage": 0,
            "select": 0,
			"score": 0,      //玩家在本桌总的赢钱数目
			"handCards": [],              //最后一手出的牌
		}
		packetInfo.win = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.win)
		packetInfo.redScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.redScore)
		packetInfo.ligunSelect = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.ligunSelect)
		packetInfo.jueOrGunSelect = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.jueOrGunSelect)

		let playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        packetInfo.playerCount = playerNum;
		for (let i = 0; i < playerNum; i++) {
			let user = {}
			user["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.userId)
			user["totalMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.totalMoney)
			user["turnMoney"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), player.turnMoney)
			user["turnExp"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), player.turnExp)
			user["rank"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.rank)
			user["stage"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.stage)
			user["select"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.select)
			user["score"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), player.score)
            
			user["handCards"] = []
			let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
			for (let m = 0; m < cardNum; m++) {
				user["handCards"].push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
			}

			packetInfo.playerInfo.push(user)
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_LIGUN_START: 0x5101
	onLiGunStart(headCmd, packetID: string) {
		print(0, "立棍开始====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"stage": 0, 
			"select": 0, 
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.stage = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.stage)
		packetInfo.select = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.select)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//SERVER_BROADCAST_LIGUN_END: 0x5102, 	// 立棍结果
	onLiGunEnd(headCmd, packetID: string) {
		print(0, "立棍结束====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"stage": 0, 
			"select": 0, 
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.stage = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.stage)
		packetInfo.select = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.select)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_CHECKAGREE: 0x5105,   //  立棍，撅棍征求队友的同意
	onCheckAgree(headCmd, packetID: string) {
		print(0, "是否同意选择====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"fuserId": 0, 
			"stage": 0, 
			"select": 0, 
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.fuserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.fuserId)
		packetInfo.stage = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.stage)
		packetInfo.select = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.select)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_AGREE_END : 0x5201,    // 广播是否同意了
	onLiGunAgreeEnd(headCmd, packetID: string) {
		print(0, "是否同意选择====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"fuserId": 0, 
			"stage": 0, 
			"select": 0, 
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
		packetInfo.fuserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.fuserId)
		packetInfo.stage = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.stage)
		packetInfo.select = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.select)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_MING_PAI: 0x5108, 	// 明牌
	onMingPai(headCmd, packetID: string) {
		print(0, "明牌====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"cards": [],
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
        let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        
		for (let i = 0; i < cardNum; i++) {
            packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
        }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_LOOK      : 0x5109,    // 玩家旁观
	onLook(headCmd, packetID: string) {
		print(0, "玩家旁观====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"userId": 0, 
			"cards": [],
		}

		packetInfo.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.userId)
        let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        
		for (let i = 0; i < cardNum; i++) {
            packetInfo.cards.push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
        }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_CHA_RESULT: 0x5121,   	//叉结果
	onChaResult(headCmd, packetID: string) {
		print(0, "叉结果====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
		}

		packetInfo["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["isCha"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		packetInfo["gouId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["nextUserId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["newTurnUserId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["isOver"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		packetInfo["overplusTime"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		
        if(packetInfo["isCha"] > 0) {
            let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
            packetInfo["cards"] = [];
            for (let i = 0; i < cardNum; i++) {
                packetInfo["cards"].push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
                Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
            }
        }
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//SERVER_BROADCAST_GOU_RESULT: 0x5123,    //勾结果
	onGouResult(headCmd, packetID: string) {
		print(0, "勾结果====>")
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
		}

		packetInfo["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["isGou"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		packetInfo["nextUserId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["newTurnUserId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		packetInfo["isOver"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		packetInfo["overplusTime"] = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);

		if(packetInfo["isGou"] > 0) {
            let cardNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
            packetInfo["cards"] = [];
            for (let i = 0; i < cardNum; i++) {
                packetInfo["cards"].push(Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0))
				Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
            }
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
export const GJPB = { Write: new (GWriter), Read: new (GReader) }


