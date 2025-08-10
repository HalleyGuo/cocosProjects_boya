/**
 * Name = RankController
 * URL = db://assets/proj/controllers/RankController.ts
 * Time = Wed 2022 09.28 19:03:18 GMT+0800 (中国标准时间)
 * Author = xueya
 * 段位相关服务
 */

import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";

export class RankController extends BaseController {
    private static _instance = null;
    public static getInstance(): RankController {
        if (!this._instance || this._instance == null) {
            this._instance = new RankController("RankController");
        }
        return this._instance;
    }

    //实例化
    constructor(name: string) {
        super(name)
    };
    public static init(): RankController {
        if (this._instance) {
            this._instance.clear()
        }
        this._instance = null
        RankController.getInstance();
        return
    }

    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        this.addModelListener(AppEvent.NET_CMD_REQ_RANK_DATA, this.reqRankData)
        this.addModelListener(AppEvent.NET_CMD_RESP_RANK_DATA, this.respRankData)
        this.addModelListener(AppEvent.NET_CMD_REQ_INTERACTIVE_DATA, this.reqUserInteractiveStorageData)
        this.addModelListener(AppEvent.NET_CMD_RESP_INTERACTIVE_DATA, this.respInteractiveRewardData)
        this.addModelListener(AppEvent.NET_REQ_SEND_REWARD_CONF, this.reqUserInteractiveConf)
        this.addModelListener(AppEvent.NET_RESP_SEND_REWARD_CONF, this.respInteractiveConf)
    }

    reqRankData(event, data) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_RANK_DATA,
            body: data
        }
        console.log("请求排行榜数据", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respRankData(event, isSuccess, respData, reqData) {
        console.log("请求排行榜数据返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.table_isEmpty(respData)) {
                return
            }

            GCache.RankData.setRankData({"respData":respData, gameId: reqData["game_id"]})
            EventManager.dispatch(AppEvent.NET_CMD_RANK_DATA_UPDATE,{gameId: reqData["game_id"]})
        }
    }

    /** 请求互动数据发奖 */
    reqUserInteractiveStorageData(event, data) {
        if(Platform.WxAuthSettingFriends == 1){
            Platform.getUserInteractiveStorage({
                keyList: ['1'],
                success: (res)=>{
                    console.log('互动数据getUserInteractiveStorage success res', res);
                    let body = {
                        encryptedData: res['encryptedData'],
                        iv: res['iv']
                    }
                    let sendMsg = {
                        cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_REWARD,
                        body: body,
                    }
                    EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
                },
                fail: (res)=>{
                    console.log('互动数据getUserInteractiveStorage fail res', res);
                },
                complete: (res)=>{}
            });
        }
    }

    respInteractiveRewardData(event, isSuccess, respData, reqData){
        console.log("请求互动数据发奖结果返回", respData, isSuccess, reqData)
    }

    /** 请求互动配置开关 */
    reqUserInteractiveConf(event, data) {
        let body = {}
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_CONF,
            body: body,
        }
        console.log('请求互动配置开关')
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /** 互动配置开关返回 */
    respInteractiveConf(event, isSuccess, respData, reqData){
        console.log("互动配置开关返回", respData, isSuccess, reqData)
        EventManager.dispatch(AppEvent.UPDATE_SEND_REWARD_CONF, {'open': isSuccess ? respData['open'] : 0})
    }

}