/* eslint-disable */
/** @format */

// This is code generated automatically by the proto2api, please do not modify
/** Namespace Common. */
export namespace Common {
  // 闷人信息
  export interface MenInfo {
    //  @int32
    fromUid: number;
    //  @int32
    toUid: number;
    //  @int32
    rank: number;
  }

  // 烧牌信息
  export interface ShaoInfo {
    //  @int32
    fromUid: number;
    //  @int32
    toUid: number;
    //  @int32
    count: number;
  }
  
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

  // 玩家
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
    strUserInfo: string;
    // 原始手牌 @int32
    origCards: number[];
    // 剩下的手牌 @int32
    leftCards: number[];
    //  @int32
    cardCount: number;
    //  @int32
    rank: number;
    //  @int32
    revoStat: number;
    //  @int32
    dianStat: number;
    //  @int32
    xuanStat: number;
    //  @bool
    isMen: boolean;
    //  @int32
    shaoStat: number;
    //  @int32
    buy4Stat: number;
    //  @int32
    playStat: number;
    //  @int32
    tributeStat: number;
    gameUserInfo?: GameUserInfo
  }

  // 连打信息
  export interface ContInfo {
    //  @bool
    flag: boolean;
    //  @int32
    num: number;
    //  @int32
    total: number;
    brokeInfo: BrokeInfo;
    offlineInfo: OfflineInfo;
  }

  export interface BrokeInfo {
    //  @int32
    users: number[];
  }

  export interface OfflineInfo {
    punishs: ContMoney[];
    awards: ContMoney[];
  }

  // 连打金钱信息
  export interface ContMoney {
    //  @int32
    uid: number;
    //  @int32
    money: number;
  }

  export interface RoomCfg {
    //  @int32
    level: number;
    //  @int32
    baseChip: number;
  }

  export interface RevoInfo {
    //  @int32
    revoUid: number;
    //  @int32
    oppoUid: number;
    //  @int32
    winner: number;
    //  @int32
    rank: number;
  }

  export interface PayCardInfo {
    //  @int32
    fromUid: number;
    //  @int32
    toUid: number;
    //  @int32
    cards: number[];
    //  @int32
    type: number;
    //  @int32
    num: number;
  }

  // 买牌信息
  export interface BuyCardInfo {
    //  @int32
    buyUid: number;
    //  @int32
    sellUid: number;
    //  @int32
    sellCard: number;
    //  @int32
    moneyCard: number;
    //  @int32
    cardValue: number;
    //  @int32
    errCode: number;
  }

  // 房间信息
  export interface RoomInfo {
    roomCfg: RoomCfg;
    //  @int32
    roomStat: number;
    user: UserInfo;
    others: UserInfo[];
    contInfo: ContInfo;
    payTributes: PayCardInfo[];
    rtnTributes: PayCardInfo[];
    buyCards: BuyCardInfo[];
    revoInfo: RevoInfo;
    curRound: GameRound;
    shareList: ShareInfo[];
    menList: MenInfo[];
    shaoList: ShaoInfo[];
  }

  export interface PlayInfo {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @int32
    cards: number[];
    //  @int32
    type: number;
    //  @int32
    extId: number;
    //  @int32
    errCode: number;
  }

  export interface GameRound {
    //  @int32
    users: number[];
    //  @int32
    opcode: number;
    //  @int32
    countdown: number;
    lastPlay: PlayInfo;
    lastRecord: PlayInfo;
  }

  export interface ShareInfo {
    //  @int32
    uid: number;
    //  @int32
    shareType: number;
    shareParam: string;
    //  @int32
    extend: number;
  }
}
