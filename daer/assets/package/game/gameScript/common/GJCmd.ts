/**
 * Name = GJCmd
 * URL = db://assets/package/game/socket/GJCmd.ts
 * Time = Fri May 27 2022 16:45:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * 子游戏命令定义
 */

import { AppEvent } from "../../../base/config/AppEvent";
import { GPBWriteAndRead } from "../../../base/proj/gnet/GPBWriteAndRead";
import { GJPB } from "../core/GJPB";
import { GJEvent } from "./GJEvent";

/** 飞小鸡包名配置 */
export let GJPBPackageID = {
    /** 游戏通用 */
    Common: "Common",
    /** 游戏房间 */
    Game: "Game",
}

/**
 * cmd与PB之间的绑定
 * @param pbPackageID PB包名
 * @param pbFuncName 解析的函数名
 * @param respEvent 收到消息时回调发送的事件
 * @returns 
 */
export const CmdBindingPB = function (pbPackageID: any, pbFuncName: string, respEvent: string = null) {
    let binding = {
        /**  PB包名 */
        packageID: pbPackageID,
        /** 解析/包装的函数名 */
        funcName: pbFuncName,
        /** 返回时绑定的事件 */
        respEvent: respEvent
    }
    return binding;
}



/**
 * 头部命令的绑定
 * @param pbType 读写类型
 * @param pbFunc 解析函数
 * @param respEvent 响应事件 
 * @returns 
 */
