/* eslint-disable */
/** @format */

// This is code generated automatically by the proto2api, please do not modify

export namespace Common {
  export interface GameUserInfo {
    platform?: string,
    appid: number;
    avatar_b: string; // 头像
    avatar_m: string;
    avatar_s: string;
    cid: number;
    city: string;
    crystal: number;
    diamond: number; // 钻石
    drawCount: number; // 抽卡次数
    exp: number;// 经验
    gold: number; // 金币
    headBox: string; // 头像框
    ladderScore: number; // 段位积分
    level: string; // 等级
    loseCount: number; // 输局数
    m_identity: number; // 身份
    money: number; // 银币
    nickName: string; // 昵称
    sex: number; // 性别
    userId: number; // 用户id
    winCount: number; // 赢局数
    friendTotal?: (number | -1); // 私人房总局数
    friendWin?: (number | -1); // 私人房赢局数
    vipLevel?: (number | -1); // vip等级
    ladderRank?: (number | 0); // 天梯排名
}
  // 玩家信息
  export interface UserInfo {
    // 座位号 @int32
    seatId: number;
    // userId @int64
    userId: number;
    // 是否准备(0，1) @int32
    isReady: number;
    // 是否托管(0，1) @int32
    isAi: number;
    // 是否在线(0，1) @int32
    isOnline: number;
    // 钱 @int64
    money: number;
    // 玩家金币变化 @int64
    turnMoney: number;
    strUserInfo: string;
    //  @int32
    cards: number[];
    //  @int32
    cardCount: number;
    //  @int32
    rank: number;
    // 大部分游戏结算还是用到了身份信息 @int32
    identity: number[];
    gameUserInfo?: GameUserInfo;
  }

  // 房间信息
  export interface RoomInfo {
    // 房间等级 @int32
    level: number;
    // 底注 @int32
    baseChip: number;
  }

  // C2S:用户所取消的操作码
  export interface UserCancel {
    // 操作码 @int64
    code: string;
  }

  // Lua报错
  export interface LuaError {
    //  @int32
    errCode: number;
    msg: string;
  }

  export interface TimerInfo {
    // userid @int64
    uid: number;
    // 定时器ID @int64
    uniqueId: string;
    // 剩余时间 @int32
    time: number;
  }

  // 登陆信息
  export interface LoginInfo {
    roomInfo: RoomInfo;
    user: UserInfo;
    others: UserInfo[];
    syncData: SyncData[];
    processInfo: ProcessInfo;
    //  @bool
    isReconnect: boolean;
    timerList: TimerInfo[];
  }

  export interface ProcessInfo {
    //  @int32
    startTime: number;
  }

  export interface GameMessage {
    //  @int64
    header: string;
    body: string;
  }

  // 数据变化
  export interface SyncData {
    field: string;
    data: string;
    //  @int32
    uid: number;
  }

  // 选择手牌
  export interface SelCardInfo {
    //  @int64
    uid: number;
    //  @int32
    number: number;
    //  @int32
    time: number;
  }

  // 通用操作信息
  export interface GeneralOpInfo {
    //  @int64
    uid: number;
    opInfo: GeneralOpUnit[];
    //  @int32
    time: number;
  }

  // 单元操作信息
  export interface GeneralOpUnit {
    //  @int32
    opCode: number;
    //  @int32
    opData: number[];
  }

  // 多玩家操作信息
  export interface MultipleOpUser {
    opUsers: GeneralOpInfo[];
  }

  // 主花色信息
  export interface ZhuHuaSeInfo {
    //  @int32
    zhuHuaSe: number;
  }

  // 操作结果
  export interface GeneralOpResult {
    //  @int64
    uid: number;
    //  @int32
    opCode: number;
    //  @int32
    opData: number[];
    //  @int32
    errCode: number;
    //  @int32
    opCardType: number;
    //  @int64
    maxUid: string;
    // 判斷是否是首局 @int32
    totalGame: number;
  }

  // 发牌信息
  export interface DealCardInfo {
    dealCards: UserCardInfo[];
    //  @int32
    firstCard: number;
  }

  // 玩家手牌信息
  export interface UserCardInfo {
    //  @int64
    uid: number;
    // 其他玩家只广播手牌数量 @int32
    count: number;
    // 当前玩家广播牌值 @int32
    cards: number[];
    //  @int32
    seatId: number;
  }

  export interface GameStart {
    //  @int32
    totalGame: number;
  }

  // 用户游戏结果信息
  export interface UserResult {
    //  @int64
    uid: number;
    //  @int32
    seatId: number;
    //  @int32
    money: number;
    //  @int32
    turnMoney: number;
    //  @int32
    exp: number;
    //  @int32
    rank: number;
    //  @int32
    leftCards: number[];
    // extend Common.UserResult { @int32
    bombScore: number;
    //  @int32
    totalScore: number;
    //  @int32
    winType: number;
    // 游戏类型1v3,2v2,3v1 @int32
    gameType: number;
    // 队友列表 @int32
    friends: number[];
    // 被关的牌 @int32
    leftJokerCards: number[];
    // 托管惩罚标记
    // } @int32
    penaltyInfo: number;
  }

