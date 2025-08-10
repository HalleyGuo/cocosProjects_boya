import { Utils } from "../../../utils/Utils";
import { StoreKey } from "../config/GameConstant";
import { LocalStorage } from "../framework/LocalStorage";
import { Encrypt } from "../framework/crypto/Encrypto";
import { BaseCache } from "../framework/vc/BaseCache";


/**
 * Name = RankData
 * URL = db://assets/cache/RankData.ts
 * Time = Tue Oct 10 2023 15:32:37 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */
export class RankData extends BaseCache {
    private __User: any;

	//实例化
	constructor(superClass) {
		super("RankData");
		this.__User = superClass;
        this.getDataByLocal()
	};
    
    getDataByLocal() {
        let key = Utils.string_format(StoreKey.USER_LADDER_CACHE, this.__User.getUserMid());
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
        let key = Utils.string_format(StoreKey.USER_LADDER_CACHE, this.__User.getUserMid());
        LocalStorage.set(key, Encrypt.JsonEncode(data));
    }


    setRankData(data){
        if(data?.gameId){
            this._data[data.gameId.toString()] = data.respData;
            this.saveDataToLocal(this._data)
        }
    }
    
    getData(key?: any) {
        if (!key){
            return this._data;
        }
        return super.getData(key);
    }
}

