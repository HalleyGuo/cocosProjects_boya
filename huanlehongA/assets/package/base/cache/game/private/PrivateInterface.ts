/**
 * Name = PrivateInterface
 * URL = db://assets/cache/game/private/PrivateInterface.ts
 * Time = Thu Nov 09 2023 20:23:02 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

/** 参数类型 */
export enum PrivateInterfaceOptionType {
    Radio = "radio",
    Checkbox = "checkbox",
    Slider = "Slider",
}

/** 玩法选项信息 */
export interface PrivateInterfaceOptionInfo {
    /** 参数字段名 */
    itemKey: string,
    /** 参数类型 */
    itemType: PrivateInterfaceOptionType,
    /** 参数中文名 */
    itemName: string,
    /** 参数选项 */
    itemOptions: {id: number, key: number, name: string, configName?: string, custom?: {}}[],
    /** 参数布局 */
    itemVertical?: boolean,
    /** 参数默认数值 */
    itemDefault: number | number[] | null,
    /** 最大选项数量（用于布局） **/ 
    itemOptionsMax: number,
}

/** 游戏玩法描述信息 */
export interface PrivateInterfaceGameInfo {
    /** 参数标题 */
    itemName: string,
    /** 参数描述 */
    itemStr: string,
}

export interface PrivateInterface {
    /**
     * 获取游戏玩法信息 不同子游戏逻辑可能不一样 
     * @param gameId 游戏id
     * @param config 私人房配置
    */
    getPrivateRoomOptionInfo(gameId: number, config: any) : PrivateInterfaceOptionInfo[]
        
    /** 
     * 获取游戏玩法信息 不同子游戏逻辑可能不一样 
     * @param gameId 游戏id
     * @param config 私人房配置
     * @param param 私人房创建参数
    */
    getPrivateRoomGameInfo(gameId: number, config: any, param: string): PrivateInterfaceGameInfo[]
}