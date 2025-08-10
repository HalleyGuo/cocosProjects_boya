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
	// Prefab_PlayerOutCardStatus: { bundle: GamePackage.GAME_REMOTE, path: "prefab/userOutCardStatePrefab" },
	//游戏扑克预制体
	Prefab_GamePoker: { bundle: GamePackage.GAME_REMOTE, path: "prefab/eqsCardPrefab" },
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
	//贡牌图标图片
	Picture_TributeIcon: { bundle: GamePackage.GAME_REMOTE, path: "image/room/" },
	//革命结果成功
	Picture_Revo_Result_Win: { bundle: GamePackage.GAME_REMOTE, path: "image/room/revo_win/spriteFrame" },
	//革命结果失败
	Picture_Revo_Result_Lose: { bundle: GamePackage.GAME_REMOTE, path: "image/room/revo_lose/spriteFrame" },
	//庄图片
	Picture_Bank: { bundle: GamePackage.GAME_REMOTE, path: "image/head/zhuang/spriteFrame" },
	//撅棍动画
	Picture_JueGun_Anim: { bundle: GamePackage.GAME_REMOTE, path: "image/jueGun_anim/spriteFrame" },

	//摆类型图片
	Picture_GameOver_BaiType: { bundle: GamePackage.GAME_REMOTE, path: "image/game_result/over/cardNum/{0}/spriteFrame" },
	//摆类型图片
	Picture_GameOver_FanType: { bundle: GamePackage.GAME_REMOTE, path: "image/game_result/over/hu_type/{0}/spriteFrame" },
	// 行为图片
	Picture_Operation: {bundle: GamePackage.GAME_REMOTE, path: "image/paixing/{0}/spriteFrame"},
	
	// 行为图片
	Picture_DianPao: {bundle: GamePackage.GAME_REMOTE, path: "image/paixing/dianpao/spriteFrame"},
	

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
	//玩家操作提示图
	// Atlas_Game_Opt_Tips: { bundle: GamePackage.GAME_REMOTE, path: "image/operation/optShow" },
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

    //炸弹
    Audio_CardType_Bomb: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_CardType_Bomb" },
    //炸弹
    Audio_Anim_Bomb: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_Event_Bomb_{0}_{1}" },
    //计数
    Audio_CardCount: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_CardCount_{0}_{1}" },
    //不要
    Audio_Pass: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/Audio_Event_Pass{0}_{1}" },

	//按钮点击音效
	Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },

	// 出牌语音
	Audio_Card_Single: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Card_Single_{0}_{1}"},
	// 出牌语音
	Audio_Card: {bundle: GamePackage.GAME_REMOTE, path: "audio/eqs/card/Audio_eqs_readcard_{0}_{1}"},
	// 行为语音
	Audio_Operation: {bundle: GamePackage.GAME_REMOTE, path: "audio/eqs/opt/Audio{0}{1}"},
	
	Audio_Card_Double: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Card_Double_{0}_{1}"},

	Audio_Card_Double_Wang: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/CardType_Double_Bomb_{0}"},
	Audio_Card_One_Line: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/CardType_One_Line_{0}"},
	Audio_Card_Double_Line: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/CardType_Double_Line_{0}"},
	Audio_Card_3Bomb: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/CardType_3_Bomb_{0}"},
	Audio_Card_4Bomb: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/CardType_4_Bomb_{0}"},
	Audio_Card_Huojian_bomb: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/CardType_Huojian_Bomb_{0}"},

	Audio_Card_Left1: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Card_Left_1_{0}"},
	Audio_Card_Left2: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Card_Left_2_{0}"},

	
	Audio_Card_LiGun: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Event_Ligun_{0}"},
	Audio_Card_JueGun: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Event_Juegun_{0}"},
	Audio_Card_Cha: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Event_Cha_{0}"},
	Audio_Card_Gou: {bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/card/Audio_Event_Gou_{0}"},
	Audio_Kuai_Bg: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_KUAI_BG"},
	Audio_Hu_Bg: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_HU_BG"},
	Audio_Huang_Bg: {bundle: GamePackage.GAME_REMOTE, path: "audio/effect_huang"},
	Audio_Chi_Bg: {bundle: GamePackage.GAME_REMOTE, path: "audio/effect_chi"},
	Audio_OutCard_Bg: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Out_Card"},
	Audio_Turnover_Card_Bg: {bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_TurnOver_Card"},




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
    Spine_ZHA_DAN: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/zhadan" },
    Spine_MING_CI: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/mingci" },
    Spine_HUO_JIAN: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/Rocket" },
    Spine_HONG_QI: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/flag" },

    Picture_DAN_LONG: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/danlong/spriteFrame" },
    Picture_SHUANG_LONG: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/shuanglong/spriteFrame" },
    Picture_BOMB: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/bomb/spriteFrame" },
    Picture_PAO: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/pao/spriteFrame" },
    Picture_CHA: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/cha/spriteFrame" },
    Picture_GOU: { bundle: GamePackage.GAME_REMOTE, path: "image/paixing/gou/spriteFrame" },

    // 名次动画
    Spine_Ming_Ci: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/hongshi/mingci" },	
	// 排名动画
    Spine_RankAnim: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/rank/" },
	// 烧牌火动画
    Spine_CardFireAnim: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/shaopai" },
	// 灭火动画
    Spine_OutFireAnim: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/poshui" },

	Spine_Emoji: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/emoji/emoji" },

}

export const GJUIConfig = {
	// [GJUIID.GameSettingPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameSetting.path, bundle: GJRes.Prefab_GameSetting.bundle },
	[GJUIID.GameRulePrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameRule.path, bundle: GJRes.Prefab_GameRule.bundle },
	[GJUIID.GameUserInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameUserInfo.path, bundle: GJRes.Prefab_GameUserInfo.bundle },
	[GJUIID.GameOverRoundPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameOverRound.path, bundle: GJRes.Prefab_GameOverRound.bundle },
	// [GJUIID.GameBottomCardPrefab]: { layer: inf_LayerType.PopUp, prefab: GJRes.Prefab_GameBaseCard.path, bundle: GJRes.Prefab_GameBaseCard.bundle },
	[GJUIID.GameCardRulePrefab]: { layer: inf_LayerType.UI, prefab: GJRes.Prefab_GameCardRule.path, bundle: GJRes.Prefab_GameCardRule.bundle },
}