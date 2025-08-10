/**
 * Name = InterfaceDefines
 * URL = db://assets/framework/InterfaceDefines.ts
 * Time = Thu Apr 14 2022 12:03:00 GMT+0800 (中国标准时间)
 * Author = xueya
 * Gui模块常用接口类型定义
 */

import { Node, Vec3 } from "cc";


/**在线状态 */
export enum inf_OnlineStatus{
    Offline = 0,
    Online = 1,
}

/** 资源配置结构体 */
export interface inf_GameResData {
    /** 包名 */
    bundle?: string,
    /** 资源路径 */
    path: string,
    /** plist文件key */
    plistKey?: string,
}

/*** 回调参数对象定义 */
export interface inf_UICallbacks {
    /** 节点将要添加到层级的回调(预留 暂时未实现) */
    onWillAdd?: (node: Node, params: any) => void,

    /** 节点添加到层级以后的回调 */
    onAdded?: (node: Node, params: any) => void,

    /**
     * destroy之后回调
     */
    onRemoved?: (node: Node | null, viewParams: inf_ViewParams) => void,
    /** 
     * 注意：调用`delete`或`$delete`才会触发此回调，如果`this.node.destroy()`，该回调将直接忽略。
     * 
     * 如果指定onBeforeRemoved，则next必须调用，否则节点不会被正常删除。
     * 
     * 比如希望节点做一个FadeOut然后删除，则可以在`onBeforeRemoved`当中播放action动画，动画结束后调用next
     * 
     * */
    onBeforeRemove?: (node: Node, next: Function) => void
}

/** gui.popup.add 弹框层回调对象定义 */
export interface inf_PopViewParams extends inf_UICallbacks {
    /** 是否显示暗色背景 */
    modal?: boolean,

    /** 是否触摸背景关闭弹窗 */
    touchClose?: boolean,

    /** 控制暗色背景的透明度 默认为190*/
    opacity?: number;
}
/** 通用对话框的按钮配置 */
export interface inf_PopWindowButton {
    label: string,   //按钮文字
    click: Function, //按钮的点击事件
}

/** PopWindow 通用窗口数据传递配置*/
export interface inf_PopWindowParams {
    title: string,          //窗口标题名
    txt_title?: string,      //正文大标题
    txt_desc?: string,       //正文内容
    txt_img_url?:string,    //正文图片链接
    txt_fontSize?: number,   //标题文字大小
    dec_fontSize?: number,   //正文内容文字大小
    alignLeftTop?: boolean,   //正文是否从左上开始
    alignTop?: boolean,   //正文是否顶部居中
    notshowClose?: boolean,   //不显示关闭按钮
    notAutoClickClose?: boolean,   //点击后不自动关闭
    buttonsMap?: Array<inf_PopWindowButton>,   //按钮配置队列
    web_url?: string,          //webview地址
    itemData?: Array<any>, //购买商品数据
    isGoodsContent?: boolean,//是否显示商品内容
    /**true:忽略点击空白区域关闭弹窗 */
    ignore_close?: boolean,
}

/** 本类型仅供gui模块内部使用，请勿在功能逻辑中使用 */
export class inf_ViewParams {
    /** 界面唯一标识 */
    public uuid!: string;
    /** 分包包名 */
    public bundle: string = "resources";
    /** 预制路径 */
    public prefabPath!: string;
    /** 传递给打开界面的参数 */
    public params: any | null;
    /** 窗口事件 */
    public callbacks!: inf_UICallbacks | null;
    /** LayerUI事件 */
    public noticeToRoot!: inf_UICallbacks | null;
    /** 是否在使用状态 */
    public valid: boolean = true;
    /** 界面根节点 */
    public node: Node | null = null;
    /** 资源自动回收 */
    public isAutoRecover: boolean = false;
    /** 是否点击自动关闭 */
    public isClickSpanceClose: boolean = false;
}
/** 进入房间的缓存数据参数接口 */
export interface inf_GameIntoParams {
    /** 游戏ID */
    GameID: number;
    Level: number;
    TableID: number;
    MatchID?: number;
    Scene?: inf_GameSceneType;
    /** 是否重连进桌 */
    isReconn?: boolean,
}

