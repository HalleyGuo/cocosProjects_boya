import { AppEvent } from "../../config/AppEvent";
import { ICMD_BINDING_HEAD } from "../../framework/network/NetInterface";
import { GPBWriteAndRead } from "./GPBWriteAndRead";

/**
 * Name = GlobalCmdHeadPHP
 * URL = db://assets/proj/GlobalCmd.ts
 * Time = Wed Apr 13 2022 18:51:11 GMT+0800 (中国标准时间)
 * Author = xueya
 * 全局命令配置
 * CmdBindingPHP：绑定php接口
 * CmdBinding：绑定socket接口
 */
/** Actionbingding类型 */
export const CmdBindingPHP = function (reqHead: number = null, respHead: number = null, action: string = null, respEvent: string = null) {
    if (reqHead == 0) {
        reqHead = GlobalCmdHead.SEND_PHP_REQUEST_NEW;
    }
    if (respHead == 0) {
        respHead = GlobalCmdHead.RESPONSE_PHP_REQUEST_NEW;
    }

    let binding: ICMD_BINDING_HEAD = {
        /** 请求命令 */
        reqHead: reqHead,
        /** 响应命令 */
        respHead: respHead,
        /** 动作名, php接口定义 */
        action: action,
        /** 返回时绑定的事件，数据返回后广播事件 */
        respEvent: respEvent,
        /** 读还是写 只有头部命令有 0读 1写*/
        pbType: null,
        /** 解析函数 */
        pbFunc: null,
    }
    return binding
}

/**
 * 头部命令的绑定
 * @param pbType 读写类型
 * @param pbFunc 解析函数
 * @param respEvent 响应事件 
 * @returns 
 */
