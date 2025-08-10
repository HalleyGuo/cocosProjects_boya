/**
 * Name = UIConfig
 * URL = db://assets/config/UIConfig.ts
 * Time = Thu Apr 14 2022 11:47:19 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { GameRes } from "./GameRes";

/** UI出现的类型 */
export enum inf_LayerType {
    Game = "LayerGame",     //游戏界面
    UI = "LayerUI",         //ui界面(相同路径的预制体可同时存在)
    PopUp = "LayerPopUp",   //弹窗(底部有黑色蒙版 屏蔽往下传递点击 多个节点可同时存在 不区分路径)
    Dialog = "LayerDialog", //弹窗(继承LayerPopUp) 该层的节点将一次只显示一个
    DialogTip = "LayerDialogTip", //弹窗(继承LayerPopUp) 该层的节点将一次只显示一个 dialog的子级
    Alert = "LayerAlert",   //系统弹窗(继承LayerPopUp) 该层的节点将一次只显示一个
    Animal = "LayerDialogAnimal",   //动画弹窗(继承LayerPopUp) 该层的节点将一次只显示一个
    NetWindow = "LayerNet",//网络弹窗(继承LayerPopUp)该层的弹窗一次只能显示一个 且删除时会删除队列
    Notify = "LayerNotify", //通知(吐司)同一个路径 会存入队列中 依次弹出
    Guide = "LayerGuide"    //引导层 普通node
}

/** UI配置结构体 */
export interface inf_UIConfig {
    /** 预制体路径(必填) */
    prefab: string;
    /** 包名(非必填 默认resource) */
    bundle?: string;
    /** ui类型 */
    layer?: inf_LayerType;
    animation?: number;
    isSingle?: boolean;
}


/** UI配置的数据结构体 */
export interface inf_UIDataConfig {
    /** uiid */
    uiID: any,
    /** 菜单id */
    menuID?: any,
    /** 红点ID */
    reddotID?: any,
    /** 弹窗ID */
    popID?: any,
}

//全局唯一
let AppUIID = 0
/**获取一个新的UIID */
export const GetUIID = function (): number {
	AppUIID = AppUIID + 1
	return AppUIID;
}

/** 界面唯一标识（方便服务器通过编号数据触发界面打开） */
export class UIID {
	/** 登录界面 */
	static LoginPrefab = GetUIID();
	/** 吐司提示界面 */
	static ToastTip = GetUIID();
	/** 系统弹窗 */
	static SysPopWindow = GetUIID();
	/** 通用对话框 */
	static PopWindow = GetUIID();
	static NoticeDialog = GetUIID();
	/**网络加载动画*/
	static NetLoading = GetUIID();
	/**大厅预制体界面*/
	static HallPrefab = GetUIID();
	/**破产弹窗界面*/
	static BankupGift = GetUIID();
	/**升场礼包弹窗 */
	static RoolLevelUpGift = GetUIID();
	/**个人信息界面*/
	static PlayerInfoCenter = GetUIID();
	/** 打滚子选场界面*/
	static GjPrefab = GetUIID();
	/** 新手礼包界面*/
	static NewUserGiftPrefab = GetUIID();
	/** 限时折扣界面*/
	static LimitGiftPrefab = GetUIID();
	/** 恭喜获得界面*/
	static GetPropPrefab = GetUIID();
	static GongXiHuoDePrefab = GetUIID();
	/** 设置界面*/
	static SettingPrefab = GetUIID();
	/** 游戏公告界面*/
	static NoticePrefab = GetUIID();
	/** 游戏场景界面*/
	static GameScenePrefab = GetUIID();
	/** 用户协议和隐私政策界面*/
	static UserAgreePrivatePrefab = GetUIID();
	/** 签到界面*/
	static SigninPrefab = GetUIID();
	/**客服反馈*/
	static CustomerCarePrefab = GetUIID();
	/**用户协议和隐私政策界面*/
	static UserAgreePrivate = GetUIID();
	/** 图片提示对话框 */
	static PictureDialog = GetUIID();
	/**游戏降场礼包 */
	static GameLevelDownGift = GetUIID();
	/** 排行榜 */
	static RankPrefab = GetUIID();
	/** 邮箱界面*/
	static MailPrefab = GetUIID();