  // 游戏结果信息，包含所有用户结果信息
  export interface GameResult {
    results: UserResult[];
    // extend Common.GameResult { @int32
    cardCaller: number;
    // 亮的牌
    // } @int32
    cards: number[];
  }

  // 玩家进牌信息
  export interface PayCardInfo {
    //  @int64
    fromUid: string;
    //  @int64
    toUid: string;
    //  @int32
    cards: number[];
  }

  // 阵营抓分情况
  export interface CampScoreInfo {
    // 扣底类型
    kouDiType: string;
    // 总共得到的分数 @int32
    totalScore: number;
    // 当前一圈得到的分数 @int32
    curScore: number;
  }

  export interface BlankMsg {}

  export interface ExchangeCardInfo {
    //  @int64
    uid1: string;
    //  @int64
    uid2: string;
    //  @int32
    cards1: number[];
    //  @int32
    cards2: number[];
  }

  // 打牌开始
  export interface PlayCardStart {
    // 玩家id @int64
    uid: number;
    // 是否新的一回合 @bool
    isNew: boolean;
    // 时间 @int32
    time: number;
    // 不能打出的排列表 @int32
    banCards: number[];
  }

  // 打牌结果
  export interface PlayCardResult {
    //  @int64
    uid: number;
    // 出，不出选择 @int32
    opCode: number;
    // 出牌列表 @int32
    opData: number[];
    // 牌型 @int32
    cardType: number;
    // 牌型基准牌值 @int32
    cardByte: number;
    //  @int32
    errCode: number;
    //  @int32
    maxUid: number;
    // 打牌出错时剩余时间 @int32
    leftTime: number;
    // 用于同步手牌信息 @int32
    handCards: number[];
    // 客户端玩家要不起时超时操作 @bool
    isTimeOut: boolean;
    // 不能打出的排列表 @int32
    banCards: number[];
    // 是否是首出 @bool
    isNew: boolean;
  }

  // This the module of UserBeiShuInfo
  export namespace UserBeiShuInfo {
    export interface BeiShuUnit {
      //  @int64
      uid: number;
      //  @int32
      oldBeishu: number;
      //  @int32
      newBeishu: number;
      opStr: string;
    }
  } // 用户倍数变化
  export interface UserBeiShuInfo {
    beiShuInfo: UserBeiShuInfo.BeiShuUnit[];
    anims: string;
  }

  // This the module of UserMoneyInfo
  export namespace UserMoneyInfo {
    export interface MoneyUnit {
      //  @int64
      uid: number;
      //  @int32
      changedMoney: number;
    }
  } // 用户钱币变化
  export interface UserMoneyInfo {
    moneyInfo: UserMoneyInfo.MoneyUnit[];
  }

  // 玩家身份变化
  export interface identityInfo {
    //  @int32
    userId: number;
    // 大部分游戏结算还是用到了身份信息 @int32
    identity: number[];
    // 交互ID
    anims: string;
  }

  // 玩家排名变化
  export interface rankInfo {
    //  @int32
    userId: number;
    //  @int32
    rank: number;
    // 交互ID
    anims: string;
  }

  // 扣底类型
  export interface KouDiInfo {
    // 闲家扣底类型     1为庄家保底，2-5为闲家扣底，分别为单扣，双扣，姐妹扣，公孙扣 @int32
    koudiType: number;
    // 勾下来、幺下来、带帽、反带帽动画 @int32
    gydf: number;
    // 底牌 @int32
    cards: number[];
  }

  // 同步数据
  export interface syncData {
    field: string;
    data: string;
    //  @int64
    uid: number;
  }

  // This the module of SpecialCardsInfo
  export namespace SpecialCardsInfo {
    export interface SpecialCardsUnit {
      //  @int32
      uid: number;
      //  @int32
      cards: number[];
    }
  }
  export interface SpecialCardsInfo {
    info: SpecialCardsInfo.SpecialCardsUnit[];
    // 交互ID
    anims: string;
  }

  export interface UserCanLiangInfo {
    //  @int32
    seatId: number;
    //  @int64
    uid: number;
    //  @int32
    cards: number[];
    //  @int32
    time: number;
  }

  export interface LiangPaiUnit {
    //  @int64
    uid: number;
    //  @int32
    opCode: number;
    // 玩家展示亮的牌列表 @int32
    opData: number[];
  }

  export interface UserLiangPaiResult {
    // 选择亮牌的玩家
    lightCardUser: LiangPaiUnit;
    // 被动跟亮牌的玩家
    followers: LiangPaiUnit[];
    // 剩余时间 @int32
    leftTime: number;
  }

  export interface SettleData {
    settleData: string;
  }

