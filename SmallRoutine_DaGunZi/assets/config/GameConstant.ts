/**
 * 常量
 * Name : GameConstant 
 * URL : db : //assets/config/GameConstant.ts
 * Time : Fri Apr 08 2022 18 : 23 : 42 GMT+0800 (中国标准时间)
 * Author : xueya
 * 常量类
 */

/** 本地数据存储key */
export const StoreKey = {
	//音效{0-1 0为关}
	SYS_EffectVolume: "sys_effectVolume",
	//音乐{0-1 0为关}
	SYS_MusicVolume: "sys_musicVolume",
	//静音(boolean)
	SYS_CloseAllMusic: "sys_closeAllMusic",
	//震动(boolean)
	SYS_Shock: "sys_shock",
	//聊天(boolean)
	SYS_Chat: "sys_chat",
	//读牌(boolean)
	SYS_ReadCard: "readCard",
	//用户登录账号的历史信息
	LOGIN_USER_HISTORY: "login_history",
	//上次登录成功的信息
	LOGIN_LAST_INFO: "login_last_info",
	//上次协议勾选状态
	LOGIN_LAST_CHECK_AGREE: "login_last_check_agree",
	//登录成功次数的记录
	LOGIN_SUCCESS_COUNT: "login_success_count",
	//打开新手礼包的时间
	ACTIVITY_LAST_OPEN_TIME: "last_open_view_activity",
	/** 用户上次登录成功的时间 */
	USER_LOGIN_LAST_TIME: "user_login_last_time_{0}",
	/** 用户今日事件 uid-key*/
	USER_TODAY_EVENT: "user_today_event_{0}",
	/** 用户腾讯广告id */
	USER_TRACE_ID: "user_trace_id",
	/** 用户登录历史 */
	USER_LOGIN_HISTORY_List: "user_login_history_list_{0}",
}
/** 游戏运行的阶段 */
export const AppRunLife = {
	/** main场景运行 */
	MainScence: "main-scene",
	/** run场景运行 */
	RunScence: "run-scene",
	/**  登录:即将打开界面(脚本都没加载) */
	Login_Will_Open: "login-will-open",
	/**  登录:已经打开界面(Ui调用了onStart) */
	Login_Opened: "login-opened",
	/**  登录:已经关闭界面(Ui调用了destory) */
	Login_Closed: "login-closed",
	/**  大厅:即将打开界面(脚本都没加载) */
	Hall_Will_Open: "hall-will-open",
	/**  大厅:已经打开界面(Ui调用了onStart) */
	Hall_Opened: "hall-opened",
	/**  大厅:已经关闭界面(Ui调用了destory) */
	Hall_Closed: "hall-closed",
	/**  游戏:即将打开界面(脚本都没加载) */
	Game_Will_Open: "game-will-open",
	/**  游戏:已经打开界面(Ui调用了onStart) */
	Game_Opened: "game-opened",
	/** 游戏:已经关闭界面(Ui调用了destory) */
	Game_Closed: "game-closed",
}

/** 要加载的步骤配置 */
export enum PkgLoaderTaskList {
	/** 即将进入Login界面 */
	Main,
	/** 即将进入login界面 */
	Login,
	/** 即将进入Hall界面 */
	Hall,
	/** 即将进入Game界面 */
	Game,

}

/** 登录状态码定义 */
export const LoginStateCode = {

	/** wx平台登录code获取失败 */
	platform_fail_wx_logincode: 1,
	/** wx获取用户信息失败(已取得授权)*/
	platform_fail_wx_userinfo: 2,
	/** wx用户未获得授权*/
	platform_fail_wx_notAuthSetting: 3,
	/** wx用户拒绝授权*/
	platform_fail_wx_notAgreeAuthSetting: 4,

	/** wx创建授权按钮失败 原因是未获得平台登录code*/
	platform_fail_wx_logincode_authSettingBtn: 5,
	/** wx使用code获取sessio失败*/
	platform_fail_wx_code2session_error: 6,
	/** wx使用获取accert_token失败*/
	platform_fail_wx_access_token_error: 7,


}

