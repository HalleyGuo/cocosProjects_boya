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
	//游戏头像牌数量节点
	Picture_HeadCardLessThan10: { bundle: GamePackage.GAME_REMOTE, path: "image/head/less_than10/spriteFrame" },
	//贡牌图标图片
	Picture_TributeIcon: { bundle: GamePackage.GAME_REMOTE, path: "image/room/" },
	//革命结果成功
	Picture_Revo_Result_Win: { bundle: GamePackage.GAME_REMOTE, path: "image/room/revo_win/spriteFrame" },
	//革命结果失败
	Picture_Revo_Result_Lose: { bundle: GamePackage.GAME_REMOTE, path: "image/room/revo_lose/spriteFrame" },//革命结果失败
	//庄家图标
	Picture_Banker_Icon: { bundle: GamePackage.GAME_REMOTE, path: "image/head/zhuang/spriteFrame" },
	//报春图标
	Picture_BaoChun_Icon: { bundle: GamePackage.GAME_REMOTE, path: "image/room/baochun/spriteFrame" },
	//玩牌标志
	Picture_Finish_Card: { bundle: GamePackage.GAME_REMOTE, path: "image/game_result/over_icon/spriteFrame" },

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
    Audio_CardType: { bundle: GamePackage.GAME_REMOTE, path: "audio/hongshi/pattern/audio_{0}_{1}" },
    //不要
    Audio_Pass: { bundle: GamePackage.GAME_REMOTE, path: "audio/card/Audio_Pass_{0}" },

	// //亮主:男
	// Audio_Liangzhu_M: { bundle: GamePackage.GAME_REMOTE, path: "audio/event/Audio_Event_Liang_M" },
	// //亮主:女
	// Audio_Liangzhu_W: { bundle: GamePackage.GAME_REMOTE, path: "audio/event/Audio_Event_Liang_W" },
	//按钮点击音效
	Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },
	
    //报春
    Audio_Bao_Chun: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_BAO_{0}" },
    //不报
    Audio_Bu_Bao: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_BUBAO_{0}" },
    //同意报春
    Audio_Agree_BaoChun: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_AGREEBAO_{0}" },
    //不同意报春
    Audio_Disagree_BaoChun: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_AGAINSTBAO_{0}" },
	Audio_OPT_BAO_FAILURE: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_BAO_FAILURE" },
	Audio_OPT_AGAINSTBAO: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_AGAINSTBAO" },
	Audio_OPT_BAO_SUCCESS: { bundle: GamePackage.GAME_REMOTE, path: "audio/Audio_OPT_BAO_SUCCESS" },

	// 春天
    // 单牌
    AudioCard_SINGLE3_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE3_W"},
    AudioCard_SINGLE3_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE3_M"},
    AudioCard_SINGLE4_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE4_W"},
    AudioCard_SINGLE4_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE4_M"},
    AudioCard_SINGLE5_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE5_W"},
    AudioCard_SINGLE5_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE5_M"},
    AudioCard_SINGLE6_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE6_W"},
    AudioCard_SINGLE6_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE6_M"},
    AudioCard_SINGLE7_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE7_W"},
    AudioCard_SINGLE7_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE7_M"},
    AudioCard_SINGLE8_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE8_W"},
    AudioCard_SINGLE8_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE8_M"},
    AudioCard_SINGLE9_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE9_W"},
    AudioCard_SINGLE9_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE9_M"},
    AudioCard_SINGLE10_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE10_W"},
    AudioCard_SINGLE10_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE10_M"},
    AudioCard_SINGLE11_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE11_W"},
    AudioCard_SINGLE11_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE11_M"},
    AudioCard_SINGLE12_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE12_W"},
    AudioCard_SINGLE12_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE12_M"},
    AudioCard_SINGLE13_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE13_W"},
    AudioCard_SINGLE13_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE13_M"},
    AudioCard_SINGLE14_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE14_W"},
    AudioCard_SINGLE14_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE14_M"},
    AudioCard_SINGLE15_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE15_W"},
    AudioCard_SINGLE15_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SINGLE15_M"},

    // 对子
    AudioCard_DOUBLE3_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE3_M"},
    AudioCard_DOUBLE3_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE3_W"},
    AudioCard_DOUBLE4_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE4_W"},
    AudioCard_DOUBLE4_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE4_M"},
    AudioCard_DOUBLE5_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE5_W"},
    AudioCard_DOUBLE5_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE5_M"},
    AudioCard_DOUBLE6_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE6_W"},
    AudioCard_DOUBLE6_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE6_M"},
    AudioCard_DOUBLE7_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE7_W"},
    AudioCard_DOUBLE7_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE7_M"},
    AudioCard_DOUBLE8_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE8_W"},
    AudioCard_DOUBLE8_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE8_M"},
    AudioCard_DOUBLE9_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE9_W"},
    AudioCard_DOUBLE9_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE9_M"},
    AudioCard_DOUBLE10_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE10_W"},
    AudioCard_DOUBLE10_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE10_M"},
    AudioCard_DOUBLE11_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE11_W"},
    AudioCard_DOUBLE11_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE11_M"},
    AudioCard_DOUBLE12_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE12_W"},
    AudioCard_DOUBLE12_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE12_M"},
    AudioCard_DOUBLE13_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE13_W"},
    AudioCard_DOUBLE13_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE13_M"},
    AudioCard_DOUBLE14_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE14_W"},
    AudioCard_DOUBLE14_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE14_M"},
    AudioCard_DOUBLE15_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE15_W"},
    AudioCard_DOUBLE15_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_DOUBLE15_M"},

    // 三个
    AudioCard_THREE3_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE3_W"},
    AudioCard_THREE3_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE3_M"},
    AudioCard_THREE4_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE4_W"},
    AudioCard_THREE4_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE4_M"},
    AudioCard_THREE5_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE5_W"},
    AudioCard_THREE5_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE5_M"},
    AudioCard_THREE6_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE6_W"},
    AudioCard_THREE6_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE6_M"},
    AudioCard_THREE7_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE7_W"},
    AudioCard_THREE7_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE7_M"},
    AudioCard_THREE8_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE8_W"},
    AudioCard_THREE8_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE8_M"},
    AudioCard_THREE9_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE9_W"},
    AudioCard_THREE9_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE9_M"},
    AudioCard_THREE10_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE10_W"},
    AudioCard_THREE10_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE10_M"},
    AudioCard_THREE11_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE11_W"},
    AudioCard_THREE11_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE11_M"},
    AudioCard_THREE12_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE12_W"},
    AudioCard_THREE12_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE12_M"},
    AudioCard_THREE13_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE13_W"},
    AudioCard_THREE13_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE13_M"},
    AudioCard_THREE14_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE14_W"},
    AudioCard_THREE14_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE14_M"},
    AudioCard_THREE15_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE15_W"},
    AudioCard_THREE15_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_THREE15_M"},

    // 顺子
    AudioCard_SHUNZI_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SHUNZI_W"},
    AudioCard_SHUNZI_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_SHUNZI_M"},
    AudioCard_SHUNZI: { bundle: GamePackage.GAME_REMOTE, path: "/audio/AudioCard_SHUNZI"},

    // 姐妹对
    AudioCard_JIEMEIDUI_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_JIEMEIDUI_W"},
    AudioCard_JIEMEIDUI_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_JIEMEIDUI_M"},
    AudioCard_JIEMEIDUI: { bundle: GamePackage.GAME_REMOTE, path: "/audio/AudioCard_JIEMEIDUI"},

    // 拖拉机
    AudioCard_TUOLAJI_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_TUOLAJI_W"},
    AudioCard_TUOLAJI_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_TUOLAJI_M"},
    AudioCard_TUOLAJI: { bundle: GamePackage.GAME_REMOTE, path: "/audio/AudioCard_TUOLAJI"},

    // 四炸
    AudioCard_FOUR_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_FOUR_W"},
    AudioCard_FOUR_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_FOUR_M"},
    AudioCard_FOUR: { bundle: GamePackage.GAME_REMOTE, path: "/audio/AudioCard_FOUR"},

   

    //自然春
    AudioCard_ZIRANCHUN0_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUNLONG_W"},
    AudioCard_ZIRANCHUN0_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUNLONG_M"},
    AudioCard_ZIRANCHUN1_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUNA_W"},
    AudioCard_ZIRANCHUN1_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUNA_M"},
    AudioCard_ZIRANCHUN2_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUN2_W"},
    AudioCard_ZIRANCHUN2_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUN2_M"},
    AudioCard_ZIRANCHUN3_W: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUNFIVEPAIR_W"},
    AudioCard_ZIRANCHUN3_M: { bundle: GamePackage.GAME_REMOTE, path: "/audio/card/AudioCard_ZIRANCHUNFIVEPAIR_M"},
    AudioCard_ZIRANCHUN: { bundle: GamePackage.GAME_REMOTE, path: "/audio/AudioCard_ZIRANCHUN"},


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