	/** 商城界面*/
	static MallPrefab = GetUIID();
	/** ios支付弹窗 */
	static IosRechargePrefab = GetUIID();
	/** 购买弹窗*/
	static BuyDialogPrefab = GetUIID();
	/** 购买道具弹窗*/
	static BuyPropDialogPrefab = GetUIID();
	/** 规则说明界面 */
	static GameRuleDialog = GetUIID();
	/**首充界面*/
	static FirstPayPrefab = GetUIID();
	/** 付费礼包-每日特价 */
	static GiftDiscountPrefab = GetUIID();
	/**银币大派送活动 - 主界面*/
	static GiftLargeDeliveryPrefab = GetUIID();
	/**银币大派送活动 - 规则界面*/
	static GiftLargeDeliveryRulePrefab = GetUIID();
	/**银币大派送活动 - 邀请界面*/
	static GiftlargeDeliveryInviteListPrefab = GetUIID();

	static RecordSharePrefab = GetUIID();

	/**幸运红包*/
	static GiftRedBagPrefab = GetUIID();
	/** 幸运转盘 */
	static TurnTablePrefab = GetUIID();
	/**幸运银币*/
	static LucklySilverPrefab = GetUIID();
	/**摇钱树*/
	static CashCowPrefab = GetUIID();
	/**活动合集 - 主界面*/
	static ActivityCollectionPrefab = GetUIID();
	/**周卡*/
	static WeekCardPrefab = GetUIID();
	/**添加到我的小程序*/
	static AddToProgramPrefab = GetUIID();

	/**福利中心*/
	static WelfareCenterPrefab = GetUIID();

	/**联系客服、添加桌面*/
	static KefuAndDeskPrefab = GetUIID();
	
	/**更多游戏*/
	static MoreGamePrefab = GetUIID();

	/** 新游体验 */
	static GiftVisitorPrefab = GetUIID();

	

	/**背包界面*/
	static BagPrefab = GetUIID();
	static BagItemInfoPrefab = GetUIID();
	static BagCompositeViewPrefab = GetUIID();
	static BagExchangeViewPrefab = GetUIID();
	static BagUseViewPrefab = GetUIID();
	static BagExchangeHistoryPrefab = GetUIID();

    //////////////////////////// 比赛场 ///////////////////////////////
    /**比赛场界面*/
    static MatchHallPrefab = GetUIID();
    /**比赛详情界面*/
    static MatchDetailPrefab = GetUIID();
    /**比赛规则界面*/
    static MatchRulePrefab = GetUIID();
    /**比赛战绩界面*/
    static MatchRecordPrefab = GetUIID();
    /**比赛报名提示界面*/
    static MatchHallTipsPrefab  = GetUIID();
    
    /**比赛赛前（定时赛）*/
    static GameMatchLoadPrefab  = GetUIID();
    /**比赛赛间（定时赛）*/
    static GameMatchWaitPrefab  = GetUIID();
    /**比赛结算（定时赛）*/
    static GameMatchSettlePrefab  = GetUIID();
    
    //////////////////////////// 私人房 ///////////////////////////////

	/**私人房界面*/
	static PrivatePrefab = GetUIID();
	static PrivateFriendPrefab = GetUIID();
	/**更多游戏弹窗界面*/
	static MoreGamesPrefabCtr = GetUIID();
	/**加入房间弹窗界面*/
	static PrivateJoinPrefab = GetUIID();
	/**房间内好友列表弹窗界面*/
	static PrivateFriendsListPrefab = GetUIID();
	/** 私人房解散确认弹窗 */
	static PrivateDismissConfirmPrefab = GetUIID();
	/** 私人房解散弹窗 */
	static PrivateDismissPrefab = GetUIID();
	/** 私人房结算弹窗 */
	static PrivateSettlePrefab = GetUIID();
	/** 私人房游戏内结算弹窗 */
	static GamePrivateSettlePrefab = GetUIID();
	/** 私人房游戏内提示弹框 */
	static GamePrivateTipsPrefab = GetUIID();
	/** 私人房游戏内战绩弹框 */
	static GamePrivateRecordPrefab = GetUIID();
    //////////////////////////// 活动 ///////////////////////////////	
	/**聊天记录*/
	static ChatHistoryPrefab = GetUIID();
	/**聊天记录*/
	static ChatHistoryInRoomPrefab = GetUIID();
	

	/**约局详情弹窗（个人中心）*/
	static PrivateTableRecordInfoPrefab = GetUIID();

