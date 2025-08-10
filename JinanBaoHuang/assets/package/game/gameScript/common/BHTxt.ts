/**
 * Name = BHTxt
 * URL = db://assets/package/game/common/BHTxt.ts
 * Time = Sat May 28 2022 14:06:54 GMT+0800 (中国标准时间)
 * Author = xueya
 *游戏字符串配置
 */

export const BHTxt = {
    //room
    room_not_lastcard: "暂无上轮出牌数据",
    room_item_tips: "魔法道具暂未上架",
    room_login_fail: "房间登录失败",
    room_playe_err: "房间玩家信息异常,请退出",

    desk_change_success: "换桌成功！",
    desk_change_fail: "换桌失败 ，errCode:{0}",

    //桌子规则描述
    desk_rule_yijuketui: "一局可退",
    desk_rule_damanyiguo: "打满一锅",
    desk_rule_huobangjingong: "活棒进贡",
    desk_rule_sibangjingong: "死棒进贡",
    desk_rule_bisaichang: "比赛场",
    //用户
    user_tips_out_room: "{0}退出了房间",

    //匹配操作
    option_matching_label_list: ["正在匹配.", "正在匹配..", "正在匹配..."],
    //抢亮操作
    option_wait_gaizhu: "等待玩家改主",
    option_sys_gaizhu: "无人改主,系统随机定主",
    option_rob_error_no_king: "手牌中没有大王，不能抢亮",
    option_rob_sys_random: "系统随机庄家",

    //扣底操作
    option_banker_koudi: "准备扣底",
    option_sys_banker_koudi: "随机庄家，正在准备扣底",
    option_placeBase_card_not_enough: "需要扣6张底牌,请再选{0}张",
    option_placeBase_card_too_maney: "请选出6张底牌",
    option_placeBase_card_too_enough: "底牌不能超出6张",
    option_placeBase_error: "扣底错误",

    //扣王操作
    option_placeKing_no_cards: "请先选择要扣的王",
    option_placeKing_have_normal_card: "您选的牌中，有非王的牌",
    option_placeKing_have_bigJoker_card: "您需要把大王扣完，才能扣小王",
    option_placeKing_error: "因规则限制无法继续扣王",
    option_other_placeKing: "请求对家扣王",

    //出牌
    option_outcard_no_cards: "请选择要出的牌",
    option_outcard_not_true_cards: "选牌不符合规则",
    option_outcard_resp_fail: "当前出牌不符合规则",
    //提示
    option_tip_no_result: "",
    //进贡
    option_return_card_over: "反贡结束",
    option_tribute_wait_Player: "等待玩家进贡",
    option_tribute_wait_Player_return: "等待玩家反贡",
    option_tribute_too_many_cards: "您需要进贡{0}张牌，请放下{1}张",
    option_tribute_too_little_cards: "您需要进贡{0}张牌，请再选{1}张",
    option_tribute_error_notTrueCardsNum: "{0}牌的数量不正确",
    option_tribute_error_card_type: "进贡的牌型不正确，请选择最大的手牌",
    option_tribute_return_error_card_type: "返还的牌型不正确，不能返还分牌",

    //暴动
    option_baodong: "暴动",

    //改主
    option_other_gaizhu: "需要对家改主",
    option_other_need_self_gaizhu: "对家请求您改主",
    //退出
    exit_fail_in_game: "正在比赛中,不能退出房间",
    exit_dailog_title: "郑重警告",
    exit_dailog_content_title: "在战场上逃兵是要被枪毙的！",
    exit_dailog_content: "逃跑将立即降段并扣罚{0}，确定退出吗？",
    exit_dailog_player_exit: "{0}退出了游戏，你获得了{1}{2}补偿。",
    exit_dailog_level_change_top: "您当前的{0}达到了该房间上限,请前往更高级别的房间",
    exit_dailog_level_change_bottom: "您当前的{0}已不满足当前房间最低要求,请前往合适的房间",

    exit_dailog_btn_1: "我意已决",
    exit_dailog_btn_2: "返回牌局",
    ready_to_Fail_timeout: "长时间未操作，已自动退出房间！",
    ready_to_Fail_already_exit: "您已退出房间",

    //结算
    gameover_zhuafeng_desc_other: "对手抓分:{0}分(底牌{1}分)",
    gameover_zhuafeng_desc_self: "我方抓分:{0}分(底牌{1}分)",

    /**聊天消息CD时间 */
    ChatDelayTime: 3,

    GameChatText: {
        /** 方言 */
        dialect: [
            "唉哟，保子太不地道了！",
            "唉哟！坏了！打错人了！",
            "唉哟！你们这些小腿子！",
            "唉哟！你演到么啊！",
            "保子你先窜，皇帝我断后！",
            "保子我先走了，皇上保重啊！",
            "皇上，你不能谁都弄啊！",
            "紧麻利儿的！别豫磨！",
            "你干的些么个这是!",
            "小保子露头了!",
            "这网速太难凑了",
            "兄弟（姊妹）们加油上啊！",
            "真晚宴啊这牌！",
            "主公！快走！"
        ],
        /** 经典聊天语 */
        classic: [
            "Bro，靠你了",
            "退退退",
            "我摆烂了你随意",
            "我不装了我摊牌了",
            "我服了你个老六",
            "我真得栓Q了",
            "完了，芭比Q了！",
            "家人们，我破防了",
            "你真是YYDS！",
            "U1S1，你牌打得也忒烂了",
            "宝宝不开心了，宝宝有小情绪了",
            "向我开炮吧！",
            "快点，我等到花儿都谢了",
            "跟你打牌真的太不愉快了",
            "醒醒啊，我们在打牌呢",
            "你给我等着！",
            "厉害啦，完美配合！",
            "你牌技太棒了！",
        ],
    },
    common_change_desk_error: "换桌失败",
    not_choose_goodgift: "请选择要购买的礼包",
    

    TIPS: {
        SERVER_ERROR: "牌局出现异常",
        WAIT_REVO: "等待平民选择",
        WAIT_BUY3: "买3中...",
        WAIT_ASCEND: "等待玩家登基",
        NO_ASCENDCARD: "您没有符合叫保的牌，自动让位给上家。",
        WAIT_CHOOSEGUARD: "请等待皇帝叫保。",
        FORCE_ASCEND: "苍生不可无主，恭请君临天下",
        GUARD_DARK: "做保子最重要的是低调！",
        GUARD_DARK_DU: "皇上独保，注意韬光养晦！",
        GUARD_DARK_KING: "保子已混入敌人内部，请放心！",
        GUARD_DARK_OTHER: "保子已经混入内部，请注意！",
        WAIT_GUARDTYPE: "等待保子选择",
        WAIT_MINCHOOSE: "等待其他平民选择",
        RE_GAME: "无人登基，重新发牌",
        MING_FIGHT: "势力已明，全力而战！",
        MINGDU_FIGHT: "诛杀独夫，共享太平！",
        REBEL_FAILED: "队友不想过早暴露身份",
    }

}

