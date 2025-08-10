/**
 * Name = DDZCmd
 * URL = db://assets/package/subGame/ddz/gameScripts/socket/DDZCmd.ts
 * Time = Fri May 27 2022 16:45:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * 子游戏命令定义
 */

import { AppEvent } from "../../../../base/config/AppEvent";
import { GPBWriteAndRead } from "../../../../base/proj/gnet/GPBWriteAndRead";
import { GJPB } from "../core/GJPB";
import { DDZEvent } from "./DDZEvent";

/** 包名配置 */
export let DDZPBPackageID = {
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
export const DDZCMDHead = {
    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
    /******************* 以下是斗地主独有消息 *******************************/
	/********************客户端发送消息 *******************************/
    RESPONSE_HALL_LOGIN_SUCCESS: 0x201,               //大厅登录成功
	CLIENT_REQUEST_SCORE: 0x2002,				//发送叫分
	CLIENT_REQUEST_LANDLORD: 0x2007,			//叫抢地主
	CLIENT_COMMAND_PLAY_REQUEST: 0x2003,			//出牌
	CLIENT_REQUEST_PASS: 0x2004,				//不出
	CLIENT_REQUEST_AI: 0x2006,					//托管
	CLIENT_REQUEST_SHOW_CARDS: 0x6060, // 客户端请求明牌
	CLIENT_REQUEST_ROOM_MULTIPLE: 0x6061, // 请求加倍

	/********************接受服务器消息 *******************************/
    SERVER_COMMAND_LOGIN_ROOM_SUCCESS: 0x1007,
    SERVER_COMMAND_RECONNECT_SUCCESS: 0x1009,
    SERVER_BROADCAST_PLAYER_LOGIN: 0x100D, //广播用户进入

    SERVER_BROADCAST_PLAYER_LOGOUT: 0x100f,      //广播用户退出

    SERVER_BROADCAST_GAME_START: 0x6002, // 开始游戏
    SERVER_BROADCAST_DEAL_CARD_INFO:0x601B, // 开始发牌
    SERVER_BROADCAST_GAME_OVER: 0x6008, // 结束游戏

	SERVER_BROADCAST_SCORE: 0x6003,				//用户叫分
    SERVER_BROADCAST_PLAY_CARD_START: 0x6004, // 广播玩牌开始
	SERVER_BROADCAST_READY: 0x6001,			//用户准备
	SERVER_BROADCAST_PLAY_CARD_RESULT: 0x6005,			//用户出牌
	SERVER_BROADCAST_USER_PASS: 0x6006,				//用户不出
	SERVER_BROADCAST_AI: 0x6007,					//用户托管
	SERVER_BROADCAST_LANDLORD: 0x6009,			//用户叫抢地主	
	SERVER_BROADCAST_LANDLORD_CARDS: 0x6067,      //广播地主牌
	SERVER_BROADCAST_OUTCARD_ERROR: 0x601C,				//出牌错误

	SERVER_BROADCAST_MUST_CALLLORD: 0x400C,  // 必叫地主
	SERVER_BROADCAST_RECONNECTED_CARDS: 0x400D,  // 重连记牌器
	SERVER_BROADCAST_RECONNECTED_BOTTOM_CARDS_PROP: 0x400E,  // 重连看牌器

	CLIENT_COMMON_USE_PROP: 0x2126,  // 使用道具(记牌器道具)
	SERVER_COMMON_USE_PROP: 0x5009,  // server回复使用道具

	SERVER_BROADCAST_SLOW_OUT_CARD_HINT: 0x6020, // 缓慢出牌提示
	// SERVER_BROADCAST_OCCUR_GETMOREBYLESS: 0x4500, // 以小博大提示

	// SERVER_MATCH_GAME_MODE: 0xA1B,	// SERVER通知比赛玩法

	SERVER_BROADCAST_SHOW_CARDS: 0x6011, // 服务端广播明牌
	SERVER_NOTIFY_MULTIPLE: 0x6062, // 服务端通知加倍

	SERVER_BROADCAST_MULTIPLE : 0x6063, // 服务端广播加倍
}
/** head命令绑定 */
export const DDZCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
        //请求:Client请求出牌
		[DDZCMDHead.CLIENT_COMMAND_PLAY_REQUEST]: HeadCmdBingding(1, GJPB.Write.onReqDoOutCard, null),
		[DDZCMDHead.CLIENT_REQUEST_SCORE]: HeadCmdBingding(1, GJPB.Write.onReqCallScore, null),
		[DDZCMDHead.CLIENT_REQUEST_LANDLORD]: HeadCmdBingding(1, GJPB.Write.onReqLandLord, null),
		[DDZCMDHead.CLIENT_REQUEST_PASS]: HeadCmdBingding(1, GJPB.Write.onReqOutCardPass, null),
		[DDZCMDHead.CLIENT_REQUEST_AI]: HeadCmdBingding(1, GJPB.Write.onReqAi, null),
		[DDZCMDHead.CLIENT_REQUEST_SHOW_CARDS]: HeadCmdBingding(1, GJPB.Write.onReqShowCards, null),
		[DDZCMDHead.CLIENT_REQUEST_ROOM_MULTIPLE]: HeadCmdBingding(1, GJPB.Write.onReqMultiple, null),

		[DDZCMDHead.ROOM_USER_CHAT_REQ]: HeadCmdBingding(1, GJPB.Write.onReqCommonUserChat, null),
		[DDZCMDHead.ROOM_USER_FACE_REQ]: HeadCmdBingding(1, GJPB.Write.onReqCommonUserFace, null),

		[DDZCMDHead.CLIENT_COMMON_USE_PROP]: HeadCmdBingding(1, GJPB.Write.onReqUseProp, null),

	},
	RESP: {
        /******************* 以下是红十独有消息 *******************************/
		//通用:用户进入
		[DDZCMDHead.SERVER_BROADCAST_PLAYER_LOGIN]: HeadCmdBingding(0, GJPB.Read.comm_receivePlayerInto, AppEvent.NET_RECEIVE_GAME_PLAYER_INTO),

        //下发:房间登录成功
		[DDZCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onCommRoomLoginSuccess, DDZEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		//广播:重连成功
		[DDZCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onRoomReconnectSuccess, DDZEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),
        //开始游戏
		[DDZCMDHead.SERVER_BROADCAST_GAME_START]: HeadCmdBingding(0, GJPB.Read.onGameStart, DDZEvent.NET_RECEIVE_GAME_START),
        //结束游戏
		[DDZCMDHead.SERVER_BROADCAST_GAME_OVER]: HeadCmdBingding(0, GJPB.Read.onGameOver, DDZEvent.NET_RECEIVE_GAME_OVER),
		//结束游戏
		[DDZCMDHead.SERVER_BROADCAST_READY]: HeadCmdBingding(0, GJPB.Read.comm_receivePlayerReady, AppEvent.NET_RECEIVE_GAME_PLAYER_READY),
        //返回:大厅登录成功
    	// [DDZCMDHead.RESPONSE_HALL_LOGIN_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onCommRoomLoginSuccess, AppEvent.NET_RECEIVE_LOGIN_SUCCESS),
    
        //开始发牌
		[DDZCMDHead.SERVER_BROADCAST_DEAL_CARD_INFO]: HeadCmdBingding(0, GJPB.Read.onGameDealCard, DDZEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO),
        //用户叫分
		[DDZCMDHead.SERVER_BROADCAST_SCORE]: HeadCmdBingding(0, GJPB.Read.onBroadcastUserScore, DDZEvent.NET_RECEIVE_GAME_CALL_SCORE),
		//开始发牌
		[DDZCMDHead.SERVER_BROADCAST_PLAYER_LOGOUT]: HeadCmdBingding(0, GPBWriteAndRead.Read.comm_receivePlayerLogout, AppEvent.NET_RECEIVE_GAME_PLAYER_LOGOUT),
        //用户叫分
		[DDZCMDHead.SERVER_BROADCAST_AI]: HeadCmdBingding(0, GPBWriteAndRead.Read.comm_receivePlayerAI, AppEvent.NET_RECEIVE_GAME_PLAYER_AI),
        
        //用户叫抢地主
		[DDZCMDHead.SERVER_BROADCAST_LANDLORD]: HeadCmdBingding(0, GJPB.Read.onBroadcastLandLard, DDZEvent.NET_RECEIVE_GAME_LANDLORD),
        //广播地主牌
		[DDZCMDHead.SERVER_BROADCAST_LANDLORD_CARDS]: HeadCmdBingding(0, GJPB.Read.onBroadcastLandLordCards, DDZEvent.NET_RECEIVE_GAME_LANDLORD_CARDS),
        //必叫地主
		[DDZCMDHead.SERVER_BROADCAST_MUST_CALLLORD]: HeadCmdBingding(0, GJPB.Read.onMustCallLord, DDZEvent.NET_RECEIVE_GAME_MUST_CALLLORD),
        //重连返回记牌器数据
		[DDZCMDHead.SERVER_BROADCAST_RECONNECTED_CARDS]: HeadCmdBingding(0, GJPB.Read.onReconnectCards, DDZEvent.NET_RECEIVE_BROADCAST_RECONNECTED_CARDS),
        //使用记牌器结果
		[DDZCMDHead.SERVER_COMMON_USE_PROP]: HeadCmdBingding(0, GJPB.Read.onUsePropResult, DDZEvent.NET_RECEIVE_USE_CARDS),
        //重连看牌器
		[DDZCMDHead.SERVER_BROADCAST_RECONNECTED_BOTTOM_CARDS_PROP]: HeadCmdBingding(0, GJPB.Read.onReconnectedBottomCardProp, DDZEvent.NET_RECEIVE_GAME_RECONNECTED_BOTTOM_CARDS_PROP),
        //缓慢出牌提示
		[DDZCMDHead.SERVER_BROADCAST_SLOW_OUT_CARD_HINT]: HeadCmdBingding(0, GJPB.Read.onOutCardHint, DDZEvent.NET_RECEIVE_GAME_SLOW_OUT_CARD_HINT),
        //服务端广播明牌
		[DDZCMDHead.SERVER_BROADCAST_SHOW_CARDS]: HeadCmdBingding(0, GJPB.Read.onBroadcastShowCards, DDZEvent.NET_RECEIVE_GAME_SHOW_CARDS),
        //服务端通知加倍
		[DDZCMDHead.SERVER_NOTIFY_MULTIPLE]: HeadCmdBingding(0, GJPB.Read.onMultipleNotify, DDZEvent.NET_RECEIVE_GAME_NOTIFY_MULTIPLE),
        //服务端广播加倍
		[DDZCMDHead.SERVER_BROADCAST_MULTIPLE]: HeadCmdBingding(0, GJPB.Read.onMultipleBroadcast, DDZEvent.NET_RECEIVE_GAME_BROADCAST_MULTIPLE),
        //广播玩牌开始
		[DDZCMDHead.SERVER_BROADCAST_PLAY_CARD_START]: HeadCmdBingding(0, GJPB.Read.onGamePlayerPlayStart, DDZEvent.NET_RECEIVE_GAME_PLAY_CARD_START),
		//广播玩牌结果
		[DDZCMDHead.SERVER_BROADCAST_PLAY_CARD_RESULT]: HeadCmdBingding(0, GJPB.Read.onGamePlayerOutCards, DDZEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT),
		//玩家不出
		[DDZCMDHead.SERVER_BROADCAST_USER_PASS]: HeadCmdBingding(0, GJPB.Read.onGamePlayerPass, DDZEvent.NET_RECEIVE_GAME_USER_PASS),
		//出牌错误
		[DDZCMDHead.SERVER_BROADCAST_OUTCARD_ERROR]: HeadCmdBingding(0, GJPB.Read.onGamePlayerOutCardsError, DDZEvent.NET_RECEIVE_GAME_OUTCARD_ERROR),

	}
}