/** 进入房间的场景数据 */
export enum inf_GameSceneType {
    Hall = 0,
    Select = 1,
    Private = 2,
    Match = 3,
}

/** 界面登录时传递的参数 */
export interface inf_LoginViewInfo {
    /** access_token */
    access_token: any,
    /** 用户Uid */
    openId: any,
    /** 用户信息 */
    userinfo: any,
    /**是否重连 */
    isReconnect?: boolean,
}
/** 订单记录 */
export interface inf_OrderRecord {
    id: any,
    order: any,
    reportData: any
}

/** pb文件对应的序列 */
export interface inf_PBConf {
    /** pb文件路径 */
    FilePath: string,
    /** pb文件包名 */
    PackageName: string,
    /** pb文件解析/包装类 */
    Class?: any
}

/** Spine动画的添加创建 */
export interface inf_SpineAniCreate {
    /** 动画资源路径 */
    resConf: { bundle: string, path: string },
    /** 动画名 */
    aniName: string,
    /** 父节点 Node */
    parentNode?: Node,
    /** 帧位置 number */
    trackIndex?: number,
    /** 是否循环播放 */
    isLoop?: boolean,
    /** 是否预乘 */
    isPremult?: boolean,
    /** 要添加的位置 */
    toPos?: Vec3,
    /** skin:皮肤 */
    skin?: any,
    /** 动画开始的监听 */
    callStartFunc?: Function,
    /** 动画结束的监听 */
    callEndFunc?: Function,
    /** 一次循环结束的监听 */
    oneLoopEndcallFunc?: Function,
    /** 执行过程中的动作监听 */
    processCallFunc?: Function,
    /** 帧刷数量 值越大 刷新越快 不能超过当前最大帧率 */
    frameNum?: number,
    /**动画结束回调通知 */
    eventId?: string, 
}
/** 资源的加载 */
export interface inf_ResLoader {
    /** 包名 remote资源地址可为空 */
    bundle?: string,
    /** 资源路径或http路径 */
    path: string,
    /** 资源类型 例如 Prefab 或'.jpg' */
    resType: any,
    /** 回调函数 */
    callFunc?: Function,
    /** 是否重新加载 默认false 非必填 */
    isReload?: boolean,
}
/** 音乐/音效文件的播放 */
export interface inf_AudioPlay {
    /** 包名 remote资源地址可为空 */
    bundle?: string,
    /** 资源路径或http路径 */
    path: string,
    /** 是否循环播放 */
    isLoop?: boolean,
    /** 播放完成的监听(仅当 isLoop = false时有效) */
    callEndFunc?: Function,
    /**是否是语言包 */
    lang?: boolean,
}

/** 要添加的加载任务 */
export interface inf_PkgLoaderTaskAdd {
    /** 任务ID */
    taskID: any,
    /** 任务队列 */
    taskList: inf_PkgLoaderTaskList,
    /** 开始的回调 */
    startCallFunc?: Function,
    /** 更新的回调 */
    updateCallFunc?: Function,
    /** 完成的回调*/
    endCallFunc?: Function
}
/** 每一个任务队列 */
export interface inf_PkgLoaderTaskList {
    /** 是否加载pb */
    protobuf?: boolean,
    /** 加载的包 */
    package?: Array<string>,
    /** 预制体队列 */
    prefab?: Array<inf_GameResData>,
    /** 音效队列 */
    audio?: Array<inf_GameResData>,
    /** spine动画队列 */
    spine?: Array<inf_GameResData>,
}

/** 订单创建时的itemData参数 */
export interface inf_CreaterOrderMallItem {
    /** 商品分类， 热销、金豆、钻石、道具、装饰、角色等 */
    pageID?: number,
    /** 子标签页ID */
    childID?: number,
    /** 商品ID */
    goodsID: number,
    /** 支付方式ID */
    payID: number,
}