/** 用户登录方式 */
export const UserLoginType = {
	NONE: -1,               // 默认
	Token: 1,
	Acount: 2,
	BoyaaPassportResetPsd: 3,//博雅通行证重置密码
	Notoken: 4,              //游客登陆
	BoyaaPassportRegister: 5,  //博雅通行证注册
	BoyaaPassportLogin: 6,  //博雅通行证登录
	TaobaoLogin: 10,         //淘宝账号登录
	Qihu360Login: 11,        //360账号登录
	HeYouXiLogin: 12,        //移动基地联运(和游戏)
	AiYouXiLogin: 13,        //爱游戏联运
	HuaWei: 14,             //华为登录
	OPPO: 15,                // oppo登陆
	WechatLogin: 18,        //微信登录
	AppleLogin: 20,         //apple登录
	VIVO: 19,                // vivo登陆
};
/** 用户类型 */
export const UserUType = {
	None: -1, //没有登录过
	Guest: 1, //试玩登录
	BoyaaPassport: 2, //博雅通行证
	Sina: 3, //新浪/微游戏
	Tencent: 4, //腾讯
	Taobao: 5, //淘宝
	Qihu360: 6, //360
	HeYouXi: 7, //移动基地联运(和游戏)
	AiYouXi: 8, //爱游戏
	HuaWei: 9, //华为
	OPPO: 11,  // oppo
	Wechat: 14, //微信
	Apple: 16, //apple
	VIVO: 15,  //vivo
};

//用户身份
export const UserIdentity = {
	Normal: 0,     //普通用户
	Rmb: 1,        //付费用户
	Vip: 2,        //vip用户
	RmbAndVip: 3,  //既是付费用户又是vip用户
};

//用户道具类型定义
export const UserPropsType = {
	TYPE_VIP: 1, //vip
	TYPE_VIP_HEAD: 2, //专属头像
	TYPE_VIP_KICK: 3, //踢人
	TYPE_VIP_MAGU: 4, //马股提示
	TYPE_VIP_GAME: 5, //专属比赛
	TYPE_VIP_FACE: 6, //专属表情
	TYPE_VIP_DEG: 7, //VIP破产
	TYPE_VIP_LOG: 8, //签到奖励
	TYPE_MATCHCARD_LOW: 9, //初级参赛券
	TYPE_BUQIANCARD: 10, //补签卡
	// 200~249为社交道具
	TYPE_ROSE: 200,	// 鲜花
	TYPE_EGG: 201,	// 鸡蛋
	TYPE_SHOES: 202,	// 拖鞋
	TYPE_BOMB: 203,	// 炸弹
	TYPE_SILVER: 150,  // 银元
}

//游戏记录状态
export const UserGameRecodeState = {
	Lose: -1,          //输
	Draw: 0,           //平局
	Win: 1,            //赢
	WinMax: 2,         //最大赢钱数
	LadderScore: 3,    //天梯分
}
/** 房间状态 */
export const GameRoomState = {
	STATUS_NORMAL: 0,   //未开始
	STATUS_READY: 1,    //开始准备
	STATUS_READED: 2,   //已经准备了
	STATUS_START: 3,     //游戏开始
	STATUS_PLAYING: 4,  //开始玩
	STATUS_GAMEOVER: 5,  //结算中
	STATUS_EXITSUCCESS: 6,  //退出成功
}
//房间配置
export const GameRoomLevelConf = {

	XINSHOU_ROOMID: 12,       //新手场

	PRIVATE_ROOMID: 100,     //私人房银币场
	PRIVATE_ROOMID_CRYSTAL: 10100,//私人房金条场
	PRIVATE_ROOMID_JIFEN: 30100,//私人房积分场

	MATCH_DINGJU_ROOMID: 500, //定局赛
	MATCH_XIANSHI_ROOMID: 600, //限时赛
	MATCH_DINGSHI_ROOMID: 700, //定时赛

	//私人房
	privateRoomLevel: [
		100,             //私人房银币场,100
		10100,          //私人房金条场,10100
		30100,          //私人房积分场,30100
	],

	//比赛房
	matchRoomLevel: [
		500, //定局赛,500
		600, //限时赛,600
		700 //定时赛,700
	]
}

