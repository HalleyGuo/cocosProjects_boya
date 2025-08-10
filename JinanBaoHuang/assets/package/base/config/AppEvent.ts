/** 
 * Name = AppEvent
 * URL = db://assets/config/AppEvent.ts
 * Time = Sat Apr 02 2022 17:47:24 GMT+0800 (中国标准时间)
 * Author = xueya
 * 事件定义
 */
//全局唯一
let AppEventID = 0

const key = "JINANBAOHUANG"
/** 获取一个新的事件ID */
export const GetAppEventID = function (): string {
    AppEventID = AppEventID + 1
    return (key + "_" + AppEventID.toString())
}

/** 系统事件配置 */
export class AppEvent {
    /**网络连接错误 */
    static NET_CONNECT_ERROR = GetAppEventID();
    /** ** --------系统事件------------ */
    /** 屏幕切换事件 */
    static SYS_DESIGN_RESOLUTION_SIZE = GetAppEventID();
    /** 程序生命周期(场景模块的过度) */
    static SYS_APP_LIFE = GetAppEventID();
    /** app冷、热启动通知 */
    static SYS_APP_START = GetAppEventID();
    /** 前后台事件 */
    static SYS_SHOW_OR_HIDE = GetAppEventID();
    /** 网络名称改变 */
    static SYS_NET_CHANGE_NAME = GetAppEventID();
    /** 网络状态改变*/
    static SYS_NET_CHANGE_STATE = GetAppEventID();
    /** 网络连接失败 */
    static SYS_NET_CONNECT_FAIL = GetAppEventID();
    /** 窗口适配*/
    static SYS_WINDOW_ADAPTIVE = GetAppEventID();
    /** 窗口尺寸改变*/
    static SYS_WINDOW_CHANGE = GetAppEventID();
    /** 本地资源加载 */
    static SYS_RELOADD_LOCAL = GetAppEventID();
    /** 远端资源加载 */
    static SYS_RELOADD_REMOTE = GetAppEventID();
    /** 清理资源记录 */
    static SYS_RELOADD_RECORD_REMOVE = GetAppEventID();
    /** 微信屏幕旋转事件 */
    static DEVICE_ORIENTATION_CHANGE = GetAppEventID();
    /** 通知更新屏幕相关信息 */
    static UPDATE_ORIENTATION_INFO = GetAppEventID();
    /** 通知隐私弹框初始化结束 */
    static PRIVACY_DIALOG_INIT_END = GetAppEventID();


    /** 播放上次播放的音乐 */
    static SYS_PLAY_MUSIC_LAST = GetAppEventID();
    /** 播放音乐 */
    static SYS_PLAY_MUSIC = GetAppEventID();
    /** 播放音效 */
    static SYS_PLAY_EFFECT = GetAppEventID();
    /** 停止播放音乐 */
    static SYS_STOP_PLAY_MUSIC = GetAppEventID();
    /** 停止播放音效 */
    static SYS_STOP_PLAY_EFFECT = GetAppEventID();
    /**检查背景音乐是否在播放，否则恢复 */
    static SYS_CHECK_PLAY_MUSIC = GetAppEventID();
    /**通知登录页面开始连接网络 */
    static SYS_START_CONNECT = GetAppEventID();
    /** 提示弹窗 */
    static SYS_POPUP_WINDOW = GetAppEventID();
    /** 网络loading：显示 */
    static SYS_SHOW_NETLOADING = GetAppEventID();
    /** 网络loading：关闭 */
    static SYS_CLOSE_NETLOADING = GetAppEventID();
    /** 吐司提示 */
    static SYS_TOAST_TIP = GetAppEventID();
    /** 关闭吐司提示 */
    static SYS_CLOSE_TOAST_TIP = GetAppEventID();
    /** 播放动画 */
    static SYS_ANI_PLAY = GetAppEventID();
    /** 停止播放动画 */
    static SYS_ANI_STOP = GetAppEventID();
    /**激励视频状态 */
    static SYS_REWARD_VEDIO_STATUS = GetAppEventID();

    /** 更新协议解析 */
    static SYS_UPDATE_PROTOBUF = GetAppEventID();
    /** 更新命令绑定映射 */
    static SYS_UPDATE_CMDMAPPING = GetAppEventID();
    /** 更新心跳间隔 */
    static SYS_UPDATE_HEART_TIME = GetAppEventID();
    /** 通知:红点刷新 */
    static NOTIFY_UPDATE_RED_DOT = GetAppEventID();
    /** 通知:倒计时刷新 */
    static NOTIFY_UPDATE_COUNTDOWN = GetAppEventID();
    /** 通知:私人房聊天消息变化 */
    static NOTIFY_PRIVATE_CHATMSG_STATUS = GetAppEventID();
    /** 广场红点刷新 */
    static UPDATE_SQUARE_REDDOT = GetAppEventID();
    /** 通知:菜单刷新 */
    static NOTIFY_UPDATE_MENUS = GetAppEventID();
    /** 分包加载进度显示 */
    static SYS_PACKAGE_LOAD_SHOW = GetAppEventID();
    /** 开始加载分包 */
    static SYS_PACKAGE_LOAD = GetAppEventID();
    /** 添加一个分包加载任务 */
    static SYS_PACKAGE_LOAD_TASK_ADD = GetAppEventID();
    /** 分包加载任务取消 */
    static SYS_PACKAGE_LOAD_TASK_CANCLE = GetAppEventID();
    /** 分包加载取消确认了 */
    static SYS_PACKAGE_LOAD_TASK_CANCLE_SURE = GetAppEventID();
    /** 显示公共弹窗 */
    static SHOW_COMMON_DIALOG = GetAppEventID();
    /** 隐藏公共弹窗 */
    static HIDE_COMMON_DIALOG = GetAppEventID();

    /** 关闭了恭喜获得弹窗 */
    static CLOSE_GXHD_DIALOG = GetAppEventID();

    /** 系统信息显示刷新 */
    static SYS_INFO_REFRESH = GetAppEventID();
    /** 切换环境 */
    static SYS_CHANGE_EVN = GetAppEventID();
    
    /** 请求客服反馈配置 */
    static NET_REQ_CUSTOMER_CONFIG = GetAppEventID();
    /** 客服反馈配置返回 */
    static NET_FORWARD_CUSTOMER_CONFIG = GetAppEventID();
    /** 房间互动道具配置 */
    static NET_INTERACTIVE_PROP_CONFIG = GetAppEventID();
    /** 房间互动道具配置更新 */
    static UPDATE_INTERACTIVE_PROP_CONFIG = GetAppEventID();
    /** 使用房间互动道具 */
    static NET_INTERACTIVE_PROP_USE = GetAppEventID();

    /** 商城开关更新 */
    static EVENT_SHOP_SWITCH = GetAppEventID();

    /**------------数据上报----------  */
    /** 更新数据上报的基础信息 */
    static REPORT_UPDATE_LOGGER_REPORT_INFO = GetAppEventID();
    /** 客户端日志上报 */
    static REPORT_CLIENT_LOG = GetAppEventID();
    /** 客户端点击上报 */
    static REPORT_CLIENT_CLICK = GetAppEventID();
    /** 客户端点击事件上报返回 */
    static REPORT_RESP_CLIENT_CLICK = GetAppEventID();
    /** 上报热云 */
    static REPORT_LIBS_REYUN = GetAppEventID();
    /** 支付订单上报 */
    static NET_REQ_REPORT_PAY_ORDER = GetAppEventID();
    /** 支付订单回调 */
    static NET_FORWARD_REPORT_PAY_ORDER = GetAppEventID();
    /** 腾讯广告上报 */
    static NET_REQ_REPORT_TX_GD = GetAppEventID();
    /** 腾讯广告SDK上报 */
    static NET_REQ_REPORT_TX_GD_SDK = GetAppEventID();
    static EVENT_SET_SDK_OPENID = GetAppEventID();
    /** 上报点击事件 */
    static REPORT_CLICK_EVENT = GetAppEventID();

    /**-----------VIEW相关----------- */
    /** 重置登录状态 */
    static VIEW_RESET_LOGIN_STATUS = GetAppEventID();
    /** 播放动画 */
    static VIEW_PLAY_ANI = GetAppEventID();
    /** 切换场景 */
    static VIEW_SCENE_TO_CHANGE = GetAppEventID();
    /** 设置当前主场景标志 */
    static VIEW_UI_MAIN_UPDATE = GetAppEventID();
    /** 回滚当前主场景标志 */
    static VIEW_UI_MAIN_ROLLBACK = GetAppEventID();

    /** 打开界面 */
    static VIEW_UI_OPEN = GetAppEventID();
    /** 关闭界面 */
    static VIEW_UI_CLOSE = GetAppEventID();
    /** 继承于LayUI的界面被打开了 */
    static VIEW_UI_OPENED = GetAppEventID();
    /** 继承于LayUI的界面被关闭了 */
    static VIEW_UI_CLOSED = GetAppEventID();
    /** 跳转界面 */
    static VIEW_UI_JUMP = GetAppEventID();
    /** 添加3D界面 */
    static VIEW_UI_3D_ADD = GetAppEventID();
    /** 移除3D界面 */
    static VIEW_UI_3D_REMOVE = GetAppEventID();

