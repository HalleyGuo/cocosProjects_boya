/**
 * Name = GPBWriteAndRead
 * URL = db://assets/proj/gnet/GPBWriteAndRead.ts
 * Time = Fri May 27 2022 09:56:12 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { Logger } from "../../../../utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { inf_JoinGame, inf_MatchAwardInfo, inf_MatchPropInfo, inf_MatchReconnectInfo, inf_MatchRoundInfo, inf_MatchScoreInfo, inf_MatchStageInfo, inf_MatchStageInfoDingJu, inf_MatchTimeOutInfo, inf_MatchUpdatePeopleInfo, inf_MatchUserBaseScoreInfo, inf_MatchUserRankInfo, inf_MatchUserStageInfo, inf_PrivateRoomChangeSeatInfo, inf_PrivateRoomChangeSeatResultInfo, inf_PrivateRoomContinue, inf_PrivateRoomData, inf_PrivateRoomDissmissInfo, inf_PrivateRoomKickInfo, inf_PrivateRoomMasterInfo, inf_PrivateRoomSettleInfo, inf_PrivateRoomTableConfig, inf_PrivateRoomTableInfo, inf_PrivateRoomUserInfo } from "../../framework/InterfaceDefines";
import { Encrypt } from "../../framework/crypto/Encrypto";
import { INetPHPMessage, IRequestProtocol, IResponseProtocol, NetData } from "../../framework/network/NetInterface";
import { WebSocketBuffer } from "../../framework/network/WebSocketBuffer";


/** 包装包体 */
const GetPackPacket = function (headCmd: number = null, action: string = null, data: any = null, buffer: NetData = null): IResponseProtocol {
	let resp: IResponseProtocol = {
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

/**命令序列 */
export interface ICmdWriteReadArray {
	cmd: any,   //命令
	binding: Function,   //绑定函数

}
//读写类型 0读 1写
export const WriteAndReadType = {
	Read: 0,    //读
	Write: 1,  //写
}
//超类解析
class SuperWriteAndRead {
	/**cmd解析函数队列，解析socket消息的配置 */
	private _CmdArrayFunc = {};
	_className = "";
	_type = null;
	//实例化
	constructor(name: string = null, type = null) {
		if (name) {
			this._className = name;
			console.log(`${name} 实例化`)
		}
		this._type = type;
	};

	/**
	 * 初始化通用模块命令
	 * @param headCmdBinding cmd对应的读写配置
	 * @param isReset 是否需要重置解析队列
	 * @returns 
	 */
	initCommonCmd(headCmdBinding, isReset: boolean = false) {
		if (isReset) {
			this.updateCmdArrayFunc(null, true)
		}
		if (!headCmdBinding || typeof (headCmdBinding) != "object") {
			return;
		}

		for (let headCmd in headCmdBinding) {
			if (Object.prototype.hasOwnProperty.call(headCmdBinding, headCmd)) {
				let value = headCmdBinding[headCmd]
				if (value && value.pbType != null) {
					let arr: ICmdWriteReadArray = {
						cmd: headCmd,
						binding: value.pbFunc
					}
					if (value.pbType == this._type) {
						this.updateCmdArrayFunc([arr]);
					}
				}
			}
		}
	}

	/**
	 * 更新读写队列
	 * @param arrayList 要更新的队列
	 * @param isReset 是否重置 默认不重置
	 * @returns 
	 */
	updateCmdArrayFunc(arrayList, isReset: boolean = false) {
		if (isReset) {
			this._CmdArrayFunc = {}
		}
		// this.cmdArrayFunc
		if (arrayList == null || arrayList == undefined) {
			return
		}
		if (arrayList.length == 0) {
			return
		}
		for (let index = 0; index < arrayList.length; index++) {
			let array: ICmdWriteReadArray = arrayList[index]
			//只有类型无解析函数的全部用默认方式
			if (!array.binding) {
				array.binding = this.__defaultWriteOrRead
			}
			if (array && array.cmd && array.binding) {
				// 绑定cmd读写方法
				this._CmdArrayFunc[array.cmd] = array.binding;
			}
		}
	}

	/**
	 * 清空解析队列
	 */
	cleanCmdArrayFunc() {
		this._CmdArrayFunc = {}
	}

	/**开始执行socket消息解析的操作 */
	Start(headCmd, ...args: any[]) {
		if (this._CmdArrayFunc[headCmd]) {
			return this._CmdArrayFunc[headCmd](headCmd, ...args)
		} else {
			Logger.warn(`【${this._className}】 【***未定义解析方法*】，HeadCmd[10进制] = ${headCmd} HeadCmd[16进制] = ${Utils.number_formatToHex(headCmd)}`)
		}
		return null;
	}

	//默认解析方式
	__defaultWriteOrRead(...args: any[]) {

	}
}

/**读 */
class GPBRead extends SuperWriteAndRead {

	private static _instance = null;
	public static instance(): GPBRead {
		if (!this._instance || this._instance == null) {
			this._instance = new GPBRead();
		}
		return this._instance;
	}
	//实例化
	constructor() {
		super("GPBRead", WriteAndReadType.Read);
	};
	//读php协议
	ReadPhpRequest(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info = {}
		info["flag"] = WebSocketBuffer.Read.readInt(packetID)
		info["cmd"] = WebSocketBuffer.Read.readInt(packetID)
		let jsonStr = WebSocketBuffer.Read.readString(packetID)
		info["jsonStr"] = jsonStr ? Encrypt.JsonDecode(jsonStr) : null

		return GetPackPacket(headCmd, null, info, dataView)
	}
	//读php新协议
	ReadPhpRequestNew(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info对应 接口 INetPHPMessage 的数据 */
		let info: INetPHPMessage = {}

		info.mid = WebSocketBuffer.Read.readInt(packetID)
		info.cmd = WebSocketBuffer.Read.readInt(packetID)
		info.compressType = WebSocketBuffer.Read.readInt(packetID) //1 压缩 0未压缩

		let strData = WebSocketBuffer.Read.readString(packetID)
		if (strData && info.compressType != null) {
			//解析正文
			let jsonData = Encrypt.base64_decode(strData)
			if (info.compressType == 1) {
				jsonData = Encrypt.UnZlibZip(jsonData)
			}
			// if(jsonData){
			// 	jsonData = Encrypt.UnicodeDecode(jsonData)
			// }
			if (jsonData) {
				// console.log("json即将decode==>"+jsonData)
				jsonData = Encrypt.JsonDecode(jsonData)
			}
			strData = jsonData
		}
		info.body = strData

		return GetPackPacket(headCmd, null, info, dataView)
	}

	onServerKickOut(headCmd, packetID: string){
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info = {
		};
		return GetPackPacket(headCmd, null, info, dataView)
	}
	
	onPhpKickout(headCmd, packetID: string){
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info = {
			uid: WebSocketBuffer.Read.readInt(packetID),
			msg: WebSocketBuffer.Read.readString(packetID),
			errorType: WebSocketBuffer.Read.readInt(packetID),
			extendInfo: WebSocketBuffer.Read.readString(packetID),
		};
		if (!Utils.string_isEmpty(info.extendInfo)){
			info.extendInfo = Encrypt.JsonDecode(info.extendInfo);
		}
		return GetPackPacket(headCmd, null, info, dataView)
	}
	
	/**php请求超时 */
	ReadPHPTimeout(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info = {
			code:0,
			cmd:0
		}
		info.code = WebSocketBuffer.Read.readInt(packetID)
		info.cmd = WebSocketBuffer.Read.readInt(packetID)
		return GetPackPacket(headCmd, null, info, dataView)
	}

	//读：RESPONSE_HALL_LOGIN_SUCCESS
	ReadHallLoginSuccess(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info = {}
		info["ret"] = Utils.nullToDefault(WebSocketBuffer.Read.readUByte(packetID), 0)
		if (info["ret"] === 1) {
			info["gameType"] = Utils.nullToDefault(WebSocketBuffer.Read.readUShort(packetID), 0)
			info["svid"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1)
			info["roomId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info["roomLevel"] = Utils.nullToDefault(WebSocketBuffer.Read.readUShort(packetID), 0)
		}
		info["matchInfo"] = {};
		info["matchState"] = WebSocketBuffer.Read.readUByte(packetID)

		if (info["matchState"] == 1) {
			info["matchInfo"]["gameId"] = Utils.nullToDefault(WebSocketBuffer.Read.readUShort(packetID), 0)
			info["matchInfo"]["matchId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1)
			info["matchInfo"]["svid"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info["matchInfo"]["matchType"] = Utils.nullToDefault(WebSocketBuffer.Read.readUShort(packetID), 0)

		}
		//正文内容
		info["objectInfo"] = {};
		let objectInfoStr = WebSocketBuffer.Read.readString(packetID);
		if (objectInfoStr != "") {
			info["objectInfo"] = Utils.table_verify(Encrypt.JsonDecode(objectInfoStr));
		}
		info["onlookerInfo"] = {};
		info["onlookerType"] = Utils.nullToDefault(WebSocketBuffer.Read.readUShort(packetID), 0)  //1:围观重连
		if (info["onlookerType"] == 1) {
			info["onlookerInfo"]["userId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info["onlookerInfo"]["gameId"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
			info["onlookerInfo"]["roomLevel"] = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
		}
		console.log("大厅登录成功，这是结果")
		Logger.dump(info)

		return GetPackPacket(headCmd, null, info, dataView)
	}


	//心跳
	ReadServersHeart(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		return GetPackPacket(headCmd, null, null, dataView)
	}

	//读:Php推送消息
	ReadPhpPushMsg(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"result": null, //具体信息
		}
		info.result = WebSocketBuffer.Read.readString(packetID)
		info.result = Encrypt.JsonDecode(info.result)

		return GetPackPacket(headCmd, null, info, dataView)
	}
	//读:server返回用户VIP详细信息
	ReadPhpGetUserVipInfo(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"mid": null, //具体信息
			"propDetail": []
		}
		info.mid = WebSocketBuffer.Read.readInt(packetID)
		let dataLen = WebSocketBuffer.Read.readInt(packetID)
		if (dataLen != null) {
			for (let i = 0; i < dataLen; i++) {
				let encodeStr = WebSocketBuffer.Read.readString(packetID)
				let realObj = Encrypt.JsonDecode(encodeStr);
				info.propDetail.push(realObj)
			}
		}
		return GetPackPacket(headCmd, null, info, dataView)
	}
	//读:广播使用道具
	ReadBroadUseProps(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"mid": 0, //广播类型
			"propNum": 0, //道具数量
			"propType": 0, //道具Id
			"propUseNum": 1, //道具使用数量
			"propTarget": "", //道具目标，a,b： a对b使用道具
		}
		info.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.mid);
		info.propNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.propNum);
		info.propType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.propType);
		info.propUseNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.propUseNum);
		info.propTarget = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.propTarget);

		return GetPackPacket(headCmd, null, info, dataView)
	}
	//读:广播支付银币
	ReadPhpPushPayMoney(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"type": 0, //广播类型
			"data": "",
		}
		info.type = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.type);
		info.data = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.data);

		return GetPackPacket(headCmd, null, info, dataView)
	}
	//通用:广播 游戏开始 SERVER_BROADCAST_PLAYER_READY 0x401
	comm_receiveGameStart(headCmd, packetID: string) {
		// let dataView = checkRead(packetID)
		// if (!dataView) {
		// 	return null
		// }
		// let user = {
		// 	"userId": 0
		// }
		// user.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.userId)
		// return GetPackPacket(headCmd, null, user, dataView)

	}

	//通用:广播 游戏结束 SERVER_BROADCAST_PLAYER_READY 0x401
	comm_receiveGameOver(headCmd, packetID: string) {
		// let dataView = checkRead(packetID)
		// if (!dataView) {
		// 	return null
		// }
		// let user = {
		// 	"userId": 0
		// }
		// user.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.userId)
		// return GetPackPacket(headCmd, null, user, dataView)

	}
	//-----------------------common---------------------
    //通用：下发房间信息
	comm_loginRoom(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let data = {
			"errorType": -1,
			"errorMsg": "",
		};
		data.errorType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), data.errorType);
		data.errorMsg = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), data.errorMsg);

		return GetPackPacket(headCmd, null, data, dataView)
	}
    
	//通用：下发房间信息 ROOM_SERVER_RESPONSE_TABLE_INFO 0x214: 
	comm_receiveRoomInfo(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let strData = WebSocketBuffer.Read.readString(packetID);
		let data = Encrypt.JsonDecode(strData);
		if (data) {
			data["gameId"] = Utils.number_valueOf(data["gameId"])
			data["levelId"] = Utils.number_valueOf(data["level"])
			data["tid"] = Utils.number_valueOf(data["tid"])
		}
		return GetPackPacket(headCmd, null, data, dataView)

	}
	//通用：server通知准备相关信息 SERVER_COMMAND_READY_INFO 0x80B2: 
	comm_receiveReadyInfo(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let data = {
			"readyTime": 0,
		};
		data.readyTime = WebSocketBuffer.Read.readInt(packetID);	//准备倒计时

		return GetPackPacket(headCmd, null, data, dataView)
	}


	//通用:广播 玩家准备 SERVER_BROADCAST_PLAYER_READY 0x401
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

	//通用：用户进入 SERVER_BROADCAST_PLAYER_LOGIN 0x100D
	comm_receivePlayerInto(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let user = {
			"mid": 0,
			"userId": 0,
			"seatid": -1,
			"seatId": -1,
			"isReady": 0,
			"userInfo": "",
			"money": 0,
			"hp": 0,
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
	//通用：用户退出 SERVER_BROADCAST_PLAYER_LOGOUT 0x100E
	comm_receivePlayerLogout(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let user = {
			"mid": 0, //用户mid
		}
		user.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.mid)
		return GetPackPacket(headCmd, null, user, dataView)

	}
	//通用：我退出房间成功 ROOM_LOGOUT_SUCCESS 0x1008
	comm_receiveExitRoomSuccess(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"totalMoney": -1,
			"money": 0,
		};
		//用户现金 不一定每个游戏都会传
		packetInfo.totalMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.totalMoney)
		//德州时定义的参数(坑)
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.money)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用：强制退出房间结果 ROOM_FORCE_LOGOUT
	comm_receiveForceLogout(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}		
		let packetInfo = {
			code: 0, // 0 成功 1 不允许中途退出 2 退出扣钱失败
			money: -1, //当前资产
		}
		packetInfo.code = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), packetInfo.code)
		packetInfo.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.money)
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用:游戏强制结束（游戏中有玩家退出） SERVER_BROADCAST_STOP_GAME_IN_PLAY 0x4016
	comm_receiveStopGameInPlay(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"logoutMid": 0,   //离开的玩家id
			"playerList": [], //玩家信息列表
		};
		packetInfo.logoutMid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.logoutMid);

		let personNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
		for (let i = 0; i < personNum; i++) {
			let userInfo = {
				"mid": 0,                  //玩家Uid
				"totalmoney": 0,           //总现金
				"turnMoney": 0,            //输赢的钱
				"winMoneyTotalInTable": 0, //
			}
			userInfo.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), userInfo.mid);
			userInfo.totalmoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), userInfo.totalmoney);
			userInfo.turnMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), userInfo.turnMoney);
			userInfo.winMoneyTotalInTable = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), userInfo.winMoneyTotalInTable);

			packetInfo.playerList.push(userInfo);
		}

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	comm_receiveJoinGame(headCmd, packetID: string){
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo: inf_JoinGame = {
			roomId: 0,
			serverId: 0,
			roomIp: "",
			roomPort: 0,
			hasIngame: 0,
			level: 0,
			gameId: 0
		}
		packetInfo.roomId 	= Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.roomId);
		packetInfo.serverId   = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.serverId);
		packetInfo.roomIp 	= Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.roomIp);
		packetInfo.roomPort   = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.roomPort);
		packetInfo.hasIngame  = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.hasIngame);
		packetInfo.level  = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.level);
		packetInfo.gameId     = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.gameId);
		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	
	//通用：玩家托管 SERVER_BROADCAST_PLAYER_AI 0x4007
	comm_receivePlayerAI(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"mid": 0,
			"ai": 0,        //0表示取消托管，非0表示托管
		}

		packetInfo.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mid);
		packetInfo.ai = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.ai);

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用：换桌失败 SERVER_COMMAND_CHANGE_TABLE_ERR 0x1029
	comm_receiveChangeDeskError(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"errorCode": 0,
		};
		packetInfo.errorCode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.errorCode)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用：房间等级变化 ROOM_UP_LEVEL 0x2203 
	onCommRoomLevelUp(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"level": 0,        //目标场次level
			"flag": 0,         //降级=-1   升级=1
			"exp": 0,          //经验值，目前不送经验
			"msg": 0,          //信息
			"baseChip": 0,     //目标场次的底注
			"dis": 0,          //flag==-1时表示持有银币与原场次银币的差额   flag==1时暂时为0
		}
		packetInfo.level = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.level);
		packetInfo.flag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.flag);
		packetInfo.exp = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.exp);
		packetInfo.msg = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.msg);
		packetInfo.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.baseChip);
		packetInfo.dis = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.dis);

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用:Server回应退出请求(游戏中退出) SERVER_COMMAND_LOGOUT_INGAME_RSP 0x1062
	comm_LogOutResp(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"compensation": "", //退出游戏，需要扣除的银币数
		}
		packetInfo.compensation = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), packetInfo.compensation)

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用:用户表情 ROOM_USER_FACE_RESP 0x1004
	comm_UserFace(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"mid": 0,    //用户ID
			"faceValue": -1,
			"vipType": -1
		}
		packetInfo.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mid);
		packetInfo.faceValue = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.faceValue);
		packetInfo.vipType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.vipType);

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}
	//通用：用户聊天 ROOM_USER_CHAT_RESP 0x1003:用户聊天
	comm_UserChat(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let packetInfo = {
			"mid": 0,    //用户ID
			"msg": -1,
			"index": -1
		}
		packetInfo.mid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), packetInfo.mid);
		packetInfo.msg = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), packetInfo.msg);
		packetInfo.index = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), packetInfo.index);

		return GetPackPacket(headCmd, null, packetInfo, dataView)
	}

	//通用：返回破产配置数据
	comm_respBankUpData(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"curBankruptTime": 0, //当前破产次数
			"lowestMoney": 0,      //破产下限
			"intervals": [],      //每次领取破产时间间隔
		}
		info.curBankruptTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.curBankruptTime);
		info.lowestMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), info.lowestMoney);

		let count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		for (let i = 0; i < count; i++) {
			info.intervals.push(Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0))
		}
		return GetPackPacket(headCmd, null, info, dataView)
	}
	//通用：返回破产次数
	comm_respBankUpCount(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"curCount": 0,      //第几次破产
			"leftTime": 0,      //当前剩余时间
			"vipExpires": 0,    //vip过期时间
			"vipActualTime": 0, //vip等待的真实时间
			"get_money": 0,     //可领取的补助
			"shard_cd_flag": 0, //vip等待的真实时间
		};
		info.curCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.curCount);
		info.leftTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.leftTime);
		info.vipExpires = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.vipExpires);
		info.vipActualTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.vipActualTime);
		info.get_money = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.get_money);
		info.shard_cd_flag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.shard_cd_flag);

		return GetPackPacket(headCmd, null, info, dataView)
	}
	//通用：返回破产
	comm_respBankUp(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		/** info */
		let info = {
			"flag": 0,            //请求破产是否成功(1.成功 0失败)
			"brokeMoney": 0,      //破产领取的钱数
			"money": 0,           //用户当前的钱数
			"errType": 0,         //失败原因：1、server记没有破产2、已经领取完了所有破产奖励3、还没有到领取破产奖励的时间4、其他原因 
		};
		info.flag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.flag);
		info.brokeMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), info.brokeMoney);
		info.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), info.money);
		info.errType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.errType);

		return GetPackPacket(headCmd, null, info, dataView)
	}

    //////////////////////////////////////////////// 比赛 //////////////////////////////////////////////////////
    // 请求比赛报名成功
    comm_respMatchSignUp(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
        if (!dataView) {
            return null
        }

        let info = {
            type: -1,
            num: -1,
            extenalMoney: -1,
            userInfo: {},
        };

        info.type = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.type);
        info.num = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.num);
        if (info.type != 0) {
            info.extenalMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.extenalMoney);
        }
        let userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        info.userInfo = Utils.table_verify(Encrypt.JsonDecode(userInfo));
        
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 请求比赛报名成功
    comm_respMatchSignUpEnter(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
        if (!dataView) {
            return null
        }

        let info = {
            num: -1,
            totalNum: -1,
            // turnMoney: -1,
            // totalMoney: -1,
            // totalDiamond: -1,
            userInfo: {},
            // matchpartitions: -1,
            // freeTimes: -1,
            // useTimes: -1,
            // remainDiscountNum: -1,
        };

        info.num = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.num);
        info.totalNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.totalNum);
        let turnMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);
        let totalMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), -1);
        let totalDiamond = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);
        let userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        let matchpartitions = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        let freeTimes = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);
        let useTimes = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);
        let remainDiscountNum = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);

        info.userInfo = Utils.table_verify(Encrypt.JsonDecode(userInfo));

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 请求比赛报名失败
    comm_respMatchSignUpFail(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
        if (!dataView) {
            return null
        }

        let info = {
            errorType: -1,
            svid: -1,
            gameId: -1,
            id: -1,
            errorMsg: "",
        };

        info.errorType = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.errorType);
        info.svid = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.svid);
        info.gameId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.gameId);
        info.id = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.id);
        info.errorMsg = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.errorMsg);
        
        return GetPackPacket(headCmd, null, info, dataView)
    }
    
    // 广播比赛进场
    comm_broadcastMatchEnter(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
        if (!dataView) {
            return null
        }

        let info = {
            id: 0,
            mname: "",
            min: 0,
            stime: 0,
        };

        info.id = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.id);
        info.mname = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.mname);
        info.min = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.min);
        info.stime = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), info.stime);
        
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 请求退赛成功
    comm_respMatchUnSignUp(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info = {
            returnMoney: 0,
            totalMoney: 0,
            totalDiamond: 0,
            hasProp: 0,
            type: 0,
            num: 0,
            userInfo: {},
        };

        info.returnMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.returnMoney);
        info.totalMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), info.totalMoney);
        info.totalDiamond = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.totalDiamond);
        info.hasProp = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.hasProp);
        if (info.hasProp > 0) {
            info.type = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.type);
            info.num = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.num);
        }
        let userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        info.userInfo = Utils.table_verify(Encrypt.JsonDecode(userInfo));

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 请求退赛失败
    comm_respMatchUnSignUpFail(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info = {
            errorType: 0,
            id: 0,
            gameId: 0,
            realId: 0,
        };

        let errorType = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        info.id = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.id);
        info.gameId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.gameId);
        info.realId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.realId);
        info.errorType = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.errorType);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 回复实时报名人数
    comm_respMatchUpdatePeople(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchUpdatePeopleInfo = {
            playerNumRequest: 0,
            playerNum: 0
        };

        info.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.playerNum);
        info.playerNumRequest = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.playerNumRequest);
        let matchpartitions = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播开赛超时
    comm_broadcastMatchStartTimeout(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchTimeOutInfo = {
            errorType: 0,
            money: 0,
            propList: [],
            userInfo: {},
            id: 0,
        };

        info.errorType = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        info.money = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), info.money);

        let count = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        for (let i = 0; i < count; i++) {
            Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        }

        let userInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        info.userInfo = Utils.table_verify(Encrypt.JsonDecode(userInfo));
        
        count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        for (let i = 0; i < count; i++) {
            let item = {
                type: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                value: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
            }
            info.propList.push(item);
        }

        info.id = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.id);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播开赛
    comm_broadcastMatchStart(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        return GetPackPacket(headCmd, null, {}, dataView)
    }

    // 广播比赛积分
    comm_broadcastMatchPlayerScore(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchScoreInfo[] = [];

        let count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        for (let i = 0; i < count; i++) {
            let item: inf_MatchScoreInfo = {
                mid: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                score: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0)
            }
            info.push(item);
        }

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛阶段
    comm_broadcastMatchStage(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchStageInfo = {
            daliInfo: {
                weedoutNum: 0,
                promotionNum: 0
            },
            stageInfo: [],
            roundInfo: []
        };

        let stageJsonInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        let daliJsonInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        let roundJsonInfo = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        let stageInfo = Utils.table_verify(Encrypt.JsonDecode(stageJsonInfo));
        let daliInfo = Utils.table_verify(Encrypt.JsonDecode(daliJsonInfo));
        let roundInfo = Utils.table_verify(Encrypt.JsonDecode(roundJsonInfo));
        
        if (!Utils.table_isEmpty(stageInfo)) {
            let keyList = []
            for (let key in stageInfo) {
                keyList.push(key);
            }
            keyList.sort();

            keyList.forEach((value, index, array) => {
                let v = stageInfo[value];
                let stage = {
                    name: Encrypt.base64_decode(v["name"], true),
                    number: Utils.nullToDefault(v["number"], 0),
                    rounds: [],
                }
                let rounds: string = Utils.nullToDefault(v["rounds"], "");
                if (!Utils.string_isEmpty(rounds)) {
                    let roundsList = rounds.split(",");
                    roundsList.forEach((value1, index1, array1) => {
                        stage.rounds.push(Utils.number_valueOf(value1, 0))
                    })
                }
                info.stageInfo.push(stage);
            });
        }

        if (!Utils.table_isEmpty(daliInfo)) {
            info.daliInfo.weedoutNum = Utils.nullToDefault(daliInfo["TillWeedoutNum"], 0);
            info.daliInfo.promotionNum = Utils.nullToDefault(daliInfo["PromotionNum"], 0);
        }

        if (!Utils.table_isEmpty(roundInfo)) {
            if (!Utils.table_isEmpty(roundInfo["roundPromotePlayerCount"])) {
                roundInfo["roundPromotePlayerCount"].forEach((value, index, array) => {
                    let item = {
                        number: Utils.nullToDefault(value, 0),
                    }
                    info.roundInfo.push(item);
                })
            }
        }
        
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛阶段
    comm_broadcastMatchDingJuStage(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchStageInfoDingJu = {
            stage: 0,
            gameNum: 0,
            gameNumTotal: 0,
            roundNum: 0,
            roundNumTotal: 0,
            playerNum: 0,
            rankInfoTable: {
                rank: 0,
                rankTotal: 0
            },
            scoreInfo: [],
            rankInfo: {
                rank: 0,
                rankTotal: 0
            },
        }
        
        info.gameNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.gameNum);
        info.roundNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.roundNum);
        info.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.playerNum);
        info.rankInfoTable.rank = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.rankInfoTable.rank);
        info.rankInfoTable.rankTotal = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.rankInfoTable.rankTotal);

        for (let i = 0; i < info.rankInfoTable.rankTotal; i++) {
            let item: inf_MatchScoreInfo = {
                mid: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                score: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                nick: Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""),
            }
            info.scoreInfo.push(item);
        }

        info.gameNumTotal = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.gameNumTotal);
        info.roundNumTotal = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.roundNumTotal);
        info.stage = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.stage);
        info.rankInfo.rank = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.rankInfo.rank);
        info.rankInfo.rankTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.rankInfo.rankTotal);
        
        WebSocketBuffer.Read.readShort(packetID)
        WebSocketBuffer.Read.readShort(packetID)
        WebSocketBuffer.Read.readShort(packetID)
        WebSocketBuffer.Read.readShort(packetID)
        WebSocketBuffer.Read.readInt(packetID)

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛玩家底注
    comm_broadcastMatchUserBaseScore(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchUserBaseScoreInfo = {
            baseScore: 0,
            weedoutScore: 0,
            isShow: 0
        }

        info.baseScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.baseScore);
        info.weedoutScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.weedoutScore);
        info.isShow = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.isShow);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛玩家排名
    comm_broadcastMatchUserRank(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchUserRankInfo = {
            rank: 0,
            rankTotal: 0
        }

        info.rank = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.rank);
        info.rankTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.rankTotal);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛玩家阶段
    comm_broadcastMatchUserStage(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchUserStageInfo = {
            stage: 0,
            state: 0
        }

        info.stage = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.stage);
        info.state = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.state);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播等待配桌
    comm_broadcastMatchWaitTable(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        return GetPackPacket(headCmd, null, {}, dataView)
    }

    // 广播比赛轮结束
    comm_broadcastMatchRoundOver(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchRoundInfo = {
            stage: 0,
            stageName: 0,
            notFinishTable: 0,
            rank: 0,
            rankList: [],
            roundIndex: 0,
            playerNum: 0,
            roundNum: 0,
            roundInfo: []
        }

        let myRankPos = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        let status = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        info.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.playerNum);

        let dalichuju = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        // server数据兼容 begin
        WebSocketBuffer.Read.readByte(packetID)
        let roundNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        for (let i = 0; i < roundNum; i++) {
            WebSocketBuffer.Read.readByte(packetID)
        }
        // server数据兼容 end

        info.stage = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.stage);
        info.roundIndex = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.roundIndex);
        info.stageName = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.stageName);
        info.notFinishTable = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.notFinishTable);
        info.rank = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.rank);
        let weedoutNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        let promotionNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        
        let size = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        for (let i = 0; i < size; i++) {
            let item = {
                rank: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                score: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                nick: Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""),
            }
            info.rankList.push(item);
        }

        let promotionNum2 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);

        info.roundNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.roundNum);
        for (let i = 0; i < info.roundNum; i++) {
            info.roundInfo.push({
                number: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
            })
        }

        return GetPackPacket(headCmd, null, info, dataView)
    }
    
    // 广播比赛晋级
    comm_broadcastMatchRoundOverPromotion(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchRoundInfo = {
            stageName: 0,
            notFinishTable: 0,
            rank: 0,
            rankList: [],
            stage: 0,
            roundIndex: 0,
            playerNum: 0,
            roundNum: 0,
            roundInfo: []
        }

        info.stageName = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.stageName);
        info.notFinishTable = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.notFinishTable);
        info.rank = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.rank);
        let weedoutNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        let promotionNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);

        let size = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        for (let i = 0; i < size; i++) {
            let item = {
                rank: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                score: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                nick: Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""),
            }
            info.rankList.push(item);
        }

        let dalichuju = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)

        // server数据兼容 begin
        Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        let roundNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
        for (let i = 0; i < roundNum; i++) {
            Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0)
        }
        // server数据兼容 end
        
        info.stage = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.stage);
        info.roundIndex = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.roundIndex);
        info.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.playerNum);

        let promotionNum2 = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);

        info.roundNum = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), info.roundNum);
        for (let i = 0; i < info.roundNum; i++) {
            info.roundInfo.push({
                number: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
            })
        }

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛继续
    comm_broadcastMatchContinue(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        return GetPackPacket(headCmd, null, {}, dataView)
    }

    // 广播比赛结束
    comm_broadcastMatchOver(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        return GetPackPacket(headCmd, null, {}, dataView)
    }

    // 广播比赛发奖
    comm_broadcastMatchAward(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchAwardInfo = {
            hasAward: 0,
            rank: 0,
            playerNum: 0,
            awardInfo: [],
            configid: "",
			myProps: [],
        }

        let gameId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0)
        info.hasAward = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.hasAward);
        info.rank = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.rank);
        info.playerNum = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.playerNum);

		// 数据已丢弃
        if (info.hasAward == 1) {
            let size = Utils.nullToDefault(WebSocketBuffer.Read.readByte(packetID), 0);
            for (let i = 0; i < size; i++) {
                let item: inf_MatchPropInfo = {
                    type: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                    value: 0,
                }

                if (item.type == 1) {
					// 银币
                    item.value = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), 0);
                } else if (item.type == 8 || item.type == 9) {
					// 兑换券、大师分
                    item.value = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
                }

                if (item.value > 0) {
                    info.awardInfo.push(item)
                }
            }
        }

		// 用户当前拥有的道具数量信息
		info.myProps = [];
        let size = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), 0);
        for (let i = 0; i < size; i++) {
            let item: inf_MatchPropInfo = {
                type: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
                value: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
            }
            info.myProps.push(item)
        }

		// 获得的比赛道具奖励
        let propList3: inf_MatchPropInfo[] = [];
        let sizeNew = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        for (let i = 0; i < sizeNew; i++) {
            let item: inf_MatchPropInfo = {
                type: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0), //奖励道具
                value: Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0), // 奖励道具数量
            }
            propList3.push(item)
        }

        console.log("比赛奖励---当前拥有的道具：", info.myProps)

        // 旧版本兼容 begin
        WebSocketBuffer.Read.readString(packetID)
        // 旧版本兼容 end
        info.configid = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.configid);
        
        let analyseData = function(info): inf_MatchPropInfo[] {
            let data = [];
			console.log("比赛奖励：",info)
            if (!Utils.table_isEmpty(info)) {
                info.forEach((value, index, array ) => {
                    let item: inf_MatchPropInfo = {
                        type: Utils.nullToDefault(value?.new_type, 0),
                        value: Utils.nullToDefault(value?.new_value, 0),
                    }
                    data.push(item);
                });
            }
            return data;
        }

        info.awardInfo = analyseData(Encrypt.JsonDecode(Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "")));
        // let str1 = WebSocketBuffer.Read.readString(packetID); // 主奖励
        let str2 = WebSocketBuffer.Read.readString(packetID); // 替代奖励
        let str3 = WebSocketBuffer.Read.readString(packetID); // 加赠奖励
        WebSocketBuffer.Read.readShort(packetID); //奖励选择时间
        WebSocketBuffer.Read.readString(packetID); // 每局奖励
        WebSocketBuffer.Read.readShort(packetID); // 多少局奖励
        WebSocketBuffer.Read.readShort(packetID); // 比赛详细类型 打通赛

        console.log("比赛奖励 2", info.awardInfo, str2, str3)
        
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播比赛重连
    comm_broadcastMatchReconnect(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_MatchReconnectInfo = {
            id: 0,
            gameid: 0,
            idReal: 0,
            type: 0,
            isPlaying: 0
        }

        info.id = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.id);
        info.gameid = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.gameid);
        info.idReal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.idReal);
        info.type = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.type);
        info.isPlaying = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.isPlaying);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    //////////////////////////////////////////////// 私人房 //////////////////////////////////////////////////////
    //通用：返回搜索私人房
    comm_respSearchPrivateRoom(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		
        let size = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        let info: inf_PrivateRoomData[] = [];
        for (let i = 0; i < size; i++) {
            let item: inf_PrivateRoomData = {
                gameId: 0,
                tableId: 0,
                tableIdLong: 0,
                serverId: 0,
                tableType: 0,
                roomLevel: 0,
                userCount_on: 0,
                userCount_max: 0,
                requireMoney: 0,
                baseChip: 0,
                isCanEscape: false,
                times: 0,
                rounds: 0,
                param: "",
                creator: 0,
            };

            item.tableId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), item.tableId);
            item.serverId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), item.serverId);
            item.gameId = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), item.gameId);
            item.userCount_on = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), item.userCount_on);
            item.userCount_max = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), item.userCount_max);
            item.requireMoney = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), item.requireMoney);
            item.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt64(packetID), item.baseChip);
            let roomName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""); // 无用 旧版本字段
            let password = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""); // 无用 旧版本字段
            let state = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            item.isCanEscape = (state & 0x01) == 0x01;
            info.push(item);
        }

        for (let i = 0; i < size; i++) {
            let ownerName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""); // 无用 旧版本字段
            info[i].tableType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info[i].tableType);
            info[i].times = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info[i].times);
            info[i].rounds = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info[i].rounds);
            info[i].param = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info[i].param);
            info[i].tableIdLong = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info[i].tableIdLong);
        }
        
		return GetPackPacket(headCmd, null, info, dataView)
	}
    //通用：广播私人房房间配置
    comm_broadcastPrivateRoomConfig(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomTableConfig = {
            "dismissFlag": 0,
            "dismissTime": 0,
        };

        let tableId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        let uid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        info.dismissFlag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.dismissFlag);
        let offlineTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0); // 离线时间
        info.dismissTime = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0); // 解散超时时间
        let aiFlag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);//托管开关
        let customizationFlag = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);//托管定制开关
        let extParam = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        return GetPackPacket(headCmd, null, info, dataView)
    }

    //通用：广播私人房房间信息
    comm_broadcastPrivateRoomInfo(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomTableInfo = {
            tableId: 0,
            tableIdLong: 0,
            time: 0,
            isCanEscape: false,
        };

        info.tableId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.tableId);
        let sgid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        let state = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        info.isCanEscape = (state & 0x01) == 0x01;
        info.tableIdLong = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.tableIdLong);
        info.time = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.time);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    //0x7040 广播房主
    comm_broadcastPrivateRoomMaster(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomMasterInfo = {
            "userId": 0,    
            "reconnectFlag": 0, 
			"tableKey": ""  
        };

        info.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.userId);
	    info.reconnectFlag = Utils.nullToDefault(WebSocketBuffer.Read.readShort(packetID), info.reconnectFlag);
	    info.tableKey = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 0x0x7043 变更为房主前准备了，变更后需要取消准备状态
    comm_broadcastPrivateRoomCancelRead(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let info = {
            "userId": 0,      
        };
        info.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.userId);

        return GetPackPacket(headCmd, null, info, dataView)
    }
	
    //0x7044 广播私人房tablekey
    comm_broadcastPrivateRoomTableKey(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
        let info = {
            "tableKey": 0,      
        };
        info.tableKey = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播玩家被提出
    comm_broadcastPrivateRoomKickUser(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomKickInfo = {
            "errorcode": -1,    
        };

        info.errorcode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.errorcode);

        if (info.errorcode == 0) {
            info.sUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            info.sName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
            info.tUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            info.tName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
        }
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 通知玩家被谁提出
    comm_notifyPrivateRoomBeKickUser(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomKickInfo = {
            "sUid": 0,    
            "sName": "",   
            "tUid": 0,
            "tName": "",
        };

        info.sUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.sUid);
        info.sName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.sName);
        info.tUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.tUid);
        info.tName = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), info.tName);
        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 通知换座
    comm_notifyPrivateRoomChangeSeat(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomChangeSeatInfo = {
            sUid: 0,
            sSeatId: 0,
            tUid: 0,
            tSeatId: 0
        };

        info.sUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.sUid);
	    info.sSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.sSeatId);
        info.tUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.tUid);
        info.tSeatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.tSeatId);

        return GetPackPacket(headCmd, null, info, dataView)
    }

    // 广播换座结果
    comm_broadcastPrivateRoomChangeSeatResult(headCmd, packetID: string) {
        let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}

        let info: inf_PrivateRoomChangeSeatResultInfo = {
            "result": 0,    
        };
        

        info.result = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.result);

        if (info.result == 1) {
            info.count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            info.change = [];
            for (let i = 0; i < info["count"]; i++) {
                let user = {
                    "uid": 0,
                    "seatId": -1,
                };
                user.uid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.uid);
                user.seatId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.seatId);
                info.change.push(user);
            }
        } else {
            info.errorcode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), -1);
            info.sUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
            info.tUid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        }

        return GetPackPacket(headCmd, null, info, dataView)
    }

	
	// 私人房解散操作结果 0x7046
	comm_broadcastPrivateRoomDismiss(headCmd, packetID: string) {
	   let dataView = checkRead(packetID)
	   if (!dataView) {
		   return null
	   }		
	   let data: inf_PrivateRoomDissmissInfo = {
		   applyUserId: 0,
		   isReqDismiss: false,
		   myUserId: 0,
		   nickName: "",
		   users: [],
		   players:[],
		   reason: ""
	   };
	   let count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
	   for (let i = 0; i < count; i++) {
		   let user = {
			   "name":"",
			   "head_url":"",
			   "optType": -1,
			   "uid": 0,
			   "sex":0,
		   };
		   user.uid = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.uid);
		   user.optType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), user.optType);
		   if(user.optType == 1){
			   	data.isReqDismiss = true; // 标记当前未请求解散操作
		   }
		   data.users.push(user);
	   }
	   
	   let ext = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
	   let ext_param = Encrypt.JsonDecode(ext);
	   if(ext_param){
		   data.applyUserId = ext_param.applyUserId;
		   data.reason = ext_param.reason;
	   }
	   return GetPackPacket(headCmd, null, data, dataView)
   }

	// 广播私人房玩家在线状态 0x7047
	comm_broadcastPrivateRoomOnlineStatus(headCmd, packetID: string) {
	   let dataView = checkRead(packetID)
	   if (!dataView) {
		   return null
	   }		
	   let data = {
		   users: [],
		   ext: {},
	   };
	   let count = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0); // 人数
	   for (let i = 0; i < count; i++) {
		   let msg = {
			   "userId": Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
			   "status": Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
		   }; 
		   data.users.push(msg);
	   }
	   let ext = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
	   data.ext = Encrypt.JsonDecode(ext);	   
	   return GetPackPacket(headCmd, null, data, dataView)
   }

   // 广播私人房解散
	comm_broadcastPrivateRoomDismissGame(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info = {
			 status: 0,
			 ext:""
		}	
		info.status = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.status);
		info.ext = Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), "");
		
		return GetPackPacket(headCmd, null, info, dataView)
	}

   // 私人房再来一轮请求结果
   comm_repPrivateRoomContinue(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		let info: inf_PrivateRoomContinue[] = []

		let playerCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
		for (let i = 0; i < playerCount; i++) {
			let msg = {
				"mid": Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
				"seatid": Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0),
				"isReady": Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0), // 是否准备
				"userInfo": Utils.nullToDefault(WebSocketBuffer.Read.readString(packetID), ""), // 用户信息
				"money": Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0), // 资产
			};
			info.push(msg);
		}		
		return GetPackPacket(headCmd, null, info, dataView)
	}

    comm_broadcastPrivateRoomSettle(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		
        let info: inf_PrivateRoomSettleInfo = {
            roomLevel: 0,
            playerMode: 0,
            baseChipType: 0,
            baseChip: 0,
            multiple: 0,
            tableType: 0,
            roundsTotal: 0,
            roundsCurrent: 0,
            state: 0,
            leaveUserId: 0,
            record: [],
            recordList: [],
            time: 0,
            gameExtParams: ""
        };

        info.roomLevel = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.roomLevel);
        info.playerMode = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.playerMode);
        info.baseChipType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.baseChipType);
        info.multiple = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.multiple);
        info.tableType = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.tableType);
        info.roundsTotal = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.roundsTotal);
        info.roundsCurrent = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.roundsCurrent);
        info.baseChip = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.baseChip);
        info.state = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.state);
        info.leaveUserId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), info.leaveUserId);

        let playCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        let record = {};
        for (let i = 0; i < playCount; i++) {
            let item = {
                "userId": 0,    
                "currscore": 0,   
                "wlscore": 0,
            };
            item.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), item.userId);
            item.currscore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), item.currscore);
            item.wlscore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), item.wlscore);
            
            record[String(item.userId)] = item;
        }

        let recordListSize = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), 0);
        for (let i = 0; i < recordListSize; i++) {
            let userInfo: inf_PrivateRoomUserInfo = {
                nickName: "",
                sex: 0,
                avatar: ""
            }
            
            let item = {
                "userId": 0,    
                "userInfo": userInfo,
                "roundsCount": 0,   
                "winCount": 0,
                "loseCount": 0,
                "currscore": 0,   
                "wlscore": 0,
                "list": [],
            };

            item.userId = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), item.userId);
            item.roundsCount = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), item.roundsCount);
            for (let j = 0; j < item.roundsCount; j++) {
                let roundDataItem = {
                    "wlscore": 0,
                    "leftScore": 0,
                }
                roundDataItem.wlscore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), roundDataItem.wlscore);
                roundDataItem.leftScore = Utils.nullToDefault(WebSocketBuffer.Read.readInt(packetID), roundDataItem.leftScore);
                if (roundDataItem.wlscore >= 0) {
                    item.winCount++;
                } else {
                    item.loseCount++;
                }

                item.list.push(roundDataItem);
            }

            if (Utils.isNotNull(record[String(item.userId)])) {
                item.currscore = record[String(item.userId)].currscore;
                item.wlscore = record[String(item.userId)].wlscore;
            }

            info.recordList.push(item);
        }

		return GetPackPacket(headCmd, null, info, dataView)
	}

	//默认未未定义解析方式的就用这个解析
	__defaultWriteOrRead(headCmd, packetID: string) {
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null
		}
		Logger.logModel(`【GPBRead】 HeadCmd[10进制] = ${headCmd} HeadCmd[16进制] = ${Utils.number_formatToHex(headCmd)} 使用默认方式解析`)

		return GetPackPacket(headCmd, null, null, dataView)
	}

}

