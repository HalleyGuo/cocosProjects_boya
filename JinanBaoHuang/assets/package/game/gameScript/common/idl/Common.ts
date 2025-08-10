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

  // 排名信息
  export interface RankInfo {
    //  @int32
    uid: number;
    //  @int32
    rank: number;
  }
  
  export interface GameUserInfo {
    platform?:string,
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
    robotInfo?: {nick: string, url: string, userId: number, cid: number}; // 机器人信息
}

  // 玩家
  export interface UserInfo {
    // 座位号 @int32
    seatId: number;
    // userId @int64
    userId: number;
    strUserInfo: string;
    // 是否准备(0，1) @int32
    isReady: number;
    // 是否托管(0，1) @int32
    isAi: number;
    // 钱 @int64
    money: number;
    // 原始手牌 @int32
    cards: number[];
    //  @int32
    cardCount: number;
    //  @int32
    rank: number;
    //  @bool
    isMen: boolean;
    //  @int32
    playStat: number;
    gameUserInfo?: GameUserInfo;
    revoStat?: number,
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

  export interface RoomCfg {
    //  @int32
    level: number;
    //  @int32
    baseChip: number;
    //  @int32
    bombFlag: number;
  }

  // 房间信息
  export interface RoomInfo {
    //  @int32
    roomStat: number;
    roomCfg: RoomCfg;
    user: UserInfo;
    others: UserInfo[];
    buyCards: BuyCardInfo[];
    //  @int32
    king: number;
    //  @int32
    guard: number;
    //  @int32
    guardType: number;
    //  @int32
    guardCard: number;
    last: PlayInfo;
    current: PlayInfo[];
    menList: MenInfo[];
    multiples: MultipleInfo[];
    //  @int32
    rebels: number[];
  }

  // 打牌信息
  export interface PlayInfo {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @int32
    opdata: number[];
    //  @int32
    extraData: number[];
    //  @int32
    countdown: number;
    //  @bool
    isNew: boolean;
    //  @int32
    errCode: number;
  }

  export interface MultipleInfo {
    //  @int32
    type: number;
    //  @int64
    multiple: number;
  }
}