    /** 获取场景光照数据 */
    static VIEW_GET_LIGHT_DATA = GetAppEventID();
    /** 获取场景光照数据 */
    static VIEW_GET_LIGHT_DATA_RESP = GetAppEventID();
    /** 设置场景光照数据 */
    static VIEW_SET_LIGHT_DATA = GetAppEventID();
    /** 截屏保存到相册 */
    static VIEW_SCREENSHOT_TO_ALBUM = GetAppEventID();
    /**-----------大厅相关----------- */
    /** 显示大厅界面 */
    static HALL_GOTO_SHOW = GetAppEventID();

    /** 大厅显示完成后需要做的操作 */
    static HALL_TODO_SHOW = GetAppEventID();
    /** 快速开始 */
    static HALL_QUICK_START = GetAppEventID();
;
    /** 常规进入游戏房间 */
    static HALL_INTO_GAME = GetAppEventID();
    //大厅游戏配置有更新
    static HALL_UPDATE_GAME_CONFIG = GetAppEventID();
    //大厅实时在线人数更新
    static HALL_UPDATE_GAME_ONLINE_PERSON = GetAppEventID();
    //大厅场次人数更新
    static HALL_UPDATE_GAME_LEVEL_PERSON = GetAppEventID();
    //大厅游戏场次信息更新
    static HALL_UPDATE_GAME_LEVEL_TAB = GetAppEventID();
    //大厅模块交互事件
    static HALL_UPDATE_NOTIFY = GetAppEventID();

    //大厅自动领取救济金
    static HALL_RECEIVE_BANKRUP_MONEY = GetAppEventID();
    /**大厅好友排行榜关闭时通知大厅刷新好友列表 */
    static NOTIFY_UPDATE_HALL_FRIENDLIST = GetAppEventID();

    /**-----------登录相关----------- */
    /**登录成功 */
    static APP_LOGIN_SUCCESS = GetAppEventID();
    /** 显示登录界面 */
    static LOGIN_GOTO_SHOW = GetAppEventID();
    /** 给登录界面传参 */
    static LOGIN_SEND_SHOW = GetAppEventID();
    /** 平台返回=登录失败 */
    static LOGIN_PLATFORM_FAIL = GetAppEventID();
    /** 平台返回=获取用户信息成功 */
    static LOGIN_PLATFORM_SUCCESS = GetAppEventID();
    /** 授权按钮创建成功 */
    static PLATFORM_AUTHSETTING_UPDATE = GetAppEventID();
    /** 登录状态改变 */
    static LOGIN_STATE_CHANGE = GetAppEventID();
    /**登录失败打开客服 */
    static LOGIN_OPEN_KEFU = GetAppEventID();

    /** 凭据信息有更新(Access_token 和 openid) */
    static LOGIN_WX_ACCESS_UPDATE = GetAppEventID();
    /** 隐私政策同意状态有更新 */
    static LOGIN_AGREE_PRIVATE = GetAppEventID();

    /**------------Game 待修改 游戏独有事件不要往里加---------- */
    /** 请求重连 */
    static ROOM_REQ_RECONNECT = GetAppEventID();
    /** 显示游戏界面 */
    static GAME_GOTO_SHOW = GetAppEventID();
    /** 游戏房间界面再次加载 */
    static ROOM_VIEW_ONLOAD = GetAppEventID();
    /** 重连时预加载资源 */
    static GAME_RECONNECT_RESLOAD = GetAppEventID();

    /** 退出游戏界面 */
    static GAME_GOTO_EXIT = GetAppEventID();

    //游戏升降场变化
    static GAME_ROOM_LEVEL_CHANGE = GetAppEventID();
    //游戏升场
    static GAME_ROOM_LEVEL_UP = GetAppEventID();
    //降场支付
    static GAME_ROOM_LEVEL_DOWN_RECHANGE = GetAppEventID();

    //刷新破产反馈小红点
    static GAME_ROOM_BANKUP_REDDOT_REFRESH = GetAppEventID();
    /** 游戏房间状态改变 */
    static GAME_ROOM_STATE_CHANGE = GetAppEventID();
    /** 退出房间成功 */
    static GAME_LOGOUT = GetAppEventID();
    /** 刷新连打信息 */
    static GAME_REFRESH_CON_INFO = GetAppEventID();

    /**------------用户相关----------  */
    /** 用户资产有更新 */
    static USER_UPDATE_PROPERTY = GetAppEventID();
    /** 用户信息有更新 */
    static USER_UPDATE_INFO = GetAppEventID();
    /** 用户等级体系有更新 */
    static USER_UPDATE_LEVEL = GetAppEventID();
    /** 用户道具有更新 */
    static USER_UPDATE_PROPS = GetAppEventID();
    /** 用户玩局记录有更新 */
    static USER_UPDATE_GAMERECORD = GetAppEventID();
    /**------------推荐弹窗相关----------*/
    /** 请求推荐弹窗(*核心) */
    static RECOMMEND_POP_GET = GetAppEventID();
    /** 请求推荐弹窗配置返回 */
    static NET_CMD_RESP_POP_ADVERTISE = GetAppEventID();
    /** 设置关闭所有推荐弹窗的回调 */
    static RECOMMEND_POP_SET_CALLBACK = GetAppEventID();
    /** 设置无推荐弹窗时的吐司 */
    static RECOMMEND_POP_SET_NO_TIP = GetAppEventID();
    /** 打开队列弹窗界面 */
    static RECOMMEND_POP_OPEN_VIEW = GetAppEventID();
    /** 清除弹窗队列 */
    static RECOMMEND_POP_CLEAN_QUENE = GetAppEventID();

    /** 弹窗操作结束 */
    static RECOMMEND_POP_FINISH = GetAppEventID();

    /**------------活动相关----------  */

    //更新活动配置
    static ACTIVITY_UPDATE_CONFIG = GetAppEventID();
    //新手活动道具有更新
    static ACTIVITY_UPDATE_NEW_PLAYER_GIFT = GetAppEventID();
    /** 限时礼包有更新 */
    static ACTIVITY_UPDATE_HOLIDAYSGIFTPACKAGE = GetAppEventID();
    /** 通知破产成功 */
    static ACTIVITY_BANKUP_BACK = GetAppEventID();
    //商品列表数据有更新
    static ACTIVITY_GOODSLIST_UPDATE = GetAppEventID();
    /** 约局有奖有更新 */
    static ACTIVITY_UPDATE_RESERVE_POKER = GetAppEventID();

    /**------------第三方----------  */
    /** 即将发起支付 */
    static OTHER_PAY_WILL = GetAppEventID();
    /** 支付结果 */
    static OTHER_PAY_RESULT = GetAppEventID();

    /** 分享指定好友结果 */
    static OTHER_SHTRE_FRIEND_RESULT = GetAppEventID();
    /**----------Socket命令关键字--- */
    /**重连超时 */
    static NET_RECONNECT_TIMEOUT = GetAppEventID();
    /**重连超时弹窗 */
    static NET_RECONNECT_TIMEOUT_DIALOG = GetAppEventID();
    /**检查网络连接状态 */
    static NET_CHECK_NET_STATUS = GetAppEventID();
    //开启连接
    static NET_START_CONNECT = GetAppEventID();
    //开启心跳
    static NET_HEART_BEAT_ONLOADING = GetAppEventID();
    //发送数据
    static NET_SEND_MSG = GetAppEventID();
    //接收到大厅事件
    static NET_RECEIVE_MSG_PHP = GetAppEventID();
    //接收到新大厅事件
    static NET_RECEIVE_MSG_PHPNEW = GetAppEventID();
    //接收到大厅登录成功
    static NET_RECEIVE_LOGIN_SUCCESS = GetAppEventID();
    /**通知登录失败 */
    static NET_RECEIVE_LOGIN_FAIL = GetAppEventID();
    /**请求php接口超时 */
    static NET_REQ_PHP_TIMEOUT = GetAppEventID();
    //接收到用户异地登录
    static NET_RECEIVE_MULTI_DEVICE_LOGIN = GetAppEventID();
    /**服务器踢人 */
    static NET_RECEIVE_SERVER_KICK_OUT = GetAppEventID();
    /**php踢人 */
    static NET_RECEIVE_PHP_KICK_OUT = GetAppEventID();
    //保持会话
    static NET_RECEIVE_KEEP_ALIVE = GetAppEventID();
    //请求php某个游戏的信息
    static NET_REQ_GAME_PLAY_INFO = GetAppEventID();
    //php返回某个游戏的信息
    static NET_RECEIVE_GAME_PLAY_INFO = GetAppEventID();
    //php推送消息
    static NET_RECEIVE_PHP_PUSH_MSG = GetAppEventID();
    //广播:server返回用户VIP详细信息
    static NET_RECEIVE_PHP_SERVER_USER_VIP_INFO = GetAppEventID();
    //广播支付银币
    static NET_RECEIVE_PHP_PUSH_PAY_MONEY = GetAppEventID();
    /** 广播使用道具 */
    static NET_BROAD_USE_PROPS = GetAppEventID();

