/**
 * Name = GJEvent
 * URL = db://assets/package/game/core/GJEvent.ts
 * Time = Fri May 27 2022 18:54:22 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏事件定义
 */

import { AppEvent, GetAppEventID } from "../../../base/config/AppEvent";

export class GJEvent extends AppEvent {
    /**------------丹东红十---------- */
    static TEST = GetAppEventID();
    //广播: 游戏阶段信息
    static NET_RECEIVE_GAME_START_STAGE_INFO = GetAppEventID();
    //广播: 游戏数据
    static NET_RECEIVE_GAME_SYNC_DATA = GetAppEventID();
    //广播: 手牌数据
    static NET_RECEIVE_GAME_SYNC_CARDS = GetAppEventID();
    //广播: 游戏开始
    static NET_RECEIVE_GAME_START = GetAppEventID();
    //广播: 游戏结束
    static NET_RECEIVE_GAME_OVER = GetAppEventID();
    //广播: 开始发牌
    static NET_RECEIVE_GAME_DEAL_CARD_INFO = GetAppEventID();
    //广播: 通知client翻牌
    static NET_RECEIVE_GAME_TURN_OVER_CARD = GetAppEventID();
    //广播: 无效操作
    static NET_RECEIVE_GAME_INVALID_OPERATION = GetAppEventID();
    //广播: 出牌错误
    static NET_RECEIVE_GAME_OUT_CARD_ERROR = GetAppEventID();
    //广播: 用户出牌
    static NET_RECEIVE_GAME_USER_OUT_CARD = GetAppEventID();
    //广播: 广播用户进行了什么操作
    static NET_RECEIVE_GAME_TAKE_OPERATION = GetAppEventID();
    //广播: 广播某玩家叫X块
    static NET_RECEIVE_GAME_CALL_STONE = GetAppEventID();
    //广播: 广播弃牌
    static NET_RECEIVE_GAME_DISCARD = GetAppEventID();
    //广播: 广播一局游戏结束
    static NET_RECEIVE_GAME_SETTLE = GetAppEventID();
	//广播: 通知等待其他人操作
	static NET_RECEIVE_WAIT_OTHER_OP = GetAppEventID()
	//广播: 开局广播拢牌
	static NET_RECEIVE_LONG = GetAppEventID()
	//广播: 通知玩家可以叫暴
	static NET_RECEIVE_WAIT_JIAO_BAO = GetAppEventID()
	//广播: 广播玩家叫暴的选择
	static NET_RECEIVE_USER_JIAO_BAO = GetAppEventID()
	//广播: 叫暴错误
	static NET_RECEIVE_USER_JIAO_BAO_ERROR = GetAppEventID()
	//广播: 叫暴能出的牌
	static NET_RECEIVE_JIAO_BAO_CAN_OUT_CARD = GetAppEventID()
	//广播: 等待玩家叫暴
	static NET_RECEIVE_WAIT_OTHER_JIAO_BAO = GetAppEventID()


	/**------------Socket---------- */
	//广播: 游戏 开始发牌
	/** 游戏场景播放动画 */
	static VIEW_DESK_ANI_PLAY = GetAppEventID();
	//请求:出牌/不出
	static NET_REQ_PLAY_CARD = GetAppEventID();
	//请求:用户执行操作
	static NET_REQ_TAKE_OPERATION = GetAppEventID();
	//请求:用户选择叫暴
	static NET_REQ_JIAO_BAO = GetAppEventID();

	//请求:玩家请求下一局
	static NET_REQ_GAME_NEXT = GetAppEventID();

	/**------------GJ VIEW---------- */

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

	//打开附属弹窗
	static GAME_OPEN_POPUP = GetAppEventID();
	//关闭附属弹窗
	static GAME_CLOSE_POPUP = GetAppEventID();
	//显示: 表情动画
	static GAME_USER_FACE_SHOW = GetAppEventID();
	//显示: 聊天气泡
	static GAME_USER_CHAT_SHOW = GetAppEventID();
	//显示: 玩家状态信息
	static GAME_USER_STATE_TXT_SHOW = GetAppEventID();
	//玩家托管状态更新
	static GAME_USER_AI_CHANGE = GetAppEventID();

