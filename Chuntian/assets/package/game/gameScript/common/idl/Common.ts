/* eslint-disable */
/** @format */

// This is code generated automatically by the proto2api, please do not modify
/** Namespace Common. */
export namespace Common {
  // 打牌信息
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
    //  @bool
    isNew: boolean;
    //  @int32
    extraData: number[];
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
  }

  export interface RoomCfg {
    //  @int32
    level: number;
    //  @int32
    baseChip: number;
  }
}