    //开启登录
    static NET_GOTO_START_LOGIN = GetAppEventID();
    //登录返回
    static NET_FORWARD_USER_LOGIN_CORE = GetAppEventID();
    //请求游客登录
    static NET_REQ_USER_LOGIN_YOUKE = GetAppEventID();
    //游客登录返回
    static NET_FORWARD_USER_LOGIN_YOUKE = GetAppEventID();

    //请求登录初始化
    static NET_REQ_USER_LOGIN_CORE_INIT = GetAppEventID();
    //登录初始化返回
    static NET_FORWARD_USER_LOGIN_CORE_INIT = GetAppEventID();

    //请求更新用户信息
    static NET_REQ_SET_USERINFO = GetAppEventID();
    //更新用户信息返回
    static NET_FORWARD_SET_USERINFO = GetAppEventID();
    //请求经验等级配置
    static NET_REQ_LEVEL_MODEL_CONFIG = GetAppEventID();
    //经验等级配置返回
    static NET_FORWARD_LEVEL_MODEL_CONFIG = GetAppEventID();
    //请求自己的道具信息
    static NET_REQ_PROPS_INFO = GetAppEventID();
    //自己的道具信息返回
    static NET_FORWARD_PROPS_INFO = GetAppEventID();
    //道具配置下载完成
    static NET_GET_PROPS_CONF = GetAppEventID();

    //请求大厅游戏位配置
    static NET_REQ_HALL_GAME_CONFIG = GetAppEventID();
    //大厅游戏位配置返回
    static NET_FORWARD_HALL_GAME_CONFIG = GetAppEventID();
    //大厅游戏位排序配置返回
    static NET_FORWARD_HALL_GAME_CONFIG_SORT = GetAppEventID();
    //请求快速开始配置
    static NET_REQ_HALL_QUICK_START_CONFIG = GetAppEventID();
    //快速开始配置返回
    static NET_FORWARD_HALL_QUICK_START_CONFIG = GetAppEventID();

    //请求游戏在线人数
    static NET_REQ_ONLINE_PERSON = GetAppEventID();
    //游戏在线人数返回
    static NET_FORWARD_ONLINE_PERSON = GetAppEventID();
    //请求子游戏场次中的房间列表
    static NET_REQ_GAME_LEVEL_ROOM_TAB = GetAppEventID();
    //子游戏场次中的房间列表排序返回
    static NET_FORWARD_GAME_LEVEL_ROOM_TAB = GetAppEventID();
    static NET_RESQ_HALL_SQUARE = GetAppEventID();
    static NOTIFY_HALL_SQUARE = GetAppEventID();
    //请求子游戏场次中人数
    static NET_REQ_GAME_LEVEL_PERSON_COUNT = GetAppEventID();
    //子游戏场次中人数返回
    static NET_FORWARD_GAME_LEVEL_PERSON_COUNT = GetAppEventID();

    //上报子游戏版本号
    static NET_REQ_REPORT_GAME_VERSION = GetAppEventID();
    //子游戏版本号返回
    static NET_FORWARD_REPORT_GAME_VERSION = GetAppEventID();

    //请求游戏房间登录（一键/重连）
    static NET_REQ_ROOM_LOGIN = GetAppEventID();
    /** 请求进房间超时 */
    static NET_CHECK_OUT_TIME_ROOM_JOIN = GetAppEventID();
    /** 停止检测进房间超时 */
    static NET_STOP_CHECK_OUT_TIME_ROOM_JOIN = GetAppEventID();

    /*********************礼包与活动*********************/
    //获取破产数据信息
    static NET_REQ_BANKRUPT_CONFIG = GetAppEventID();
    //接收到破产信息返回
    static NET_RESP_BANKRUPT_CONFIG = GetAppEventID();

    //请求新版破产礼包配置
    static NET_REQ_BANKRUPT_GIFT_CONF = GetAppEventID();
    //新版破产礼包配置返回
    static NET_RESP_BANKRUPT_GIFT_CONF = GetAppEventID();

    //请求破产反馈
    static NET_REQ_BANKRUPT_FEEDBACK = GetAppEventID();
    //破产反馈返回
    static NET_RESP_BANKRUPT_FEEDBACK = GetAppEventID();
    static NET_REQ_CONFIG = GetAppEventID();
    //请求商品列表/详情信息
    static NET_REQ_GOODS_INFO = GetAppEventID();
    //商品信息返回
    static NET_FORWARD_GOODS_INFO = GetAppEventID();

    //请求新手活动信息
    static NET_REQ_NEW_PLAYER_CONFIG = GetAppEventID();
    //新手活动信息返回
    static NET_FORWARD_NEW_PLAYER_CONFIG = GetAppEventID();
    //请求新用户领取邀请奖励列表
    static NET_REQ_NEW_PLAYER_GIFT_LIST = GetAppEventID();
    //新用户领取邀请奖励列表返回
    static NET_FORWARD_NEW_PLAYER_GIFT_LIST = GetAppEventID();
    //请求新手奖励/邀请奖励
    static NET_REQ_NEW_PLAYER_REWARD = GetAppEventID();
    //新手奖励/邀请奖励返回
    static NET_FORWARD_NEW_PLAYER_REWARD = GetAppEventID();
    //请求限时折扣
    static NET_REQ_HOLIDAYS_GIFTPACKAGE = GetAppEventID();
    //限时折扣礼包返回
    static NET_FORWARD_HOLIDAYS_GIFTPACKAGE = GetAppEventID();
    //订单创建返回
    static NET_FORWARD_PAYMENT_ORDER = GetAppEventID();
    /**下单超时 */
    static NET_FORWARD_PAYMENT_ORDER_TIMEOUT = GetAppEventID();
    //请求约局有奖配置
    static NET_REQ_GIFT_RESERVE_POKER = GetAppEventID();
    //约局有奖配置返回
    static NET_FORWARD_GIFT_RESERVE_POKER = GetAppEventID();
    //请求约局有奖奖励
    static NET_REQ_GIFT_RESERVE_POKER_REWARD = GetAppEventID();
    //约局有奖奖励返回
    static NET_FORWARD_GIFT_RESERVE_POKER_REWARD = GetAppEventID();

    //获取银币大派送配置
    static NET_REQ_GIFT_LARGE_DELIVERY_CONFIG = GetAppEventID();
    //获取银币大派送配置返回
    static NET_FORWARD_GIFT_LARGE_DELIVERY_CONFIG = GetAppEventID();
    //获取银币大派送配置更新
    static UPDATE_GIFT_LARGE_DELIVERY_CONFIG = GetAppEventID();
    //获取银币大派送奖励
    static NET_REQ_GIFT_LARGE_DELIVERY_REWARD = GetAppEventID();
    //获取银币大派送奖励返回
    static NET_FORWARD_GIFT_LARGE_DELIVERY_REWARD = GetAppEventID();
    //获取银币大派送邀请列表
    static NET_REQ_GIFT_LARGE_DELIVERY_LIST = GetAppEventID();
    //获取银币大派送邀请列表返回
    static NET_FORWARD_GIFT_LARGE_DELIVERY_LIST = GetAppEventID();
    //获取银币大派送邀请列表更新
    static UPDATE_GIFT_LARGE_DELIVERY_LIST = GetAppEventID();

    //获取福利中心配置更新
    static UPDATE_WELFARE_CENTER_CONFIG = GetAppEventID();



    //请求新游体验礼包配置
    static NET_REQ_GIFT_VISITOR = GetAppEventID();
    //新游体验配置返回
    static NET_FORWARD_GIFT_VISITOR = GetAppEventID();
    //请求新游体验奖励
    static NET_REQ_GIFT_VISITOR_REWARD = GetAppEventID();
    //新游体验奖励返回
    static NET_FORWARD_GIFT_VISITOR_REWARD = GetAppEventID();
    /** 新游体验有更新 */
    static ACTIVITY_UPDATE_VISITOR = GetAppEventID();
    /** 新游体验完成任务 */
    static NET_REQ_GIFT_VISITOR_COMPLETE = GetAppEventID();
    /** 新游体验完成任务返回 */
    static NET_FORWARD_GIFT_VISITOR_COMPLETE = GetAppEventID();