/** 支付参数 */
export interface inf_PayParams {
    /** 付费场景 */
    scene: any,
    /** 物品信息 */
    goodsInfo: any,
    /** 创建订单时的信息 */
    itemData: inf_CreaterOrderMallItem,
    /** 消费目的类型 0-给自己 1给好友 */
    costType?: number,
    /** 给谁 */
    toUid?: number,
    /** 其它附属 */
    ext?: object
}

/** 界面跳转参数 */
export interface inf_JumpViewParams {
    /** 要跳转的地址 */
    url: string,
    /** 失败跳转的回调 */
    errCallback?: Function,
    /** 即将成功跳转的回调 */
    sucCallback?: Function,
}
/** 点击上报的数据参数 */
export interface inf_ClickReport {
    /** 事件ID */
    eventID: any,
    /** 事件参数 */
    body?: any,
    /** 是否强行上报 */
    isForce?: boolean,
}
/** 获得物品 */
export interface inf_GetPropItem {
    /** 物品icon */
    icon?: string,
    /**物品名称 */
    name: string,
    /** 物品数量 */
    num: number,
    /** 加赠 */
    newAdd?: boolean
}

//////////////////////////////// 比赛 /////////////////////////////
/** 比赛报名费数据 */
export interface inf_MatchDataFee {
    /** 物品类型 */
    type: number,
    /** 物品数量 */
    num: number,
    /** 物品描述 */
    desc: string,
}

/** 比赛数据 */
export interface inf_MatchData {
    /** 比赛ID */
    id: number,
    /** 比赛配置ID */
    configid: number,
    /** 游戏ID */
    gameid: number,
    /** 比赛类型 */
    type: number,
    /** 比赛名称 */
    mname: string,
    /** 比赛名称 */
    sname: string,
    /** 比赛ICON */
    micon: string,
    /** 报名人数 */
    applynum: number,
    /** 报名总人数 带上了机器人人数 */
    allapplynum: number,
    /** 报名费 */
    fee: inf_MatchDataFee[][],
    /** 报名状态 1为报名 0为未报名 */
    status: number,
    /** 开始时间 */
    stime: number,
    /** 结束时间 */
    etime: number,
    /** 冠军奖励 */
    champion: string,
    /** 列表排序ID*/
    listSort: number,

    /** 最低开赛人数 */
    requestnum: number,
    /** 允许提前进入时间 */
    allowwaittime: string,
    // /** 分场 */
    // matchpartitions: number,

    /** 是否复活赛 */
    isfhmatch: number,
    /** 比赛循环周期 1:单场 2:多场 */
    looptype: number,
    /** 比赛循环间隔(单位为分钟) */
    loopintervaltime: number,
    /** 比赛循环截至时间(一天多场) */
    loopendtime: string,
    /** 首次开赛时间，用于循环赛显示 */
    firstbegintime: number,
    /** 循环结束时间 1050增加 */
    endtime: number,
    /** 比赛奖励图*/
    rewardUrl: string,
    /** 比赛奖励描述 */
    rewardDescribe: string,
    /** 是否是视频赛 */
    isVideoMatch: number,
    /** 报名门槛 0为不设置 */
    threshold: number,
    /** 报名门槛类型 0：金币（银币） 1：金条 */
    thresholdType: number,
}

/** 比赛详情奖励数据 */
export interface inf_MatchDetailDataAwardItem {
    type: number,
    desc: string,
    icon: string,
}

/** 比赛详情奖励数据 */
export interface inf_MatchDetailDataAward {
    /** 排序 */
    sort: number,
    /** 排名 */
    rank: string,
    /** 描述 */
    desc: string,
    /** 奖励信息 */
    awardsList: inf_MatchDetailDataAwardItem[],
}

