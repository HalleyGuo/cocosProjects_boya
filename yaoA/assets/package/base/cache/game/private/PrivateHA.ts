/**
 * Name = PrivateHA
 * URL = db://assets/package/base/cache/game/private/PrivateHS.ts
 * Time = Wed Sep 04 2024 14:16:47 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../utils/Utils";
import { Encrypt } from "../../../framework/crypto/Encrypto";
import { PrivateInterface, PrivateInterfaceGameInfo, PrivateInterfaceOptionInfo, PrivateInterfaceOptionType } from "./PrivateInterface";

 
export class PrivateHA implements PrivateInterface {
    /**
     * 获取游戏玩法信息 不同子游戏逻辑可能不一样 
     * @param gameId 游戏id
     * @param config 私人房配置
    */
    getPrivateRoomOptionInfo(gameId: number, config: any): PrivateInterfaceOptionInfo[] {
        let optionList: PrivateInterfaceOptionInfo[] = [];

        if (Utils.isNull(config)) {
            return optionList
        }

        let roundsOptions = [];
        if (!Utils.table_isEmpty(config["rounds"])) {
            config["rounds"].forEach((value, index, array) => {
                roundsOptions.push({id: -1, key: Utils.number_valueOf(value), name: value});
            })
        }

        // let timesOptions = [];
        // if (!Utils.table_isEmpty(config["times"])) {
        //     config["times"].forEach((value, index, array) => {
        //         timesOptions.push({id: -1, key: Utils.number_valueOf(value), name: value});
        //     })
        // }

        // let itemOptionsMax = Math.max(roundsOptions.length, timesOptions.length)
        // 子游戏特殊逻辑，具体可能每个子游戏不一样，看原本的逻辑而定
        let optionRounds: PrivateInterfaceOptionInfo = {
            itemKey: "rounds", 
            itemType: PrivateInterfaceOptionType.Radio, 
            itemName: config["roundsName"], 
            itemOptions: roundsOptions,
            itemDefault: null,
            itemOptionsMax: roundsOptions.length,
        }

        // let optionTimes: PrivateInterfaceOptionInfo = {
        //     itemKey: "times", 
        //     itemType: PrivateInterfaceOptionType.Radio, 
        //     itemName: config["timesName"], 
        //     itemOptions: timesOptions,
        //     itemVertical: false,
        //     itemDefault: null,
        //     itemOptionsMax: itemOptionsMax,
        // }

        // optionList.push(optionTimes)
        optionList.push(optionRounds)

        if (!Utils.table_isEmpty(config["jetton"])) {
            let optionBaseChip: PrivateInterfaceOptionInfo = {
                itemKey: "baseChip", 
                itemType: PrivateInterfaceOptionType.Radio, 
                itemName: "底分", 
                itemOptions: [{id: -1, key: Utils.number_valueOf(config["jetton"][0]), name: String(config["jetton"][0])}],
                itemDefault: null,
                itemOptionsMax: roundsOptions.length,
            }
            optionList.push(optionBaseChip);
        }

        return optionList;
    }
    
    /** 
     * 获取游戏玩法信息 不同子游戏逻辑可能不一样 
     * @param gameId 游戏id
     * @param config 私人房配置
     * @param param 私人房创建参数
    */
    getPrivateRoomGameInfo(gameId: number, config: any, param: string): PrivateInterfaceGameInfo[] {
        let gameInfo: PrivateInterfaceGameInfo[] = [];
        
        if (Utils.isNull(config)) {
            return gameInfo
        }

        if (Utils.string_isEmpty(param)) {
            return gameInfo
        }
        
        let paramInfo = Encrypt.JsonDecode(param);
        if (Utils.isNull(paramInfo)) {
            return gameInfo;
        }

        let diffname = config["diffname"] || "";
        let rounds = Utils.number_valueOf(paramInfo["rounds"]);
        // let times = Utils.number_valueOf(paramInfo["times"]);

        let gameName: PrivateInterfaceGameInfo = {
            itemName: "游戏", 
            itemStr: diffname
        }

        let gameRounds: PrivateInterfaceGameInfo = {
            itemName: "本轮局数", 
            itemStr: Utils.string_format("{0}局", rounds)
        }

        // let gameTimes: PrivateInterfaceGameInfo = {
        //     itemName: "封顶倍数", 
        //     itemStr: Utils.string_format("{0}倍", times)
        // }

        gameInfo.push(gameName);
        // gameInfo.push(gameTimes);
        gameInfo.push(gameRounds);

   
        return gameInfo;
    }
}