    //请求幸运红包配置
    static NET_REQ_GIFT_REDBAG = GetAppEventID();
    //幸运红包配置返回
    static NET_FORWARD_GIFT_REDBAG = GetAppEventID();
    //请求幸运红包奖励
    static NET_REQ_GIFT_REDBAG_REWARD = GetAppEventID();
    //获取幸运红包奖励返回
    static NET_FORWARD_GIFT_REDBAG_REWARD = GetAppEventID()
    //幸运红包发送分享次数
    static NET_REQ_GIFT_REDBAG_SHARE = GetAppEventID()
    //幸运红包发送分享次数返回
    static NET_FORWARD_GIFT_REDBAG_SHARE = GetAppEventID()
    //发送分享返更新
    static UPDATE_REDBAG_SHARE = GetAppEventID();
    //红包页面更新
    static ACTIVITY_UPDATE_REDBAG = GetAppEventID();

    //请求幸运红包订阅
    static NET_REQ_GIFT_REDBAG_SUB = GetAppEventID();
    //幸运红包订阅返回
    static NET_FORWARD_GIFT_REDBAG_SUB = GetAppEventID();

    //请求实物兑换数据
    static NET_REQ_GIFT_BACON = GetAppEventID();
    //腊肉配置返回
    static NET_FORWARD_GIFT_BACON = GetAppEventID();
    //腊肉页面更新
    static ACTIVITY_UPDATE_BACON = GetAppEventID();
    //腊肉领取换购票
    static NET_REQ_GIFT_BACON_GETTICKET = GetAppEventID();
    //腊肉领取换购票返回
    static NET_FORWARD_GIFT_BACON_GETTICKET = GetAppEventID();
    //请求腊肉换购实物
    static NET_REQ_GIFT_BACON_EXCHANGE = GetAppEventID();
    //腊肉换购实物返回
    static NET_FORWARD_GIFT_BACON_EXCHANGE = GetAppEventID();
    //领取添加到我的小程序
    static NET_RESP_ADDMYWXAMP_GET = GetAppEventID();
    //领取添加到我的小程序返回
    static NET_RESP_ADDMYWXAMP_AWARD = GetAppEventID();

    //关闭大厅的微信好友列表和排行榜
    static CLOSE_WX_FRIEND = GetAppEventID();


    //请求游戏圈好礼配置
    static NET_REQ_GIFT_CLUB = GetAppEventID();
    //游戏圈好礼配置返回
    static NET_FORWARD_GIFT_CLUB = GetAppEventID();
    /** 游戏圈好礼有更新 */
    static ACTIVITY_UPDATE_CLUB = GetAppEventID();

    //请求游戏圈好礼奖励
    static NET_REQ_GIFT_CLUB_REWARD = GetAppEventID();
    //游戏圈好礼奖励返回
    static NET_FORWARD_GIFT_CLUB_REWARD = GetAppEventID();

    //获取实物拉新配置
    static NET_REQ_PHYSICAL_REWARD_CONFIG = GetAppEventID();
    //获取实物拉新配置返回
    static NET_FORWARD_PHYSICAL_REWARD_CONFIG = GetAppEventID();
    //获取实物拉新配置更新
    static UPDATE_PHYSICAL_REWARD_CONFIG = GetAppEventID();
    //获取实物拉新抽奖结果
    static NET_REQ_PHYSICAL_REWARD_REWARD = GetAppEventID();
    //获取实物拉新抽奖结果返回
    static NET_FORWARD_PHYSICAL_REWARD_REWARD = GetAppEventID();
    //获取实物拉新邀请列表
    static NET_REQ_PHYSICAL_REWARD_LIST = GetAppEventID();
    //获取实物拉新邀请列表返回
    static NET_FORWARD_PHYSICAL_REWARD_LIST = GetAppEventID();
    //获取实物拉新邀请列表更新
    static UPDATE_PHYSICAL_REWARD_LIST = GetAppEventID();

    //获取新手/回归活动合集配置
    static NET_REQ_ACTIVITY_COLLECTION_CONFIG = GetAppEventID();
    //获取新手/回归活动合集配置返回
    static NET_FORWARD_ACTIVITY_COLLECTION_CONFIG = GetAppEventID();
    //获取新手/回归活动合集配置更新
    static UPDATE_ACTIVITY_COLLECTION_CONFIG = GetAppEventID();
    //请求新手/回归活动合集翻倍/领奖
    static NET_REQ_SIGNIN_REWARD = GetAppEventID();
    //请求新手/回归活动合集翻倍/领奖结果返回
    static NET_FORWARD_SIGNIN_REWARD = GetAppEventID();
    //通知新手/回归活动合集翻倍/领奖结果
    static NET_FORWARD_SIGNIN_REWARD_RESULT = GetAppEventID();
    //请求新手/回归活动合集任务/积分领奖
    static NET_REQ_PLAYGAME_REWARD = GetAppEventID();
    //请求新手/回归活动合集任务/积分领奖结果返回
    static NET_FORWARD_PLAYGAME_REWARD = GetAppEventID();
    //请求新手/回归活动合集 分享
    static NET_REQ_SHARE_REWARD = GetAppEventID();
    //新手/回归活动合集 分享结果返回
    static NET_FORWARD_SHARE_REWARD = GetAppEventID();


    //获取约局大比拼配置
    static NET_REQ_APPOINTMENT_CONFIG = GetAppEventID();
    //获取约局大比拼配置返回
    static NET_FORWARD_APPOINTMENT_CONFIG = GetAppEventID();
    //获取约局大比拼配置更新
    static UPDATE_APPOINTMENT_CONFIG = GetAppEventID();
    //获取约局大比拼报名结果
    static NET_REQ_APPOINTMENT_JOIN = GetAppEventID();
    //获取约局大比拼报名结果返回
    static NET_FORWARD_APPOINTMENT_JOIN = GetAppEventID();
    //请求约局大比拼订阅
    static NET_REQ_APPIONTMENT_SUB = GetAppEventID();
    //获取约局大比拼订阅结果返回
    static NET_FORWARD_APPIONTMENT_SUB = GetAppEventID();
    /** 获取推荐活动tips配置 */
    static NET_BUBBLE_CONFIG = GetAppEventID();
    
    //请求周卡活动配置
    static NET_REQ_WEEKCARD_CONFIG = GetAppEventID();
    //周卡活动配置返回
    static NET_FORWARD_WEEKCARD_CONFIG = GetAppEventID();
    //周卡活动配置更新
    static UPDATE_WEEKCARD_CONFIG = GetAppEventID();
    //请求周卡活动领奖
    static NET_REQ_WEEKCARD_REWARD = GetAppEventID();
    //周卡活动领奖结果返回
    static NET_FORWARD_WEEKCARD_REWARD = GetAppEventID();

    //请求幸运银币活动配置
    static NET_REQ_LUCKLY_SILVER_CONFIG = GetAppEventID();
    //幸运银币活动配置返回
    static NET_FORWARD_LUCKLY_SILVER_CONFIG = GetAppEventID();
    //幸运银币活动配置更新
    static UPDATE_LUCKLY_SILVER_CONFIG = GetAppEventID();
    //请求幸运银币活动抽取折扣
    static NET_REQ_LUCKLY_SILVER_LOTTERY = GetAppEventID();
    //幸运银币活动抽取折扣结果返回
    static NET_FORWARD_LUCKLY_SILVER_LOTTERY = GetAppEventID();

    //请求摇钱树活动配置
    static NET_REQ_CASH_COW_CONFIG = GetAppEventID();
    //摇钱树活动配置返回
    static NET_FORWARD_CASH_COW_CONFIG = GetAppEventID();
    //摇钱树活动配置更新
    static UPDATE_CASH_COW_CONFIG = GetAppEventID();

     //请求牌神令活动配置
     static NET_REQ_CARD_GOD_CONFIG = GetAppEventID();
     //牌神令活动配置返回
     static NET_FORWARD_CARD_GOD_CONFIG = GetAppEventID();
     //牌神令活动配置更新
     static UPDATE_CARD_GOD_CONFIG = GetAppEventID();
     //请求牌神令等级奖励
     static NET_REQ_CARD_GOD_LEVEL_REWARD = GetAppEventID();
     //牌神令等级奖励返回
     static NET_FORWARD_CARD_GOD_LEVEL_REWARD = GetAppEventID();
     //请求牌神令任务奖励
     static NET_REQ_CARD_GOD_TASK_REWARD = GetAppEventID();
     //牌神令等级任务返回
     static NET_FORWARD_CARD_GOD_TASK_REWARD = GetAppEventID();
    

    /**************************通用协议发送的命令********************** */
    /** 游戏房间登录成功 */
    static NET_RECEIVE_GAME_LOGIN_SUCCESS = GetAppEventID();
    /** 游戏房间重连成功 */
    static NET_RECEIVE_GAME_RECONNECT_SUCCESS = GetAppEventID();
    /** 广播用户登入 */
    // static SERVER_BROADCAST_PLAYER_LOGIN = GetAppEventID();
    /** 广播用户登入 */
    static SERVER_BROADCAST_PLAYER_READY = GetAppEventID();