/** 比赛详情数据 */
export interface inf_MatchDetailData {
    /** 比赛ID */
    id: number,
    /** 比赛奖励 */
    award: inf_MatchDetailDataAward[],
    /** 比赛奖圈 */
    awardcount: number,
    /** 比赛奖励配置 */
    awardsmap: {[key: string]: string},
    /** 比赛描述 */
    desc: string,
    /** 预计比赛时间 */
    estimateduration: number,
    // goodsmap: string,
    /** 组图片 */
    icon: {[key: string]: string},
    // opencheatreport: number,
    stage1flag: number,
    stage1name: string,
    stagegrouplist: string,
}

/** 比赛战绩数据 */
export interface inf_MatchRecordData {
    /** 冠军数 */
    champion_total: number,
    /** 亚军数 */
    second_place_total: number,
    /** 季军数 */
    third_place_total: number,
    /** 战绩统计 */
    games_data: {
        gameid: number,
        play_total: number,
        beat_total: number,
        awards_total: number,
    }[],
    awards_data: {
        type: number,
        value: number,
    }[],
}

/** 比赛战绩列表数据 */
export interface inf_MatchRecordListData {
    /** 比赛名称 */
    matchname: string,
    /** 比赛排名 */
    rank: number,
    /** 比赛开始时间 */
    playtime: number,
    /** 比赛结束时间 */
    outtime: number,
    // /** 玩家id */
    // mid: number,
    /** 击败人数 */
    beattotal: number,
    /** 淘汰人数 */
    eliminate: number,
    /** 参赛人数 */
    inmatchcount: number,
    /** 比赛奖励 */
    rewards: {
        type: number,
        value: number,
        stage: number, // 0 : 名次奖励 1 : 胜局奖励
    }[],
    // /** 冠军奖励 */
    // championawards: {
    //     awardname: string,
    //     awardicon: string,
    // },
}

//////////////////////////////// 比赛房间 /////////////////////////////
/** 比赛报名人数信息 */
export interface inf_MatchUpdatePeopleInfo {
    /** 比赛最低开赛人数 */
    playerNumRequest: number,
    /** 比赛当前人数 */
    playerNum: number,
}

/** 比赛超时信息 */
export interface inf_MatchTimeOutInfo {
    /** 错误码 */
    errorType: number,
    /** 玩家资产 */
    money: number,
    /** 道具列表 */
    propList: {
        type: number,
        value: number,
    }[],
    /** 用户信息 */
    userInfo: {},
    /** 比赛id */
    id: number,
}


/** 比赛积分信息 */
export interface inf_MatchScoreInfo {
    /** 玩家ID */
    mid: number,
    /** 积分 */
    score: number,
    /** 玩家昵称 */
    nick?: string,
}


/** 比赛阶段信息 */
export interface inf_MatchStageInfo {
    /** 打立阶段 */
    daliInfo: {
        weedoutNum: number,
        promotionNum: number,
    },
    /** 阶段信息（定局积分） */
    stageInfo: {
        name: string,
        number: number,
        rounds: number[]
    }[],
    /** 阶段轮信息（定局积分） */
    roundInfo: {
        number: number,
    }[]
}

/** 比赛阶段信息 */
export interface inf_MatchStageInfoDingJu {
    /** 阶段 1:打立出局 2:定局移位 3:定局积分 */
    stage: number, 
    /** 局数 */
    gameNum: number,
    gameNumTotal: number,
    /** 轮数 */
    roundNum: number,
    roundNumTotal: number,
    /** 总参赛人数 */
    playerNum: number,
    /** 积分列表 */
    scoreInfo: inf_MatchScoreInfo[],
    /** 本桌排名 */
    rankInfoTable: inf_MatchUserRankInfo,
    /** 总排名 */
    rankInfo: inf_MatchUserRankInfo,
}

/** 比赛玩家底分信息 */
export interface inf_MatchUserBaseScoreInfo {
    /** 底分 */
    baseScore: number,
    /** 淘汰分 */
    weedoutScore: number,
    /** 0就是开局的底注，1就是中间变化的底注 */
    isShow: number, 
}

/** 比赛玩家排名信息 */
export interface inf_MatchUserRankInfo {
    rank: number,
    rankTotal: number,
}

