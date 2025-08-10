/**
 * Name = GJRes
 * URL = db://assets/package/game/common/GJRes.ts
 * Time = Wed Jun 08 2022 16:26:38 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { GamePackage } from "../../../base/config/GameRes";
import { GetUIID, inf_LayerType, UIID } from "../../../base/config/UIConfig";

export class GJUIID extends UIID {
	/**游戏设置界面*/
	static GameSettingPrefab = GetUIID();
	/**游戏规则界面*/
	static GameRulePrefab = GetUIID();
	/**玩家信息界面*/
	static GameUserInfoPrefab = GetUIID();
	/**游戏结算界面*/
	static GameOverRoundPrefab = GetUIID();
	// /**游戏上轮界面*/
	// static GameLastOutCardPrefab = GetUIID();
	// /**游戏底牌界面*/
	// static GameBottomCardPrefab = GetUIID();
	/**游戏聊天按钮点击界面*/
	static GameChatPrefab = GetUIID();
	/**游戏玩牌规则界面*/
	static GameCardRulePrefab = GetUIID();
}

export const GJRes = {
	// /**游戏场景所有预制体*/
	//时间显示
	Prefab_GameTime: { bundle: GamePackage.GAME_REMOTE, path: "prefab/timePrefab" },
	//菜单窗口
	Prefab_GameMenu: { bundle: GamePackage.GAME_REMOTE, path: "prefab/menuPrefab" },
	//设置界面                           
	// Prefab_GameSetting: { bundle: GamePackage.GAME_REMOTE, path: "prefab/settingPrefab" },
	//操作界面
	Prefab_GameOperation: { bundle: GamePackage.GAME_REMOTE, path: "prefab/operationPrefab" },
	//操作提示界面
	Prefab_GameOperationTips: { bundle: GamePackage.GAME_REMOTE, path: "prefab/operationTipPrefab" },
	//规则界面
	Prefab_GameRule: { bundle: GamePackage.GAME_REMOTE, path: "prefab/rulePrefab" },
	//游戏信息面板
	Prefab_GameInfoPanel: { bundle: GamePackage.GAME_REMOTE, path: "prefab/infoPanelPrefab" },
	//玩家信息界面
	Prefab_GameUserInfo: { bundle: GamePackage.GAME_REMOTE, path: "prefab/GameHeadInfoPrefab" },
	//玩家头像配置
	Prefab_GameUserHead: { bundle: GamePackage.GAME_REMOTE, path: "prefab/UserPrefab" },
	//玩家准备手势
	Prefab_GamePrepare: { bundle: GamePackage.GAME_REMOTE, path: "prefab/preparePrefab" },
	//玩家准备手势
	Prefab_PlayerOutCardStatus: { bundle: GamePackage.GAME_REMOTE, path: "prefab/userOutCardStatePrefab" },
	//游戏扑克预制体
	Prefab_GamePoker: { bundle: GamePackage.GAME_REMOTE, path: "prefab/cardPrefab" },
	//游戏表情预制体
	Prefab_GameExpression: { bundle: GamePackage.GAME_REMOTE, path: "prefab/expressionPrefab" },
	//游戏消息气泡预制体
	Prefab_GameChatBubble: { bundle: GamePackage.GAME_REMOTE, path: "prefab/chatBubblePrefab" },
	//游戏内闹钟预制体
	Prefab_GameClock: { bundle: GamePackage.GAME_REMOTE, path: "prefab/clockPrefab" },
	//游戏快捷消息界面预制体
	Prefab_GameChatPanel: { bundle: GamePackage.GAME_REMOTE, path: "prefab/chatPrefab" },
	// //游戏底牌界面预制体
	// Prefab_GameBaseCard: { bundle: GamePackage.GAME_REMOTE, path: "prefab/baseCardPrefab" },
	//游戏结算界面
	Prefab_GameOverRound: { bundle: GamePackage.GAME_REMOTE, path: "prefab/gameOverPrefab" },
	// //游戏抓分节点
	// Prefab_GameScore: { bundle: GamePackage.GAME_REMOTE, path: "prefab/scoreTipPrefab" },
	//游戏发牌预制体
	Prefab_DealCard: { bundle: GamePackage.GAME_REMOTE, path: "prefab/dealCardsPrefab" },
	//游戏出牌修饰节点
	Prefab_OutCardDecorate: { bundle: GamePackage.GAME_REMOTE, path: "prefab/outCardDecoratePrefab" },
	//游戏头像牌数量节点
	Prefab_HeadCardNum: { bundle: GamePackage.GAME_REMOTE, path: "prefab/headCardNumPrefab" },
	//游戏玩牌规则节点
	Prefab_GameCardRule: { bundle: GamePackage.GAME_REMOTE, path: "prefab/gameCardRulePrefab" },

    
    ////////////////////////////////////// 私人房 ////////////////////////////////////////
    //私人房
    Prefab_GamePrivate: { bundle: GamePackage.GAME_REMOTE, path: "prefab/GamePrivatePrefab" },
    //私人房玩家节点
	Prefab_NodeUserPrivate: { bundle: GamePackage.GAME_REMOTE, path: "prefab/NodeUserPrivatePrefab" },
	

	/**图片资源*/
	//性别图标-男
	Picture_UserSex_boy: { bundle: GamePackage.GAME_REMOTE, path: "image/sex_boy2" },
	//性别图标-女
	Picture_UserSex_girl: { bundle: GamePackage.GAME_REMOTE, path: "image/sex_girl2" },

	//对家扣
	Picture_DuiJiaKou: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/koulin1" },
	//对家改
	Picture_DuiJiaGai: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/gai1" },

	//结算界面-人物图片-失败
	Picture_Lose_people: { bundle: GamePackage.GAME_REMOTE, path: "image/lose_people/spriteFrame" },
	//结算界面-人物图片-胜利
	Picture_Win_people: { bundle: GamePackage.GAME_REMOTE, path: "image/win_people/spriteFrame" },
	//结算界面-失败Logo
	Picture_Lose_logo: { bundle: GamePackage.GAME_REMOTE, path: "image/loseNode_bg/spriteFrame" },
	//结算界面-胜利Logo
	Picture_Win_logo: { bundle: GamePackage.GAME_REMOTE, path: "image/winNode_bg/spriteFrame" },

	//设置-关闭状态-按钮
	Picture_Setting_Btn_close: { bundle: GamePackage.GAME_REMOTE, path: "image/switch_off_bg/spriteFrame" },
	//设置-开启状态-按钮
	Picture_Setting_Btn_open: { bundle: GamePackage.GAME_REMOTE, path: "image/switch_on_bg/spriteFrame" },

	//默认头像-男
	Picture_UserBigHead_boy: { bundle: GamePackage.GAME_REMOTE, path: "image/big_male_head" },
	//默认头像-女
	Picture_UserBigHead_girl: { bundle: GamePackage.GAME_REMOTE, path: "image/big_female_head" },
	//游戏头像牌数量节点
	Picture_HeadCardLessThan10: { bundle: GamePackage.GAME_REMOTE, path: "image/head/less_than10/spriteFrame" },
	//贡牌图标图片
	Picture_TributeIcon: { bundle: GamePackage.GAME_REMOTE, path: "image/room/" },
	//革命结果成功
	Picture_Revo_Result_Win: { bundle: GamePackage.GAME_REMOTE, path: "image/room/revo_win/spriteFrame" },
	//革命结果失败
	Picture_Revo_Result_Lose: { bundle: GamePackage.GAME_REMOTE, path: "image/room/revo_lose/spriteFrame" },
	//首出牌标志
	Picture_First_OutCard: { bundle: GamePackage.GAME_REMOTE, path: "image/card/firstOut/spriteFrame" },

	/**图集资源*/
	//牌-大
	Atlas_Game_Card_Big: { bundle: GamePackage.GAME_REMOTE, path: "image/card/card" },
	//牌-小
	Atlas_Game_Card_Small: { bundle: GamePackage.GAME_REMOTE, path: "image/card/smallCard" },
	//游戏时间电量提示
	Atlas_Game_TimeTips: { bundle: GamePackage.GAME_REMOTE, path: "image/timePanel/timePanel" },
	//级牌数字
	Atlas_Game_JiPai_Num: { bundle: GamePackage.GAME_REMOTE, path: "image/timePanel/area_num" },
	//结算时下一局等级
	Atlas_Game_Next_Level: { bundle: GamePackage.GAME_REMOTE, path: "image/playerLevel" },
	//牌桌提示图集
	Atlas_Game_Desk_Tips: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/operationTips" },
	//玩家操作提示图
	Atlas_Game_Opt_Tips: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/optShow" },
	//飘分数字
	Atlas_Game_Add_Score: { bundle: GamePackage.GAME_REMOTE, path: "image/addScore" },

	//聊天通用表情
	Common_GameFace_Normal: { bundle: GamePackage.GAME_REMOTE, path: "image/chat/expression" },
	//牌桌对局信息图标
	Atlas_Game_Info_Panel: { bundle: GamePackage.GAME_REMOTE, path: "image/gameInfoPanel" },


	/**音效资源*/
	//背景音乐
	Music_BG: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Game_Back" },
    /** 互动表情 */
    InteractProp: { bundle: GamePackage.GAME_REMOTE, path: "audio/interactProp/Prop_{0}" },


	//牌的点击音效
	Audio_Card_Click: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Card_Click" },
	//发牌音效
	Audio_Deal_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Deal_Card" },
	//发牌音效
	// Audio_User_AI: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_User_AI" },
	//出牌
	Audio_Smash_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Smash_Card" },
	//输
	Audio_You_Lose: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_You_Lose" },
	//赢
	Audio_You_Win: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_You_Win" },
    /** 快捷聊天音效:男 */
    QuickChatXiaoBo: { bundle: GamePackage.GAME_REMOTE, path: "audio/chatxiaobo/" },
    /** 快捷聊天音效:女 */
    QuickChatXiaoYa: { bundle: GamePackage.GAME_REMOTE, path: "audio/chatxiaoya/" },

    //炸弹
    Audio_CardType_Bomb: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_CardType_Bomb" },
    //计数
    Audio_CardCount: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_CardCount_{0}_{1}" },
    //逢亮必跟
    Audio_CardType_Liang_Gen: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_Liang_Gen_{0}" },
    //牌型
    Audio_CardType: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/pattern/audio_{0}_{1}" },//牌型
    Audio_Pattern_CardType: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/pattern/audio_{0}{1}_{2}" },
    //不要
    Audio_Pass: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_Pass_{0}" },
    //剩余一张
    Audio_Card_Left_One: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_CardCount1_{0}_{1}" },
	//压牌
    Audio_Card_Call_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/operate/op_{0}_{1}_{2}" },

	// //亮主:男
	// Audio_Liangzhu_M: { bundle: GamePackage.GAME_REMOTE, path: "audio/event/Audio_Event_Liang_M" },
	// //亮主:女
	// Audio_Liangzhu_W: { bundle: GamePackage.GAME_REMOTE, path: "audio/event/Audio_Event_Liang_W" },
	//按钮点击音效
	Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },

	// // 够级语音
	// Audio_Gouji_1W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioGouji1W"},
	// Audio_Gouji_1M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioGouji1M"},
	// Audio_Gouji_2W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioGouji2W"},
	// Audio_Gouji_2M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioGouji2M"},

	// // 捕获语音
	// Audio_Buhuo_1W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo1W"},
	// Audio_Buhuo_1M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo1M"},
	// Audio_Buhuo_2W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo2W"},
	// Audio_Buhuo_2M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo2M"},
	// Audio_Buhuo_3W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo3W"},
	// Audio_Buhuo_3M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo3M"},
	// Audio_Buhuo_4W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo4W"},
	// Audio_Buhuo_4M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBuhuo4M"},

	// // 拉语音
	// Audio_La_1W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa1W"},
	// Audio_La_1M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa1M"},
	// Audio_La_2W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa2W"},
	// Audio_La_2M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa2M"},
	// Audio_La_5W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa5W"},
	// Audio_La_5M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa5M"},
	// Audio_La_6W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa6W"},
	// Audio_La_6M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLa6M"},

	// // 开点语音
	// Audio_Kaidian_W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioKaidianW"},
	// Audio_Kaidian_M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioKaidianM"},
	// Audio_Kaidian_No_W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioKaidianNoW"},
	// Audio_Kaidian_No_M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioKaidianNoM"},

	// // 被闷语音
	// Audio_Bei_Men_W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBeiMenW"},
	// Audio_Bei_Men_M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioBeiMenM"},
	
	// // 烧牌语音
	// Audio_Shao_1W: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioShao1W"},
	// Audio_Shao_1M: {bundle: GamePackage.GAME_REMOTE, path: "audio/AudioShao1M"},
	
	// // 出牌语音
	// Audio_Card_Single: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardSingle"},
	
	// Audio_Card_Double: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardDouble"},

	// Audio_Card_Three: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardThree"},

	// Audio_Card_Four: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardFour"},

	// Audio_Card_Five: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardFive"},

	// Audio_Card_Plenty: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardPlenty"},

	// Audio_Card_HuD: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardHuD"},
	// Audio_Card_HuD_: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardHuD_"},

	// Audio_Card_HuDX_: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardHuDX_"},

	// Audio_Card_HuX: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardHuX"},
	// Audio_Card_HuX_: {bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCardHuX_"},

	// Audio_Dian: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_dian"},
	// Audio_OutShao: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_outShao"},
	// Audio_Shao: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_fire"},
	// Audio_Men: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_men"},
	// Audio_Xuan: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_xuan"},
	// Audio_Gou1: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_gouji1"},
	// Audio_Gou2: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_gouji2"},
	// Audio_Gou3: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_gouji3"},
	// Audio_PassW: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_PassW"},
	// Audio_PassM: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_PassM"},
	// Audio_RangW: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_RangW"},
	// Audio_RangM: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_RangM"},
	// Audio_Knife_Appear: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_knifeappear"},
	// Audio_Knife_Hit: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_knifehit"},
	


	//互动道具动画
	Spine_Hddj: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/HD_daoju" },
	// 红包动画
	Spine_PROP_HB: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/hb" },
	// 鞭炮动画
	Spine_PROP_BP: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/bp" },
	// 烟花动画
	Spine_PROP_YH: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/yh" },
	// 蛋糕动画
	Spine_PROP_DG: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/dangao" },
	// 彩带动画
	Spine_PROP_CD: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/caidai" },
	// 拖鞋动画
	Spine_PROP_TX: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hdprops/tuoxie" },

    // 牌型动画
    Spine_Hong_Shi: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/hongshi" },
    Spine_MAN_TIAN_XING: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/mtx" },
    Spine_ZHA_DAN: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/zhadan" },
    Spine_MING_CI: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/mingci" },
    Picture_DAN_LONG: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/danlong/spriteFrame" },
    Picture_LIANG_SHI: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/liangshi/spriteFrame" },
    Picture_FENG_LIANG_BI_GEN: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/fengliangbigen/spriteFrame" },

    // 名次动画
    Spine_Ming_Ci: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/mingci" },	
	// 排名动画
    Spine_RankAnim: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/rank/" },
	// 烧牌火动画
    Spine_CardFireAnim: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/shaopai" },
	// 灭火动画
    Spine_OutFireAnim: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/poshui" },

	Spine_Emoji: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/emoji/emoji" },

	AudioPatternType: {
					[1] : 1,	// 单张
					[2] : 1,	// 对子
					[3] : 2,	// 三顺
					[4] : 2,	// 三带一
					// [5] : 2,    // 三带二
					[6] : 2,    // 连队
					[7] : 2,    // 顺子
					[8] : 2,    // 飞机
					[9] : 2,    // 炸弹
					[10] : 2,   // 飞机带翅膀
					[11] : 2,   // 飞机带翅膀2
					// [12] : 2,   // 四带三
					[13] : 2,   // 四带一
					[14] : 2, // 同花顺
		
		},

	

		CardTypeImage: {
			[3] : "cardType_3",	// 三张
			[4] : "cardType_3_1",	// 三带一
			[5] : "cardType_3_2",    // 三带二
			[6] : "cardType_liandui", 	// 连队
			[7] : "cardType_shunzi", 	// 顺子
			[12] : "cardType_4_3",   // 四带三
			[13] : "cardType_4_1",   // 四带一
			[14] : "cardType_4_2", 	// 四带2

	}

}

export const GJUIConfig = {
	// [GJUIID.GameSettingPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameSetting.path, bundle: GJRes.Prefab_GameSetting.bundle },
	[GJUIID.GameRulePrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameRule.path, bundle: GJRes.Prefab_GameRule.bundle },
	[GJUIID.GameUserInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameUserInfo.path, bundle: GJRes.Prefab_GameUserInfo.bundle },
	[GJUIID.GameOverRoundPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameOverRound.path, bundle: GJRes.Prefab_GameOverRound.bundle },
	// [GJUIID.GameBottomCardPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameBaseCard.path, bundle: GJRes.Prefab_GameBaseCard.bundle },
	[GJUIID.GameChatPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameChatPanel.path, bundle: GJRes.Prefab_GameChatPanel.bundle },
	[GJUIID.GameCardRulePrefab]: { layer: inf_LayerType.UI, prefab: GJRes.Prefab_GameCardRule.path, bundle: GJRes.Prefab_GameCardRule.bundle },
}