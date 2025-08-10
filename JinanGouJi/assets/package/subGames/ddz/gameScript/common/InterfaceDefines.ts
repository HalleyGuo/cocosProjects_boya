

/** 记牌器重连数据结构 */
export interface inf_ReconnectCardNumData {
    /** 是否使用了记牌器 1：使用中 */
    isUseProp: number,
    /** 牌值数量，key：牌值，value：牌值对应的数量 */
    pokers: {},
}

/** 记牌器重连数据结构 */
export interface inf_UseCardNumData {
    /** 道具类型 */
    propType: number,
    /** 使用状态 */
    state: number,
    /** 使用数量 */
    useCount: number,
    /** 用户拥有数量 */
    useTotalCount: number,
    /**底牌数组 */
    bottomPoker?: number[],
    /**底牌类型 */
    landCardType?: number,
    /**底牌倍数 */
    landCardMul?: number,
}