/** 比赛玩家阶段信息 */
export interface inf_MatchUserStageInfo {
    /** 阶段 1:打立出局 2:定局移位 3:定局积分 */
    stage: number,
    /** 阶段状态 1是开始，2是结束 */
    state: number,
}

/** 比赛轮结束信息 */
export interface inf_MatchRoundInfo {
    /** 阶段 1:打立出局 2:定局移位 3:定局积分 */
    stage: number,
    stageName: number,
    /** 剩余牌桌 */
    notFinishTable: number,
    /** 当前排名 */
    rank: number,
    /** 排行榜 */
    rankList: {
        rank: number,
        score: number,
        nick: string,
    }[],
    /** 当前轮（定局积分阶段才有值） */
    roundIndex: number,
    /** 总参赛人数 */
    playerNum: number,
    /** 总轮数（定局积分阶段） */
    roundNum: number,
    /** 轮信息（定局积分） */
    roundInfo: {
        number: number,
    }[]
}

export interface inf_MatchPropInfo {
    type: number,
    value: number,
}

/** 比赛奖励信息 */
export interface inf_MatchAwardInfo {
    configid: string,
    hasAward: number,
    rank: number,
    playerNum: number,
    awardInfo: inf_MatchPropInfo[],
    myProps?: inf_MatchPropInfo[], // 用户当前身上携带的道具ID和对应的数量
}

/** 比赛重连信息 */
export interface inf_MatchReconnectInfo {
    id: number,
    gameid: number,
    idReal: number,
    type: number,
    isPlaying: number,
}

//////////////////////////////// 私人房 /////////////////////////////

export interface inf_PrivateRounds {
    total: number,
    current: number,
}
/** 私人房房间数据 */
export interface inf_PrivateRoomData {
    /** 游戏ID */
    gameId: number,
    /** 房间ID 短 */
    tableId: number,
    /** 房间ID 长 */
    tableIdLong: number,
    /** 服务器ID */
    serverId: number,
    /** 房间类型(0:银币房, 1:金条房, 3:积分房) */
    tableType: number,
    /** 场次Id */
    roomLevel: number,
    /** 当前人数 */
    userCount_on: number,
    /** 最大人数 */
    userCount_max: number,
    /** 银币要求 */
    requireMoney: number,
    /** 底注 */
    baseChip: number,
    /** 是否允许逃跑 */
    isCanEscape: boolean,
    /** 倍数 */
    times: number,
    /** 局数 */
    rounds: number,
    /** 子游戏扩展字段 */
    param: string,
    /** 创建玩家 */
    creator: number,
}

/** 私人房房间配置 */
export interface inf_PrivateRoomTableConfig {
    /** 解散开关0： 关闭；1：开启 */
    dismissFlag: number,
    dismissTime: number, //解散超时时间
}

/** 私人房房间信息 */
export interface inf_PrivateRoomTableInfo {
    /** 房间ID */
    tableId: number,
    /** 房间ID（长） */
    tableIdLong: number,
    /** 私人房超时踢出时间 */
    time: number,
    /** 是否能逃跑 */
    isCanEscape: boolean,
}

/** 私人房房主信息 */
export interface inf_PrivateRoomMasterInfo {
    /** 房主id */
    userId: number,
    /** 重连标识 */
    reconnectFlag: number,
    /** 房间记录标记 */
    tableKey: string,
}

export interface inf_PrivateRoomUserInfo {
    /** 昵称 */
    nickName: string,
    /** 性别 */
    sex: number,
    /** 头像 */
    avatar: string,
}

/** 私人房踢人信息 */
export interface inf_PrivateRoomKickInfo {
    /** 发起踢人的玩家id */
    sUid?: number,
    /** 发起踢人的玩家昵称 */
    sName?: string,
    /** 被踢的玩家id */
    tUid?: number,
    /** 被踢的玩家昵称 */
    tName?: string,
    /** 错误码 */
    errorcode?:number,
}