    /** 游戏房间登录失败 */
    static NET_RECEIVE_GAME_LOGIN_FAIL = GetAppEventID();
    /** 退出游戏房间成功 */
    static NET_RECEIVE_GAME_EXIT_ROOM_SUCCESS = GetAppEventID();
    /** 强制退出游戏房间 */
    static NET_RECEIVE_GAME_FORCE_LOGOUT = GetAppEventID();
    /** 游戏强制结束（游戏中有玩家退出） */
    static NET_RECEIVE_GAME_STOP_PLAYING = GetAppEventID();
    /** 请求加入游戏回复 */
    static RESPONSE_JOIN_GAME_RESPONSE = GetAppEventID();


    /** 请求:玩家请求中途退出 */
    static NET_REQ_LOGOUT_IN_GAME_TRY = GetAppEventID();
    /** 请求:玩家确定要退出 */
    static NET_REQ_LOGOUT_IN_GAME = GetAppEventID();
    /** 请求:强制踢人 */
    static NET_REQ_LOGOUT_IN_GAME_FORCE = GetAppEventID();
    /** 响应：Server回应退出请求(游戏中退出) */
    static NET_RESP_LOGOUT_IN_GAME = GetAppEventID();
    /** 请求:玩家请求换桌 */
    static NET_REQ_GAME_CHANGE_DESK = GetAppEventID();
    /** 广播:玩家换桌失败 */
    static NET_RECEIVE_GAME_CHANGE_DESK_ERROR = GetAppEventID();

    /** 下发房间信息 */
    static NET_RECEIVE_GAME_ROOM_INFO = GetAppEventID();
    /** server通知准备相关信息 */
    static NET_RECEIVE_GAME_READY_INFO = GetAppEventID();

    /** 广播:玩家进入 */
    static NET_RECEIVE_GAME_PLAYER_INTO = GetAppEventID();
    /** 广播:玩家退出 */
    static NET_RECEIVE_GAME_PLAYER_LOGOUT = GetAppEventID();

    /** 请求:私人房结算界面玩家请求准备 */
    static NET_PRIVATE_REQ_PLAYER_READY = GetAppEventID();
    /** 请求:玩家请求准备 */
    static NET_REQ_PLAYER_READY = GetAppEventID();
    /** 广播:玩家准备 */
    static NET_RECEIVE_GAME_PLAYER_READY = GetAppEventID();

    /** 升降场信息 */
    static NET_RECEIVE_ROOM_LEVEL_UP = GetAppEventID();
    /** 请求:玩家发送聊天 */
    static NET_REQ_GAME_USER_CHAT = GetAppEventID();
    /** 广播: 聊天 */
    static NET_RECEIVE_GAME_USER_CHAT = GetAppEventID();
    /** 请求:玩家发送表情 */
    static NET_REQ_GAME_USER_FACE = GetAppEventID();
    /** 广播: 表情 */
    static NET_RECEIVE_GAME_USER_FACE = GetAppEventID();
    /** 请求:玩家请求托管或取消托管 */
    static NET_REQ_GAME_USER_AI = GetAppEventID();
    /** 广播:玩家托管 */
    static NET_RECEIVE_GAME_PLAYER_AI = GetAppEventID();
    /** 通知:恭喜获得 */
    static NOTIFY_GONGXIHUODE_SHOW = GetAppEventID();
    /** 通知:分享配置有更新 */
    static NOTIFY_SHARE_CHANGE = GetAppEventID();
    /** 通知:兑换结果 */
    static NOTIFY_EXCHANGE_RESULT = GetAppEventID();
    /** 请求破产次数 */
    static NET_REQ_BANKRUPT_COUNT = GetAppEventID();
    /** 破产次数返回 */
    static NET_RESP_BANKRUPT_COUNT = GetAppEventID();
    /** 破产文案 */
    static NET_FORWARD_BANKRUPT_TOAST = GetAppEventID();
    /** 请求破产 */
    static NET_REQ_BANKRUPT = GetAppEventID();
    /** 破产返回 */
    static NET_RESP_BANKRUPT = GetAppEventID();
    /** 请求升降场礼包配置 */
    static NET_RESQ_ROOM_LEVEL_GIFT = GetAppEventID();

    /** *******************分享******************** */
    /** 请求获取分享配置 */
    static NET_REQ_SHARE_CONFIG = GetAppEventID();
    /** 请求获取分享配置返回 */
    static NET_RESP_SHARE_CONFIG = GetAppEventID();
    /** 拉取用户背包数据 */
    static NET_CMD_REQ_USER_BACKPACK = GetAppEventID();
    /** 拉取用户背包数据返回 */
    static NET_CMD_RESP_USER_BACKPACK = GetAppEventID();
    static NET_CMD_RESP_USER_BACKPACK_USE = GetAppEventID();
    static NET_CMD_RESP_USER_BACKPACK_SELL = GetAppEventID();
    static NET_CMD_RESP_USER_BACKPACK_RECORD = GetAppEventID();
    static NET_CMD_REQ_USER_BACKPACK_CODE = GetAppEventID();
    static NET_CMD_RESP_USER_BACKPACK_CODE = GetAppEventID();
    static NOTICE_RESP_USER_BACKPACK_CODE = GetAppEventID();
    /** 拉取用户背包数据返回 */
    static NET_CMD_RESP_USER_BACKPACK_END = GetAppEventID();
    /** 用户背包数据变更 */
    static NET_CMD_RESP_USER_BACKPACK_CHANGE = GetAppEventID();
    /** 用户点击了背包子项 */
    static USER_CLICK_BACKPACK_ITEM = GetAppEventID();
    /** 请求分享领奖 */
    static NET_REQ_SHARE_AWARD = GetAppEventID();
    /** 请求分享领奖返回 */
    static NET_RESP_SHARE_AWARD = GetAppEventID();

    /** 请求看视频领奖 */
    static NET_REQ_ADS_AWARD = GetAppEventID();
    /** 请求看视频领奖返回 */
    static NET_RESP_ADS_AWARD = GetAppEventID();
    /** 请求添加桌面领奖 */
    static NET_REQ_ADDDESK_AWARD = GetAppEventID();
    /** 添加桌面领取奖励返回 */
    static NET_RESP_ADDDESK_AWARD = GetAppEventID();

    /** 通知:商城商品有更新 */
    static NOTIFY_GOODS_CHANGE = GetAppEventID();

    /** 商城兑换 */
    static NET_CMD_REQ_BUY_MALL_PROP = GetAppEventID();
    /** 商城兑换返回 */
    static NET_CMD_RESP_BUY_MALL_PROP = GetAppEventID();


    /** 商品列表数据有更新 */
    static ACTIVITY_SHOPLIST_UPDATE = GetAppEventID();

    //请求签到配置数据
    static NET_REQ_SIGNIN_CONFIG = GetAppEventID();
    //请求签到配置数据返回
    static NET_FORWARD_SIGNIN_CONFIG = GetAppEventID();
    //请求签到领奖
    static NET_REQ_SIGNIN_AWARD = GetAppEventID();
    //请求签到领奖返回
    static NET_FORWARD_SIGNIN_AWARD = GetAppEventID();

    //请求连续签到领奖
    static NET_REQ_SIGNIN_CONTINU_AWARD = GetAppEventID();
    //请求连续签到领奖返回
    static NET_FORWARD_SIGNIN_CONTINU_AWARD = GetAppEventID();

    //签到配置数据更新
    static ACTIVITY_UPDATE_SIGNIN_CONF = GetAppEventID();

    /**直播活动配置 */
    static NET_LIVEACT_CONFIG = GetAppEventID();
    /**上报直播活动记录 */
    static NET_LIVEACT_RECORD = GetAppEventID();
    /**直播活动领奖 */
    static NET_LIVEACT_RECEIVE = GetAppEventID();
    /**直播活动页面刷新 */
    static VIEW_LIVEACT_UPDATE = GetAppEventID();
    /**检查直播活动状态 */
    static EVENT_CHECK_LIVE_ACTIVITY_STATE = GetAppEventID();

    /** 请求更新信箱 */
    static NET_CMD_REQ_WATCH = GetAppEventID();
    /** 更新信箱返回 */
    static NET_CMD_RESP_WATCH = GetAppEventID();

    /** 请求删除邮箱数据 */
    static NET_CMD_REQ_DELETE_WATCH = GetAppEventID();
    /** 请求删除邮箱数据返回 */
    static NET_CMD_RESP_DELETE_WATCH = GetAppEventID();

    /** 请求修改邮箱数据 */
    static NET_CMD_REQ_MODIFY_WATCH = GetAppEventID();
    /** 请求修改邮箱数据返回 */
    static NET_CMD_RESP_MODIFY_WATCH = GetAppEventID();

