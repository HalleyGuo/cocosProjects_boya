/**
 * Name = DGZRes
 * URL = db://assets/package/game/common/DGZRes.ts
 * Time = Wed Jun 08 2022 16:26:38 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { GamePackage, GameRes } from "../../../base/config/GameRes";
import { GetUIID, inf_LayerType, UIID } from "../../../base/config/UIConfig";

export class DGZUIID extends UIID {
	/**游戏设置界面*/
	static GameSettingPrefab = GetUIID();
	/**游戏规则界面*/
	static GameRulePrefab = GetUIID();
	/**玩家信息界面*/
	static GameUserInfoPrefab = GetUIID();
	/**游戏结算界面*/
	static GameOverRoundPrefab = GetUIID();
	/**游戏上轮界面*/
	static GameLastOutCardPrefab = GetUIID();
	/**游戏底牌界面*/
	static GameBottomCardPrefab = GetUIID();
	/**游戏聊天按钮点击界面*/
	static GameChatPrefab = GetUIID();
}

export const DGZRes = {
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
	Prefab_GameRule: { bundle: GamePackage.GAME_REMOTE, path: "prefab/gameCardRulePrefab" },
	//游戏信息面板
	Prefab_GameInfoPanel: { bundle: GamePackage.GAME_REMOTE, path: "prefab/infoPanelPrefab" },
	//玩家信息界面
	Prefab_GameUserInfo: { bundle: GamePackage.GAME_REMOTE, path: "prefab/GameHeadInfoPrefab" },
	//玩家头像配置
	Prefab_GameUserHead: { bundle: GamePackage.GAME_REMOTE, path: "prefab/UserPrefab" },
	//玩家准备手势
	Prefab_GamePrepare: { bundle: GamePackage.GAME_REMOTE, path: "prefab/preparePrefab" },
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
	//游戏底牌界面预制体
	Prefab_GameBaseCard: { bundle: GamePackage.GAME_REMOTE, path: "prefab/baseCardPrefab" },
	//游戏上轮出牌界面预制体
	Prefab_GameLastCard: { bundle: GamePackage.GAME_REMOTE, path: "prefab/lastCardPrefab" },
	//游戏结算界面
	Prefab_GameOverRound: { bundle: GamePackage.GAME_REMOTE, path: "prefab/gameOverPrefab" },
	//游戏抓分节点
	Prefab_GameScore: { bundle: GamePackage.GAME_REMOTE, path: "prefab/scoreTipPrefab" },
	//游戏发牌预制体
	Prefab_DealCard: { bundle: GamePackage.GAME_REMOTE, path: "prefab/dealCardsPrefab" },

    ////////////////////////////////////// 比赛 ////////////////////////////////////////
    //比赛
    Prefab_GameMatch: { bundle: GamePackage.GAME_REMOTE, path: "prefab/GameMatchPrefab" },
    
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
	//结算界面-失败背景
	Picture_Lose_markBg: { bundle: GamePackage.GAME_REMOTE, path: "image/loseNode_markBg/spriteFrame" },
	//结算界面-胜利背景
	Picture_Win_markBg: { bundle: GamePackage.GAME_REMOTE, path: "image/winNode_markBg/spriteFrame" },

	//设置-关闭状态-按钮
	Picture_Setting_Btn_close: { bundle: GamePackage.GAME_REMOTE, path: "image/switch_off_bg/spriteFrame" },
	//设置-开启状态-按钮
	Picture_Setting_Btn_open: { bundle: GamePackage.GAME_REMOTE, path: "image/switch_on_bg/spriteFrame" },

	//默认头像-男
	Picture_UserBigHead_boy: { bundle: GamePackage.GAME_REMOTE, path: "image/big_male_head" },
	//默认头像-女
	Picture_UserBigHead_girl: { bundle: GamePackage.GAME_REMOTE, path: "image/big_female_head" },
	//庄图片
	Picture_Bank: { bundle: GamePackage.GAME_REMOTE, path: "image/head/zhuang/spriteFrame" },
	//破图片
	Picture_Po: { bundle: GamePackage.GAME_REMOTE, path: "image/room/po/spriteFrame" },
	//杀图片
	Picture_Sha: { bundle: GamePackage.GAME_REMOTE, path: "image/room/sha/spriteFrame" },
	//拖拉机图片
	Picture_TuoLaJi: { bundle: GamePackage.GAME_REMOTE, path: "image/room/tuolaji/spriteFrame" },
	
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

	//桌子资源图集
	Atlas_Game_Desk: { bundle: GamePackage.GAME_REMOTE, path: "image/desk/desk", plistKey: "doudizhu/desk/{0}" },

	Spine_Emoji: { bundle: GamePackage.GAME_REMOTE, path: "spineAni/emoji/emoji" },


	/**音效资源*/
	//背景音乐
	Music_BG: { bundle: GamePackage.GAME_REMOTE, path: "audio/dgz_bgmusic" },
    /** 互动表情 */
    InteractProp: { bundle: GamePackage.GAME_REMOTE, path: "audio/interactProp/Prop_{0}" },
    /** 快捷聊天音效:男 */
    QuickChatXiaoBo: { bundle: GamePackage.GAME_REMOTE, path: "audio/chatxiaobo/" },
    /** 快捷聊天音效:女 */
    QuickChatXiaoYa: { bundle: GamePackage.GAME_REMOTE, path: "audio/chatxiaoya/" },
	//牌的点击音效
	Audio_Card_Click: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Card_Click" },
	//杀牌音效
	Audio_Card_Sha: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardSha{0}" },
	//滚子音效
	Audio_Card_GunZi: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/Audio_Card_Single_Three_M" },
	//出牌
	Audio_Smash_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Smash_Card" },
	//出牌:甩
	Audio_Throw_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Throw_Card" },
	//出牌：调主男
	Audio_Card_Tempt_Main_M: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Card_Tempt_Main_M" },
	//出牌：调主女
	Audio_Card_Tempt_Main_W: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Card_Tempt_Main_W" },
	//输
	Audio_You_Lose: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_You_Lose" },
	//赢
	Audio_You_Win: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_You_Win" },

	//亮主:男
	Audio_Liangzhu_M: { bundle: GamePackage.GAME_REMOTE, path: "audio/event/Audio_Event_Liang_M" },
	//亮主:女
	Audio_Liangzhu_W: { bundle: GamePackage.GAME_REMOTE, path: "audio/event/Audio_Event_Liang_W" },
	//保主成功
	Audio_BaoZhu_Success: { bundle: GamePackage.GAME_REMOTE, path: "audio/AudioZhuangWin{0}" },
	//保主失败
	Audio_BaoZhu_Lose: { bundle: GamePackage.GAME_REMOTE, path: "audio/AudioZhuangLose{0}" },
	//得分破
	Audio_Score_Po: { bundle: GamePackage.GAME_REMOTE, path: "audio/AudioPoScore{0}" },
	//放置底牌
	Audio_Place_Base: { bundle: GamePackage.GAME_REMOTE, path: "audio/AudioLeaveButtom{0}" },
	//叫分
	Audio_Call_Score: { bundle: GamePackage.GAME_REMOTE, path: "audio/askScore/AudioAskScore{0}{1}" },
	//得分
	Audio_Get_Score: { bundle: GamePackage.GAME_REMOTE, path: "audio/AudioGetScore{0}" },
	//选主牌花色
	Audio_Choose_Color: { bundle: GamePackage.GAME_REMOTE, path: "audio/confirmType/AudioComfirmType{0}{1}" },
	//牌小王
	Audio_Card_Small_Joker: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardSmallWang{0}" },
	//牌大王
	Audio_Card_Big_Joker: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardBigWang{0}" },
	//牌单个主
	Audio_Card_Zhu_Single: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardZhuSingle{0}" },
	//牌双主
	Audio_Card_Zhu_Double: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardZhuDouble{0}" },
	//牌拖拉机主
	Audio_Card_Zhu_Three: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardZhuThree{0}" },
	//牌甩牌主
	Audio_Card_Zhu_More: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardZhuMore{0}" },
	//牌单个普通牌
	Audio_Card_Common_Single: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCard{0}Single{1}{2}" },
	//牌双普通牌
	Audio_Card_Common_Double: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCard{0}Double{1}{2}" },
	//牌拖拉机普通牌
	Audio_Card_Common_Three: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCard{0}Three1{1}" },
	//牌大你
	Audio_Card_Bigger: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardDani{0}" },
	//牌跟牌
	Audio_Card_Follow: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardGenPai{0}" },
	//牌贴牌
	Audio_Card_Tie_Pai: { bundle: GamePackage.GAME_REMOTE, path: "audio/readCard/AudioCardTiePai{0}" },
	
	//按钮点击音效
	Audio_Button_Click: GameRes.Audio_Button_Click,
	//发牌音效
	Audio_Deal_Card: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_Deal_Card" },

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
}

export const DGZUIConfig = {
	// [DGZUIID.GameSettingPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameSetting.path, bundle: DGZRes.Prefab_GameSetting.bundle },
	[DGZUIID.GameRulePrefab]: { layer: inf_LayerType.UI, prefab: DGZRes.Prefab_GameRule.path, bundle: DGZRes.Prefab_GameRule.bundle },
	[DGZUIID.GameUserInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameUserInfo.path, bundle: DGZRes.Prefab_GameUserInfo.bundle },
	[DGZUIID.GameOverRoundPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameOverRound.path, bundle: DGZRes.Prefab_GameOverRound.bundle },
	[DGZUIID.GameLastOutCardPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameLastCard.path, bundle: DGZRes.Prefab_GameLastCard.bundle },
	[DGZUIID.GameBottomCardPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameBaseCard.path, bundle: DGZRes.Prefab_GameBaseCard.bundle },
	[DGZUIID.GameChatPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameChatPanel.path, bundle: DGZRes.Prefab_GameChatPanel.bundle },

}