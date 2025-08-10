/**
 * Name = DGZConstant
 * URL = db://assets/package/game/common/DGZConstant.ts
 * Time = Mon May 30 2022 14:44:39 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { v3, view } from "cc";
import { DGZRes } from "./DGZRes";

export namespace DGZConstant {
	/** 客户端操作状态 */
	export const OPT_STATE = {
		//*****完成状态*****
		/** 准备 */
		FINISH_REQ_READY: "finish_ready",
		/** 出牌 */
		FINISH_CHUPAI: "finish_chupai",
		/** 选主色 */
		FINISH_CHOOSE_MAIN_COLOR: "finish_choose_main_color",
		/** 扣底 */
		FINISH_KOUDI: "finish_koudi",
		/** 叫分 */
		FINISH_CALL_SCORE: "finish_call_score",

		//*****开始状态*****
		/***匹配中 */
		START_MATCHING: "show_matching",
		/** 显示准备 */
		START_READY: "show_ready",
		/** 选主色 */
		START_CHOOSE_MAIN_COLOR: "show_choose_main_color",
		/** 扣底 */
		START_KOUDI: "show_koudi",
		/** 叫分 */
		START_CALL_SCORE: "show_call_score",

		/** 出牌 */
		START_CHUPAI: "show_chupai",
		/** 出牌错误 */
		START_CHUPAI_ERROR: "show_chupai_error",

		//*****刷新状态*****
		/** 准备 */
		REFRESH_READY: "refresh_ready",

	}

	/**定义自己的本地座位是  0， 下家为1 ，依次往后*/
	export const SEAT_LOCAL_MINE = 0;

	/** 客户端操作提示 */
	export const OPT_TIPS = {
		/**不扣了 */
		TIP_CANCEL_KOUWANG: "bukou",
		/** 等待玩家亮主 */
		TIP_WAIT_PLAYER_LIANGZHU: "tips_1",
		/**亮出大王即可为庄家 */
		TIP_WAIT_PLAYER_LIANGZHU_KING: "tips_2",
		/** 请选择你要改的主花色 */
		TIP_CHOOSE_REVISE_MAINCOLOR: "tips_3",
		/** 庄家正在扣底 */
		TIP_WAIT_PLAYER_KOUDI: "tips_4",
		/** 是否让对家扣王 */
		TIP_ISOTHER_KOUWANG: "tips_5",
		/** 等待其他玩家扣王 */
		TIP_WAIT_OTHER_KOUWANG: "tips_6",
		/** 等待玩家进贡 */
		TIP_WAIT_PLAYER_JINGONG: "tips_7",
		/** 等待庄家返还手牌 */
		TIP_WAIT_BENKER_RETURN_CARD: "tips_8",
		/** 请选择{}张最大的手牌进贡 */
		TIP_CHOOSE_HANDCARD_JINGONG: "tips_9",
		/** 请返还{}张手牌,不能是分牌 */
		TIP_CHOOSE_HANDCARD_FANGONG: "tips_10",
		/** 您是否要扣王 */
		TIP_ISSELF_KOUWANG: "tips_11",
		// /** 对家让你全扣,请至少扣一张王 */
		// TIP_WAIT_PLAYER_LIANGZHU: "tips_12",
		/** 对家要求你扣王 */
		TIP_OTHER_RESP_KOUWANG: "tips_13",
		// /** 对家没扣王,您需要扣至少一张王 */
		// TIP_WAIT_PLAYER_LIANGZHU: "tips_14",
		/** 请选择你要扣的王*/
		TIP_CHOOSE_PLAYER_KOUWANG: "tips_15",
		/** 请选择是否扣王*/
		TIP_CHOOSE_PLAYER_ISKOUWANG: "tips_16",
		/** 对家要求你扣王*/
		TIP_OTHER_NEED_PALYER_KOUWANG: "tips_17",

		/** 叫分*/
		TIP_OPT_CALL_SCORE: "image/head/scoreWait",
		/** 选择主牌花色*/
		TIP_CHOOSE_MAIN_COLOR: "image/operation/confirmType/wati_btn",
		/** 埋底*/
		TIP_PLACE_BASE: "image/operation/waitImg",
	}



	export const RoomPropIds = {
		/** 鲜花 */
		ROSE: 204,
		/** 西瓜 */
		XIGUA: 205,
		/** 平底锅 */
		PINGDIGUO: 206,
		/** 爱心 */
		LOVE: 207,
		/** 水枪 */
		GUN: 208,
		/** 烟花 */
		YANHUA: 209,
		/** 彩带 */
		CAIDAI: 210,
		/** 爆竹 */
		BAOZHU: 211,
		/** 蛋糕 */
		DANGAO: 212,
		/** 红包 */
		HONGBAO: 213,
		/** 点赞 */
		DIANZAN: 214,
		/** 冲天炮 */
		CHONGTIANPAO: 215,
		/** 荧光棒 */
		YINNGGUANG: 216,
		/** 口红 */
		KOUHONG: 217,
		/** 墨镜 */
		MOJING: 218,
		/** 扫帚 */
		SAOZHOU: 219,
		/** 拖鞋 */
		TUOXIE: 220,
		/** 喷钞机 */
		PENCHAOJI: 221,
		/** 鸡蛋 */
		JIDAN: 222,
		/** 锤子 */
		CHUIZI: 223,
		/** 咖啡 */
		KAFEI: 224,
		/** 炸弹 */
		ZHADAN: 225,
		
	}

	/** 互动道具配置 */
	export const EmojiProp = [
		//锤子
		{
			name:"锤子",
			propID: RoomPropIds.CHUIZI,
			icon: "chuizi",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["ChuiZi_l","ChuiZi_r","ChuiZi_fly_l","ChuiZi_fly_r"],
		},
		{
			name:"平底锅",
			propID: RoomPropIds.PINGDIGUO,
			icon: "pingdiguo",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["Guo_l","Guo_r","Guo_fly_l","Guo_fly_r"],
		},
		//鸡蛋
		{	
			name:"鸡蛋",
			propID: RoomPropIds.JIDAN,
			icon: "jidan",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["JiDan_l","JiDan_r"],
		},
		//咖啡
		{
			name:"咖啡",
			propID: RoomPropIds.KAFEI,
			icon: "kafei",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["KaFei_l","KaFei_r"],
		},
		{
			name:"爱心",
			propID: RoomPropIds.LOVE,
			icon: "love-u",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["LoveU_l","LoveU_r"],
		},
		{
			name:"鲜花",
			propID: RoomPropIds.ROSE,
			icon: "rose",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["Rose_l","Rose_r"],
		},
		{
			name:"水枪",
			propID: RoomPropIds.GUN,
			icon: "shuiqiang",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["ShuiQiang_l","ShuiQiang_r"],
		},
		{
			name:"西瓜",
			propID: RoomPropIds.XIGUA,
			icon: "guapi",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["XiGua_l","XiGua_r"],
		},
		//炸弹
		{
			name:"炸弹",
			propID: RoomPropIds.ZHADAN,
			icon: "zhadan",
			aniPath: DGZRes.Spine_Hddj,
			aniName:["ZhaDan_l","ZhaDan_r"],
		},
		//红包
		{
			name:"红包",
			propID: RoomPropIds.HONGBAO,
			icon: "hb",
			aniPath: DGZRes.Spine_PROP_HB,
			aniName:["start"],
		},

		{ //鞭炮
			name:"鞭炮",
			propID: RoomPropIds.BAOZHU,
			icon: "bp",
			aniPath: DGZRes.Spine_PROP_BP,
			aniName:["start"],
		},
		{ 
			name:"烟花",
			propID: RoomPropIds.YANHUA,
			icon: "yanhua",
			aniPath: DGZRes.Spine_PROP_YH,
			aniName:["start"],
		},
		{ 
			name:"蛋糕",
			propID: RoomPropIds.DANGAO,
			icon: "dangao",
			aniPath: DGZRes.Spine_PROP_DG,
			aniName:["start"],
		},
		{ 
			name:"彩带",
			propID: RoomPropIds.CAIDAI,
			icon: "yanhua",
			aniPath: DGZRes.Spine_PROP_CD,
			aniName:["caidai-l","caidai-r"],
		},
		{ 
            name:"拖鞋",
            propID: RoomPropIds.TUOXIE,
            icon: "tuoxie",
            aniPath: DGZRes.Spine_PROP_TX,
            aniName:["start"],
        },
	]

	/**玩家操作的错误码 */
	export const ErrCode = {
		TABLE_STATUS_ERROR: 0,       //桌子状态不对
		CARD_NUM_ERROR: 1,           //牌的张数不对
		CARD_TYPE_ERROR: 2,          //牌型不合要求
		OPERATOR_ERROR: 3,           //非该用户操作
		RULES_ERROR: 4,              //规则错误
		OTHER_REASON_ERROR: 5,       //其它原因 后期可展开
	}
	/** 扣王操作码 */
	export const PlaceKingOpeCode = {
		/** 需要自己扣王 */
		SELF_SHOULD_PLACE_KING: 0,
		/** 需要对家扣王 */
		PARTNER_SHOULD_PLACE_KING: 1,
		/** 自己不进行扣王(可选择时) */
		SELF_NOT_PLACE_KING: 3,
		/** 不要求对家进行扣王(可选择时) */
		PARTNER_NOT_PLACE_KING: 4,
		/** 决定对家是否扣王(客户端显示：对家是否扣王) */
		PARTNER_WHETHER_PLACE_KING: 5,
		/** 决定自己是否扣王(客户端显示：自己是否扣王) */
		SELF_WHETHER_PLACE_KING: 6,
		/** 需要对家全部扣王(若有王必须进行扣一张王) */
		PARTNER_SHOULD_PLACE_ALL_KING: 7,
		/** 需要自己扣王(被要求扣王的对家无王) */
		SELF_PLACE_KING_SINCE_PARTNER_NO_KING: 8,


		// new：
		/** 玩家不扣王  */
		SELF_NOT_PLACE_KING_NEW: 9,
		/** 玩家自己扣王 */
		SELF_SHOULD_PLACE_KING_NEW: 10,
		/** 收到对家让自己扣王 */
		PARTNER_SHOULD_PLACE_KING_NEW: 11,
		/** 点击扣王 */
		SELF_AND_PAETNER_WHETHER_PLACE_KING: 12,
		/** 玩家已经扣掉所以王 */
		SELF_HAVE_NO_KING_NEW: 13,//玩家已经扣掉所以王
		/** 玩家不扣王 */
		SELF_NOT_PLACE_KING_SECOND: 14,
		/** 对方让玩家自己扣王 */
		SELF_SHOULD_PLACE_KING_SECOND: 15,
		/** 玩家被对家要求扣王，用于让其他玩家取消玩家不扣的状态显示 */
		PARTNER_REQUEST_SELF_PLACE_KING: 16,
		/** 扣王完成 */
		USER_PLACE_KING_COMPLETE: 17,
		/** 是否要求对家扣王，用于玩家展示是否让对家扣王的按钮 */
		WHETHER_PARTNER_PLACE_KING: 18,

	}

	export const DgzTributeRiotInfo =
	{
		NOT_RIOT: 0, //非暴动
		AVOID_TRIBUTE: 1, //免除进贡
		REVERSE_TRIBUTE: 2, //反向进贡 
	}

	export const DgzTributeOpeInfo =
	{
		PAY_TRIBUTE: 0, //进贡方进贡
		RETURN_CARDS: 1, //受贡方返回相同数目的牌
		PAY_TRIBUTE_TIME_OUT: 2, //超时自动进贡
		RETURN_CARDS_TIME_OUT: 3, //超时自动返回相同数目的牌

		TRIBUTE_CARDS_INSERT: 0, //增加手牌
		TRIBUTE_CARDS_DELETE: 1, //减少手牌
	}
	/** 游戏状态 */
	export const GameStatus =
	{
		NANCEQW_GAME_NONE  	        : 0, // 无
		NANCEQW_GAME_DEALCARD  	    : 1, // 发牌
		NANCEQW_GAME_ASKSCOR  	    : 2, // 叫分
		NANCEQW_GAME_CONFIRMTYPE    : 3, // 确定花色
		NANCEQW_GAME_LEAVEBUTTOM  	: 4, // 确定底牌
		NANCEQW_GAME_OUTCARD  	    : 5, // 玩牌
		NANCEQW_GAME_GAMEOVER  	    : 6, // 结算
		NANCEQW_GAME_OTHER  	    : 7, // 其他
	}
	/** 状态描述 */
	export const GameStatusDesc = {
		// [GameStatus.GAME_STATUS_STOP]: "游戏停止状态也是初始状态 进行结算等",
		// [GameStatus.GAME_STATUS_READY_START]: "在发牌完成及开始打牌之间存在的一个状态(用来播放干锅动画) ",
		// [GameStatus.GAME_STATUS_HOG]: "抢庄状态",
		// [GameStatus.GAME_STATUS_ROB_MAIN]: "抢主状态（包括反主、加固）",
		// [GameStatus.GAME_STATUS_TRIBUTE]: "进贡状态",
		// [GameStatus.GAME_STATUS_PLACE_BASE]: "扣底状态",
		// [GameStatus.GAME_STATUS_PLACE_KING]: "扣王状态",
		// [GameStatus.GAME_STATUS_WAIT_OUT_CARDS]: "玩家出牌",

	}
	/** 最多牌数 */
	export const DgzGameCardsMaxCount = 39;
	export const DgzGameHandCardRowMaxCount = 27;

	/**游戏内时间配置*/
	export const DgzTimeConfig = {
		/** 匹配操作文本更新动作时间 */
		MatchingTxtChange: 0.75,

		/** 发牌间隔时间 */
		FaPaiSpance: 0.3,
		/** 单张牌选中移动时间 */
		CardTouchMove: 0.15,
		/** 上轮牌自动关闭时间 */
		LastCardUIAutoClose: 2,
		/** 反贡后距离扣底时间 */
		FanGongToKouDi: 2,
		/** 亮主后距离扣底时间 */
		LiangzhuToKouDi: 1,
		/** 扣底后距离扣王时间 */
		KouDiToKouWang: 1,

		/** 出牌完后距离结算时间 */
		ChupaiToJieSuan: 3,

		/** 一锅场自动准备的时间（从收到结算命令开始算） */
		AutoReadyCount: 16,
		/** 一锅场显示结算后自动准备的时间 */
		AutoReadyCountByGameOver: 3,

	}



	/** 手牌初始间距 */
	export const DgzHandCardStartSpacingX = 28;

	/** 段位展示状态 */
	export const DgzLevelShowState = true;

	/** 道具展示状态 */
	export const DgzItemShowState = false;


	/** 游戏人数 */
	export const DgzPlayerMaxNum = 3;



	/** 牌的花色 */
	export const CardColor = {
		/** 大小王 */
		JokerKing: 5,
		/** 黑桃 */
		BlackHeart: 4,
		/** 红桃 */
		RedHeart: 3,
		/** 梅花 */
		BlackFlower: 2,
		/** 方块 */
		RedBlock: 1,
		/** 错误花色 */
		Error: 0,
	}

	/** 牌的类型 */
	export const Card_Type = {
		/** 错误 */
		Error: 0,
		/** 单个 */
		Single: 1,
		/** 对子 */
		Double: 2,
		/** 拖拉机 */
		TuoLaJi: 3,
		/** 甩牌 */
		Line: 4,
	}

	/** 玩家抢主(加固)或反主类型 */
	export const ROB_MAIN_TYPE = {
		/** 大王 */
		BigKing: 6,
		/** 小王 */
		SmallKing: 5,
		/** 黑桃 */
		Spades: 4,
		/** 红桃 */
		Hearts: 3,
		/** 梅花 */
		Clubs: 2,
		/** 方块 */
		Diamonds: 1,
	}
	/** 游戏需要展示的道具 */
	export const PROPS_TYPE_SHOW = {
		TYPE_ROSE: 200,	     // 鲜花
		TYPE_EGG: 201,	     // 鸡蛋
		TYPE_SHOES: 202,	 // 拖鞋
		TYPE_BOMB: 203,	    // 炸弹
	}
	/** 动画类型 */
	export const ANI_TYPE = {
		PLAYER_SHA: "sha",     //杀牌
		ANI_ZIDAN: "zidan",  //子弹
		PLAYER_INTO: "playerInto",   //玩家进入房间
		GMAE_WIN: "gameWin",
		GAME_LOSE: "gameLose",
		GAME_GANGUO: "ganguo",      //干锅
		GMAE_GUNZI: "gunzi",        //滚子
		SCORE_110: 110,
		SCORE_115: 115,
		SCORE_DASUI: "dasui",              //打碎
		SCORE_CHUXUE: "chuxie",             //出血
		PLAYER_BAODONG: "baodong",  //玩家暴动动画
	}
	/** 倒计时key */
	export const COUNT_TIME_TYPE = {
		READY: "USER_READY_COUNT_DOWN",     //准备倒计时
		OPT_KOUDI: "OPTION_KOUDI",          //扣底倒计时
		OPT_CALL_SCORE: "OPTION_CALL_SCORE",      //叫主倒计时
		OPT_OUT_CARD: "OPTION_OUT_CARD",    //出牌倒计时

	}
	/** 表情类型转换 */
	export function ServerFaceDecode(faceValue: number) {
		faceValue = Number(faceValue);
		if (faceValue == null || faceValue == undefined || isNaN(faceValue)) {
			return
		}
		let faceType = null;
		let faceIndex = null;
		if (faceValue > Math.pow(2, 16)) {
			faceType = 1;
			faceIndex = faceValue - Math.pow(2, 16);
		} else if (faceValue > Math.pow(2, 8) && faceValue < Math.pow(2, 16)) {
			faceType = 2;
			faceIndex = faceValue - Math.pow(2, 8);
		} else if (faceValue < Math.pow(2, 8)) {
			faceType = 3;
			faceIndex = faceValue;
		}
		return [faceType, faceIndex];
	}
	/** 表情类型转换 */
	export function ServerFaceEncode(faceType: number, faceIndex: number) {
		let faceValue = 0;
		if (faceType == 1) {
			faceValue = faceIndex + Math.pow(2, 16);
		} else if (faceType == 2) {
			faceValue = faceIndex + Math.pow(2, 8);
		} else if (faceType == 3) {
			faceValue = faceIndex;
		}
		return faceValue;

	}

	export const HuDongPropConf = {
		direction: {
			[0]: "l",
			[1]: "r",
			[2]: "l",
		},
		anim: {
			name: "HD_daoju",
			[RoomPropIds.JIDAN]: { // 鸡蛋
				action: "JiDan_{0}",
				time: 0.54,
				bundle: DGZRes.Spine_Hddj,
				sound: 100,
			},
			[RoomPropIds.CHUIZI]: { // 锤子
				action: "ChuiZi_fly_{0}",
				action_end: "ChuiZi_{0}",
				time: 0.5,
				bundle: DGZRes.Spine_Hddj,
				sound: 101,
			},
			[RoomPropIds.KAFEI]: { // 咖啡
				action: "KaFei_{0}",
				time: 1.5,
				delayTime: 0.5,
				// diff: {x: -80, y : 40},
				bundle: DGZRes.Spine_Hddj,
				sound: 102,
			},
			[RoomPropIds.ZHADAN]: { // 炸弹
				action: "ZhaDan_{0}",
				time: 0.6,
				bundle: DGZRes.Spine_Hddj,
				sound: 103,
			},
			[RoomPropIds.HONGBAO]: { // 红包
				action: "start",
				actions: [{ac:"pass", delay: 0.56}],
				action_end: "end",
				delay: 0.56,
				time: 0.56,
				bundle: DGZRes.Spine_PROP_HB,
				sound: 213,
			},
			[RoomPropIds.BAOZHU]: { // 鞭炮
				action: "start",
				actions: [{ac:"pass", delay: 0.56}],
				action_end: "end",
				delay: 0.56,
				time: 0.56,
				bundle: DGZRes.Spine_PROP_BP,
				sound: 211,
			},
			[RoomPropIds.YANHUA]: {//烟花
				action: "start",
				actions: [{ac:"pass", delay: 0.56}],
				action_end: "end",
				delay: 0.56,
				time: 0.56,
				bundle: DGZRes.Spine_PROP_YH,
				sound: 209,
			},
			[RoomPropIds.DANGAO]: { // 蛋糕
				action: "dangao-{0}",
				action_end: "hulian-{0}",
				delay: 0.56,
				time: 0.56,
				bundle: DGZRes.Spine_PROP_DG,
			},
			[RoomPropIds.CAIDAI]: { //彩带
				action: "caidai-{0}",
				diff: {x:0, y : -40},
				time: 0.56,
				bundle: DGZRes.Spine_PROP_CD,
			},
			[RoomPropIds.PINGDIGUO]: { //平底锅
				action: "Guo_fly_{0}",
				action_end: "Guo_{0}",
				time: 0.5,
				bundle: DGZRes.Spine_Hddj,
				sound: 206,
			},
			[RoomPropIds.LOVE]: { //爱心
				action: "LoveU_{0}",
				time: 0.5,
				// diff: {x: -80, y : 80},
				bundle: DGZRes.Spine_Hddj,
				sound: 207,
			},
			[RoomPropIds.ROSE]: { //玫瑰
				action: "Rose_{0}",
				time: 0.5,
				bundle: DGZRes.Spine_Hddj,
				sound: 204,
			},
			[RoomPropIds.GUN]: { //水枪
				action: "ShuiQiang_{0}",
				time: 0.5,
				bundle: DGZRes.Spine_Hddj,
				sound: 208,
			},
			[RoomPropIds.XIGUA]: { //西瓜
				action: "XiGua_{0}",
				time: 0.5,
				bundle: DGZRes.Spine_Hddj,
				sound: 205,
			},
			[RoomPropIds.TUOXIE]: { //拖鞋
                action: "start",
                actions: [{ac:"pass", delay: 0.56}],
                action_end: "end",
                delay: 0.56,
                time: 0.56,
                bundle: DGZRes.Spine_PROP_TX,
            },
		},
	}

	/** 普通动画的标识 */
	export const AnimNormal = {
		/** 互动道具 */
		HudongProp: "HudongProp",
		common: "common",
        PlayGame: "PlayGame",
        PlayGameHudong: "PlayGameHudong",
        PlayGamePaixing: "PlayGamePaixing",
        PlayGameManTianXing: "PlayGameManTianXing",
        PlayGameRank: "PlayGameRank",
	}

	let width = view.getVisibleSize().width;
	let height = view.getVisibleSize().height;
	let widthBoarder = (width >= 1440) ? 57 : 0;
	// 玩家头像位置配置
	export const playerHeadPos = {
		[0]: v3(-width / 2 + 60, -height / 2 + 50, 0),
		[1]: v3(width / 2 - 60 - widthBoarder, 130, 0),
		// [2]: v3(240, height / 2 - 60, 0),
		[2]: v3(-width / 2 + 60 + widthBoarder, 130, 0),
		// [4]: v3(-width / 2 + 60 + widthBoarder, 178, 0),
		// [5]: v3(-width / 2 + 60 + widthBoarder, -8, 0),
	}
    
	// 出牌位置配置
	export const outPutCardPos = {
		[0]: v3(0, 0, 0),
		[1]: v3(width / 2 - 215 - widthBoarder, 130, 0),
		// [2]: v3(0, height / 2 - 80, 0),
		[2]: v3(-width / 2 + 215 + widthBoarder, 130, 0),
		// [4]: v3(-width / 2 + 215 + widthBoarder, 148, 0),
		// [5]: v3(-width / 2 + 215 + widthBoarder, -18, 0),
	}
	// 闹钟位置配置
	export const clockPos = {
		[0]: v3(0, 85, 0),
		[1]: v3(width / 2 - 215 - widthBoarder, 130, 0),
		// [2]: v3(0, 260, 0),
		[2]: v3(-width / 2 + 215 + widthBoarder, 130, 0),
		// [4]: v3(-width / 2 + 215 + widthBoarder, 145, 0),
		// [5]: v3(-width / 2 + 215 + widthBoarder, -5, 0)
	}
	
	/**设计分辨率发生变化更新数据 */
	export function UpdateDesignResolutionSize(){
		let width = view.getVisibleSize().width;
		let height = view.getVisibleSize().height;
		// if(width < height){
		// 	width = view.getVisibleSize().height;
		// 	height = view.getVisibleSize().width;
		// }
		let widthBoarder = (width >= 1440) ? 57 : 0;
		// 玩家头像位置配置
		playerHeadPos[0] = v3(-width / 2 + 60, -height / 2 + 50, 0);
		playerHeadPos[1] = v3(width / 2 - 60 - widthBoarder, 130, 0);
		playerHeadPos[2] = v3(-width / 2 + 60 + widthBoarder, 130, 0);

		// 出牌位置配置
		outPutCardPos[0] = v3(0, 0, 0);
		outPutCardPos[1] = v3(width / 2 - 215 - widthBoarder, 130, 0);
		outPutCardPos[2] = v3(-width / 2 + 215 + widthBoarder, 130, 0);
 
		// 闹钟位置配置
		clockPos[0] = v3(0, 85, 0);
		clockPos[1] = v3(width / 2 - 215 - widthBoarder, 110, 0);
		clockPos[2] = v3(-width / 2 + 215 + widthBoarder, 110, 0);

	}
}

