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
    // SERVER_BROADCAST_LOGOUT_USER: 0x100E,
    // SERVER_BROADCAST_USER_READY: 0x4001,

    SERVER_BROADCAST_GAME_START: 0x4030, // 开始游戏
    SERVER_BROADCAST_GAME_OVER: 0x4032, // 结束游戏
    SERVER_BROADCAST_SYNC_DATA: 0x4034, // 广播数据
    SERVER_BROADCAST_START_STAGE_INFO: 0x4036, // 广播阶段
    SERVER_BROADCAST_SYNC_CARDS: 0x4038, // 广播手牌

    SERVER_BROADCAST_DEAL_CARD_INFO: 0x4040, // 开始发牌
    // SERVER_BROADCAST_DEAL_CARD_END: 0x4042, // 结束发牌

    SERVER_BROADCAST_PLAY_CARD_START: 0x4044, // 广播玩牌开始
    SERVER_BROADCAST_PLAY_CARD_RESULT: 0x4046, // 广播玩牌结果
    // SERVER_BROADCAST_FIRST_PLAY: 0x5042, // 首出动画

    // SERVER_BROADCAST_USER_PLAY_CARD_SCORE: 0X405c,  // 打牌过程中产生的得分数据

	// SERVER_BROADCAST_BASE_CHIP_TIMES: 0x4060, // 底注倍数

    // SERVER_BROADCAST_CLEAN_CARDS: 0x5056, // 广播清牌

    SERVER_BROADCAST_LIANG_RESULT: 0x4056,
    SERVER_BROADCAST_SETTLE: 0x4058, // 广播结算
    SERVER_BROADCAST_USER_RANK_INFO: 0x405A, // 广播名次


	SERVER_BROADCAST_FIX_LANDLORD_OP_START: 0x4086, //叫地主流程闷抓
	SERVER_BROADCAST_FIX_LANDLORD_OP_RESULT: 0x4088,
	SERVER_BROADCAST_FIX_LANDLORD_END:  0x4204, //整个叫地主流程结束

    SERVER_BROADCAST_DEALCARD_END_GAME_OVER: 0x4210, // 发完牌游戏结束
    SERVER_BROADCAST_JIAODIZHU_YAO_CARD_START: 0x4212, // 要牌开始
    SERVER_BROADCAST_JIAODIZHU_YAO_CARD_RESULT: 0x4214, // 要牌结果
    
	

    
	// SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分


	// /************************以下为打滚子私有部分******************************* */
	
    SERVER_BROADCAST_SERVER_ERROR      : 0x4066,    //服务器运行出错告知客户端

	/********************客户端发送消息 *******************************/
	// CLIENT_COMMAND_LIANGPAI_CHOICE: 0x4051,    //亮牌选择
    // CLIENT_COMMAND_LIANG_PAI_REQUEST: 0x5003, // 亮牌数据提交
    CLIENT_COMMAND_PLAY_REQUEST: 0x4045, //出牌/不出
    CLIENT_COMMAND_GAN_CHOICE: 0x4061,    //叫地主流程 干 ，不干选择
    CLIENT_COMMAND_JIAODIZHU_YAO_CARD_CHOICE: 0x4063, // 要牌选择


    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情
}
/** head命令绑定 */
export const GJCmdBinding = {
	REQ: {
		/*******************请求 写 1 ******************** */
        //请求:叫地主流程 干 ，不干选择
		[GJCMDHead.CLIENT_COMMAND_GAN_CHOICE]: CmdBindingPB(GJPBPackageID.Common, "FixLandLordOpInfo", null),
        //请求:要牌选择
		[GJCMDHead.CLIENT_COMMAND_JIAODIZHU_YAO_CARD_CHOICE]: CmdBindingPB(GJPBPackageID.Common, "YaoCardInfo", null),
        //请求:Client请求出牌
		[GJCMDHead.CLIENT_COMMAND_PLAY_REQUEST]: CmdBindingPB(GJPBPackageID.Common, "PlayCardResult", null),
         [GJCMDHead.ROOM_USER_CHAT_REQ]: CmdBindingPB(null, "onReqCommonUserChat", null),
         [GJCMDHead.ROOM_USER_FACE_REQ]: CmdBindingPB(null, "onReqCommonUserFace", null),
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
        //广播亮牌结束
		[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_RESULT]: CmdBindingPB(GJPBPackageID.Common, "PlayCardResult", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_RESULT),
       	//广播名次
		[GJCMDHead.SERVER_BROADCAST_USER_RANK_INFO]: CmdBindingPB(GJPBPackageID.Common, "rankInfo", GJEvent.NET_RECEIVE_GAME_USER_RANK_INFO),
        //广播结算
		[GJCMDHead.SERVER_BROADCAST_SETTLE]: CmdBindingPB(GJPBPackageID.Common, "SettleData", GJEvent.NET_RECEIVE_GAME_SETTLE),
		//叫地主流程闷抓
		[GJCMDHead.SERVER_BROADCAST_FIX_LANDLORD_OP_START]: CmdBindingPB(GJPBPackageID.Common, "FixLandLordOpInfo", GJEvent.NET_RECEIVE_FIX_LANDLORD_OP_START),
        
		[GJCMDHead.SERVER_BROADCAST_FIX_LANDLORD_OP_RESULT]: CmdBindingPB(GJPBPackageID.Common, "FixLandLordOpInfo", GJEvent.NET_RECEIVE_FIX_LANDLORD_OP_RESULT),
		//整个叫地主流程结束
		[GJCMDHead.	SERVER_BROADCAST_FIX_LANDLORD_END]: CmdBindingPB(GJPBPackageID.Common, "BlankMsg", GJEvent.NET_RECEIVE_FIX_LANDLORD_END),
       	[GJCMDHead.SERVER_BROADCAST_PLAY_CARD_START]: CmdBindingPB(GJPBPackageID.Common, "PlayCardStart", GJEvent.NET_RECEIVE_GAME_PLAY_CARD_START),
        [GJCMDHead.SERVER_BROADCAST_JIAODIZHU_YAO_CARD_START]: CmdBindingPB(GJPBPackageID.Common, "YaoCardInfo", GJEvent.NET_RECEIVE_JIAODIZHU_YAO_CARD_START),
		[GJCMDHead.SERVER_BROADCAST_JIAODIZHU_YAO_CARD_RESULT]: CmdBindingPB(GJPBPackageID.Common, "YaoCardInfo", GJEvent.NET_RECEIVE_JIAODIZHU_YAO_CARD_RESULT),
		[GJCMDHead.SERVER_BROADCAST_LIANG_RESULT]: CmdBindingPB(GJPBPackageID.Common, "LiangPaiUnit", GJEvent.NET_RECEIVE_LIANG_RESULT),
	}
}