  export interface BaseChipTimes {
    // 底注倍数 @int32
    times: number;
  }

  export interface UserScore {
    //  @int32
    uid: number;
    //  @int32
    score: number;
  }

  export interface ScoreData {
    scoreData: UserScore[];
  }

  // 叫分选项
  export interface JiaoFenInfo {
    // 可选项 @int32
    choice: number[];
    // 当前已选分数 @int32
    curScore: number;
    // 定时器剩余时间 @int32
    leftTime: number;
    // 当前轮到的玩家的uid @int32
    curUid: number;
    // 发送给对应玩家的uid @int32
    uid: number;
  }

  // 叫分结果
  export interface JiaoFenResult {
    // 叫分结果 @int32
    result: number;
    // 操作码 @int32
    opCode: number;
    //  @int32
    uid: number;
    // 底牌信息 @int32
    holeCard: number[];
    // 倍数信息 @int32
    multipleNumber: number;
    // 庄家id @int32
    bankerId: number;
  }

  // 玩家将底牌收入信息
  export interface holeCardInfo {
    // 底牌信息 @int32
    holeCard: number[];
    // 收入底牌玩家的id @int64
    addCardsUid: string;
  }

  export interface RengpaiData {
    //  @int64
    uid: number;
    // 扔牌时间 @int32
    time: number;
    // 可以扔的牌 @int32
    opData: number[];
  }

  export interface RengpaiResult {
    //  @int64
    uid: number;
    // 扔牌时间 @int32
    leftTime: number;
    // 可以扔的牌 @int32
    opData: number[];
    //  @int32
    opCode: number;
    //  @bool
    isShow: boolean;
  }

  // 贡开始
  export interface TributeStart {
    // 玩家id列表 @int64
    uid: number[];
    // 贡牌 @int32
    opData: number[];
    // 时间 @int32
    time: number;
  }

  // 贡信息列表
  export interface TributeSelectedUnit {
    //  @int32
    uid: number;
    //  @int32
    index: number;
    //  @int32
    byte: number;
    //  @int32
    selectBackCard: number;
  }

  // 贡信息结果列表
  export interface TributeSelectedData {
    selectedData: TributeSelectedUnit[];
  }

  // 好牌测试信息
  export interface GoodCardTestInfo {
    // 前端提交测试局数 @int32
    times: number;
    // 后端计算结果,通过Json传到客户端
    result: string;
  }

  // 叫地主阶段通用操作广播协议
  export interface FixLandLordOpInfo {
    choice: FixLandLordOpUnit[];
    //  @int32
    time: number;
    // 当前操作的玩家的uid @int64
    curUid: string;
    // 接收消息玩家的uid @int64
    uid: number;
    //  @int32
    opCode: number;
    // 最后操作玩家的uid @int64
    lastUid: string;
  }

  export interface FixLandLordOpUnit {
    //  @int32
    opCode: number;
  }

  export interface GameBreakUserInfoUnit {
    //  @int32
    uid: number;
    nickName: string;
    //  @int32
    money: number;
    //  @int32
    moneyAfter: number;
  }

  export interface GameBreakInfo {
    userInfo: GameBreakUserInfoUnit[];
  }

  export interface ClientChangeEvent {
    event: string;
  }

  // This the module of DirectGameOverInfo
  export namespace DirectGameOverInfo {
    export interface UserHandCardsInfo {
      //  @int32
      uid: number;
      //  @int32
      cards: number[];
      //  @bool
      isSpecialSettle: boolean;
      // 特殊牌列表 @int32
      liangOpData: number[];
    }
  }
  export interface DirectGameOverInfo {
    // 玩家id @int32
    uid: number;
    // 手牌信息
    handCardInfo: DirectGameOverInfo.UserHandCardsInfo[];
  }

  export interface YaoCardInfo {
    // 玩家id @int32
    uid: number;
    // 操作码 @int32
    opCode: number;
    // 要牌列表 @int32
    opData: number[];
    //  @int32
    time: number;
    //  @int32
    index: number;
  }

  // 玩家手牌数据
  export interface SyncUserHandCards {
    //  @int32
    uid: number;
    //  @int32
    handCards: number[];
  }

  // 玩家换牌数据
  export interface ChangCardInfo {
    // 接收消息玩家的uid @int32
    uid: number;
    // 当前操作玩家的uid @int32
    curUid: number;
    // 可以提起的牌 @int32
    tipCards: number[];
    // 可以提起牌最多的数量 @int32
    num: number;
    // 剩余时间 @int32
    time: number;
    // 更换回来的牌 @int32
    changeCards: number[];
    // 从手中换出去的牌 @int32
    throwCards: number[];
    // 操作码 @int32
    opCode: number;
    // 提交可操作的牌 @int32
    opData: number[];
    // 牌型 @int32
    cardType: number;
    // 牌型基准牌值 @int32
    cardByte: number;
  }
}