	/**牌神令 */
	static CardGodPrefab = GetUIID();

	/**游戏圈好礼*/
	static GiftClubPrefab = GetUIID();

	/**直播活动 */
	static GameLivePrefab = GetUIID();

	/**兑换商城 */
	static ExchangeSopPrefab = GetUIID();
	/**兑换商城 输入信息弹窗 */
	static ExchangeAddressView = GetUIID();
	/**兑换券帮助列表 */
	static ExchangeHelpPrefab = GetUIID();
	/** 兑换商城兑换记录 */
	static ExchangeHistoryPrefab = GetUIID();
	/**兑换确认弹窗 */
	static ExchangeViewPrefab = GetUIID();

	/**新赛季段位继承界面 */
	static SeasonInheritPrefab = GetUIID();
	/**赛季段位挑战界面 */
	static RankChallengePrefab = GetUIID();

	/**VIP */
	static VipPrefab = GetUIID();

	/**存钱罐 */
	static PiggyBankPrefab = GetUIID();
	static PiggyBankPrefabH = GetUIID();

	/**对局宝箱 */
	static GameBoxPrefab = GetUIID();
}

/**预加载的ID */
export enum PreloadID {
	START = 1,
	HALL = 2,
	COMMON = 3,
	GAME = 4,

}

/**资源释放的ID */
export enum ReleaseID {

	COMMON = 1,
	HALL = 2,
	GAME = 3,

}