	//显示游戏场景底部信息栏
	static GAME_VIEW_BOTTOM_PANE_SHOW = GetAppEventID();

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
	//游戏发牌完成 需要刷新牌(不排序)
	static GAME_FINISH_FAPAI = GetAppEventID();

	//亮主成功
	static GAME_DO_BANK_SUCCESS = GetAppEventID();
	//我扣王了
	static GAME_DO_PLACE_KING_MYSELF = GetAppEventID();
	//有人扣王了 显示中间牌
	static GAME_PLACE_SHOW_CENTER_CARD = GetAppEventID();

    //玩家手牌排序变化
    static GAME_HAND_CARD_SORT_CHANGE = GetAppEventID();

    //玩家手牌信息
	static GAME_USER_PLAY_CARD_INFO = GetAppEventID();
	//玩家开始出牌
	static GAME_USER_PLAY_START = GetAppEventID();
	//玩家出牌了
	static GAME_PLAYER_OUT_CARD = GetAppEventID();
    //游戏结束
    static GAME_OVER = GetAppEventID();
	//开始结算
	static GAME_DO_OVER = GetAppEventID();
	//关闭结算
	static GAME_DO_OVER_CLOSE = GetAppEventID();
	//玩家旁观
	static GAME_PLAYER_PANGGUAN = GetAppEventID();
	//玩家立棍状态
	static GAME_PLAYER_LIGUN_STATUS = GetAppEventID();

	//结算数据
	static GAME_DO_OVER_DATA_UPDATE = GetAppEventID();

    static GAME_OVER_SHOW_HAND_CARDS = GetAppEventID();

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
	//游戏重连成功
	static GAME_RECONNECT_SUCCESS = GetAppEventID();

	//清除准备手势
	static GAME_CLEAR_PREPARE = GetAppEventID();
	//清理出的牌
	static GAME_CLEAR_OUTCARD = GetAppEventID();
	//清理展示牌
	static GAME_CLEAR_SHOWCARD = GetAppEventID();
	//更新手牌是否可选
	static GAME_UPDATE_HAND_ISCLICK = GetAppEventID();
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
	
	//显示出牌着火
	static GAME_SHOW_OUT_CARD_FIRE = GetAppEventID();
	//删除出牌着火
	static GAME_REMOVE_OUT_CARD_FIRE = GetAppEventID();
	
	//显示出牌着火
	static GAME_SHAO_STATUS_CHANGE = GetAppEventID();
	//删除出牌着火
	static GAME_SHAO_CHOOSE = GetAppEventID();
	
	//显示出牌着火
	static GAME_REVO_RESULT = GetAppEventID();
	
	//剩余牌变化
	static GAME_LEFT_CARD_NUM_CHANGE = GetAppEventID();
	
	//翻牌
	static GAME_TURN_OVER_CARD = GetAppEventID();
	
	//无效操作
	static GAME_INVALID_OPERATION = GetAppEventID();
	
	//执行操作
	static GAME_PLAYER_TAKE_OPERATION = GetAppEventID();
	
	//出牌错误
	static GAME_OUT_CARD_ERROR = GetAppEventID();
    //弃牌
    static GAME_DISCARD = GetAppEventID();

	//广播: 天梯分变化
	static NET_RECEIVE_LADDER_SCORE_CHANGE = GetAppEventID();
	
	//返贡结果
	static GAME_RTN_TRIBUTE_RESULT = GetAppEventID();
	//玩家出牌状态变化
	static PLAYER_OUT_CARD_STATUS_CHANGE = GetAppEventID();
    //玩家操作状态变化
	static PLAYER_OPERATION_STATUS_CHANGE = GetAppEventID();
    //玩家操作状态清空
	static PLAYER_OPERATION_STATUS_CLEAR = GetAppEventID();
    //显示定庄动画
	static SHOW_BANK_ANIM = GetAppEventID();
    //显示庄标志
	static SHOW_BANK_ICON = GetAppEventID();
    //显示叫暴标志
	static SHOW_JIAO_BAO_ICON = GetAppEventID();

    static GAME_UPDATE_VIEW_RANK = GetAppEventID();
    /**切换牌字体显示 */
    static GAME_SWITCH_CARD_WORD_IMAGE = GetAppEventID();
    //显示牌移动动画
	static SHOW_CARD_MOVE_ANIM = GetAppEventID();
}
