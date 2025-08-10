/**
 * Name = BHCmd
 * URL = db://assets/package/game/socket/BHCmd.ts
 * Time = Fri May 27 2022 16:45:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * 子游戏命令定义
 */

import { AppEvent } from "../../../base/config/AppEvent";
import { BHEvent } from "./BHEvent";

/** 飞小鸡包名配置 */
export let BHPBPackageID = {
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
export const BHCMDHead = {
	// ////////////////////////////////////////////// 天梯系统 //////////////////////////////////////////////////////-
	SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分
	/************************以下为打滚子私有部分******************************* */
	



	SERVER_COMMAND_USER_TRIBUTE: 0x1059, 	 	            //15.提示进贡方进贡(取消 SERVER_COMMAND_ALLOW_RIOT)
	SERVER_BROADCAST_MATCH_RULE_INFO: 0xB67, 	 	        //37.广播比赛规则信息

	/******************* 以下是够级独有消息 *******************************/
    // response
	SERVER_COMMAND_LOGIN_ROOM_ERR          : 0x1005,   
    SERVER_COMMAND_LOGIN_ROOM_SUCCESS      : 0x1007,
    SERVER_COMMAND_LOGOUT_ROOM_SUCCESS     : 0x1008,
    SERVER_COMMAND_RECONNECT_SUCCESS       : 0x1009,
    SERVER_BROADCAST_LOGIN_USER    : 0x100D,                       //广播用户进入
    SERVER_BROADCAST_LOGOUT_USER   : 0x100E,
    SERVER_BROADCAST_USER_READY    : 0x4001,

    SERVER_BROADCAST_GAME_START             : 0x4030,   //开始游戏
	SERVER_BROADCAST_BANK_CARDS: 0x4034, 	 	//服务器发牌
    SERVER_BROADCAST_REFRESH_CARD      : 0x4036,   //重新刷牌
    SERVER_BROADCAST_BUY_CARD_INFO       : 0x403A,   //买三结果
    SERVER_BROADCAST_ASCEND_START       : 0x4040, //登基开始
    SERVER_BROADCAST_ASCEND_INFO                 : 0x4042, //登基信息
    SERVER_BROADCAST_CHOOSE_GUARD_CARD           : 0x404A, //叫保开始
    SERVER_BROADCAST_GUARD_CARD_INFO             : 0x404C, //保牌信息
    SERVER_BROADCAST_CHOOSE_GUARD_TYPE           : 0x4050,
    SERVER_BROADCAST_GUARD_TYPE_INFO             : 0x4052,
    SERVER_BROADCAST_CHOOSE_REBEL_TYPE           : 0x4054, //-造反开始
    SERVER_BROADCAST_CHOOSE_REBEL_INFO           : 0x4056, //-造反结果
    SERVER_BROADCAST_PLAY_START              :0x4060, // 用户可以的选择，广播给该用户
    SERVER_BROADCAST_PLAY_CARD               :0x4062, // 用户选择的牌，广播给其他用户
    SERVER_BROADCAST_STATUS_MEN              :0x4064, // 广播闷贡
    SERVER_BROADCAST_STATUS_RANK             :0x4065, // 广播玩家名次
    SERVER_BROADCAST_GAME_OVER               :0x4066, // 游戏结束
    SERVER_BROADCAST_RE_GAME                     :0x4070, //流局
    SERVER_BROADCAST_BROADCAST_LUA_ERROR         :0x3105, //公共服务端信息
    SERVER_BROADCAST_SERVER_ERROR                :0x4072, //服务器运行出错告知客户端
    SERVER_BROADCAST_POKER_POWER                 :0x4074, //牌力

	/********************客户端发送消息 *******************************/
	CLIETN_COMMAND_PLAY_REQUEST        : 0x40E1, //出牌/不出
    CLIETN_COMMAND_ASCEND_REQUEST        : 0x40E3, //client登基/让位
    CLIETN_COMMAND_GUARD_CARD_REQUEST   : 0x40E5, //client保牌选择
    CLIETN_COMMAND_GUARD_TYPE_REQUEST       : 0x40E7, //client明保/暗保
    CLIETN_COMMAND_CHOOSE_REBEL_REQUEST    : 0x40E9, //client明反/不反
    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
         [BHCMDHead.ROOM_USER_CHAT_REQ]: CmdBindingPB(null, "onReqCommonUserChat", null),
         [BHCMDHead.ROOM_USER_FACE_REQ]: CmdBindingPB(null, "onReqCommonUserFace", null),
		//请求:Client请求革命或者被革命者出牌
		[BHCMDHead.CLIETN_COMMAND_PLAY_REQUEST]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", null),
		//client登基/让位
		[BHCMDHead.CLIETN_COMMAND_ASCEND_REQUEST]: CmdBindingPB(BHPBPackageID.Game, "AscendInfo", null),
		//client保牌选择
		[BHCMDHead.CLIETN_COMMAND_GUARD_CARD_REQUEST]: CmdBindingPB(BHPBPackageID.Game, "GuardCardInfo", null),
		//client明保/暗保
		[BHCMDHead.CLIETN_COMMAND_GUARD_TYPE_REQUEST]:CmdBindingPB(BHPBPackageID.Game, "GuardTypeInfo", null),
		//client明反/不反
		[BHCMDHead.CLIETN_COMMAND_CHOOSE_REBEL_REQUEST]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", null),
		
	},
	RESP: {
		/*******************返回 读 0 ******************** */
		//下发:房间登录成功
		[BHCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: CmdBindingPB(BHPBPackageID.Common, "RoomInfo", BHEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		//广播:重连成功
		[BHCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: CmdBindingPB(BHPBPackageID.Common, "RoomInfo", BHEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),

		//广播: 游戏 开始发牌
		[BHCMDHead.SERVER_BROADCAST_BANK_CARDS]: CmdBindingPB(BHPBPackageID.Game, "DealCards", BHEvent.NET_RECEIVE_GAME_START_CARDS),
		
		//广播用户进入
		[BHCMDHead.SERVER_BROADCAST_LOGIN_USER]: CmdBindingPB(BHPBPackageID.Common, "UserInfo", BHEvent.NET_RECEIVE_GAME_PLAYER_INTO),
	
		//开始游戏
		[BHCMDHead.SERVER_BROADCAST_GAME_START]: CmdBindingPB(BHPBPackageID.Game, "RoomState", AppEvent.BROADCAST_GAME_START),
		//广播:玩家出牌
		[BHCMDHead.SERVER_BROADCAST_PLAY_CARD]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", BHEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD),
		
		/******************* 以下是够级独有消息 *******************************/
		[BHCMDHead.SERVER_BROADCAST_REFRESH_CARD      ]: CmdBindingPB(BHPBPackageID.Game, "DealCardInfo", BHEvent.NET_RECEIVE_GAME_REFRESH_CARD),   //重新刷牌
		[BHCMDHead.SERVER_BROADCAST_STATUS_MEN        ]: CmdBindingPB(BHPBPackageID.Common, "MenInfo", BHEvent.NET_RECEIVE_GAME_STATUS_MEN),   //广播闷贡
		[BHCMDHead.SERVER_BROADCAST_GAME_OVER         ]: CmdBindingPB(BHPBPackageID.Game, "GameResult", BHEvent.NET_RECEIVE_GAME_GAME_OVER),   //广播游戏结束
		[BHCMDHead.SERVER_BROADCAST_BUY_CARD_INFO         ]: CmdBindingPB(BHPBPackageID.Game, "BuyCardResult", BHEvent.NET_RECEIVE_GAME_BUY_CARD_INFO),   //买三结果
		[BHCMDHead.SERVER_BROADCAST_ASCEND_START         ]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", BHEvent.NET_RECEIVE_GAME_ASCEND_START),   //登基开始
		[BHCMDHead.SERVER_BROADCAST_ASCEND_INFO         ]: CmdBindingPB(BHPBPackageID.Game, "AscendInfo", BHEvent.NET_RECEIVE_GAME_ASCEND_INFO),   //登基信息
		[BHCMDHead.SERVER_BROADCAST_CHOOSE_GUARD_CARD         ]: CmdBindingPB(BHPBPackageID.Game, "ChooseGuardCard", BHEvent.NET_RECEIVE_GAME_CHOOSE_GUARD_CARD),   //叫保开始
		[BHCMDHead.SERVER_BROADCAST_GUARD_CARD_INFO         ]: CmdBindingPB(BHPBPackageID.Game, "GuardCardInfo", BHEvent.NET_RECEIVE_GAME_GUARD_CARD_INFO),   //保牌信息
		[BHCMDHead.SERVER_BROADCAST_CHOOSE_GUARD_TYPE         ]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", BHEvent.NET_RECEIVE_GAME_CHOOSE_GUARD_TYPE),   //选择保子类型
		[BHCMDHead.SERVER_BROADCAST_GUARD_TYPE_INFO         ]: CmdBindingPB(BHPBPackageID.Game, "GuardTypeInfo", BHEvent.NET_RECEIVE_GAME_GUARD_TYPE_INFO),   //造反开始
		[BHCMDHead.SERVER_BROADCAST_CHOOSE_REBEL_TYPE         ]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", BHEvent.NET_RECEIVE_GAME_CHOOSE_REBEL_TYPE),   //造反结果
		[BHCMDHead.SERVER_BROADCAST_CHOOSE_REBEL_INFO         ]: CmdBindingPB(BHPBPackageID.Game, "RebelTypeInfo", BHEvent.NET_RECEIVE_GAME_CHOOSE_REBEL_INFO),   //造反开始
		[BHCMDHead.SERVER_BROADCAST_PLAY_START         ]: CmdBindingPB(BHPBPackageID.Common, "PlayInfo", BHEvent.NET_RECEIVE_GAME_USER_PLAY_START),   //造反结果
		[BHCMDHead.SERVER_BROADCAST_STATUS_RANK         ]: CmdBindingPB(BHPBPackageID.Common, "RankInfo", BHEvent.NET_RECEIVE_GAME_STATUS_RANK),   //广播玩家名次
		[BHCMDHead.SERVER_BROADCAST_RE_GAME         ]: CmdBindingPB(BHPBPackageID.Game, "RoomState", BHEvent.NET_RECEIVE_GAME_RE_GAME),   //流局
		[BHCMDHead.SERVER_BROADCAST_BROADCAST_LUA_ERROR         ]: CmdBindingPB(BHPBPackageID.Game, "LuaError", BHEvent.NET_RECEIVE_GAME_LUA_ERROR),   //公共服务端信息
		[BHCMDHead.SERVER_BROADCAST_SERVER_ERROR         ]: CmdBindingPB(BHPBPackageID.Game, "RoomState", BHEvent.NET_RECEIVE_GAME_SERVER_ERROR),   //服务器运行出错告知客户端
		[BHCMDHead.SERVER_BROADCAST_POKER_POWER         ]: CmdBindingPB(BHPBPackageID.Game, "PokerPowerInfo", BHEvent.NET_RECEIVE_GAME_POKER_POWER),   //牌力


	}
}

