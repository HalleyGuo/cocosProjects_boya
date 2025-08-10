/* eslint-disable */
/** @format */

import { Common } from './Common';
// This is code generated automatically by the proto2api, please do not modify
/** Namespace Common. */
export namespace Game {

    export interface LoginRequest {
    //  @int32
    uid: number;
    roomInfo: Common.RoomInfo;
    //  @int32
    errCode: number;
    }

    export interface CommonRequest {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @int32
    errCode: number;
    }

    export interface UserState {
    //  @int32
    uid: number;
    //  @int32
    state: number;
    //  @bool
    flag: boolean;
    }

    export interface StateList {
    states: UserState[];
    }

    export interface SitDownRequest {
    //  @int32
    uid: number;
    //  @int32
    seat: number;
    //  @int32
    swUid: number;
    //  @int32
    swSeat: number;
    //  @int32
    errCode: number;
    }

    export interface DealCards {
    dealCards: DealCardInfo[];
    }

    export interface DealCardInfo {
    //  @int32
    uid: number;
    //  @int32
    cards: number[];
    //  @int32
    count: number;
    }

    export interface OpUsers {
    //  @int32
    users: number[];
    //  @int32
    countdown: number;
    }

    export interface RevoRequest {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @int32
    errCode: number;
    //  @int32
    isReplay: number;
    }

    export interface RevoResult {
    //  @int32
    revoUid: number;
    //  @int32
    oppoUid: number;
    //  @int32
    winner: number;
    //  @int32
    rank: number;
    }

    export interface BuyCardResult {
    buyCards: Common.BuyCardInfo[];
    }

    export interface PlayStart {
    //  @int32
    uid: number;
    qshInfo: QshInfo;
    //  @int32
    type: number;
    }

    export interface QshInfo {
    //  @bool
    flag: boolean;
    payCards: Common.PayCardInfo[];
    }

    export interface OpUser {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @bool
    isNew: boolean;
    //  @int32
    countdown: number;
    //  @int32
    dianUid: number;
    }

    export interface RoomState {
    //  @int32
    state: number;
    //  @bool
    flag: boolean;
    }

    export interface GameResult {
    results: UserResult[];
    multiples: GameMultiple[];
    }

    export interface GameMultiple {
    //  @int32
    id: number;
    //  @int32
    multiple: number;
    }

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
    winTotal: number;
    //  @int32
    exp: number;
    //  @int32
    rank: number;
    //  @int32
    dianScore: number;
    //  @int32
    menScore: number;
    //  @int32
    shaoScore: number;
    //  @int32
    laScore: number;
    //  @int32
    teamScore: number;
    //  @int32
    winAdd: number;
    //  @int32
    winType: number;
    //  @int32
    leftCards: number[];
    //  @bool
    tuoGuanPunish: boolean;
    }

    export interface RtnTributeStart {
    //  @int32
    users: number[];
    info: RtnTributeInfo;
    //  @int32
    countdown: number;
    }

    export interface RtnTributeInfo {
    //  @int32
    uid: number;
    //  @int32
    num: number;
    //  @int32
    cards: number[];
    rtnCards: Common.PayCardInfo[];
    //  @int32
    errCode: number;
    }

    export interface PayTributeResult {
    payCards: Common.PayCardInfo[];
    }

    export interface ShaoResult {
    //  @int32
    fromUid: number;
    //  @int32
    toUid: number;
    //  @int32
    state: number;
    //  @int32
    otherUid: number;
    }

    export interface MenResult {
    //  @int32
    fromUid: number;
    //  @int32
    toUid: number;
    //  @int32
    rank: number;
    }

    export interface AntiTributeResult {
    antiTributes: AntiTributeInfo[];
    }

    export interface AntiTributeInfo {
    //  @int32
    uid: number;
    //  @int32
    type: number;
    //  @int32
    cards: number[];
    //  @int32
    helpId: number;
    }

    export interface ShaoRequest {
    //  @int32
    uid: number;
    //  @int32
    opcode: number;
    //  @int32
    errCode: number;
    //  @int32
    shaoId: number;
    }
}
