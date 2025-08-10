/**
 * Name = DgzCmd
 * URL = db://assets/package/game/socket/DgzCmd.ts
 * Time = Fri May 27 2022 16:45:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * 子游戏命令定义
 */

import { DGZPB } from "../core/DGZPB"
import { DGZEvent } from "./DGZEvent"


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
export const DGZCMDHead = {

	// ROOM_SEND_JOIN_GAME: 0x113,                        //请求加入游戏

	// ROOM_SEND_LOGIN: 0x1001,                           //登录房间
	//ROOM_SEND_LOGOUT: 0x1002,                             //退出房间
	// USER_READY_REQUEST: 0x2001,                           //用户请求准备
	// ROOM_LOGIN_GAME_ONE_KEY: 0x119,                    //一条指令登录，省去了118,210,1001
	// // REQUEST_ROOMLEVEL 											: 0x0051, //请求房间等级
	// CLIENT_COMMAND_REQUEST_AI: 0x2005,                    //用户托管或取消托管
	// CLIENT_COMMAND_VIPKICK: 0x1023,                    //VIP踢人
	// ROOM_REQUEST_RECONNECT: 0x2127,                    //请求重连
	ROOM_USER_CHAT_REQ: 0x1003, //用户对话
	ROOM_USER_FACE_REQ: 0x1004, //用户表情
	// CLIENT_COMMAND_LOGOUT_IN_GAME: 0x1039,                //玩家请求退出(游戏中)
	// CLIENT_COMMAND_CHANGE_TABLE: 0x1028,                  //请求换桌
	// ROOM_USER_INVITE: 0x1090,                         //用户普通房间内邀请登录房间



	// ////////////////////// 接收命令 //////////////////////
	// RESPONSE_JOIN_GAME_RESPONSE: 0x210,                     //请求加入游戏回复
	// ROOM_LOGIN_ERR: 0x1005, //登录房间失败
	ROOM_LOGIN_SUCCESS: 0x1007, //房间登录成功 //此指令由个游戏处理
	ROOM_RECONNECT: 0x1009, //重连进入房间
	// SERVER_COMMAND_LOGOUT_INGAME_RSP: 0x1062,       //Server回应退出请求(游戏中退出)
	// ROOM_LOGOUT_SUCCESS: 0x1008, //退出房间成功
	// SERVER_BROADCAST_STOP_GAME_IN_PLAY: 0x4016, //广播游戏强制结束（游戏中有玩家退出）
	// SERVER_BROADCAST_PLAYER_LOGOUT: 0x100E,              //广播用户退出
	// SERVER_BROADCAST_PLAYER_LOGIN: 0x100D,               //广播用户进入
	// SERVER_COMMAND_CHANGE_TABLE_ERR: 0x1029, //请求换桌失败
	// SERVER_BROADCAST_PLAYER_READY: 0x4001,               //广播玩家准备
	// SERVER_BROADCAST_PLAYER_AI: 0x4007,                  //广播用户托管
	// ROOM_USER_CHAT_RESP: 0x1003, //用户对话
	// ROOM_USER_FACE_RESP: 0x1004, //用户表情
	// // RESPONE_ROOMLEVEL 											: 0x0052, //请求房间等级回复
	// ROOM_UP_LEVEL: 0x2203, //房间等级变化
	// SERVER_BROADCAST_TASK_GAME: 0x600A, //广播牌局任务
	// SERVER_BROADCAST_TASK_COMPLETE: 0x6017, //广播完成的任务

	// ROOM_SERVER_UPDATE_KICK: 0x9001, //server升级踢人
	// ROOM_BROADCAST_ROOM_INFO: 0x212,  //server向客户端发送房间信息
	// ROOM_SERVER_RESPONSE_TABLE_INFO: 0x214,  //server返回桌子信息

	// ////////////////////////////////////////////////////////////////////////////////////////////////////////////-
	// CLIENT_COMMAND_JIFEN_ROOM_KICK_USER: 0x7025,// 客户端命令字熟人积分房房主T人
	// SERVER_COMMAND_BROAD_JIFEN_ROOM_KICK_USER: 0x7026, // 熟人积分房广播玩家被房主T出
	// SERVER_COMMAND_JIFEN_ROOM_SENDTO_BEKICKED_USER: 0x7027, // 熟人积分房告知被T者被谁T了
	// CLIENT_APPLY_JIFEN_ROOM_CHANGE_SEAT: 0x7031,//积分房客户端发起换位置
	// SERVER_BROADCAST_JIFEN_ROOM_CHANGE_SEAT_APPLY: 0x7032,//积分房客户端收到换座请求
	// CLIENT_REPLY_JIFEN_ROOM_CHANGE_SEAT: 0x7033,//积分房客户端回复是否同意换座
	// SERVER_BROADCAST_JIFEN_ROOM_CHANGE_SEAT_RESULT: 0x7034,//server广播最终换座结果
	// CLIENT_COMMAND_JIFEN_ROOM_CONTINUE_PLAY: 0x7037,//积分房再来一轮
	// SERVER_BROADCAST_JIFEN_ROOM_CONTINUE_PLAY: 0x7038,//积分房再来一轮
	// SERVER_BROADCAST_JIFEN_ROOM_MASTER: 0x7040,//广播房主
	// SERVER_BROADCAST_JIFEN_ROOM_CANCLE_READY: 0x7043,//熟人积分房等待再开一轮过程中，玩家在成为房主前已准备，在他变为房主后准备状态取消
	// SERVER_BROADCAST_JIFEN_RECORD_INFO: 0x8001,//广播积分房记录信息
	// ////////////////////////////////////////////////////////////////////////////////////////////////////////////-
	// CLIENT_COMMAND_JIFEN_DISMISS_OPT: 0x7045,//客户端发送解散操作：1：请求解散，2：同意解散，3：拒绝解散
	// SERVER_BROADCAST_JIFEN_DISMISS_OPT: 0x7046,//server广播解散操作
	// SERVER_BROADCAST_JIFEN_USER_OFFLINE_STATUS: 0x7047,//server广播玩家是否离线
	// SERVER_SEND_FRIEND_JIFEN_TABLE_INFO: 0x7048, // 私人房配置开关

	// SERVER_BROADCAST_JIFEN_DISMISS: 0x80A2, // 广播解散
	// SERVER_BROADCAST_DISMISS_GAME: 0x80A3, // 广播解散房间
	// ////////////////////////////////////////////////////////////////////////////////////////////////////////////-
	// SERVER_BROADCAST_REFEREE_ROOMINFO: 0x8101,//server广播裁判房间信息
	// SERVER_COMMAND_REFEREE_ALLUSER_READY_STATUS: 0x8102,//server通知裁判所有玩家是否都已准备
	// SERVER_COMMAND_REFEREE_USER_HANDCARD: 0x8103,//server通知裁判玩家的手牌(命令字与字段信息统一，由子游戏发)
	// CLIENT_COMMAND_REFEREE_REQUEST_OPT: 0x8104,//裁判请求操作
	// SERVER_BROADCAST_REFEREE_OPT: 0x8105,//server广播裁判操作
	// SERVER_COMMAND_REFEREE_RCCONNECT: 0x8106,//裁判重连成功（命令字统一，由子游戏发，字段同0x1009）
	// SERVER_COMMAND_REFEREE_LOGIN_SUCCESS: 0x8107,//裁判登录成功（命令字统一，由子游戏发，字段同0x1007）
	// ////////////////////////////////////////////// 天梯系统 //////////////////////////////////////////////////////-
	SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分
	// SERVER_COMMAND_READY_INFO: 0x80B2,//server通知准备相关信息：准备倒计时

	/************************以下为打滚子私有部分******************************* */
	SERVER_BROADCAST_BANK_CARDS: 0x4002, 	 	//1.游戏开始(发牌)
	CLIENT_COMMAND_DEAL_FINISH: 0x1031, 	 	//2.发牌完成(提示Server进行下一动作) 空包 仅仅进行提示
	SERVER_COMMAND_AUTO_ROB_MAIN: 0x1051, 	 	//3.系统抢亮(无人抢庄或抢主时)
	CLIENT_COMMAND_HOG: 0x1032, 	 	        //4.玩家抢庄
	SERVER_BROADCAST_HOG_SUC: 0x4011, 	 	    //5.广播玩家抢庄成功(提供庄家和花色信息)
	SERVER_COMMAND_HOG_ERR: 0x1052, 	 	    //6.枪庄失败
	CLIENT_COMMAND_ROB_MAIN: 0x1035, 	 	    //7.玩家抢主(加固)或反主
	SERVER_BROADCAST_ROB_MAIN_SUC: 0x4013, 	 	//8.广播玩家抢主成功
	SERVER_COMMAND_ROB_MAIN_ERR: 0x1057, 	 	//9.抢主或反主失败
	SERVER_BROADCAST_CONTROL_PLACE_KING: 0x4014, 	 	    //10.Server控制扣王进（暂时不用）
	SERVER_BROADCAST_CONTROL_PLACE_KING_NEW: 0x4017, 	 	// 10.1 Server控制扣王进度 新版本
	CLIENT_COMMAND_CONTROL_PLACE_KING: 0x1037, 	 	        //11.客户端改变扣王进度
	CLIENT_COMMAND_PLACE_KING: 0x1038, 	 	                //12.玩家扣王
	CLIENT_COMMAND_PLACE_KING_NEW: 0x1040,  	 	        //12.1.玩家扣王(new)
	SERVER_BROADCAST_PLACE_KING: 0x4015, 	 	            //13.广播玩家扣王
	SERVER_COMMAND_PLACE_KING_ERROR: 0x1058, 	 	        //14.扣王错误
	// SERVER_COMMAND_ALLOW_RIOT			: 0x1057, 	 	//15.提示进贡方可以暴动 	 	// 修改协议
	CLIENT_COMMAND_CHOOSE_RIOT: 0x1036, 	 	            //16.进贡方选择暴动（缺省值为不选择暴动）
	SERVER_COMMAND_RIOT_SUC: 0x1060, 	 	                //免除暴动成功(目前仅使用与免除进贡的情况)
	CLIENT_COMMAND_TRIBUTE: 0x1033, 	 	                //17.进贡方进贡及受贡方返回相同数目的牌
	SERVER_COMMAND_TRIBUTE: 0x1053, 	 	                //18.响应玩家进贡(兼容受贡方返回相同数目的牌)
	SERVER_COMMAND_TRIBUTE_ERR: 0x1054, 	 	            //19.进贡出错
	SERVER_BROADCAST_REAL_START: 0x4003, 	 	            //广播真正开始，也就是可以开始出牌
	CLIENT_COMMAND_OUT_CARD: 0x2002, 	 	                //20.玩家出牌
	SERVER_BROADCAST_USER_OUT_CARD: 0x4004, 	 	        //21.广播玩家出牌
	SERVER_COMMAND_OUT_CARD_ERROR: 0x3004, 	 	            //22.出牌错误
	SERVER_BROADCAST_USER_SCORE: 0x400a, 	 	            //23.广播用户得分(非0时 非结算)
	SERVER_BROADCAST_STOP_ROUND: 0x4009,                    //24.一局游戏结束(广播)
	CLIETN_COMMAND_PLACE_BASE: 0x1034, 	 	                //25.玩家扣底
	SERVER_COMMAND_PLACE_BASE: 0x1055, 	 	                //26.广播玩家扣底完成(为兼容超时系统自动扣底)
	SERVER_COMMAND_PLACE_BASE_ERROR: 0x1056, 	 	        //27.扣底错误
	SERVER_BROADCAST_STAGE_INFO: 0x4012, 	 	            //29.广播阶段信息(客户端根据阶段信息执行不同的操作 只发开始)
	SERVER_COMMAND_SETTLEMENTINFO: 0x1063, 	 	            // 结算详情

	SERVER_COMMAND_USER_TRIBUTE: 0x1059, 	 	            //15.提示进贡方进贡(取消 SERVER_COMMAND_ALLOW_RIOT)
	SERVER_COMMAND_EAT_GONG: 0x1061, 	 	                //32.通知吃贡者返回相同数目的牌
	CLIENT_COMMAND_PARTNER_CHANGE_MAIN: 0x1041, 	 	    // 客户端请求对家改主，用于对家播放动画
	CLIENT_COMMAND_OUT_CARD_SHUAIPAI: 0x2003, 	 	        //玩家甩牌

	SERVER_BROADCAST_MATCH_RULE_INFO: 0xB67, 	 	        //37.广播比赛规则信息

}
/** head命令绑定 */
export const DGZHeadCmdBinding = {
	["WRITE"]: {
		/*******************请求 写 1 ******************** */

		//请求:发牌完成(提示Server进行下一动作) 空包 仅仅进行提示
		[DGZCMDHead.CLIENT_COMMAND_DEAL_FINISH]: HeadCmdBingding(1, DGZPB.Write.onReqFaPaiFinish, null),
		//请求:玩家抢庄/亮
		[DGZCMDHead.CLIENT_COMMAND_HOG]: HeadCmdBingding(1, DGZPB.Write.onReqDoBanker, null),
		//请求:玩家抢主(加固)或反主
		[DGZCMDHead.CLIENT_COMMAND_ROB_MAIN]: HeadCmdBingding(1, DGZPB.Write.onReqDoRobMain, null),
		//请求:玩家请求对家改主
		[DGZCMDHead.CLIENT_COMMAND_PARTNER_CHANGE_MAIN]: HeadCmdBingding(1, DGZPB.Write.onReqDoChangeRobMain, null),
		//请求:玩家改变扣王进度
		[DGZCMDHead.CLIENT_COMMAND_CONTROL_PLACE_KING]: HeadCmdBingding(1, DGZPB.Write.onReqReminderPlaceKing, null),
		//请求：扣底
		[DGZCMDHead.CLIETN_COMMAND_PLACE_BASE]: HeadCmdBingding(1, DGZPB.Write.onReqDoPlaceBase, null),
		//请求：扣王
		[DGZCMDHead.CLIENT_COMMAND_PLACE_KING_NEW]: HeadCmdBingding(1, DGZPB.Write.onReqDoPlaceKing, null),
		//请求:出牌
		[DGZCMDHead.CLIENT_COMMAND_OUT_CARD]: HeadCmdBingding(1, DGZPB.Write.onReqDoOutCard, null),
		//请求：甩牌
		[DGZCMDHead.CLIENT_COMMAND_OUT_CARD_SHUAIPAI]: HeadCmdBingding(1, DGZPB.Write.onReqDoShuaiCard, null),
		//请求:进贡/吃贡
		[DGZCMDHead.CLIENT_COMMAND_TRIBUTE]: HeadCmdBingding(1, DGZPB.Write.onReqDoTribute, null),

		//请求:表情
		[DGZCMDHead.ROOM_USER_FACE_REQ]: HeadCmdBingding(1, DGZPB.Write.onReqCommonUserFace, null),
		//请求:聊天
		[DGZCMDHead.ROOM_USER_CHAT_REQ]: HeadCmdBingding(1, DGZPB.Write.onReqCommonUserChat, null),

	},
	["READE"]: {
		/*******************返回 读 0 ******************** */
		//下发:房间登录成功
		[DGZCMDHead.ROOM_LOGIN_SUCCESS]: HeadCmdBingding(0, DGZPB.Read.onCommRoomLoginSuccess, DGZEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		//广播:重连成功
		[DGZCMDHead.ROOM_RECONNECT]: HeadCmdBingding(0, DGZPB.Read.onRoomReconnectSuccess, DGZEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),

		//广播: 游戏 开始发牌
		[DGZCMDHead.SERVER_BROADCAST_BANK_CARDS]: HeadCmdBingding(0, DGZPB.Read.onGameStartCards, DGZEvent.NET_RECEIVE_GAME_START_CARDS),
		//广播：系统抢亮(无人抢庄或抢主时)
		[DGZCMDHead.SERVER_COMMAND_AUTO_ROB_MAIN]: HeadCmdBingding(0, DGZPB.Read.onGameAutoRobMain, DGZEvent.NET_RECEIVE_GAME_AUTO_ROB_MAIN),

		//广播：玩家抢庄成功(提供庄家和花色信息)
		[DGZCMDHead.SERVER_BROADCAST_HOG_SUC]: HeadCmdBingding(0, DGZPB.Read.onGameDoBankerSuccess, DGZEvent.NET_RECEIVE_GAME_DO_BANK_SUCCESS),
		//广播：玩家抢庄失败
		[DGZCMDHead.SERVER_COMMAND_HOG_ERR]: HeadCmdBingding(0, DGZPB.Read.onGameDoBankerFail, null),
		//广播：玩家抢主成功
		[DGZCMDHead.SERVER_BROADCAST_ROB_MAIN_SUC]: HeadCmdBingding(0, DGZPB.Read.onGameDoRobMainSuccess, DGZEvent.NET_RECEIVE_GAME_DO_ROB_MAIN_SUCCESS),
		//广播：玩家抢主或反主失败
		[DGZCMDHead.SERVER_COMMAND_ROB_MAIN_ERR]: HeadCmdBingding(0, DGZPB.Read.onGameDoRobMainFail, null),
		//广播: 玩家请求了对家改主
		[DGZCMDHead.CLIENT_COMMAND_PARTNER_CHANGE_MAIN]: HeadCmdBingding(0, DGZPB.Read.onGameDoRobMainChange, DGZEvent.NET_RECEIVE_GAME_DO_ROB_MAIN_CHANGE),
		//广播：扣底完成(为兼容超时系统自动扣底)
		[DGZCMDHead.SERVER_COMMAND_PLACE_BASE]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerPlaceBase, DGZEvent.NET_RECEIVE_GAME_PLAYER_PLACE_BASE),
		//广播：扣底错误
		[DGZCMDHead.SERVER_COMMAND_PLACE_BASE_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGamePlaceBaseError, DGZEvent.NET_RECEIVE_GAME_PLAYER_PLACE_BASE_ERROR),

		//广播：扣王进度
		[DGZCMDHead.SERVER_BROADCAST_CONTROL_PLACE_KING_NEW]: HeadCmdBingding(0, DGZPB.Read.onGameCtrlPlaceKing, DGZEvent.NET_RECEIVE_GAME_CTRL_PLACE_KING),
		//广播：玩家扣王
		[DGZCMDHead.SERVER_BROADCAST_PLACE_KING]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerPlaceKing, DGZEvent.NET_RECEIVE_GAME_PLAYER_PLACE_KING),
		//广播：扣王错误
		[DGZCMDHead.SERVER_COMMAND_PLACE_KING_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGamePlaceKingError, DGZEvent.NET_RECEIVE_GAME_PLACE_KING_ERROR),

		//广播:提示进贡方进贡
		[DGZCMDHead.SERVER_COMMAND_USER_TRIBUTE]: HeadCmdBingding(0, DGZPB.Read.onGameToastTribute, DGZEvent.NET_RECEIVE_GAME_TOAST_TRIBUTE),
		//广播:提醒吃贡方返回相同数量的牌
		[DGZCMDHead.SERVER_COMMAND_EAT_GONG]: HeadCmdBingding(0, DGZPB.Read.onGameToastTributeReturn, DGZEvent.NET_RECEIVE_GAME_TOAST_TRIBUTE_RETURN),
		//广播:玩家进贡/吃贡/超时通知
		[DGZCMDHead.SERVER_COMMAND_TRIBUTE]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerTribute, DGZEvent.NET_RECEIVE_GAME_PLAYER_TRIBUTE),
		//广播:进贡错误
		[DGZCMDHead.SERVER_COMMAND_TRIBUTE_ERR]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerTributeError, DGZEvent.NET_RECEIVE_GAME_PLAYER_TRIBUTE_ERROR),
		//广播:进贡方选择暴动
		[DGZCMDHead.SERVER_COMMAND_RIOT_SUC]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerRioTributeSuc, DGZEvent.NET_RECEIVE_GAME_PLAYER_RIOTRIBUTE_SUCCESS),

		//广播：阶段信息(客户端根据阶段信息执行不同的操作 只发开始)
		[DGZCMDHead.SERVER_BROADCAST_STAGE_INFO]: HeadCmdBingding(0, DGZPB.Read.onGameStateInfo, DGZEvent.NET_RECEIVE_GAME_STATE_INFO),
		//广播:真正的开始 可以出牌了
		[DGZCMDHead.SERVER_BROADCAST_REAL_START]: HeadCmdBingding(0, DGZPB.Read.onGameRealStart, DGZEvent.NET_RECEIVE_GAME_REAL_START),
		//广播:玩家出牌
		[DGZCMDHead.SERVER_BROADCAST_USER_OUT_CARD]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerOutCards, DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD),
		//广播:出牌错误
		[DGZCMDHead.SERVER_COMMAND_OUT_CARD_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerOutCardsError, DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD_ERROR),
		//广播:游戏得分
		[DGZCMDHead.SERVER_BROADCAST_USER_SCORE]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerScore, DGZEvent.NET_RECEIVE_GAME_PLAYER_SCORE),
		//广播:一局游戏结束
		[DGZCMDHead.SERVER_BROADCAST_STOP_ROUND]: HeadCmdBingding(0, DGZPB.Read.onGameOverRound, DGZEvent.NET_RECEIVE_GAME_OVER_ROUND),
		//广播:结算详情
		[DGZCMDHead.SERVER_COMMAND_SETTLEMENTINFO]: HeadCmdBingding(0, DGZPB.Read.onGameClearData, DGZEvent.NET_RECEIVE_GAME_CLEAR_DATA),
		//广播：比赛规则
		[DGZCMDHead.SERVER_BROADCAST_MATCH_RULE_INFO]: HeadCmdBingding(0, DGZPB.Read.onGameRule, DGZEvent.NET_RECEIVE_GAME_RULE),
		//广播：比赛规则
		[DGZCMDHead.SERVER_COMMAND_BROADCAST_LADDER_SCORE]: HeadCmdBingding(0, DGZPB.Read.onBroadcastLadderScore, DGZEvent.NET_RECEIVE_LADDER_SCORE_CHANGE),


	}
}