/** 打开界面方式的配置数据 */
export const UIConfigData: { [key: number]: inf_UIConfig } = {
	[UIID.ToastTip]: { layer: inf_LayerType.Notify, prefab: GameRes.Prefab_ToastTip.path, bundle: GameRes.Prefab_ToastTip.bundle },
	[UIID.NetLoading]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_NetLoading.path, bundle: GameRes.Prefab_NetLoading.bundle },
	[UIID.SysPopWindow]: { layer: inf_LayerType.Alert, prefab: GameRes.Prefab_DialogWindow.path, bundle: GameRes.Prefab_DialogWindow.bundle },
	[UIID.PopWindow]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_DialogWindow.path, bundle: GameRes.Prefab_DialogWindow.bundle },
	[UIID.NoticeDialog]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_NoticeDialog.path, bundle: GameRes.Prefab_NoticeDialog.bundle },
	// 客服反馈
	[UIID.CustomerCarePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_CustomerCare.path, bundle: GameRes.Prefab_CustomerCare.bundle },
	//用户协议和隐私政策界面
	[UIID.UserAgreePrivate]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_UserAgreePrivate.path, bundle: GameRes.Prefab_UserAgreePrivate.bundle },
	//图片提示对话框(适龄提示)
	[UIID.PictureDialog]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_PictureDialog.path, bundle: GameRes.Prefab_PictureDialog.bundle },
	//登录界面
	[UIID.LoginPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_Login.path, bundle: GameRes.Prefab_Login.bundle },

	[UIID.HallPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_HallScene.path, bundle: GameRes.Prefab_HallScene.bundle },

	[UIID.BankupGift]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_BankupGift.path, bundle: GameRes.Prefab_BankupGift.bundle },

	[UIID.PlayerInfoCenter]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_PlayerInfoCenter.path, bundle: GameRes.Prefab_PlayerInfoCenter.bundle },
	[UIID.GjPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_GjLevelChoose.path, bundle: GameRes.Prefab_GjLevelChoose.bundle },

	[UIID.NewUserGiftPrefab]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_NewUserGift.path, bundle: GameRes.Prefab_NewUserGift.bundle },

	[UIID.LimitGiftPrefab]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_LimitGift.path, bundle: GameRes.Prefab_LimitGift.bundle },

	[UIID.SigninPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Signin.path, bundle: GameRes.Prefab_Signin.bundle },

	[UIID.GetPropPrefab]: { layer: inf_LayerType.DialogTip, prefab: GameRes.Prefab_GetProp.path, bundle: GameRes.Prefab_GetProp.bundle },
	[UIID.GongXiHuoDePrefab]: { layer: inf_LayerType.DialogTip, prefab: GameRes.Prefab_GetProp.path, bundle: GameRes.Prefab_GetProp.bundle },

	[UIID.SettingPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Setting.path, bundle: GameRes.Prefab_Setting.bundle },

	// 更多游戏
	[UIID.MoreGamePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_MoreGame.path, bundle: GameRes.Prefab_MoreGame.bundle },

	// 直播活动
	[UIID.GameLivePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GameLive.path, bundle: GameRes.Prefab_GameLive.bundle },

	//背包
	[UIID.BagPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Bag.path, bundle: GameRes.Prefab_Bag.bundle },
	[UIID.BagItemInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BagItemInfo.path, bundle: GameRes.Prefab_BagItemInfo.bundle },
	[UIID.BagCompositeViewPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BagCompositeView.path, bundle: GameRes.Prefab_BagCompositeView.bundle },
	[UIID.BagExchangeViewPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BagExchangeView.path, bundle: GameRes.Prefab_BagExchangeView.bundle },
	[UIID.BagUseViewPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BagUseView.path, bundle: GameRes.Prefab_BagUseView.bundle },
	[UIID.BagExchangeHistoryPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BagExchangeHistoryView.path, bundle: GameRes.Prefab_BagExchangeHistoryView.bundle },
	[UIID.BagExchangeHistoryPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BagExchangeHistoryView.path, bundle: GameRes.Prefab_BagExchangeHistoryView.bundle },
	
	// /** 游戏场景所需要的预制体资源*/
	[UIID.GameScenePrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_GameScene.path, bundle: GameRes.Prefab_GameScene.bundle },
	//用户协议和隐私政策界面
	[UIID.UserAgreePrivatePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_UserAgreePrivate.path, bundle: GameRes.Prefab_UserAgreePrivate.bundle },
	//游戏公告界面
	[UIID.NoticePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Notice.path, bundle: GameRes.Prefab_Notice.bundle },
	/**选场升场礼包 */
	// [UIID.RoolLevelUpGift]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_RoomLevelUpGift.path, bundle: GameRes.Prefab_RoomLevelUpGift.bundle },
	/**游戏降场礼包 */
	[UIID.GameLevelDownGift]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GameLevelDownGift.path, bundle: GameRes.Prefab_GameLevelDownGift.bundle},
	//排行榜
	[UIID.RankPrefab]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_RankPrefab.path, bundle: GameRes.Prefab_RankPrefab.bundle },
	//游戏邮箱界面
	[UIID.MailPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Mail.path, bundle: GameRes.Prefab_Mail.bundle },
	//购买弹窗
	[UIID.BuyDialogPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BuyDialog.path, bundle: GameRes.Prefab_BuyDialog.bundle },
	//购买道具弹窗
	[UIID.BuyPropDialogPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_BuyPropDialog.path, bundle: GameRes.Prefab_BuyPropDialog.bundle },
	//商城
	[UIID.MallPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Mall.path, bundle: GameRes.Prefab_Mall.bundle },
	// ios支付弹窗
	[UIID.IosRechargePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.IosRecharge.path, bundle: GameRes.IosRecharge.bundle },


	//规则说明界面
	[UIID.GameRuleDialog]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GameRuleDialog.path, bundle: GameRes.Prefab_GameRuleDialog.bundle },
	//首充
	[UIID.FirstPayPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_FirstPay.path, bundle: GameRes.Prefab_FirstPay.bundle },
	//////////////////////////// 比赛场 ///////////////////////////////
    [UIID.MatchHallPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Match_Hall.path, bundle: GameRes.Prefab_Match_Hall.bundle },
    [UIID.MatchDetailPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Match_Detail.path, bundle: GameRes.Prefab_Match_Detail.bundle },
    [UIID.MatchRulePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Match_Rule.path, bundle: GameRes.Prefab_Match_Rule.bundle },
    [UIID.MatchRecordPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Match_Record.path, bundle: GameRes.Prefab_Match_Record.bundle },
    [UIID.MatchHallTipsPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Match_Hall_Tips.path, bundle: GameRes.Prefab_Match_Hall_Tips.bundle },
    
    [UIID.GameMatchLoadPrefab]:  {layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Game_Match_Load.path, bundle: GameRes.Prefab_Game_Match_Load.bundle},
    [UIID.GameMatchWaitPrefab]:  {layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Game_Match_Wait.path, bundle: GameRes.Prefab_Game_Match_Wait.bundle},
    [UIID.GameMatchSettlePrefab]:  {layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Game_Match_Settle.path, bundle: GameRes.Prefab_Game_Match_Settle.bundle},

    //////////////////////////// 私人房 ///////////////////////////////
    // 私人房
	[UIID.PrivatePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Private.path, bundle: GameRes.Prefab_Private.bundle },
	// 私人房首页好友列表
	[UIID.PrivateFriendPrefab]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_PrivateFriend.path, bundle: GameRes.Prefab_PrivateFriend.bundle },
	// 加入房间弹框
	[UIID.PrivateJoinPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Private_Join.path, bundle: GameRes.Prefab_Private_Join.bundle },
	// 房间内我的好友弹框
	[UIID.PrivateFriendsListPrefab]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_Private_Friends_List.path, bundle: GameRes.Prefab_Private_Friends_List.bundle },
	// 私人房，发起解散确认弹窗
	[UIID.PrivateDismissConfirmPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_dismiss_confirm_pop.path, bundle: GameRes.Prefab_dismiss_confirm_pop.bundle },
	// 私人房解散弹窗
	[UIID.PrivateDismissPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_dismiss_pop.path, bundle: GameRes.Prefab_dismiss_pop.bundle },
	// 私人房结算弹框
	[UIID.PrivateSettlePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Private_Settle.path, bundle: GameRes.Prefab_Private_Settle.bundle },
	// 私人房游戏内结算弹窗
	[UIID.GamePrivateSettlePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Game_Private_Settle.path, bundle: GameRes.Prefab_Game_Private_Settle.bundle, isSingle: true },
	// 私人房游戏内提示弹框
	[UIID.GamePrivateTipsPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Game_Private_Tips.path, bundle: GameRes.Prefab_Game_Private_Tips.bundle },
	// 私人房游戏内战绩弹框
	[UIID.GamePrivateRecordPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Game_Private_Record.path, bundle: GameRes.Prefab_Game_Private_Record.bundle },
	//////////////////////////// 活动 ///////////////////////////////
	//每日特价礼包界面
	[UIID.GiftDiscountPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftDiscount.path, bundle: GameRes.Prefab_GiftDiscount.bundle },

	//银币大派送
	[UIID.GiftLargeDeliveryPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftlargeDelivery.path, bundle: GameRes.Prefab_GiftlargeDelivery.bundle },
	[UIID.GiftLargeDeliveryRulePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftlargeDeliveryRule.path, bundle: GameRes.Prefab_GiftlargeDeliveryRule.bundle },
	[UIID.GiftlargeDeliveryInviteListPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftlargeDeliveryInviteList.path, bundle: GameRes.Prefab_GiftlargeDeliveryInviteList.bundle },

	//战绩分享
	[UIID.RecordSharePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_RecordShare.path, bundle: GameRes.Prefab_RecordShare.bundle },

	//新游体验礼包界面
	[UIID.GiftVisitorPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftVisitor.path, bundle: GameRes.Prefab_GiftVisitor.bundle },
	//幸运红包
	[UIID.GiftRedBagPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftRedBag.path, bundle: GameRes.Prefab_GiftRedBag.bundle },
	//聊天记录
	[UIID.ChatHistoryPrefab]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_ChatHistoryPrefab.path, bundle: GameRes.Prefab_ChatHistoryPrefab.bundle },
	[UIID.ChatHistoryInRoomPrefab]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_GameChatHistoryPrefab.path, bundle: GameRes.Prefab_GameChatHistoryPrefab.bundle },
	//幸运转盘活动
	[UIID.TurnTablePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_TurnTable.path, bundle: GameRes.Prefab_TurnTable.bundle },
	// 幸运银币
	[UIID.LucklySilverPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_LucklySilver.path, bundle: GameRes.Prefab_LucklySilver.bundle },
	// 摇钱树
	[UIID.CashCowPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_CashCow.path, bundle: GameRes.Prefab_CashCow.bundle },
	// 活动合集
	[UIID.ActivityCollectionPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_ActivityCollection.path, bundle: GameRes.Prefab_ActivityCollection.bundle },
	// 周卡
	[UIID.WeekCardPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Weekcard.path, bundle: GameRes.Prefab_Weekcard.bundle },
	//添加到我的小程序
	[UIID.AddToProgramPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_AddToProgram.path, bundle: GameRes.Prefab_AddToProgram.bundle, isSingle: true},
	//福利中心
	[UIID.WelfareCenterPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_WelfareCenter.path, bundle: GameRes.Prefab_WelfareCenter.bundle, isSingle: true},
	//联系客服、添加桌面
	[UIID.KefuAndDeskPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_KeFuAndDesk.path, bundle: GameRes.Prefab_KeFuAndDesk.bundle, isSingle: true},

	//约局详情弹窗（个人中心）
	[UIID.PrivateTableRecordInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_PrivateTableInfo.path, bundle: GameRes.Prefab_PrivateTableInfo.bundle, isSingle: true},
	
	// 牌神令
	[UIID.CardGodPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_CardGod.path, bundle: GameRes.Prefab_CardGod.bundle },

	//游戏圈好礼
	[UIID.GiftClubPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_GiftClub.path, bundle: GameRes.Prefab_GiftClub.bundle },

	//兑换商城
	[UIID.ExchangeSopPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_ExchangeSop.path, bundle: GameRes.Prefab_ExchangeSop.bundle },
	[UIID.ExchangeAddressView]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_ExchangeAddressView.path, bundle: GameRes.Prefab_ExchangeAddressView.bundle },
	[UIID.ExchangeHelpPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_ExchangeHelpPrefab.path, bundle: GameRes.Prefab_ExchangeHelpPrefab.bundle },
	[UIID.ExchangeHistoryPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_ExchangeHistoryPrefab.path, bundle: GameRes.Prefab_ExchangeHistoryPrefab.bundle },
	[UIID.ExchangeViewPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_ExchangeViewPrefab.path, bundle: GameRes.Prefab_ExchangeViewPrefab.bundle },

	// 新赛季段位继承界面
	[UIID.SeasonInheritPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Season_Inherit.path, bundle: GameRes.Prefab_Season_Inherit.bundle },
	// 赛季段位奖励界面
	[UIID.RankChallengePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Rank_Challenge.path, bundle: GameRes.Prefab_Rank_Challenge.bundle },

	// vip界面
	[UIID.VipPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_VIP.path, bundle: GameRes.Prefab_VIP.bundle },

	// 存钱罐界面
	[UIID.PiggyBankPrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_PiggyBankPrefab.path, bundle: GameRes.Prefab_PiggyBankPrefab.bundle },

	// 对局宝箱界面
	[UIID.GameBoxPrefab]: { layer: inf_LayerType.Alert, prefab: GameRes.Prefab_GameBox.path, bundle: GameRes.Prefab_GameBox.bundle },
}