export const CmdBinding = function (pbType: number = null, pbFunc: Function = null, respEvent: string = null) {
    let binding: ICMD_BINDING_HEAD = {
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

/** socket cmd命令定义 */
export const GlobalCmdHead = {
    PHP_CMD_CONSTANT: 0x10000,

    SEND_PHP_REQUEST: 0x0023,
    RESPONSE_PHP_REQUEST: 0x0024,
    PHP_REQUEST_TIMEOUT: 0x0027,

    SEND_PHP_REQUEST_NEW: 0x0038,
    RESPONSE_PHP_REQUEST_NEW: 0x0039,

    SERVER_SEND_HEART: 0x2008,						    //发送心跳包
    SERVER_HEART_RESPONSE: 0x600d,					    //服务器回应心跳包

    SERVER_USER_REQUESTCMD: 0xEEED,                    //防沉迷请求
    SERVER_USER_REPONSECMD: 0xEEED,                    //防沉迷响应

    RESPONSE_HALL_LOGIN_SUCCESS: 0x0202,               //大厅登录成功

    RESPONSE_MULTI_DEVICE_LOGIN: 0x0043,               //异地登录
    SERVER_KICK_OUT: 0x0203,                           // 剔除用户  大厅踢人
    PHP_KICK_OUT: 0x0046,                            //在后台管理页面踢人

    PHP_MSG_TO_CLIENT: 0x7850,           // 推送消息
    PHP_RADIO_TO_CLIENT: 0x7852,                        // php对客户端广播消息
    MATCH_TIME_LIMIT_REWARD: 0xA18,                    // -
    SERVER_USER_VIP_INFO: 0x1109,                      // server返回用户VIP详细信息
    SERVER_USER_VIP_ERROR: 0x3009,                     // server返回VIP的错误
    SERVER_USER_VIP_EXPIRED: 0x110A,                   // -
    SERVER_MULTI_DEVICE_LOGIN: 0x0043,
    SERVER_REQUEST_RELOGIN: 0x0045,                    // server客户端需重新登录
    SERVER_COMMAND_BROAD_PHP_USE_PROPS: 0x2129,	    //  广播使用道具
    SERVER_COMMAND_VIPKICK_SUCCESS: 0x1024,            // VIP踢人返回
    SERVER_COMMAND_BROAD_REFRESH_USERINFO: 0x2025,	    //  server广播更新银币与游戏中的信息 (注  历史遗留问题， 目前只有四国军棋在用 请不要使用这个命令字了)
    SERVER_COMMAND_PUSH_USERINFO: 0x2215,              //  server主动推送用户数据给前端

    RESPONSE_BROADCAST_PAY_MONEY: 0x7052, //广播支付获取金币


    /**************以下为大厅与游戏公用部分****************** */
    /*********************** 请求 ***************************/
    ROOM_LOGIN_GAME_ONE_KEY: 0x119,                    //一条指令登录，省去了118,210,1001

    ROOM_SEND_LOGIN: 0x1001,                           //登录房间
    ROOM_SEND_LOGOUT: 0x1002,                          //退出房间

    USER_READY_REQUEST: 0x2001,                        //用户请求准备

    CLIENT_COMMAND_REQUEST_AI: 0x2005,                 //用户托管或取消托管
    CLIENT_COMMAND_CHANGE_TABLE: 0x1028,              //请求换桌
    CLIENT_COMMAND_LOGOUT_IN_GAME: 0x1039,            //玩家请求退出(游戏中)
    ROOM_USER_CHAT_REQ 							  : 0x1003, //用户对话
    ROOM_USER_FACE_REQ 							  : 0x1004, //用户表情

    /*********************** 接收 ***************************/
    ROOM_FORCE_LOGOUT: 0x1027,   // 强制退出
    ROOM_LOGOUT_SUCCESS: 0x1008,         //退出房间成功
    ROOM_LOGIN_ERR: 0x1005,              //登录房间失败
    // ROOM_LOGIN_SUCCESS: 0x1007,          //房间登录成功 //此指令由个游戏处理

    ROOM_UP_LEVEL: 0x2203,               //房间等级变化

    ROOM_SERVER_RESPONSE_TABLE_INFO: 0x214,      //server返回桌子信息

    SERVER_COMMAND_READY_INFO: 0x80B2,           //server通知准备相关信息：准备倒计时
    SERVER_BROADCAST_PLAYER_READY: 0x4001,       //广播玩家准备
    SERVER_BROADCAST_PLAYER_AI: 0x4007,          //广播用户托管

    SERVER_BROADCAST_PLAYER_LOGOUT: 0x100E,      //广播用户退出
    SERVER_BROADCAST_PLAYER_LOGIN: 0x100D,       //广播用户进入
    SERVER_COMMAND_LOGOUT_INGAME_RSP: 0x1062,    //Server回应退出请求(游戏中退出)

    ROOM_USER_CHAT_RESP: 0x1003,           //用户对话
    ROOM_USER_FACE_RESP: 0x1004,           //用户表情


    //破产相关(走游戏协议)
    SEND_BANKRUPT_CONFIG: 0x0005,                   //获取破产数据信息
    RESPONSE_BANKRUPT_CONFIG: 0x0006,               //回复用户破产数据信息请求
    SEND_BANKRUPT_MONEY: 0x0009,                    //用户请求破产
    RESPONSE_BANKRUPT_MONEY: 0x0010,                //返回用户破产请求
    SEND_BANKRUPT_COUNT: 0x0015,                    //用户请求获取破产次数
    RESPONSE_BANKRUPT_COUNT: 0x0016,                //返回用户破产次数



    //游戏房间、大厅都用到的指令 到时提出了作为公用指令
    ROOM_SEND_JOIN_GAME: 0x113,                        //请求加入游戏


    CLIENT_COMMAND_VIPKICK: 0x1023,                    //VIP踢人
    ROOM_REQUEST_RECONNECT: 0x2127,                    //请求重连
    // ROOM_USER_CHAT 												: 0x1003, //用户对话
    // ROOM_USER_FACE 												: 0x1004, //用户表情


    ROOM_USER_INVITE: 0x1090,                         //用户普通房间内邀请登录房间

    ////////////////////// 接收命令 //////////////////////
    RESPONSE_JOIN_GAME_RESPONSE: 0x210,                     //请求加入游戏回复
    ROOM_RECONNECT: 0x1009, //重连进入房间

    SERVER_BROADCAST_STOP_GAME_IN_PLAY: 0x4016, //广播游戏强制结束（游戏中有玩家退出）

    SERVER_COMMAND_CHANGE_TABLE_ERR: 0x1029, //请求换桌失败


    // RESPONE_ROOMLEVEL 											: 0x0052, //请求房间等级回复

    SERVER_BROADCAST_TASK_GAME: 0x600A, //广播牌局任务
    SERVER_BROADCAST_TASK_COMPLETE: 0x6017, //广播完成的任务

    ROOM_SERVER_UPDATE_KICK: 0x9001, //server升级踢人
    ROOM_BROADCAST_ROOM_INFO: 0x212,  //server向客户端发送房间信息
    /////////////////////////////////////////////// 比赛 ///////////////////////////////////////////////////////
    MATCH_DINGJU_RQUEST_SIGHUP: 0x0B61, //报名
    MATCH_XIANSHI_RESPONSE_SIGHUP: 0x0B43, // 报名成功,未到等待进入时间,不进入赛前等待界面
    MATCH_DINGJU_RESPONSE_SIGHUP: 0x0B07, // 报名成功,进入赛前等待界面
    MATCH_DINGJU_RESPONSE_SIGHUP_FAIL: 0x0B05, // 报名失败
    TIME_TO_ENTER_MATCH: 0x0B56, // 比赛前15分钟广播
    MATCH_DINGJU_MATCH_WITHDRAW_REQUEST: 0x0B62, // 玩家退赛
    MATCH_DINGJU_MATCH_WITHDRAW_RESPONSE: 0x0B08, // 退赛成功
    MATCH_DINGJU_MATCH_WITHDRAW_ERROR_RESPONSE: 0x0B06, // 退赛错误

    MATCH_DINGJU_MATCH_UPDATEPEOPLE_REQUEST: 0x0B03, // 请求实时报名人数
    MATCH_DINGJU_MATCH_UPDATEPEOPLE_RESPONSE: 0x0B04, // 回复实时报名人数
    SERVER_CMD_LONG_TIME_NOT_START_KICK_USER: 0x0B0C, // 超时踢出定时赛

    MATCH_DINGJU_MATCH_START_RESPONSE: 0x0B11, // 比赛开始
    BROADCAST_PLAYER_SCORE: 0x0B66, // 广播桌用户积分
    BROADCAST_MATCH_STAGE_INFO: 0x0B68, // 广播赛制晋级信息(打立出局)
    MATCH_DINGJU_ROOM_INFO_RESPONSE: 0x0B16, // 通知客户端本桌信息(定局积分)
    MATCH_DINGSHI_ROOM_BROADCAST_BASE_INFO: 0x0B50, // 服务器推送底注增长信息
    MATCH_DINGSHI_ROOM_BROADCAST_TABLE_INFO: 0x0B47, //服务器推送排名信息(当有用户完成结算时)
    MATCH_DINGSHI_ROOM_BROADCAST_STAGE_INFO: 0x0B48, //服务器推送阶段消息(某个阶段的开始或结束)

    MATCH_DINGSHI_ROOM_BROADCAST_WAIT_TABLE: 0x0B49, // 等待配桌
    MATCH_DINGJU_ROUND_OVER_RESPONSE: 0x0B13, // 轮结束，通知其他桌子还在比赛
    MATCH_DINGSHI_ROOM_USER_PROMOTION: 0x0B51, // 玩家晋级(进入赛间等待界面)

    MATCH_DINGJU_MATCH_CONTINUE_RESPONSE: 0x0B17, // 比赛继续进行 --指令读取和处理与B11比赛开始一致
    MATCH_DINGJU_MATCH_OVER_RESPONSE: 0x0B12, // 比赛结束--只有所有比赛结束的时候才会收到，中途被淘汰的人直接收到0x0b18
    MATCH_DINGJU_MATCH_OVER_REWARD: 0x0B18, // 比赛结束的发奖，会在比赛结束指令之后发

    MATCH_DINGJU_MATCH_RECONNECT_RESPONSE: 0x0B09, // 比赛重连成功

    ////////////////////////////////////////////////////////////////////////////////////////////////////////////-
    CREATE_PRIVATE_ROOM_REQUEST: 0x114, 	//用户创建私人房，回复0x1007或者0x1005
    ENTER_PRIVATE_ROOM_REQUEST: 0x115,		//用户进入私人房，回复0x1007或者0x1005
    SEARCH_PRIVATE_ROOM_REQUEST: 0x10E,	//用户搜索私人房 --回复0x208
    PRIVATE_ROOM_LIST_REPONSE: 0x208,		//用户获取私人房列表回复

    CLIENT_COMMAND_JIFEN_ROOM_KICK_USER: 0x7025,// 客户端命令字熟人积分房房主T人
    SERVER_COMMAND_BROAD_JIFEN_ROOM_KICK_USER: 0x7026, // 熟人积分房广播玩家被房主T出
    SERVER_COMMAND_JIFEN_ROOM_SENDTO_BEKICKED_USER: 0x7027, // 熟人积分房告知被T者被谁T了
    CLIENT_APPLY_JIFEN_ROOM_CHANGE_SEAT: 0x7031,//积分房客户端发起换位置
    SERVER_BROADCAST_JIFEN_ROOM_CHANGE_SEAT_APPLY: 0x7032,//积分房客户端收到换座请求
    CLIENT_REPLY_JIFEN_ROOM_CHANGE_SEAT: 0x7033,//积分房客户端回复是否同意换座
    SERVER_BROADCAST_JIFEN_ROOM_CHANGE_SEAT_RESULT: 0x7034,//server广播最终换座结果
    CLIENT_COMMAND_JIFEN_ROOM_CONTINUE_PLAY: 0x7037,//积分房再来一轮
    SERVER_BROADCAST_JIFEN_ROOM_CONTINUE_PLAY: 0x7038,//积分房再来一轮
    SERVER_BROADCAST_JIFEN_ROOM_MASTER: 0x7040,//广播房主
    SERVER_BROADCAST_JIFEN_ROOM_CANCLE_READY: 0x7043,//熟人积分房等待再开一轮过程中，玩家在成为房主前已准备，在他变为房主后准备状态取消
    SERVER_BROADCAST_JIFEN_ROOM_TABLE_KEY: 0x7044,//广播私人房tablekey
    SERVER_BROADCAST_JIFEN_RECORD_INFO: 0x8001,//广播积分房记录信息
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////-
    CLIENT_COMMAND_JIFEN_DISMISS_OPT: 0x7045,//客户端发送解散操作：1：请求解散，2：同意解散，3：拒绝解散
    SERVER_BROADCAST_JIFEN_DISMISS_OPT: 0x7046,//server广播解散操作
    SERVER_BROADCAST_JIFEN_USER_OFFLINE_STATUS: 0x7047,//server广播玩家是否离线
    SERVER_SEND_FRIEND_JIFEN_TABLE_INFO: 0x7048, // 私人房配置开关

    SERVER_BROADCAST_JIFEN_DISMISS: 0x80A2, // 广播解散
    SERVER_BROADCAST_DISMISS_GAME: 0x80A3, // 广播解散房间
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////-
    SERVER_BROADCAST_REFEREE_ROOMINFO: 0x8101,//server广播裁判房间信息
    SERVER_COMMAND_REFEREE_ALLUSER_READY_STATUS: 0x8102,//server通知裁判所有玩家是否都已准备
    SERVER_COMMAND_REFEREE_USER_HANDCARD: 0x8103,//server通知裁判玩家的手牌(命令字与字段信息统一，由子游戏发)
    CLIENT_COMMAND_REFEREE_REQUEST_OPT: 0x8104,//裁判请求操作
    SERVER_BROADCAST_REFEREE_OPT: 0x8105,//server广播裁判操作
    SERVER_COMMAND_REFEREE_RCCONNECT: 0x8106,//裁判重连成功（命令字统一，由子游戏发，字段同0x1009）
    SERVER_COMMAND_REFEREE_LOGIN_SUCCESS: 0x8107,//裁判登录成功（命令字统一，由子游戏发，字段同0x1007）
    ////////////////////////////////////////////// 天梯系统 //////////////////////////////////////////////////////-
    SERVER_COMMAND_BROADCAST_LADDER_SCORE: 0x80B1,//server广播天梯分

    /** 广播游戏结束 */
    BROADCAST_GAME_OVER: 0x5004,
    /** 广播开始游戏 */
    BROADCAST_GAME_START: 0x5002,
    /** 广播房间信息 */
    BROADCAST_ROOM_INFO: 0x5100,
}

//php命令cmd起始值(不可改) 65536 + 2 = 65538
export let GlobalPhpStartCmd = GlobalCmdHead.PHP_CMD_CONSTANT + 0x0002

export const GetNextPhpCmd = function () {
    GlobalPhpStartCmd = GlobalPhpStartCmd + 1
    return GlobalPhpStartCmd
}
/** PHP命令 定义*/
export const GlobalCmdHeadPHP = {
    /**登录命令*/
    PHP_CORE_LOGIN: GlobalCmdHead.PHP_CMD_CONSTANT + 0x0001,// !!!此处必须为0x01,server会去理解此cmd
    //用户信息更新
    PHP_UPDATE_USERINFO: GetNextPhpCmd(),

    PHP_NOTICE: GetNextPhpCmd(),
    PHP_MODIFY_PWD: GetNextPhpCmd(),

    PHP_USER_INFO_REWARD: GetNextPhpCmd(),

    PHP_REWARD_CONFIG: GetNextPhpCmd(),
    PHP_REWARD_MONEY: GetNextPhpCmd(),
    /** 游客登录 */
    PHP_CORE_GUEST: GetNextPhpCmd(),

    PHP_ACTIVITY_LISTS: GetNextPhpCmd(),
    PHP_ACTIVITY_NUMBER: GetNextPhpCmd(),

    PHP_GET_RANK_LIST: GetNextPhpCmd(),//获取排行列表
    PHP_GET_RANK_INFO: GetNextPhpCmd(),//获取某个用户排行信息
    PHP_GET_RANK_TAB: GetNextPhpCmd(), //获取排行榜tab

    PHP_CORE_INIT: GetNextPhpCmd(),//登录初始化接口

    PHP_UPDATE: GetNextPhpCmd(),//APK升级

    PHP_KEEPALIVE: GetNextPhpCmd(),//保持会话？？？？？

    PHP_LOGIN_sendResetToken: GetNextPhpCmd(), //重置token下发
    PHP_LOGIN_resetPwd: GetNextPhpCmd(), //通行证手机|邮箱账号重置密码
    PHP_LOGIN_checkReg: GetNextPhpCmd(), //检查是否绑定手机
    PHP_LOGIN_LOGIC_checkReg: GetNextPhpCmd(), //检查是否绑定手机LoginLogic
    PHP_IDIOM_FRESH: GetNextPhpCmd(), //成语验证码刷新
    PHP_LOGIN_bindPhone: GetNextPhpCmd(), //通行证手机绑定
    PHP_GET_MSGCODE: GetNextPhpCmd(), //获取运营商号码
    PHP_MSGUPCHECK: GetNextPhpCmd(), //短信上行检测接口
    PHP_LEVEL_PLAYER_NUM: GetNextPhpCmd(), //短信上行检测接口
    PHP_SEND_GETUI_ID: GetNextPhpCmd(),//上报个推id

    PHP_REGISTER_GETCODE: GetNextPhpCmd(),//获取注册验证码
    PHP_REGISTER_GETCODE_BY_VOICE: GetNextPhpCmd(), //语音验证获取注册验证码
    PHP_FILLINFO_CONFIG: GetNextPhpCmd(), //首次设置资料奖励配置
    PHP_REGISTER_FILLINFO: GetNextPhpCmd(), //首次设置资料奖励领取
    PHP_VERIFY_DEVICE: GetNextPhpCmd(), //重置常用设备验证码
    PHP_GET_SWITCH: GetNextPhpCmd(),	// 屏蔽开关
    PHP_GET_FAST_START_CONFIG: GetNextPhpCmd(),	// 快速开始按钮配置
    PHP_UPDATE_SAFEBOX: GetNextPhpCmd(), //更新保险箱
    PHP_GET_SAFEBOX_CONFIG: GetNextPhpCmd(), //获取保险箱配置
    PHP_USER_GETPAYLIMIT: GetNextPhpCmd(), //支付限额

    PHP_GET_MESSAGE: GetNextPhpCmd(),	//获取消息
    PHP_READ_MESSAGE: GetNextPhpCmd(),	//阅读消息
    PHP_Radio_List: GetNextPhpCmd(),		//广播列表
    PHP_Radio_Send: GetNextPhpCmd(),		//发布广播

    PHP_TASK_GETWEICHATINFO: GetNextPhpCmd(), // 获取微信分享中的内容（标题、链接、主题文字）

    PHP_DAY_MISSION_GET_LIST: GetNextPhpCmd(),	//获取每日任务列表
    PHP_DAY_MISSION_GET_REWARD: GetNextPhpCmd(),  //获取每日任务奖励
    PHP_DAY_MISSION_SEND_SHARE_FLAG: GetNextPhpCmd(), //每日任务发送分享标识
    PHP_DAY_MISSION_SEND_VIDEO: GetNextPhpCmd(), //每日任务视频广告标识
    PHP_DAY_MISSION_SEND_VIDEOTIMES: GetNextPhpCmd(), //视频广告赛标识

    PHP_GET_USERINFO: GetNextPhpCmd(),// 获取用户信息  PHP_GET_USERINFO "user.getuinfo";

    PHP_HALL_BOTTOM_BUTTON: GetNextPhpCmd(),
    PHP_clientMessages: GetNextPhpCmd(),

    //-社交
    PHP_FRIENDS_AD: GetNextPhpCmd(),	//获取社交广告
    PHP_NEWS_DEL: GetNextPhpCmd(),
    PHP_FRIENDS_SEND_MSG: GetNextPhpCmd(),//发送消息

    PHP_RANK_AWARD_PERMSG: GetNextPhpCmd(), //排行榜填写领奖信息

    PHP_USER_GETAWARDS: GetNextPhpCmd(), //-私信获取奖励

    PHP_SIGNINAWARD_SIGNININFO: GetNextPhpCmd(), //新版签到
    PHP_SIGININAWARD_SIGININ: GetNextPhpCmd(),//-新版获取签到奖励
    PHP_SIGNINAWARD_GETSIGNINCALENDAR: GetNextPhpCmd(), //获取签到日历

    PHP_AGENCY_CONFIG: GetNextPhpCmd(),//代理商系统配置信息
    ////////////////////////////////////////////////////////////////////////////////////////
    PHP_LEVEL_MODEL_CONFIG: GetNextPhpCmd(),  //等级信息列表
    PHP_GAME_LEVEL_LIST: GetNextPhpCmd(),	//房间列表新接口
    PHP_GAME_LEVEL_COUNT: GetNextPhpCmd(),	//房间列表人数
    PHP_GAME_CHAT_BAN: GetNextPhpCmd(),	//房间内禁言

    PHP_HALL_ACT_ENTER: GetNextPhpCmd(),	//大厅入口

    PHP_HALL_GAME_PLAYER_NUM: GetNextPhpCmd(),	//大厅获取各游戏人数
    PHP_HALLVIEW_CONFIG: GetNextPhpCmd(),//大厅游戏位列表配置
    PHP_HALLVIEW_CONFIG_SORT: GetNextPhpCmd(), // 大厅游戏位列表排序

    PHP_MODULELIST_CONFIG: GetNextPhpCmd(),//大厅支持的模块的配置

    PHP_MOREGAMES_UPDATEINSTALL: GetNextPhpCmd(),//用户安装的游戏更新
    ////////////////////////////////////////////////////////////////////////////////////////
    PHP_VIPPROPS: GetNextPhpCmd(),	// VIP特权

    // PHP_MALL_VIP_AD : GetNextPhpCmd(),	//-商城底部广告条
    PHP_DEGRADE_GET_GOODS_BY_MONEY_DIS: GetNextPhpCmd(),//

    /**兑换券商品购买 */
    PHP_SHOP_DIAMOND_BUY: GetNextPhpCmd(),
    /**兑换券购买记录 */
    PHP_SHOP_DIAMOND_RECORD: GetNextPhpCmd(),
    /**兑换商场帮助配置 */
    PHP_DIAMOND_DMDCAPTION: GetNextPhpCmd(),
    PHP_DIAMOND_DMDINIT: GetNextPhpCmd(), //新版兑换商城，获取配置
    PHP_DIAMOND_DMDTABGOODS: GetNextPhpCmd(),//获取兑换券商品tab中的详细信息
    // PHP_DIAMOND_DMDSUBSCRIPT : GetNextPhpCmd(),


    PHP_SEND_PAYMENT_ORDER: GetNextPhpCmd(), //IOS支付获取orderID

    PHP_SEND_PAY_ORDER: GetNextPhpCmd(), //IOS支付回调支付中心
    PHP_GAME_PLAY_INFO: GetNextPhpCmd(), //请求php获取用户某个游戏的信息
    PHP_ROOM_PAY_SEND_ORDER: GetNextPhpCmd(),//请求上报订单信息
    //分享
    PHP_CMD_REQ_SHARE_CONFIG: GetNextPhpCmd(),//获取分享配置
    PHP_CMD_REQ_SHARE_COUNT: GetNextPhpCmd(),//请求当前分享次数
    PHP_CMD_REQ_SHARE_AWARD: GetNextPhpCmd(),//分享成功上报
    //商城
    //商城兑换
    PHP_CMD_REQ_EXCHANGE: GetNextPhpCmd(),//商城兑换

    PHP_IOS_SWITCH_3RDPay: GetNextPhpCmd(),	// IOS第三方支付开关

    PHP_GOODS_INFO: GetNextPhpCmd(),//支付列表统一接口
    PHP_MARKET_TABS: GetNextPhpCmd(),//商城Tab配置
    PHP_PROPS_INFO: GetNextPhpCmd(), //请求自己的道具信息
    PHP_BUY_MALL_PROP: GetNextPhpCmd(), // 商城请求购买道具
    PHP_VIP_LEVEL: GetNextPhpCmd(), //请求自己的VIP等级

    PHP_GET_MESSAGE_NUM: GetNextPhpCmd(),	//获取消息数量

    ////////////////////////////-私人房 //////////////////////////////////////-
    PHP_PRIVATE_ROOM_CONFIG: GetNextPhpCmd(),	//可建私人房的游戏列表
    PHP_PRIVATE_ROOM_RECORD_LIST: GetNextPhpCmd(), // 约牌记录列表
    PHP_PRIVATE_ROOM_RECORD_DETAIL: GetNextPhpCmd(), // 约牌记录详情

    PHP_GAME_RECORD_DETAIL: GetNextPhpCmd(), // 约牌记录详情

    PHP_PRIVATE_ROOM_INVITE: GetNextPhpCmd(), // 约牌房邀请(增, 删, 改, 查, 查找key) 
    PHP_PRIVATE_ROOM_INVITE_BROADCAST: GetNextPhpCmd(), // 约牌房邀请(广播) 

    ////////////////////////////-比赛相关 //////////////////////////////////////-
    PHP_SHARE_TEMPLE: GetNextPhpCmd(),	//-获取分享主题模板
    PHP_REQUEST_MATCH_LIST: GetNextPhpCmd(),
    PHP_GAME_LABEL_LIST: GetNextPhpCmd(), // 子游戏场次中的房间列表
    PHP_AD_MC_LIST: GetNextPhpCmd(),
    PHP_REQUEST_MATCH_DETAIL: GetNextPhpCmd(),   //获取某个比赛奖励，描述信息
    PHP_REQUEST_MATCH_BASIC: GetNextPhpCmd(),   //获取某个比赛的完整信息，不包括奖励
    PHP_GET_NEXT_LOOP_MATCH: GetNextPhpCmd(),       //获取循环赛信息
    PHP_MATCH_RECOMMEND_LIST: GetNextPhpCmd(),   //比赛推荐位列表
    PHP_REQUEST_MATCH_TAG_LIST: GetNextPhpCmd(), // 比赛标签列表
    PHP_MATCH_RECORD_STATISTICS: GetNextPhpCmd(), // 比赛战绩统计
    PHP_MATCH_RECORD_MATCH_LIST: GetNextPhpCmd(), // 比赛历史战绩
    PHP_REQUEST_MATCH_CHAMPIONRANK: GetNextPhpCmd(),
    // PHP_MATCH_RECORD_REWARD_STATISTICS : GetNextPhpCmd(), // 比赛奖励统计
    // PHP_MATCH_RECORD_MASTER_RANK_LIST : GetNextPhpCmd(), // 比赛大师分排行
    ////////////////////////////-比赛相关 end////////////////////////////////////

    PHP_USE_PROPS: GetNextPhpCmd(),
    PHP_BAG_PROP_INFO: GetNextPhpCmd(), //获取背包内道具列表
    PHP_BAG_PROP_ABANDON: GetNextPhpCmd(), //丢弃背包内道具


    ////////////////////////////-统一支付////////////////////////////////////-
    PHP_GET_PMODECONFIG: GetNextPhpCmd(),
    PHP_SEND_VALIDATE: GetNextPhpCmd(),
    PHP_SEND_PAYMENT_ORDER_TEST: GetNextPhpCmd(), //联运下单
    PHP_CRYSTAL_BUY_GOODS: GetNextPhpCmd(), //用金条购买商品
    PHP_NEW_GOODS_BASE: GetNextPhpCmd(), //物品配置
    PHP_GOODS_DETAIL_INFO: GetNextPhpCmd(),

    //////////////////////////////摇摇乐模块//////////////////////////////////////
    PHP_SLOT_MACHINE_SWITCH: GetNextPhpCmd(), //获取老虎机开关配置
    PHP_SLOT_MACHINE_CONFIG: GetNextPhpCmd(), //获取老虎机配置
    PHP_SLOT_MACHINE_REWARD: GetNextPhpCmd(), //老虎机抽奖
    PHP_SLOT_MACHINE_RECORD: GetNextPhpCmd(), //获取老虎机抽奖记录
    PHP_SLOT_MACHINE_GAME_SWITCH: GetNextPhpCmd(), //获取小游戏开关配置
    PHP_GET_GAMEINFOCONTENT: GetNextPhpCmd(),

    //////////////////////////////IOS、ANDROID 审核过滤////////////////////////////
    PHP_IOS_FILTER_OPEN: GetNextPhpCmd(), //ios审核过滤开关
    PHP_ANDROID_FILTER_OPEN: GetNextPhpCmd(), // android 审核过滤开关

    //////////////////////////////举报////////////////////////////
    PHP_REPORT_PLAYER: GetNextPhpCmd(), // 举报

    ////////////////////////////-商城广告////////////////////////-
    PHP_MARKET_TABS_AD: GetNextPhpCmd(), // 商城广告

    PHP_REPORT_GAME_VERSION: GetNextPhpCmd(), //子游戏版本号上报

    PHP_ROOM_GET_GAME_BG: GetNextPhpCmd(), //房间背景桌布等配置
    PHP_AD_SENDAWARD: GetNextPhpCmd(),
    PHP_AD_GETAWARD: GetNextPhpCmd(),
    PHP_AD_GETAWARDLOG: GetNextPhpCmd(),
    PHP_AD_GETSHOWWELFARE: GetNextPhpCmd(),
    PHP_AD_RECORDUSER: GetNextPhpCmd(),
    PHP_AD_WINAWARD: GetNextPhpCmd(),
    PHP_AD_RECIVEAWARD: GetNextPhpCmd(),
    PHP_AD_GETLOSEAD: GetNextPhpCmd(),
    PHP_AD_ABANDONAD: GetNextPhpCmd(),
    PHP_AD_GETSPREADINFO: GetNextPhpCmd(),
    // PHP_AD_SAWSPREADTAIL : GetNextPhpCmd(),
    PHP_AD_GETGAMESTATE: GetNextPhpCmd(),
    PHP_AD_ISSHWO: GetNextPhpCmd(),
    PHP_AD_JUDGEISPAY: GetNextPhpCmd(),
    ////////////////////////////- 银元场 ////////////////////////////////////-
    PHP_REQUEST_SILVER_DATA: GetNextPhpCmd(),

    //////////////////////////社交短信邀请好友注册//////////////////////////////////////-
    PHP_SMS_INVITE_FRIEND: GetNextPhpCmd(),
    PHP_GET_EXTERNAL_IMDOMAIN: GetNextPhpCmd(),

    ////////////////////////////////口令//////////////////////////////-
    PHP_PASSWORD_PUSH_INFO: GetNextPhpCmd(), // 获取口令
    PHP_PASSWORD_POP_INFO: GetNextPhpCmd(), // 获取口令数据

    // PHP_SMS_INVITE_FRIEND_LIST : GetNextPhpCmd(), // 废弃

    //////////////////////////////新背包模块////////////////////////////
    PHP_PACKAGE_BAGLIST: GetNextPhpCmd(), // 拉取背包列表
    PHP_PACKAGE_USE: GetNextPhpCmd(), // 合成，使用，丢弃等功能都用这个接口
    PHP_PACKAGE_SELL: GetNextPhpCmd(), // 回兑
    PHP_PACKAGE_RECORD: GetNextPhpCmd(), // 拉取兑换历史记录
    PHP_SCAN_SHANGJIA: GetNextPhpCmd(), // 扫描线下商家二维码
    PHP_EXCHANGE_APPLY: GetNextPhpCmd(), // 线下商家兑换申请
    PHP_PACKAGE_REFRESH_PROP: GetNextPhpCmd(), // 根据物品ID获取玩家对应的该物品信息
    PHP_PACKAGE_CODE: GetNextPhpCmd(), // 获取京东直充验证码

    PHP_GET_FLOATBALL_CONFIG: GetNextPhpCmd(), //拉取浮动球配置信息
    PHP_HOLIDAYS_BG: GetNextPhpCmd(), // 获取节假日特色背景图

    PHP_BINDATOM: GetNextPhpCmd(), // 代理商V2.0-客户端扫码绑定代理商
    PHP_BINDATOMBYCOOKIE: GetNextPhpCmd(), // 客户端通过Cookie来进行绑定
    PHP_BINDATOMH5INFO: GetNextPhpCmd(), // 绑定代理商H5信息

    //////////////////////////////金条兑换//////////////////////////////
    PHP_GOLDBAR_CONFIG: GetNextPhpCmd(), // 获取金条兑换的配置
    PHP_GOLDBAR_EXCHANGE: GetNextPhpCmd(), // 兑换金条

    //////////////////////////////红包//////////////////////////////
    PHP_REDENVELOPE_CONFIG: GetNextPhpCmd(), // 红包配置
    PHP_REDENVELOPE_SEND: GetNextPhpCmd(), // 发红包
    PHP_REDENVELOPE_SEND_LIST: GetNextPhpCmd(), // 发红包列表
    PHP_REDENVELOPE_DETAIL: GetNextPhpCmd(), // 红包领取详情

    //////////////////////-猜拳模块//////////////////////////
    PHP_MORA_GAME_SWITCH: GetNextPhpCmd(), //获取猜拳开关配置
    PHP_MORA_GAME_CONFIG: GetNextPhpCmd(), //获取猜拳配置
    PHP_MORA_GAME_REWARD: GetNextPhpCmd(), //猜拳结果
    PHP_MORA_GAME_RECORD: GetNextPhpCmd(), //猜拳记录

    //////////////////////////////邀请赛//////////////////////////////
    PHP_INVITATIONAL_SELECT_CONFIG: GetNextPhpCmd(), //创建比赛参数选项配置
    PHP_INVITATIONAL_RULES_CONTENT: GetNextPhpCmd(), //获取比赛规则内容
    PHP_INVITATIONAL_AWARD_FORMULA: GetNextPhpCmd(), //奖圈对应奖金分配公式
    PHP_INVITATIONAL_MATCH_MIN_PLAYERS: GetNextPhpCmd(), //比赛创建界面最低参赛人数选项
    PHP_INVITATIONAL_MY_APPLY_LISTS: GetNextPhpCmd(), //我报名的列表
    PHP_INVITATIONAL_QCODEURL: GetNextPhpCmd(), //邀请好友二维码地址
    PHP_INVITATIONAL_AWARDRANK: GetNextPhpCmd(), //完整排名

    //////////////////////////////模拟器//////////////////////////////
    PHP_PREVENTCHEAT_UPLOAD: GetNextPhpCmd(), //上传数据
    PHP_PREVENTCHEAT_CONFIG: GetNextPhpCmd(), //过滤数据配置
    PHP_PREVENTCHEAT_CHECK: GetNextPhpCmd(), //请求检查是否为模拟器

    ////////////////////////////分享上报////////////////////
    PHP_SHARE_REPORT: GetNextPhpCmd(), //分享上报
    PHP_SHARE_INVITE: GetNextPhpCmd(), //分享邀请
    PHP_SEND_APK_COMMENTS: GetNextPhpCmd(),

    PHP_DIAMOND_GETEXCHANGEDROPCFG: GetNextPhpCmd(), // 获取牌局内的掉落任务
    PHP_DIAMOND_TAKEEXCHANGEDROP: GetNextPhpCmd(), // 领取牌局任务的奖励
    PHP_MATCH_LIMIT_REPORT: GetNextPhpCmd(),

    ////////////////////- 天梯系统 ////////////////////////
    PHP_LADDER_CONFIG: GetNextPhpCmd(),
    PHP_RANK_DATA: GetNextPhpCmd(),

    //////////////////////////////实名认证//////////////////////////////
    PHP_REAL_NAME_REGISTER: GetNextPhpCmd(),
    PHP_REAL_NAME_TOKEN: GetNextPhpCmd(),
    PHP_SET_PLAYSTATE: GetNextPhpCmd(),//15天内满1小时
    PHP_GET_PLAYSTATE: GetNextPhpCmd(),//15天内满1小时
    PHP_GET_PERMISSION_CONFIG: GetNextPhpCmd(), // 权限说明

    PHP_NOTIFY_SHIP: GetNextPhpCmd(),// 联运版本，通知php发货
    //////////////////////- 获取文化部的版号说明 //////////////////////////////////////////////////////////////////-
    PHP_GETCULTURE_CONFIG: GetNextPhpCmd(),
    //////////////////////////////////////////////////
    //首充
    // PHP_FRISTPAY_CONFIG : GetNextPhpCmd(),
    //充值礼包
    PHP_GIFTPACK_CONFIG: GetNextPhpCmd(),
    //每日礼包
    PHP_GIFTPACK_DAILY_CONFIG: GetNextPhpCmd(),
    //限时折扣礼包
    PHP_HOLIDAYS_GIFTPACKAGE: GetNextPhpCmd(),
    //约局有奖礼包配置
    PHP_GIFT_RESERVE_POKER: GetNextPhpCmd(),

    //请求约局有奖奖励
    PHP_GIFT_RESERVE_POKER_REWARD: GetNextPhpCmd(),

    //新版破产界面，破产礼包配置
    PHP_GET_BANKRUPTPACK: GetNextPhpCmd(),
    //新增破产回馈界面，破产回馈数据
    PHP_GET_BANKRUPT_FEEDBACK: GetNextPhpCmd(),
    ////新增破产回馈界面，领破产补助
    PHP_BANKRUPT_FEEDBACK_RECIVED: GetNextPhpCmd(),
    PHP_BANKRUPT_FEEDBACK_EXPLAIN: GetNextPhpCmd(),
    //破产文案
    PHP_BANKRUPT_TOAST: GetNextPhpCmd(),
    //场次入场礼包配置
    PHP_ROOM_LEVEL_CHANGE_CONFIG: GetNextPhpCmd(),

    // 游戏入场、降场礼包配置
    PHP_ROOM_LEVEL_GIFT_CONFIG: GetNextPhpCmd(),

    //通知php发送自动领取破产补助私信
    PHP_BANKRUPT_NOTICE: GetNextPhpCmd(),

    // 获取分享领奖配置
    PHP_SHARE_CONFIG: GetNextPhpCmd(),
    // 领取分享奖励
    PHP_SHARE_REWARD: GetNextPhpCmd(),
    // 商城老虎机初始化数据
    PHP_MALLSLOT_GETDATA: GetNextPhpCmd(),
    //商城老虎机抽奖数据
    PHP_MALLSLOT_GETAWARD: GetNextPhpCmd(),
    //商城老虎机记录数据
    PHP_MALLSLOT_GETADDATA: GetNextPhpCmd(),

    PHP_MALLSLOT_GETSHARECOUNT: GetNextPhpCmd(),
    //支付成功通知删除记录
    PHP_MALLSLOT_PAYSUCCESS: GetNextPhpCmd(),
    //点击商城老虎机看视频按钮
    PHP_MALLSLOT_GETADCOUNT: GetNextPhpCmd(),
    //存钱罐配置
    PHP_PIGGYBANK_GETDATA: GetNextPhpCmd(),
    // 私人房广告配置
    PHP_PRIVATE_AD_CONFIG: GetNextPhpCmd(),
    // 装扮数据
    PHP_BAG_PRIMP: GetNextPhpCmd(),
    // 使用头像框
    PHP_BAG_USEPRIMP: GetNextPhpCmd(),
    // 使用表情包
    PHP_BAG_USEEMOJI: GetNextPhpCmd(),
    // 装扮道具属性
    PHP_BAG_EMOJI: GetNextPhpCmd(),
    // 上报实名认证信息
    PHP_NOTIFY_AUTHENTICATION: GetNextPhpCmd(),
    // 2022向前冲活动
    PHP_ACTIVITY_GOFORWARD: GetNextPhpCmd(),
    PHP_ACTIVITY_GOFORWARD_DICE: GetNextPhpCmd(),
    PHP_ACTIVITY_GOFORWARD_RECEIVE: GetNextPhpCmd(),
    PHP_ACTIVITY_GOFORWARD_RESET: GetNextPhpCmd(),
    // 新年活动
    PHP_ACTIVITY_NEWYEAR_TAB: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_LISTDATA: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_RECEIVE: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_PACKAGE: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_PACKAGE_RECEIVE: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_AUTOSHOW: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_LUCKY: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_SEND: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_GETAWARD: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_GETRECEIVE: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_SHARELIST: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_GETSHARE_OLD: GetNextPhpCmd(),
    PHP_ACTIVITY_NEWYEAR_GETSHARE_NEW: GetNextPhpCmd(),

    //调用活动配置
    PHP_ACTIVITY_FISH_CONFIG: GetNextPhpCmd(),
    //新用户领取邀请奖励列表
    PHP_ACTIVITY_PULL_NEW_PEOPLE_LIST: GetNextPhpCmd(),
    //新用户领取邀请奖励
    PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_REWARD_OLD: GetNextPhpCmd(),
    //新用户领取邀请奖励
    PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_REWARD_NEW: GetNextPhpCmd(),
    //新手活动配置配置
    PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_CFG: GetNextPhpCmd(),
    //新签到数据
    PHP_SIGNINAWARD_SIGNINDATA: GetNextPhpCmd(),
    //新签到
    PHP_SIGNINAWARD_NEWSIGNIN: GetNextPhpCmd(),
    //新签到连续奖励
    PHP_SIGNINAWARD_CONTINUAWARD: GetNextPhpCmd(),

    //请求邮箱数据
    PHP_EMAIL_DATA: GetNextPhpCmd(),
    //请求邮箱奖励
    PHP_EMAIL_REWARD: GetNextPhpCmd(),
    //请求一键领取邮箱奖励
    PHP_EMAIL_REWARD_ALL: GetNextPhpCmd(),
    //请求删除邮箱
    PHP_EMAIL_DELETE: GetNextPhpCmd(),

    //请求弹框配置
    PHP_ACTIVITY_MODAL_POPUP: GetNextPhpCmd(),
    //请求是否更新配置
    PHP_GOODS_BASE: GetNextPhpCmd(),
    //请求首充数据
    PHP_FIRST_PAY_CONFIG: GetNextPhpCmd(),
    //幸运转盘
    PHP_TURN_TABLE_CONFIG: GetNextPhpCmd(),
    PHP_TURN_TABLE_REWARD: GetNextPhpCmd(),
    PHP_TURN_TABLE_EXTRA_REWARD: GetNextPhpCmd(),
    //请求活动中心/任务
    PHP_ACTIVITY_TASK_CONFIG: GetNextPhpCmd(),
    //请求添加到桌面领奖
    PHP_ADD_DESK_AWARD: GetNextPhpCmd(),
    //PHP点击事件上报
    PHP_CLICK_REPORT: GetNextPhpCmd(),

    // 银币大派送配置
    PHP_GIFT_LARGE_DELIVERY_CONFIG: GetNextPhpCmd(),
    // 银币大派送奖励
    PHP_GIFT_LARGE_DELIVERY_REWARD: GetNextPhpCmd(),
    // 银币大派送邀请列表
    PHP_GIFT_LARGE_DELIVERY_LIST: GetNextPhpCmd(),
    //约牌房语音(广播) 
    PHP_PRIVATE_ROOM_CHAT_VOICE_BROADCAST: GetNextPhpCmd(),

    //新游体验礼包配置
    PHP_GIFT_VISITOR: GetNextPhpCmd(),
    //请求新游体验礼包奖励
    PHP_GIFT_VISITOR_REWARD: GetNextPhpCmd(),
    //新游体验完成任务
    PHP_GIFT_VISITOR_COMPLETE: GetNextPhpCmd(),

    //幸运红包礼包配置
    PHP_GIFT_REDBAG: GetNextPhpCmd(),
    //幸运红包领取奖励
    PHP_GIFT_REDBAG_RECEIVE: GetNextPhpCmd(),
    //幸运红包发送分享
    PHP_GIFT_REDBAG_SEND_SHARE: GetNextPhpCmd(),
    //幸运红包礼包订阅
    PHP_GIFT_REDBAG_SUB: GetNextPhpCmd(),
    //获取广场列表数据
    PHP_HALL_SQUARE: GetNextPhpCmd(),

    //请求腊肉礼包配置
    PHP_GIFT_BACON: GetNextPhpCmd(),
    //请求腊肉换购票
    PHP_GIFT_BACON_GETTICKET: GetNextPhpCmd(),
    //请求腊肉换购实物
    PHP_GIFT_BACON_EXCHANGE: GetNextPhpCmd(),

    //请求游戏圈好礼配置
    PHP_GIFT_CLUB: GetNextPhpCmd(),
    //请求游戏圈领奖
    PHP_GIFT_CLUB_REWARD: GetNextPhpCmd(),

    //请求添加到我的小程序领奖
    PHP_ADD_MY_WXAMP: GetNextPhpCmd(),

    //请求互动数据发奖
    PHP_INTERACTIVE_REWARD: GetNextPhpCmd(),
    //请求互动开关配置
    PHP_INTERACTIVE_CONF: GetNextPhpCmd(),
    /**破产补助上报 */
    PHP_BANKRUPT_NITICE: GetNextPhpCmd(),

    //新手/回归活动合集配置
    PHP_ACTIVITY_COLLECTION: GetNextPhpCmd(),
    // 累计签到翻倍、领奖
    PHP_SIGNIN_REWARD: GetNextPhpCmd(),
    // 玩牌任务任务、积分发奖
    PHP_PLAYGAME_REWARD: GetNextPhpCmd(),
    // 玩牌任务分享任务
    PHP_PLAYGAME_SHARE_REWARD: GetNextPhpCmd(),

    // 拉新实物配置
    PHP_ACTIVITY_PHYSICAL_REWARD: GetNextPhpCmd(),
    // 拉新实物抽奖
    PHP_ACTIVITY_PHYSICAL_REWARD_LOTTERY: GetNextPhpCmd(),
    // 实物拉新邀请列表
    PHP_ACTIVITY_PHYSICAL_REWARD_INVITE: GetNextPhpCmd(),

    // 约局大比拼配置
    PHP_ACTIVITY_APPOINTMENT: GetNextPhpCmd(),
    // 约局大比拼报名
    PHP_JOIN_ACTIVITY_APPOINTMENT: GetNextPhpCmd(),
    // 约局大比拼订阅通知
    PHP_SUB_ACTIVITY_APPOINTMENT: GetNextPhpCmd(),
    //底部推荐活动配置
    PHP_BUBBLE_CONFIG: GetNextPhpCmd(),

    // 周卡配置
    PHP_ACTIVITY_WEEKCARD: GetNextPhpCmd(),
    // 周卡领奖
    PHP_REWARD_ACTIVITY_WEEKCARD: GetNextPhpCmd(),

    // 周卡配置
    PHP_ACTIVITY_LUCKLYSILVER: GetNextPhpCmd(),
    // 周卡舟曲折扣
    PHP_LOTTERY_ACTIVITY_LUCKLYSILVER: GetNextPhpCmd(),

    // 客服反馈
    PHP_CUSTOMER_CONFIG: GetNextPhpCmd(),
    // 互动道具配置
    PHP_INTERACTIVE_PROP_CONFIG: GetNextPhpCmd(),
    // 房间内使用互动道具
    PHP_INTERACTIVE_PROP_USE: GetNextPhpCmd(),

    // 摇钱树配置
    PHP_ACTIVITY_CASHCOW: GetNextPhpCmd(),
    /**签到看视频领奖 */
    PHP_SIGNINAWARD_VIDEO: GetNextPhpCmd(),

    // 牌神令配置
    PHP_ACTIVITY_CARDGOD: GetNextPhpCmd(),
    // 牌神令等级奖励
    PHP_ACTIVITY_CARDGOD_LEVEL_REWARD: GetNextPhpCmd(),
    // 牌神令任务奖励
    PHP_ACTIVITY_CARDGOD_TASK_REWARD: GetNextPhpCmd(),

    /**获取直播活动配置接口 */
    PHP_ACTIVITY_LIVEACT_CONFIG: GetNextPhpCmd(),
    /**获取直播活动记录接口 */
    PHP_ACTIVITY_LIVEACT_RECORD: GetNextPhpCmd(),
    /**获取直播活动奖励 */
    PHP_ACTIVITY_LIVEACT_REWARD: GetNextPhpCmd(),

    /**请求段位奖励配置 */
    PHP_RANK_REWARD_CONF: GetNextPhpCmd(),
    PHP_RANK_REWARD: GetNextPhpCmd(),

    /**请求VIP配置 */
    PHP_VIP_CONF: GetNextPhpCmd(),
    PHP_VIP_GIFT_REWARD: GetNextPhpCmd(),

    // 存钱罐配置
    PHP_ACTIVITY_PIGGYBANK_CONFIG: GetNextPhpCmd(),

    /**请求对局宝箱配置 */
    PHP_GAME_BOX_CONF: GetNextPhpCmd(),

    /**请求免费奖励配置 */
    PHP_FREE_REWARD_CONF: GetNextPhpCmd(),
    PHP_FREE_REWARD_REWARD: GetNextPhpCmd(),
    PHP_GAME_ACTIVITY_SWITCH: GetNextPhpCmd(),

    /**超级狂欢充值礼包 */
    PHP_SUPER_PAY_ACTIVITY: GetNextPhpCmd(),
    PHP_SUPER_PAY_REWARD: GetNextPhpCmd(),
}


/** socket命令绑定 */
export const GlobalCmdBinding = {
    /************请求  写 1********* */
    //请求:心跳
    [GlobalCmdHead.SERVER_SEND_HEART]: CmdBinding(1, GPBWriteAndRead.Write.WriteServersHeart, null),
    //请求：大厅事件
    [GlobalCmdHead.SEND_PHP_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.WritePhpRequest, null),
    //请求：大厅事件(新)
    [GlobalCmdHead.SEND_PHP_REQUEST_NEW]: CmdBinding(1, GPBWriteAndRead.Write.WritePhpRequestNew, null),
    //通用：请求一键登录游戏房间
    [GlobalCmdHead.ROOM_LOGIN_GAME_ONE_KEY]: CmdBinding(1, GPBWriteAndRead.Write.comm_OneKeyLoginGame, null),
    //通用：请求登录具体游戏房间
    [GlobalCmdHead.ROOM_SEND_LOGIN]: CmdBinding(1, GPBWriteAndRead.Write.comm_LoginGameInto, null),

    //通用：请求玩家尝试请求退出
    [GlobalCmdHead.CLIENT_COMMAND_LOGOUT_IN_GAME]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqLogOutTry, null),
    //通用：请求玩家确定要退出
    [GlobalCmdHead.ROOM_SEND_LOGOUT]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqLogOut, null),
    //通用：请求准备
    [GlobalCmdHead.USER_READY_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqReady, null),
    //通用：请求玩家请求托管或取消托管
    [GlobalCmdHead.CLIENT_COMMAND_REQUEST_AI]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqUserAI, null),
    //通用：玩家请求换桌
    [GlobalCmdHead.CLIENT_COMMAND_CHANGE_TABLE]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqChangeTable, null),

    // //请求:表情
    // [GlobalCmdHead.ROOM_USER_FACE_REQ]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqUserFace, null),
    // //请求:聊天
    // [GlobalCmdHead.ROOM_USER_CHAT_REQ]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqUserChat, null),
		

    //通用：请求破产配置数据
    [GlobalCmdHead.SEND_BANKRUPT_CONFIG]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqBankUpData, null),
    //通用：请求获取破产次数
    [GlobalCmdHead.SEND_BANKRUPT_COUNT]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqBankUpCount, null),
    //通用：请求破产
    [GlobalCmdHead.SEND_BANKRUPT_MONEY]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqBankUp, null),


    /************返回  读 0*********** */
    //返回:心跳
    [GlobalCmdHead.SERVER_HEART_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.ReadServersHeart, null),
    //返回:大厅的事件
    [GlobalCmdHead.RESPONSE_PHP_REQUEST]: CmdBinding(0, GPBWriteAndRead.Read.ReadPhpRequest, AppEvent.NET_RECEIVE_MSG_PHP),
    //返回:大厅返回的事件(新)
    [GlobalCmdHead.RESPONSE_PHP_REQUEST_NEW]: CmdBinding(0, GPBWriteAndRead.Read.ReadPhpRequestNew, AppEvent.NET_RECEIVE_MSG_PHPNEW),
    //返回:大厅登录成功
    [GlobalCmdHead.RESPONSE_HALL_LOGIN_SUCCESS]: CmdBinding(0, GPBWriteAndRead.Read.ReadHallLoginSuccess, AppEvent.NET_RECEIVE_LOGIN_SUCCESS),
    //返回:异地登录
    [GlobalCmdHead.RESPONSE_MULTI_DEVICE_LOGIN]: CmdBinding(0, null, AppEvent.NET_RECEIVE_MULTI_DEVICE_LOGIN),
    // php接口请求超时
    [GlobalCmdHead.PHP_REQUEST_TIMEOUT]: CmdBinding(0, GPBWriteAndRead.Read.ReadPHPTimeout, AppEvent.NET_REQ_PHP_TIMEOUT),
    /**剔除用户  大厅踢人 */
    [GlobalCmdHead.SERVER_KICK_OUT]: CmdBinding(0, GPBWriteAndRead.Read.onServerKickOut, AppEvent.NET_RECEIVE_SERVER_KICK_OUT),
    /**在后台管理页面踢人 */
    [GlobalCmdHead.PHP_KICK_OUT]: CmdBinding(0, GPBWriteAndRead.Read.onPhpKickout, AppEvent.NET_RECEIVE_PHP_KICK_OUT),


    //广播:PHP推送消息
    [GlobalCmdHead.PHP_MSG_TO_CLIENT]: CmdBinding(0, GPBWriteAndRead.Read.ReadPhpPushMsg, AppEvent.NET_RECEIVE_PHP_PUSH_MSG),
    //广播:PHP推送消息
    [GlobalCmdHead.PHP_RADIO_TO_CLIENT]: CmdBinding(0, GPBWriteAndRead.Read.ReadPhpPushMsg, null),
    //广播:支付获取银币
    [GlobalCmdHead.RESPONSE_BROADCAST_PAY_MONEY]: CmdBinding(0, GPBWriteAndRead.Read.ReadPhpPushPayMoney, AppEvent.NET_RECEIVE_PHP_PUSH_PAY_MONEY),
    //广播:server返回用户VIP详细信息
    [GlobalCmdHead.SERVER_USER_VIP_INFO]: CmdBinding(0, GPBWriteAndRead.Read.ReadPhpGetUserVipInfo, AppEvent.NET_RECEIVE_PHP_SERVER_USER_VIP_INFO),
    // 广播使用道具
    [GlobalCmdHead.SERVER_COMMAND_BROAD_PHP_USE_PROPS]: CmdBinding(0, GPBWriteAndRead.Read.ReadBroadUseProps, AppEvent.NET_BROAD_USE_PROPS),



    // //返回:房间登录成功
    // [GlobalCmdHead.ROOM_LOGIN_SUCCESS]: CmdBinding(0, null, AppEvent.NET_RECEIVE_MULTI_DEVICE_LOGIN),

    //通用:房间登录失败
    [GlobalCmdHead.ROOM_LOGIN_ERR]: CmdBinding(0, GPBWriteAndRead.Read.comm_loginRoom, AppEvent.NET_RECEIVE_GAME_LOGIN_FAIL),

    //通用:下发桌子信息
    [GlobalCmdHead.ROOM_SERVER_RESPONSE_TABLE_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveRoomInfo, AppEvent.NET_RECEIVE_GAME_ROOM_INFO),

    //通用:用户进入
    // [GlobalCmdHead.SERVER_BROADCAST_PLAYER_LOGIN]: CmdBinding(0, GPBWriteAndRead.Read.comm_receivePlayerInto, AppEvent.NET_RECEIVE_GAME_PLAYER_INTO),
    //通用:用户退出
    [GlobalCmdHead.SERVER_BROADCAST_PLAYER_LOGOUT]: CmdBinding(0, GPBWriteAndRead.Read.comm_receivePlayerLogout, AppEvent.NET_RECEIVE_GAME_PLAYER_LOGOUT),
    //通用:server通知准备相关信息：准备倒计时配置
    [GlobalCmdHead.SERVER_COMMAND_READY_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveReadyInfo, AppEvent.NET_RECEIVE_GAME_READY_INFO),
    //广播:玩家准备
    [GlobalCmdHead.SERVER_BROADCAST_PLAYER_READY]: CmdBinding(0, GPBWriteAndRead.Read.comm_receivePlayerReady, AppEvent.NET_RECEIVE_GAME_PLAYER_READY),

    //广播:游戏结束
    [GlobalCmdHead.BROADCAST_GAME_OVER]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveGameOver, AppEvent.BROADCAST_GAME_OVER),
    //广播:游戏开始
    [GlobalCmdHead.BROADCAST_GAME_START]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveGameStart, AppEvent.BROADCAST_GAME_START),
    //广播:房间信息
    [GlobalCmdHead.BROADCAST_ROOM_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveRoomInfo, AppEvent.BROADCAST_ROOM_INFO),

    //通用:玩家托管
    [GlobalCmdHead.SERVER_BROADCAST_PLAYER_AI]: CmdBinding(0, GPBWriteAndRead.Read.comm_receivePlayerAI, AppEvent.NET_RECEIVE_GAME_PLAYER_AI),
    //房间等级变化
    [GlobalCmdHead.ROOM_UP_LEVEL]: CmdBinding(0, GPBWriteAndRead.Read.onCommRoomLevelUp, AppEvent.NET_RECEIVE_ROOM_LEVEL_UP),
    //通用:退出房间成功
    [GlobalCmdHead.ROOM_LOGOUT_SUCCESS]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveExitRoomSuccess, AppEvent.NET_RECEIVE_GAME_EXIT_ROOM_SUCCESS),
    // 强制退出房间响应
    [GlobalCmdHead.ROOM_FORCE_LOGOUT]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveForceLogout, AppEvent.NET_RECEIVE_GAME_FORCE_LOGOUT),
    //通用:换桌失败
    [GlobalCmdHead.SERVER_COMMAND_CHANGE_TABLE_ERR]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveChangeDeskError, AppEvent.NET_RECEIVE_GAME_CHANGE_DESK_ERROR),
    //通用:游戏强制结束（游戏中有玩家退出）
    [GlobalCmdHead.SERVER_BROADCAST_STOP_GAME_IN_PLAY]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveStopGameInPlay, AppEvent.NET_RECEIVE_GAME_STOP_PLAYING),
    //请求加入游戏回复
    [GlobalCmdHead.RESPONSE_JOIN_GAME_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_receiveJoinGame, AppEvent.RESPONSE_JOIN_GAME_RESPONSE),

    //通用:表情
    [GlobalCmdHead.ROOM_USER_FACE_RESP]: CmdBinding(0, GPBWriteAndRead.Read.comm_UserFace, AppEvent.NET_RECEIVE_GAME_USER_FACE),
    //通用:聊天
    [GlobalCmdHead.ROOM_USER_CHAT_RESP]: CmdBinding(0, GPBWriteAndRead.Read.comm_UserChat, AppEvent.NET_RECEIVE_GAME_USER_CHAT),

    //通用:Server回应退出请求(游戏中退出)
    [GlobalCmdHead.SERVER_COMMAND_LOGOUT_INGAME_RSP]: CmdBinding(0, GPBWriteAndRead.Read.comm_LogOutResp, AppEvent.NET_RESP_LOGOUT_IN_GAME),


    //通用：返回破产配置数据
    [GlobalCmdHead.RESPONSE_BANKRUPT_CONFIG]: CmdBinding(0, GPBWriteAndRead.Read.comm_respBankUpData, AppEvent.NET_RESP_BANKRUPT_CONFIG),
    //通用：返回破产次数
    [GlobalCmdHead.RESPONSE_BANKRUPT_COUNT]: CmdBinding(0, GPBWriteAndRead.Read.comm_respBankUpCount, AppEvent.NET_RESP_BANKRUPT_COUNT),
    //通用：返回破产
    [GlobalCmdHead.RESPONSE_BANKRUPT_MONEY]: CmdBinding(0, GPBWriteAndRead.Read.comm_respBankUp, AppEvent.NET_RESP_BANKRUPT),

    ////////////////////////////////////////////////////// 比赛 /////////////////////////////////////////////////////////////
    // 请求比赛报名
    [GlobalCmdHead.MATCH_DINGJU_RQUEST_SIGHUP]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqMatchSignUp, null),
    // 请求比赛报名成功
    [GlobalCmdHead.MATCH_XIANSHI_RESPONSE_SIGHUP]: CmdBinding(0, GPBWriteAndRead.Read.comm_respMatchSignUp, AppEvent.NET_RESP_MATCH_SIGNUP),
    // 请求比赛报名成功
    [GlobalCmdHead.MATCH_DINGJU_RESPONSE_SIGHUP]: CmdBinding(0, GPBWriteAndRead.Read.comm_respMatchSignUpEnter, AppEvent.NET_RESP_MATCH_SIGNUP_ENTER),
    // 请求比赛报名失败
    [GlobalCmdHead.MATCH_DINGJU_RESPONSE_SIGHUP_FAIL]: CmdBinding(0, GPBWriteAndRead.Read.comm_respMatchSignUpFail, AppEvent.NET_RESP_MATCH_SIGNUP_FAIL),
    // 赛前等待广播
    [GlobalCmdHead.TIME_TO_ENTER_MATCH]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchEnter, AppEvent.BROADCAST_MATCH_ENTER),
    // 请求退赛
    [GlobalCmdHead.MATCH_DINGJU_MATCH_WITHDRAW_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqMatchUnSignUp, null),
    // 请求退赛成功
    [GlobalCmdHead.MATCH_DINGJU_MATCH_WITHDRAW_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_respMatchUnSignUp, AppEvent.NET_RESP_MATCH_UNSIGNUP),
    // 请求退赛失败
    [GlobalCmdHead.MATCH_DINGJU_MATCH_WITHDRAW_ERROR_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_respMatchUnSignUpFail, AppEvent.NET_RESP_MATCH_UNSIGNUP_FAIL),
    // 请求实时报名人数
    [GlobalCmdHead.MATCH_DINGJU_MATCH_UPDATEPEOPLE_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqMatchUpdatePeople, AppEvent.NET_REQ_MATCH_UPDATE_PEOPLE),
    // 回复实时报名人数
    [GlobalCmdHead.MATCH_DINGJU_MATCH_UPDATEPEOPLE_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_respMatchUpdatePeople, AppEvent.NET_RESP_MATCH_UPDATE_PEOPLE),
    // 超时踢出定时赛
    [GlobalCmdHead.SERVER_CMD_LONG_TIME_NOT_START_KICK_USER]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchStartTimeout, AppEvent.BROADCAST_MATCH_START_TIMEOUT),
    
    // 广播开赛
    [GlobalCmdHead.MATCH_DINGJU_MATCH_START_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchStart, AppEvent.BROADCAST_MATCH_START),
    // 广播比赛积分
    [GlobalCmdHead.BROADCAST_PLAYER_SCORE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchPlayerScore, AppEvent.BROADCAST_MATCH_SCORE),
    // 广播比赛阶段信息
    [GlobalCmdHead.BROADCAST_MATCH_STAGE_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchStage, AppEvent.BROADCAST_MATCH_STAGE),
    // 广播比赛阶段信息
    [GlobalCmdHead.MATCH_DINGJU_ROOM_INFO_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchDingJuStage, AppEvent.BROADCAST_MATCH_DINGJU_STAGE),
    // 广播比赛当前底分
    [GlobalCmdHead.MATCH_DINGSHI_ROOM_BROADCAST_BASE_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchUserBaseScore, AppEvent.BROADCAST_MATCH_USER_BASE_SCORE),
    // 广播比赛当前排名
    [GlobalCmdHead.MATCH_DINGSHI_ROOM_BROADCAST_TABLE_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchUserRank, AppEvent.BROADCAST_MATCH_USER_RANK),
    // 广播比赛当前阶段
    [GlobalCmdHead.MATCH_DINGSHI_ROOM_BROADCAST_STAGE_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchUserStage, AppEvent.BROADCAST_MATCH_USER_STAGE),
    
    // 广播等待配桌
    [GlobalCmdHead.MATCH_DINGSHI_ROOM_BROADCAST_WAIT_TABLE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchWaitTable, AppEvent.BROADCAST_MATCH_WAIT_TABLE),
    // 广播比赛轮结束
    [GlobalCmdHead.MATCH_DINGJU_ROUND_OVER_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchRoundOver, AppEvent.BROADCAST_MATCH_ROUND_OVER),
    // 广播比赛晋级
    [GlobalCmdHead.MATCH_DINGSHI_ROOM_USER_PROMOTION]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchRoundOverPromotion, AppEvent.BROADCAST_MATCH_ROUND_OVER_PROMOTION),
    // 广播比赛继续
    [GlobalCmdHead.MATCH_DINGJU_MATCH_CONTINUE_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchContinue, AppEvent.BROADCAST_MATCH_CONTINUE),
    // 广播比赛结束
    [GlobalCmdHead.MATCH_DINGJU_MATCH_OVER_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchOver, AppEvent.BROADCAST_MATCH_OVER),
    // 广播比赛发奖
    [GlobalCmdHead.MATCH_DINGJU_MATCH_OVER_REWARD]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchAward, AppEvent.BROADCAST_MATCH_AWARD),
    // 广播比赛重连
    [GlobalCmdHead.MATCH_DINGJU_MATCH_RECONNECT_RESPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastMatchReconnect, AppEvent.BROADCAST_MATCH_RECONNECT),

    ///////////////////////////////////////// 私人房 ///////////////////////////////////////////////
    // 创建私人房
    [GlobalCmdHead.CREATE_PRIVATE_ROOM_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqCreatePrivateRoom, null),
    // 进入私人房
    [GlobalCmdHead.ENTER_PRIVATE_ROOM_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqEnterPrivateRoom, null),
    // 搜索私人房
    [GlobalCmdHead.SEARCH_PRIVATE_ROOM_REQUEST]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqSearchPrivateRoom, null),
    // 搜索私人房返回
    [GlobalCmdHead.PRIVATE_ROOM_LIST_REPONSE]: CmdBinding(0, GPBWriteAndRead.Read.comm_respSearchPrivateRoom, AppEvent.NET_RESP_SEARCH_PRIVATE_ROOM),
    // 广播私人房房间配置
    [GlobalCmdHead.SERVER_SEND_FRIEND_JIFEN_TABLE_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomConfig, AppEvent.BROADCAST_PRIVATE_ROOM_CONFIG),
    // 广播私人房房间信息
    [GlobalCmdHead.ROOM_BROADCAST_ROOM_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomInfo, AppEvent.BROADCAST_PRIVATE_ROOM_INFO),
    // 广播房主
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_ROOM_MASTER]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomMaster, AppEvent.BROADCAST_PRIVATE_ROOM_MASTER_INFO),
    // 熟人积分房等待再开一轮过程中，玩家在成为房主前已准备，在他变为房主后准备状态取消
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_ROOM_CANCLE_READY]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomCancelRead, AppEvent.BROADCAST_PRIVATE_ROOM_CANCEL_READY),
    // 广播私人房tablekey
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_ROOM_TABLE_KEY]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomTableKey, AppEvent.BROADCAST_PRIVATE_ROOM_TABLE_KEY),
    // 房主请求踢人
    [GlobalCmdHead.CLIENT_COMMAND_JIFEN_ROOM_KICK_USER]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqPrivateRoomKickUser, null),
    // 广播玩家被提出
    [GlobalCmdHead.SERVER_COMMAND_BROAD_JIFEN_ROOM_KICK_USER]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomKickUser, AppEvent.BROADCAST_PRIVATE_ROOM_KICK_USER),
    // 通知玩家被谁提出
    [GlobalCmdHead.SERVER_COMMAND_JIFEN_ROOM_SENDTO_BEKICKED_USER]: CmdBinding(0, GPBWriteAndRead.Read.comm_notifyPrivateRoomBeKickUser, AppEvent.NOTIFY_PRIVATE_ROOM_BE_KICK_USER),
    // 请求换座
    [GlobalCmdHead.CLIENT_APPLY_JIFEN_ROOM_CHANGE_SEAT]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqPrivateRoomChangeSeat, null),
    // 通知换座
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_ROOM_CHANGE_SEAT_APPLY]: CmdBinding(0, GPBWriteAndRead.Read.comm_notifyPrivateRoomChangeSeat, AppEvent.NOTIFY_PRIVATE_ROOM_CHANGE_SEAT),
    // 回复换座请求
    [GlobalCmdHead.CLIENT_REPLY_JIFEN_ROOM_CHANGE_SEAT]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqPrivateRoomChangeSeatReply, null),
    // 广播换座结果
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_ROOM_CHANGE_SEAT_RESULT]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomChangeSeatResult, AppEvent.BROADCAST_PRIVATE_ROOM_CHANGE_SEAT_RESULT),
    // 私人房解散操作，申请、同意、拒绝
    [GlobalCmdHead.CLIENT_COMMAND_JIFEN_DISMISS_OPT]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqPrivateRoomDismiss, null),
    // 广播私人房解散操作结果
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_DISMISS_OPT]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomDismiss, AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_RESULT),
    // 广播玩家在线状态
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_USER_OFFLINE_STATUS]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomOnlineStatus, AppEvent.BROADCAST_PRIVATE_ROOM_ONLINE_STATU),
    // 广播解散私人房0x80A3
    [GlobalCmdHead.SERVER_BROADCAST_DISMISS_GAME]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomDismissGame, AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_GAME),
    // 广播解散私人房0x80A2
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_DISMISS]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomDismissGame, AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_GAME_OLD),

    // 积分房请求再来一轮
    [GlobalCmdHead.CLIENT_COMMAND_JIFEN_ROOM_CONTINUE_PLAY]: CmdBinding(1, GPBWriteAndRead.Write.comm_reqPrivateRoomContinue, null),
    //积分房再来一轮返回结果
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_ROOM_CONTINUE_PLAY]: CmdBinding(0, GPBWriteAndRead.Read.comm_repPrivateRoomContinue, AppEvent.BROADCAST_PRIVATE_ROOM_CONTINUE),
    //积分房结算
    [GlobalCmdHead.SERVER_BROADCAST_JIFEN_RECORD_INFO]: CmdBinding(0, GPBWriteAndRead.Read.comm_broadcastPrivateRoomSettle, AppEvent.BROADCAST_PRIVATE_ROOM_SETTLE),
}

