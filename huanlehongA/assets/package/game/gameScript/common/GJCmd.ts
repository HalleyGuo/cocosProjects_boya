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

    SERVER_BROADCAST_START_STAGE_INFO: 0x4036, // 广播阶段
    SERVER_BROADCAST_SYNC_DATA: 0x4034, // 广播数据
    SERVER_BROADCAST_SYNC_CARDS: 0x4038, // 广播手牌

    SERVER_BROADCAST_GAME_START: 0x4030, // 开始游戏
    SERVER_BROADCAST_GAME_OVER: 0x4032, // 结束游戏
    SERVER_BROADCAST_DEALCARD_END_GAME_OVER: 0x4210, // 发完牌游戏结束

    SERVER_BROADCAST_DEAL_CARD_INFO: 0x4040, // 开始发牌
    // SERVER_BROADCAST_DEAL_CARD_END: 0x4042, // 结束发牌

    SERVER_BROADCAST_PLAY_CARD_START: 0x4044, // 广播玩牌开始
    SERVER_BROADCAST_PLAY_CARD_RESULT: 0x4046, // 广播玩牌结果

    SERVER_BROADCAST_LIANG_PAI_START: 0x5006, // 广播亮牌开始
    SERVER_BROADCAST_LIANG_PAI_RESULT: 0x5008, // 广播亮牌结果
    SERVER_BROADCAST_LIANG_PAI_END: 0x5010, // 广播亮牌结束
    SERVER_BROADCAST_FIRST_PLAY: 0x5042, // 首出动画

    SERVER_BROADCAST_USER_PLAY_CARD_SCORE: 0X405c,  // 打牌过程中产生的得分数据

	SERVER_BROADCAST_BASE_CHIP_TIMES: 0x4060, // 底注倍数

    // SERVER_BROADCAST_CLEAN_CARDS: 0x5056, // 广播清牌

    SERVER_BROADCAST_USER_RANK_INFO: 0x405A, // 广播名次
    SERVER_BROADCAST_SETTLE: 0x4058, // 广播结算

    CLIETN_COMMAND_LIANGPAI_CHOICE: 0x4051,    //亮牌选择
    CLIETN_COMMAND_LIANG_PAI_REQUEST: 0x5003, // 亮牌数据提交
    CLIETN_COMMAND_PLAY_REQUEST: 0x4045, //出牌/不出

	// // ////////////////////////////////////////////// 天梯系统 //////////////////////////////////////////////////////-
	// SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分
	// /************************以下为打滚子私有部分******************************* */
	



	// SERVER_COMMAND_USER_TRIBUTE: 0x1059, 	 	            //15.提示进贡方进贡(取消 SERVER_COMMAND_ALLOW_RIOT)
	// SERVER_BROADCAST_MATCH_RULE_INFO: 0xB67, 	 	        //37.广播比赛规则信息

	// /******************* 以下是够级独有消息 *******************************/
    // // response
	// SERVER_COMMAND_LOGIN_ROOM_ERR          : 0x1005,   
    // SERVER_COMMAND_LOGIN_ROOM_SUCCESS      : 0x1007,
    // SERVER_COMMAND_LOGOUT_ROOM_SUCCESS     : 0x1008,
    // SERVER_COMMAND_RECONNECT_SUCCESS       : 0x1009,
    // SERVER_BROADCAST_LOGIN_USER    : 0x100D,                       //广播用户进入
    // SERVER_BROADCAST_LOGOUT_USER   : 0x100E,
    // SERVER_BROADCAST_USER_READY    : 0x4001,
    // SERVER_BROADCAST_GAME_START             : 0x4030,   //开始游戏
    // SERVER_BROADCAST_PLAY_START             : 0x4032,   //开始打牌
	// SERVER_BROADCAST_BANK_CARDS: 0x4034, 	 	//1.游戏开始(发牌)
	// SERVER_BROADCAST_USER_PLAY_CARD          : 0x40E2,   //广播玩家出牌
    // SERVER_COMMAND_XUAN_CHOICE: 0x40E6,   //宣点结果，出错才返回
    // SERVER_BROADCAST_REVO_CHOICE: 0x40E4,   //广播革命者或被革命者选择
    // SERVER_COMMAND_BUY_4_CHOICE      : 0x40E8, //买4选择
    // SERVER_COMMAND_RTN_TRIBUTE_RESULT: 0x40EA,   // 通知返贡
    // // SERVER_COMMAND_USER_PLAY_CARD    : 0x40E2,   //广播玩家出牌
    // SERVER_COMMAND_SHAO_CHOICE: 0x40EC,   //玩家烧牌选择
	
    // SERVER_BROADCAST_REFRESH_CARD      : 0x4036,   //重新刷牌

    // SERVER_BROADCAST_START_XUAN        : 0x4038,   //广播宣点开始
    // SERVER_BROADCAST_STATUS_XUAN       : 0x403A,   //宣点结果
    
    // SERVER_BROADCAST_START_REVO        : 0x403C,   //广播用户革命开始  
    // SERVER_BROADCAST_REVO_RESULT       : 0x403E,   //广播革命结果

    // SERVER_BROADCAST_USER_PLAY_START   : 0x4040,   //广播现在该哪个用户出牌

    // SERVER_BROADCAST_START_SHAO        : 0x4042,   //广播哪些玩家可以烧牌
    // SERVER_BROADCAST_STATUS_SHAO       : 0x4044,   //广播烧贡

    // SERVER_BROADCAST_STATUS_DIAN       : 0x4046,   //广播点贡
    // SERVER_BROADCAST_STATUS_LA         : 0x4048,   //广播拉贡
    // SERVER_BROADCAST_STATUS_MEN        : 0x404A,   //广播闷贡

    // SERVER_BROADCAST_GAME_OVER         : 0x404C,   //广播游戏结束
    // SERVER_BROADCAST_STATUS_LEFT4      : 0x404E,   //广播四户乱缠

    // SERVER_BROADCAST_BUY_3_RESULT      : 0x4050,   //广播买三结果
    // SERVER_BROADCAST_BUY_4_START       : 0x4052,   //通知玩家买4的消息
    // SERVER_BROADCAST_BUY_4_RESULT      : 0x4054,   //广播买四结果
    
    // SERVER_BROADCAST_PAY_TRIBUTE_RESULT: 0x4056,   // 广播进贡 
    // SERVER_BROADCAST_RTN_TRIBUTE_START : 0x4058,   // 通知返贡

    // SERVER_BROADCAST_RE_GAME           : 0x405A,   //流局

    // SERVER_BROADCAST_ANTI_TRIBUTE      : 0x405C,   //广播抗贡
	

    // SERVER_BROADCAST_CONT_INFO         : 0x405E,   // 广播连打数据
    // SERVER_BROADCAST_CONT_EXIT         : 0x4060,   // 广播连打退出惩罚
    // SERVER_BROADCAST_CONT_BANKRUPT     : 0x4062,   // 广播连打破产
    // // SERVER_BROADCAST_SHARE_INFO        : 0x4064,   // 新的分享信息
	
    SERVER_BROADCAST_SERVER_ERROR      : 0x4066,    //服务器运行出错告知客户端

	/********************客户端发送消息 *******************************/
	// CLIETN_COMMAND_PLAY_REQUEST        : 0x40E1, //出牌/不出
    // CLIETN_COMMAND_REVO_REQUEST        : 0x40E3, //Client请求革命或者被革命者出牌
    // CLIETN_COMMAND_XUAN_DIAN_REQUEST   : 0x40E5, //client通知server用户宣点选择
    // CLIETN_COMMAND_BUY_4_REQUEST       : 0x40E7, //前端通知买4选择
    // CLIETN_COMMAND_RTN_CARD_REQUEST    : 0x40E9, // 前端通知反贡的牌
    // CLIETN_COMMAND_SHAO_REQUEST        : 0x40EB, // 请求烧牌
    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
        //请求:Client请求亮牌
		[GJCMDHead.CLIETN_COMMAND_LIANG_PAI_REQUEST]: CmdBindingPB(GJPBPackageID.Common, "LiangPaiMsg", null),
        //请求:Client请求亮牌
		[GJCMDHead.CLIETN_COMMAND_LIANGPAI_CHOICE]: CmdBindingPB(GJPBPackageID.Common, "PlayCardResult", null),
        //请求:Client请求出牌
		[GJCMDHead.CLIETN_COMMAND_PLAY_REQUEST]: CmdBindingPB(GJPBPackageID.Common, "PlayCardResult", null),
         [GJCMDHead.ROOM_USER_CHAT_REQ]: CmdBindingPB(null, "onReqCommonUserChat", null),
         [GJCMDHead.ROOM_USER_FACE_REQ]: CmdBindingPB(null, "onReqCommonUserFace", null),
		// //请求:Client请求革命或者被革命者出牌
		// [GJCMDHead.CLIETN_COMMAND_PLAY_REQUEST]: CmdBindingPB(GJPBPackageID.Common, "PlayInfo", null),
		// //请求:Client请求革命或者被革命者出牌
		// [GJCMDHead.CLIETN_COMMAND_REVO_REQUEST]: CmdBindingPB(GJPBPackageID.Game, "RevoRequest", null),
		// //请求:client通知server用户宣点选择
		// [GJCMDHead.CLIETN_COMMAND_XUAN_DIAN_REQUEST]: CmdBindingPB(GJPBPackageID.Game, "CommonRequest", null),
		// //请求:玩家请求买4
		// [GJCMDHead.CLIETN_COMMAND_BUY_4_REQUEST]:CmdBindingPB(GJPBPackageID.Game, "CommonRequest", null),
		// //请求:玩家请求抵制贡牌
		// [GJCMDHead.CLIETN_COMMAND_RTN_CARD_REQUEST]: CmdBindingPB(GJPBPackageID.Game, "RtnTributeInfo", null),
		// //请求:玩家请求烧牌
		// [GJCMDHead.CLIETN_COMMAND_SHAO_REQUEST]: CmdBindingPB(GJPBPackageID.Game, "ShaoRequest", null),

	},
	RESP: {
        /******************* 以下是红十独有消息 *******************************/
        //下发:房间登录成功
		[GJCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: CmdBindingPB(GJPBPackageID.Common, "LoginInfo", GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		//广播:重连成功
		[GJCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: CmdBindingPB(GJPBPackageID.Common, "BlankMsg", GJEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),
        //广播用户进入
		[GJCMDHead.SERVER_BROADCAST_LOGIN_USER]: CmdBindingPB(GJPBPackageID.Common, "UserInfo", GJEvent.NET_RECEIVE_GAME_PLAYER_INTO),
        //广播阶段
		[GJCMDHead.SERVER_BROADCAST_START_STAGE_INFO]: CmdBindingPB(GJPBPackageID.Common, "StartStageInfo", GJEvent.NET_RECEIVE_GAME_START_STAGE_INFO),
        //广播数据
		[GJCMDHead.SERVER_BROADCAST_SYNC_DATA]: CmdBindingPB(GJPBPackageID.Common, "SyncData", GJEvent.NET_RECEIVE_GAME_SYNC_DATA),
        //广播手牌
		[GJCMDHead.SERVER_BROADCAST_SYNC_CARDS]: CmdBindingPB(GJPBPackageID.Common, "UserCardInfo", GJEvent.NET_RECEIVE_GAME_SYNC_CARDS),
        //开始游戏
		[GJCMDHead.SERVER_BROADCAST_GAME_START]: CmdBindingPB(GJPBPackageID.Common, "GameStart", GJEvent.NET_RECEIVE_GAME_START),
        //结束游戏
		[GJCMDHead.SERVER_BROADCAST_GAME_OVER]: CmdBindingPB(GJPBPackageID.Common, "BlankMsg", GJEvent.NET_RECEIVE_GAME_OVER),
        //发完牌游戏结束
		[GJCMDHead.SERVER_BROADCAST_DEALCARD_END_GAME_OVER]: CmdBindingPB(GJPBPackageID.Common, "DirectGameOverInfo", GJEvent.NET_RECEIVE_GAME_DEAL_CARD_END_GAME_OVER),
        //开始发牌
		[GJCMDHead.SERVER_BROADCAST_DEAL_CARD_INFO]: CmdBindingPB(GJPBPackageID.Common, "DealCardInfo", GJEvent.NET_RECEIVE_GAME_DEAL_CARD_INFO),
        //广播亮牌开始
		[GJCMDHead.SERVER_BROADCAST_LIANG_PAI_START]: CmdBindingPB(GJPBPackageID.Common, "LiangPaiMsg", GJEvent.NET_RECEIVE_GAME_LIANG_PAI_START),
        //广播亮牌结果
		[GJCMDHead.SERVER_BROADCAST_LIANG_PAI_RESULT]: CmdBindingPB(GJPBPackageID.Common, "LiangPaiMsg", GJEvent.NET_RECEIVE_GAME_LIANG_PAI_RESULT),
		//广播亮牌结果
		[GJCMDHead.SERVER_BROADCAST_LIANG_PAI_END]: CmdBindingPB(GJPBPackageID.Common, "BlankMsg", GJEvent.NET_RECEIVE_GAME_LIANG_PAI_RESULT),
        //广播亮牌结束
		// [GJCMDHead.SERVER_BROADCAST_LIANG_STAGE_END]: CmdBindingPB(GJPBPackageID.Common, "LiangPaiUnit", GJEvent.NET_RECEIVE_GAME_LIANG_PAI_END),
        //广播亮牌结束
		// [GJCMDHead.SERVER_BROADCAST_WAITTING_OTHER_LIANG]: CmdBindingPB(GJPBPackageID.Common, "UserCanLiangInfo", GJEvent.NET_RECEIVE_GAME_LIANG_PAI_END),
        //广播亮牌结束
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_START]: CmdBindingPB(GJPBPackageID.Common, "PlayCardStart", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START),
        //广播亮牌结束
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_RESULT]: CmdBindingPB(GJPBPackageID.Common, "PlayCardResult", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT),
        //广播清牌
		// [GJCMDHead.SERVER_BROADCAST_CLEAN_CARDS]: CmdBindingPB(GJPBPackageID.Common, "PlayerChoiceInfo", GJEvent.NET_RECEIVE_GAME_CLEAN_CARDS),
        //广播名次
		[GJCMDHead.SERVER_BROADCAST_USER_RANK_INFO]: CmdBindingPB(GJPBPackageID.Common, "rankInfo", GJEvent.NET_RECEIVE_GAME_USER_RANK_INFO),
        //广播结算
		[GJCMDHead.SERVER_BROADCAST_SETTLE]: CmdBindingPB(GJPBPackageID.Common, "SettleData", GJEvent.NET_RECEIVE_GAME_SETTLE),
		[GJCMDHead.SERVER_BROADCAST_BASE_CHIP_TIMES]: CmdBindingPB(GJPBPackageID.Common, "BaseChipTimes", GJEvent.NET_RECEIVE_GAME_SETTLE),
		[GJCMDHead.SERVER_BROADCAST_USER_PLAY_CARD_SCORE]: CmdBindingPB(GJPBPackageID.Common, "ScoreData", GJEvent.NET_RECEIVE_GAME_SETTLE),
		[GJCMDHead.SERVER_BROADCAST_FIRST_PLAY]: CmdBindingPB(GJPBPackageID.Common, "RengpaiData", GJEvent.NET_RECEIVE_FIRST_PLAY),
		
		// /*******************返回 读 0 ******************** */
		// //下发:房间登录错误
		// // [GJCMDHead.SERVER_COMMAND_LOGIN_ROOM_ERR]: CmdBindingPB(GJPBPackageID.Game, "LoginRequest", GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		// //下发:房间登录成功
		// [GJCMDHead.SERVER_COMMAND_LOGIN_ROOM_SUCCESS]: CmdBindingPB(GJPBPackageID.Game, "LoginRequest", GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		// //下发:房间登出成功
		// // [GJCMDHead.SERVER_COMMAND_LOGOUT_ROOM_SUCCESS]: CmdBindingPB(GJPBPackageID.Game, "LoginRequest", GJEvent.NET_RECEIVE_GAME_LOGIN_SUCCESS),
		
		// //广播:重连成功
		// [GJCMDHead.SERVER_COMMAND_RECONNECT_SUCCESS]: CmdBindingPB(GJPBPackageID.Game, "LoginRequest", GJEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS),

		// //广播: 游戏 开始发牌
		// [GJCMDHead.SERVER_BROADCAST_BANK_CARDS]: CmdBindingPB(GJPBPackageID.Game, "DealCards", GJEvent.NET_RECEIVE_GAME_START_CARDS),
		
		// //广播用户进入
		// [GJCMDHead.SERVER_BROADCAST_LOGIN_USER]: CmdBindingPB(GJPBPackageID.Common, "UserInfo", GJEvent.NET_RECEIVE_GAME_PLAYER_INTO),
		
		// //广播用户登出
		// // [GJCMDHead.SERVER_BROADCAST_LOGOUT_USER]: CmdBindingPB(GJPBPackageID.Game, "DealCards", GJEvent.NET_RECEIVE_GAME_START_CARDS),
		// //广播: 玩家准备
		// // [GJCMDHead.SERVER_BROADCAST_USER_READY]: CmdBindingPB(GJPBPackageID.Game, "DealCards", GJEvent.NET_RECEIVE_GAME_START_CARDS),
		// //开始游戏
		// [GJCMDHead.SERVER_BROADCAST_GAME_START]: CmdBindingPB(GJPBPackageID.Game, "RoomState", AppEvent.BROADCAST_GAME_START),
		// //开始打牌
		// [GJCMDHead.SERVER_BROADCAST_PLAY_START]: CmdBindingPB(GJPBPackageID.Game, "PlayStart", AppEvent.NET_BROADCAST_PLAY_START),
	
		// //广播:玩家出牌
		// [GJCMDHead.SERVER_BROADCAST_USER_PLAY_CARD]: CmdBindingPB(GJPBPackageID.Common, "PlayInfo", GJEvent.NET_RECEIVE_GAME_PLAYER_OUT_CARD),
		
		// /******************* 以下是够级独有消息 *******************************/
		// [GJCMDHead.SERVER_COMMAND_XUAN_CHOICE]: CmdBindingPB(GJPBPackageID.Game, "CommonRequest", GJEvent.NET_RECEIVE_GAME_XUAN_CHOICE),   //宣点结果，出错才返回
		// [GJCMDHead.SERVER_BROADCAST_REVO_CHOICE]: CmdBindingPB(GJPBPackageID.Game, "RevoRequest", GJEvent.NET_RECEIVE_GAME_REVO_CHOICE),   //广播革命者或被革命者选择
		// [GJCMDHead.SERVER_COMMAND_BUY_4_CHOICE      ]: CmdBindingPB(GJPBPackageID.Game, "CommonRequest", GJEvent.NET_RECEIVE_GAME_BUY_4_CHOICE), //买4选择
		// [GJCMDHead.SERVER_COMMAND_RTN_TRIBUTE_RESULT]: CmdBindingPB(GJPBPackageID.Game, "RtnTributeInfo", GJEvent.NET_RECEIVE_GAME_RTN_TRIBUTE_RESULT),   // 通知返贡
		// [GJCMDHead.SERVER_COMMAND_SHAO_CHOICE]: CmdBindingPB(GJPBPackageID.Game, "ShaoRequest", GJEvent.NET_RECEIVE_GAME_SHAO_CHOICE),  //玩家烧牌选择
		// [GJCMDHead.SERVER_BROADCAST_REFRESH_CARD      ]: CmdBindingPB(GJPBPackageID.Game, "DealCardInfo", GJEvent.NET_RECEIVE_GAME_REFRESH_CARD),   //重新刷牌
		// [GJCMDHead.SERVER_BROADCAST_START_XUAN        ]: CmdBindingPB(GJPBPackageID.Game, "OpUsers", GJEvent.NET_RECEIVE_GAME_START_XUAN),   //广播宣点开始
		// [GJCMDHead.SERVER_BROADCAST_STATUS_XUAN       ]: CmdBindingPB(GJPBPackageID.Game, "UserState", GJEvent.NET_RECEIVE_GAME_STATUS_XUAN),   //宣点结果
		// [GJCMDHead.SERVER_BROADCAST_START_REVO        ]: CmdBindingPB(GJPBPackageID.Game, "OpUsers", GJEvent.NET_RECEIVE_GAME_START_REVO),   //广播用户革命开始  
		// [GJCMDHead.SERVER_BROADCAST_REVO_RESULT       ]: CmdBindingPB(GJPBPackageID.Game, "RevoResult", GJEvent.NET_RECEIVE_GAME_REVO_RESULT),   //广播革命结果
		// [GJCMDHead.SERVER_BROADCAST_USER_PLAY_START   ]: CmdBindingPB(GJPBPackageID.Game, "OpUser", GJEvent.NET_RECEIVE_GAME_USER_PLAY_START),   //广播现在该哪个用户出牌
		// [GJCMDHead.SERVER_BROADCAST_START_SHAO        ]: CmdBindingPB(GJPBPackageID.Game, "OpUsers", GJEvent.NET_RECEIVE_GAME_START_SHAO),   //广播哪些玩家可以烧牌
		// [GJCMDHead.SERVER_BROADCAST_STATUS_SHAO       ]: CmdBindingPB(GJPBPackageID.Game, "ShaoResult", GJEvent.NET_RECEIVE_GAME_STATUS_SHAO),   //广播烧贡
		// [GJCMDHead.SERVER_BROADCAST_STATUS_DIAN       ]: CmdBindingPB(GJPBPackageID.Game, "UserState", GJEvent.NET_RECEIVE_GAME_STATUS_DIAN),   //广播点贡
		// [GJCMDHead.SERVER_BROADCAST_STATUS_LA         ]: CmdBindingPB(GJPBPackageID.Game, "UserState", GJEvent.NET_RECEIVE_GAME_STATUS_LA),   //广播拉贡
		// [GJCMDHead.SERVER_BROADCAST_STATUS_MEN        ]: CmdBindingPB(GJPBPackageID.Game, "MenResult", GJEvent.NET_RECEIVE_GAME_STATUS_MEN),   //广播闷贡
		// [GJCMDHead.SERVER_BROADCAST_GAME_OVER         ]: CmdBindingPB(GJPBPackageID.Game, "GameResult", GJEvent.NET_RECEIVE_GAME_GAME_OVER),   //广播游戏结束
		// [GJCMDHead.SERVER_BROADCAST_STATUS_LEFT4      ]: CmdBindingPB(GJPBPackageID.Game, "RoomState", GJEvent.NET_RECEIVE_GAME_STATUS_LEFT4),   //广播四户乱缠
		// [GJCMDHead.SERVER_BROADCAST_BUY_3_RESULT      ]: CmdBindingPB(GJPBPackageID.Game, "BuyCardResult", GJEvent.NET_RECEIVE_GAME_BUY_3_RESULT),   //广播买三结果
		// [GJCMDHead.SERVER_BROADCAST_BUY_4_START       ]: CmdBindingPB(GJPBPackageID.Game, "OpUsers", GJEvent.NET_RECEIVE_GAME_BUY_4_START),   //通知玩家买4的消息
		// [GJCMDHead.SERVER_BROADCAST_BUY_4_RESULT      ]: CmdBindingPB(GJPBPackageID.Game, "BuyCardResult", GJEvent.NET_RECEIVE_GAME_BUY_4_RESULT),   //广播买四结果
		// [GJCMDHead.SERVER_BROADCAST_PAY_TRIBUTE_RESULT]: CmdBindingPB(GJPBPackageID.Game, "PayTributeResult", GJEvent.NET_RECEIVE_GAME_PAY_TRIBUTE_RESULT),   // 广播进贡 
		// [GJCMDHead.SERVER_BROADCAST_RTN_TRIBUTE_START ]: CmdBindingPB(GJPBPackageID.Game, "RtnTributeStart", GJEvent.NET_RECEIVE_GAME_RTN_TRIBUTE_START),   // 通知返贡
		// [GJCMDHead.SERVER_BROADCAST_RE_GAME           ]: CmdBindingPB(GJPBPackageID.Game, "RoomState", GJEvent.NET_RECEIVE_GAME_RE_GAME),   //流局
		// [GJCMDHead.SERVER_BROADCAST_ANTI_TRIBUTE      ]: CmdBindingPB(GJPBPackageID.Game, "AntiTributeResult", GJEvent.NET_RECEIVE_GAME_ANTI_TRIBUTE),   //广播抗贡
		// [GJCMDHead.SERVER_BROADCAST_CONT_INFO         ]: CmdBindingPB(GJPBPackageID.Common, "ContInfo", GJEvent.NET_RECEIVE_GAME_CONT_INFO),   // 广播连打数据
		// [GJCMDHead.SERVER_BROADCAST_CONT_EXIT         ]: CmdBindingPB(GJPBPackageID.Game, "ContInfo", GJEvent.NET_RECEIVE_GAME_CONT_EXIT),   // 广播连打退出惩罚
		// [GJCMDHead.SERVER_BROADCAST_CONT_BANKRUPT     ]: CmdBindingPB(GJPBPackageID.Game, "ContInfo", GJEvent.NET_RECEIVE_GAME_CONT_BANKRUPT),   // 广播连打破产
		// [GJCMDHead.SERVER_BROADCAST_SERVER_ERROR      ]: CmdBindingPB(GJPBPackageID.Game, "RoomState", GJEvent.NET_RECEIVE_GAME_SERVER_ERROR),    //服务器运行出错告知客户端


	}
}

