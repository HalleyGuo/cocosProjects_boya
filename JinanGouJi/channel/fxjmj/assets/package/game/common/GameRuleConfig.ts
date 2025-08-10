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
        "哝莫点，慢莫得很哪！",
        "哎呀，趁着手气好，再哝莫哝莫胡几把！",
        "鬼火冲得很，手气太撇了！",
        "你咋个尽胡些小地，你整把大地给我们瞧瞧！",
        "这种连天大炮你都敢放！",
        "哎呀，三差一，你找一个嘛~！",
        "哎呀，你的牌打得太好呢，我望着怕是赌神转世！",
        "输掉点目输掉嘛，输掉目这个手艺才会好嘛！"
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
        name: "大对子",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ddz" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ddz" },
    },
    ["paixing100301"]: {
        name: "七对",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/QD" },
        animText: null,
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/xqd" },
    },
    ["paixing100403"]: {
        name: "龙爪背",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/lzb" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/lzb", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/lzb", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/lzb" },
    },
    ["paixing101002"]: {
        name: "烂牌",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/lp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/lp", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/lp", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/lp" },
    },
    ["paixing101102"]: {
        name: "七星烂牌",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/qxlp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/qxlp", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/qxlp", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qxlp" },
    },
    ["paixing500603"]: {
        name: "门前清",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/mqq" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing500611"]: {
        name: "门前清",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/mqq" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing500701"]: {
        name: "全求人",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/qqr" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing500820"]: {
        name: "杠加番",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gjf" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing500821"]: {
        name: "杠加番",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gjf" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing501001"]: {
        name: "杠上花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsh" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/gsh", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/gsh", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsh" },
    },
    ["paixing501101"]: {
        name: "杠上炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsp" },
    },
    ["paixing501202"]: {
        name: "无鸡",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/wj" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing501301"]: {
        name: "小鸡归位",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/xjgw" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing501401"]: {
        name: "混一色",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/hys" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/hys" },
    },
    ["paixing501501"]: {
        name: "清一色",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/QYS" },
        animText: null,
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/qys", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/qys", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qys" },
    },
    ["paixing501602"]: {
        name: "杠上五梅花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gswmh" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/gswmh", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/gswmh", "/hu");
        }} },
        settleText: null,
        
    },
    ["paixing501701"]: {
        name: "字一色",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/zys" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/0/zys", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/zys", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/zys" },
    },
    ["paixing501801"]: {
        name: "大三元",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/dsy" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/dsy" },
    },
    ["paixing502001"]: {
        name: "大四喜",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/dsx" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/dsx" },
    },
    ["paixing502107"]: {
        name: "四小鸡",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/sxj" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/sxj" },
    },
    ["paixing900102"]: {
        name: "十风",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/sf" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/sf" },
    },
    ["paixing900401"]: {
        name: "十三幺",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ssy" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    }
}