/** PHP命令的绑定 */
export const GlobalCmdBindingPHP = {
    //登录
    [GlobalCmdHeadPHP.PHP_CORE_LOGIN]: CmdBindingPHP(0, 0, "core.login", AppEvent.NET_FORWARD_USER_LOGIN_CORE),
    //游客登录
    [GlobalCmdHeadPHP.PHP_CORE_GUEST]: CmdBindingPHP(0, 0, "passport.guest", AppEvent.NET_FORWARD_USER_LOGIN_YOUKE),
    //保持会话
    [GlobalCmdHeadPHP.PHP_KEEPALIVE]: CmdBindingPHP(0, 0, "user.keepalive", AppEvent.NET_RECEIVE_KEEP_ALIVE),
    //请求php获取用户某个游戏的信息
    [GlobalCmdHeadPHP.PHP_GAME_PLAY_INFO]: CmdBindingPHP(0, 0, "user.playinfo", AppEvent.NET_RECEIVE_GAME_PLAY_INFO),

    //登录初始化
    [GlobalCmdHeadPHP.PHP_CORE_INIT]: CmdBindingPHP(0, 0, "core.init", AppEvent.NET_FORWARD_USER_LOGIN_CORE_INIT),
    //请求背包数据
    [GlobalCmdHeadPHP.PHP_PACKAGE_BAGLIST]: CmdBindingPHP(0, 0, "bag.boxlis", AppEvent.NET_CMD_RESP_USER_BACKPACK),
    [GlobalCmdHeadPHP.PHP_PACKAGE_USE]: CmdBindingPHP(0, 0, "bag.boxuse", AppEvent.NET_CMD_RESP_USER_BACKPACK_USE),
    [GlobalCmdHeadPHP.PHP_PACKAGE_SELL]: CmdBindingPHP(0, 0, "bag.reverse", AppEvent.NET_CMD_RESP_USER_BACKPACK_SELL),
    [GlobalCmdHeadPHP.PHP_PACKAGE_RECORD]: CmdBindingPHP(0, 0, "bag.boxRecord", AppEvent.NET_CMD_RESP_USER_BACKPACK_RECORD),
    [GlobalCmdHeadPHP.PHP_PACKAGE_CODE]: CmdBindingPHP(0, 0, "bag.getJdCode", AppEvent.NET_CMD_RESP_USER_BACKPACK_CODE),
    //商城请求购买道具
    [GlobalCmdHeadPHP.PHP_BUY_MALL_PROP]: CmdBindingPHP(0, 0, "shop.props", AppEvent.NET_CMD_RESP_BUY_MALL_PROP),

    //请求修改用户信息
    [GlobalCmdHeadPHP.PHP_UPDATE_USERINFO]: CmdBindingPHP(0, 0, "user.setuinfo", AppEvent.NET_FORWARD_SET_USERINFO),

    //获取用户等级配置
    [GlobalCmdHeadPHP.PHP_LEVEL_MODEL_CONFIG]: CmdBindingPHP(0, 0, "core.getLevelConfig", AppEvent.NET_FORWARD_LEVEL_MODEL_CONFIG),
    //请求自己的道具信息
    [GlobalCmdHeadPHP.PHP_PROPS_INFO]: CmdBindingPHP(0, 0, "props.propsCoreInfo", AppEvent.NET_FORWARD_PROPS_INFO),

    //请求新手注册配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_CFG]: CmdBindingPHP(0, 0, "residentactivity.getData", AppEvent.NET_FORWARD_NEW_PLAYER_CONFIG),
    //请求新手注册奖励列表
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PULL_NEW_PEOPLE_LIST]: CmdBindingPHP(0, 0, "residentactivity.getList", AppEvent.NET_FORWARD_NEW_PLAYER_GIFT_LIST),
    //新手注册领取（邀请）奖励
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PULL_NEW_PEOPLE_GET_REWARD_NEW]: CmdBindingPHP(0, 0, "residentactivity.receiveGiftPack", AppEvent.NET_FORWARD_NEW_PLAYER_REWARD),
    //限时折扣
    [GlobalCmdHeadPHP.PHP_HOLIDAYS_GIFTPACKAGE]: CmdBindingPHP(0, 0, "specialsgiftpack.getList", AppEvent.NET_FORWARD_HOLIDAYS_GIFTPACKAGE),

    //请求大厅游戏位列表配置
    [GlobalCmdHeadPHP.PHP_HALLVIEW_CONFIG]: CmdBindingPHP(0, 0, "system.gamesposCfg", AppEvent.NET_FORWARD_HALL_GAME_CONFIG),
    // 请求大厅游戏位的排序
    [GlobalCmdHeadPHP.PHP_HALLVIEW_CONFIG_SORT]: CmdBindingPHP(0, 0, "system.gamesposIds", AppEvent.NET_FORWARD_HALL_GAME_CONFIG_SORT),
    //快速开始配置
    [GlobalCmdHeadPHP.PHP_GET_FAST_START_CONFIG]: CmdBindingPHP(0, 0, "system.hallcfg", AppEvent.NET_FORWARD_HALL_QUICK_START_CONFIG),

    //请求在线人数
    [GlobalCmdHeadPHP.PHP_HALL_GAME_PLAYER_NUM]: CmdBindingPHP(0, 0, "system.statPlayersByGame", AppEvent.NET_FORWARD_ONLINE_PERSON),
    //请求子游戏场次中的房间列表
    [GlobalCmdHeadPHP.PHP_GAME_LEVEL_LIST]: CmdBindingPHP(0, 0, "system.getLevelInfoByGameV2", AppEvent.NET_FORWARD_GAME_LEVEL_ROOM_TAB),
    //请求场次人数
    [GlobalCmdHeadPHP.PHP_GAME_LEVEL_COUNT]: CmdBindingPHP(0, 0, "system.getLevelCnt", AppEvent.NET_FORWARD_GAME_LEVEL_PERSON_COUNT),

    [GlobalCmdHeadPHP.PHP_HALL_ACT_ENTER]: CmdBindingPHP(0, 0, "actenter.getData", AppEvent.NET_CMD_RESP_ACT_ENTER),

    //上报子游戏版本号
    [GlobalCmdHeadPHP.PHP_REPORT_GAME_VERSION]: CmdBindingPHP(0, 0, "system.saveGameVer", null),
    //破产文案
    [GlobalCmdHeadPHP.PHP_BANKRUPT_TOAST]: CmdBindingPHP(0, 0, "bankruptpack.bankruptpackToast", AppEvent.NET_FORWARD_BANKRUPT_TOAST),
    //新版破产礼包配置
    [GlobalCmdHeadPHP.PHP_GET_BANKRUPTPACK]: CmdBindingPHP(0, 0, "bankruptpack.getBankruptpackNew", AppEvent.NET_RESP_BANKRUPT_GIFT_CONF),
    //破产反馈数据
    [GlobalCmdHeadPHP.PHP_GET_BANKRUPT_FEEDBACK]: CmdBindingPHP(0, 0, "bankruptcyfeedback.getNewList", AppEvent.NET_RESP_BANKRUPT_FEEDBACK),
    //商品详情
    [GlobalCmdHeadPHP.PHP_GOODS_INFO]: CmdBindingPHP(0, 0, "shop.info", AppEvent.NET_FORWARD_GOODS_INFO),
    //创建订单
    [GlobalCmdHeadPHP.PHP_SEND_PAYMENT_ORDER]: CmdBindingPHP(0, 0, "order.create", AppEvent.NET_FORWARD_PAYMENT_ORDER),
    //上报订单信息
    [GlobalCmdHeadPHP.PHP_ROOM_PAY_SEND_ORDER]: CmdBindingPHP(0, 0, "order.creat_order_stat", AppEvent.NET_FORWARD_REPORT_PAY_ORDER),
    //新签到数据
    [GlobalCmdHeadPHP.PHP_SIGNINAWARD_SIGNINDATA]: CmdBindingPHP(0, 0, "signinaward.getSigninData", AppEvent.NET_FORWARD_SIGNIN_CONFIG),
    //新签到
    [GlobalCmdHeadPHP.PHP_SIGNINAWARD_NEWSIGNIN]: CmdBindingPHP(0, 0, "signinaward.sign", AppEvent.NET_FORWARD_SIGNIN_AWARD),
    //新签到连续奖励
    [GlobalCmdHeadPHP.PHP_SIGNINAWARD_CONTINUAWARD]: CmdBindingPHP(0, 0, "signinaward.receiveCtAward", AppEvent.NET_FORWARD_SIGNIN_CONTINU_AWARD),
    //请求邮件数据
    [GlobalCmdHeadPHP.PHP_EMAIL_DATA]: CmdBindingPHP(0, 0, "message.getMess", AppEvent.NET_CMD_RESP_WATCH),
    //请求邮箱奖励数据
    [GlobalCmdHeadPHP.PHP_EMAIL_REWARD]: CmdBindingPHP(0, 0, "user.getnewawards", AppEvent.NET_RESP_EMAIL_REWARD),
    //请求一键领取邮箱奖励
    [GlobalCmdHeadPHP.PHP_EMAIL_REWARD_ALL]: CmdBindingPHP(0, 0, "user.getAllReward", AppEvent.NET_RESP_EMAIL_REWARD_ALL),
    //请求删除邮件
    [GlobalCmdHeadPHP.PHP_EMAIL_DELETE]: CmdBindingPHP(0, 0, "message.delMsg", AppEvent.NET_RESP_EMAIL_DELETE),
    //请求弹框配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_MODAL_POPUP]: CmdBindingPHP(0, 0, "activitymodalpopup.getList", AppEvent.NET_CMD_RESP_POP_ADVERTISE),

    //限时折扣
    [GlobalCmdHeadPHP.PHP_HOLIDAYS_GIFTPACKAGE]: CmdBindingPHP(0, 0, "specialsgiftpack.getList", AppEvent.NET_FORWARD_HOLIDAYS_GIFTPACKAGE),
    // 活动配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_TASK_CONFIG]: CmdBindingPHP(0, 0, "appletactivity.getData", AppEvent.NET_CMD_RESP_TASK_ACT_CONFIG),
    //判断是否需要更新配置文件
    [GlobalCmdHeadPHP.PHP_GOODS_BASE]: CmdBindingPHP(0, 0, "shop.getgoodsbase", AppEvent.NET_RESP_GOODS_BASE),
    //首充接口
    [GlobalCmdHeadPHP.PHP_FIRST_PAY_CONFIG]: CmdBindingPHP(0, 0, "newfirstcharge.getFirstcharge", AppEvent.NET_RESP_FIRST_PAY_CONFIG),
    //幸运转盘
    [GlobalCmdHeadPHP.PHP_TURN_TABLE_CONFIG]: CmdBindingPHP(0, 0, "luckylottery.getData", AppEvent.NET_RESP_TURN_TABLE_CONFIG),
    [GlobalCmdHeadPHP.PHP_TURN_TABLE_REWARD]: CmdBindingPHP(0, 0, "luckylottery.lottery", AppEvent.NET_RESP_TURN_TABLE_DRAW_REWARD),
    [GlobalCmdHeadPHP.PHP_TURN_TABLE_EXTRA_REWARD]: CmdBindingPHP(0, 0, "luckylottery.getReward", AppEvent.NET_RESP_TURN_TABLE_EXTRA_REWARD),
    //添加到桌面请求领奖 
    [GlobalCmdHeadPHP.PHP_ADD_DESK_AWARD]: CmdBindingPHP(0, 0, "applet.desktocoin", AppEvent.NET_RESP_ADDDESK_AWARD),
    //请求上报接口
    [GlobalCmdHeadPHP.PHP_CLICK_REPORT]: CmdBindingPHP(0, 0, "report.userPortrait", AppEvent.REPORT_RESP_CLIENT_CLICK),
    ////////////////////////////////////////////比赛////////////////////////////////////////////
    //请求比赛列表
    [GlobalCmdHeadPHP.PHP_REQUEST_MATCH_LIST]: CmdBindingPHP(0, 0, "match.lists", AppEvent.NET_RESP_MATCH_LIST),
    //请求比赛详情
    [GlobalCmdHeadPHP.PHP_REQUEST_MATCH_DETAIL]: CmdBindingPHP(0, 0, "match.detail", AppEvent.NET_RESP_MATCH_DETAIL),
    //请求比赛基本数据
    [GlobalCmdHeadPHP.PHP_REQUEST_MATCH_BASIC]: CmdBindingPHP(0, 0, "match.basic", AppEvent.NET_RESP_MATCH_BASIC),
    //请求比赛战绩
    [GlobalCmdHeadPHP.PHP_MATCH_RECORD_STATISTICS]: CmdBindingPHP(0, 0, "user.matchstats", AppEvent.NET_RESP_MATCH_RECORD),
    [GlobalCmdHeadPHP.PHP_MATCH_RECORD_MATCH_LIST]: CmdBindingPHP(0, 0, "user.matchrecord", AppEvent.NET_RESP_MATCH_RECORD_LIST),
    ////////////////////////////////////////////私人房////////////////////////////////////////////   
    //请求银币场记录详情
    [GlobalCmdHeadPHP.PHP_GAME_RECORD_DETAIL]: CmdBindingPHP(0, 0, "user.pokerRecord", AppEvent.NET_RESP_GAME_RECORD_LIST),
    //请求私人房配置
    [GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_CONFIG]: CmdBindingPHP(0, 0, "system.privateroom", AppEvent.NET_RESP_PRIVATE_ROOM_CONFIG),
    //请求私人房约牌记录列表
    [GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_RECORD_LIST]: CmdBindingPHP(0, 0, "privateroom.records", AppEvent.NET_RESP_PRIVATE_ROOM_RECORD_LIST),
    //请求私人房约牌记录详情
    [GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_RECORD_DETAIL]: CmdBindingPHP(0, 0, "privateroom.detail", AppEvent.NET_RESP_PRIVATE_ROOM_RECORD_DETAIL),
    //约牌房邀请(增, 删, 改, 查, 查找key) 
    [GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE]: CmdBindingPHP(0, 0, "reserveroom.operate", AppEvent.NET_RESP_PRIVATE_ROOM_INVITE),
    //约牌房邀请(广播) 
    [GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE_BROADCAST]: CmdBindingPHP(0, 0, "reserveroom.broadcast", AppEvent.NET_RESP_PRIVATE_ROOM_INVITE_BROADCAST),
    //请求约局有奖配置
    [GlobalCmdHeadPHP.PHP_GIFT_RESERVE_POKER]: CmdBindingPHP(0, 0, "reservepoker.getData", AppEvent.NET_FORWARD_GIFT_RESERVE_POKER),
    //请求约局有奖配置奖励
    [GlobalCmdHeadPHP.PHP_GIFT_RESERVE_POKER_REWARD]: CmdBindingPHP(0, 0, "reservepoker.getReward", AppEvent.NET_FORWARD_GIFT_RESERVE_POKER_REWARD),
    //天梯分
    [GlobalCmdHeadPHP.PHP_LADDER_CONFIG]: CmdBindingPHP(0, 0, "game.ladderGrade", AppEvent.NET_CMD_RESP_LADDER_CONFIG),
    [GlobalCmdHeadPHP.PHP_RANK_DATA]: CmdBindingPHP(0, 0, "ladderrank.worldRank", AppEvent.NET_CMD_RESP_RANK_DATA),

    //天梯分奖励
    [GlobalCmdHeadPHP.PHP_RANK_REWARD_CONF]: CmdBindingPHP(0, 0, "miniseason.getData", AppEvent.NET_RESP_RANK_REWARD_CONF),
    [GlobalCmdHeadPHP.PHP_RANK_REWARD]: CmdBindingPHP(0, 0, "miniseason.receive", AppEvent.NET_RESP_RANK_REWARD),

    //获取银币大派送配置
    [GlobalCmdHeadPHP.PHP_GIFT_LARGE_DELIVERY_CONFIG]: CmdBindingPHP(0, 0, "silverdelivery.getData", AppEvent.NET_FORWARD_GIFT_LARGE_DELIVERY_CONFIG),
    //获取银币大派送奖励
    [GlobalCmdHeadPHP.PHP_GIFT_LARGE_DELIVERY_REWARD]: CmdBindingPHP(0, 0, "silverdelivery.getReward", AppEvent.NET_FORWARD_GIFT_LARGE_DELIVERY_REWARD),
    //获取银币大派送邀请列表
    [GlobalCmdHeadPHP.PHP_GIFT_LARGE_DELIVERY_LIST]: CmdBindingPHP(0, 0, "silverdelivery.getInviteList", AppEvent.NET_FORWARD_GIFT_LARGE_DELIVERY_LIST),

    //约牌房语音(广播) 
    [GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_CHAT_VOICE_BROADCAST]: CmdBindingPHP(0, 0, "asr.getFace", AppEvent.NOTIFY_CHAT_VOICE),
    // 刷新用户资产
    [GlobalCmdHeadPHP.PHP_GET_USERINFO]: CmdBindingPHP(0, 0, "user.getuinfo", AppEvent.UPDATE_USER_PROPERTY),

    ////////////////////////////////////////////活动////////////////////////////////////////////
    //请求新游体验配置
    [GlobalCmdHeadPHP.PHP_GIFT_VISITOR]: CmdBindingPHP(0, 0, "gameexperience.getData", AppEvent.NET_FORWARD_GIFT_VISITOR),
    //请求新游体验奖励
    [GlobalCmdHeadPHP.PHP_GIFT_VISITOR_REWARD]: CmdBindingPHP(0, 0, "gameexperience.receive", AppEvent.NET_FORWARD_GIFT_VISITOR_REWARD),
    //请求新游体验完成任务
    [GlobalCmdHeadPHP.PHP_GIFT_VISITOR_COMPLETE]: CmdBindingPHP(0, 0, "gameexperience.finish", AppEvent.NET_FORWARD_GIFT_VISITOR_COMPLETE),

    //请求幸运红包配置
    [GlobalCmdHeadPHP.PHP_GIFT_REDBAG]: CmdBindingPHP(0, 0, "luckyred.getData", AppEvent.NET_FORWARD_GIFT_REDBAG),
    //幸运红包领取奖励
    [GlobalCmdHeadPHP.PHP_GIFT_REDBAG_RECEIVE]: CmdBindingPHP(0, 0, "luckyred.receive", AppEvent.NET_FORWARD_GIFT_REDBAG_REWARD),
    //幸运红包发送分享
    [GlobalCmdHeadPHP.PHP_GIFT_REDBAG_SEND_SHARE]: CmdBindingPHP(0, 0, "luckyred.sendShare", AppEvent.NET_FORWARD_GIFT_REDBAG_SHARE),
    //幸运红包发送订阅
    [GlobalCmdHeadPHP.PHP_GIFT_REDBAG_SUB]: CmdBindingPHP(0, 0, "wxmsgsub.subscribe", AppEvent.NET_FORWARD_GIFT_REDBAG_SUB),
    // 获取广场列表数据
    [GlobalCmdHeadPHP.PHP_HALL_SQUARE]: CmdBindingPHP(0, 0, "newsquare.getData", AppEvent.NET_RESQ_HALL_SQUARE),

    //请求腊肉配置
    [GlobalCmdHeadPHP.PHP_GIFT_BACON]: CmdBindingPHP(0, 0, "partyreal.getData", AppEvent.NET_FORWARD_GIFT_BACON),
    //领取腊肉换购票
    [GlobalCmdHeadPHP.PHP_GIFT_BACON_GETTICKET]: CmdBindingPHP(0, 0, "partyreal.receive", AppEvent.NET_FORWARD_GIFT_BACON_GETTICKET),
    //请求腊肉换购实物
    [GlobalCmdHeadPHP.PHP_GIFT_BACON_EXCHANGE]: CmdBindingPHP(0, 0, "partyreal.exchange", AppEvent.NET_FORWARD_GIFT_BACON_EXCHANGE),

    //请求游戏圈配置
    [GlobalCmdHeadPHP.PHP_GIFT_CLUB]: CmdBindingPHP(0, 0, "gameclub.getData", AppEvent.NET_FORWARD_GIFT_CLUB),

    //请求游戏圈奖励
    [GlobalCmdHeadPHP.PHP_GIFT_CLUB_REWARD]: CmdBindingPHP(0, 0, "gameclub.receive", AppEvent.NET_FORWARD_GIFT_CLUB_REWARD),
    //请求添加到我的小程序领奖
    [GlobalCmdHeadPHP.PHP_ADD_MY_WXAMP]: CmdBindingPHP(0, 0, "addmywxamp.receive", AppEvent.NET_RESP_ADDMYWXAMP_AWARD),
    // 升降场礼包
    [GlobalCmdHeadPHP.PHP_ROOM_LEVEL_GIFT_CONFIG]: CmdBindingPHP(0, 0, "shop.liftGiftPack", AppEvent.NET_RECEIVE_ROOM_LEVEL_GIFT),
    // 请求互动数据发奖
    [GlobalCmdHeadPHP.PHP_INTERACTIVE_REWARD]: CmdBindingPHP(0, 0, "wxfriendcoin.sendCoin", AppEvent.NET_CMD_RESP_INTERACTIVE_DATA),
    // 请求互动开关配置
    [GlobalCmdHeadPHP.PHP_INTERACTIVE_CONF]: CmdBindingPHP(0, 0, "wxfriendcoin.getConf", AppEvent.NET_RESP_SEND_REWARD_CONF),
    // 破产补助上报
    [GlobalCmdHeadPHP.PHP_BANKRUPT_NITICE]: CmdBindingPHP(0, 0, "bankruptpack.notice", AppEvent.NET_CMD_RESP_BANKRUPT_NOTICE),
    
    //请求新手/回归活动合集配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_COLLECTION]: CmdBindingPHP(0, 0, "newbiereturn.getData", AppEvent.NET_FORWARD_ACTIVITY_COLLECTION_CONFIG),
    //请求新手/回归活动合集累计签到翻倍、领奖
    [GlobalCmdHeadPHP.PHP_SIGNIN_REWARD]: CmdBindingPHP(0, 0, "newbiereturn.sign", AppEvent.NET_FORWARD_SIGNIN_REWARD),
    //请求新手/回归活动合集玩牌任务、积分奖励
    [GlobalCmdHeadPHP.PHP_PLAYGAME_REWARD]: CmdBindingPHP(0, 0, "newbiereturn.taskRcv", AppEvent.NET_FORWARD_PLAYGAME_REWARD),
    //请求新手/回归活动合集玩牌分享任务
    [GlobalCmdHeadPHP.PHP_PLAYGAME_SHARE_REWARD]: CmdBindingPHP(0, 0, "newbiereturn.taskShare", AppEvent.NET_FORWARD_SHARE_REWARD),

    //请求约局大比拼配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_APPOINTMENT]: CmdBindingPHP(0, 0, "friendcompete.getData", AppEvent.NET_FORWARD_APPOINTMENT_CONFIG),
    //请求约局大比拼报名
    [GlobalCmdHeadPHP.PHP_JOIN_ACTIVITY_APPOINTMENT]: CmdBindingPHP(0, 0, "friendcompete.apply", AppEvent.NET_FORWARD_APPOINTMENT_JOIN),
    //请求约局大比拼报名
    [GlobalCmdHeadPHP.PHP_SUB_ACTIVITY_APPOINTMENT]: CmdBindingPHP(0, 0, "wxmsgsub.subscribe", AppEvent.NET_FORWARD_APPIONTMENT_SUB),
    //大厅底部推荐活动配置
    [GlobalCmdHeadPHP.PHP_BUBBLE_CONFIG]: CmdBindingPHP(0, 0, "bubblecfg.getData", AppEvent.NET_BUBBLE_CONFIG),
     
    //请求拉新实物配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PHYSICAL_REWARD]: CmdBindingPHP(0, 0, "welcomegift.getData", AppEvent.NET_FORWARD_PHYSICAL_REWARD_CONFIG),
    //请求拉新实物抽奖
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PHYSICAL_REWARD_LOTTERY]: CmdBindingPHP(0, 0, "welcomegift.lottery", AppEvent.NET_FORWARD_PHYSICAL_REWARD_REWARD),
    //请求拉新实物邀请列表
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PHYSICAL_REWARD_INVITE]: CmdBindingPHP(0, 0, "welcomegift.inviteList", AppEvent.NET_FORWARD_PHYSICAL_REWARD_LIST),

    //请求周卡配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_WEEKCARD]: CmdBindingPHP(0, 0, "weekcard.getData", AppEvent.NET_FORWARD_WEEKCARD_CONFIG),
    //请求周卡发奖
    [GlobalCmdHeadPHP.PHP_REWARD_ACTIVITY_WEEKCARD]: CmdBindingPHP(0, 0, "weekcard.receive", AppEvent.NET_FORWARD_WEEKCARD_REWARD),

    //请求幸运银币配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_LUCKLYSILVER]: CmdBindingPHP(0, 0, "baoxiang.getData", AppEvent.NET_FORWARD_LUCKLY_SILVER_CONFIG),
    //请求幸运银币折扣
    [GlobalCmdHeadPHP.PHP_LOTTERY_ACTIVITY_LUCKLYSILVER]: CmdBindingPHP(0, 0, "baoxiang.getData", AppEvent.NET_FORWARD_LUCKLY_SILVER_LOTTERY),

    //请求客服反馈配置
    [GlobalCmdHeadPHP.PHP_CUSTOMER_CONFIG]: CmdBindingPHP(0, 0, "kfquestion.getData", AppEvent.NET_FORWARD_CUSTOMER_CONFIG),
    // 请求互动道具配置
    [GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG]: CmdBindingPHP(0, 0, "interactiveprop.getData", AppEvent.NET_INTERACTIVE_PROP_CONFIG),
    // 房间内使用互动道具
    [GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_USE]: CmdBindingPHP(0, 0, "props.consume", AppEvent.NET_INTERACTIVE_PROP_USE),
    
    //请求摇钱树配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_CASHCOW]: CmdBindingPHP(0, 0, "moneytree.getData", AppEvent.NET_FORWARD_CASH_COW_CONFIG),

    // 兑换商场帮助配置
    [GlobalCmdHeadPHP.PHP_DIAMOND_DMDCAPTION]: CmdBindingPHP(0, 0, "diamond.dmdcaption", AppEvent.NET_DIAMOND_SHOP_EVENT_HELP),
    // 获取兑换商城tab配置
    [GlobalCmdHeadPHP.PHP_DIAMOND_DMDINIT]: CmdBindingPHP(0, 0, "diamond.dmdtabs", AppEvent.NET_DIAMOND_SHOP_EVENT_TAB),
    // 获取tab下指定类型的商品列表
    [GlobalCmdHeadPHP.PHP_DIAMOND_DMDTABGOODS]: CmdBindingPHP(0, 0, "diamond.dmdtabgoods", AppEvent.NET_DIAMOND_SHOP_EVENT_LIST),
    // 兑换券商品购买
    [GlobalCmdHeadPHP.PHP_SHOP_DIAMOND_BUY]: CmdBindingPHP(0, 0, "diamond.buy", AppEvent.NET_DIAMOND_SHOP_EVENT_BUY),
    // 兑换券购买记录
    [GlobalCmdHeadPHP.PHP_SHOP_DIAMOND_RECORD]: CmdBindingPHP(0, 0, "diamond.record", AppEvent.NET_DIAMOND_SHOP_EVENT_RECORD),
    // 看视频签到
    [GlobalCmdHeadPHP.PHP_SIGNINAWARD_VIDEO]: CmdBindingPHP(0, 0, "signinaward.signByVideo", AppEvent.NET_SIGNINAWARD_VIDEO),

    //请求牌神令配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_CARDGOD]: CmdBindingPHP(0, 0, "cardgodorder.getData", AppEvent.NET_FORWARD_CARD_GOD_CONFIG),
    //请求牌神令等级奖励
    [GlobalCmdHeadPHP.PHP_ACTIVITY_CARDGOD_LEVEL_REWARD]: CmdBindingPHP(0, 0, "cardgodorder.rcvByLevel", AppEvent.NET_FORWARD_CARD_GOD_LEVEL_REWARD),
    //请求牌神令任务奖励
    [GlobalCmdHeadPHP.PHP_ACTIVITY_CARDGOD_TASK_REWARD]: CmdBindingPHP(0, 0, "cardgodorder.rcvByTask", AppEvent.NET_FORWARD_CARD_GOD_TASK_REWARD),

    //请求游戏圈配置
    [GlobalCmdHeadPHP.PHP_GIFT_CLUB]: CmdBindingPHP(0, 0, "gameclub.getData", AppEvent.NET_FORWARD_GIFT_CLUB),
    //请求游戏圈奖励
    [GlobalCmdHeadPHP.PHP_GIFT_CLUB_REWARD]: CmdBindingPHP(0, 0, "gameclub.receive", AppEvent.NET_FORWARD_GIFT_CLUB_REWARD),

    //直播活动
    [GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_CONFIG]: CmdBindingPHP(0, 0, "liveact.getData", AppEvent.NET_LIVEACT_CONFIG),
    [GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_RECORD]: CmdBindingPHP(0, 0, "liveact.record", AppEvent.NET_LIVEACT_RECORD),
    [GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_REWARD]: CmdBindingPHP(0, 0, "liveact.receive", AppEvent.NET_LIVEACT_RECEIVE),

    //请求VIP配置
    [GlobalCmdHeadPHP.PHP_VIP_CONF]: CmdBindingPHP(0, 0, "vipnoble.getData", AppEvent.NET_RESP_VIP_CONFIG),
    [GlobalCmdHeadPHP.PHP_VIP_GIFT_REWARD]: CmdBindingPHP(0, 0, "vipnoble.rcv", AppEvent.NET_RESP_VIP_GIFT_REWARD),

    //请求存钱罐配置
    [GlobalCmdHeadPHP.PHP_ACTIVITY_PIGGYBANK_CONFIG]: CmdBindingPHP(0, 0, "superpiggybank.getData", AppEvent.NET_FORWARD_PIGGY_BANK_CONFIG),

    //对局宝箱
    [GlobalCmdHeadPHP.PHP_GAME_BOX_CONF]: CmdBindingPHP(0, 0, "gamebaoxiang.getData", AppEvent.NET_RESP_GAME_BOX_CONFIG),

    //免费奖励
    [GlobalCmdHeadPHP.PHP_FREE_REWARD_CONF]: CmdBindingPHP(0, 0, "sharevideo.getData", AppEvent.NET_FORWARD_FREE_REWARD_CONFIG),
    [GlobalCmdHeadPHP.PHP_FREE_REWARD_REWARD]: CmdBindingPHP(0, 0, "sharevideo.rcv", AppEvent.NET_FORWARD_FREE_REWARD_REWARD),

    /** 游戏内活动入口开关 */
    [GlobalCmdHeadPHP.PHP_GAME_ACTIVITY_SWITCH]: CmdBindingPHP(0, 0, "system.getPokeractenter", AppEvent.NET_GAME_ACTIVITY_SWITCH),
    // 疯狂礼包活动
    [GlobalCmdHeadPHP.PHP_SUPER_PAY_ACTIVITY]: CmdBindingPHP(0, 0, "supercarnival.getData", AppEvent.NET_SUPER_PAY_ACTIVITY),
    [GlobalCmdHeadPHP.PHP_SUPER_PAY_REWARD]: CmdBindingPHP(0, 0, "supercarnival.rcvFree", AppEvent.NET_SUPER_PAY_REWARD),
}