/** 用户登录错误码 */
export const UserLoginFailCode = {
	ERR_MOVE_SERVER: 1004, //server迁服
	ERR_FOBID_GUEST_LOGIN: 1051, //禁止试玩账号登录
	ERR_FORBID_VIRTUAL_MACHINE_LOGIN: 1070, //禁止模拟器登录
	ERR_STOP_SERVER: 1, //停服
	ERR_DISABLE_ACCOUNT: 1003, //账号被封
	ERR_DISABLE_GUEST: 1038, // 不允许游客登录
	ERR_VerifyCode_ERROR: 1074, //验证码错误
	ERR_REG_IDIOM_ERROR: 1076, //注册__需要成语验证码
	ERR_REG_PHONENUMBER_ERROR: 1077, //注册__需要手机号码注册
	ERR_LOGIN_BINDPHONE_ERROR: 1078, //需要绑定手机后登录
	ERR_LOGIN_IDIOM_ERROR: 1079, //需要成语验证码
	ERR_LOGIN_OVER_TIMES: 1080, //登录验证超过次数
	ERR_LOGIN_ANTIADDICTION_EXIT: 1088, // 登录失败，触发实名认证或防沉迷，强制退出游戏
	ERR_LOGIN_ANTIADDICTION_NOTICE: 1089, // 登录失败，提示需要实名认证
	ERR_LOGIN_ANTIADDICTION: 1090, // 登录失败，需要实名认证
	ERR_LOGIN_NOTICE: 1091, // 登录失败，弹窗提示
}
/** 玩家登录状态 */
export const UserLoginState = {
	None: 0, 			//没登录
	Logining: 1,		//正在登录中
	Switching: 2,		//切换账户中
	LoginSuccess: 3,	//登录成功
	LoginFailed: 4,	//登录失败
	Offline: 5,		//网络断线
	Kicked: 6,			//被踢出房间
	MultiDeviceLogin: 7,	//异地登录
	PhpKickout: 8,      //在后台管理页上被踢
	SessionTimeOut: 9,  //会话超时
	ServerStop: 10,      //server停服
	DisableAccount: 1003,	//账户被禁用了
	ForbidGuestLogin: 1051, //禁止试玩登录
}
/** 玩家破产状态 */
export const UserBankUpState = {
	/** 假破产 */
	Fake: -1,
	/**没有破产  */
	None: 0,
	/**真破产 */
	Real: 1,
}
/** 玩家破产类型 */
export const UserBankUpType = {
	/** 保险箱资产足够 */
	BANKRUPT_TYPE_SAFEBOX: 1,
	/** 当前还有破产补助可领取 */
	BANKRUPT_TYPE_BANKRUPT: 2,
	/** 当前无破产补助可领取 */
	BANKRUPT_TYPE_OVER: 3,
	/** 破产最低银币数量 */
	BANKRUPT_TYPE_MINI: 3000,
}
/** 破产弹窗类型 */
export const BankupDialogType = {
	FIRST_SAFEBOX: 1,                // 保险箱资产足够，首充+保险箱取款        弹窗1
	BANKRUPT_SAFEBOX: 2,             // 保险箱资产足够，破产礼包+保险箱取款        弹窗2
	BANKRUPT_FIRST: 3,               // 有破产补助：首充+破产补助          弹窗3
	BANKRUPT_BANKRUPTGIFT: 4,        // 有破产补助：破产礼包+破产补助          弹窗4
	FIRST_NOBANKRUPT: 5,             // 无破产补助：首充+无破产补助提示     弹窗5
	BANKRUPTGIFT_NOBANKRUPT: 6,      // 无破产补助：破产礼包+无破产补助提示     弹窗6
	GIVE_UP: 7,                      // 游戏认输界面，调用破产礼包。屏蔽 破产补助+首充+保险箱逻辑，隐藏"去商城"和"回到大厅"

}
/** 商品分类ID */
export const GoodsListID = {
	MarketGold: 1,					//商城银币商品信息
	MarketVip: 2,					//商城VIP商品信息
	MarketProp: 3,					//商城道具商品信息
	MarketHot: 4,					//商城促销商品信息  (2.0没用了)
	MarketCrystal: 12,				//商城金条商品信息

	Broken: 5,					    //破产商品

	HallPlus: 6,					//快捷支付大厅加号
	RoomPay: 7,					    //快捷支付房间内 （这个列表会根据gameid 和 level而变化）
	VipCharge: 8,					//VIP支付

	FirstRecharge: 9,					//首冲
	SecondePay: 10,					//二次付费

	Degrade: 11,					//快捷支付入场 降级、入场 （这个列表会根据gameid 和 level而变化）
	AgentCard: 999,					//代理年卡

	// FisrtPay : 17,//首充模块
	Bankruptcy: 19,					//破产新窗口
	MarketGoldLevelChange: 20,		// 商城升级礼包商品信息
	MallSlotMachine: 21,            //商城老虎机
	RoomLevelDown: 22,              //降场商品配置
	safebox: 23,                    //保险箱商品
	bankrupt_firstPay: 24,					// 破产首充
	dressUp: 25,					//装扮商品
	GiftPack: 26,					//礼包商品
	// BankruptcyFeedBack : 27,					//破产新窗口  旧的，不用了
	limitPack: 28,					//限时折扣礼包
	newYearPack: 29,			    // 超值福利（新年活动）
	BankruptcyFeedBack: 30,		    //破产新窗口
	GiftPackDaily: 31,              // 每日礼包
	piggyBank: 32,                  // 存钱罐
}


