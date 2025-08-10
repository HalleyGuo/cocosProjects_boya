/**
 * Name = GameWriteAndRead
 * URL = db://assets/package/subGame/ddz/gameScripts/socket/GameWriteAndRead.ts
 * Time = Fri May 27 2022 15:58:43 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏模块读写解析
 */

import { error } from "cc";
import { Utils } from "../../../../../utils/Utils";
import { Encrypt } from "../../../../base/framework/crypto/Encrypto";
import { EventManager } from "../../../../base/framework/manager/EventManager";
import { IRequestProtocol } from "../../../../base/framework/network/NetInterface";
import { WebSocketBuffer } from "../../../../base/framework/network/WebSocketBuffer";
import { DDZCmdBinding } from "../common/DDZCmd";
import { DDZEvent } from "../common/DDZEvent";
import { GJPBAdaptive } from "./GJPBAdaptive";


/** 校验读 */
const checkRead = function (packetID: string): DataView | null {
	if (!packetID) {
		return null
	}
	let dataView = WebSocketBuffer.Read.readPacket(packetID, true, false, false)
	if (!dataView) {
		return null
	}
	return dataView
}
/**命令序列 */
export interface ICmdWriteReadArray {
	cmd: any,   //命令
	binding: Function,   //绑定函数
}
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
export class GameWriteAndRead {
	private static _instance = null;
	public static getInstance(): GameWriteAndRead {
		if (!this._instance || this._instance == null) {
			this._instance = new GameWriteAndRead("GameWriteAndRead");
		}
		return this._instance;
	}
	public static init(): GameWriteAndRead {
		if (this._instance) {
			this._instance = null
		}
		GameWriteAndRead.getInstance()
		return
	}

	//实例化
	constructor(name) {
		console.log(`${name} 实例化`)
		this.initPB();
		//绑定读写
	};
	/** 初始化Pb */
	initPB() {
		// GJPBAdaptive.getInstance().startReloadPBList();
		//绑定读写
		//读写 0读 1写
		let writerArray = [];
		let readArray = [];

		for (let headCmd in DDZCmdBinding.REQ) {
			if (Object.prototype.hasOwnProperty.call(DDZCmdBinding.REQ, headCmd)) {
				let _headCmd = Number(headCmd);
				let value = DDZCmdBinding.REQ[_headCmd];
				let arr: ICmdWriteReadArray = {
					cmd: _headCmd,
					binding: value.pbFunc
				}
				writerArray.push(arr)
			}
		}
		for (let headCmd in DDZCmdBinding.RESP) {
			if (Object.prototype.hasOwnProperty.call(DDZCmdBinding.RESP, headCmd)) {
				let _headCmd = Number(headCmd);
				let value = DDZCmdBinding.RESP[_headCmd];
				let arr: ICmdWriteReadArray = {
					cmd: _headCmd,
					binding: value.pbFunc
				}
				readArray.push(arr)
			}
		}
		EventManager.dispatch(DDZEvent.SYS_UPDATE_PROTOBUF, 0, readArray);
		EventManager.dispatch(DDZEvent.SYS_UPDATE_PROTOBUF, 1, writerArray);
	}
	/** 初始化命令绑定映射 */
	initCMDMapping() {
		let allCMDList = {};
		//0读 1写
		for (let headCmd in DDZCmdBinding.REQ) {
			if (Object.prototype.hasOwnProperty.call(DDZCmdBinding.REQ, headCmd)) {
				let _headCmd = Number(headCmd);
				let value = DDZCmdBinding.REQ[_headCmd];
				allCMDList[_headCmd] = value;
			}
		}
		for (let headCmd in DDZCmdBinding.RESP) {
			if (Object.prototype.hasOwnProperty.call(DDZCmdBinding.RESP, headCmd)) {
				let _headCmd = Number(headCmd);
				let value = DDZCmdBinding.RESP[_headCmd];
				allCMDList[_headCmd] = value;
			}
		}
		EventManager.dispatch(DDZEvent.SYS_UPDATE_CMDMAPPING, allCMDList)
	}

	/** PB写 */
	public static WritePB(headCmd, packetID: string, reqProtocol: IRequestProtocol) {
		reqProtocol.isCompress = false;
		//pb包装
		if (DDZCmdBinding.REQ[headCmd]) {
			let pbPackageID = DDZCmdBinding.REQ[headCmd]["packageID"];
			let pbFuncName = DDZCmdBinding.REQ[headCmd]["funcName"];
			if (pbPackageID && pbFuncName) {
				let dataArrayBuffer: ArrayBuffer = GJPBAdaptive.getInstance().encodePacket(reqProtocol.data, pbPackageID, pbFuncName);
				let str = Encrypt.arrayBufferToString(dataArrayBuffer, false, false);
				if (str) {
					WebSocketBuffer.Write.writeStringNoZeroEnd(packetID, str);
				} else {
					error(`[GJWriteAndRead]:WritePB 包装数据结构出错HeadCmd[16进制] = ${Utils.number_formatToHex(headCmd)},包装函数为 = ${pbFuncName}`);
				}
			} else if (pbPackageID == null && pbFuncName != null) {
				if (GameWriteAndRead.getInstance()[pbFuncName] != null) {
					GameWriteAndRead.getInstance()[pbFuncName](headCmd, packetID, reqProtocol);
				} else {
					error(`[GJWriteAndRead]:WritePB 包装数据结构出错HeadCmd[16进制] = ${Utils.number_formatToHex(headCmd)},包装函数为 = ${pbFuncName}`);
				}
			}
		}
		reqProtocol.data = "";
		return reqProtocol;
	}
	/** PB读 */
	public static ReadPB(headCmd, packetID: string) {
		console.log("GJWriteAndRead:ReadPB pb读===>", `,HeadCmd[16进制] = ${Utils.number_formatToHex(headCmd)}`);
		let dataView = checkRead(packetID)
		if (!dataView) {
			return null;
		}
		//pb解析
		let packetInfo = null;
		if (DDZCmdBinding.RESP[headCmd]) {
			let pbPackageID = DDZCmdBinding.RESP[headCmd]["packageID"];
			let pbFuncName = DDZCmdBinding.RESP[headCmd]["funcName"];

			if (pbPackageID && pbFuncName) {
				let str = WebSocketBuffer.Read.readStringNoZeroEnd(packetID);
				let bytes = Encrypt.stringToByte(str, false);
				if (bytes && bytes.length > 0) {
					let byteBuffer = GJPBAdaptive.getInstance().bytesToByteBuffer(bytes, false)
					packetInfo = GJPBAdaptive.getInstance().decodePacket(byteBuffer, pbPackageID, pbFuncName); //namePfunc["pbFuncName"].decode(Encrypt.bytesToUint8Array(bytes));
				}
			} else if(pbPackageID == null && pbFuncName != null) {
                if (GameWriteAndRead.getInstance()[pbFuncName] != null) {
					packetInfo = GameWriteAndRead.getInstance()[pbFuncName](headCmd, packetID);
				} 
            }
			if (!packetInfo) {
				error(`[GJWriteAndRead]:ReadPB 解析包装的数据结构体为空 ,HeadCmd[16进制] = ${Utils.number_formatToHex(headCmd)},解析函数为 = ${pbFuncName}`);
				packetInfo = null;
			}
		}
		return GetPackPacket(headCmd, null, packetInfo, dataView)

	}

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



}

