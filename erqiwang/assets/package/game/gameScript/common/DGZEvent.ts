/**
 * Name = DGZEvent
 * URL = db://assets/package/game/core/DGZEvent.ts
 * Time = Fri May 27 2022 18:54:22 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏事件定义
 */

import { AppEvent, GetAppEventID } from "../../../base/config/AppEvent";

export class DGZEvent extends AppEvent {
	/**------------Socket---------- */

	//广播: 游戏 开始
	static NET_RECEIVE_GAME_START = GetAppEventID();
	
	/** 游戏场景播放动画 */
	static VIEW_DESK_ANI_PLAY = GetAppEventID();

	//广播:发牌了
	static NET_RECEIVE_GAME_DEAL_CARDS = GetAppEventID();
	//广播:某人叫分回应
	static NET_RECEIVE_GAME_CALL_SCORE = GetAppEventID();
	//广播：轮到谁叫分
	static NET_RECEIVE_GAME_CALL_SCORE_START = GetAppEventID();
	//广播:叫分错误
	static NET_RECEIVE_GAME_CALL_SCORE_ERROR = GetAppEventID();
	//广播:广播庄家
	static NET_RECEIVE_GAME_BANKER = GetAppEventID();
	//广播:广播主色
	static NET_RECEIVE_GAME_MAIN_COLOR = GetAppEventID();
	//广播:广播主色错误
	static NET_RECEIVE_GAME_MAIN_COLOR_ERROR = GetAppEventID();
	//广播:开始扣底牌
	static NET_RECEIVE_GAME_PLACE_BASE_START = GetAppEventID();
	//广播:扣底牌结束
	static NET_RECEIVE_GAME_PLACE_BASE = GetAppEventID();
	//广播:广播扣底牌错误
	static NET_RECEIVE_GAME_PLACE_BASE_ERROR = GetAppEventID();
	//广播：哪个用户出牌
	static NET_RECEIVE_GAME_PLAYER_OUT_CARD_START = GetAppEventID();
	//广播：有玩家出牌了
	static NET_RECEIVE_GAME_PLAYER_OUT_CARD = GetAppEventID();
	//广播:出牌错误
	static NET_RECEIVE_GAME_PLAYER_OUT_CARD_ERROR = GetAppEventID();
	//广播:用户有主、无主情况
	static NET_RECEIVE_GAME_MAIN_CARDS_INFO = GetAppEventID();
	//广播：游戏结束
	static NET_RECEIVE_GAME_OVER = GetAppEventID();
	//广播：游戏上轮信息
	static NET_RECEIVE_LAST_TURN_INFO = GetAppEventID();

	//请求:客户端叫分
	static NET_REQ_CALL_SCORE = GetAppEventID();
	//请求:客户端确定主色
	static NET_REQ_MAIN_COLOR = GetAppEventID();
	//请求:客户端扣底牌
	static NET_REQ_PLACE_BASE = GetAppEventID();
	//请求:客户端出牌
	static NET_REQ_OUT_CARD = GetAppEventID();
	//请求:客户端请求上一轮出牌数据
	static NET_REQ_LAST_TURN_INFO = GetAppEventID();

	//请求:玩家请求下一局
	static NET_REQ_GAME_NEXT = GetAppEventID();

	/**------------DGZ VIEW---------- */

	//游戏通知控制操作：显示(*重点)
	static GAME_OPTION_SHOW = GetAppEventID();
	//游戏通知控制操作：隐藏(*重点)
	static GAME_OPTION_HIDE = GetAppEventID();
	//游戏真正开始了 收到此消息需要对牌桌做些清理操作
	static GAME_REAL_START = GetAppEventID();
	//重连时做些清理工作
	static GAME_RECONNECT_CLEAR_DESK = GetAppEventID();
	//分数更新
	static GAME_PLAYER_SCORE_UPDATE = GetAppEventID();
	//播放动画
	static GAME_PLAYING_ANI = GetAppEventID();
	//播放庄动画
	static SHOW_BANK_ANIM = GetAppEventID();
	//播放主色动画
	static SHOW_MAIN_COLOR_ANIM = GetAppEventID();

	//打开附属弹窗
	static GAME_OPEN_POPUP = GetAppEventID();
	//关闭附属弹窗
	static GAME_CLOSE_POPUP = GetAppEventID();
	//显示: 表情动画
	static GAME_USER_FACE_SHOW = GetAppEventID();
	//显示: 聊天气泡
	static GAME_USER_CHAT_SHOW = GetAppEventID();
	//玩家托管状态更新
	static GAME_USER_AI_CHANGE = GetAppEventID();

	//显示游戏场景底部信息栏
	static GAME_VIEW_BOTTOM_PANE_SHOW = GetAppEventID();
	//显示上轮出牌界面
	static GAME_VIEW_LAST_OUT_CARD_SHOW = GetAppEventID();

