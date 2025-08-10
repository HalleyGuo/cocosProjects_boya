/**
 * Name = DGZRes
 * URL = db://assets/package/game/common/DGZRes.ts
 * Time = Wed Jun 08 2022 16:26:38 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { GamePackage } from "../../../config/GameRes";
import { GetUIID, UIID } from "../../../config/UIConfig";
import { inf_LayerType } from "../../../framework/InterfaceDefines";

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
	Prefab_GameTime: { bundle: GamePackage.GAME, path: "prefab/timePrefab" },
	//菜单窗口
	Prefab_GameMenu: { bundle: GamePackage.GAME, path: "prefab/menuPrefab" },
	//设置界面                           
	Prefab_GameSetting: { bundle: GamePackage.GAME, path: "prefab/settingPrefab" },
	//操作界面
	Prefab_GameOperation: { bundle: GamePackage.GAME, path: "prefab/operationPrefab" },
	//操作提示界面
	Prefab_GameOperationTips: { bundle: GamePackage.GAME, path: "prefab/operationTipPrefab" },
	//规则界面
	Prefab_GameRule: { bundle: GamePackage.GAME, path: "prefab/rulePrefab" },
	//游戏信息面板
	Prefab_GameInfoPanel: { bundle: GamePackage.GAME, path: "prefab/infoPanelPrefab" },
	//玩家信息界面
	Prefab_GameUserInfo: { bundle: GamePackage.GAME, path: "prefab/userInfoPrefab" },
	//玩家头像配置
	Prefab_GameUserHead: { bundle: GamePackage.GAME, path: "prefab/UserPrefab" },
	//玩家准备手势
	Prefab_GamePrepare: { bundle: GamePackage.GAME, path: "prefab/preparePrefab" },
	//游戏扑克预制体
	Prefab_GamePoker: { bundle: GamePackage.GAME, path: "prefab/cardPrefab" },
	//游戏表情预制体
	Prefab_GameExpression: { bundle: GamePackage.GAME, path: "prefab/expressionPrefab" },
	//游戏消息气泡预制体
	Prefab_GameChatBubble: { bundle: GamePackage.GAME, path: "prefab/chatBubblePrefab" },
	//游戏内闹钟预制体
	Prefab_GameClock: { bundle: GamePackage.GAME, path: "prefab/clockPrefab" },
	//游戏快捷消息界面预制体
	Prefab_GameChatPanel: { bundle: GamePackage.GAME, path: "prefab/chatPrefab" },
	//游戏底牌界面预制体
	Prefab_GameBaseCard: { bundle: GamePackage.GAME, path: "prefab/baseCardPrefab" },
	//游戏上轮出牌界面预制体
	Prefab_GameLastCard: { bundle: GamePackage.GAME, path: "prefab/lastCardPrefab" },
	//游戏结算界面
	Prefab_GameOverRound: { bundle: GamePackage.GAME, path: "prefab/gameOverPrefab" },
	//游戏抓分节点
	Prefab_GameScore: { bundle: GamePackage.GAME, path: "prefab/scoreTipPrefab" },


	/**图片资源*/
	//性别图标-男
	Picture_UserSex_boy: { bundle: GamePackage.GAME, path: "image/sex_boy2" },
	//性别图标-女
	Picture_UserSex_girl: { bundle: GamePackage.GAME, path: "image/sex_girl2" },

	//对家扣
	Picture_DuiJiaKou: { bundle: GamePackage.GAME, path: "image/operation/koulin1" },
	//对家改
	Picture_DuiJiaGai: { bundle: GamePackage.GAME, path: "image/operation/gai1" },

	//结算界面-人物图片-失败
	Picture_Lose_people: { bundle: GamePackage.GAME, path: "image/lose_people/spriteFrame" },
	//结算界面-人物图片-胜利
	Picture_Win_people: { bundle: GamePackage.GAME, path: "image/win_people/spriteFrame" },
	//结算界面-失败Logo
	Picture_Lose_logo: { bundle: GamePackage.GAME, path: "image/loseNode_bg/spriteFrame" },
	//结算界面-胜利Logo
	Picture_Win_logo: { bundle: GamePackage.GAME, path: "image/winNode_bg/spriteFrame" },

	//设置-关闭状态-按钮
	Picture_Setting_Btn_close: { bundle: GamePackage.GAME, path: "image/switch_off_bg/spriteFrame" },
	//设置-开启状态-按钮
	Picture_Setting_Btn_open: { bundle: GamePackage.GAME, path: "image/switch_on_bg/spriteFrame" },

	//默认头像-男
	Picture_UserBigHead_boy: { bundle: GamePackage.GAME, path: "image/big_male_head" },
	//默认头像-女
	Picture_UserBigHead_girl: { bundle: GamePackage.GAME, path: "image/big_female_head" },

	/**图集资源*/
	//牌-大
	Atlas_Game_Card_Big: { bundle: GamePackage.GAME, path: "image/card/card" },
	//牌-小
	Atlas_Game_Card_Small: { bundle: GamePackage.GAME, path: "image/card/smallCard" },
	//游戏时间电量提示
	Atlas_Game_TimeTips: { bundle: GamePackage.GAME, path: "image/timePanel/timePanel" },
	//级牌数字
	Atlas_Game_JiPai_Num: { bundle: GamePackage.GAME, path: "image/timePanel/area_num" },
	//结算时下一局等级
	Atlas_Game_Next_Level: { bundle: GamePackage.GAME, path: "image/playerLevel" },
	//牌桌提示图集
	Atlas_Game_Desk_Tips: { bundle: GamePackage.GAME, path: "image/operation/operationTips" },
	//玩家操作提示图
	Atlas_Game_Opt_Tips: { bundle: GamePackage.GAME, path: "image/operation/optShow" },
	//飘分数字
	Atlas_Game_Add_Score: { bundle: GamePackage.GAME, path: "image/addScore" },

	//聊天通用表情
	Common_GameFace_Normal: { bundle: GamePackage.GAME, path: "image/chat/expression" },
	//牌桌对局信息图标
	Atlas_Game_Info_Panel: { bundle: GamePackage.GAME, path: "image/gameInfoPanel" },


	/**音效资源*/
	//背景音乐
	Music_BG: { bundle: GamePackage.GAME, path: "audio/dgz_bgmusic" },
	//牌的点击音效
	Audio_Card_Click: { bundle: GamePackage.GAME, path: "audio/Audio_Card_Click" },
	//杀牌音效
	Audio_Card_Sha: { bundle: GamePackage.GAME, path: "audio/Audio_Card_Sha" },
	//滚子音效
	Audio_Card_GunZi: { bundle: GamePackage.GAME, path: "audio/readCard/Audio_Card_Single_Three_M" },
	//出牌
	Audio_Smash_Card: { bundle: GamePackage.GAME, path: "audio/Audio_Smash_Card" },
	//出牌:甩
	Audio_Throw_Card: { bundle: GamePackage.GAME, path: "audio/Audio_Throw_Card" },
	//输
	Audio_You_Lose: { bundle: GamePackage.GAME, path: "audio/Audio_You_Lose" },
	//赢
	Audio_You_Win: { bundle: GamePackage.GAME, path: "audio/Audio_You_Win" },

	//亮主:男
	Audio_Liangzhu_M: { bundle: GamePackage.GAME, path: "audio/event/Audio_Event_Liang_M" },
	//亮主:女
	Audio_Liangzhu_W: { bundle: GamePackage.GAME, path: "audio/event/Audio_Event_Liang_W" },
	//按钮点击音效
	Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },


}

export const DGZUIConfig = {
	[DGZUIID.GameSettingPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameSetting.path, bundle: DGZRes.Prefab_GameSetting.bundle },
	[DGZUIID.GameRulePrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameRule.path, bundle: DGZRes.Prefab_GameRule.bundle },
	[DGZUIID.GameUserInfoPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameUserInfo.path, bundle: DGZRes.Prefab_GameUserInfo.bundle },
	[DGZUIID.GameOverRoundPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameOverRound.path, bundle: DGZRes.Prefab_GameOverRound.bundle },
	[DGZUIID.GameLastOutCardPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameLastCard.path, bundle: DGZRes.Prefab_GameLastCard.bundle },
	[DGZUIID.GameBottomCardPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameBaseCard.path, bundle: DGZRes.Prefab_GameBaseCard.bundle },
	[DGZUIID.GameChatPrefab]: { layer: inf_LayerType.PopUp, prefab: DGZRes.Prefab_GameChatPanel.path, bundle: DGZRes.Prefab_GameChatPanel.bundle },

}