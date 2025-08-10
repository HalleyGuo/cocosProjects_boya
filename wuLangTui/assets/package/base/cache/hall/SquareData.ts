/**
 * Name = SquareData
 * URL = db://assets/cache/hall/SquareData.ts
 * Time = Thu Jan 11 2024 15:52:17 GMT+0800 (中国标准时间)
 * 广场模块
 */

import { BaseCache } from "../../framework/vc/BaseCache";
import { GCache } from "../GCache";

 
export class SquareData extends BaseCache {

    _data: Array<{
        "module_id": number,
        "title": string,
        "icon": number,
        "list": Array<{
            "name": string,
            "act_id":  number,
            "sort": number,
            "img": string,
            "content": string,
            "link": string
            "status": string
        }>,
    }> = [];

    moduleCfg = {
        "1":{title:"麻将馆", icon:"icon_majhong"},
        "2":{title:"免费福利", icon:"icon_gift"},
        "3":{title:"推荐活动", icon:"ico_activity"},
        "4":{title:"麻友交流", icon:"icon_discuss"},
        "5":{title:"热销商品", icon:"icon_hot"},
    }
    
	/** 实例化 */
	constructor(superClass) {
        super("SquareData");
        GCache.SquareData
	};

    // 广场列表数据
    updateSquareData(data){
        data?.cfg?.forEach((item)=>{
            let cfg = this.moduleCfg[item.module_id]
            if (cfg){
                item.title = cfg.title;
                item.icon = cfg.icon;
                item.list = item.list || []
            }
        })
        this._data = data?.cfg || []
        console.log('this._data', this._data);
        this.checkSquareDataConf();
    }
    
    checkSquareDataConf() {
        GCache.Activity.checkSquareDataConf()
    }
    /**
     * 同步福利中心的可领奖状态
     */
    getData(key?: any) {
        if (!key){
            return this._data;
        }
        return super.getData(key);
    }

    hasRedDot(){
        if(this.getSquareRedDot() || GCache.Activity.signCanShow() || GCache.RedDot.has_reddot_mail()){
            // 福利中心、签到、邮件
            return true;
        }else{
            // 广场列表
            return this.getSquareRedDot()
        }
    }

    /**广场是否有红点 */
    getSquareRedDot(): boolean {
        let hasRed = false;
        let data = this.getData()
        for (let j = 0; j < data?.length || 0; j++) {
            let tempData = data[j]
            for (let i = 0; i < tempData.list?.length || 0; i++) {
                if (tempData.list[i].status == 1) {
                    hasRed = true;
                    return hasRed;
                }
            }
        }
        return hasRed;
    }
}