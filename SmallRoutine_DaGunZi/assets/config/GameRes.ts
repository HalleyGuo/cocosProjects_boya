/**
 * Name = GameRes
 * URL = db://assets/config/GameRes.ts
 * Time = Fri Apr 15 2022 18:36:36 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 */

import { inf_PkgLoaderTaskList } from "../framework/InterfaceDefines"
import { PkgLoaderTaskList } from "./GameConstant"

//分包包名配置{key = Package}
export const GamePackage = {
	DEFAULT: "resources",
	REMOTE: "remote",
	LOGIN: "login",
	HALL: "hall",
	ACTIVITY: "activity",
	GAME: "game",
	GAMERES: "gameres",
}



/**资源路径配置 若为包则为相对该包的相对路径 */
export const GameRes = {
	/**预制体资源*/
	//吐司提示界面
	Prefab_ToastTip: { bundle: GamePackage.DEFAULT, path: "prefab/common/notify" },

	//通用对话框界面
	Prefab_DialogWindow: { bundle: GamePackage.DEFAULT, path: "prefab/common/PopWindowPrefab" },

	//网络等待提示
	Prefab_NetLoading: { bundle: GamePackage.DEFAULT, path: "prefab/common/netLoadingPrefab" },

	//游戏公告界面
	Prefab_Notice: { bundle: GamePackage.HALL, path: "prefab/noticePrefab" },

	//用户协议
	Prefab_UserAgreePrivate: { bundle: GamePackage.LOGIN, path: "prefab/UserAgreePrivatePrefab" },
	//登录界面
	Prefab_Login: { bundle: GamePackage.LOGIN, path: "prefab/loginPrefab" },

	//大厅场景界面
	Prefab_HallScene: { bundle: GamePackage.HALL, path: "prefab/hallPrefab" },

	//个人信息界面
	Prefab_PlayerInfoCenter: { bundle: GamePackage.HALL, path: "prefab/userInfoPrefab" },

	//打滚子选场界面
	Prefab_DgzLevelChoose: { bundle: GamePackage.HALL, path: "prefab/dgzLevelPrefab" },

	//设置界面
	Prefab_Setting: { bundle: GamePackage.HALL, path: "prefab/settingPrefab" },

	//开发者视窗
	Prefab_Debug: { bundle: GamePackage.HALL, path: "prefab/debugPrefab" },

	//新手礼包界面
	Prefab_NewUserGift: { bundle: GamePackage.ACTIVITY, path: "prefab/newPlayerBag" },

	// //每日签到界面
	// Prefab_Sign: { bundle: GamePackage.ACTIVITY, path: "prefab/signPrefab" },

	//限时折扣界面
	Prefab_LimitGift: { bundle: GamePackage.ACTIVITY, path: "prefab/limitGift" },

	//签到界面
	Prefab_Signin: { bundle: GamePackage.ACTIVITY, path: "prefab/signin" },
	//签到图集
	Atlas_Sign: { bundle: GamePackage.ACTIVITY, path: "image/signin/signin", plistKey: "signin/signin_day{0}" },

	//破产界面
	Prefab_BankupGift: { bundle: GamePackage.GAME, path: "prefab/bankupGift" },

	//恭喜获得弹窗
	Prefab_GetProp: { bundle: GamePackage.HALL, path: "prefab/getPropPrefab" },

	/**音效资源*/
	//大厅背景音乐
	Audio_HallBg: { bundle: GamePackage.HALL, path: "audio/Audio_Game_Back" },
	//按钮点击音效
	Audio_Button_Click: { bundle: GamePackage.DEFAULT, path: "audio/Audio_Button_Click" },


	/**图片资源*/
	//大厅银币背景Ios
	Picture_Hall_Coin_bg: { bundle: GamePackage.HALL, path: "image/money_bg/spriteFrame" },
	//设置-关闭状态-按钮
	Picture_Setting_Btn_close: { bundle: GamePackage.HALL, path: "image/switch_off_bg/spriteFrame" },
	//设置-开启状态-按钮
	Picture_Setting_Btn_open: { bundle: GamePackage.HALL, path: "image/switch_on_bg/spriteFrame" },
	//选场界面-快速场-logo
	Picture_Hall_quick_logo: { bundle: GamePackage.HALL, path: "image/quick_logo" },
	//选场界面-死棒场-logo
	Picture_Hall_sibang_logo: { bundle: GamePackage.HALL, path: "image/sibang_logo" },
	//选场界面-一锅场-logo
	Picture_Hall_yiguo_logo: { bundle: GamePackage.HALL, path: "image/yiguo_logo" },

	//默认头像-男
	Picture_UserBigHead_boy: { bundle: GamePackage.HALL, path: "image/big_male_head" },
	//默认头像-女
	Picture_UserBigHead_girl: { bundle: GamePackage.HALL, path: "image/big_female_head" },

	//隐私政策
	Picture_UserPrivacyPolicy: [
		{ bundle: GamePackage.REMOTE, path: "public/privatepolicy/privatepolicy_1" },
		{ bundle: GamePackage.REMOTE, path: "public/privatepolicy/privatepolicy_2" },
		{ bundle: GamePackage.REMOTE, path: "public/privatepolicy/privatepolicy_3" },
	],
	//用户协议
	Picture_UserAgree: [
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_1" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_2" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_3" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_4" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_5" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_6" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_7" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_8" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_9" },
		{ bundle: GamePackage.REMOTE, path: "public/useagree/useragree_10" },
	],
	//游戏场景界面
	Prefab_GameScene: { bundle: GamePackage.GAME, path: "prefab/gameScenePrefab" },




	/**打滚子动画配置 */
	AniConf: {
		//暴动
		["baodong"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/baodong", play: null },
		//干锅
		["ganguo"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/ganguo", play: null },
		//出血
		["chuxie"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/chuxie", play: null },
		//打碎
		["dasui"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/dasui", play: null },
		//下方出牌-单张
		["bottomOutCard_1"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/bottomOutCard_1", play: null },
		//下方出牌-多张
		["bottomOutCard_2"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/bottomOutCard_2", play: null },
		//下方出牌-甩牌
		["bottomOutCard_3"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/bottomOutCard_3", play: null },

		//左方出牌-单张
		["leftOutCard_1"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/leftOutCard_1", play: null },
		//左方出牌-多张
		["leftOutCard_2"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/leftOutCard_2", play: null },
		//左方出牌-甩牌
		["leftOutCard_3"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/leftOutCard_3", play: null },

		//右方出牌-单张
		["rightOutCard_1"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/rightOutCard_1", play: null },
		//右方出牌-多张
		["rightOutCard_2"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/rightOutCard_2", play: null },
		//右方出牌-甩牌
		["rightOutCard_3"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/rightOutCard_3", play: null },

		//上方出牌-单张
		["topOutCard_1"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/topOutCard_1", play: null },
		//上方出牌-多张
		["topOutCard_2"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/topOutCard_2", play: null },
		//上方出牌-甩牌
		["topOutCard_3"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/topOutCard_3", play: null },

		//闹钟
		["clock"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/clock", play: null },
		//杀
		["sha"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/sha", play: null },
		//子弹
		["zidan"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/zidan", play: null },
		//游戏胜利
		["gameWin"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/gameWin", play: null },
		//游戏失败
		["gameLose"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/gameLose", play: null },
		//滚子
		["gunzi"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/gunzi", play: null },
		//进房
		["playerInto"]: { bundle: GamePackage.GAMERES, path: "dgz/animclip/smoke", play: null },

	},

	//应用包外使用的公工图片资源路径 相对项目路径
	AppCommon_Login_WX: "comm/img_wxLogin.png",
	//分享好友
	AppCommon_Share_Friend: "comm/img_shareF.png",
	//分享朋友圈
	AppCommon_Share_PYQ: "comm/img_shareF.png",

}
/**预加载资源配置 */
export const GameResPreLoad: { [key: number]: inf_PkgLoaderTaskList } = {
	[PkgLoaderTaskList.Login]: {
		prefab: [
			GameRes.Prefab_ToastTip,
			GameRes.Prefab_DialogWindow,
			GameRes.Prefab_UserAgreePrivate,
			GameRes.Prefab_Login,
			GameRes.Prefab_HallScene,
			GameRes.Prefab_NewUserGift,
		],
		audio: [
			GameRes.Audio_HallBg,
			GameRes.Audio_Button_Click,
		]
	},
	// [PkgLoaderTaskList.Hall]: {
	// 	prefab: [
	// 		GameRes.Prefab_HallScene,
	// 		GameRes.Prefab_DgzLevelChoose,
	// 		GameRes.Prefab_NewUserGift,
	// 		GameRes.Prefab_LimitGift,
	// 		GameRes.Prefab_GetProp,
	// 	],
	// 	audio: [
	// 		GameRes.Audio_HallBg,
	// 		GameRes.Audio_Button_Click,
	// 	]
	// },
	[PkgLoaderTaskList.Game]: {
		package: [GamePackage.GAMERES],
		prefab: [
			GameRes.Prefab_GameScene,
		]
	}
}
