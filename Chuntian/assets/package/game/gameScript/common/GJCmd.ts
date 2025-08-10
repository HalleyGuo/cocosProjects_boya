/**
 * Name = GJCmd
 * URL = db://assets/package/game/socket/GJCmd.ts
 * Time = Fri May 27 2022 16:45:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * 子游戏命令定义
 */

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
    SERVER_BROADCAST_LOGIN_USER: 0x100D, //广播用户进入
    SERVER_BROADCAST_LOGOUT_USER: 0x100E,
    // SERVER_BROADCAST_USER_READY: 0x4001,

    // SERVER_BROADCAST_START_STAGE_INFO: 0x4036, // 广播阶段
    // SERVER_BROADCAST_SYNC_DATA: 0x4034, // 广播数据
    // SERVER_BROADCAST_SYNC_CARDS: 0x4038, // 广播手牌

    SERVER_BROADCAST_GAME_START: 0x4030, // 开始游戏
    SERVER_BROADCAST_DECIDE_BANKER: 0x4032, // 定庄
    // SERVER_BROADCAST_DEALCARD_END_GAME_OVER: 0x4210, // 发完牌游戏结束

    SERVER_BROADCAST_DEAL_CARD_INFO: 0x403A, // 开始发牌
    // SERVER_BROADCAST_DEAL_CARD_END: 0x4042, // 结束发牌
	
    SERVER_BROADCAST_ZIRANCHUN_PLAYER: 0x4034,   // 广播自然春玩家
    SERVER_BROADCAST_BAOCHUN_START: 0x4036,   // 开始报春
    SERVER_BROADCAST_PLAY_START: 0x4038, // 开始打牌
    SERVER_BROADCAST_REFRESH_CARD: 0x403C,   // 重新刷牌

    SERVER_BROADCAST_PLAY_CARD_START: 0x403E, // 广播玩牌开始
    SERVER_BROADCAST_PLAY_CARD_RESULT: 0x4040, // 广播玩牌结果
    SERVER_BROADCAST_GAME_OVER: 0x4042, // 结束游戏
    SERVER_BROADCAST_BAOCHUN_RESP: 0x4044, // 报春结束
    SERVER_BROADCAST_PROCESS_BAOCHUN_START: 0x4046, // 庄家开始批复报春
    SERVER_BROADCAST_PROCESS_BAOCHUN_RESP: 0x4048, // 庄家批复报春

    // SERVER_BROADCAST_CLEAN_CARDS: 0x5056, // 广播清牌

    // SERVER_BROADCAST_USER_RANK_INFO: 0x405A, // 广播名次
    // SERVER_BROADCAST_SETTLE: 0x4058, // 广播结算
    
    CLIETN_COMMAND_BAOCHUN_REQUEST: 0x4031, //Client请求报春
    CLIETN_COMMAND_PLAY_REQUEST: 0x4033, //出牌/不出
    CLIETN_COMMAND_BANKER_PROCESS_BAOCHUN_REQUEST: 0x4035, //庄家批复报春

    SERVER_BROADCAST_SERVER_ERROR      : 0x4066,    //服务器运行出错告知客户端

    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
        //Client请求报春
		[GJCMDHead.CLIETN_COMMAND_BAOCHUN_REQUEST]: CmdBindingPB(GJPBPackageID.Game, "BaoChunResp", null),
        //Client请求报春
		[GJCMDHead.CLIETN_COMMAND_BANKER_PROCESS_BAOCHUN_REQUEST]: CmdBindingPB(GJPBPackageID.Game, "BankerProcessBaoChunReq", null),
        //请求:Client请求出牌
		[GJCMDHead.CLIETN_COMMAND_PLAY_REQUEST]: CmdBindingPB(GJPBPackageID.Common, "PlayInfo", null),
         [GJCMDHead.ROOM_USER_CHAT_REQ]: CmdBindingPB(null, "onReqCommonUserChat", null),
         [GJCMDHead.ROOM_USER_FACE_REQ]: CmdBindingPB(null, "onReqCommonUserFace", null),
	},
	RESP: {
        /******************* 以下是红十独有消息 *******************************/
        //下发:房间登录成功
		[GJCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: CmdBindingPB(GJPBPackageID.Game, "UserLoginRoomResp", GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		//广播:重连成功
		[GJCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: CmdBindingPB(GJPBPackageID.Game, "UserLoginRoomResp", GJEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),
        //广播用户进入
		[GJCMDHead.SERVER_BROADCAST_LOGIN_USER]: CmdBindingPB(GJPBPackageID.Game, "UserInfo", GJEvent.NET_RECEIVE_GAME_PLAYER_INTO),
       	//开始游戏
		[GJCMDHead.SERVER_BROADCAST_GAME_START]: CmdBindingPB(GJPBPackageID.Game, "GameStartResp", GJEvent.NET_RECEIVE_GAME_START),
		
		
		//定庄
		[GJCMDHead.SERVER_BROADCAST_DECIDE_BANKER]: CmdBindingPB(GJPBPackageID.Game, "DingZhuangResp", GJEvent.NET_RECEIVE_DECIDE_BANKER),
        //广播自然春玩家
		[GJCMDHead.SERVER_BROADCAST_ZIRANCHUN_PLAYER]: CmdBindingPB(GJPBPackageID.Game, "ZiRanChunResp", GJEvent.NET_RECEIVE_ZIRANCHUN_PLAYER),
        //开始报春
		[GJCMDHead.SERVER_BROADCAST_BAOCHUN_START]: CmdBindingPB(GJPBPackageID.Game, "BaoChunStart", GJEvent.NET_RECEIVE_BAOCHUN_START),
        //报春结束
		[GJCMDHead.SERVER_BROADCAST_BAOCHUN_RESP]: CmdBindingPB(GJPBPackageID.Game, "BaoChunResp", GJEvent.NET_RECEIVE_BAOCHUN_RESP),
        //庄家开始批复报春
		[GJCMDHead.SERVER_BROADCAST_PROCESS_BAOCHUN_START]: CmdBindingPB(GJPBPackageID.Game, "BankerProcessBaoChunStart", GJEvent.NET_RECEIVE_PROCESS_BAOCHUN_START),
        //庄家批复报春
		[GJCMDHead.SERVER_BROADCAST_PROCESS_BAOCHUN_RESP]: CmdBindingPB(GJPBPackageID.Game, "BankerProcessBaoChunReq", GJEvent.NET_RECEIVE_PROCESS_BAOCHUN_RESP),
        
        //结束游戏
		[GJCMDHead.SERVER_BROADCAST_GAME_OVER]: CmdBindingPB(GJPBPackageID.Game, "GameOVerResp", GJEvent.NET_RECEIVE_GAME_OVER),
        //广播游戏开始
		[GJCMDHead.SERVER_BROADCAST_PLAY_START]: CmdBindingPB(GJPBPackageID.Game, "PlayStartResp", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START),
        //广播玩牌开始
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_START]: CmdBindingPB(GJPBPackageID.Game, "UserPlayStartResp", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START),
        //广播玩牌结束
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_RESULT]: CmdBindingPB(GJPBPackageID.Common, "PlayInfo", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT),
   		//广播发牌
		[GJCMDHead.SERVER_BROADCAST_DEAL_CARD_INFO]: CmdBindingPB(GJPBPackageID.Game, "DealCardsResp", GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO),
   
	}
}

