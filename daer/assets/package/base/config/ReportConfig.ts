/**
 * 点击上报配置
 * 更新模块点击事件定义
 * 大厅：			10001 - 11000 
 * 选场界面：		11001 - 12000
 * 商城：  			12001 - 13000
 * 个人信息：		13001 - 14000
 * 设置：			14001 - 15000
 * 分享：			15001 - 16000
 * 大厅签到：		16001 - 17000
 * 大厅礼包：		17001 - 18000
 * 角色：		 	18001 - 19000
 * 任务：		 	19001 - 20000
 * 
 * 比赛：			20001 - 30000
 * 子游戏：		    30001 - 40000
 * 好友：			40001 - 41000
 * 活动中心          50001 - 51000
 */
export const ReportConfig = {
    // 腾讯广告
    txgg_report_1: 90001, // 广告id
    txgg_report_2: 90002, // 上报成功
    txgg_report_3: 90003, // 上报失败
    txgg_report_4: 90004, // 上报数据
    user_register: 90005, // 注册
    user_create_role: 90006, // 创角
    user_one_day_leave: 90007, // 次留
    user_pay: 90008, // 支付
    user_re_active: 90009, // 回流
    user_login_data: 90010,
    user_wx_share_data: 90011,
    user_set_trace_id: 90012,
    user_login: 90013,
    txgg_report_90005: 90015, // 90005上报成功
    txgg_report_90006: 90016, // 90006上报成功
    txgg_report_90007: 90017, // 90007上报成功
    txgg_report_90008: 90018, // 90008上报成功
    txgg_report_90009: 90019, // 90009上报成功

    txgg_report_90020: 90020, // sdk上报
    txgg_report_90021: 90021,
    txgg_report_90022: 90022,
    txgg_report_90023: 90023,
    txgg_report_90024: 90024, // 初始化参数上报
    txgg_report_90025: 90025, // sdk上报
    txgg_report_90026: 90026, // sdk初始失败

    
    /** 大厅模块*/
    hall_1: 1501,//游戏大厅菜单按钮点击，游戏大厅
    hall_2: 1502,//游戏大厅界面展示
    hall_3: 1503,//游戏大厅-免费银币按钮点击
    hall_4: 1504,//游戏大厅-快速开始点击
    hall_5: 1505,//游戏大厅-商城入口点击
    hall_6: 1506,//游戏大厅-加银币图标点击
    hall_7: 1507,//游戏大厅-返回按钮点击 
    hall_8: 1508,//好友约局菜单按钮点击
    hall_9: 1509,//好友约局界面展示
    hall_10: 1510,//好友约局-返回按钮点击
    hall_11: 2303,//好友约局-战绩按钮点击
    hall_12: 1512,//好友约局-规则按钮点击
    hall_13: 2305,//好友约局-邀好友玩按钮点击
    hall_14: 1514,//好友约局-好友按钮点击
    hall_15: 1515,//好友约局-聊天窗点击
    hall_16: 1516,//好友约局-加入房间点击
    hall_17: 2301,//好友约局-开始按钮点击
    hall_18: 1518,//好友约局-语音按钮点击
    hall_19: 2306,//好友约局-点击踢人
    hall_20: 2302,//好友约局-点击加入房间
    hall_21: 1521,//排行榜菜单按钮点击
    hall_22: 1522,//排行榜-好友界面展示
    hall_23: 1523,//排行榜-规则按钮点击
    hall_24: 1524,//排行榜-全服榜界面展示
    hall_25: 1525,//排行榜-返回按钮点击
    hall_26: 1526,//排行榜-分享排名按钮点击
    hall_27: 1527,//曲靖广场菜单按钮点击	
    hall_28: 1528,//曲靖广场界面展示
    hall_29: 1529,//曲靖广场-福利中心点击
    hall_30: 1530,//曲靖广场-设置按钮点击
    hall_31: 1531,//曲靖广场-个人中心点击
    hall_32: 1532,//曲靖广场-邮件点击
    hall_33: 1533,//曲靖广场-签到按点击
    hall_34: 1534,//曲靖广场-客服按钮点击
    hall_35: 1535,//曲靖广场-更多游戏按钮点击
    hall_36: 1536,//曲靖广场-背包按钮点击

    hall_gameSelect_actBtn_1: 1601,//选场-活动按钮1点击
    hall_gameSelect_actBtn_2: 1602,//选场-活动按钮2点击
    hall_gameSelect_actBtn_3: 1603,//选场-活动按钮3点击
    hall_private_actBtn_1: 1611,//好友约局-活动按钮1点击
    hall_private_actBtn_2: 1612,//好友约局-活动按钮2点击
    hall_private_actBtn_3: 1613,//好友约局-活动按钮3点击

    //段位系统
    rank_challenge_1: 1701, // 赛季更替页面曝光
    rank_challenge_2: 1702, // 赛季更替-确定点击
    rank_challenge_3: 1703, // 个人中心-赛季段位点击
    rank_challenge_4: 1704, // 个人中心-历史段位点击
    rank_challenge_5: 1705, // 全服榜-赛季奖励icon点击
    rank_challenge_6: 1706, // 段位挑战页面曝光
    rank_challenge_7: 1707, // 段位挑战-赛季奖励tab点击
    rank_challenge_8: 1708, // 段位挑战-排行奖励tab点击
    rank_challenge_9: 1709, // 段位挑战-一键领取点击
    rank_challenge_10: 1710, // 选场界面段位图标点击
    rank_challenge_11: 1711, // 选场界面段位？号点击
    
    /** 商城模块*/
    mall_1: 2506,//商城-点击银币tab
    mall_2: 2507,//商城-点击道具tab
    mall_3: 2509,//商城-点击点击具体商品"fgsubname带上对应商品id信息。点击图片及金额都算。"
    mall_4: 2501,//商城-页面展示次数(进入商城lua)
    mall_5: 2510,//商城-弹出具体道具信息UI
    mall_6: 2512,//商城-道具信息—加减数量按钮
    mall_7: 2516,//商城-银币不够
    
    mall_8: 57116,//商城-物品箱icon
    mall_9: 57117,//商城-购买&充值按钮
    mall_10: 57118,//商城-分享按钮
    mall_11: 57119,//商城-广告视频按钮

    /** 活动中心 54001-54099*/
    activityCenter_1: 54001,//活动中心-点击活动tab
    activityCenter_2: 54002,//活动中心-点击公告tab
    activityCenter_3: 54003,//活动中心-活动页各活动展示次数
    activityCenter_4: 54004,//活动中心-活动页-展示活动-点击转跳
    activityCenter_5: 54005,//活动中心-展示活动-点击调起商品 activityCenter_4
    activity_1: 54006, // 游戏圈活动界面展示
    activity_2: 54007, // 微信圈跳转按钮
    activity_3: 54008, // 添加桌面活动界面展示
    activity_4: 54009, // 每日签到活动界面展示
    activity_5: 54010, // 每日签到活动界面展示
    activity_6: 54011, // 幸运转盘活动界面展示
    activity_7: 54012, // 直播活动界面展示
    activity_8: 54013, // 个人信息，打开兑换商城
    activity_9: 54014, // 兑换商城——兑换记录
    activity_10: 54015, // 兑换商城——打开兑换中心规则弹窗
    activity_11: 54016, // 兑换商城——打开兑换券说明弹窗
    activity_12: 54017, // 兑换券说明弹窗——去完成按钮

    //设置51000-52000
    setting_1: 51001, //游戏设置
    setting_2: 51002, //关于版本
    setting_3: 51003, //关于版本-货币声明
    setting_4: 4, //关于版本-隐私政策
    setting_5: 3, //关于版本-服务协议
    setting_6: 51006, //关于版本-意见反馈
    setting_7: 51007, //关于版本-玩法规则

    //个人信息 52001-52999
    userInfo_1: 3709, //个人信息关闭按钮
    userInfo_2: 3704, //个人信息切换性别
    userInfo_3: 52001, //个人信息复制按钮
    userInfo_4: 52002, //个人信息点击微信同步

    //特价礼包 53001-53999
    gift_holiday_1: 53001, //icon点击
    gift_holiday_2: 53002, //页面展示次数
    gift_holiday_3: 53003, //选择礼包
    gift_holiday_12: 53004,//点击购买按钮

    //银币大派送
    gift_largeDelivery_1: 55001, //活动页面展示
    gift_largeDelivery_2: 55002, //大厅icon点击
    gift_largeDelivery_3: 55003, //规则按钮点击
    gift_largeDelivery_4: 55004,//关闭按钮点击
    gift_largeDelivery_5: 55005,//邀请按钮点击
    gift_largeDelivery_6: 55006,//+号按钮点击
    gift_largeDelivery_7: 55007,//领取按钮点击
    gift_largeDelivery_8: 55008, //邀请列表点击

    //幸运转盘
    gift_turnTable_1: 56001, //大厅icon点击
    gift_turnTable_2: 56002, //抽奖按钮点击
    gift_turnTable_3: 56003, //累计奖励点击
    gift_turnTable_4: 56004,//规则按钮点击
    gift_turnTable_5: 56005,//关闭按钮点击

    //约局有奖
    gift_reservePoker_1: 57001, //活动页面展示
    gift_reservePoker_2: 57002, //规则按钮点击
    gift_reservePoker_3: 57003, //关闭按钮点击
    gift_reservePoker_4: 57004,//去玩牌点击
    gift_reservePoker_5: 57005,//开房奖励icon点击
    gift_reservePoker_6: 57006,//邀请奖励icon点击

    // 大厅签到
    hall_signin_1: 16001, //普通签到
    hall_signin_2: 16002, //分享签到
    hall_signin_3: 16003, //补签卡签到

    //新游体验   
    gift_visitor_1: 57041, //福利中心入口点击
    gift_visitor_2: 57042, //体验新游按钮点击
    gift_visitor_3: 57043, //领取按钮点击

    //幸运红包 
    gift_redbag_1: 57071, //点击icon
    gift_redbag_2: 57072, //分享成功
    gift_redbag_3: 57073, //分享失败
    gift_redbag_4: 57074, //领取按钮(发放者)
    gift_redbag_5: 57075, //领取按钮(非发放者)
    gift_redbag_6: 57076, //去玩牌

    // 腊肉活动
    gift_bacon_1: 57080, //大厅icon入口点击
    gift_bacon_2: 57081, //牌桌icon入口点击
    gift_bacon_3: 57082, //福利中心入口点击
    gift_bacon_4: 57083, //+号邀请好友点击
    gift_bacon_5: 57084, //换购按钮点击
    gift_bacon_6: 57085, //任务奖励领取按钮点击
    gift_bacon_7: 57086, //去邀请约局跳转点击  
    gift_bacon_8: 57087, //换购记录点击
    gift_bacon_9: 57088,//换购记录内约牌跳转点击
    gift_bacon_10: 57089,//规则详情？号点击
    gift_bacon_11: 57090,//排行榜全服排行点击
    gift_bacon_12: 57091,//排行榜好友排行点击
    gift_bacon_13: 57092,//活动主界面展示
    gift_bacon_14: 57093,//换购收货信息界面展示
    gift_bacon_15: 57094,//换购收货信息界面确认换购按钮点击

    //添加到我的小程序
    addProgram_1: 59001, //活动页面展示次数
    addProgram_2: 59002, //福利中心icon点击
    addProgram_3: 59003, //关闭按钮点击
    addProgram_4: 59004, //领奖按钮点击

    event_1: 59006, // 升场弹窗礼包,活动页面展示次数
    event_2: 59007, // 升场弹窗礼包,关闭按钮点击
    event_3: 59008, // 升场弹窗礼包,”购买按钮“点击

    event_4: 59009, // 降场弹窗礼包,活动页面展示次数
    event_5: 59010, // 降场弹窗礼包,关闭按钮点击
    event_6: 59011, // 降场弹窗礼包,”购买按钮“点击

    event_7: 59012, // 破产礼包,活动页面展示次数
    event_8: 59013, // 破产礼包,关闭按钮点击
    event_9: 59014, // 破产礼包,”购买按钮“点击
    event_10: 59015, // 破产礼包, 破产补助按钮点击
    event_11: 59016, // 启动页展示
    event_12: 59017, // 登陆按钮点击
    event_13: 59018, // 进入到游戏页面上报
    event_14: 59019, // 登录失败上报
    event_15: 59020, // 登录成功上报
     
    room_1: 30001, // 约牌房-战绩按钮点击
    room_2: 30002, // 约牌房-我的好友点击
    room_3: 30003, // 约牌房-语音按钮点击
    room_4: 30004, // 约牌房-聊天按钮点击
    room_5: 30005, // 约牌房-聊天-表情点击
    room_6: 30006, // 约牌房-聊天-常用语点击
    room_7: 30007, // 约牌房-聊天-语音点击
    room_8: 30008, // 约牌房-邀请按钮点击
    room_9: 30009, // 约牌房-换桌点击
    room_10: 30010, // 约牌房-结算分享点击
    room_11: 30011, // 约牌房-大牌型分享点击

    room_12: 30012, // 银币场-聊天按钮点击
    room_13: 30013, //银币场-聊天-表情点击
    room_14: 30014, // 银币场-聊天-常用语点击
    room_15: 30015, // 银币场-设置点击
    room_16: 30016, // 银币场-托管点击
    room_17: 30017, // 银币场-结算分享点击
    room_18: 30018, // 银币场-大牌型分享点击
   
     
    //实物拉新 
    active_physical_reward_1: 57095, //抽奖励tab点击
    active_physical_reward_2: 57096, //得奖券tab点击
    active_physical_reward_3: 57097, //抽奖按钮点击
    active_physical_reward_4: 57098, //邀请记录按钮点击
    active_physical_reward_5: 57099, //规则按钮点击
    active_physical_reward_6: 57100, //邀请按钮点击

    //新手/回归活动合集
    new_return_collection_1: 57101, //新手签到页面展示
    new_return_collection_2: 57102, //新手任务页面展示
    new_return_collection_3: 57103, //新手特惠页面展示
    new_return_collection_4: 57104, //新手特权页面展示
    new_return_collection_5: 57105, //回归签到页面展示
    new_return_collection_6: 57106, //回归任务页面展示
    new_return_collection_7: 57107, //回归特惠页面展示
    new_return_collection_8: 57108, //回归特权页面展示

    //约牌大比拼 
    active_appointment_1: 57109, //立即报名按钮点击
    active_appointment_2: 57110, //去约牌按钮点击
    active_appointment_3: 57111, //规则按钮点击
    active_appointment_4: 57112, //关闭按钮点击
    active_appointment_5: 57113, //约局大比拼icon点击
    active_appointment_6: 57114, //福利中心入口点击
    active_appointment_7: 57115, //曲靖广场入口点击

    // 周卡
    active_weekCard_1: 57120, // 档位1-购买按钮点击
    active_weekCard_2: 57121, // 档位2-购买按钮点击
    active_weekCard_3: 57122, // 档位1-领取按钮点击
    active_weekCard_4: 57123, // 档位2-领取按钮点击
    active_weekCard_5: 57124, // 关闭按钮点击
    active_weekCard_6: 57125, // 曲靖广场入口点击
    active_weekCard_7: 57126, // 从其他入口点击

    // 幸运银币
    activity_lucklySilver_1: 57127, // 曲靖广场入口点击
    activity_lucklySilver_2: 57128, // 从其他入口点击
    activity_lucklySilver_3: 57129, // 关闭按钮点击
    activity_lucklySilver_4: 57130, // 重新抽取折扣
    activity_lucklySilver_5: 57131, // 页面打开次数
    activity_lucklySilver_6: 57132, // 支付购买
    activity_lucklySilver_7: 57133, // 抽出最低折扣

    // 客服反馈
    customer_care_1: 14001, // 登陆界面客服按钮点击
    customer_care_2: 14002, // 曲靖广场客服按钮点击
    customer_care_3: 14003, // 设置界面客服按钮点击
    customer_care_4: 14004, // 联系客服按钮点击

    // 摇钱树
    activity_cashCow_1: 57134, // 曲靖广场入口点击
    activity_cashCow_2: 57135, // 摇一摇按钮点击
    activity_cashCow_3: 57136, // 摇一摇界面展示
    activity_cashCow_4: 57137, // 规则按钮点击
    activity_cashCow_5: 57138, // 购买界面展示
    activity_cashCow_6: 57139, // 重摇按钮点击
    activity_cashCow_7: 57140, // 购买按钮点击

    // 牌神令
    activity_cardGod_1: 57141, // 获得经验按钮点击
    activity_cardGod_2: 57142, // 去领奖按钮点击
    activity_cardGod_3: 57143, // 等级奖励tab点击
    activity_cardGod_4: 57144, // 每日任务tab点击
    activity_cardGod_5: 57145, // 每周任务tab点击
    activity_cardGod_6: 57146, // 解锁进阶版按钮点击
    activity_cardGod_7: 57147, // 等级奖励-领取按钮点击
    activity_cardGod_8: 57148, // 等级奖励-一键领取按钮点击
    activity_cardGod_9: 57149, // 每日任务-前往按钮点击
    activity_cardGod_10: 57150, // 每日任务-领取按钮点击
    activity_cardGod_11: 57151, // 每日任务-一键领取按钮点击
    activity_cardGod_12: 57152, // 每周任务-前往按钮点击
    activity_cardGod_13: 57153, // 每周任务-领取按钮点击
    activity_cardGod_14: 57154, // 每周任务-一键领取按钮点击
    activity_cardGod_15: 57155, // 规则按钮点击
    activity_cardGod_16: 57156, // 关闭按钮点击
    activity_cardGod_17: 57157, // 曲靖广场入口点击
    activity_cardGod_18: 57158, // 页面打开次数

    // 存钱罐
    activity_piggyBank_1: 57159, // 页面打开次数
    activity_piggyBank_2: 57160, // 支付按钮点击次数
    activity_piggyBank_3: 57161, // 支付成功次数
    activity_piggyBank_4: 57162, // 规则按钮点击次数
    activity_piggyBank_5: 57164, // 关闭按钮点击次数
    activity_piggyBank_6: 57165, // 曲靖广场入口点击次数
    activity_piggyBank_7: 57166, // 小活动入口点击次数

    // 对局宝箱
    activity_gameBox_1: 57166, // 退出弹窗打开次数
    activity_gameBox_2: 57167, // 关闭按钮点击次数
    activity_gameBox_3: 57168, // 退出按钮点击次数
    activity_gameBox_4: 57169, // 继续游戏按钮点击次数

    // 分享/看视频领奖（免费领奖）活动
    activity_freeReward_1: 57170, // 页面打开次数
    activity_freeReward_2: 57171, // 关闭按钮点击次数
    activity_freeReward_3: 57172, // 分享按钮点击次数
    activity_freeReward_4: 57173, // 看视频按钮点击次数
}