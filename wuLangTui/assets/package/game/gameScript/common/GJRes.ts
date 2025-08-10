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
	//出牌叉标志
	Picture_OutCard_Cha: { bundle: GamePackage.GAME_REMOTE, path: "image/card/outcha/spriteFrame" },
	//出牌勾标志
	Picture_OutCard_Gou: { bundle: GamePackage.GAME_REMOTE, path: "image/card/outgou/spriteFrame" },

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
	//立棍动画
	Picture_LiGun_Anim: { bundle: GamePackage.GAME_REMOTE, path: "image/liGun_anim/spriteFrame" },
	//撅棍动画
	Picture_JueGun_Anim: { bundle: GamePackage.GAME_REMOTE, path: "image/jueGun_anim/spriteFrame" },


	/**图集资源*/
	//牌-大
	Atlas_Game_Card_Big: { bundle: GamePackage.GAME_REMOTE, path: "image/card/card" },
	//牌-小
	Atlas_Game_Card_Small: { bundle: GamePackage.GAME_REMOTE, path: "image/card/smallCard" },
	//游戏时间电量提示
	Atlas_Game_TimeTips: { bundle: GamePackage.GAME_REMOTE, path: "image/timePanel/timePanel" },
	//结算时下一局等级
	Atlas_Game_Next_Level: { bundle: GamePackage.GAME_REMOTE, path: "image/playerLevel" },
	//牌桌提示图集
	Atlas_Game_Desk_Tips: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/operationTips" },
	//玩家操作提示图
	Atlas_Game_Opt_Tips: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/optShow" },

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
	//顺子动画
	Audio_Anim_OneLine: { bundle: GamePackage.GAME_REMOTE, path: "audio/CardType_One_Line" },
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

    //不要
    Audio_Pass: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Event_Pass_{0}" },

	//按钮点击音效
	Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },
	/** 出牌 */
    Audio_Out_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/card/AudioCard{0}{1}" },
	/** 单龙出牌牌型 */
    Audio_Card_Type_Bomb: { bundle: GamePackage.GAME_REMOTE, path: "audio/CardType_Bomb" },
	/** 炸弹出牌牌型 */
    Audio_Card_Type_OneLine: { bundle: GamePackage.GAME_REMOTE, path: "audio/CardType_One_Line" },
	/** 连炸音效 */
	Audio_Straight_Bomb: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Event_Bomb_{0}_{1}" },
	/** 单张牌音效 */
	Audio_Card_Single: { bundle: GamePackage.GAME_REMOTE, path: "audio/card/Audio_Card_Single_{0}_{1}" },
	/** 单张牌音效 */
	Audio_Card_Double: { bundle: GamePackage.GAME_REMOTE, path: "audio/card/Audio_Card_Double_{0}_{1}" },
	/** 3炸弹音效 */
	Audio_Card_Bomb3: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_3_Bomb_{0}" },
	/** 3炸弹音效 */
	Audio_Card_Bomb4: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_4_Bomb_{0}" },
	/** 3炸弹音效 */
	Audio_Card_Bomb5: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_5_Bomb_{0}" },
	/** 3炸弹音效 */
	Audio_Card_Bomb6: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_6_Bomb_{0}" },
	/** 3炸弹音效 */
	Audio_Card_Bomb7: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_7_Bomb_{0}" },
	/** 3炸弹音效 */
	Audio_Card_Bomb8: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_8_Bomb_{0}" },
	/** 双炸弹音效 */
	Audio_Card_Double_Bomb: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Double_Bomb_{0}" },
	/** 510k音效 */
	Audio_Card_510kFake: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Fake_510K_{0}" },
	/** 510k音效 */
	Audio_Card_510k1: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Club_510K_{0}" },
	/** 510k音效 */
	Audio_Card_510k2: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Splistinge_510K_{0}" },
	/** 510k音效 */
	Audio_Card_510k3: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Difeelond_510K_{0}" },
	/** 510k音效 */
	Audio_Card_510k4: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Heartwork_510K_{0}" },
	/** 双大王音效 */
	Audio_Card_Double_Joker: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Joker_Bomb_{0}" },
	/** 单龙音效 */
	Audio_Card_Single_Line: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_One_Line_{0}" },
	/** 双龙音效 */
	Audio_Card_Double_Line: { bundle: GamePackage.GAME_REMOTE, path: "audio/cardType/CardType_Double_Line_{0}" },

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

    Picture_DAN_LONG: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/danlong/spriteFrame" },
    Picture_SHUANG_LONG: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/shuanglong/spriteFrame" },
    Picture_BOMB: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/bomb/spriteFrame" },
    Picture_PAO: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/pao/spriteFrame" },
    Picture_CHA: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/cha/spriteFrame" },
    Picture_GOU: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/gou/spriteFrame" },
	
    // 名次动画
    Spine_MING_CI: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/cardType/mingci" },
	// 表情动画
	Spine_Emoji: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/emoji/emoji" },
    Spine_ZHA_DAN: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/zhadan" },


	//玩家定庄结果
	Prefab_GameCallType: { bundle: GamePackage.GAME_REMOTE, path: "prefab/callTypePrefab" },
	//玩家游戏名次
	Prefab_GameRank: { bundle: GamePackage.GAME_REMOTE, path: "prefab/gameRankPrefab" },
	//玩家出牌牌型
	Prefab_CardType: { bundle: GamePackage.GAME_REMOTE, path: "prefab/cardTypePrefab" },
}

export const GJUIConfig = {
	// [GJUIID.GameSettingPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameSetting.path, bundle: GJRes.Prefab_GameSetting.bundle },
	[GJUIID.GameRulePrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameRule.path, bundle: GJRes.Prefab_GameRule.bundle },
	[GJUIID.GameUserInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameUserInfo.path, bundle: GJRes.Prefab_GameUserInfo.bundle },
	[GJUIID.GameOverRoundPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameOverRound.path, bundle: GJRes.Prefab_GameOverRound.bundle },
	// [GJUIID.GameBottomCardPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameBaseCard.path, bundle: GJRes.Prefab_GameBaseCard.bundle },
	[GJUIID.GameCardRulePrefab]: { layer: inf_LayerType.UI, prefab: GJRes.Prefab_GameCardRule.path, bundle: GJRes.Prefab_GameCardRule.bundle },
}