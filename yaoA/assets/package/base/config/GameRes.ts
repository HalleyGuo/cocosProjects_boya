/**
 * Name = GameRes
 * URL = db://assets/config/GameRes.ts
 * Time = Fri Apr 15 2022 18:36:36 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 */

import { SubGameConfig } from "../../subGames/SubGameConfig";
import { GConstants } from "./GameConstant";

/** 资源配置结构体 */
export interface inf_GameResData {
    /** 包名 */
    bundle?: string,
    /** 资源路径 */
    path: string,
    /** plist文件key */
    plistKey?: string,
}

/** 每一个任务队列 */
export interface inf_PkgLoaderTaskList {
    /** 是否加载pb */
    protobuf?: boolean,
    /** 加载的包 */
    package?: Array<string>,
    /** 预制体队列 */
    prefab?: Array<inf_GameResData>,
    /** 音效队列 */
    audio?: Array<inf_GameResData>,
    /** spine动画队列 */
    spine?: Array<inf_GameResData>,
}

//分包包名配置{key = Package}
export const GamePackage = {
    BASE: "base",
    DEFAULT: "resources",
    LOGIN: "login",

    HALL: "hall",
    HALL_REMOTE: "hall_remote",
    
    PRIVATE: "private",
    PRIVATE_REMOTE: "private_remote",

    ACTIVITY: "activity",
    ACTIVITY_REMOTE: "activity_remote",

    GIFTBAG: "giftbag",
    GIFTBAG_REMOTE: "giftbag_remote",

    GAME: "game",
    GAME_REMOTE: "game_remote",

    MATCH: "match",
    MATCH_REMOTE: "match_remote",
    
    // GAMERES: "gameres",
    /** 共有资源 */
    USERPUBLIC: "userpublic",
}