    /** 请求获取指定信箱数据 */
    static NET_CMD_REQ_PULL_WATCH = GetAppEventID();
    /** 请求获取指定信箱数据返回 */
    static NET_CMD_RESP_PULL_WATCH = GetAppEventID();
    /** 通知:邮件有更新 */
    static NOTIFY_EMAIL_CHANGE = GetAppEventID();
    /** 请求邮件奖励 */
    static NET_REQ_EMAIL_REWARD = GetAppEventID();
    /** 响应邮件奖励返回 */
    static NET_RESP_EMAIL_REWARD = GetAppEventID();
    /**请求邮件一键领取 */
    static NET_REQ_EMAIL_REWARD_ALL = GetAppEventID();
    /**响应邮件一键领取 */
    static NET_RESP_EMAIL_REWARD_ALL = GetAppEventID();
    /**请求删除邮件 */
    static NET_REQ_EMAIL_DELETE = GetAppEventID();
    /**删除邮件返回 */
    static NET_RESP_EMAIL_DELETE = GetAppEventID();
    /** 请求是否更新配置 */
    static NET_REQ_GOODS_BASE = GetAppEventID();
    /** 响应是否更新配置 */
    static NET_RESP_GOODS_BASE = GetAppEventID();

    /** 广播游戏结束 */
    static BROADCAST_GAME_OVER = GetAppEventID();
    /** 广播开始游戏 */
    static BROADCAST_GAME_START = GetAppEventID();
    /** 广播房间信息 */
    static BROADCAST_ROOM_INFO = GetAppEventID();
    /** 广播游戏打牌开始 */
    static NET_BROADCAST_PLAY_START = GetAppEventID();
    /** *******************活动中心******************** */
    /** 获取活动中心配置数据 */
    static NET_CMD_REQ_TASK_ACT_CONFIG = GetAppEventID();
    /** 获取活动中心配置数据返回 */
    static NET_CMD_RESP_TASK_ACT_CONFIG = GetAppEventID();

    /** 请求首充礼包 */
    static NET_REQ_FIRST_PAY_CONFIG = GetAppEventID();
    /** 首充礼包返回 */
    static NET_RESP_FIRST_PAY_CONFIG = GetAppEventID();
    /** 首充礼包数据有更新 */
    static ACTIVITY_UPDATE_FIRSTPAY_CONF = GetAppEventID();

    /** 幸运转盘 */
    static NET_REQ_TURN_TABLE_CONFIG = GetAppEventID();
    static NET_RESP_TURN_TABLE_CONFIG = GetAppEventID();
    static NET_REQ_TURN_TABLE_DRAW_REWARD = GetAppEventID();
    static NET_RESP_TURN_TABLE_DRAW_REWARD = GetAppEventID();
    static NET_REQ_TURN_TABLE_EXTRA_REWARD = GetAppEventID();
    static NET_RESP_TURN_TABLE_EXTRA_REWARD = GetAppEventID();
    static ACTIVITY_UPDATE_TURN_TABLE = GetAppEventID();

    /** *******************比赛******************** */
    /** 比赛列表 */
    static NET_REQ_MATCH_LIST = GetAppEventID();
    static NET_RESP_MATCH_LIST = GetAppEventID();
    static UPDATE_MATCH_LIST = GetAppEventID();
    static NOTIFY_MATCH_TIPS = GetAppEventID();

    /** 比赛详情 */
    static NET_REQ_MATCH_DETAIL = GetAppEventID();
    static NET_RESP_MATCH_DETAIL = GetAppEventID();
    static UPDATE_MATCH_DETAIL = GetAppEventID();
    /** 比赛基本数据 */
    static NET_REQ_MATCH_BASIC = GetAppEventID();
    static NET_RESP_MATCH_BASIC = GetAppEventID();
    static UPDATE_MATCH_BASIC = GetAppEventID();
    /** 比赛战绩 */
    static NET_REQ_MATCH_RECORD = GetAppEventID();
    static NET_RESP_MATCH_RECORD = GetAppEventID();
    static UPDATE_MATCH_RECORD = GetAppEventID();
    static NET_REQ_MATCH_RECORD_LIST = GetAppEventID();
    static NET_RESP_MATCH_RECORD_LIST = GetAppEventID();
    static UPDATE_MATCH_RECORD_LIST = GetAppEventID();
    // static SHOW_MATCH_RECORD_DETAIL = GetAppEventID();

    /** 报名比赛 */
    static SIGNUP_MATCH = GetAppEventID();

    /** 请求报名比赛 */
    static NET_REQ_MATCH_SIGNUP = GetAppEventID();
    /** 请求报名比赛成功 */
    static NET_RESP_MATCH_SIGNUP = GetAppEventID();
    /** 请求报名比赛成功 */
    static NET_RESP_MATCH_SIGNUP_ENTER = GetAppEventID();
    /** 请求报名比赛失败 */
    static NET_RESP_MATCH_SIGNUP_FAIL = GetAppEventID();
    /** 报名后更新*/
    static UPDATE_MATCH_SIGNUP = GetAppEventID();
    /** 取消报名后更新*/
    static UPDATE_MATCH_UNSIGNUP = GetAppEventID();
    /** 广播比赛进场 */
    static BROADCAST_MATCH_ENTER = GetAppEventID();
    static SHOW_MATCH_NOTIFY = GetAppEventID();
    /** 广播比赛进场更新*/
    static UPDATE_BROADCAST_MATCH_ENTER = GetAppEventID();
    /** 请求退赛 */
    static NET_REQ_MATCH_UNSIGNUP = GetAppEventID();
    /** 请求退赛成功 */
    static NET_RESP_MATCH_UNSIGNUP = GetAppEventID();
    /** 请求退赛失败 */
    static NET_RESP_MATCH_UNSIGNUP_FAIL = GetAppEventID();
    /** 请求实时报名人数 */
    static NET_REQ_MATCH_UPDATE_PEOPLE = GetAppEventID();
    /** 回复实时报名人数 */
    static NET_RESP_MATCH_UPDATE_PEOPLE = GetAppEventID();
    /** 更新实时报名人数 */
    static UPDATE_MATCH_UPDATE_PEOPLE = GetAppEventID();
    /** 广播开赛超时 */
    static BROADCAST_MATCH_START_TIMEOUT = GetAppEventID();
    /** 更新开赛超时 */
    static UPDATE_MATCH_START_TIMEOUT = GetAppEventID();
    /** 广播开赛 */
    static BROADCAST_MATCH_START = GetAppEventID();
    /** 广播比赛积分 */
    static BROADCAST_MATCH_SCORE = GetAppEventID();
    /** 更新比赛积分 */
    static UPDATE_MATCH_SCORE_INFO = GetAppEventID();
    /** 广播比赛阶段信息 */
    static BROADCAST_MATCH_STAGE = GetAppEventID();
    /** 广播比赛阶段信息 */
    static BROADCAST_MATCH_DINGJU_STAGE = GetAppEventID();
    /** 更新比赛阶段信息 */
    static UPDATE_MATCH_STAGE_INFO = GetAppEventID();
    /** 广播比赛当前底分 */
    static BROADCAST_MATCH_USER_BASE_SCORE = GetAppEventID();
    /** 广播比赛当前排名 */
    static BROADCAST_MATCH_USER_RANK = GetAppEventID();
    /** 广播比赛当前阶段 */
    static BROADCAST_MATCH_USER_STAGE = GetAppEventID();
    /** 更新比赛信息 */
    static UPDATE_MATCH_GAME_INFO = GetAppEventID();

    /** 广播比赛等待配桌 */
    static BROADCAST_MATCH_WAIT_TABLE = GetAppEventID();
    /** 更新比赛等待配桌 */
    static UPDATE_MATCH_WAIT_TABLE = GetAppEventID();
    /** 广播比赛轮结束 */
    static BROADCAST_MATCH_ROUND_OVER = GetAppEventID();
    /** 广播比赛晋级 */
    static BROADCAST_MATCH_ROUND_OVER_PROMOTION = GetAppEventID();
    /** 广播比赛继续 */
    static BROADCAST_MATCH_CONTINUE = GetAppEventID();
    /** 广播比赛结束 */
    static BROADCAST_MATCH_OVER = GetAppEventID();
    /** 广播比赛发奖 */
    static BROADCAST_MATCH_AWARD = GetAppEventID();
    /** 广播比赛重连 */
    static BROADCAST_MATCH_RECONNECT = GetAppEventID();

    /** 退出比赛大厅 */
    static EXIT_MATCH_HALL = GetAppEventID();

    /** 测试比赛 */
    static TEST_MATCH = GetAppEventID();

