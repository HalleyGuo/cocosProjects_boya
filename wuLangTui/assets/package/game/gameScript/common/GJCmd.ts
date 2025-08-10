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
    SERVER_COMMAND_LOGIN_ROOM_SUCCESS: 0x1007,
    SERVER_COMMAND_RECONNECT_SUCCESS: 0x1009,
    SERVER_BROADCAST_LOGIN_USER: 0x100D, //广播用户进入
    
    WLQ_BROADCAST_DEAL_CARD                        : 0x4003,  // 广播发牌
    WLQ_BROADCAST_START_GAME                       : 0x4002,  // 广播开始游戏
    WLQ_BROADCAST_START_PLAY                       : 0x4005, // 广播玩牌开始
    WLQ_BROADCAST_OUT_CARD                         : 0x4018,  // 广播出牌结果
    WLQ_BROADCAST_PLAYER_PASS                      : 0x4019,  // 广播不出牌
    WLQ_BROADCAST_OUT_CARD_ERROR                   : 0x4016,  // 广播出牌错误
    WLQ_BROADCAST_PLAYER_SCORE                     : 0x4022,  // 广播游戏玩家得分
    WLQ_BROADCAST_PLAYER_RANK                      : 0x4023,  // 广播游戏玩家的名次
    WLQ_BROADCAST_GAEM_OVER                        : 0x401B,  // 广播游戏结束

    WLQ_REQ_OUT_CARD                               : 0x2041,  // 用户请求出牌 

    ROOM_USER_CHAT_REQ 							  : 0x1003, // 用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, // 用户表情
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
        [GJCMDHead.WLQ_REQ_OUT_CARD]: HeadCmdBingding(1, GJPB.Write.reqOutCard, null),
        
        [GJCMDHead.ROOM_USER_CHAT_REQ]: HeadCmdBingding(1, GJPB.Write.onReqCommonUserChat, null),
        [GJCMDHead.ROOM_USER_FACE_REQ]: HeadCmdBingding(1, GJPB.Write.onReqCommonUserFace, null),
	},
    
	RESP: {
        
        // 下发:房间登录成功
		[GJCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onRoomLoginSuccess, GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		// 广播:重连成功
		[GJCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: HeadCmdBingding(0, GJPB.Read.onRoomReconnectSuccess, GJEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),
        // 广播用户进入
		[GJCMDHead.SERVER_BROADCAST_LOGIN_USER]: HeadCmdBingding(0, GJPB.Read.onPlayerLogin, GJEvent.NET_RECEIVE_GAME_PLAYER_INTO),
        // 广播发牌
        [GJCMDHead.WLQ_BROADCAST_DEAL_CARD]: HeadCmdBingding(0, GJPB.Read.broadCastDealCard, GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO),
        // 广播不出牌
        [GJCMDHead.WLQ_BROADCAST_PLAYER_PASS]: HeadCmdBingding(0, GJPB.Read.onPlayerPass, GJEvent.NET_RECEIVE_GAME_USER_PASS),
        // 广播出牌错误
        [GJCMDHead.WLQ_BROADCAST_OUT_CARD_ERROR]: HeadCmdBingding(0, GJPB.Read.onPlayerOutCardError, GJEvent.NET_RECEIVE_GAME_OUTCARD_ERROR),
        // 广播开始游戏
        [GJCMDHead.WLQ_BROADCAST_START_GAME]: HeadCmdBingding(0, GJPB.Read.broadCastStartGame, GJEvent.NET_RECEIVE_GAME_START),
        // 广播开始游戏
        [GJCMDHead.WLQ_BROADCAST_START_PLAY]: HeadCmdBingding(0, GJPB.Read.broadCastStartPlay, GJEvent.NET_RECEIVE_GAME_START_PLAY),
        //广播玩牌结果
		[GJCMDHead.WLQ_BROADCAST_OUT_CARD]: HeadCmdBingding(0, GJPB.Read.broadCastOutCard, GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT),
		// 广播游戏名次
        [GJCMDHead.WLQ_BROADCAST_PLAYER_RANK]: HeadCmdBingding(0, GJPB.Read.onPlayerRank, GJEvent.NET_RECEIVE_GAME_RANK),
		// 广播游戏得分
        [GJCMDHead.WLQ_BROADCAST_PLAYER_SCORE]: HeadCmdBingding(0, GJPB.Read.onPlayerScore, GJEvent.NET_RECEIVE_GAME_SCORE),
        // 广播游戏结束
        [GJCMDHead.WLQ_BROADCAST_GAEM_OVER]: HeadCmdBingding(0, GJPB.Read.broadCastGameOver, GJEvent.NET_RECEIVE_GAME_OVER),
    }
}
