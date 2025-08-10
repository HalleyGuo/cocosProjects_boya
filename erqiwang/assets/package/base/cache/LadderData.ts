
import { ClientInfo } from "../../../config/ClientInfo";
import { Utils } from "../../../utils/Utils";
import { AppEvent } from "../config/AppEvent";
import { GConstants, StoreKey } from "../config/GameConstant";
import { GamePackage } from "../config/GameRes";
import { Encrypt } from "../framework/crypto/Encrypto";
import { LocalStorage } from "../framework/LocalStorage";
import { EventManager } from "../framework/manager/EventManager";
import { BaseCache } from "../framework/vc/BaseCache";


/**
 * Name = LadderData
 * URL = db://assets/cache/LadderData.ts
 * Time = Tue Oct 10 2023 15:32:37 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */
export class LadderData extends BaseCache {
    private __User: any;

	//实例化
	constructor(superClass) {
		super("LadderData");
		this.__User = superClass;
        this._getDataByLocal()
	};
    
    /**
     * 获取本地存储的天梯配置
     * @returns 
     */
    _getDataByLocal() {
        let key = Utils.string_format(StoreKey.USER_LADDER_CFG_CACHE, this.__User.getUserMid());
        let data = LocalStorage.get(key, "");
        if (Utils.string_isEmpty(data)) {
            this._data = {};
        } else {
            this._data = Utils.table_verify(Encrypt.JsonDecode(data), true);
        }
        return this._data;
    }

    /**
     * 获取指定游戏的天梯等级数据
     * @param gameId 
     * @returns 
     */
    getLadderData(gameId){
        return this._data[gameId.toString()] || {}
    }

    checkUpdateLadderData(gameId){
        let config = this.getLadderData(gameId);
        if(Utils.table_isEmpty(config)){
            // 刷新天梯配置
            EventManager.dispatch(AppEvent.NET_CMD_REQ_LADDER_CONFIG, { gameId: gameId });
        }
    }

    /**
     * 保存数据到本地
     * @param data 
     */
    _saveDataToLocal(data) {
        if (!data) {
            return
        }
        let key = Utils.string_format(StoreKey.USER_LADDER_CFG_CACHE, this.__User.getUserMid());
        LocalStorage.set(key, Encrypt.JsonEncode(data));
    }


    /**
     * 更新游戏的天梯配置
     * @param data 
     */
    setLadderConfig(data){
        if(data?.gameId){
            this._data[data.gameId.toString()] = data;
            this._saveDataToLocal(this._data)
        }
    }
    
    /**
     * 获取score分数对应的天梯等级配置信息
     * @param score 
     * @returns 
     */
    getLadderConfig(score){
        score = score || 0
        let configGame = this.getLadderData(ClientInfo.CurrentGameID);
        if (! Utils.table_isEmpty(configGame) && ! Utils.table_isEmpty(configGame.data)){
            let data = configGame.data;
            if (score > data[data.length - 1].endRange){
                return data[data.length - 1];
            }
            for (let i = 0; i < data.length; i++) {
                const element = data[i];
                if (score >= element.startRange && score <= element.endRange ){
                    return element;
                }
            }
            return data[0];
        }
        return {};
    }

    getLadderExp(score){
        let config = this.getLadderConfig(score);
        if (! Utils.table_isEmpty(config) ){
            return [score - config.startRange, config.endRange - config.startRange + 1];
        }
        return [0, 1];
    }

    /**
     * 获取对应等级的天梯徽章
     * @param level 
     * @returns 
     */
    getLadderRankIconByLevel(level){
        return {bundle:GamePackage.HALL_REMOTE, path: `image/rankIcon/icon${level + 1}`};
    }

    /**
     * 天梯等级图片
     * @param level 
     * @param currentRank 
     * @returns 
     */
    getLadderRankTxtByLevel(level, currentRank:number=0){
        let showRYSJ = false;
        if (level == GConstants.RankConstant.RANK_TOP_LEVEL && currentRank > 0 && currentRank <= GConstants.RankConstant.RANK_TOP_NUM){
            showRYSJ = true;
        }
        return {bundle:GamePackage.HALL_REMOTE, path: `image/rankIcon/txt${showRYSJ ? (level + 2) : (level + 1)}`};
    }

    /**天梯奖牌图片 */
    getLadderRankEpauletByLevel(level){
        return {bundle:GamePackage.HALL_REMOTE, path: `image/rankIcon/epaulet${level + 1}`};
    }

    /**
     * 获取指定游戏是否有天梯奖励未领取
     * @param gameId 
     * @returns 
     */
    hasRedDot(gameId){
        let data = this._data && this._data[gameId] && this._data[gameId]['data'] || [];
        let hasReward = false;
        for(let i = 0; i < data.length; i++){
            if(data[i]['status'] == 1){
                hasReward = true;
                break;
            }
        }
        return hasReward;
    }

    /**
     * 获取用户赢牌获得的天梯分数
     * @param gameId 
     * @returns 
     */
    getLadderWinScore(gameId){
        let data = this._data[gameId.toString()] || {}
        if(data.winscore?.length == 2){
            return Utils.Rand(Utils.number_valueOf(data.winscore[0]), Utils.number_valueOf(data.winscore[1]));
        }
        return Utils.Rand(10,15);
    }

    /**
     * 获取用户输牌获得的天梯分数
     * @param gameId 
     * @returns 
     */
    getLadderLoseScore(gameId){
        let data = this._data[gameId.toString()] || {}
        if(data.losescore?.length == 2){
            return Utils.Rand(Utils.number_valueOf(data.losescore[0]), Utils.number_valueOf(data.losescore[1]));
        }
        return Utils.Rand(10,15);
    }
}

