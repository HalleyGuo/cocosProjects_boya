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
        "莫莫，你是整个哪样，出牌出快点嘛！",
        "嘿，连赢几把太爽了，趁热打铁。",
        "啊莫，目杂会你牌都不会胡说，背时倒运啰！",
        "哦~你是一点追求没得，这仿都会胡说。",
        "哦，放炮专家，你是唐山炮校毕业的？",
        "嗨嗨，憨定你来了该！",
        "买买！你这点打法目太吃得成伙食嘛！",
        "阿么，照你这份打法目，汗裤都输干来呢！",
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
    ["paixing100401"]: {
        name: "龙夹背",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ljb" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/ljb", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/ljb", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ljb" },
    },
    ["paixing100501"]: {
        name: "双龙夹背",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ljb" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/ljb2", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/ljb2", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ljb2" },
    },
    ["paixing100601"]: {
        name: "三龙夹背",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ljb" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/ljb3", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/ljb3", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ljb3" },
    },
    ["paixing100701"]: {
        name: "清大对",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/qdd" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qdd" },
    },
    ["paixing101002"]: {
        name: "烂牌",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/lp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/lp", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/lp", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qxlp" },
    },
    ["paixing101003"]: {
        name: "一般高",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ybg" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/ybg", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/ybg", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ybg" },
    },
    ["paixing101102"]: {
        name: "七星烂牌",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/qxlp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/qxlp", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/qxlp", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qx" },
    },
    ["paixing101103"]: {
        name: "七星一般高",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ybg" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/qxybg", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/qxybg", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qxybg" },
    },
    ["paixing101401"]: {
        name: "一条龙",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/ytl" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/ytl", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/ytl", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ytl" },
    },
    ["paixing501002"]: {
        name: "杠上花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsh" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/gsh", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/gsh", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsh" },
    },
    ["paixing501003"]: {
        name: "双杠花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsh2" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/gsh2", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/gsh2", "/hu");
        }}},
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsh2" },
    },
    ["paixing501004"]: {
        name: "三杠花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsh3" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/gsh3", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/gsh3", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsh3" },
    },
    ["paixing501005"]: {
        name: "四杠花",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsh4" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/gsh", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/gsh", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsh4" },
    },
    ["paixing501106"]: {
        name: "杠上炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsp" },
    },
    ["paixing501107"]: {
        name: "双杠炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsp2" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsp2" },
    },
    ["paixing501108"]: {
        name: "三杠炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsp3" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsp3" },
    },
    ["paixing501109"]: {
        name: "四杠炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/gsp4" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/gsp4" },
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
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/qys", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/qys", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qys" },
    },
    ["paixing501701"]: {
        name: "字一色",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/zys" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/zys", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/zys", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/zys" },
    },
    ["paixing900102"]: {
        name: "十老头",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/slt" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/slt", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/slt", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/slt" },
    },
    ["paixing900201"]: {
        name: "塘子烂牌",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/tzp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/tzlp", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/tzlp", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    },
    ["paixing900202"]: {
        name: "塘子一般高",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/tzp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    },
    ["paixing900301"]: {
        name: "塘子七星",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/tzp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    },
    ["paixing900302"]: {
        name: "塘子七星一般高",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/tzp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    },
    ["paixing900401"]: {
        name: "塘子十三幺",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/tzp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/tzssy", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/tzssy", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    },
    ["paixing900501"]: {
        name: "塘子小七对",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/tzp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/{0}/tzxqd", lang: {lang:true, replace: (path, langType)=>{
            return path.replace("/tzxqd", "/hu");
        }} },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/ssy" },
    },
    ["paixing500402"]: {
        name: "抢杠",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/qg" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: { bundle: GamePackage.GAME, path: "module/settle/image/paixing/qg" },
    },
    ["paixing500201"]: {
        name: "点炮",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/dp" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing500301"]: {
        name: "自摸",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/zm" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
    ["paixing500103"]: {
        name: "庄家",
        anim: { bundle: GamePackage.GAMERES, path: "spineAni/px/PX_ty" },
        animText: { bundle: GamePackage.GAMERES, path: "spineAni/px/text/zj" },
        animSound: { bundle: AudioPackage.GAME, path: "px/tongyong" },
        settleText: null,
    },
}