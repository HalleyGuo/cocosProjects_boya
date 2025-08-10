/**
 * Name = FXJEvent
 * URL = db://assets/package/game/common/FXJEvent.ts
 * Time = Mon Jul 24 2023 19:37:07 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏事件定义
 */

import { GetAppEventID } from "../../base/config/AppEvent";

export class GameEvent {
    // /** 广播点击背景 */
    // static VIEW_GAME_SCENE_BG_TOUCH = GetAppEventID();
    // /** 广播玩家进入房间 */
    // static VIEW_BROADCAST_PLAYER_ENTER = GetAppEventID();
    // /** 进入房间更新玩家 */
    // static ENTER_ROOM_UPDATE_PLAYER = GetAppEventID();
    // /** 广播玩家退出房间 */
    // static VIEW_BROADCAST_PLAYER_EXIT = GetAppEventID();
    // /** 广播玩家托管 */
    // static VIEW_BROADCAST_PLAYER_AI_SHOW = GetAppEventID();
    // /** 广播玩家取消托管 */
    // static VIEW_BROADCAST_PLAYER_AI_HIDE = GetAppEventID();
    // /** 广播玩家准备 */
    // static VIEW_BROADCAST_PLAYER_READY = GetAppEventID();
    /** 广播游戏开始 */
    static VIEW_BROADCAST_GAME_START = GetAppEventID();
    /** 广播游戏结束 */
    static VIEW_BROADCAST_GAME_OVER = GetAppEventID();
    // /** 广播定庄 */
    // static VIEW_BROADCAST_DING_ZHUANG = GetAppEventID();
    // /** 广播掷投 */
    // static VIEW_BROADCAST_ZHI_TOU = GetAppEventID();
    // /** 广播发牌 */
    // static VIEW_BROADCAST_DEAL_CARD = GetAppEventID();
    // /** 广播开始操作 */
    // static VIEW_BROADCAST_OPERATION_START = GetAppEventID();
    /** 广播换位 */
    static VIEW_BROADCAST_CHANGE_SEAT = GetAppEventID();

    // /** 抓牌 */
    // static VIEW_BROADCAST_GRAB_CARD = GetAppEventID();
    // /** 更新剩余牌 */
    // static UPDATE_REMAIN_CARDS_COUNT = GetAppEventID();
    // /** 广播更新翻杠牌 */
    // static VIEW_UPDATE_FAN_GANG_PAI = GetAppEventID();
    // /** 广播更新补杠牌 */
    // static VIEW_UPDATE_BU_GANG_PAI = GetAppEventID();
    // /** 广播用户拿取补杠牌 */
    // static VIEW_GET_BU_GANG_PAI = GetAppEventID();
    // /** 广播更新炮牌 */
    // static VIEW_UPDATE_USER_PAO_CARD = GetAppEventID();
    // /** 广播下注操作 */
    // static VIEW_UPDATE_XIA_ZHU_OPTIONS = GetAppEventID();
    // /** 广播下注结果 */
    // static VIEW_UPDATE_XIA_ZHU_RESULT = GetAppEventID();
    // /** 广播补花牌 */
    // static VIEW_UPDATE_BU_HUA_PAI = GetAppEventID();
    // /** 广播特殊杠 */
    // static VIEW_UPDATE_GANG_OPERATION_RESULT = GetAppEventID();

    // /** 广播用法操作 */
    // static VIEW_USER_OPERATION = GetAppEventID();
    // /** 发送玩家操作 */
    // static SEND_PLAYER_OPERATION_PRE = GetAppEventID();
    // /** 发送玩家操作 */
    // static SEND_PLAYER_OPERATION = GetAppEventID();
    // /** 更新用户操作 */
    // static UPDATE_USER_OPERATION_RESULT = GetAppEventID();

    // /** 再来一局操作 */
    // static NEXT_GAME_OPERATION = GetAppEventID();

    // /** 玩家自己抓拍 */
    // static DRAW_MY_CARD = GetAppEventID();
    // /** 更新操作 */
    // static UPDATE_OPERATION_RESULT = GetAppEventID();
    // /** 恢复牌高亮和点击 */
    // static RESET_CARD_STATUS = GetAppEventID();
    // /** 重连分牌 */
    // static RECEIVE_DEAL_CARD = GetAppEventID();
    // /** 显示ai */
    // static VIEW_PLAYER_AI_SHOW = GetAppEventID();
    /** 玩家快捷语 */
    static VIEW_PLAYER_CHAT_SHOW = GetAppEventID();
    /** 玩家表情 */
    static VIEW_PLAYER_EMOJ_SHOW = GetAppEventID();
    // /** 清理手牌 */
    // static CLEAN_HAND_CARD = GetAppEventID();
    // /** 关闭 */
    // static CLOSE_OPRATION_INFO = GetAppEventID();
    // /** 显示隐藏匹配 */
    // static SHOW_HIDEN_MATCH_VIEW = GetAppEventID();
    // /** 清理ai */
    // static CLEAN_AI_SHOWING = GetAppEventID();
    // /** 换桌 */
    // static CHANGE_TABLE = GetAppEventID();
    /** 退出结算 */
    static EXITS_SETTLE_VIEW = GetAppEventID();
    // /** 更新玩家的准备状态 */
    // static UPDATE_READY_STATUS = GetAppEventID();
    /**熟人积分房等待再开一轮过程中，玩家在成为房主前已准备，在他变为房主后准备状态取消 */
    static PRIVATE_CACEL_READY = GetAppEventID();
    /**私人房：再来一轮操作结果 */
    static PRIVATE_PLAY_AGAIN = GetAppEventID();
    /**私人房结算 */
    static PRIVATE_SETTLE = GetAppEventID();
    /**私人房邀请 */
    static PRIVATE_INVITE = GetAppEventID();
    /** 显示游戏结算 */
    static SHOW_SETTLE_VIEW = GetAppEventID();
    // /** 同步用户操作变化 */
    // static SYN_USER_OPERATION = GetAppEventID();
    // static INIT_GAMEINFO_POS = GetAppEventID();
    // /** 显示听牌 */
    // static SHOW_TING_VIEW = GetAppEventID();
    // /** 隐藏听牌 */
    // static HIDE_TING_VIEW = GetAppEventID();
    // /** 显示提牌 */
    // static SHOW_PICK_CARD = GetAppEventID();
    // /** 隐藏提牌 */
    // static HIDE_PICK_CARD = GetAppEventID();
    // /** 显示提牌 */
    // static SHOW_BAO_CARD = GetAppEventID();
    // /** 隐藏提牌 */
    // static HIDE_BAO_CARD = GetAppEventID();
    // /** 显示隐藏余牌 */
    // static VIEW_SET_REMAIN_INFO_VISIBLE = GetAppEventID();
    // /**更新桌子位置 */
    // static VIEW_UPDATE_DESK_POS = GetAppEventID();
    /**资产刷新 */
    static USER_UPDATE_PROPERTY = GetAppEventID();

}

