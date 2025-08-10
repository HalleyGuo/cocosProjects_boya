/** 
 * Name = UIConfig
 * URL = db://assets/config/UIConfig.ts
 * Time = Thu Apr 14 2022 11:47:19 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { inf_LayerType, inf_UIConfig } from "../framework/InterfaceDefines";
import { GameRes } from "./GameRes";

//全局唯一
let AppUIID = 0
/** 获取一个新的UIID */
export const GetUIID = function (): number {
	AppUIID = AppUIID + 1
	return AppUIID;
}

/** 界面唯一标识（方便服务器通过编号数据触发界面打开） */
export class UIID {
	/** 登录界面 */
	static LoginPrefab = GetUIID();
	/** 吐司提示界面 */
	static ToastTip = GetUIID();
	/** 通用对话框 */
	static PopWindow = GetUIID();
	/** 大厅预制体界面*/
	static HallPrefab = GetUIID();
	/** 破产弹窗界面*/
	static BankupGift = GetUIID();
	/** 个人信息界面*/
	static PlayerInfoCenter = GetUIID();
	/** 打滚子选场界面*/
	static DgzPrefab = GetUIID();
	/** 新手礼包界面*/
	static NewUserGiftPrefab = GetUIID();
	/** 限时折扣界面*/
	static LimitGiftPrefab = GetUIID();
	/** 恭喜获得界面*/
	static GetPropPrefab = GetUIID();
	/** 网络加载动画*/
	static NetLoading = GetUIID();
	/** 设置界面*/
	static SettingPrefab = GetUIID();
	/** 游戏公告界面*/
	static NoticePrefab = GetUIID();
	/** 游戏场景界面*/
	static GameScenePrefab = GetUIID();
	/** 用户协议和隐私政策界面*/
	static UserAgreePrivatePrefab = GetUIID();
	/** 签到界面*/
	static SigninPrefab = GetUIID();
}

/** 预加载的ID */
export enum PreloadID {
	START = 1,
	HALL = 2,
	COMMON = 3,
	GAME = 4,

}

/** 资源释放的ID */
export enum ReleaseID {

	COMMON = 1,
	HALL = 2,
	GAME = 3,

}

/** 打开界面方式的配置数据 */
export const UIConfigData: { [key: number]: inf_UIConfig } = {
	[UIID.ToastTip]: { layer: inf_LayerType.Notify, prefab: GameRes.Prefab_ToastTip.path, bundle: GameRes.Prefab_ToastTip.bundle },
	[UIID.NetLoading]: { layer: inf_LayerType.NetWindow, prefab: GameRes.Prefab_NetLoading.path, bundle: GameRes.Prefab_NetLoading.bundle },
	[UIID.PopWindow]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_DialogWindow.path, bundle: GameRes.Prefab_DialogWindow.bundle },


	[UIID.LoginPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_Login.path, bundle: GameRes.Prefab_Login.bundle },

	[UIID.HallPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_HallScene.path, bundle: GameRes.Prefab_HallScene.bundle },

	[UIID.BankupGift]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_BankupGift.path, bundle: GameRes.Prefab_BankupGift.bundle },

	[UIID.PlayerInfoCenter]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_PlayerInfoCenter.path, bundle: GameRes.Prefab_PlayerInfoCenter.bundle },
	[UIID.DgzPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_DgzLevelChoose.path, bundle: GameRes.Prefab_DgzLevelChoose.bundle },

	[UIID.NewUserGiftPrefab]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_NewUserGift.path, bundle: GameRes.Prefab_NewUserGift.bundle },

	[UIID.LimitGiftPrefab]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_LimitGift.path, bundle: GameRes.Prefab_LimitGift.bundle },

	[UIID.SigninPrefab]: { layer: inf_LayerType.Dialog, prefab: GameRes.Prefab_Signin.path, bundle: GameRes.Prefab_Signin.bundle },

	[UIID.GetPropPrefab]: { layer: inf_LayerType.DialogTip, prefab: GameRes.Prefab_GetProp.path, bundle: GameRes.Prefab_GetProp.bundle },

	[UIID.SettingPrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_Setting.path, bundle: GameRes.Prefab_Setting.bundle },

	// /** 游戏场景所需要的预制体资源*/
	[UIID.GameScenePrefab]: { layer: inf_LayerType.UI, prefab: GameRes.Prefab_GameScene.path, bundle: GameRes.Prefab_GameScene.bundle },
	//用户协议和隐私政策界面
	[UIID.UserAgreePrivatePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_UserAgreePrivate.path, bundle: GameRes.Prefab_UserAgreePrivate.bundle },
	//游戏公告界面
	[UIID.NoticePrefab]: { layer: inf_LayerType.PopUp, prefab: GameRes.Prefab_Notice.path, bundle: GameRes.Prefab_Notice.bundle },


}



// export const GameResPreLoad = {
// 	/** 进入大厅之前需要预加载的资源*/
// 	[PreloadID.HALL]: [
// 		//预制体资源
// 		GameRes.Prefab_HallScene,
// 		GameRes.Prefab_DgzLevelChoose,
// 		GameRes.Prefab_NewUserGift,
// 		GameRes.Prefab_LimitGift,
// 		GameRes.Prefab_GetProp,


// 		//音效资源
// 		GameRes.Audio_HallBg,


// 		//图片资源


// 	],
// 	/** 进入大厅后需要预加载的资源*/
// 	[PreloadID.COMMON]: [
// 		//预制体资源
// 		GameRes.Prefab_BankupGift,
// 		GameRes.Prefab_PlayerInfoCenter,
// 		GameRes.Prefab_GetProp,
// 		GameRes.Prefab_NetLoading,

// 		//音效资源
// 		GameRes.Audio_Button_Click,

// 		//图片资源
// 		GameRes.Picture_Setting_Btn_close,
// 		GameRes.Picture_Setting_Btn_open,
// 		GameRes.Picture_Hall_quick_logo,
// 		GameRes.Picture_Hall_sibang_logo,
// 		GameRes.Picture_Hall_yiguo_logo,
// 		GameRes.Picture_UserBigHead_boy,
// 		GameRes.Picture_UserBigHead_girl,
// 	],
// 	/** 进入游戏场景前需要预加载的资源*/
// 	[PreloadID.GAME]: [
// 		//预制体资源

// 		//音效资源


// 		//图片资源

// 	]


// }

// /** 资源释放配置*/
// export const GameResRelease = {
// 	/** 暂时不需要的资源*/
// 	[ReleaseID.COMMON]: [
// 		//预制体资源



// 		//音效资源



// 		//图片资源


// 	],
// 	/** 进入大厅后可以释放的资源*/
// 	[ReleaseID.HALL]: [
// 		//预制体资源



// 		//音效资源


// 		//图片资源

// 	],
// 	/** 进入游戏场景后可以释放的资源*/
// 	[ReleaseID.GAME]: [
// 		//预制体资源



// 		//音效资源


// 		//图片资源

// 	]


// }