/** 商品的货币类型 */
export const GoodMoneyType = {
	rmb: 1,       //人民币
	gold: 2, 	   //银币
	diamond: 3,   //兑换券
}
/** 支付结果状态 */
export const AppPayResult = {
	/** 不支持 */
	UNINE: -1,
	/** 成功 */
	SUCCESS: 0,
	/** 失败 */
	FAIL: 1,
}
/** 默认支持的游戏ID */
export const GameDefault = {
	"DAGUNZI": 202,
}


/** 充值上报 */
export const UBPaySceneConfig = {
	kHallMarketGold: "1",                           //大厅商城银币
	kHallMarketVip: "2",                            //大厅商城VIP购买
	kHallMarketCrystal: "19",                       //大厅商城金条购买 

	kHallBroken: "3",                               //大厅破产
	//kGameLevelList                              : "4",            //游戏列表
	//kHallUserInfo                            : "5",               //个人资料(没有用，会跳转到商城)
	//kHallRankList                            : "6",               //排行榜(没有用，会跳转到商城)
	//KRoomRecharge                            : "7",               //房间充值(目前包含了 工具条和桌面上的按钮 已被拆分)
	KRoomBrokenRecharge: "8",                      //房间破产
	//KMatchApplyRecharge                         : "9",               //赛事
	//kGameFinishRecharge                         : "10",               //游戏结束充值
	KGameDescendRecharege: "11",                   //降场充值

	//kRoomToolBarRecharge                        : "12",               //房间工具条充值
	kRoomTableRecharge: "13",                                           //房间桌面充值
	//kRoomVipPropRecharge                        : "14",               //房间桌面上的vip充值(如马股vip充值)
	kRoomChatWndVipRecharge: "15",                  //房间聊天框购买vip
	kRoomUserInfoVipRecharge: "16",                 //房间个人信息Vip充值（踢人充值）

	//kActivityRecharge                           : "17",               //活动中心直接调用充值
	kAgencyRecharge: "18",                          //代理商充值

	kMatchMarketGold: "20",                         //比赛商城银币
	kMatchMarketCrystal: "21",                      //比赛商城金条
	kMatchMarketVip: "22",                          //比赛商城vip
	kPrivateRoomMarketGold: "23",                   //私人房商城银币
	kPrivateRoomMarketCrystal: "24",                //私人房商城金条
	kPrivateRoomMarketVip: "25",                    //私人房商城vip
	kBankruptMarketGold: "26",                      //破产商城银币
	kBankruptMarketCrystal: "27",                   //破产商城金条
	kBankruptMarketVip: "28",                       //破产商城vip
	kRankMarketGold: "29",                          //排行榜商城银币
	kRankMarketCrystal: "30",                       //排行榜商城金条
	kRankMarketVip: "31",                           //排行榜商城vip
	kTaskMarketGold: "32",                          //任务商城银币
	kTaskMarketCrystal: "33",                       //任务商城金条
	kTaskMarketVip: "34",                           //任务商城vip
	kPrivateRoomButtonMarketGold: "35",             //私人房按钮商城银币
	kPrivateRoomButtonMarketCrystal: "36",          //私人房按钮商城金条
	kPrivateRoomButtonMarketVip: "37",              //私人房按钮商城vip
	kHallButtonMarketGold: "38",                    //大厅按钮商城银币
	kHallButtonMarketCrystal: "39",                 //大厅按钮商城金条
	kHallButtonMarketVip: "40",                     //大厅按钮商城vip
	kCommonJumpMarketGold: "41",                    //统一跳转商城银币(活动中心)
	kCommonJumpMarketCrystal: "42",                 //统一跳转商城金条(活动中心)
	kCommonJumpMarketVip: "43",                     //统一跳转商城vip(活动中心)
	//kUserInfoMarketGold                         : "44",               //个人信息商城银币（拆分）
	//kUserInfoMarketCrystal                      : "45",               //个人信息商城金条（拆分）
	//kUserInfoMarketVip                          : "46",               //个人信息商城vip（拆分）
	kHallGameMarketGold: "47",                      //大厅子游戏选场商城银币
	kHallGameMarketCrystal: "48",                   //大厅子游戏选场商城金条购买 
	kHallGameMarketVip: "49",                       //大厅子游戏选场商城VIP购买
	kHallUserInfoMarketGold: "50",                  //大厅个人信息商城银币
	kHallUserInfoMarketCrystal: "51",               //大厅个人信息商城金条
	kHallUserInfoMarketVip: "52",                   //大厅个人信息商城vip
	kMatchUserInfoMarketGold: "53",                 //比赛个人信息商城银币
	kMatchUserInfoMarketCrystal: "54",              //比赛个人信息商城金条
	kMatchUserInfoMarketVip: "55",                  //比赛个人信息商城vip
	kPrivateUserInfoMarketGold: "56",               //私人房个人信息商城银币
	kPrivateUserInfoMarketCrystal: "57", //私人房个人信息商城金条
	kPrivateUserInfoMarketVip: "58",     //私人房个人信息商城vip
	kPrivateCreateRoom: "59",            //私人房创建房间
	kPrivateEnterRoom: "60",             //私人房进入房间
	KInvitationalMatchCreate: "61",      //邀请赛创建
	KInvitationalMatchSignup: "62",      //邀请赛报名
	kMatchSignup: "63",                  //比赛列表报名
	kMatchSignupNext: "64",              //比赛报名下一场
	kHallGameLevelEnter: "65",           //大厅子游戏场次进入
	kHallGameUserInfoMarketGold: "66",   //大厅子游戏选场个人资料商城银币
	kHallGameUserInfoMarketCrystal: "67",//大厅子游戏选场个人资料商城金条
	kHallGameUserInfoMarketVip: "68",    //大厅子游戏选场个人资料商城vip
	kRoomMenuBarMarket: "69",            //房间菜单商城
	kRoomGameRecharge: "80",             //子游戏发起的支付（房间桌面上的vip充值和游戏结束充值）
	kMatchMarketButtonGold: "81",        //比赛场按钮商城银币
	kMatchMarketButtonCrystal: "82",     //比赛场按钮商城金条
	kMatchMarketButtonVip: "83",         //比赛场按钮商城vip
	kFirstPay_1: "93",            		 //登录弹出的首充礼包
	kFirstPay_2: "94",            		 //大厅icon进入的首充礼包
	kFirstPay_3: "95",            		 //破产时弹出的首充礼包
	KExitRecharge: "96",          		 //退出时弹出的充值
	KBankrupt_1: "97",            		 //手动领取弹窗付费
	KBankrupt_2: "98",            		 //自动领取弹窗付费
	kHallGameLevelEnterBankrupt: "99",   //大厅子游戏破产状态下进入
	KMallSlotMachineRecharge1: "100",    //商城老虎机的充值(自动弹出)
	KMallSlotMachineRecharge2: "101",    //商城老虎机的充值(手动点击)
	KGameLevelUp: "102",                 //升场礼包购买
	KGameLevelDown: "103",               //降场礼包购买
	KSafebox: "104",                     //保险箱支付
	KBankruptFeedBack: "105",            //破产回馈请求
	KAeroplanChess: "106",               //向前冲活动付费
	KHolidayGifg: "107",                 //限时特惠付费礼包
	KBankrupt_3: "108",                  //游戏认输界面，调用破产礼包支付
	kActivity_1: "109",                  //新年活动支付
	kDailyGiftPack: "110",               //每日礼包
	//kDailyGiftPack_2                            : "111",               //大厅icon的每日礼包
	KPiggyBank: "112",                   //大厅存钱罐
}

