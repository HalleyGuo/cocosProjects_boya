/**
 * Name = DDZRes
 * URL = b://assets/package/subGame/ddz/gameScript/common/DDZRes.ts
 * Time = Wed Jun 08 2022 16:26:38 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { GetUIID, inf_LayerType, UIID } from "../../../../base/config/UIConfig";
import { SubGameConfig } from "../../../SubGameConfig";

export class DDZUIID extends UIID {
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
	/**游戏内聊天弹窗 */
	static ChatHistoryInRoomPrefab = GetUIID();
	/**游戏内降场礼包 */
	static RoomLevelGiftPrefab = GetUIID();
	/**游戏破产弹窗界面*/
	static GameBankrupt = GetUIID();
}

export const DDZRes = {
	// /**游戏场景所有预制体*/
	//时间显示
	Prefab_GameTime: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/timePrefab" },
	//菜单窗口
	Prefab_GameMenu: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/menuPrefab" },
	//设置界面                           
	Prefab_GameSetting: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/GameSettingPrefab" },
	//操作界面
	Prefab_GameOperation: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/operationPrefab" },
	//操作提示界面
	Prefab_GameOperationTips: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/operationTipPrefab" },
	//规则界面
	Prefab_GameRule: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/rulePrefab" },
	//游戏信息面板
	Prefab_GameInfoPanel: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/infoPanelPrefab" },
	//玩家信息界面
	Prefab_GameUserInfo: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/GameHeadInfoPrefab" },
	//玩家头像配置
	Prefab_GameUserHead: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/UserPrefab" },
	//玩家准备手势
	Prefab_GamePrepare: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/preparePrefab" },
	//玩家准备手势
	Prefab_PlayerOutCardStatus: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/userOutCardStatePrefab" },
	//游戏扑克预制体
	Prefab_GamePoker: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/cardPrefab" },
	//游戏表情预制体
	Prefab_GameExpression: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/expressionPrefab" },
	//游戏消息气泡预制体
	Prefab_GameChatBubble: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/chatBubblePrefab" },
	//游戏内闹钟预制体
	Prefab_GameClock: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/clockPrefab" },
	//游戏快捷消息界面预制体
	Prefab_GameChatPanel: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/chatPrefab" },
	// //游戏底牌界面预制体
	// Prefab_GameBaseCard: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/baseCardPrefab" },
	//游戏结算界面
	Prefab_GameOverRound: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/gameOverPrefab" },
	// //游戏抓分节点
	// Prefab_GameScore: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/scoreTipPrefab" },
	//游戏发牌预制体
	Prefab_DealCard: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/dealCardsPrefab" },
	//游戏出牌修饰节点
	Prefab_OutCardDecorate: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/outCardDecoratePrefab" },
	//游戏头像牌数量节点
	Prefab_HeadCardNum: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/headCardNumPrefab" },
	//游戏玩牌规则节点
	Prefab_GameCardRule: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/gameCardRulePrefab" },
	/** 聊天弹窗 */
	Prefab_GameChatHistoryPrefab: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/PrivateChatHistoryPrefab" },
	/** 降场礼包 */
	Prefab_RoomLevelGiftPrefab: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "module/roomLevelGift/RoomLevelGiftPrefab" },
	/** 结算破产弹窗 */
	Prefab_Bankrupt: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "module/bankrupt/prefab/BankruptPrefab" },
    
    ////////////////////////////////////// 私人房 ////////////////////////////////////////
    //私人房
    Prefab_GamePrivate: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/GamePrivatePrefab" },
    //私人房玩家节点
	Prefab_NodeUserPrivate: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/NodeUserPrivatePrefab" },
	

	/**图片资源*/
	//性别图标-男
	Picture_UserSex_boy: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/sex_boy2" },
	//性别图标-女
	Picture_UserSex_girl: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/sex_girl2" },

	//对家扣
	Picture_DuiJiaKou: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/operation/koulin1" },
	//对家改
	Picture_DuiJiaGai: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/operation/gai1" },

	//结算界面-人物图片-失败
	Picture_Lose_people: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/lose_people/spriteFrame" },
	//结算界面-人物图片-胜利
	Picture_Win_people: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/win_people/spriteFrame" },
	//结算界面-失败Logo
	Picture_Lose_logo: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/loseNode_bg/spriteFrame" },
	//结算界面-胜利Logo
	Picture_Win_logo: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/winNode_bg/spriteFrame" },
	//出牌叉标志
	Picture_OutCard_LandLord: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/card/poker_lord/spriteFrame" },
	//出牌明牌标志
	Picture_Show_Card_Small: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/card/icon_show_cards_small/spriteFrame" },
	
	//设置-关闭状态-按钮
	Picture_Setting_Btn_close: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/switch_off_bg/spriteFrame" },
	//设置-开启状态-按钮
	Picture_Setting_Btn_open: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/switch_on_bg/spriteFrame" },

	//默认头像-男
	Picture_UserBigHead_boy: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/big_male_head" },
	//默认头像-女
	Picture_UserBigHead_girl: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/big_female_head" },
	//游戏头像牌数量节点
	Picture_HeadCardLessThan10: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/head/less_than10/spriteFrame" },
	//贡牌图标图片
	Picture_TributeIcon: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/room/" },
	//革命结果成功
	Picture_Revo_Result_Win: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/room/revo_win/spriteFrame" },
	//革命结果失败
	Picture_Revo_Result_Lose: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/room/revo_lose/spriteFrame" },
	//立棍动画
	Picture_LiGun_Anim: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/liGun_anim/spriteFrame" },
	//撅棍动画
	Picture_JueGun_Anim: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/jueGun_anim/spriteFrame" },


	/**图集资源*/
	//牌-大
	Atlas_Game_Card_Big: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/card/card" },
	//牌-小
	Atlas_Game_Card_Small: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/card/smallCard" },
	//游戏时间电量提示
	Atlas_Game_TimeTips: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/timePanel/timePanel" },
	//级牌数字
	Atlas_Game_JiPai_Num: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/timePanel/area_num" },
	//结算时下一局等级
	Atlas_Game_Next_Level: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/playerLevel" },
	//牌桌提示图集
	Atlas_Game_Desk_Tips: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/operation/operationTips" },
	//玩家操作提示图
	Atlas_Game_Opt_Tips: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/operation/optShow" },
	//飘分数字
	Atlas_Game_Add_Score: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/addScore" },

	//聊天通用表情
	Common_GameFace_Normal: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/chat/expression" },
	//牌桌对局信息图标
	Atlas_Game_Info_Panel: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/gameInfoPanel" },


	/**音效资源*/
	//背景音乐
	Music_BG: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/Audio_Game_Back" },
    /** 互动表情 */
    InteractProp: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/interactProp/Prop_{0}" },


	//牌的点击音效
	Audio_Card_Click: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/Audio_Card_Click" },
	//发牌音效
	Audio_Deal_Card: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/Audio_Deal_Card" },
	//顺子动画
	Audio_Anim_OneLine: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/CardType_One_Line" },
	//发牌音效
	// Audio_User_AI: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/Audio_User_AI" },
	//出牌
	Audio_Smash_Card: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/Audio_Smash_Card" },
	//输
	Audio_You_Lose: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_You_Lose" },
	//赢
	Audio_You_Win: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_You_Win" },
    /** 快捷聊天音效:男 */
    QuickChatXiaoBo: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/chatxiaobo/" },
    /** 快捷聊天音效:女 */
    QuickChatXiaoYa: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/chatxiaoya/" },

    //炸弹
    Audio_CardType_Bomb: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Bomb" },
    //炸弹
    Audio_Anim_Bomb: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_Event_Bomb_{0}_{1}" },
    //计数
    Audio_CardCount: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_CardCount_{0}_{1}" },
    //不要
    Audio_Pass: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_Event_Pass{0}_{1}" },

	//按钮点击音效
	Audio_Button_Click: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/Audio_Card_Click" },

	//按钮点击音效
	Audio_Out_Card: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_Out_Card" },
	//明牌音效
	Audio_MingPai: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallMingPai_{0}"},


	// 出牌语音
	Audio_Card_Single: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Single_{0}_{1}"},
	
	Audio_Card_Double: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Double_{0}_{1}"},

	Audio_Card_One_Line: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Straight_{0}"},
	Audio_Card_Double_Line: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_DoubleLine_{0}"},
	Audio_Card_Bomb: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Bomb_{0}"},
	Audio_Card_THREE: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Three_{0}"},
	Audio_Card_THREE_ONE: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Three_Take_One_{0}"},
	Audio_Card_THREE_TWO: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Three_Take_Double_{0}"},
	Audio_Card_FOUR_TWO_SINGLE: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Four_Take_2_{0}"},
	Audio_Card_FOUR_TWO_PAIR: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Four_Take_2Double_{0}"},
	Audio_Card_PLANE: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Plane_{0}"},
	Audio_Card_Bomb_Two: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Double_Bomb_{0}"},
	Audio_Card_Bomb_Three: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_SuperBomb_{0}"},
	Audio_Card_Bomb_Four: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_QuadraBomb_{0}"},
	Audio_Card_Bomb_Five: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_PentaBomb_{0}"},
	Audio_Card_Rocket: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Rocket_{0}"},
	Audio_Card_Spring: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Audio_Spring_1_{0}"},

	Audio_Card_Effect_One_Line: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_One_Line"},
	Audio_Card_Effect_Double_Line: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Double_Line"},
	Audio_Card_Effect_Bomb: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Bomb"},
	Audio_Card_Effect_PLANE: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Aircraft"},
	Audio_Card_Effect_Bomb_Two: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_DoubleBomb"},
	Audio_Card_Effect_Bomb_Three: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_SuperBomb"},
	Audio_Card_Effect_Rocket: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Missile"},
	Audio_Card_Effect_Spring: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/CardType_Spring"},

	Audio_Card_Left1: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Last_1_{0}"},
	Audio_Card_Left2: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/card/Audio_Card_Last_2_{0}"},
	
	// 叫抢地主
	Audio_CallLandlord_JDZ: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallLandlord_JDZ_{0}"},
	Audio_CallLandlord_BJDZ: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallLandlord_BJDZ_{0}"},
	Audio_CallLandlord_QDZ: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallLandlord_QDZ_{0}"},
	Audio_CallLandlord_BQDZ: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallLandlord_BQDZ_{0}"},
	Audio_CallScore_1: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallFen1_{0}"},
	Audio_CallScore_2: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallFen2_{0}"},
	Audio_CallScore_3: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/CallFen3_{0}"},
	Audio_CallMultiple: {bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "audio/effect/Doubled"},
	


	//互动道具动画
	Spine_Hddj: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/HD_daoju" },
	// 红包动画
	Spine_PROP_HB: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/hb" },
	// 鞭炮动画
	Spine_PROP_BP: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/bp" },
	// 烟花动画
	Spine_PROP_YH: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/yh" },
	// 蛋糕动画
	Spine_PROP_DG: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/dangao" },
	// 彩带动画
	Spine_PROP_CD: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/caidai" },
	// 拖鞋动画
	Spine_PROP_TX: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/hdprops/tuoxie" },

    // 牌型动画
    Spine_ZHA_DAN: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/paixin/zhadan" },
    Spine_HUO_JIAN: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/paixin/Rocket" },

    Picture_LINE: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/line/spriteFrame" },
    Picture_PLANE: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/plane/spriteFrame" },
    Picture_BOMB: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/bomb/spriteFrame" },
    Picture_ROCKET: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/rocket/spriteFrame" },
    Picture_BOMB_TWO: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/bomb_two/spriteFrame" },
    Picture_BOMB_THREE: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/bomb_three/spriteFrame" },
    Picture_BOMB_FOUR: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/bomb_four/spriteFrame" },
    Picture_BOMB_FIVE: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/paixing/bomb_five/spriteFrame" },

    Picture_MULTIPLE_ANIM: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/room/multipleAnim/x{0}/spriteFrame" },

	// 排名动画
    Spine_RankAnim: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/rank/" },
	// 烧牌火动画
    Spine_CardFireAnim: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/shaopai" },
	// 灭火动画
    Spine_OutFireAnim: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/poshui" },

	Spine_Emoji: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/emoji/emoji" },

	//表情图集
    Atlas_Emoji: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "image/chat/emoji", plistKey: "{0}" },

	//游戏分享
    AppCommon_Game_Share: { path: "comm/img_share_common.jpg" },
}

