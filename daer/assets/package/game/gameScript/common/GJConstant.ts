/**
 * Name = GJConstant
 * URL = db://assets/package/game/common/GJConstant.ts
 * Time = Mon May 30 2022 14:44:39 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { v3, view } from "cc";
import { GJRes } from "./GJRes";

export namespace GJConstant {
	/** 客户端操作状态 */
	export const OPT_STATE = {
		//*****完成状态*****
		/** 准备 */
		FINISH_REQ_READY: "finish_ready",
		/** 出牌 */
		FINISH_CHUPAI: "finish_chupai",
		/** 操作 */
		FINISH_OPERATION: "finish_operation",
		/** 叫暴 */
		FINISH_JIAO_BAO: "finish_jiao_bao",

		//*****开始状态*****
		START_READY: "show_ready",
		START_CHUPAI: "show_chupai",
		/** 出牌错误 */
		START_CHUPAI_ERROR: "show_chupai_error",
		/** 操作 */
		START_OPERATION: "show_operation",
		/** 叫暴 */
		START_JIAO_BAO: "show_jiao_bao",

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

		/** 定主*/
		TIP_OPT_DINGZHU: "dingzhu",
		/** 分_110*/
		TIP_SCORE_110: "fen_110",
		/** 分_215*/
		TIP_SCORE_215: "fen_215",
		/** 改主*/
		TIP_OPT_GAIZHU: "gaizhu",
		/** 扣令*/
		TIP_OPT_KOULING: "kouling",
		/** 亮主*/
		TIP_OPT_LIANGZHU: "liangzhu",
		/** 抢主*/
		TIP_OPT_QIANGZHU: "qiangzhu",
		/** 甩*/
		TIP_OPT_SHUAI: "shuai",


	}

	export const PlayTipTextConfig = {
		SERVER_ERROR: "牌局出现异常",
	
		RE_GAME: "有两人及两人以上发动革命，本局流局，重新发牌",
	
		REVO_START: "手牌无大小王、2，即可选择革命",
		WAIT_REVO: "等待玩家革命",
	
		WAIT_ASKPOINT: "等待玩家宣点",
		WAIT_BUY4: "等待其他玩家买4",
		WAIT_RTN_TRIBUTE: "等待其他玩家返贡",
		WAIT_SHAO: "等待其他玩家烧牌",
        LAING_PAI: "等待其他玩家亮10",
        WAIT_LIGUN: "等待其他玩家选择立棍",
        WAIT_JUEGUN: "等待其他玩家选择撅棍",
        WAIT_AGREE: "等待其他玩家选择同意",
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
			aniPath: GJRes.Spine_Hddj,
			aniName:["ChuiZi_l","ChuiZi_r","ChuiZi_fly_l","ChuiZi_fly_r"],
		},
		{
			name:"平底锅",
			propID: RoomPropIds.PINGDIGUO,
			icon: "pingdiguo",
			aniPath: GJRes.Spine_Hddj,
			aniName:["Guo_l","Guo_r","Guo_fly_l","Guo_fly_r"],
		},
		//鸡蛋
		{	
			name:"鸡蛋",
			propID: RoomPropIds.JIDAN,
			icon: "jidan",
			aniPath: GJRes.Spine_Hddj,
			aniName:["JiDan_l","JiDan_r"],
		},
		//咖啡
		{
			name:"咖啡",
			propID: RoomPropIds.KAFEI,
			icon: "kafei",
			aniPath: GJRes.Spine_Hddj,
			aniName:["KaFei_l","KaFei_r"],
		},
		{
			name:"爱心",
			propID: RoomPropIds.LOVE,
			icon: "love-u",
			aniPath: GJRes.Spine_Hddj,
			aniName:["LoveU_l","LoveU_r"],
		},
		{
			name:"鲜花",
			propID: RoomPropIds.ROSE,
			icon: "rose",
			aniPath: GJRes.Spine_Hddj,
			aniName:["Rose_l","Rose_r"],
		},
		{
			name:"水枪",
			propID: RoomPropIds.GUN,
			icon: "shuiqiang",
			aniPath: GJRes.Spine_Hddj,
			aniName:["ShuiQiang_l","ShuiQiang_r"],
		},
		{
			name:"西瓜",
			propID: RoomPropIds.XIGUA,
			icon: "guapi",
			aniPath: GJRes.Spine_Hddj,
			aniName:["XiGua_l","XiGua_r"],
		},
		//炸弹
		{
			name:"炸弹",
			propID: RoomPropIds.ZHADAN,
			icon: "zhadan",
			aniPath: GJRes.Spine_Hddj,
			aniName:["ZhaDan_l","ZhaDan_r"],
		},
		//红包
		{
			name:"红包",
			propID: RoomPropIds.HONGBAO,
			icon: "hb",
			aniPath: GJRes.Spine_PROP_HB,
			aniName:["start"],
		},

		{ //鞭炮
			name:"鞭炮",
			propID: RoomPropIds.BAOZHU,
			icon: "bp",
			aniPath: GJRes.Spine_PROP_BP,
			aniName:["start"],
		},
		{ 
			name:"烟花",
			propID: RoomPropIds.YANHUA,
			icon: "yanhua",
			aniPath: GJRes.Spine_PROP_YH,
			aniName:["start"],
		},
		{ 
			name:"蛋糕",
			propID: RoomPropIds.DANGAO,
			icon: "dangao",
			aniPath: GJRes.Spine_PROP_DG,
			aniName:["start"],
		},
		{ 
			name:"彩带",
			propID: RoomPropIds.CAIDAI,
			icon: "yanhua",
			aniPath: GJRes.Spine_PROP_CD,
			aniName:["caidai-l","caidai-r"],
		},
		{ 
            name:"拖鞋",
            propID: RoomPropIds.TUOXIE,
            icon: "tuoxie",
            aniPath: GJRes.Spine_PROP_TX,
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
	/** 游戏状态 */
	export const GameStatus = {
		STOP 		: 0,
		START		: 1,
		DEAL_CARD	: 2,
		BUY_3		: 3,
		BUY_4		: 4,
		PAY_TRIBUTE : 5,
		RTN_TRIBUTE : 6,
		REVO		: 7,
		REVO_PLAY   : 8,
		XUAN_DIAN	: 9,
		PLAY_CARD	: 10,
		OVER		: 11
	}
	//socket重连时候的游戏状态
	/** 游戏状态 */
	export const GameReconnectStatus = {
		STOP					: 0,//游戏停止状态也是初始状态
		SHUFFLE 				: 1,//洗牌中即广播开始与第一次发牌之间的状态
		WAIT_OUT_CARDS			: 2,//等待玩家出牌中
		AUTO_DISCSRD			: 3,//玩家自动弃牌中
		WAIT_OP_TIAN_HU			: 4,//庄家天胡时等待庄家确定中
		WAIT_OP_AFTER_TURN_OVER : 5,//翻牌后等待玩家操作中
		WAIT_OP_AFTER_OUTCARD	: 6,//出牌后等待玩家操作中
		GAME_STATUS_WAIT_OP_JIAO_BAO: 7, //等待玩家叫暴
	}
	// /** 状态描述 */
	// export const GameStatusDesc = {
	// 	[GameStatus.GAME_STATUS_STOP]: "游戏停止状态也是初始状态 进行结算等",
	// 	[GameStatus.GAME_STATUS_READY_START]: "在发牌完成及开始打牌之间存在的一个状态(用来播放干锅动画) ",
	// 	[GameStatus.GAME_STATUS_HOG]: "抢庄状态",
	// 	[GameStatus.GAME_STATUS_ROB_MAIN]: "抢主状态（包括反主、加固）",
	// 	[GameStatus.GAME_STATUS_TRIBUTE]: "进贡状态",
	// 	[GameStatus.GAME_STATUS_PLACE_BASE]: "扣底状态",
	// 	[GameStatus.GAME_STATUS_PLACE_KING]: "扣王状态",
	// 	[GameStatus.GAME_STATUS_WAIT_OUT_CARDS]: "玩家出牌",

	// }

	/**游戏内时间配置*/
	export const GjTimeConfig = {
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
		ChupaiToJieSuan: 2,

		/** 一锅场自动准备的时间（从收到结算命令开始算） */
		AutoReadyCount: 16,
		/** 一锅场显示结算后自动准备的时间 */
		AutoReadyCountByGameOver: 3,

	}



	/** 段位展示状态 */
	export const GjLevelShowState = true;


	/** 游戏人数 */
	export const GjPlayerMaxNum = 3;

	/** 道具展示状态 */
	export const GjMaxCountPerRow = 40;

	/** 道具展示状态 */
	export const GJPopupOffset = 45;

	/** 道具展示状态 */
	export const GJOutCardShowNum = 6;



	/** 牌的花色 */
	export const CardColor = {
		/** 大小王 */
		JokerKing: 4,
		/** 黑桃 */
		BlackHeart: 3,
		/** 红桃 */
		RedHeart: 2,
		/** 梅花 */
		BlackFlower: 1,
		/** 方块 */
		RedBlock: 0,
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
		SCORE_215: 215,
		SCORE_DASUI: "dasui",              //打碎
		SCORE_CHUXUE: "chuxie",             //出血
		PLAYER_BAODONG: "baodong",  //玩家暴动动画
	}
	/** 倒计时key */
	export const COUNT_TIME_TYPE = {
		READY: "USER_READY_COUNT_DOWN",     //准备倒计时
		OPT_KOUDI: "OPTION_KOUDI",          //扣底倒计时
		OPT_KOUWANG: "OPTION_KOUWANG",      //扣王倒计时
		OPT_JINGGONG: "OPTION_JINGONG",     //进贡倒计时
		OPT_FANGONG: "OPTION_FANGONG",      //返贡
		OPT_GAIZHU: "OPTION_GAIZHU",        //改主倒计时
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

	/**设计分辨率发生变化更新数据 */
	export function UpdateDesignResolutionSize(){
		let width = view.getVisibleSize().width;
		let height = view.getVisibleSize().height;
		let widthBoarder = (width >= 1440) ? 57 : 0;
		// 玩家头像位置配置
		playerHeadPos[0] = v3(-width / 2 + 60, -height / 2 + 50, 0);
		playerHeadPos[1] = v3(width / 2 - 60 - widthBoarder, 208, 0);
		// playerHeadPos[2] = v3(240, height / 2 - 60, 0);
		playerHeadPos[2] = v3(-width / 2 + 60 + widthBoarder, 208, 0);

		// // 出牌位置配置
		outPutCardPos[0] = v3(0, 65, 0);
		outPutCardPos[1] = v3(width / 2 - 305 - widthBoarder, 195, 0);
		// outPutCardPos[2] = v3(0, height / 2 - 80, 0);
		outPutCardPos[2] = v3(-width / 2 + 305 + widthBoarder, 195, 0);
 
		// 操作位置配置
		operationPos[0] = v3(0, -35, 0);
		operationPos[1] = v3(300, 160, 0);
		// operationPos[2] = v3(0, height / 2 - 80, 0);
		operationPos[2] = v3(-300, 160, 0);
		// 闹钟位置配置
		clockPos[0] = v3(-480, -60, 0);
		clockPos[1] = v3(width / 2 - 215 - widthBoarder, 160, 0);
		// clockPos[2] = v3(0, 260, 0);
		clockPos[2] = v3(-width / 2 + 215 + widthBoarder, 160, 0);

	}

	export const HuDongPropConf = {
		direction: {
			[0]: "l",
			[1]: "r",
			[2]: "l",
			[3]: "l",
		},
		anim: {
			name: "HD_daoju",
			[RoomPropIds.JIDAN]: { // 鸡蛋
				action: "JiDan_{0}",
				time: 0.54,
				bundle: GJRes.Spine_Hddj,
				sound: 100,
			},
			[RoomPropIds.CHUIZI]: { // 锤子
				action: "ChuiZi_fly_{0}",
				action_end: "ChuiZi_{0}",
				time: 0.5,
				bundle: GJRes.Spine_Hddj,
				sound: 101,
			},
			[RoomPropIds.KAFEI]: { // 咖啡
				action: "KaFei_{0}",
				time: 1.5,
				delayTime: 0.5,
				// diff: {x: -80, y : 40},
				bundle: GJRes.Spine_Hddj,
				sound: 102,
			},
			[RoomPropIds.ZHADAN]: { // 炸弹
				action: "ZhaDan_{0}",
				time: 0.6,
				bundle: GJRes.Spine_Hddj,
				sound: 103,
			},
			[RoomPropIds.HONGBAO]: { // 红包
				action: "start",
				actions: [{ac:"pass", delay: 0.56}],
				action_end: "end",
				delay: 0.56,
				time: 0.56,
				bundle: GJRes.Spine_PROP_HB,
				sound: 213,
			},
			[RoomPropIds.BAOZHU]: { // 鞭炮
				action: "start",
				actions: [{ac:"pass", delay: 0.56}],
				action_end: "end",
				delay: 0.56,
				time: 0.56,
				bundle: GJRes.Spine_PROP_BP,
				sound: 211,
			},
			[RoomPropIds.YANHUA]: {//烟花
				action: "start",
				actions: [{ac:"pass", delay: 0.56}],
				action_end: "end",
				delay: 0.56,
				time: 0.56,
				bundle: GJRes.Spine_PROP_YH,
				sound: 209,
			},
			[RoomPropIds.DANGAO]: { // 蛋糕
				action: "dangao-{0}",
				action_end: "hulian-{0}",
				delay: 0.56,
				time: 0.56,
				bundle: GJRes.Spine_PROP_DG,
			},
			[RoomPropIds.CAIDAI]: { //彩带
				action: "caidai-{0}",
				diff: {x:0, y : -40},
				time: 0.56,
				bundle: GJRes.Spine_PROP_CD,
			},
			[RoomPropIds.PINGDIGUO]: { //平底锅
				action: "Guo_fly_{0}",
				action_end: "Guo_{0}",
				time: 0.5,
				bundle: GJRes.Spine_Hddj,
				sound: 206,
			},
			[RoomPropIds.LOVE]: { //爱心
				action: "LoveU_{0}",
				time: 0.5,
				// diff: {x: -80, y : 80},
				bundle: GJRes.Spine_Hddj,
				sound: 207,
			},
			[RoomPropIds.ROSE]: { //玫瑰
				action: "Rose_{0}",
				time: 0.5,
				bundle: GJRes.Spine_Hddj,
				sound: 204,
			},
			[RoomPropIds.GUN]: { //水枪
				action: "ShuiQiang_{0}",
				time: 0.5,
				bundle: GJRes.Spine_Hddj,
				sound: 208,
			},
			[RoomPropIds.XIGUA]: { //西瓜
				action: "XiGua_{0}",
				time: 0.5,
				bundle: GJRes.Spine_Hddj,
				sound: 205,
			},
			[RoomPropIds.TUOXIE]: { //拖鞋
                action: "start",
                actions: [{ac:"pass", delay: 0.56}],
                action_end: "end",
                delay: 0.56,
                time: 0.56,
                bundle: GJRes.Spine_PROP_TX,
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

	/** 打牌操作代码 */
	export const PlayCardOPCode = {
		PLAY_OP_PASS: 1,	// 过牌
		PLAY_OP_CALL: 2,	// 跟牌
		PLAY_OP_CHECK: 4,	// 让牌
		SHAO_OP_NO: 8,		// 不烧牌
		SHAO_OP_YES: 16,	// 烧牌
        PLAY_OP_LIANG: 1001,   // 亮牌
        PLAY_OP_BU_LIANG: 1002, // 不亮牌
        PLAY_OP_DIRECT_WIN: 1062, //直接获胜 
        PLAY_OP_LIANG_PAI: 1063, //亮，区别于‘亮牌’
        PLAY_OP_BLANK: 9999, //针对产品某些操作不填参数时的处理
	}

	/** 打牌革命操作代码 */
	export const PlayRevolutionOPCode = {
		REVO_OP_NO: 1,	// 不革命
		REVO_OP_YES: 2,	// 革命
	}
	/** 打牌宣点操作代码 */
	export const PlayXuanOPCode = {
		XUAN_OP_NO: 1,		// 不宣点
		XUAN_OP_SECRET: 2,	// 未知
		XUAN_OP_OPEN: 3		// 宣点
	}
	/** 宣点状态 */
	export const PlayXuanStat = {
		DEFAULT: 0,
		CHOOSE: 1,
		SECRET: 2,
		OPEN: 3,
		SECRET_FAIL: 4,
		OPEN_FAIL: 5,
	}

	/** 点状态 */
	export const PlayDianStat = {
		DEFAULT: 0,
		SUCC: 1,
		FAIL: 2,
	}

	/** 打牌买4操作代码 */
	export const PlayBuy4OPCode = {
		BUY4_NO: 1,	// 不买
		BUY4_YES: 2,	// 买
	}

	/** 打牌烧牌操作代码 */
	export const PlayShaoCardOPCode = {
		Shao_NO: 8,	// 烧牌
		Shao_YES: 16,	// 不烧牌
	}

	/** 宣点错误代码文字 */
	export const PlayXuanErrorTxt =
	{
		[1]: "该玩家无法宣点",
		[2]: "宣点操作码错误",
	}

	/** 玩家出牌状态 */
	export const UseOutCardStatus =
	{
		STATUS_NO: 0,
		STATUS_PASS: 1,
		STATUS_CHECK: 2
	}
	/** 开点需要牌个数配置 */
	export const KaiDianCardsNum = {
		[10]: 5,
		[11]: 4,
		[12]: 3,
		[13]: 2,
		[14]: 2,
	}

	/** 挂牌 */
	export const GUACARDS = {
		[15]: true,
		[16]: true,
		[17]: true,
	}

	/** 牌类型 */
	export const CARD_TYPE = {
		NoType: 0,    //不合法的牌型
		OneCard: 1,
		DuiZi: 2,
		Long: 3,
		DoubleLong: 4,
		Zha: 5,
		Hong: 6,
		DoubleWang: 7,
		HuoJian: 8,
		Cha: 9,
		Gou: 10
	}

	/** 玩家状态显示类型 */
	export const USER_STATE_SHOW_TYPE = {
		MEN: 0, 
		SHAO: 1, 
		XUAN: 2, 
		POINT: 3,
		LA:4,
	}

	/** 玩家出牌错误类型 */
	export const PLAY_CARD_ERROR_TYPE = {
		INVALID_USER	: 1,
		INVALID_OP 	: 2,
		INVALID_CARDS : 3,
		REMOVE_CARDS 	: 4,
		SMALL_CARDS	: 5,
		DIV_3 	: 6,
		PLAY_3 	: 7,
		MIX_3 	: 8,
		DIV_4 	: 9,
		PLAY_4 	: 10,
		MIX_4		: 11,
		SHAO_NO_KING	: 12,
		REVO_NO_GOUJI : 13,
	}
	/** 玩家出牌错误类型 */
	export const PLAY_CARD_ERROR_TEXT =
	{
		[PLAY_CARD_ERROR_TYPE.INVALID_USER]  : "还没轮到本用户出牌",
		[PLAY_CARD_ERROR_TYPE.INVALID_OP]    : "出牌操作码错误",
		[PLAY_CARD_ERROR_TYPE.INVALID_CARDS] : "无效的牌",
		[PLAY_CARD_ERROR_TYPE.REMOVE_CARDS]  : "没有要出的牌",
		[PLAY_CARD_ERROR_TYPE.SMALL_CARDS]   : "不能压过上家",
		[PLAY_CARD_ERROR_TYPE.DIV_3]     : "3不能拆开出",
		[PLAY_CARD_ERROR_TYPE.PLAY_3]    : "最后才能出3",
		[PLAY_CARD_ERROR_TYPE.PLAY_3]    : "出牌不符合规则",
		[PLAY_CARD_ERROR_TYPE.MIX_3]     : "3不能挂牌出",
		[PLAY_CARD_ERROR_TYPE.DIV_4]     : "还不能拆4",
		[PLAY_CARD_ERROR_TYPE.PLAY_4]    : "还不能出4",
		[PLAY_CARD_ERROR_TYPE.MIX_4]     : "4不能挂牌出",
		[PLAY_CARD_ERROR_TYPE.SHAO_NO_KING]  : "烧牌需要打出挂王牌",
		[PLAY_CARD_ERROR_TYPE.REVO_NO_GOUJI]  : "革命需要打出完美够级牌",
	}

	/** 第一个出牌提示文字 */
	export const FIRST_PLAY_TIP = [
		"玩家革命，对家【%s】第一个出牌", //革命失败对家不开点出牌
		"上一局被圈三户玩家【%s】第一个出牌", //圈三户，完败一方随机出牌
		"上一局大落玩家【%s】第一个出牌", //大落出牌
		"玩家【%s】被幸运女神眷顾，第一个出牌", //随机出牌
	]


	export const BUY_CARD_1 = "【%s】向【%s】用";
	export const BUY_CARD_2 = "买";
	export const BUY_CARD_FREE = "【%s】向【%s】免费送了";
	
	export const PAY_CARD = "【%s】向【%s】进%s贡：";
	
	export const ANTI_TRIBUTE_SELF_1 = "【%s】起手有%s个";
	export const ANTI_TRIBUTE_SELF_2 = "，免进贡。";
	export const ANTI_TRIBUTE_ALLY_1 = "【%s】起手有%s个";
	export const ANTI_TRIBUTE_ALLY_2 = "，我方联邦免进贡。";
	export const ANTI_TRIBUTE_ENEMY_1 = "【%s】起手有%s个";
	export const ANTI_TRIBUTE_ENEMY_2 = "，敌方联邦免进贡。";

	export const PLAYER_CHOOSE_REVO_TEXT = "玩家【%s】选择革命";
	
	export const POS_INFO = {
		[0]: "我",
		[1]: "下家",
		[2]: "下联",
		[3]: "对家",
		[4]: "上联",
		[5]: "上家",
	}

	export const Tribute_Type = {	
		DIAN: 1,
		SHAO: 2,
		MEN: 3,
		LA: 4,
	}

	export const Tribute_Text = {
		[GJConstant.Tribute_Type.DIAN]: "点",
		[GJConstant.Tribute_Type.SHAO]: "烧",
		[GJConstant.Tribute_Type.MEN]: "闷",
		[GJConstant.Tribute_Type.LA]: "落",
	}

	// 抗贡类型
	export const Anti_Tribute_Type = {
		NONE: 0,			//不符合条件
		SINGLE: 1,		//自己抗贡
		UNION: 2,		//联盟抗贡
	}

	// 牌类型语音配置
	export const AUDIO_CARDTYPE = {
		[1]: "HuD_",
		[2]: "HuDX_",
		[3]: "HuX_",
		[4]: "HuX",
		[5]: "HuD",
	}

	// 牌类型语音配置
	export const AUDIO_CARD = {
	   [1]: "Single",
	   [2]: "Double",
	   [3]: "Three",
	   [4]: "Four",
	   [5]: "Five",
	   [6]: "Plenty",
	}

	// 结算赢类型
	export const WINTYPE = {
		DEFAULT: 0,
		SMALL_WIN: 1,
		SMALL_LOSE: 2,
		BIG_WIN: 3,
		BIG_LOSE: 4,
		MEGA_WIN: 5,
		MEGA_LOSE: 6,
	}

	
	let width = view.getVisibleSize().width;
	let height = view.getVisibleSize().height;
	let widthBoarder = (width >= 1440) ? 57 : 0;
	// 玩家头像位置配置
	export const playerHeadPos = {
		[0]: v3(-width / 2 + 60, -height / 2 + 50, 0),
		[1]: v3(width / 2 - 60 - widthBoarder, 208, 0),
		// [2]: v3(240, height / 2 - 60, 0),
		[2]: v3(-width / 2 + 60 + widthBoarder, 208, 0),
		// [4]: v3(-width / 2 + 60 + widthBoarder, 178, 0),
		// [5]: v3(-width / 2 + 60 + widthBoarder, -8, 0),
	}
    
	// 出牌位置配置
	export const outPutCardPos = {
		[0]: v3(0, 65, 0),
		[1]: v3(width / 2 - 305 - widthBoarder, 195, 0),
		// [2]: v3(0, height / 2 - 80, 0),
		[2]: v3(-width / 2 + 305 + widthBoarder, 195, 0),
		// [4]: v3(-width / 2 + 215 + widthBoarder, 148, 0),
		// [5]: v3(-width / 2 + 215 + widthBoarder, -18, 0),
	}

    // 操作位置配置
	export const operationPos = {
		[0]: v3(0, -35, 0),
		[1]: v3(300, 60, 0),
		// [2]: v3(0, height / 2 - 80, 0),
		[2]: v3(-300, 60, 0),
		// [4]: v3(-width / 2 + 215 + widthBoarder, 148, 0),
		// [5]: v3(-width / 2 + 215 + widthBoarder, -18, 0),
	}
	// 闹钟位置配置
	export const clockPos = {
		[0]: v3(-480, 85, 0),
		[1]: v3(width / 2 - 215 - widthBoarder, 195, 0),
		// [2]: v3(0, 260, 0),
		[2]: v3(-width / 2 + 215 + widthBoarder, 195, 0),
		// [4]: v3(-width / 2 + 215 + widthBoarder, 145, 0),
		// [5]: v3(-width / 2 + 215 + widthBoarder, -5, 0)
	}
	/** 打牌状态显示代码 */
	export const PlayCardStateShowCode = {
		STATE_NULL: -1, //空状态
		STATE_PASS: 0, // 过牌
		STATE_NO_LIGUN: 1, // 不立棍
		STATE_NO_JUEGUN: 2, // 不撅棍
		STATE_CHA: 3, // 叉
		STATE_GOU: 4, // 勾
		STATE_NO_CHA: 5, // 不叉
		STATE_NO_GOU: 6, // 不勾
	}

	/** 贰柒拾牌显示类型 */
	export enum EqsCardShowType {
		HAND_CARD = 0,		//手牌
		BAI_CARD = 2,		//摆牌
		DISCARD = 3,			//弃牌
		SETTLE_CARD = 4,		//结算显示
		OUT_CARD = 5,		//打出牌
		DRAG_CARD = 6,		//拖拽牌
	}
	

	/** 贰柒拾牌操作类型 */
	export enum EqsOPType {
		OP_CANCEL			= 0x000,    // 取消操作
		OP_CHI_LEFT_SHUN_ZI = 0x001,    // 左吃_顺子
		OP_CHI_MID_SHUN_ZI 	= 0x002,    // 中吃_顺子
		OP_CHI_RIGHT_SHUN_ZI= 0x004,    // 右吃_顺子
		OP_CHI_DA_ZI_BY_SAME= 0x008,    // 吃_同色搭子(如:2个Reb牌 + black吃牌)
		OP_CHI_DA_ZI_BY_MIX = 0x010,    // 吃_混色搭子(如:Reb\Black牌 + Red吃牌)
		OP_CHI_ONE_TWO_THREE= 0x020,    // 吃_二七十
		OP_CHI_TWO_SEVEN_TEN= 0x040,    // 吃_二七十
		OP_DUI 				= 0x080,    // 对起 (三张同牌之对牌 )即碰
		OP_KAI_SHUI 		= 0x100,    // 开水	(四张同牌)
		OP_HU 				= 0x200,    // 胡
		
		OP_LONG 			= 0X400,    // SERVER定义是OP_LONG
		OP_ZHUANGZI			= 0x800,    // 桩子牌
		OP_KANZHANG			= 0X1000,    // 坎牌
		OP_THREE 			= 0x4000, 	//三张散牌 （起手3拢5坎胡时，结算用到）
		OP_TWO 			    = 0x8000, 	//两张散牌 （起手3拢5坎胡时，结算用到）
		OP_CHONGZHAO        = 0x10000, 	//重招 （只定义在客户端，server没有这个定义）
	}

	

	/** 贰柒拾胡的类型定义 */
	export enum EqsHuType {
		NORMAL_HU		= 0x000,
		TIAN_HU			= 0x001, //天胡
		DI_HU			= 0x002, //地胡
		KUN_HU          = 0x004, //昆胡
		BLACK_HU        = 0x008, //黑胡
		RED_HU          = 0x010, //红胡
		BANG_HU         = 0x020, //棒胡
		LUAN_HU         = 0x040, //乱胡
		JIAOBAO_HU         = 0x080, //叫暴胡，本地类型，server没有
		SHABAO_HU         = 0x100, //杀暴胡，本地类型，server没有
		DIBAO_HU         = 0x200, //地暴胡，本地类型，server没有
	}
	
	/** 贰柒拾圈数字符 */
	export const EqsQuanNumString ={
		[1]: "壹",
		[2]: "贰",
		[3]: "叁",
		[4]: "肆",
		[5]: "伍",
		[6]: "陆",
		[7]: "柒",
		[8]: "捌",
		[9]: "玖",
		[10]: "拾",
	};
	
}

