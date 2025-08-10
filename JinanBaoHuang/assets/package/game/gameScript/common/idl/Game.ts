/* eslint-disable */
/** @format */

import { Common } from './Common';
// This is code generated automatically by the proto2api, please do not modify

/** Namespace Game. */
export namespace Game {
    // 发牌消息组，所有人的发牌消息
    export interface DealCards {
    dealCards: DealCardInfo[];
    }

    // 发牌消息
    export interface DealCardInfo {
    //  @int32
    uid: number;
    //  @int32
    cards: number[];
    //  @int32
    count: number;
    }

    // 买牌结果组，所有人的买牌信息
    export interface BuyCardResult {
    buyCards: Common.BuyCardInfo[];
    }

    // 叫保信息
    export interface ChooseGuardCard {
    // 用户ID @int32
    uid: number;
    // 3張以上的牌組 @int32
    cards: number[];
    //  @int32
    countdown: number;
    }

    // 保牌选择请求
    export interface GuardCardInfo {
    // 用户ID @int32
    uid: number;
    // 用户选择的保牌 @int32
    card: number;
    //  @int32
    errCode: number;
    }

    // 明暗保选择结果
    export interface GuardTypeInfo {
    //  @int32
    opcode: number;
    // 明保的保子id @int32
    guard: number;
    }

    // 显示造反类型
    export interface RebelTypeInfo {
    // 反贼id数组 @int32
    rebels: number[];
    // 保子id,2个人造反，势力全明 @int32
    guard: number;
    }

    // 打牌开始信息
    export interface PlayStart {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @bool
    isNew: boolean;
    //  @int32
    countdown: number;
    }

    // 房间状态信息
    export interface RoomState {
    //  @int32
    state: number;
    }

    // 游戏结果信息，包含所有用户结果信息
    export interface GameResult {
    results: UserResult[];
    multiples: Common.MultipleInfo[];
    menList: Common.MenInfo[];
    //  @int32
    king: number;
    //  @int32
    guard: number;
    }

    // 用户游戏结果信息
    export interface UserResult {
    //  @int32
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
    // 剩下的手牌 @int32
    leftCards: number[];
    //  @int32
    score: number;
    //  @int32
    winType: number;
    //  @bool
    tuoGuanPunish: boolean;
    }

    // 登基信息
    export interface AscendInfo {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @int32
    opdata: number[];
    //  @int32
    next: number;
    //  @int32
    errCode: number;
    }

    export interface RankInfo {
    //  @int32
    uid: number;
    //  @int32
    rank: number;
    }

    // 牌力信息
    export interface PokerPowerInfo {
    //  @int32
    uid: number;
    //  @int32
    pokerPower: number;
}
}
