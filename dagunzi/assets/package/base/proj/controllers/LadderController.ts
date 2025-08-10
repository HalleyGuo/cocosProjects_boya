/**
 * Name = LadderController
 * URL = db://assets/proj/controllers/LadderController.ts
 * Time = Wed 2022 09.28 19:03:18 GMT+0800 (中国标准时间)
 * Author = xueya
 * 信箱相关服务
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { inf_GetPropItem } from "../../framework/InterfaceDefines";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";

export class LadderController extends BaseController {
    private static _instance = null;
    public static getInstance(): LadderController {
        if (!this._instance || this._instance == null) {
            this._instance = new LadderController("LadderController");
        }
        return this._instance;
    }

    //实例化
    constructor(name: string) {
        super(name)
    };
    public static init(): LadderController {
        if (this._instance) {
            this._instance.clear()
        }
        this._instance = null
        LadderController.getInstance();
        return
    }

    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        this.addModelListener(AppEvent.NET_CMD_REQ_LADDER_CONFIG, this.reqLadderConfigData)
        this.addModelListener(AppEvent.NET_CMD_RESP_LADDER_CONFIG, this.respLadderConfigData)
    
        this.addModelListener(AppEvent.NET_REQ_RANK_REWARD, this.reqRankReward)
        this.addModelListener(AppEvent.NET_RESP_RANK_REWARD, this.respRankReward)
        this.addModelListener(AppEvent.NET_REQ_RANK_REWARD_CONF, this.reqRankRewardConf)
        this.addModelListener(AppEvent.NET_RESP_RANK_REWARD_CONF, this.respRankRewardConf)
    }

    reqLadderConfigData(event, data) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_LADDER_CONFIG,
            body: data
        }
        console.log("请求天梯分配置,maxId:", data)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respLadderConfigData(event, isSuccess, respData, reqData) {
        console.log("请求天梯分配置数据返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNull(respData.data)) {
                return
            }
            let data = respData;
            data.gameId = reqData.gameId || ClientInfo.CurrentGameID;
            data.time = Utils.number_valueOf(data.time);
            data.rule = data.rule || ""
            data.insertImg = data.insertImg || ""
            let ladderData: any[] = data.data || []
            ladderData.forEach((item, index)=>{
                item.name = item.name || ""
                item.startRange = Utils.number_valueOf(item.startRange);
                item.endRange = Utils.number_valueOf(item.endRange);
                item.level = index;
                item.group =  Utils.number_valueOf(item.group, 1);
            })

            GCache.LadderData.setLadderConfig(data);

            let hasReward = false;
            let rankData = data.data || [];
            for(let i = 0; i < rankData.length; i++){
                if(rankData[i]['status'] == 1){
                    hasReward = true;
                    break;
                }
            }
            EventManager.dispatch(AppEvent.EVENT_UPDATE_RANK_RED_DOT, hasReward);
        }
    }

    /** 请求段位奖励配置 */
    reqRankRewardConf(event, data) {
        let body = {}
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_RANK_REWARD_CONF,
            body: body,
        }
        console.log('请求段位奖励配置')
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /** 段位奖励配置返回 */
    respRankRewardConf(event, isSuccess, respData, reqData){
        console.log("段位奖励配置返回", respData, isSuccess, reqData)
    }

    /** 请求段位奖励发奖 */
    reqRankReward(event, body) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_RANK_REWARD,
            body: body,
        }
        console.log('请求段位奖励发奖')
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /** 段位奖励发奖返回 */
    respRankReward(event, isSuccess, respData, reqData){
        console.log("段位奖励发奖返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNull(respData.awards)) {
                return
            }
            let awardData: Array<inf_GetPropItem> = [];
            let award = respData.awards;
            if (award) {
                award.forEach(awardItem => {
                    let data: inf_GetPropItem = {
                        icon: awardItem["imgurl"],
                        name: awardItem["name"],
                        num: awardItem["num"],
                    }
                    awardData.push(data);
                    let goodType = parseInt(awardItem['type']);
                    if (goodType == GConstants.PropertyType.SILVER_COIN) {
                        let money = GCache.User.getUserMoneyByID(goodType);
                        let goodNum = parseInt(awardItem['num']);
                        GCache.User.updateUserMoneyByID(goodType, money + goodNum);
                    }
                });
                EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
            }
            
            EventManager.dispatch(AppEvent.NET_CMD_REQ_LADDER_CONFIG, { gameId: reqData?.game_id || ClientInfo.CurrentGameID });
        }else{
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }
    }
}