/** 私人房换座信息 */
export interface inf_PrivateRoomChangeSeatInfo {
    /** 申请换座的玩家id */
    sUid: number,
    /** 申请换座的玩家信息 */
    sUserInfo?: inf_PrivateRoomUserInfo,
    /** 申请换座的玩家座位id */
    sSeatId: number,
    /** 被申请换座的玩家id */
    tUid: number,
    /** 被申请换座的玩家信息 */
    tUserInfo?: inf_PrivateRoomUserInfo,
    /** 被申请换座的玩家座位id */
    tSeatId: number,
    /** 回复是否同意换座，1：同意，0：不同意 */
    replyType?: number,
}

/** 私人房换座结果信息 */
export interface inf_PrivateRoomChangeSeatResultInfo {
    /** 换座结果 0 换座失败 1 换座成功 */
    result: number,
    /** 换座数量 */
    count?: number,
    /** 换座列表 */
    change?: {
        uid: number,
        seatId: number,
    }[],
    /** 错误码 */
    errorcode?: number,
    /** 申请换座的玩家id */
    sUid?: number,
    /** 被申请换座的玩家id */
    tUid?: number,
}

/** 私人房结算信息 */
export interface inf_PrivateRoomSettleInfo {
    /** 场次id */
    roomLevel: number,
    /** 玩法类型 */
    playerMode: number,
    /** 底注类型 */
    baseChipType: number,
    /** 底注 */
    baseChip: number,
    /** 倍数 */
    multiple: number,
    /** 桌子类型（金条、银币、积分） */
    tableType: number,
    /** 总局数 */
    roundsTotal: number,
    /** 当前局数 */
    roundsCurrent: number,
    /** 状态(1 正常结算； 2 总结算； 3 重连； 4中途离开； 5 重置数据) */
    state: number,
    /** 中途离开玩家 uid */
    leaveUserId: number,
    /** 玩家积分列表 */
    record: {
        userId: number,    
        currscore: number,   
        wlscore: number,
    }[],
    /** 玩家积分列表 */
    recordList: {
        userId: number,
        userInfo: inf_PrivateRoomUserInfo,
        currscore: number,   
        wlscore: number,
        winCount: number,
        loseCount: number,    
        roundsCount: number,   
        list: {
            wlscore: number,
            leftScore: number,
        }[],
    }[],
    /** 结算时间 */
    time: number,
    /** 子游戏扩展参数 */
    gameExtParams: string,
}

/** 私人房结算界面信息 */
export interface inf_PrivateRoomSettleViewInfo {
    /** 总局数 */
    roundsTotal: number,
    /** 当前局数 */
    roundsCurrent: number,
    /** 结算时间 */
    time: number,
    /** 玩家积分每局变化列表 */
    recordList: {
        userId: number,
        userInfo: inf_PrivateRoomUserInfo,
        isWiner: boolean,
        isUser: boolean,
        currscore: number,  
        list: {
            wlscore: number,
            leftScore: number,
        }[],
    }[],
}

//私人房解散0x7046消息
export interface inf_PrivateRoomDissmissInfo {
    /** 当前操作的玩家id */
    applyUserId: number,
    /** 当前是否为发起解散操作 */
    isReqDismiss: boolean,
    /** 自己的id */
    myUserId: number,
    /** 操作玩家的昵称 */
    nickName: string;
    /** 操作结果 */
    // users: [{name:string,head_url:string,optType:number,uid:number,sex:number}],
    users: any[],
    /** 用户列表 */
    players: any[], 
    /** 解散的原因 */
    reason: string,
}

//私人房在线状态 0x7047消息
export interface inf_PrivateRoomOnlineStatus {
    /** 用户状态{userId：用户id，status：在线状态（>=1：在线， 0：离线）} */
    users: any[]
    /** 扩展信息 */
    ext: any,
}

//私人房再来一轮 0x7038消息
export interface inf_PrivateRoomContinue {
    /** 用户id */
    mid: number,
    /** 用户座位id */
    seatid: number,
    /**是否准备 1：已准备 */
    isReady: number,
    /**用户信息 */
    userInfo: string,
    /**用户资产 */
    money: number,
}