// export const GameResPreLoad = {
// 	/**进入大厅之前需要预加载的资源*/
// 	[PreloadID.HALL]: [
// 		//预制体资源
// 		GameRes.Prefab_HallScene,
// 		GameRes.Prefab_GjLevelChoose,
// 		GameRes.Prefab_NewUserGift,


// 		//音效资源
// 		GameRes.Audio_HallBg,


// 		//图片资源


// 	],
// 	/**进入大厅后需要预加载的资源*/
// 	[PreloadID.COMMON]: [
// 		//预制体资源
// 		GameRes.Prefab_PlayerInfoCenter,
// 		GameRes.Prefab_NetLoading,

// 		//音效资源
// 		GameRes.Audio_Button_Click,

// 		//图片资源
// 		GameRes.Picture_Setting_Btn_close,
// 		GameRes.Picture_Setting_Btn_open,
// 		GameRes.Picture_Hall_quick_logo,
// 		GameRes.Picture_Hall_sibang_logo,
// 		GameRes.Picture_Hall_yiguo_logo,
// 		GameRes.Picture_UserBigHead_boy,
// 		GameRes.Picture_UserBigHead_girl,
// 	],
// 	/**进入游戏场景前需要预加载的资源*/
// 	[PreloadID.GAME]: [
// 		//预制体资源

// 		//音效资源


// 		//图片资源

// 	]


// }

// /**资源释放配置*/
// export const GameResRelease = {
// 	/**暂时不需要的资源*/
// 	[ReleaseID.COMMON]: [
// 		//预制体资源



// 		//音效资源



// 		//图片资源


// 	],
// 	/**进入大厅后可以释放的资源*/
// 	[ReleaseID.HALL]: [
// 		//预制体资源



// 		//音效资源


// 		//图片资源

// 	],
// 	/**进入游戏场景后可以释放的资源*/
// 	[ReleaseID.GAME]: [
// 		//预制体资源



// 		//音效资源


// 		//图片资源

// 	]


// }
