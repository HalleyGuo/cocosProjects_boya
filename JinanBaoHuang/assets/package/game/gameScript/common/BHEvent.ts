/**
 * Name = BHEvent
 * URL = db://assets/package/game/core/BHEvent.ts
 * Time = Fri May 27 2022 18:54:22 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏事件定义
 */

import { AppEvent, GetAppEventID } from "../../../base/config/AppEvent";

export class BHEvent extends AppEvent {
	/**------------Socket---------- */

	//广播: 游戏 开始发牌
	static NET_RECEIVE_GAME_START_CARDS = GetAppEventID();
	//广播: 系统抢亮(无人抢庄或抢主时)
	static NET_RECEIVE_GAME_AUTO_ROB_MAIN = GetAppEventID();

	//广播: 玩家抢庄成功(提供庄家和花色信息)
	static NET_RECEIVE_GAME_DO_BANK_SUCCESS = GetAppEventID();
	//广播：玩家抢主成功
	static NET_RECEIVE_GAME_DO_ROB_MAIN_SUCCESS = GetAppEventID();
	//广播: 玩家请求了对家改主
	static NET_RECEIVE_GAME_DO_ROB_MAIN_CHANGE = GetAppEventID();
	
	/** 游戏场景播放动画 */
	static VIEW_DESK_ANI_PLAY = GetAppEventID();

	//广播:玩家扣底了
	static NET_RECEIVE_GAME_PLAYER_PLACE_BASE = GetAppEventID();
	//广播:扣底错误
	static NET_RECEIVE_GAME_PLAYER_PLACE_BASE_ERROR = GetAppEventID();
	//广播：扣王进度
	static NET_RECEIVE_GAME_CTRL_PLACE_KING = GetAppEventID();
	//广播:玩家扣王了
	static NET_RECEIVE_GAME_PLAYER_PLACE_KING = GetAppEventID();
	//广播:扣王错误
	static NET_RECEIVE_GAME_PLACE_KING_ERROR = GetAppEventID();

	//广播:提示进贡方进贡
	static NET_RECEIVE_GAME_TOAST_TRIBUTE = GetAppEventID();
	//广播:提醒吃贡方返回相同数量的牌
	static NET_RECEIVE_GAME_TOAST_TRIBUTE_RETURN = GetAppEventID();
	//广播:有玩家进贡
	static NET_RECEIVE_GAME_PLAYER_TRIBUTE = GetAppEventID();
	//广播:进贡错误
	static NET_RECEIVE_GAME_PLAYER_TRIBUTE_ERROR = GetAppEventID();
	//广播:进贡方免除暴动成功
	static NET_RECEIVE_GAME_PLAYER_RIOTRIBUTE_SUCCESS = GetAppEventID();

	//广播: 阶段信息(客户端根据阶段信息执行不同的操作 只发开始)
	static NET_RECEIVE_GAME_STATE_INFO = GetAppEventID();
	//广播：有玩家出牌了
	static NET_RECEIVE_GAME_PLAYER_OUT_CARD = GetAppEventID();
	//广播：游戏结算
	static NET_RECEIVE_GAME_CLEAR_DATA = GetAppEventID();
	//广播: 比赛规则
	static NET_RECEIVE_GAME_RULE = GetAppEventID();
	//广播：玩家不扣王
	static GAME_PALYER_NOPLACEKING = GetAppEventID();

	/*******************济南保皇新增 **********/
	//广播游戏开始
	static NET_RECEIVE_GAME_START = GetAppEventID();
	//买三结果
	static NET_RECEIVE_GAME_BUY_CARD_INFO = GetAppEventID();
	//登基开始
	static NET_RECEIVE_GAME_ASCEND_START = GetAppEventID();
	//登基信息
	static NET_RECEIVE_GAME_ASCEND_INFO = GetAppEventID();
	//重新刷牌
	static NET_RECEIVE_GAME_REFRESH_CARD       = GetAppEventID();
	//叫保开始
	static NET_RECEIVE_GAME_CHOOSE_GUARD_CARD         = GetAppEventID();
	//保牌信息
	static NET_RECEIVE_GAME_GUARD_CARD_INFO        = GetAppEventID();
	//选择保子类型
	static NET_RECEIVE_GAME_CHOOSE_GUARD_TYPE         = GetAppEventID();
	//选择保子类型
	static NET_RECEIVE_GAME_GUARD_TYPE_INFO         = GetAppEventID();
	//造反开始
	static NET_RECEIVE_GAME_CHOOSE_REBEL_TYPE         = GetAppEventID();
	//造反结果
	static NET_RECEIVE_GAME_CHOOSE_REBEL_INFO        = GetAppEventID();
	//广播现在该哪个用户出牌
	static NET_RECEIVE_GAME_USER_PLAY_START    = GetAppEventID();
	//广播玩家名次
	static NET_RECEIVE_GAME_STATUS_RANK         = GetAppEventID();
	//公共服务端信息
	static NET_RECEIVE_GAME_LUA_ERROR        = GetAppEventID();
	//服务器运行出错告知客户端
	static NET_RECEIVE_GAME_SERVER_ERROR        = GetAppEventID();
	//牌力
	static NET_RECEIVE_GAME_POKER_POWER          = GetAppEventID();
	//广播闷贡
	static NET_RECEIVE_GAME_STATUS_MEN         = GetAppEventID();
	//广播游戏结束
	static NET_RECEIVE_GAME_GAME_OVER          = GetAppEventID();
	//流局
	static NET_RECEIVE_GAME_RE_GAME            = GetAppEventID();
	
	//请求:出牌/不出
	static NET_REQ_PLAY_CARD = GetAppEventID();
	//请求:client登基/让位
	static NET_REQ_ASCEND = GetAppEventID();
	//请求:client保牌选择
	static NET_REQ_GUARD_CARD = GetAppEventID();
	//请求:client明保/暗保
	static NET_REQ_GUARD_TYPE = GetAppEventID();
	//请求:client明反/不反
	static NET_REQ_CHOOSE_REBEL = GetAppEventID();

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

	//玩家开始出牌
	static GAME_USER_PLAY_START = GetAppEventID();
	//玩家出牌了
	static GAME_PLAYER_OUT_CARDS = GetAppEventID();
	//开始结算
	static GAME_DO_OVER = GetAppEventID();
	//结算显示压手牌
	static GAME_OVER_SHOW_LEFT_CARDS = GetAppEventID();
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
	//刷新玩家角色（皇帝，保子）
	static GAME_UPDATE_USER_ROLE = GetAppEventID();
	//倍数变化
	static GAME_MULTIPLE_TIMES_CHANGE = GetAppEventID();
	//登基开始
	static GAME_ASCEND_START = GetAppEventID();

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

	//广播: 天梯分变化
	static NET_RECEIVE_LADDER_SCORE_CHANGE = GetAppEventID();
	
	//返贡结果
	static GAME_RTN_TRIBUTE_RESULT = GetAppEventID();
	//玩家出牌状态变化
	static PLAYER_OUT_CARD_STATUS_CHANGE = GetAppEventID();
}