/**写 */
class GPBWrite extends SuperWriteAndRead {
	private static _instance = null;
	public static instance(): GPBWrite {
		if (!this._instance || this._instance == null) {
			this._instance = new GPBWrite();
		}
		return this._instance;
	}

	//实例化
	constructor() {
		super("GPBWrite", WriteAndReadType.Write);
	};
	//写php老协议
	WritePhpRequest(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		return
	}
	//写php新协议
	WritePhpRequestNew(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		//先对数据进行处理
		let jsonData = Encrypt.JsonEncode(reqProtocol.data)
		if (jsonData) {
			jsonData = Encrypt.ZlibZip(jsonData)
			// console.log("ZlibZip的Md5 = >"+ Md5(jsonData))
			jsonData = Encrypt.base64_encode(jsonData)
		}
		if (!jsonData) {
			jsonData = ""
			reqProtocol.isCompress = false
		}
		//再写入字节
		if (jsonData != null && jsonData != undefined) {
			WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data.mid)
			WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data.cmd)
			WebSocketBuffer.Write.writeInt(packetID, reqProtocol.isCompress == true ? 1 : 0) //1 压缩 0未php压缩

			//写入正文
			WebSocketBuffer.Write.writeString(packetID, jsonData)
		} else {
			Logger.logModel("【GPBWrite】:WritePhpRequestNew  不存在正文数据")
		}
		reqProtocol.data = jsonData
		return reqProtocol
	}
	//心跳
	WriteServersHeart(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		reqProtocol.isCompress = false
		//写入正文
		WebSocketBuffer.Write.writeString(packetID, null)

		reqProtocol.data = ""
		return reqProtocol
	}

	/******************************大厅和游戏通用******************** */
	//一键登录游戏
	comm_OneKeyLoginGame(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data

		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["gameId"], 0))
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["levelId"], 0))
		WebSocketBuffer.Write.writeString(packetID, Utils.nullToDefault(info["key"], ""))
		let jsonUserInfo = Encrypt.JsonEncode(info["userInfo"]) || ""
		WebSocketBuffer.Write.writeString(packetID, jsonUserInfo)
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["flag"], 0))
		WebSocketBuffer.Write.writeShort(packetID, Utils.number_valueOf(info["changeTableType"], 0))  //0为正常进 1为换桌
		let jsonExtParam = Encrypt.JsonEncode(info["extParam"]) || ""
		WebSocketBuffer.Write.writeString(packetID, jsonExtParam)
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["gameVersion"], 0))
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["playType"], 0))
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["propertyId"], 0))

		//对数据进行处理
		let jsonData = Encrypt.JsonEncode(info)
		reqProtocol.data = jsonData
		return reqProtocol

	}
	//ROOM_SEND_LOGIN: 0x1001 登录具体游戏房间
	comm_LoginGameInto(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data;

		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["roomId"]));
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["mid"]));
		WebSocketBuffer.Write.writeString(packetID, info["key"]);

		let jsonUserInfo = Encrypt.JsonEncode(info["userInfo"]) || "";
		WebSocketBuffer.Write.writeString(packetID, jsonUserInfo);
		WebSocketBuffer.Write.writeInt(packetID, 1);

		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;

	}
	//USER_READY_REQUEST 0x2001:请求准备
	comm_reqReady(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		//请求准备无内容  空实现
		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol
	}

	//CLIENT_COMMAND_LOGOUT_IN_GAME 0x1039:玩家请求退出
	comm_reqLogOutTry(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		//玩家请求退出无内容  空实现
		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol
	}
	//ROOM_SEND_LOGOUT 0x1002:玩家确定要退出
	comm_reqLogOut(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false
		reqProtocol.data = ""
		return reqProtocol
	}

	//CLIENT_COMMAND_REQUEST_AI 0x2005:玩家请求托管或取消托管
	comm_reqUserAI(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		reqProtocol.isCompress = false
		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["ai"] || 0);
		reqProtocol.data = "";
		return reqProtocol;
	}
	//CLIENT_COMMAND_CHANGE_TABLE 0x1028:玩家请求换桌
	comm_reqChangeTable(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		//玩家请求换桌无内容  空实现
		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
	}

	//破产数据请求
	comm_reqBankUpData(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		//玩家请求破产配置无内容  空实现
		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
	}
	//破产次数
	comm_reqBankUpCount(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data

		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["mid"], 0))
		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["hasShard"], 0))

		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
	}
	//请求破产
	comm_reqBankUp(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data

		WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["mid"], 0))

		reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
	}
    /////////////////////////////////////////// 比赛 /////////////////////////////////////////////
    comm_reqMatchSignUp(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data
        console.log("comm_reqMatchSignUp", info)

        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["mid"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["id"], 0))
        WebSocketBuffer.Write.writeString(packetID, "55ff85e777d50680fb52935076d7e55b")
        WebSocketBuffer.Write.writeString(packetID, Encrypt.JsonEncode(info["userInfo"]) || "")
        WebSocketBuffer.Write.writeInt(packetID, 0) // 没有用
        WebSocketBuffer.Write.writeString(packetID, "")
        WebSocketBuffer.Write.writeByte(packetID, 0) // 比赛能否被围观：1可以被围观，0不能被围观

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    // 请求退赛
    comm_reqMatchUnSignUp(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data
        console.log("comm_reqMatchUnSignUp", info)

        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["id"], 0))

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    // 请求实时报名人数
    comm_reqMatchUpdatePeople(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data
        console.log("comm_reqMatchUpdatePeople", info)

        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["mid"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["id"], 0))

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    /////////////////////////////////////////// 私人房 /////////////////////////////////////////////
    //创建房间
    comm_reqCreatePrivateRoom(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data
        console.log("comm_reqCreatePrivateRoom", info)

        WebSocketBuffer.Write.writeShort(packetID, Utils.number_valueOf(info["gameId"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["baseChip"], 0))
        WebSocketBuffer.Write.writeString(packetID, "")
        WebSocketBuffer.Write.writeString(packetID, "")
        WebSocketBuffer.Write.writeInt(packetID, 0)
        WebSocketBuffer.Write.writeString(packetID, "55ff85e777d50680fb52935076d7e55b")
        WebSocketBuffer.Write.writeString(packetID, Encrypt.JsonEncode(info["userInfo"]) || "")
        WebSocketBuffer.Write.writeInt(packetID, 500) // 没有用
        WebSocketBuffer.Write.writeInt(packetID, 0) // 允许游戏中途离开游戏，1:可以；0:否
        WebSocketBuffer.Write.writeString(packetID, info["param"] || "[]")
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["tableType"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["times"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["rounds"], 0))

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    comm_reqEnterPrivateRoom(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data

        WebSocketBuffer.Write.writeShort(packetID, Utils.number_valueOf(info["gameId"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["serverId"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["tableId"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["mid"], 0))
        WebSocketBuffer.Write.writeString(packetID, "55ff85e777d50680fb52935076d7e55b")
        WebSocketBuffer.Write.writeString(packetID, Encrypt.JsonEncode(info["userInfo"]) || "")
        WebSocketBuffer.Write.writeInt(packetID, 0) // 允许游戏中途离开游戏，1:可以；0:否
        WebSocketBuffer.Write.writeString(packetID, "")
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["tableType"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["times"], 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["rounds"], 0))

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    comm_reqSearchPrivateRoom(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data

        WebSocketBuffer.Write.writeString(packetID, info["tableId"] || "")

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    // 房主请求踢人
    comm_reqPrivateRoomKickUser(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data

        WebSocketBuffer.Write.writeString(packetID, info["sName"] || "");
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["tUid"], 0))
        WebSocketBuffer.Write.writeString(packetID, info["tName"] || "");

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    // 请求换座
    comm_reqPrivateRoomChangeSeat(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info: inf_PrivateRoomChangeSeatInfo = reqProtocol.data
        
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.sUid, 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.sSeatId, -1))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.tUid, 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.tSeatId, -1))

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

    // 回复换座请求
    comm_reqPrivateRoomChangeSeatReply(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info: inf_PrivateRoomChangeSeatInfo = reqProtocol.data

        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.replyType, 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.sUid, 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.sSeatId, -1))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.tUid, 0))
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info.tSeatId, -1))

        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

	// 私人房解散操作
    comm_reqPrivateRoomDismiss(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        if (!checkWrite(packetID, reqProtocol)) {
			return null
		}
		let info = reqProtocol.data
        WebSocketBuffer.Write.writeInt(packetID, Utils.number_valueOf(info["optType"], 1)); // 1：请求解散；2：同意解散；3：拒绝解散
		let json_info = Encrypt.JsonEncode(info["param"]) || ""
        WebSocketBuffer.Write.writeString(packetID, json_info); // josn格式
        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

	// 私人房 请求再来一轮
    comm_reqPrivateRoomContinue(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
        reqProtocol.isCompress = false
		reqProtocol.data = "";
		return reqProtocol;
    }

	//ROOM_USER_FACE_REQ 0x1004:发送表情
	comm_reqUserFace(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false

		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["faceValue"] || 0);
		WebSocketBuffer.Write.writeInt(packetID, reqProtocol.data["vipType"] || 0);

		reqProtocol.data = ""
		return reqProtocol;
	}

	//ROOM_USER_CHAT_REQ 0x1003:发送聊天信息
	comm_reqUserChat(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false

		WebSocketBuffer.Write.writeString(packetID, reqProtocol.data["msg"] || "");
		WebSocketBuffer.Write.writeShort(packetID, reqProtocol.data["index"] || -1);

		reqProtocol.data = "";
		return reqProtocol;
	}
}

//导出通用读写
// export const GPBWriteAndRead = { Write: new (GPBWrite), Read: new (GPBRead) }

export class GPBWriteAndRead {
	private static _instance: GPBWriteAndRead;
	public static _Read: GPBRead;
	public static _Write: GPBWrite;
    public static get instance(): GPBWriteAndRead {
        if (!this._instance || this._instance == null) {
            this._instance = new GPBWriteAndRead();
        }
        return this._instance;
    } 
 
	public static get Write(): GPBWrite{
		if (!this._Write || this._Write == null) {
			this._Write = GPBWrite.instance()
		}
		return this._Write;
	}
	
	public static get Read(): GPBRead{
		if (!this._Read || this._Read == null) {
			this._Read = GPBRead.instance()
		}
		return this._Read;
	}
}