	//玩家进入房间
	static GAME_PLAYER_INTO = GetAppEventID();
	//玩家准备
	static GAME_PLAYER_PREPARE = GetAppEventID();
    //玩家进入
	static GAME_PLAYER_ENTER = GetAppEventID();
	//玩家退出
	static GAME_PLAYER_EXIT = GetAppEventID();
	//重置手牌
	static GAME_RESET_HAND_CARD = GetAppEventID();
	//游戏开始 需要创建牌
	static GAME_START_FAPAI = GetAppEventID();
	//游戏开始 需要创建牌
	static GAME_SET_HAND_CARD_VISIBLE = GetAppEventID();
	//游戏发牌完成 需要刷新牌(不排序)
	static GAME_FINISH_FAPAI = GetAppEventID();

	//亮主成功
	static GAME_DO_BANK_SUCCESS = GetAppEventID();
	//有人扣王了 显示中间牌
	static GAME_PLACE_SHOW_CENTER_CARD = GetAppEventID();
	//庄家叫分更新
	static GAME_BANKER_SCORE_CHANGE = GetAppEventID();
	//主牌花色更新
	static GAME_MAIN_COLOR_UPDATE = GetAppEventID();
	//手牌插入底牌
	static GAME_INSERT_BASE_CARD = GetAppEventID();

	//玩家出牌了
	static GAME_PLAYER_OUT_CARDS = GetAppEventID();
	//开始结算
	static GAME_DO_OVER = GetAppEventID();
	//关闭结算
	static GAME_DO_OVER_CLOSE = GetAppEventID();

	//结算数据
	static GAME_DO_OVER_DATA_UPDATE = GetAppEventID();

	//显示倒计时
	static GAME_VIEW_CLOCK_SHOW = GetAppEventID();
	//关闭定时器
	static GAME_VIEW_CLOCK_HIDE = GetAppEventID();
	//刷新底部按钮显示
	static GAME_VIEW_BOTTOM_UPDATE = GetAppEventID();

	//玩家提示出牌
	static GAME_PLAY_TIPS = GetAppEventID();

	//游戏操作提示
	static GAME_OPT_TIPS_SHOW = GetAppEventID();
	//游戏提示隐藏
	static GAME_OPT_TIPS_HIDE = GetAppEventID();
	//游戏玩家操作显示
	static GAME_PLAYER_OPT_TIPS_SHOW = GetAppEventID();
	//游戏玩家操作隐藏
	static GAME_PLAYER_OPT_TIPS_HIDE = GetAppEventID();

	//预加载牌的图片资源
	static GAME_PRELOAD_CARD = GetAppEventID();

	//亮主所显示牌
	static GAME_LIANGZHU_CARD = GetAppEventID();
	//移除亮主所显示牌
	static GAME_REMOVE_LIANGZHU_CARD = GetAppEventID();
	//显示级牌花色
	static GAME_TIMEPANEL_MAINCARD = GetAppEventID();
	//排序刷新手牌
	static GAME_SORT_HAND_CARD = GetAppEventID();
	//出牌时刷新手牌
	static GAME_REFRESH_HAND_CARDS = GetAppEventID();

	//刷新手牌为未选中状态
	static GAME_UPDATE_HAND_NOT_CHOOSE = GetAppEventID();

	//清除准备手势
	static GAME_CLEAR_PREPARE = GetAppEventID();
	//隐藏玩家叫分节点
	static GAME_HIDE_PLAYER_CALL_SCORE = GetAppEventID();
	//显示玩家叫分
	static GAME_SHOW_PLAYER_CALL_SCORE = GetAppEventID();
	//清理出的牌
	static GAME_CLEAR_OUTCARD = GetAppEventID();
	//清理展示牌
	static GAME_CLEAR_SHOWCARD = GetAppEventID();
	//更新手牌是否可选
	static GAME_UPDATE_HAND_CAN_CLICK = GetAppEventID();
	//刷新刷分数与抓分牌
	static GAME_CLEAR_SCORE = GetAppEventID();
	//刷新刷级牌和庄家显示
	static GAME_UPDATE_BANKER = GetAppEventID();
	//显示改主牌
	static GAME_GAIZHU_CARD = GetAppEventID();
	//初始化牌桌
	static GAME_INIT_DESK = GetAppEventID();

	//通知手牌记录有更新
	static GAME_TOAST_HANDCARD_RECORD = GetAppEventID();

	//手牌发牌列表
	static GAME_DEAL_HANDCARD_MAP = GetAppEventID();
	//保存出牌对象记录
	static GAME_SAVE_HANDCARD_OUT_RECORD = GetAppEventID();

	//通知倒计时有更新
	static GAME_TOAST_CLOCK_UPDATE = GetAppEventID();
	//通知倒计时停止了
	static GAME_TOAST_CLOCK_STOP = GetAppEventID();
	//对家扣.改动效
	static GAME_OTHER_OPT = GetAppEventID();
	//刷新玩家操作提示位置
	static GAME_UPDATE_OPT_TIP_POS = GetAppEventID();

	//广播: 天梯分变化
	static NET_RECEIVE_LADDER_SCORE_CHANGE = GetAppEventID();
	//游戏结算扣抵情况
	static GAME_KOUDI_STATUS = GetAppEventID();
    //显示庄标志
	static SHOW_BANK_ICON = GetAppEventID();
    //显示主牌信息
	static GAME_SHOW_MAIN_CARD_INFO = GetAppEventID();
}
