/**
 * 系统音乐
 */

//分包包名配置{key = Package}
export const AudioPackage = {
    /** 其它 */
    COMMON: "audio_common",
    /** 游戏 */
    GAME: "audio_game",
    /** 游戏角色 */
    GAME_ROLE_ACTION: "audio_gameRoleAction",
    /** 游戏角色 */
    GAME_ROLE_CARD: "audio_gameRoleCard",
    /** 抽奖 */
    LOTTERY: "audio_lottery",

}
/** 系统音乐 */
export class AppSound {
    /** 通用点击 */
    static CommClick = { bundle: AudioPackage.COMMON, path: "common_click" };
    /** 特殊点击 */
    static SpecialClick = { bundle: AudioPackage.COMMON, path: "special_click" };

    /** 获得道具 */
    static GetGoods = { bundle: AudioPackage.COMMON, path: "get_goods" };
    /** 获得金币 */
    static GetGoodsCoin = { bundle: AudioPackage.COMMON, path: "get_goods_coin" };

    /** 背景音乐-大厅 */
    static BgHall = { bundle: AudioPackage.COMMON, path: "backGroundMusic/hall_bg" };

    /** 幸运转盘开始转动音效 */
    static Lottery_LuckyTurnTablePlay = { bundle: AudioPackage.LOTTERY, path: "luckyTurnTablePlay" };



}
