/**
 * Name = PrivateGJ
 * URL = db://assets/cache/game/private/PrivateGJ.ts
 * Time = Tue Nov 21 2023 09:51:49 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */
 
import { Utils } from "../../../../../utils/Utils";
import { Encrypt } from "../../../framework/crypto/Encrypto";
import { PrivateInterface, PrivateInterfaceGameInfo, PrivateInterfaceOptionInfo, PrivateInterfaceOptionType } from "./PrivateInterface";

export class PrivateGJ implements PrivateInterface {
    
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
        if (!Utils.table_isEmpty(config["times"])) {
            config["times"].forEach((value, index, array) => {
                timesOptions.push({id: -1, key: Utils.number_valueOf(value), name: value});
            })
        }

        let itemOptionsMax = Math.max(roundsOptions.length, timesOptions.length)

        // 子游戏特殊逻辑，具体可能每个子游戏不一样，看原本的逻辑而定
        let optionRounds: PrivateInterfaceOptionInfo = {
            itemKey: "rounds", itemType: PrivateInterfaceOptionType.Slider, itemName: "选择局数", itemOptions: roundsOptions,
            itemVertical: false,
            itemDefault: null,
            itemOptionsMax: itemOptionsMax,
        }

        let optionTimes: PrivateInterfaceOptionInfo = {
            itemKey: "times", itemType: PrivateInterfaceOptionType.Slider, itemName: "封顶倍数", itemOptions: timesOptions,
            itemVertical: false,
            itemDefault: null,
            itemOptionsMax: itemOptionsMax,
        }
        
        optionList.push(optionRounds)
        optionList.push(optionTimes)

        if (!Utils.table_isEmpty(config.gameExtParams)) {
            config.gameExtParams.forEach((value, index, array) => {
                if (Utils.isNotNull(value["key"]) && value["key"] == "extPlayrules") {
                    if (Utils.isNotNull(value["value"])) {
                        // if (!Utils.table_isEmpty(value["value"]["playmodes"])) {
                        //     value["value"]["playmodes"].forEach((value1, index1, array1) => {
                        //         if (Utils.isNotNull(value1["key"]) && value1["key"] == "playmode") {
                        //             let optionPlayMode: PrivateInterfaceOptionInfo = {
                        //                 itemKey: value1["key"], itemType: value1["display"], itemName: value1["name"], itemOptions: value1["options"], 
                        //                 itemCustom: null, 
                        //                 itemDefault: null
                        //             }
                        //             optionList.push(optionPlayMode);
                        //         }
                        //     })
                        // }

                        if (!Utils.table_isEmpty(value["value"]["rules"])) {
                            value["value"]["rules"].forEach((value1, index1, array1) => {
                                if (Utils.isNotNull(value1["key"]) && value1["key"] == "rules_0_1") {


                                    
                                    if (!Utils.table_isEmpty(value1["options"])) {
                                        let options = [];
                                        
                                        value1["options"].forEach((value2, index2, array2) => {
                                            options.push({
                                                id: value2["key"],
                                                key: value2["key"],
                                                name: value2["name"],
                                            })
                                        });

                                        let optionRule: PrivateInterfaceOptionInfo = {
                                            itemKey: value1["key"], itemType: value1["display"], itemName: value1["name"], itemOptions: options,
                                            itemVertical: false,
                                            itemDefault: null,
                                            itemOptionsMax: -1
                                        }
                                        optionList.push(optionRule);
                                    }

                                }
                            })
                        }
                    }
                }
            })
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
        let times = Utils.number_valueOf(paramInfo["times"]);
        let playmode: any[] = paramInfo["playmode"];
        let rule = Utils.number_valueOf(paramInfo["rules_0_1"]);

        let gameName: PrivateInterfaceGameInfo = {
            itemName: "游戏", 
            itemStr: diffname
        }

        let gameRounds: PrivateInterfaceGameInfo = {
            itemName: "本轮局数", 
            itemStr: Utils.string_format("{0}局", rounds)
        }

        let gameTimes: PrivateInterfaceGameInfo = {
            itemName: "封顶倍数", 
            itemStr: Utils.string_format("{0}倍", times)
        }

        gameInfo.push(gameName);
        gameInfo.push(gameRounds);
        gameInfo.push(gameTimes);

        if (!Utils.table_isEmpty(config.gameExtParams)) {
            config.gameExtParams.forEach((value, index, array) => {
                if (Utils.isNotNull(value["key"]) && value["key"] == "extPlayrules") {
                    if (Utils.isNotNull(value["value"])) {
                        // if (!Utils.table_isEmpty(value["value"]["playmodes"])) {
                        //     value["value"]["playmodes"].forEach((value1, index1, array1) => {
                        //         if (Utils.isNotNull(value1["key"]) && value1["key"] == "playmode") {
                        //             if (!Utils.table_isEmpty(playmode)) {
                        //                 let map = {};
                        //                 value1["options"].forEach((value2, index2, array2) => {
                        //                     map[value2["key"]] = value2["name"];
                        //                 })

                        //                 let str = "";
                        //                 playmode.forEach((value2, index2, array2) => {
                        //                     if (map[value2]) {
                        //                         if (index2 == array2.length - 1) {
                        //                             str += map[value2];
                        //                         } else {
                        //                             str += map[value2] + ",";
                        //                         }
                        //                     }
                        //                 })

                        //                 let gamePlayMode: PrivateInterfaceGameInfo = {
                        //                     itemName: "本轮玩法", 
                        //                     itemStr: str
                        //                 }

                        //                 gameInfo.push(gamePlayMode);
                        //             }
                        //         }
                        //     })
                        // }

                        if (!Utils.table_isEmpty(value["value"]["rules"])) {
                            value["value"]["rules"].forEach((value1, index1, array1) => {
                                if (Utils.isNotNull(value1["key"]) && value1["key"] == "rules_0_1") {
                                    if (!Utils.isNull(rule)) {
                                        let map = {};
                                        value1["options"].forEach((value2, index2, array2) => {
                                            if (value2["key"] == rule) {
                                                let gamePlayMode: PrivateInterfaceGameInfo = {
                                                    itemName: "本轮玩法", 
                                                    itemStr: value2["name"]
                                                }
                                                
                                                gameInfo.push(gamePlayMode);
                                            }
                                        })
                                    }
                                }
                            })
                        }
                    }
                }
            })
        }

        return gameInfo;
    }
    
}