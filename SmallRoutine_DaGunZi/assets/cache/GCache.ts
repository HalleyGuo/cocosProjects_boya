/**
 * Name = init
 * URL = db://assets/cache/GCache.ts
 * Time = Mon May 09 2022 14:48:30 GMT+0800 (中国标准时间)
 * Author = xueya
 * 缓存数据
 */

import { GameDesk } from "../package/game/cache/GameDesk";
import { Activity } from "./Activity";
import { BankrupData } from "./BankrupData";
import { GoodsData } from "./GoodsData";
import { HGame } from "./HGame";
import { User } from "./User";


export class GCache {
	//用户首次运行加载
	static firstRunLoading = false;
	//用户首次加载已完成
	static firstRunLoadSuccess = false;
	//当前操作的支付场景(用于数据上报)
	static CurrowPaySceneType = null;

	//用户缓存
	static User: User = null;
	//游戏缓存
	static HGame: HGame = null;
	//桌子缓存
	static Desk: GameDesk = null;  //暂存 后续要改
	//活动缓存
	static Activity: Activity = null;
	/** 商品列表 */
	static GoodsData: GoodsData = null;

	//破产缓存
	static BankrupData: BankrupData = null;

	public static init() {
		GCache.User = new User();
		GCache.reloadSubClass();
		GCache.CurrowPaySceneType = null;
	}
	public static reloadSubClass() {
		GCache.HGame = GCache.User.HGame;
		GCache.Activity = GCache.User.Activity;
		GCache.BankrupData = GCache.User.BankrupData;
		GCache.GoodsData = GCache.User.GoodsData;

		GCache.firstRunLoading = true;
		GCache.firstRunLoadSuccess = false;
		GCache.setDesk(null);
	}

	//初始化桌子
	public static setDesk(deskClass) {
		if (deskClass) {
			GCache.Desk = new (deskClass);
		} else {
			if (GCache.Desk) {
				GCache.Desk.clear()
			}
			GCache.Desk = null
		}
	}
}