/**在线状态 */
export enum inf_ReconnectInfo{
    Offline = 0,
    Online = 1,
}

/**玩家出牌结果 */
export interface inf_OutCardInfo{
    /** 当前准备出牌玩家的服务端座位号*/
   curSeatId: number, 
   /**0：表示不能出任何牌, 1：表示首出，可以出任何牌 */
   curPutAny: number,
   /**上一家出牌操作玩家的服务端座位号 */
   preSeatId: number,
   /**是否超时出牌 0:false 1:true */
   autoFlag: number,
   /** 上家出牌的牌型，参考：GJConstant.HwCardType */
   cardType: number,
   /**出牌张数 */
   cardCount: number,
   /**出牌张数 */
   cardByte?: number,
   /**出牌的数组 */
   cards: number[],
   /**剩余牌数 */
   leftCardNum: number,
   /**是否是最大牌型 */
   maxCardFlag: number,
   /**同curSeatId, 当前准备出牌玩家的服务端座位号 */
   seatId: number,
   /**自定义操作码，参考GJConstant.PlayCardOPCode */
   opCode?: number,
   /** 当前准备出牌玩家ID*/
   userId?: number,
   nextUserId: number,
   outCardTime: number,
   voiceType: number,
   tableScore: number
}

/**游戏结束，显示桌面手牌 */
export interface inf_OverHandCardInfo{
    /**当前手牌的玩家ID */
    userId: number,
    /** 出牌的牌型，参考：GJConstant.HwCardType */
    cardType: number,
    /**出牌张数 */
    count: number,
    /**出牌的数组 */
    cards: number[],
    voiceType: number
}

export interface inf_GameRankInfo{
    /**排名 */
    rank: number,
    /**用户ID */
    userId?: number,
}