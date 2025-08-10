/**
 * Name = GJCmd
 * URL = db://assets/package/game/socket/GJCmd.ts
 * Time = Fri May 27 2022 16:45:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * 子游戏命令定义
 */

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

    SERVER_BROADCAST_GAME_START: 0x4002, // 开始游戏
    SERVER_BROADCAST_DEAL_CARD_INFO:0x4003, // 开始发牌
    SERVER_BROADCAST_GAME_OVER: 0x401B, // 结束游戏

	SERVER_BROADCAST_LIGUN_START: 0x5101, 	// 立棍开始
	SERVER_BROADCAST_LIGUN_END: 0x5102, 	// 立棍结果
	// SERVER_BROADCAST_LIGUN	: 0x5103, 	// 立棍客户端选择
	// 广播轮到谁同意
	SERVER_BROADCAST_CHECKAGREE: 0x5105,   //  立棍，撅棍征求队友的同意
	SERVER_BROADCAST_MING_PAI: 0x5108, 	// 明牌
	SERVER_BROADCAST_LOOK      : 0x5109,    // 玩家旁观
	SERVER_BROADCAST_AGREE_END : 0x5201,    // 广播是否同意了
	SERVER_BROADCAST_CHA_RESULT: 0x5121,   	//叉结果
	SERVER_BROADCAST_GOU_RESULT: 0x5123,    //勾结果


    SERVER_BROADCAST_PLAY_CARD_START: 0x4005, // 广播玩牌开始
    SERVER_BROADCAST_PLAY_CARD_RESULT: 0x4018, // 广播玩牌结果
	SERVER_BROADCAST_USER_PASS: 0x4019, //玩家不出
	SERVER_BROADCAST_OUTCARD_ERROR: 0x4016, //出牌错误

    SERVER_BROADCAST_USER_RANK_INFO: 0x4023, // 广播名次


    CLIETN_COMMAND_PLAY_REQUEST: 0x2041, //出牌/不出
	
	CLIENT_REQUEST_LIGUN: 0x5103,	//立棍客户端选择
	CLIENT_REQUEST_ISAGREE: 0x5106,      //  是否同意立棍，截棍
	CLIENT_REQUEST_ISCHA: 0x5110,      //是否叉
	CLIENT_REQUEST_ISGOU: 0x5111,      //是否勾

	// // ////////////////////////////////////////////// 天梯系统 //////////////////////////////////////////////////////-
	// SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分

	/********************客户端发送消息 *******************************/
    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
        //请求:Client请求出牌
		[GJCMDHead.CLIETN_COMMAND_PLAY_REQUEST]: HeadCmdBingding(1, GJPB.Write.onReqDoOutCard, null),
		[GJCMDHead.CLIENT_REQUEST_LIGUN]: HeadCmdBingding(1, GJPB.Write.onReqLiGun, null),
		[GJCMDHead.CLIENT_REQUEST_ISAGREE]: HeadCmdBingding(1, GJPB.Write.onReqIsAgree, null),
		[GJCMDHead.CLIENT_REQUEST_ISCHA]: HeadCmdBingding(1, GJPB.Write.onReqIsAgree, null),
		[GJCMDHead.CLIENT_REQUEST_ISGOU]: HeadCmdBingding(1, GJPB.Write.onReqIsAgree, null),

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
        //立棍开始
		[GJCMDHead.SERVER_BROADCAST_LIGUN_START]: HeadCmdBingding(0, GJPB.Read.onLiGunStart, GJEvent.NET_RECEIVE_GAME_LIGUN_START),
        //立棍结果
		[GJCMDHead.SERVER_BROADCAST_LIGUN_END]: HeadCmdBingding(0, GJPB.Read.onLiGunEnd, GJEvent.NET_RECEIVE_GAME_LIGUN_END),
        //立棍，撅棍征求队友的同意
		[GJCMDHead.SERVER_BROADCAST_CHECKAGREE]: HeadCmdBingding(0, GJPB.Read.onCheckAgree, GJEvent.NET_RECEIVE_GAME_CHECKAGREE),
        //广播是否同意了
		[GJCMDHead.SERVER_BROADCAST_AGREE_END]: HeadCmdBingding(0, GJPB.Read.onLiGunAgreeEnd, GJEvent.NET_RECEIVE_GAME_AGREE_END),
        //明牌
		[GJCMDHead.SERVER_BROADCAST_MING_PAI]: HeadCmdBingding(0, GJPB.Read.onMingPai, GJEvent.NET_RECEIVE_GAME_MING_PAI),
        //玩家旁观
		[GJCMDHead.SERVER_BROADCAST_LOOK]: HeadCmdBingding(0, GJPB.Read.onLook, GJEvent.NET_RECEIVE_GAME_LOOK),
        //叉结果
		[GJCMDHead.SERVER_BROADCAST_CHA_RESULT]: HeadCmdBingding(0, GJPB.Read.onChaResult, GJEvent.NET_RECEIVE_GAME_CHA_RESULT),
        //勾结果
		[GJCMDHead.SERVER_BROADCAST_GOU_RESULT]: HeadCmdBingding(0, GJPB.Read.onGouResult, GJEvent.NET_RECEIVE_GAME_GOU_RESULT),
        //广播名次
		[GJCMDHead.SERVER_BROADCAST_USER_RANK_INFO]: HeadCmdBingding(0, GJPB.Read.onGamePlayerRank, GJEvent.NET_RECEIVE_GAME_USER_RANK_INFO),
        //广播玩牌开始
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_START]: HeadCmdBingding(0, GJPB.Read.onGamePlayerPlayStart, GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START),
		//广播玩牌结果
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_RESULT]: HeadCmdBingding(0, GJPB.Read.onGamePlayerOutCards, GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT),
		//玩家不出
		[GJCMDHead.SERVER_BROADCAST_USER_PASS]: HeadCmdBingding(0, GJPB.Read.onGamePlayerPass, GJEvent.NET_RECEIVE_GAME_USER_PASS),
		//出牌错误
		[GJCMDHead.SERVER_BROADCAST_OUTCARD_ERROR]: HeadCmdBingding(0, GJPB.Read.onGamePlayerOutCardsError, GJEvent.NET_RECEIVE_GAME_OUTCARD_ERROR),

	}
}