/** 充值场景配置，用于客户端上报逻辑判断 */
export const UBPayLastSceneConfig = {
	kHallScene: 1,              // 大厅场景
	kHallSceneButton: 2,              // 大厅场景按钮
	kMatchHallScene: 3,              // 比赛场景
	kMatchHallSceneButton: 4,              // 比赛场景按钮
	kPrivateRoomScene: 5,              // 私人房场景
	kPrivateRoomSceneButton: 6,              // 私人房场景按钮
	kBankruptScene: 7,              // 破产场景
	kRankScene: 8,              // 排行榜场景
	kTaskScene: 9,              // 任务场景
	kCommonJump: 10,              // 统一跳转(活动中心)
	kHallSceneGame: 11,             // 大厅子游戏场景
	kHallUserInfoScene: 12,             // 大厅个人信息
	kMatchUserInfoScene: 13,             // 比赛个人信息
	kPrivateUserInfoScene: 14,             // 私人房个人信息
	kGameUserInfoScene: 15,             // 大厅子游戏选场个人信息
}

/** 腾讯广告上报类型 */
export const TXGDActionType = {
	PURCHASE: "PURCHASE",  // 充值
	ONE_DAY_LEAVE: "ONE_DAY_LEAVE",  // 次留
	REGISTER: "REGISTER",  // 注册
	CUSTOM: "CUSTOM",  // 自定义
	START_APP: "START_APP",  // 启动应用
	LOGIN: "LOGIN",  // 登陆
	CREATE_ROLE: "CREATE_ROLE", // 创建角色
}