const HeadCmdBingding = function (pbType: number = null, pbFunc: Function = null, respEvent: string = null) {
	let binding = {
		/** 请求头 */
		reqHead: null,
		/** 响应头 */
		respHead: null,
		/** 动作名 */
		action: null,
		/** 返回时绑定的事件 */
		respEvent: respEvent,
		/** 读还是写 只有头部命令有 0读 1写*/
		pbType: pbType,
		/** 解析函数 */
		pbFunc: pbFunc,
	}
	return binding
}
/** 头命令 */
export const GJCMDHead = {
    /******************* 以下是红十独有消息 *******************************/
    SERVER_COMMAND_LOGIN_ROOM_SUCCESS: 0x1007,
    SERVER_COMMAND_RECONNECT_SUCCESS: 0x1009,
	
	// 此处为共用方法，私有指令，由于设计问题，二七十的这两个指令跟别的游戏不同
	SERVER_BROADCAST_USER_LOGIN: 0x100A, // 广播用户进入			D
	SERVER_BROADCAST_USER_LOGOUT: 0x100B, // 广播用户退出			E

	SERVER_COMMAND_TURN_OVER_CARD: 0x3002, //通知client翻牌
	SERVER_COMMAND_INVALID_OPERATION: 0x3003, //无效操作
	SERVER_COMMAND_OUT_CARD_ERROR: 0x3004, //出牌错误

    SERVER_BROADCAST_DEAL_CARD_INFO:0x4002, // 开始发牌
    SERVER_BROADCAST_GAME_START: 0x4003, // 开始游戏
    SERVER_BROADCAST_USER_OUT_CARD:0x4004, // 服务器广播用户出牌
	SERVER_BROADCAST_TAKE_OPERATION: 0x4005,	// 广播用户进行了什么操作
	SERVER_BROADCAST_CALL_STONE: 0x4006,	// 广播某玩家叫X块
	SERVER_BROADCAST_DISCARD: 0x4008,   // 广播弃牌
	SERVER_BROADCAST_GAME_OVER: 0x4009,	// 广播一局游戏结束
	SERVER_BROADCAST_LONG: 0x4010,	//开局广播拢牌
	SERVER_BROADCAST_WAIT_JIAO_BAO: 0x4011, // 通知玩家可以叫暴
	SERVER_BROADCAST_USER_JIAO_BAO: 0x4012, // 广播玩家叫暴的选择
	SERVER_BROADCAST_USER_JIAO_BAO_ERROR: 0x4014, // 叫暴错误
	SERVER_BROADCAST_JIAO_BAO_CAN_OUT_CARD: 0x4015, // 叫暴能出的牌
	SERVER_BROADCAST_WAIT_OTHER_JIAO_BAO: 0x4016, // 等待玩家叫暴
	SERVER_COMMAND_WAIT_OTHER_OP: 0x3005,   // 通知等待其他人操作


	/********************客户端发送消息 *******************************/
    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
	
    CLIENT_COMMAND_PLAY_REQUEST: 0x2002, //出牌
    CLIENT_COMMAND_TAKE_OPERATION: 0x2004, //用户执行操作
	CLIENT_COMMAND_USER_JIAO_BAO: 0x4013, //用户选择叫暴
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
        //请求:Client请求出牌
		[GJCMDHead.CLIENT_COMMAND_PLAY_REQUEST]: HeadCmdBingding(1, GJPB.Write.onReqDoOutCard, null),
		[GJCMDHead.CLIENT_COMMAND_TAKE_OPERATION]: HeadCmdBingding(1, GJPB.Write.onReqTakeOperation, null),
		[GJCMDHead.CLIENT_COMMAND_USER_JIAO_BAO]: HeadCmdBingding(1, GJPB.Write.onJiaoBao, null),

		[GJCMDHead.ROOM_USER_CHAT_REQ]: HeadCmdBingding(1, GJPB.Write.onReqCommonUserChat, null),
		[GJCMDHead.ROOM_USER_FACE_REQ]: HeadCmdBingding(1, GJPB.Write.onReqCommonUserFace, null),

	},
	RESP: {
        /******************* 以下是红十独有消息 *******************************/
        //下发:房间登录成功
		[GJCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onCommRoomLoginSuccess, GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		//广播:重连成功
		[GJCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onRoomReconnectSuccess, GJEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),
        //开始游戏
		[GJCMDHead.SERVER_BROADCAST_GAME_START]: HeadCmdBingding(0, GJPB.Read.onGameStart, GJEvent.NET_RECEIVE_GAME_START),
        //结束游戏
		[GJCMDHead.SERVER_BROADCAST_GAME_OVER]: HeadCmdBingding(0, GJPB.Read.onGameOver, GJEvent.NET_RECEIVE_GAME_OVER),
        //开始发牌
		[GJCMDHead.SERVER_BROADCAST_DEAL_CARD_INFO]: HeadCmdBingding(0, GJPB.Read.onGameDealCard, GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO),
        //通知client翻牌
		[GJCMDHead.SERVER_COMMAND_TURN_OVER_CARD]: HeadCmdBingding(0, GJPB.Read.onGameTurnoverCard, GJEvent.NET_RECEIVE_GAME_TURN_OVER_CARD),
        //无效操作
		[GJCMDHead.SERVER_COMMAND_INVALID_OPERATION]: HeadCmdBingding(0, GJPB.Read.onGameInvalidOperation, GJEvent.NET_RECEIVE_GAME_INVALID_OPERATION),
        //出牌错误
		[GJCMDHead.SERVER_COMMAND_OUT_CARD_ERROR]: HeadCmdBingding(0, GJPB.Read.onGameOutCardError, GJEvent.NET_RECEIVE_GAME_OUT_CARD_ERROR),
        //用户出牌
		[GJCMDHead.SERVER_BROADCAST_USER_OUT_CARD]: HeadCmdBingding(0, GJPB.Read.onGamePlayerOutCards, GJEvent.NET_RECEIVE_GAME_USER_OUT_CARD),
        //广播用户进行了什么操作
		[GJCMDHead.SERVER_BROADCAST_TAKE_OPERATION]: HeadCmdBingding(0, GJPB.Read.onGamePlayerTakeOperation, GJEvent.NET_RECEIVE_GAME_TAKE_OPERATION),
        //广播某玩家叫X块
		[GJCMDHead.SERVER_BROADCAST_CALL_STONE]: HeadCmdBingding(0, GJPB.Read.onGameCallStone, GJEvent.NET_RECEIVE_GAME_CALL_STONE),
        //广播弃牌
		[GJCMDHead.SERVER_BROADCAST_DISCARD]: HeadCmdBingding(0, GJPB.Read.onGamePlayerDiscard, GJEvent.NET_RECEIVE_GAME_DISCARD),
        //通知等待其他人操作
		[GJCMDHead.SERVER_COMMAND_WAIT_OTHER_OP]: HeadCmdBingding(0, GJPB.Read.onGameWaitOtherOp, GJEvent.NET_RECEIVE_WAIT_OTHER_OP),
        //开局广播拢牌
		[GJCMDHead.SERVER_BROADCAST_LONG]: HeadCmdBingding(0, GJPB.Read.onBroadcastLong, GJEvent.NET_RECEIVE_LONG),
        //通知玩家可以叫暴
		[GJCMDHead.SERVER_BROADCAST_WAIT_JIAO_BAO]: HeadCmdBingding(0, GJPB.Read.onBroadcastWaitUserJiaoBao, GJEvent.NET_RECEIVE_WAIT_JIAO_BAO),
        //广播玩家叫暴的选择
		[GJCMDHead.SERVER_BROADCAST_USER_JIAO_BAO]: HeadCmdBingding(0, GJPB.Read.onBroadcastUserJiaoBao, GJEvent.NET_RECEIVE_USER_JIAO_BAO),
        //叫暴错误
		[GJCMDHead.SERVER_BROADCAST_USER_JIAO_BAO_ERROR]: HeadCmdBingding(0, GJPB.Read.onBroadcastUserJiaoBaoError, GJEvent.NET_RECEIVE_USER_JIAO_BAO_ERROR),
        //叫暴能出的牌
		[GJCMDHead.SERVER_BROADCAST_JIAO_BAO_CAN_OUT_CARD]: HeadCmdBingding(0, GJPB.Read.onBroadcastUserJiaoBaoCanOutCard, GJEvent.NET_RECEIVE_JIAO_BAO_CAN_OUT_CARD),
        //等待玩家叫暴
		[GJCMDHead.SERVER_BROADCAST_WAIT_OTHER_JIAO_BAO]: HeadCmdBingding(0, GJPB.Read.onBroadcastWaitOtherJiaoBao, GJEvent.NET_RECEIVE_WAIT_OTHER_JIAO_BAO),
       
		//用户进入
		[GJCMDHead.SERVER_BROADCAST_USER_LOGIN]: HeadCmdBingding(0, GPBWriteAndRead.Read.comm_receivePlayerInto, AppEvent.NET_RECEIVE_GAME_PLAYER_INTO),
		//通用:用户退出
		[GJCMDHead.SERVER_BROADCAST_USER_LOGOUT]: HeadCmdBingding(0, GPBWriteAndRead.Read.comm_receivePlayerLogout, AppEvent.NET_RECEIVE_GAME_PLAYER_LOGOUT),
	}
}