/** 私人房分享信息 */
export interface inf_PrivateRoomShareInfo {
    /** 分享类型 */
    shareType: number,
    /** 分享数据 */
    shareValue: string,
}

/** 搜索类型枚举 */
export enum inf_PrivateRoomSearchType {
    Join = 0,  // 输入房间号搜索房间信息
    Game = 1,  // 游戏中搜索房间信息
    Invite = 2, // 邀请搜索房间信息
}

/** 私人房搜索信息 */
export interface inf_PrivateRoomSearchInfo {
    /** 搜索类型 */
    searchType: inf_PrivateRoomSearchType,
    /** 搜索关键字 */
    searchKeyword: string,
    /** 搜索参数 */
    searchParam?: any,
}

/** 私人房邀请玩家信息 */
export interface inf_PrivateRoomInviteUserInfo {
    /** 用户加入时间戳 */
    time: number,
    /** 用户信息 */
    userInfo: {
        platform?: string,
        mid: number,
        nick: string,
        sex: number,
        avatar: string,
    }
}

/** 私人房邀请房间信息 */
export interface inf_PrivateRoomInviteRoomInfo {
    /** 房间号 */
    tableId: number,
    /** 房间参数 */
    param: {},
}

/** 私人房邀请信息 */
export interface inf_PrivateRoomInviteInfo {
    /** 关键字 */
    key: string,
    /** 用户列表 */
    userList: {[key: string]: inf_PrivateRoomInviteUserInfo},
    /** 房间信息 */
    roomInfo: inf_PrivateRoomInviteRoomInfo,
}

/** 私人房广播信息 */
export interface inf_PrivateRoomInviteBroadcastInfo {
    /** 操作mid */
    mid: number
    /** 操作 */
    operate: string,
    /** 参数 */
    param: {},
}

/**请求加入游戏回复 */
export interface inf_JoinGame {
    roomId: number;
    serverId: number;
    roomIp: string;
    roomPort: number;
    hasIngame: number;
    level: number;
    gameId: number;
}

/**破产礼包 */
export interface inf_BankRuptGiftPack {
    role_skill: {
        skill_icon: string, // 技能加成图标
        skill_desc: string, //技能加成描述
    },
    giftPack: {
        id: number; // 商品id
        name: string; // 奖励名称
        price: string; // 商品介个
        icon: string; // 图片地址
        payData?: any; // 商品支付信息
        priceDsc?: string; // 商品价格描述
    }[],
}

/**场次升降场礼包 */
export interface inf_RoolLevelGiftPack {
    packArr: {
        addNum: number; // 获取的数量
        goodId: string; // 商品id
        num: string; // 奖励数量
        price: string; // 商品价格
        leftmapArr: string; // 图片地址
        totalNum: string; // 总数量
        payData?: any; // 商品信息
        priceDsc?: string; // 商品价格描述
    }[],
}

/**房间互动道具配置 */
export interface inf_RoonPropConfig {
    free: {
        type: number;	    //道具类型
        sort: number;	    //排序
        allow_num: number;	//非免费数量
        free_num: number;	//免费数量
        priceDsc?: string; // 商品价格描述
    }[],
    notfree: {
        type: number;	    //道具类型
        sort: number;	    //排序
        allow_num: number;	//非免费数量
        free_num: number;	//免费数量
        priceDsc?: string; // 商品价格描述
    }[],
}

/**兑换商城tab配置 */
export interface inf_DiamondTabConfig {
    id: number; // 标签ID
    event_icon: string; // 角标url 1.hot标志 2.期限 3.下载所有图片
    showtype: number; // 获取商品列表需要
    name: string; // 标题
    sort: number; // 排序
    begintime: number; // 开始时间
    endtime: number; // 结束时间
}
/**兑换商城tab配置 */
export interface inf_DiamondShopConfig {
    isJyb: number; // 1:旧版本兑换券
    gid: number; // 物品ID
    url: string; // 物品url

    limit_per_user: number; // 今日可兑换的数量
    exchange: number; // 今日已经兑换的数量

