
import { Utils } from "../../../utils/Utils";
import { StoreKey } from "../config/GameConstant";
import { GamePackage } from "../config/GameRes";
import { Encrypt } from "../framework/crypto/Encrypto";
import { LocalStorage } from "../framework/LocalStorage";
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
        this.getDataByLocal()
	};
    
    getDataByLocal() {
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
     * 保存数据到本地
     * @param data 
     */
    saveDataToLocal(data) {
        if (!data) {
            return
        }
        let key = Utils.string_format(StoreKey.USER_LADDER_CFG_CACHE, this.__User.getUserMid());
        LocalStorage.set(key, Encrypt.JsonEncode(data));
    }


    setLadderConfig(data){
        this._data = data
        this.saveDataToLocal(data)
    }
    
    getLadderConfig(score){
        score = score || 0
        let configGame = this._data as any;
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

    getLadderRankIconByLevel(level){
        return {bundle:GamePackage.HALL_REMOTE, path: `image/rankIcon/icon${level + 1}`};
    }

    getLadderRankTxtByLevel(level, showRYSJ = false){
        return {bundle:GamePackage.HALL_REMOTE, path: `image/rankIcon/txt${showRYSJ ? (level + 2) : (level + 1)}`};
    }

    getLadderRankEpauletByLevel(level){
        return {bundle:GamePackage.HALL_REMOTE, path: `image/rankIcon/epaulet${level + 1}`};
    }

    hasRedDot(){
        let data = this._data && this._data['data'] || [];
        let hasReward = false;
        for(let i = 0; i < data.length; i++){
            if(data[i]['status'] == 1){
                hasReward = true;
                break;
            }
        }
        return hasReward;
    }
}