    /** *******************私人房******************** */
    /** 请求私人房配置 */
    static NET_REQ_PRIVATE_ROOM_CONFIG = GetAppEventID();
    /** 请求私人房配置返回 */
    static NET_RESP_PRIVATE_ROOM_CONFIG = GetAppEventID();
    /** 搜索私人房数据 */
    static NET_REQ_SEARCH_PRIVATE_ROOM = GetAppEventID();
    /** 搜索私人房数据返回 */
    static NET_RESP_SEARCH_PRIVATE_ROOM = GetAppEventID();
    /** 广播私人房房间配置 */
    static BROADCAST_PRIVATE_ROOM_CONFIG = GetAppEventID();
    /** 广播私人房房间信息 */
    static BROADCAST_PRIVATE_ROOM_INFO = GetAppEventID();
    /** 广播私人房房主 */
    static BROADCAST_PRIVATE_ROOM_MASTER_INFO = GetAppEventID();
    /** 熟人积分房等待再开一轮过程中，玩家在成为房主前已准备，在他变为房主后准备状态取消 */
    static BROADCAST_PRIVATE_ROOM_CANCEL_READY = GetAppEventID();
    /** 广播私人房tablekey */
    static BROADCAST_PRIVATE_ROOM_TABLE_KEY = GetAppEventID();
    /** 广播私人房玩家踢出 */
    static BROADCAST_PRIVATE_ROOM_KICK_USER = GetAppEventID();
    /** 通知私人房玩家被踢出 */
    static NOTIFY_PRIVATE_ROOM_BE_KICK_USER = GetAppEventID();
    /** 通知换座 */
    static NOTIFY_PRIVATE_ROOM_CHANGE_SEAT = GetAppEventID();
    /** 广播换座结果 */
    static BROADCAST_PRIVATE_ROOM_CHANGE_SEAT_RESULT = GetAppEventID();
    /** 私人房解散操作结果 */
    static BROADCAST_PRIVATE_ROOM_DISMISS_RESULT = GetAppEventID();
    /** 通知业务私人房解散操作结果 */
    static BROADCAST_PRIVATE_ROOM_DISMISS_OPT = GetAppEventID();
    /** 广播私人房解散0X80A2 */
    static BROADCAST_PRIVATE_ROOM_DISMISS_GAME_OLD = GetAppEventID();
    /** 广播私人房解散0X80A3 */
    static BROADCAST_PRIVATE_ROOM_DISMISS_GAME = GetAppEventID();
    /** 私人房 广播玩家在线状态 */
    static BROADCAST_PRIVATE_ROOM_ONLINE_STATU = GetAppEventID();
    /** 私人房 广播 积分房再来一轮请求结果 */
    static BROADCAST_PRIVATE_ROOM_CONTINUE = GetAppEventID();
    /** 广播私人房结算 */
    static BROADCAST_PRIVATE_ROOM_SETTLE = GetAppEventID();
    /** 更新私人房结算数据 */
    static UPDATE_PRIVATE_SETTLE_INFO = GetAppEventID();


    /** 请求创建私人房 */
    static NET_REQ_CREATE_PRIVATE_ROOM = GetAppEventID();
    /** 请求进入私人房 */
    static NET_REQ_ENTER_PRIVATE_ROOM = GetAppEventID();

    /** 更新私人房配置 */
    static UPDATE_PRIVATE_ROOM_CONFIG = GetAppEventID();
    /** 更新私人房搜索 */
    static UPDATE_SEARCH_PRIVATE_ROOM = GetAppEventID();
    /** 更新私人房房间信息 */
    static UPDATE_PRIVATE_ROOM_TABLE_INFO = GetAppEventID();
    /** 更新局数信息 */
    static UPDATE_PRIVATE_ROOM_ROUNDS_INFO = GetAppEventID();
    /** 更新私人房房主信息 */
    static UPDATE_PRIVATE_ROOM_MASTER_INFO = GetAppEventID();

    /** 请求私人房约牌记录列表 */
    static NET_REQ_GAME_RECORD_LIST = GetAppEventID();
    /** 请求私人房约牌记录列表返回 */
    static NET_RESP_GAME_RECORD_LIST = GetAppEventID();
    /** 请求私人房约牌记录列表 */
    static NET_REQ_PRIVATE_ROOM_RECORD_LIST = GetAppEventID();
    /** 请求私人房约牌记录列表返回 */
    static NET_RESP_PRIVATE_ROOM_RECORD_LIST = GetAppEventID();
    /** 更新私人房约牌记录列表 */
    static UPDATE_PRIVATE_ROOM_RECORD_LIST = GetAppEventID();
    /** 请求私人房约牌记录详情 */
    static NET_REQ_PRIVATE_ROOM_RECORD_DETAIL = GetAppEventID();
    /** 请求私人房约牌记录详情返回 */
    static NET_RESP_PRIVATE_ROOM_RECORD_DETAIL = GetAppEventID();
    /** 更新私人房战绩详情 */
    static UPDATE_PRIVATE_POKER_INFO_DATA = GetAppEventID();
    /** 请求约牌房邀请(增, 删, 改, 查, 查找key)  */
    static NET_REQ_PRIVATE_ROOM_INVITE = GetAppEventID();
    /** 请求约牌房邀请返回(增, 删, 改, 查, 查找key) */
    static NET_RESP_PRIVATE_ROOM_INVITE = GetAppEventID();
    /** 更新私人房邀请信息 */
    static UPDATE_PRIVATE_ROOM_INVITE = GetAppEventID();
    /** 请求约牌房邀请(广播)  */
    static NET_REQ_PRIVATE_ROOM_INVITE_BROADCAST = GetAppEventID();
    /** 请求约牌房邀请返回(广播) */
    static NET_RESP_PRIVATE_ROOM_INVITE_BROADCAST = GetAppEventID();
    /** 更新私人房广播信息 */
    static UPDATE_PRIVATE_ROOM_INVITE_BROADCAST = GetAppEventID();
    /** 更新私人房创建参数 */
    static UPDATE_PRIVATE_ROOM_INVITE_PARAM = GetAppEventID();
    /** 重置私人房 */
    static RESET_PRIVATE_ROOM_INVITE = GetAppEventID();

    /** 私人房请求:再来一轮 */
    static NET_REQ_PLAYER_AGAIN = GetAppEventID();
    /** 玩家在线状态 */
    static ROOM_ONLINE_STATU = GetAppEventID();
    /** 关闭私人房总结算弹窗 */
    static PRIVATE_SETTLE_FINAL = GetAppEventID();
    /** 通知解散房间 */
    static NOTIFY_DISMISS_GAME = GetAppEventID();
    /** 房间登录成功 */
    static NOTIFY_ROOM_LOGIN = GetAppEventID();
    /** 重连成功 */
    static NOTIFY_RECONNECT_SUCCESS = GetAppEventID();

    /** 关闭大厅好友列表 */
    static CLOSE_HALL_FRIEND_LIST = GetAppEventID();
    static OPEN_HALL_FRIEND_LIST = GetAppEventID();
    /** 加载成功回调 */
    static LOAD_CALL_BACK = GetAppEventID();

    /** 推送语音消息 */
    static UPLOAD_CHAT_VOICE = GetAppEventID();
    /** PHP广播推送语音消息 */
    static NOTIFY_CHAT_VOICE = GetAppEventID();
    /** 语音消息数据更新 */
    static UPDATE_CHAT_VOICE = GetAppEventID();
    //天梯分
    static LADDER_SCORE_CHANGE = GetAppEventID();
    static NET_CMD_REQ_LADDER_CONFIG = GetAppEventID();
    static NET_CMD_RESP_LADDER_CONFIG = GetAppEventID();
    static NET_CMD_REQ_RANK_DATA = GetAppEventID();
    static NET_CMD_RESP_RANK_DATA = GetAppEventID();
    static NET_CMD_RANK_DATA_UPDATE = GetAppEventID();
    //活动入口
    static NET_CMD_ACT_ENTER = GetAppEventID();
    static NET_CMD_RESP_ACT_ENTER = GetAppEventID();
    /**资产刷新 */
    static UPDATE_USER_PROPERTY = GetAppEventID();
    /** 单条语音消息开始播放 */
    static CHAT_VOICE_PLAY_START = GetAppEventID();
    /** 单条语音消息开始播放 */
    static CHAT_VOICE_PLAY_START_NEW = GetAppEventID();
    /** 单条语音消息播放结束 */
    static CHAT_VOICE_PLAY_END = GetAppEventID();
    /** 全部语音消息播放结束 */
    static CHAT_VOICE_LIST_EMPTY = GetAppEventID();
    /** 重设语音播放状态 */
    static CHAT_VOICE_RESET_PLAY_STATUS = GetAppEventID();
    /** 播放自己的音频录音 */
    static CHAT_VOICE_PLAY_SELF_START = GetAppEventID();
    /** 显示腊肉活动 */
    static SHOW_GIFT_BACON_VIEW = GetAppEventID();
    static UPDATE_TOOLBAR = GetAppEventID();
    static JUMP_HALL_MAIN_VIEW = GetAppEventID();

    /** 请求活动数据 */
    static REQ_ACTIVITY_CONFIG = GetAppEventID();

