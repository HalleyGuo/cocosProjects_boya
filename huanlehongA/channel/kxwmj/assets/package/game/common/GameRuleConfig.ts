/**
 * Name = GameRuleConfig
 * URL = db://assets/package/game/common/GameRuleConfig.ts
 * Time = Thu Aug 10 2023 19:24:47 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { AudioPackage } from "../../../base/config/AppSound";
import { GamePackage } from "../../../base/config/GameRes";
import { ClientInfo } from "../../../config/ClientInfo";

  
export const AnGangShowType = {
    /** 盖上 */
    GaiShang: 0,
    /** 亮一张牌 */
    LiangYiPai: 1,
}

export const GameRuleConfig = {
    /** 总牌数：万筒条 + 东西南北 + 红发白 */
    CardTotalNum: 136,

    // 结算文字
    unitText: ClientInfo.deviceInfo.unitText,
    /** 每个玩家最大胡牌数量 */
    CardHuNum: 1,
    /** 开局时牌桌上玩家数量 */
    playerNum: 4,
    /** 暗杠是翻开还是亮一张牌 */
    anGangShowType: AnGangShowType.GaiShang,
    /** 是否有癞子牌 */
    HasLaizi: ClientInfo.HasLaizi,
    /** 癞子牌的数值 */
    Laizi_value: ClientInfo.Laizi_value,
    /**是否需要显示补杠牌 */
    HasBugang: ClientInfo.HasBugang,
    /**结算大牌型界面触发倍数（番数） */
    SettleDaPaixingNum: ClientInfo.deviceInfo.SettleDaPaixingNum,
}

/**聊天语配置 */
export const GameChatText = {
    /** 经典聊天语 */
    classic: [
        "完了,芭比Q了！",
        "快点我等到花儿都谢了",
        "哈哈,我好像手滑了",
        "我太难了"
    ],
    /** 热门聊天语 */
    hot: [
        "这把牌真的泰裤辣!",
        "搞快点!搞快点!",
        "退！退！退！",
    ],
    /** 麻将相关聊天语 */
    majiang: [
        "我是一个没有感情的胡牌机器",
        "准备好了嘛?我要开始胡了",
        "打什么来什么心态崩了啊",
        "还让不让我摸牌啦!",
        "给个碰下呗"
    ],
    // 方言
    dialect: [
        "阿巴巴，又难产了给，快点快点！",
        "那么溜踩着狗屎给，今天？",
        "连续输掉好几把了么，今天！",
        "这些小牌都胡！",
        "啊莫，我自己抓得了舍。",
        "三缺一，三缺一，来搓一把了喂！",
        "你打的厉害，你家老管给认得！",
        "菜牛菜牛。",
    ]
}


export const GamePaiXingConfig = {
    ["paixing100101"]: {
        name: "平胡",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ph" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ph" },
    },
    ["paixing100201"]: {
        name: "碰碰胡",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ddz" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/pph" },
    },
    ["paixing100301"]: {
        name: "七对",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/QD" },
        animText: null,
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qd" },
    },
    ["paixing100405"]: {
        name: "龙七对",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/lqd" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/lqd" },
    },
    ["paixing501001"]: {
        name: "杠上花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsh" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/gsh", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/ysh", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsh" },
    },
    ["paixing501104"]: {
        name: "杠上炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsp" },
    },
    ["paixing501501"]: {
        name: "清一色",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/QYS" },
        animText: null,
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/qys", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/qys", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qys" },
    },
    ["paixing503104"]: {
        name: "卡心五",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/kxw" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/kxw" },
    }
}