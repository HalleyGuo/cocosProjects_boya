/**
 * Name = PrivateJNGJ
 * URL = db://assets/package/base/cache/game/private/PrivateJNGJ.ts
 * Time = Thu Aug 22 2024 15:28:55 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../utils/Utils";
import { Encrypt } from "../../../framework/crypto/Encrypto";
import { PrivateInterface, PrivateInterfaceGameInfo, PrivateInterfaceOptionInfo, PrivateInterfaceOptionType } from "./PrivateInterface";

 
export class PrivateJNGJ implements PrivateInterface {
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

        let timesOptions = [];

        let itemOptionsMax = Math.max(roundsOptions.length, timesOptions.length)
        // 子游戏特殊逻辑，具体可能每个子游戏不一样，看原本的逻辑而定
        let optionRounds: PrivateInterfaceOptionInfo = {
            itemKey: "rounds", 
            itemType: PrivateInterfaceOptionType.Radio, 
            itemName: config["roundsName"], 
            itemOptions: roundsOptions,
            itemDefault: null,
            itemOptionsMax: itemOptionsMax,
        }

        optionList.push(optionRounds)

        // let options: {id: number, key: number, name: string, configName?: string, custom?: {}}[] = [
        //     {id: -1, key: 1, name: "活棒场", custom: {isHuoBang: 1, isYiJu: 1}},
        //     {id: -1, key: 2, name: "死棒场", custom: {isHuoBang: 0, isYiJu: 1}},
        // ];

        // let optionPlayMode: PrivateInterfaceOptionInfo = {
        //     itemKey: "custom", 
        //     itemType: PrivateInterfaceOptionType.Radio, 
        //     itemName: "玩法选择", itemOptions: options,
        //     itemDefault: null,
        //     itemOptionsMax: -1
        // }
        // optionList.push(optionPlayMode);

        if (!Utils.table_isEmpty(config["jetton"])) {
            let optionBaseChip: PrivateInterfaceOptionInfo = {
                itemKey: "baseChip", 
                itemType: PrivateInterfaceOptionType.Radio, 
                itemName: "底分", 
                itemOptions: [{id: -1, key: Utils.number_valueOf(config["jetton"][0]), name: String(config["jetton"][0])}],
                itemDefault: null,
                itemOptionsMax: itemOptionsMax,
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
        // let isHuoBang = Utils.number_valueOf(paramInfo["isHuoBang"]);
        // let isYiJu = Utils.number_valueOf(paramInfo["isYiJu"]);

        let gameName: PrivateInterfaceGameInfo = {
            itemName: "游戏", 
            itemStr: diffname
        }

        let gameRounds: PrivateInterfaceGameInfo = {
            itemName: "本轮局数", 
            itemStr: Utils.string_format("{0}局", rounds)
        }

        gameInfo.push(gameName);
        gameInfo.push(gameRounds);

        // if (isYiJu) {
        //     let gamePlayMode: PrivateInterfaceGameInfo = {
        //         itemName: "本轮玩法", 
        //         itemStr: isHuoBang == 1?"活棒场":"死棒场"
        //     }
        //     gameInfo.push(gamePlayMode);
        // }

        return gameInfo;
    }
}