/**斗地主动画配置 */
export const DDZAniConf = {
	//闹钟
	["clock"]: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/animclip/clock", play: null },
	//游戏胜利
	["gameWin"]: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/animclip/gameWin", play: null },
	//游戏失败
	["gameLose"]: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/animclip/gameLose", play: null },
	//进房
	["playerInto"]: { bundle: SubGameConfig.SubGamePackage.SUBGAME_DDZ_REMOTE, path: "spineAni/animclip/smoke", play: null },
}
export const DDZUIConfig = {
	[DDZUIID.GameSettingPrefab]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_GameSetting.path, bundle: DDZRes.Prefab_GameSetting.bundle },
	[DDZUIID.GameRulePrefab]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_GameRule.path, bundle: DDZRes.Prefab_GameRule.bundle },
	[DDZUIID.GameUserInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_GameUserInfo.path, bundle: DDZRes.Prefab_GameUserInfo.bundle },
	[DDZUIID.GameOverRoundPrefab]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_GameOverRound.path, bundle: DDZRes.Prefab_GameOverRound.bundle },
	// [DDZUIID.GameBottomCardPrefab]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_GameBaseCard.path, bundle: DDZRes.Prefab_GameBaseCard.bundle },
	[DDZUIID.GameChatPrefab]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_GameChatPanel.path, bundle: DDZRes.Prefab_GameChatPanel.bundle },
	[DDZUIID.GameCardRulePrefab]: { layer: inf_LayerType.UI, prefab: DDZRes.Prefab_GameCardRule.path, bundle: DDZRes.Prefab_GameCardRule.bundle },
	[DDZUIID.ChatHistoryInRoomPrefab]: { layer: inf_LayerType.NetWindow, prefab: DDZRes.Prefab_GameChatHistoryPrefab.path, bundle: DDZRes.Prefab_GameChatHistoryPrefab.bundle },
	[DDZUIID.RoomLevelGiftPrefab]: { layer: inf_LayerType.NetWindow, prefab: DDZRes.Prefab_RoomLevelGiftPrefab.path, bundle: DDZRes.Prefab_RoomLevelGiftPrefab.bundle },
	[DDZUIID.GameBankrupt]: { layer: inf_LayerType.PopUp, prefab: DDZRes.Prefab_Bankrupt.path, bundle: DDZRes.Prefab_Bankrupt.bundle },

	
}