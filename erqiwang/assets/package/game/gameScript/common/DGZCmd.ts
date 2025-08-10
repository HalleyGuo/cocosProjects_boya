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
	ROOM_USER_CHAT_REQ: 0x1003, //用户对话
	ROOM_USER_FACE_REQ: 0x1004, //用户表情
	// ////////////////////// 接收命令 //////////////////////
	ROOM_LOGIN_SUCCESS: 0x1007, //房间登录成功 //此指令由个游戏处理
	ROOM_RECONNECT: 0x1009, //重连进入房间
	// ////////////////////////////////////////////// 天梯系统 //////////////////////////////////////////////////////-
	SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分

	/************************以下为二七王私有部分******************************* */
	CLIETN_COMMAND_CALL_SCORE: 0x5001, 	 	                //客户端叫分
	CLIETN_COMMAND_MAIN_COLOR: 0x5007, 	 	                //客户端确定主色
	CLIETN_COMMAND_PLACE_BASE: 0x5010, 	 	                //客户端扣底牌
	CLIENT_COMMAND_OUT_CARD: 0x5020, 	 	                //客户端出牌
	CLIENT_COMMAND_LAST_TURN_INFO: 0x5031, 	 	            //客户端请求上一轮出牌数据


	SERVER_BROADCAST_GAME_START: 0x4003, 	 				//游戏开始
	SERVER_BROADCAST_DEAL_CARDS: 0x4002, 	 	            //开始发牌
	SERVER_BROADCAST_CALL_SCORE: 0x5002, 	 	            //server发送某人叫分回应
	SERVER_BROADCAST_CALL_SCORE_START: 0x5003, 	 	        //server发送轮到谁叫分
	SERVER_BROADCAST_CALL_SCORE_ERROR: 0x5015, 	 	        //叫分错误
	SERVER_BROADCAST_BANKER: 0x5006, 	 	        		//广播庄家
	SERVER_BROADCAST_MAIN_COLOR: 0x5008, 	 	        	//广播主色
	SERVER_BROADCAST_MAIN_COLOR_ERROR: 0x5016, 	 	        //确定花色出错
	SERVER_BROADCAST_PLACE_BASE_START: 0x5009, 	 	        //server广播开始扣底牌
	SERVER_BROADCAST_PLACE_BASE: 0x5011, 	 	            //server广播扣底牌结束
	SERVER_BROADCAST_PLACE_BASE_ERROR: 0x5025, 	 	        //server广播扣底牌错误
	SERVER_BROADCAST_USER_OUT_CARD_START: 0x5021, 	 	    //server广播哪个用户出牌
	SERVER_BROADCAST_USER_OUT_CARD_RESULT: 0x5022, 	 	    //server广播扣底牌结束
	SERVER_BROADCAST_USER_OUT_CARD_ERROR: 0x5023, 	 	    //server广播扣底牌错误
	SERVER_BROADCAST_USER_MAIN_CARDS_INFO: 0x5024, 	 	    //server广播用户有主、无主情况
	SERVER_COMMAND_SETTLEMENTINFO: 0x4009, 	 	            // 结算详情

	SERVER_BROADCAST_LAST_TURN_INFO: 0x5030, 	 	        // server请求上一轮出牌数据
}
/** head命令绑定 */
export const DGZHeadCmdBinding = {
	["WRITE"]: {
		/*******************请求 写 1 ******************** */

		//请求:客户端叫分
		[DGZCMDHead.CLIETN_COMMAND_CALL_SCORE]: HeadCmdBingding(1, DGZPB.Write.onReqCallScore, null),
		//请求:客户端确定主色
		[DGZCMDHead.CLIETN_COMMAND_MAIN_COLOR]: HeadCmdBingding(1, DGZPB.Write.onReqMainColor, null),
		//请求:客户端请求上一轮出牌数据
		[DGZCMDHead.CLIENT_COMMAND_LAST_TURN_INFO]: HeadCmdBingding(1, DGZPB.Write.onReqLastTurnInfo, null),
		//请求：扣底
		[DGZCMDHead.CLIETN_COMMAND_PLACE_BASE]: HeadCmdBingding(1, DGZPB.Write.onReqDoPlaceBase, null),
		//请求:出牌
		[DGZCMDHead.CLIENT_COMMAND_OUT_CARD]: HeadCmdBingding(1, DGZPB.Write.onReqDoOutCard, null),
		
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
		[DGZCMDHead.SERVER_BROADCAST_GAME_START]: HeadCmdBingding(0, DGZPB.Read.onGameStart, DGZEvent.NET_RECEIVE_GAME_START),
		//广播：开始发牌
		[DGZCMDHead.SERVER_BROADCAST_DEAL_CARDS]: HeadCmdBingding(0, DGZPB.Read.onDealCard, DGZEvent.NET_RECEIVE_GAME_DEAL_CARDS),

		//广播：server发送某人叫分回应
		[DGZCMDHead.SERVER_BROADCAST_CALL_SCORE]: HeadCmdBingding(0, DGZPB.Read.onGameCallScore, DGZEvent.NET_RECEIVE_GAME_CALL_SCORE),
		//广播：server发送轮到谁叫分
		[DGZCMDHead.SERVER_BROADCAST_CALL_SCORE_START]: HeadCmdBingding(0, DGZPB.Read.onGameCallScoreStart, DGZEvent.NET_RECEIVE_GAME_CALL_SCORE_START),
		//广播：叫分错误
		[DGZCMDHead.SERVER_BROADCAST_CALL_SCORE_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGameCallScoreError, DGZEvent.NET_RECEIVE_GAME_CALL_SCORE_ERROR),
		//广播：广播庄家
		[DGZCMDHead.SERVER_BROADCAST_BANKER]: HeadCmdBingding(0, DGZPB.Read.onGameConfirmBanker, DGZEvent.NET_RECEIVE_GAME_BANKER),
		//广播: 广播主色
		[DGZCMDHead.SERVER_BROADCAST_MAIN_COLOR]: HeadCmdBingding(0, DGZPB.Read.onGameMainColor, DGZEvent.NET_RECEIVE_GAME_MAIN_COLOR),
		//广播：确定花色出错
		[DGZCMDHead.SERVER_BROADCAST_MAIN_COLOR_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGameMainColorError, DGZEvent.NET_RECEIVE_GAME_MAIN_COLOR_ERROR),
		//广播：server广播开始扣底牌
		[DGZCMDHead.SERVER_BROADCAST_PLACE_BASE_START]: HeadCmdBingding(0, DGZPB.Read.onGamePlaceBaseStart, DGZEvent.NET_RECEIVE_GAME_PLACE_BASE_START),
		//广播：server广播扣底牌错误
		[DGZCMDHead.SERVER_BROADCAST_PLACE_BASE]: HeadCmdBingding(0, DGZPB.Read.onGamePlaceBaseEnd, DGZEvent.NET_RECEIVE_GAME_PLACE_BASE),
		//广播：玩家扣王
		[DGZCMDHead.SERVER_BROADCAST_PLACE_BASE_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerPlaceBaseError, DGZEvent.NET_RECEIVE_GAME_PLACE_BASE_ERROR),
		//广播:server广播哪个用户出牌
		[DGZCMDHead.SERVER_BROADCAST_USER_OUT_CARD_START]: HeadCmdBingding(0, DGZPB.Read.onGameOutCardStart, DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD_START),
		//广播:server广播扣底牌结束
		[DGZCMDHead.SERVER_BROADCAST_USER_OUT_CARD_RESULT]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerOutCards, DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD),
		//广播:出牌错误
		[DGZCMDHead.SERVER_BROADCAST_USER_OUT_CARD_ERROR]: HeadCmdBingding(0, DGZPB.Read.onGamePlayerOutCardsError, DGZEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD_ERROR),
		//广播:server广播用户有主、无主情况
		[DGZCMDHead.SERVER_BROADCAST_USER_MAIN_CARDS_INFO]: HeadCmdBingding(0, DGZPB.Read.onGameUserMainCardsInfo, DGZEvent.NET_RECEIVE_GAME_MAIN_CARDS_INFO),
		//广播:结算详情
		[DGZCMDHead.SERVER_COMMAND_SETTLEMENTINFO]: HeadCmdBingding(0, DGZPB.Read.onGameOver, DGZEvent.NET_RECEIVE_GAME_OVER),
		//广播：server请求上一轮出牌数据
		[DGZCMDHead.SERVER_BROADCAST_LAST_TURN_INFO]: HeadCmdBingding(0, DGZPB.Read.onGameLastTurnInfo, DGZEvent.NET_RECEIVE_LAST_TURN_INFO),
		//广播：比赛规则
		[DGZCMDHead.SERVER_COMMAND_BROADCAST_LADDER_SCORE]: HeadCmdBingding(0, DGZPB.Read.onBroadcastLadderScore, DGZEvent.NET_RECEIVE_LADDER_SCORE_CHANGE),


	}
}

