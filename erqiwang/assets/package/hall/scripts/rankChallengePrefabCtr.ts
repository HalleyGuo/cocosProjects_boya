/**
 * Name = rankChallengePrefabCtr
 * URL = db://assets/package/hall/scripts/hallRankChallengePrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 * 
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 段位系统弹窗，规则、等级、奖励
 */

import { Button, Node, Prefab, RichText, ScrollView, UITransform, Vec2, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import ListView from '../../base/framework/gui/tableView/ListView';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('rankChallengePrefabCtr')
@menu('prefab/hall/modules/rankChallengePrefabCtr')
export class rankChallengePrefabCtr extends BaseComponent {
    
    @property({ tooltip: "tabs", type: Node })
    private tabs: Node | null = null;

    @property({ tooltip: "subTabs", type: Node })
    private subTabs: Node | null = null;

    @property({ tooltip: "main", type: Node })
    private main: Node | null = null;

    @property({ tooltip: "subMain", type: Node })
    private subMain: Node | null = null;

    @property({ tooltip: "赛季时间", type: RichText })
    private time: RichText | null = null;

    @property({ tooltip: "段位奖励listView", type: ListView })
    private rankListView: ListView | null = null;

    @property({ tooltip: "排名奖励listView", type: ListView })
    private levelListView: ListView | null = null;

    @property({ tooltip: "克隆节点", type: Prefab })
    private rewardCloneNode: Prefab | null = null;

    @property({ tooltip: "一键领取按钮", type: Node })
    private getAllRewardBtn: Node | null = null;

    @property({ tooltip: "subTab红点", type: Node })
    private redDot: Node | null = null;

    @property({ tooltip: "tab红点", type: Node })
    private tabRedDot: Node | null = null;

    @property({ tooltip: "规则图片1", type: Node })
    private ruleImg1: Node | null = null;

    @property({ tooltip: "规则图片2", type: Node })
    private ruleImg2: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NET_CMD_RESP_LADDER_CONFIG]: "onUpdateLadderConfigData",
        [AppEvent.NET_RESP_RANK_REWARD_CONF]: "getLevelConf",
        [AppEvent.EVENT_UPDATE_RANK_RED_DOT]: "updateRankRedDot",
    }

    // 透传的参数
    _extraParam = null;
    
    // 大tab
    _currentTab = "";

    // 小tab
    _currentSubTab = "rank";

    // 首次加载
    _firstLoad = true;

    // 段位奖励数据
    _rankRewardData = [];

    onLoad() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_6 });
        EventManager.dispatch(AppEvent.NET_REQ_RANK_REWARD_CONF);
        this.getComp();
        // 刷新天梯配置
        EventManager.dispatch(AppEvent.NET_CMD_REQ_LADDER_CONFIG, { gameId: GCache.SelectGame.getCurGameId() });
    };

    start() {
        
    };

    updateView(){
        if(this._extraParam?.tab){
            this.onClickTab(null, this._extraParam?.tab);
            if(this._extraParam?.subTab){
                this.onClickSubTab(null, this._extraParam?.subTab);
            }
        }else{
            this.onClickTab(null, 'reward');
        }
        this.updateSubContent();
        let remainTime = GCache.User.getGamePlayRecordByKey(GCache.SelectGame.getCurGameId(), GConstants.UserGameRecodeKey.ETime) * 1000 - new Date().getTime();
        if(remainTime > 0){
            let remainTimeObj = Utils.time_Remaining(remainTime, false);
            if(remainTimeObj['day'] > 0){
                this.time.string = `<color=#808080>本赛季将于</color><color=#C72020>${remainTimeObj['day']}</color><color=#808080>天</color><color=#C72020>${remainTimeObj['hours']}</color><color=#808080>时后结束</color>`;
            }else{
                this.time.string = `<color=#808080>本赛季将于</color><color=#C72020>${remainTimeObj['hours']}</color><color=#808080>时</color><color=#C72020>${remainTimeObj['minutes']}</color><color=#808080>分后结束</color>`;
            }
        }else{
            this.time.string = `<color=#808080>赛季已结束</color>`;
        }
        if(ClientInfo.deviceInfo.AppId == 45001000 || ClientInfo.deviceInfo.AppId == 45003000){
            // 打滚子使用新赛季不重置段位的图片
            this.ruleImg1.active = true;
            this.ruleImg2.active = false;
        }else{
            this.ruleImg1.active = false;
            this.ruleImg2.active = true;
        }
        
    };

    getComp() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._extraParam = param
			}
		}
	};

    updateSubContent(type = 'all') {
        if(type == 'rank'){
            this.updateSubRankContent();
        }else if(type == 'level'){
            this.updateSubLevelContent();
        }else{
            // 全部渲染
            this.updateSubRankContent();
            this.updateSubLevelContent();
        }
        this._firstLoad = false;
    };

    updateSubRankContent() {
        let config = GCache.LadderData.getLadderData(GCache.SelectGame.getCurGameId());
        let data = config && config['data'] || [];
        this.rankListView.setData(data);
        let hasReward = false;
        let rewardLevel = 0;
        for(let i = 0; i < data.length; i++){
            if(data[i]['status'] == 1){
                hasReward = true;
                rewardLevel = data[i]['level'];
                break;
            }
        }
        if(hasReward){
            Utils.setGray(this.getAllRewardBtn, false);
            this.getAllRewardBtn.getComponent(Button).interactable = true;
            this.redDot.active = true;
            this.tabRedDot.active = true;
        }else{
            Utils.setGray(this.getAllRewardBtn, true);
            this.getAllRewardBtn.getComponent(Button).interactable = false;
            this.redDot.active = false;
            this.tabRedDot.active = false;
        }
        if(this._firstLoad){
            this.scheduleOnce(()=>{
                this.dealRewardShowPos(rewardLevel);
            }, 0.1)
        }
    }

    updateSubLevelContent() {
        this.levelListView.setData(this._rankRewardData);
    }

    getLevelConf(event, isSuccess, respData, reqData){
        if(!isSuccess){
            return;
        }
        this._rankRewardData = respData && respData['cfg'] || [];
        this.updateSubLevelContent();
    }

    onUpdateLadderConfigData(event, isSuccess, respData, reqData){
        if(!isSuccess){
            return;
        }
        this.updateSubRankContent();
    }

    /** 处理等级奖励显示的位置 */
    dealRewardShowPos(rewardLevel){
        let itemHeight = this.rewardCloneNode.data.getComponent(UITransform).height + 10;
        // 渲染当前段位
        let currentRankSocre = GCache.User.getGamePlayRecordByKey(GCache.SelectGame.getCurGameId(), GConstants.UserGameRecodeKey.LadderScore) || 0;
        let config = GCache.LadderData.getLadderConfig(currentRankSocre);
        let currentLevel = Math.max((config?.level || 0) - 1, 0);
        let pos = itemHeight * currentLevel;
        this.rankListView.getComponent(ScrollView).scrollToOffset(new Vec2(0, pos), 0);
    }

    onClickTab(event: any, customEventData: string){
        if(this._currentTab == customEventData){
            return;
        }
        this._currentTab = customEventData;
        this.tabs.children.forEach((item: Node) => {
            item.getChildByName('active').active = item.name == customEventData + 'Tab';
        });
        this.main.children.forEach((item: Node) => {
            item.active = item.name == customEventData + 'Node';
        });
    }

    onClickSubTab(event: any, customEventData: string){
        if(this._currentSubTab == customEventData){
            return;
        }
        this._currentSubTab = customEventData;
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: this._currentSubTab == 'rank' ? ReportConfig.rank_challenge_7 :ReportConfig.rank_challenge_8 });
        this.subTabs.children.forEach((item: Node) => {
            item.getChildByName('active').active = item.name == customEventData + 'Tab';
        });
        this.subMain.children.forEach((item: Node) => {
            item.active = item.name == customEventData + 'Node';
        });
    }

    onClickClose(event: any) { 
        this.node.destroy(); 
    };

    // 一键领取奖励
    onClickGetReward(event: any) {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_9 });
        let param = {
            segment: -1,
            game_id: GCache.SelectGame.getCurGameId()
        }
        EventManager.dispatch(AppEvent.NET_REQ_RANK_REWARD, param);
    }

    updateRankRedDot(event, bool: boolean = false){
        this.redDot.active = bool;
        this.tabRedDot.active = bool;
        this.updateView();
    }

    /** 销毁 */
    onDestroy() {
        
    };

    
}