/**资源路径配置 若为包则为相对该包的相对路径 */
export const GameRes = {
    /**预制体资源*/
    //Debug界面
    Prefab_DebugWindow: { bundle: GamePackage.DEFAULT, path: "prefab/DebugPrefab" },

    //吐司提示界面
    Prefab_ToastTip: { bundle: GamePackage.DEFAULT, path: "prefab/common/notify" },

    //通用对话框界面
    Prefab_DialogWindow: { bundle: GamePackage.DEFAULT, path: "prefab/common/PopWindowPrefab" },
	Prefab_NoticeDialog: { bundle: GamePackage.DEFAULT, path: "prefab/common/NoticeDialogPrefab" },
    //图片提示对话框
    Prefab_PictureDialog: { bundle: GamePackage.DEFAULT, path: "prefab/common/PictureDialogPrefab" },

	//网络等待提示
	Prefab_NetLoading: { bundle: GamePackage.DEFAULT, path: "prefab/common/netLoadingPrefab" },

	//游戏公告界面
	Prefab_Notice: { bundle: GamePackage.HALL_REMOTE, path: "prefab/noticePrefab" },

	//用户协议
	Prefab_UserAgreePrivate: { bundle: GamePackage.LOGIN, path: "prefab/UserAgreePrivatePrefab" },
	//登录界面
	Prefab_Login: { bundle: GamePackage.LOGIN, path: "prefab/loginPrefab" },

	//大厅场景界面
	Prefab_HallScene: { bundle: GamePackage.HALL_REMOTE, path: "prefab/hallPrefab" },

	//个人信息界面
	Prefab_PlayerInfoCenter: { bundle: GamePackage.HALL_REMOTE, path: "prefab/userInfo/userInfoPrefab" },

	//打滚子选场界面
	Prefab_GjLevelChoose: { bundle: GamePackage.HALL_REMOTE, path: "prefab/selectGameLevelPrefab" },

	//游戏规则弹框
    Prefab_GameRuleDialog: { bundle: GamePackage.HALL_REMOTE, path: "prefab/gameRuleDialogPrefab" },

	//游戏规则弹框
    // Prefab_GameRuleDialog: { bundle: GamePackage.HALL_REMOTE, path: "prefab/gameRuleDialogPrefab" },

	//设置界面
	Prefab_Setting: { bundle: GamePackage.HALL_REMOTE, path: "prefab/settingPrefab" },

	//开发者视窗
	Prefab_Debug: { bundle: GamePackage.HALL_REMOTE, path: "prefab/debugPrefab" },

	//新手礼包界面
	Prefab_NewUserGift: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/newPlayerBag" },

	// //每日签到界面
	// Prefab_Sign: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/signPrefab" },

	//限时折扣界面
	Prefab_LimitGift: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/limitGift" },

	//每日特价礼包界面
    Prefab_GiftDiscount: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/giftDiscountPrefab" },

	//银币大派送界面-主界面
    Prefab_GiftlargeDelivery: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/largeDelivery/largeDeliveryPrefab" },
    //银币大派送界面-规则界面
    Prefab_GiftlargeDeliveryRule: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/largeDelivery/largeDeliveryRulePrefab" },
    //银币大派送界面-邀请界面
    Prefab_GiftlargeDeliveryInviteList: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/largeDelivery/largeDeliveryInviteListPrefab" },

	//签到界面
	Prefab_Signin: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/signin" },
	//签到图集
	Atlas_Sign: { bundle: GamePackage.ACTIVITY_REMOTE, path: "image/signin/signin", plistKey: "signin/signin_day{0}" },

	//破产界面
	Prefab_BankupGift: { bundle: GamePackage.GAME_REMOTE, path: "module/bankrupt/prefab/BankruptPrefab" },
    /** 升场礼包 */
    // Prefab_RoomLevelUpGift: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/roomLevelUpGift" },
	/**游戏降场礼包 */
	Prefab_GameLevelDownGift:{ bundle: GamePackage.ACTIVITY_REMOTE, path: "roomLevelGift/RoomLevelGiftPrefab" },

	//首充礼包界面
    Prefab_FirstPay: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/giftFirstPayPrefab" },

	//恭喜获得弹窗
	Prefab_GetProp: { bundle: GamePackage.HALL_REMOTE, path: "prefab/getPropPrefab" },

	//战绩分享界面
    Prefab_RecordShare: { bundle: GamePackage.HALL_REMOTE, path: "prefab/userInfo/recordSharePrefab" },

	//幸运红包
    Prefab_GiftRedBag: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/giftRedBagPrefab" },

    //新游体验
    Prefab_GiftVisitor: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/giftVisitorPrefab" },

	//幸运转盘活动
    Prefab_TurnTable: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/turnTablePrefab"},

	//幸运银币
    Prefab_LucklySilver: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/lucklySilverPrefab" },
	
    // 摇钱树
    Prefab_CashCow: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/cashCowPrefab" },

	//新人/回归合集
    Prefab_ActivityCollection: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/activityCollection/activityMainPrefab" },

	//周卡
    Prefab_Weekcard: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/weekCardtPrefab" },

	//添加到我的小程序界面
    Prefab_AddToProgram: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/addProgramPrefab" },

	//联系客服、添加桌面
	Prefab_KeFuAndDesk: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/keFuAndDeskPrefab" },

	//福利中心
    Prefab_WelfareCenter: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/welfareCenter/welfareCenterPrefab" },

    // 牌神令
    Prefab_CardGod: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/cardGod/cardGodPrefab" },

    //朋友圈好礼
    Prefab_GiftClub: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/giftClubPrefab" },

    // 直播任务
    Prefab_GameLive: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/gameLive" },

    /**存钱罐 */
    Prefab_PiggyBankPrefab: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/piggyBank" },

    // 对局宝箱界面
    Prefab_GameBox: { bundle: GamePackage.HALL_REMOTE, path: "prefab/GameBoxPrefab" },

    // 免费奖励
    Prefab_FreeReward: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/freeRewardPrefab" },
    
	//背包
    Prefab_Bag: { bundle: GamePackage.HALL_REMOTE, path: "prefab/bag/bag" },
    Prefab_BagItemInfo: { bundle: GamePackage.HALL_REMOTE, path: "prefab/bag/bagItemInfo" },
    Prefab_BagCompositeView: { bundle: GamePackage.HALL_REMOTE, path: "prefab/bag/bagCompositeView" },
    Prefab_BagExchangeView: { bundle: GamePackage.HALL_REMOTE, path: "prefab/bag/bagExchangeView" },
    Prefab_BagUseView: { bundle: GamePackage.HALL_REMOTE, path: "prefab/bag/bagUseView" },
    Prefab_BagExchangeHistoryView: { bundle: GamePackage.HALL_REMOTE, path: "prefab/bag/bagExchangeHistory" },

    /**兑换商城 */
    Prefab_ExchangeSop: { bundle: GamePackage.HALL_REMOTE, path: "prefab/exchangeShop/exchangeShopPrefab" },
    Prefab_ExchangeAddressView: { bundle: GamePackage.HALL_REMOTE, path: "prefab/exchangeShop/exchangeAddressView" },
    Prefab_ExchangeHelpPrefab: { bundle: GamePackage.HALL_REMOTE, path: "prefab/exchangeShop/exchangeHelpPrefab" },
    Prefab_ExchangeHistoryPrefab: { bundle: GamePackage.HALL_REMOTE, path: "prefab/exchangeShop/exchangeHistory" },
    Prefab_ExchangeViewPrefab: { bundle: GamePackage.HALL_REMOTE, path: "prefab/exchangeShop/exchangeView" },

    /**音效资源*/
    //大厅背景音乐
    Audio_HallBg: { bundle: GamePackage.HALL_REMOTE, path: "audio/Audio_Game_Back" },
    //按钮点击音效
    Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },
    /**图片资源*/
    //大厅银币背景Ios
    Picture_Hall_Coin_bg: { bundle: GamePackage.HALL_REMOTE, path: "image/money_bg/spriteFrame" },
    //设置-关闭状态-按钮
    Picture_Setting_Btn_close: { bundle: GamePackage.HALL_REMOTE, path: "image/switch_off_bg/spriteFrame" },
    //设置-开启状态-按钮
    Picture_Setting_Btn_open: { bundle: GamePackage.HALL_REMOTE, path: "image/switch_on_bg/spriteFrame" },
	//选场界面-快速场-logo
	Picture_Hall_quick_logo: { bundle: GamePackage.HALL_REMOTE, path: "image/quick_logo" },
	//选场界面-死棒场-logo
	Picture_Hall_sibang_logo: { bundle: GamePackage.HALL_REMOTE, path: "image/sibang_logo" },
	//选场界面-一锅场-logo
	Picture_Hall_yiguo_logo: { bundle: GamePackage.HALL_REMOTE, path: "image/yiguo_logo" },

	//默认头像-男
	Picture_UserBigHead_boy: { bundle: GamePackage.HALL_REMOTE, path: "image/big_male_head" },
	//默认头像-女
	Picture_UserBigHead_girl: { bundle: GamePackage.HALL_REMOTE, path: "image/big_female_head" },

	//客服反馈
    Prefab_CustomerCare: { bundle: GamePackage.LOGIN, path: "prefab/customerCarePrefab" },

    //约局详情弹窗（个人中心）
    Prefab_PrivateTableInfo: { bundle: GamePackage.HALL_REMOTE, path: "prefab/userInfo/recordPrivateInfoPrefab" },

    //隐私政策
    Picture_UserPrivacyPolicy: [
        { bundle: GamePackage.LOGIN, path: "image/privatepolicy/1" },
        { bundle: GamePackage.LOGIN, path: "image/privatepolicy/2" },
        { bundle: GamePackage.LOGIN, path: "image/privatepolicy/3" },
        { bundle: GamePackage.LOGIN, path: "image/privatepolicy/4" },
    ],
    //用户协议
    Picture_UserAgree: [
        { bundle: GamePackage.LOGIN, path: "image/useragree/1" },
        { bundle: GamePackage.LOGIN, path: "image/useragree/2" },
        { bundle: GamePackage.LOGIN, path: "image/useragree/3" },
        { bundle: GamePackage.LOGIN, path: "image/useragree/4" },
        { bundle: GamePackage.LOGIN, path: "image/useragree/5" },
        { bundle: GamePackage.LOGIN, path: "image/useragree/6" },
    ],
    //适龄提示
    Picture_AgePromit: [
        { bundle: GamePackage.LOGIN, path: "image/agepromit/1" },
    ],
    /*****************************比赛********************** */
    Prefab_Match_Hall: {bundle: GamePackage.MATCH_REMOTE, path: "matchHall/MatchHallPrefab" },
    Prefab_Match_Detail: {bundle: GamePackage.MATCH_REMOTE, path: "matchDetail/MatchDetailPrefab" },
    Prefab_Match_Record: {bundle: GamePackage.MATCH_REMOTE, path: "matchRecord/MatchRecordPrefab" },
    Prefab_Match_Record_Detail: {bundle: GamePackage.MATCH_REMOTE, path: "matchRecord/MatchRecordDetailPrefab" },
    Prefab_Match_Rule: {bundle: GamePackage.MATCH_REMOTE, path: "matchRule/MatchRulePrefab" },
    Prefab_Match_Hall_Tips: {bundle: GamePackage.MATCH_REMOTE, path: "matchHall/MatchHallTipsPrefab" },

    /*****************************比赛游戏内********************** */
    Prefab_Game_Match_Load: {bundle: GamePackage.MATCH_REMOTE, path: "game/matchLoad/GameMatchLoadPrefab" },
    Prefab_Game_Match_Wait: {bundle: GamePackage.MATCH_REMOTE, path: "game/matchWait/GameMatchWaitPrefab" },
    Prefab_Game_Match_Settle: {bundle: GamePackage.MATCH_REMOTE, path: "game/matchSettle/GameMatchSettlePrefab" },
    
    /*****************************私人房********************** */
    Prefab_Private: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivatePrefab" },
    Prefab_PrivateFriend: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateFriendPrefab" },
    Prefab_Private_Join: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateJoinPrefab" },
    Prefab_Private_Friends_List: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateFriendsListPrefab" },
    Prefab_dismiss_confirm_pop: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateDismissConfirmPrefab" },//发起解散
    Prefab_dismiss_pop: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateDismissPrefab" },//解散确认弹窗
    Prefab_Private_Settle: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateSettlePrefab" },
    Prefab_Private_Settle_View: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateSettleViewPrefab" },
    Prefab_Private_Settle_View_Six: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateSettleViewSixPrefab" },
    Atlas_Private_Settle: { bundle: GamePackage.PRIVATE_REMOTE, path: "image/settle/settle", plistKey: "{0}" },
    //聊天记录
    Prefab_ChatHistoryPrefab: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/PrivateChatHistoryPrefab" },
    // 聊天记录
	Prefab_GameChatHistoryPrefab: { bundle: GamePackage.GAME_REMOTE, path: "prefab/PrivateChatHistoryPrefab" },
    //表情动画
    Spine_Emoji: { bundle: GamePackage.PRIVATE_REMOTE, path: "image/anim/emoji/emoji" },
    //表情图集
    Atlas_Emoji: { bundle: GamePackage.PRIVATE_REMOTE, path: "image/emoji/emoji", plistKey: "{0}" },

    /*****************************私人房游戏内********************** */
    Prefab_Game_Private_Settle: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/GamePrivateSettlePrefab" },
    Prefab_Game_Private_Tips: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/GamePrivateTipsPrefab" },
    Prefab_Game_Private_Record: { bundle: GamePackage.PRIVATE_REMOTE, path: "prefab/GamePrivateRecordPrefab" },
	//游戏场景界面
	Prefab_GameScene: { bundle: GamePackage.GAME_REMOTE, path: "prefab/gameScenePrefab" },
	//排行榜
	Prefab_RankPrefab: { bundle: GamePackage.HALL_REMOTE, path: "prefab/rankPrefab" },

	// 更多游戏
	Prefab_MoreGame: { bundle: GamePackage.HALL_REMOTE, path: "prefab/moreGamePrefab" },


    /*****************************骨骼动画资源*************************/
    //点击背景
    Spine_ClickAni: { bundle: GamePackage.DEFAULT, path: "spineAni/clickAni/skeleton" }, //点击背景


	/**打滚子动画配置 */
	AniConf: {
		//暴动
		["baodong"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/baodong", play: null },
		//干锅
		["ganguo"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/ganguo", play: null },
		//出血
		["chuxie"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/chuxie", play: null },
		//打碎
		["dasui"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/dasui", play: null },
		//下方出牌-单张
		["bottomOutCard_1"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/bottomOutCard_1", play: null },
		//下方出牌-多张
		["bottomOutCard_2"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/bottomOutCard_2", play: null },
		//下方出牌-甩牌
		["bottomOutCard_3"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/bottomOutCard_3", play: null },

		//左方出牌-单张
		["leftOutCard_1"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/leftOutCard_1", play: null },
		//左方出牌-多张
		["leftOutCard_2"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/leftOutCard_2", play: null },
		//左方出牌-甩牌
		["leftOutCard_3"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/leftOutCard_3", play: null },

		//右方出牌-单张
		["rightOutCard_1"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/rightOutCard_1", play: null },
		//右方出牌-多张
		["rightOutCard_2"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/rightOutCard_2", play: null },
		//右方出牌-甩牌
		["rightOutCard_3"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/rightOutCard_3", play: null },

		//上方出牌-单张
		["topOutCard_1"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/topOutCard_1", play: null },
		//上方出牌-多张
		["topOutCard_2"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/topOutCard_2", play: null },
		//上方出牌-甩牌
		["topOutCard_3"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/topOutCard_3", play: null },

		//闹钟
		["clock"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/clock", play: null },
		//杀
		["sha"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/sha", play: null },
		//子弹
		["zidan"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/zidan", play: null },
		//游戏胜利
		["gameWin"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/gameWin", play: null },
		//游戏失败
		["gameLose"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/gameLose", play: null },
		//滚子
		["gunzi"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/gunzi", play: null },
		//进房
		["playerInto"]: { bundle: GamePackage.GAME_REMOTE, path: "gj/animclip/smoke", play: null },

	},

	//应用包外使用的公工图片资源路径 相对项目路径
    //分享:个人信息-标签邀请点赞分享
    AppCommon_Share_UserInfo: { path: "comm/share/img_shareF.jpg" },
    //分享:好友-点击分享邀请好友
    AppCommon_Share_Friend: { path: "comm/share/img_shareF.jpg" },

    
    //货币说明
    // Picture_CoinHelp: [
    //     { bundle: GamePackage.USERPUBLIC, path: "coinhelp/1" },
    // ],

    //应用包外使用的公工图片资源路径 相对项目路径
    AppCommon_Login_WX: { path: "comm/img_wxLogin.png" },
    // 同步微信信息
    AppCommon_GetUserInfo_WX: { path: "comm/img_getWXUserInfo.png" },
    /**IOS支付图片 */
    AppCommon_IOS_PAY_IMG: { path: "comm/pay_img.jpg" },
    //分享好友-通用
    AppCommon_Share_Friend_Comm: { path: "comm/img_shareF.jpg" },
    //分享好友-大厅
    AppCommon_Share_Friend_Hall: { path: "comm/img_shareH.jpg" },
    //大厅
    AppCommon_Share_Rank_Hall: { path: "comm/img_shareRank.jpg" },
    //大厅好友排名
    AppCommon_Share_Game_Rank_Hall: { path: "comm/img_shareFriendRank.jpg" },
    //邮箱界面
    Prefab_Mail: { bundle: GamePackage.ACTIVITY_REMOTE, path: "prefab/mailPrefab" },
    //商城界面
    Prefab_Mall: { bundle: GamePackage.HALL_REMOTE, path: "prefab/mallPrefab" },
    //礼包兑换界面
    Prefab_Exchange: { bundle: GamePackage.HALL_REMOTE, path: "prefab/exchangePrefab" },
    //购买弹窗
    Prefab_BuyDialog: { bundle: GamePackage.HALL_REMOTE, path: "prefab/buyDialogPrefab" },
    //购买道具弹窗
    Prefab_BuyPropDialog: { bundle: GamePackage.HALL_REMOTE, path: "prefab/buyPropDialogPrefab" },
    // IOS支付确认弹窗
    IosRecharge: { bundle: GamePackage.HALL_REMOTE, path: "prefab/IosRechargePrefab" },

    // 新赛季段位继承界面
    Prefab_Season_Inherit: { bundle: GamePackage.HALL_REMOTE, path: "prefab/rankInheritPrefab" },
    // 赛季段位调整界面
    Prefab_Rank_Challenge: { bundle: GamePackage.HALL_REMOTE, path: "prefab/rankChallengePrefab" },

    // vip界面
    Prefab_VIP: { bundle: GamePackage.HALL_REMOTE, path: "prefab/vip/vipPrefab" },
    
}

/**预加载资源配置 */
export const GameResPreLoad: { [key: number]: inf_PkgLoaderTaskList } = {
	[GConstants.PkgLoaderTaskList.Login]: {
        protobuf: true,
        package: [GamePackage.BASE, GamePackage.HALL, GamePackage.PRIVATE],
		prefab: [
			GameRes.Prefab_ToastTip,
			GameRes.Prefab_DialogWindow,
			GameRes.Prefab_UserAgreePrivate,
			GameRes.Prefab_Login,
			GameRes.Prefab_HallScene,
			// GameRes.Prefab_NewUserGift,
		],
		audio: [
			GameRes.Audio_HallBg,
			GameRes.Audio_Button_Click,
		]
	},
	[GConstants.PkgLoaderTaskList.Hall]: {
        package: [GamePackage.HALL,GamePackage.ACTIVITY, GamePackage.PRIVATE],
	// 	prefab: [
	// 		GameRes.Prefab_HallScene,
	// 		GameRes.Prefab_GjLevelChoose,
	// 		GameRes.Prefab_NewUserGift,
	// 		GameRes.Prefab_LimitGift,
	// 		GameRes.Prefab_GetProp,
	// 	],
	// 	audio: [
	// 		GameRes.Audio_HallBg,
	// 		GameRes.Audio_Button_Click,
	// 	]
	},
	[GConstants.PkgLoaderTaskList.Game]: {
		package: [GamePackage.HALL, GamePackage.GAME, GamePackage.GAME_REMOTE, GamePackage.PRIVATE, GamePackage.PRIVATE_REMOTE],
		// prefab: [
		// 	GameRes.Prefab_GameScene,
		// ]
	}
}

SubGameConfig.mergeSubGamePackage(GamePackage); // 合并分包包名配置
SubGameConfig.mergeGameResPreLoad(GameResPreLoad); // 合并分包预加载资源配置