    is_limit_time: number; // 1: 限时兑换
    limit_time_diamond: number; // 限时兑换时，需要的兑换券数量
    diamond: number; //  兑换券需要的数量

    gnum: number; // 剩余数量，0：已经售罄
    gname: string; // 物品名称
    begintime: string; // 可兑换的开始时间
    endtime: string; // 可兑换的结束时间
    type: number; // (商品类型:1为银币物品，2为话费，3为实物)
    showtype: number; // 展示类型(1=>普通,2=>显示标签)

    count_goods: number; // 每天商品兑换数量
    /**1:无限制 -1:兑换上限 -2:已告罄 */
    allow_status: number; 
    is_limit_num: number; // 是否开启兑换限制，0:否1:是
}
export interface inf_DiamondRecord {
    /**消耗的兑换券数量 */
    diamond: number,
    /**物品名称 */
    gname: string,
    /**获得的数量 */
    num: number,
    /**订单号 */
    orderid: string,
    /**手机号码(type为2、3时返回) */
    phone?: string,
    /**收货人(type为3时返回) */
    name?: string,
    /**收货地址(type为3时返回) */
    addr?: string,
    /**订单状态：0为失败，1为完成，2为未填写发货信息 */
    status: number,
    /**发货状态名称 */
    status_name: string,
    /**时间 */
    time: string,
    /**商品类型：1为银币，2为话费，3为实物 */
    type: number,
    /**快递公司名称 */
    express_name?: string,
    /**快递单号 */
    express_no?: string,
}
/**直播活动配置 */
export interface inf_LiveactConfig {
    /** 任务id */
    id: number,
    /** 任务名称 */
    name: string,
    /** 奖励icon */
    img: string,
    /** 任务类型 1-开启直播 2-当天累计直播时长 3-当天直播局数 */
    type: number,
    /** 奖励数量 */
    award_num: number,
    /** 任务必须完成数量 */
    num: number,
    /** 任务已完成数量 */
    finish_num:	number,
    /** 状态 0-去完成 1-可领取 2-已领取 */
    status:	number,
}

/** 游戏结算数据 */
export interface inf_GameSettleData {
    BaseScore: number,
    boomScore: number,
    cards: number[],
    cardTypeMultiple: number,
    cDirectWinUid: number,
    cMultipleInfo: {},
    commonMultiple: number,
    exp: number,
    finalMultiple: number,
    fixLandLordOpInfo: {},
    isPangGuan: boolean,
    isTriggerYxbd: boolean,
    isTuoGuan: boolean,
    money: number,
    personalMultiple: number,
    pMultipleInfo: {},
    rank: number,
    seatId: number,
    teamFiveTenKScore: number,
    teamId: number,
    teamSettleMultiple: number,
    turnBei: number,
    turnMoney: number,
    uid: number,
    winType: number,
}

export interface in_RoomLevelChange {
	level?: number | null//目标场次level
	flag?: number | null//降级=-1   升级=1
	exp?: number | null//经验值，目前不送经验
	msg?: number | null//信息
	baseChip?: number | null//目标场次的底注
	dis?: number | null//flag==-1时表示持有银币与原场次银币的差额   flag==1时暂时为0
}

// 超级狂欢礼包
export interface in_SuperPayConfig{
    stime: number,              //开始时间
    etime: number,              //结束时间
    rule: string,               //规则说明
    cycle: number,              //循环 1-活动期间内 2-每天
    gifts:in_SuperPayItem[],    //	内容配置
    hasRewarded?: Function,     //奖励是否已经全部领取完成
    canReward?: Function,       //是否有奖励可领取
    checkRedFun?: Function,       //是否有红点
}
export interface in_SuperPayItem{
    id: number,         //礼包id
    status: number,     //状态 0-未 1-已领取
    type:number,        //物品id
    num:number,         //物品数量
    gid:number,         //商品id
    good_price:number,  //商品价格，价格为0：免费领取
    valid: boolean,     //是否有效
}