    /** 显示聊天记录 */
    static SHOW_HISTORY_VIEW = GetAppEventID();
    /** 关闭聊天记录 */
    static HIDE_HISTORY_VIEW = GetAppEventID();
    /** 更新开放数据 */
    static UPDATE_SUBCONTEXT = GetAppEventID();
    /** 通知开放数据授权 */
    static NOTIFY_SUBCONTEXT_AUTHRIZE = GetAppEventID();
    /** 刷新活动列表 */
    static UPDATE_ACTIVITY_LIST = GetAppEventID();
    /** 刷新广场菜单入库 */
    static UPDATE_ACTIVITY_MENU = GetAppEventID();
    /** 关闭结算详情 */
    static APP_NOTIFY_CLOSE_SETTLE_DETAIL = GetAppEventID();
    /** 通过连接打开了游戏 */
    static APP_NOTIFY_LINK_DATA = GetAppEventID();
    /**点击语音 */
    static APP_CLICK_RECORD_VEDIO = GetAppEventID();
    /** 升降场礼包 */
    static NET_RECEIVE_ROOM_LEVEL_GIFT = GetAppEventID();
    /**通知更新模块数据 */
    static UPDATE_MODULE_GIFT = GetAppEventID();
    /** 获取互动数据发奖 */
    static NET_CMD_REQ_INTERACTIVE_DATA = GetAppEventID();
    /** 获取互动数据发奖返回 */
    static NET_CMD_RESP_INTERACTIVE_DATA = GetAppEventID();
    /** 请求好友赠送银币开关配置  */
    static NET_REQ_SEND_REWARD_CONF = GetAppEventID();
    /** 请求好友赠送银币开关配置返回 */
    static NET_RESP_SEND_REWARD_CONF = GetAppEventID();
    /** 通知好友赠送银币开关配置数据 */
    static UPDATE_SEND_REWARD_CONF = GetAppEventID();
    /**破产补助领奖上报 */
    static NET_CMD_RESP_BANKRUPT_NOTICE = GetAppEventID();
    /**通知IOS支付 */
    static NOTIFY_IOS_PAY = GetAppEventID();
    // /**请求换座后自动准备 */
    // static NOTIFY_CHANGETABLE_READY = GetAppEventID();
    /**更新当前场次数据 */
    static NOTIFY_UPDATE_LEVEL = GetAppEventID();
    /**通知更新菜单引导配置 */
    static UPDATE_MENU_GUID_CONFIG = GetAppEventID();
    /** 显示破产弹窗 */
    static VIEW_SHOW_BANKRUPT = GetAppEventID();
    /**支付成功广播 */
    static NOTIFY_PAY_SUCCESS = GetAppEventID();
    /**请求使用互动道具 */
    static REQ_USE_CONSUME_PROPS = GetAppEventID();
    /** 通知直播状态 */
    static NOTICE_LIVE_STATE = GetAppEventID();
    /** 兑换商场帮助配置 */
    static NET_DIAMOND_SHOP_EVENT_HELP = GetAppEventID();
    /** 获取兑换商城tab配置 */
    static NET_DIAMOND_SHOP_EVENT_TAB = GetAppEventID();
    /** 获取tab下指定类型的商品列表 */
    static NET_DIAMOND_SHOP_EVENT_LIST = GetAppEventID();
    /** 兑换券商品购买 */
    static NET_DIAMOND_SHOP_EVENT_BUY = GetAppEventID();
    /** 兑换券购买记录 */
    static NET_DIAMOND_SHOP_EVENT_RECORD = GetAppEventID();
    /** 请求兑换商城相关配置 */
    static REQ_DIAMOND_SHOP_CONFIG = GetAppEventID();
    /** 刷新兑换商城 */
    static VIEW_DIAMOND_REFRESH = GetAppEventID();
    /** 兑换券兑换物品*/
    static NET_DIAMOND_BUY = GetAppEventID();
    /**签到看视频领奖 */
    static NET_SIGNINAWARD_VIDEO = GetAppEventID();
    /**通知签到结果 */
    static BROADCAST_SIGNIN_RESULT = GetAppEventID();
    /**快速开始游戏 */
    static JUMP_QUICK_START_GAME = GetAppEventID();

    //分享上报（新接口）
    static NET_REQ_NEW_SHARE_REPORT = GetAppEventID();
    /** 请求微信分享 */
    static EVENT_REQ_WXIN_SHARE = GetAppEventID();
    //看广告上报（新接口）
    static NET_REQ_NEW_VDIEO_REPORT = GetAppEventID();
    /**开始倒计时 */
    static START_CLOCK_COUNTDOWN = GetAppEventID();
    /**玩家排名变化 */
    static PLAYER_RANK_CHANGE = GetAppEventID();


    /**登基结果 */
    static GAME_ASCEND_RESULT = GetAppEventID();
    /**买牌结果 */
    static GAME_BUY_CARD_RESULT = GetAppEventID();
    /**保子牌结果 */
    static GAME_GUARD_CARD_RESULT = GetAppEventID();
    /**进贡结果 */
    static GAME_PAY_TRIBUTE_RESULT = GetAppEventID();
    /**返贡开始 */
    static GAME_RTN_TRIBUTE_START = GetAppEventID();
    /**返贡结果 */
    static GAME_RTN_TRIBUTE_RESULT = GetAppEventID();
    /**抗贡结果 */
    static GAME_ANTI_TRIBUTE = GetAppEventID();
    /**玩家状态改变 */
    static GAME_USER_STATE_CHANGE = GetAppEventID();
    
    // 通知兑换券数量更新
    static UPDATE_USER_EXCHANGE_TICKET_CHANGE = GetAppEventID();
    /**房间信息更新 */
    static GAME_ROOM_INFO_CHANGE = GetAppEventID();

    /**打开段位挑战弹窗 */
    static EVENT_OPEN_RANK_CHALLENGE_DIALOG = GetAppEventID();
    /**打开新赛季段位继承界面 */
    static EVENT_OPEN_SEASON_INHERIT = GetAppEventID();
    /**段位排行奖励 */
    static NET_REQ_RANK_REWARD_CONF = GetAppEventID();
    static NET_RESP_RANK_REWARD_CONF = GetAppEventID();
    /**段位奖励发奖 */
    static NET_REQ_RANK_REWARD = GetAppEventID();
    static NET_RESP_RANK_REWARD = GetAppEventID();
    /**段位奖励红点更新 */
    static EVENT_UPDATE_RANK_RED_DOT = GetAppEventID();

    /**vip*/
    static NET_REQ_VIP_CONFIG = GetAppEventID();
    static NET_RESP_VIP_CONFIG = GetAppEventID();
    static EVENT_UPDATE_VIP_CONFIG = GetAppEventID();
    static EVENT_TAB_CLICK = GetAppEventID();
    static NET_REQ_VIP_GIFT_REWARD = GetAppEventID();
    static NET_RESP_VIP_GIFT_REWARD = GetAppEventID();

    //请求存钱罐活动配置
    static NET_REQ_PIGGY_BANK_CONFIG = GetAppEventID();
    //存钱罐活动配置返回
    static NET_FORWARD_PIGGY_BANK_CONFIG = GetAppEventID();
    //存钱罐活动配置更新
    static UPDATE_PIGGY_BANK_CONFIG = GetAppEventID();

    /**对局宝箱*/
    static NET_REQ_GAME_BOX_CONFIG = GetAppEventID();
    static NET_RESP_GAME_BOX_CONFIG = GetAppEventID();
    static EVENT_UPDATE_GAME_BOX_CONFIG = GetAppEventID();
    static EVENT_GAME_BOX_REWARD = GetAppEventID();
    static EVENT_SHOW_IS_EXIT_GAME = GetAppEventID();
    static EVENT_SURE_EXIT_GAME = GetAppEventID();
    /** 游戏通知打开大厅活动模块 */
    static NOTIFY_ACTIVITY_VIEW_OPEN = GetAppEventID();
    
    /** 请求输牌广告配置 */
    static NET_AD_GETLOSEAD = GetAppEventID();
    /** 请求广告显示开关 */
    static NET_AD_SHOWCONFIG = GetAppEventID();
    /**牌局结束看视频领奖 */
    static NET_AD_GAMEOVER_REWARD = GetAppEventID();
    /**请求结算视频领奖 */
    static REQ_AD_GAMEOVER_REWARD = GetAppEventID();
    /**请求结算输牌广告配置 */
    static REQ_AD_GETLOSEAD = GetAppEventID();

    //请求免费领奖活动配置
    static NET_REQ_FREE_REWARD_CONFIG = GetAppEventID();
    //免费领奖活动配置返回
    static NET_FORWARD_FREE_REWARD_CONFIG = GetAppEventID();
    //免费领奖活动配置更新
    static UPDATE_FREE_REWARD_CONFIG = GetAppEventID();
    //请求免费领奖活动奖励
    static NET_REQ_FREE_REWARD_REWARD = GetAppEventID();
    //免费领奖活动奖励返回
    static NET_FORWARD_FREE_REWARD_REWARD = GetAppEventID();
    //免费领奖活动进度更新
    static UPDATE_FREE_REWARD_PROGRESS = GetAppEventID();
    static NET_GAME_ACTIVITY_SWITCH = GetAppEventID();
    /** 更新活动配置 */
    static UPDATE_ACTIVITY_CONFIG = GetAppEventID();
    /**用户是否已经准备了 */
    static USER_HAS_READY = GetAppEventID();
}
