/**
 * Name : GameTxt
 * URL : db://assets/config/GameTxt.ts
 * Time : Sat Apr 02 2022 17:47:24 GMT+0800 (中国标准时间)
 * Author : xueya
 * App内文本定义
 */

export const GameTxt = {


   appCommonError: "加载出错",

   netWorkReconnect: "正在重连中",
   netWorkErrorWillReconnect: "网络连接错误,即将重连",
   netWorkError: "网络错误",
   netWorkTimeout: "网络连接超时",
   netWorkDisconnected: "网络已断开",
   netWorkJsonError: "格式错误",
   netWorkErrorTips: "网络无连接，请检查您的网络设置",
   networkReqError: "请求服务器失败",

   phpError1_1: "设备号或机器码参数不存在或存在问题",
   phpError1_2: "手机号参数不存在或存在问题",

   phpError2_1: "存储失败",

   phpError3_1: "手机与设备号&机器码不匹配. 客户端进行短信方式验证",
   phpError3_2: "验证码发送失败",
   phpError3_3: "验证码验证失败",
   phpError3_5: "密码验证失败",
   phpError3_6: "token验证失败",

   phpError4_1: "账户验证失败",
   phpError4_2: "添加短信支付信息失败",
   phpError4_3: "未找到渠道",
   phpError4_4: "未找到商品编号",
   phpError4_5: "支付中心挂啦",
   phpError4_6: "支付达到限额",

   phpError5_1: "账户验证失败",
   phpError5_2: "用户不存在",
   phpError5_3: "上传的文件类型非法",
   phpError5_4: "旧密码不正确",
   phpError5_5: "密码修改错误",

   phpError6_1: "举报达到上限",
   phpError6_2: "某条理由举报达到上限",
   phpError6_3: "举报失败",

   phpError7_1: "资料未完善",
   phpError7_2: "已经领奖",
   phpError7_3: "领奖失败",

   phpError10_1: "已经领奖",
   phpError10_2: "领奖失败",

   phpError11_1: "操作失败",

   //登录
   loginCheckAgree: "点击勾选下方复选框协议内容才可进入游戏！",
   loginContentTips: ["游戏加载中..", "请耐心等待...", "努力是为了变更好", "网络有一点点慢"],
   login_success: "登录成功",
   login_reconnect_success: "重连成功",

   login_goto_room: "场景加载中",
   //进入游戏房间
   login_room_reconnect: "正在重新连接...",

   //进入游戏房间
   login_goto_room_no_game: "重连进入游戏失败，当前版本不支持",

   //登录协议协议
   userAgree_title: "用户协议",
   userPrivate_title: "隐私政策",
   userEnoughAge_title: "适龄提示",

   //大厅场次
   hall_level_online_cnt: "在线:",
   hall_game_not_have: "游戏未开放",
   hall_leave_not_have: "当前场次未开放",
   hall_leave_not_data: "当前场次不支持操作",
   //进入房间
   hall_goto_game_too_money: "超出银币上限，请去更高的场次",
   hall_goto_game_money_not_enough: "进入房间失败,当前余额不足！",
   hall_goto_game_no_gameid: "进入游戏失败,该游戏不存在！",
   hall_goto_game_no_levelList: "进入房间失败,未找到房间",
   hall_goto_game_out_time: "房间请求超时",

   //限时折扣
   activity_holidaysgift_time: "活动时间:",
   activity_outtime: "活动已结束",
   //破产礼包
   bankup_gift_title_1: "购买优惠礼包，再来战个痛快！",
   bankup_gift_title_2: "您可以直接去保险箱取钱或是购买优惠礼包",
   bankup_gift_title_3: "可以直接领取破产补助或是购买优惠礼包",


   //货币
   unit_k: "K",
   unit_m: "M",
   unit_b: "B",
   unit_t: "T",

   copySuccess: "复制成功",

   //支付提示
   pay_creater_order: "正在创建订单",
   pay_success: "购买成功!",
   pay_failed: "购买失败!",
   pay_fail_no_goods: "支付失败,商品信息不存在",
   pay_fail_ways_not_support: "err:不支持的支付类型",
   pay_fail_platform_not_support: "err:不支持的支付平台",
   pay_fail_platform_error: "err:支付状态异常",

   pay_error_codelist: {
      [1000]: "code:参数错误",
      [1003]: "商户ID失效,请联系客服处理",
      [-15001]: "code:缺少参数",
      [-15002]: "code:错误的支付参数",
      [-15003]: "支付失败,请不要重复支付",
      [-15004]: "err:后台错误",
      [-15005]: "code:无支付权限",
      [-15006]: "不支持的货币类型",
      [-15007]: "err:订单已支付",
      [-15009]: "由于健康系统限制，本次支付已超过限额",
      [1016]: "Fail, 系统繁忙，请稍后再试",
      [-1]: "err:支付系统出现了一点问题.",
      [-2]: "支付已取消！",
      [1]: "支付已取消！",
      [2]: "err:支付操作过于频繁",
      [3]: "err:暂不支持该手机型号",
      [4]: "err:支付环境异常",
   },

   //通用
   common_window_titlt: "温馨提示",
   common_btn_queding: "确定",
   common_btn_cancle: "取消",

   //破产
   bank_receive_success: "领取救济金{0}银币成功！",
   bank_receive_fail: "领取失败，您当前银币不符合救济标准",
   bankruptErrTips0: "破产补助领取失败",
   bankruptErrTips1: "大哥，您的破产补助金已经领完了！",
   bankruptErrTips2: "亲，您的破产补助金已经领完了哦！",
   bankruptErrTips3: "抢钱啦，抢钱啦。。。大侠，小神还没到上班时间，过了这个倒计时再来找我吧!",
   bankruptErrTips4: "破产补助领取失败",

   //微信拒绝授权提示
   wx_authsetting_not_allow_userinfo: "《博雅打滚子》是一款休闲游戏，需要您的用户信息登录游戏。",
   //分享文案
   share_wx_friends_txt: "原汁原味，正宗大连打滚子。",
   share_wx_pyq_txt: "原汁原味，正宗大连打滚子。",

   //适龄提示
   app_notice_content: "1)本款游戏是一款棋牌类游戏，适用于年满12周岁及以上的用户，建议未成年人在家长监护下适用游戏产品。\n\n2）本游戏基于中国多地棋牌玩法设计，剧情简单，没有基于真实历史和现实事件改编内容。主要操作方法为操控虚拟牌手进行棋牌比赛，根据规则完成牌局目标。游戏中有少量的基于文字和语音的陌生人社交系统，但社交系统的管理遵循相关法律法规。\n\n3）认证为未成年人的用户将收到以下管理：游戏中部分玩法和道具需要付费。未满8周岁的用户不能付费；8周岁以上未满16周岁的未成年人用户，单次充值金额不得超过50元人民币，每月充值金额累计不得超过200元人民币；16周岁以上的未成年人用户，单次充值金额不得超过100元人民币，每月充值金额累计不得超过400元人民币。\n\n未成年玩家可在周五、周六、周日和法定节假日每日20时至21时登陆游戏，其他时间无法登陆游戏。\n\n4）本游戏以各省市当地特色景点为画风定位，画面精美，结合中国传统文化元素描绘场景和人物，符合玩家对中国文化的热爱情绪，增强文化认同感。玩法操作上需要玩家适量思考，有助于锻炼玩家的记忆力和大局观，能增强玩家的自信心，带给玩家轻松愉悦的休闲情绪。",
}


