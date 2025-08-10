/**
 * Name = init
 * URL = db://assets/cache/GCache.ts
 * Time = Mon May 09 2022 14:48:30 GMT+0800 (中国标准时间)
 * Author = xueya
 * 缓存数据
 */

import { Room } from "../../game/gameScript/cache/Room";
import { Activity } from "./Activity";
import { BackPack } from "./BackPack";
import { BankrupData } from "./BankrupData";
import { ExchangeShop } from "./exchangeShop";
import { GameInfo } from "./game/GameInfo";
import { GoodsData } from "./GoodsData";
import { SquareData } from "./hall/SquareData";
import { LadderData } from "./LadderData";
import { MailInfo } from "./MailInfo";
import { MatchData } from "./MatchData";
import { PrivateData } from "./PrivateData";
import { PropsConf } from "./PropsConf";
import { RankData } from "./RankData";
import { RecommendPop } from "./RecommendPop";
import { RedDot } from "./RedDot";
import { SelectGame } from "./SelectGame";
import { ShareInfo } from "./ShareInfo";
import { ShopInfo } from "./ShopInfo";
import { SubContext } from "./SubContext";
import { User } from "./User";
import { WatchMessage } from "./WatchMessage";
import { WxShareData } from "./WxShareData";

export class GCache {
	//用户首次运行加载
	static firstRunLoading = false;
	//用户首次加载已完成
	static firstRunLoadSuccess = false;
	//当前操作的支付场景(用于数据上报)
	static CurrowPaySceneType = null;

	//用户缓存
	static User: User = null;
	/** 用户背包缓存 */
	static BackPack: BackPack = null;
	/** 用户商城缓存 */
	static ShopInfo: ShopInfo = null;
    
	/** 用户邮件缓存 */
	static MailInfo: MailInfo = null;
	/** 用户信箱缓存 */
	static WatchMessage: WatchMessage = null;
	/** 选场游戏缓存 */
	static SelectGame: SelectGame = null;
	/**用户分享缓存 */
	static ShareInfo: ShareInfo = null;
	/** 红点缓存 */
	static RedDot: RedDot = null;
	/** 推荐弹窗缓存 */
	static RecommendPop: RecommendPop = null;

	//桌子缓存
	static Desk:Room = null;  //暂存 后续要改
	//活动缓存
	static Activity: Activity = null;
	/** 商品列表 */
	static GoodsData: GoodsData = null;
	/** 物品配置 */
	static PropsConf: PropsConf = null;

	//破产缓存
	static BankrupData: BankrupData = null;

     /** 比赛缓存 */
     static MatchData: MatchData = null;

    /** 私人房缓存 */
    static PrivateData: PrivateData = null;

	/** 微信分享数据缓存 */
    static WxShareData: WxShareData = null;

	/** 天梯数据缓存 */
    static LadderData: LadderData = null;
	/** 天梯数据缓存 */
    static RankData: RankData = null;
	/** 广场数据 */
    static SquareData: SquareData = null;
	/** 开放数据域 */
    static SubContext: SubContext = null;
	/**兑换商城 */
    static ExchangeShop: ExchangeShop = null;
	/**房间信息 */
    static GameInfo: GameInfo = null;

	public static init() {
		GCache.User = new User();
		GCache.reloadSubClass();
		GCache.CurrowPaySceneType = null;
	}
	public static reloadSubClass() {
		GCache.Activity = GCache.User.Activity;
		GCache.BankrupData = GCache.User.BankrupData;
		GCache.GoodsData = GCache.User.GoodsData;
		GCache.RecommendPop = GCache.User.RecommendPop;
		GCache.ShopInfo = GCache.User.ShopInfo;
		GCache.MailInfo = GCache.User.MailInfo;
		GCache.WatchMessage = GCache.User.WatchMessage;
		GCache.PropsConf = GCache.User.PropsConf;
		GCache.SelectGame = GCache.User.SelectGame;
        GCache.MatchData = GCache.User.MatchData;	
        GCache.PrivateData = GCache.User.PrivateData;	
		GCache.WxShareData = GCache.User.WxShareData;	
		GCache.LadderData = GCache.User.LadderData;	
		GCache.RankData = GCache.User.RankData;	
		GCache.SquareData = GCache.User.SquareData;	
		GCache.RedDot = GCache.User.RedDot;
		GCache.MailInfo = GCache.User.MailInfo;
		GCache.ShopInfo = GCache.User.ShopInfo;
		GCache.ShareInfo = GCache.User.ShareInfo;
		GCache.PrivateData = GCache.User.PrivateData;
		GCache.BackPack = GCache.User.BackPack;	
		GCache.firstRunLoading = true;
		GCache.firstRunLoadSuccess = false;
		GCache.ExchangeShop = GCache.User.ExchangeShop;
		GCache.SubContext = GCache.User.SubContext;
		GCache.setDesk(null);
	}

	//初始化桌子
	public static setDesk(deskClass) {
		let _reSetDesk = function()  {
			if (GCache.Desk) {
				GCache.Desk.clear()
				GCache.Desk = null
			}
		}
		_reSetDesk();
		if (deskClass) {
			GCache.Desk = new (deskClass);
		} else {
			_reSetDesk();
		}
	}

    public static clearGameCache() {
        GCache.PrivateData.clearGameCache();
        GCache.MatchData.clearGameCache();
    }
}