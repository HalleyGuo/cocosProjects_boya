/* eslint-disable */
/** @format */

import { Common } from './Common';

// This is code generated automatically by the proto2api, please do not modify
/** Namespace Game. */
export namespace Game {

  // 房间信息
  export interface RoomInfo {
    // 台费 @int64
    tai: string;
    // 底注 @int64
    di: string;
    // 座位号 @int32
    bankSeatId: number;
    // 场次level @int32
    roomLevel: number;
    // 扩展字段
    extendInfo: string;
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
    strUserInfo: string;
    //  @int64
    money: number;
    // 是否在线(0，1) @int32
    isOnline: number;
    //  @int32
    cards: number[];
    //  @int32
    rank: number;
    // 是否旁观 @int32
    isObseverUser: number;
    // 牌的数量 @int32
    cardCount: number;
    gameUserInfo?: GameUserInfo
  }

  export interface UserOperateHistory {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    // 废弃，因为客户端时间可能和服务器时间有差不好计算，直接算出给到客户端 @int32
    startTime: number;
    // 废弃，因为客户端时间可能和服务器时间有差不好计算，直接算出给到客户端 @int32
    timeout: number;
    // 报春操作
    baochunData: BaoChunResp;
    // 批复操作
    processBaochunData: BankerProcessBaoChunReq;
    // 打牌操作
    playData: Common.PlayInfo;
    //  @int32
    countdown: number;
  }

  // 服务器消息都以response结尾，客户端消息以request结尾
  // 登录(进桌)
  export interface UserLoginRoomResp {
    // 底注 @int32
    baseChip: number;
    // 桌子状态，1，wait，2play,3over @int32
    tableStat: number;
    // 用户信息
    user: UserInfo;
    // 其它用户信息
    others: UserInfo[];
    //  @int32
    roomStat: number;
    // 庄家id @int32
    bankerId: number;
    // 报春玩家 @int32
    baochunUserId: number;
    roomCfg: Common.RoomCfg;
    last: Common.PlayInfo;
    current: UserOperateHistory[];
  }

  // 游戏开始
  export interface GameStartResp {
    // 玩家列表 @int32
    players: number[];
  }

  // 定庄家
  export interface DingZhuangResp {
    // 庄家id @int32
    uid: number;
  }

  // 发牌
  export interface DealCardsResp {
    dealCards: DealCardInfo[];
  }

  export interface DealCardInfo {
    // 持有者 @int32
    uid: number;
    // 牌点数组 @int32
    cards: number[];
    // 牌数量 @int32
    count: number;
  }

  // 广播自然春玩家
  export interface ZiRanChunResp {
    // 春天玩家 @int32
    uid: number;
    // 牌型 @int32
    type: number;
    // 牌点数组 @int32
    cards: number[];
  }

  // 广播报春
  export interface BaoChunStart {
    // 玩家id @int32
    uid: number;
    // 倒计时 @int32
    countdown: number;
  }

  // 玩家选择是否报春
  export interface BaoChunResp {
    // 玩家id @int32
    uid: number;
    // 0 不报，1报 @int32
    isChooseBaoChun: number;
  }

  // 广播庄家批复报春玩家
  export interface BankerProcessBaoChunStart {
    // 玩家id @int32
    uid: number;
    // 倒计时 @int32
    countdown: number;
    // 庄家id @int32
    bankerId: number;
  }

  // 庄家批复报春玩家结果
  export interface BankerProcessBaoChunReq {
    // 庄家id @int32
    bankerId: number;
    // 报春玩家 @int32
    uid: number;
    // 庄家是否同意玩家报春，0不同意，1同意 @int32
    isAgree: number;
  }

  // 广播开始打牌(整个游戏开始)
  export interface PlayStartResp {
    // 玩家id @int32
    uid: number;
    // 是否新的一轮 @int32
    isNew: number;
    // 倒计时 @int32
    countdown: number;
    // 操作 @int32
    opcode: number;
  }

  // 广播用户开始出牌
  export interface UserPlayStartResp {
    // 玩家id @int32
    uid: number;
    // 是否新的一轮 @int32
    isNew: number;
    // 倒计时 @int32
    countdown: number;
    // 操作 @int32
    opcode: number;
    // 最后出牌数据
    lastPlayInfo: Common.PlayInfo;
  }

  // 通知玩家出牌
  export interface OutCardResp {
    // 玩家id @int32
    uid: number;
  }

  // 玩家出牌请求
  export interface OutCardReq {
    // 玩家id @int32
    uid: number;
    // 牌点数组 @int32
    cards: number[];
    // 牌数量 @int32
    count: number;
    // 0 不出，1出 @int32
    op: number;
  }

  // 游戏结束
  export interface GameOVerResp {
    results: UserResultResp[];
    // 是否旁观 @int32
    isObseverUser: number;
    // 自然春信息
    ziRanchunData: ZiRanChunResp;
  }

  export interface UserResultResp {
    // 玩家id @int32
    uid: number;
    // 剩余牌数 @int32
    leftCards: number[];
    // 赢得钱 @int32
    winMoney: number;
    // 剩余钱 @int32
    leftMoney: number;
    // 获得经验 @int32
    exp: number;
    // 是否获胜 0 不是， 1是 @int32
    isWiner: number;
    // 倍数 @int32
    multiple: number;
    // 是否自然春 0 不是， 1是,2是春天 @int32
    isZiranChun: number;
    // 底注 @int32
    baseChips: number;
    // 提示信息
    tips: string;
    // 是否春天 @int32
    isChuntian: number;
    // 是否报春 @int32
    isBaoChun: number;
  }

  export interface BroastAI {
    // 玩家id @int32
    uid: number;
    // 0表示取消托管，1表示托管 @int32
    isAI: number;
  }

  // 重连
  export interface UserReconnectResp {}
}
