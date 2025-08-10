/**
 * Name = playGamePrefabCtr
 * URL = db://assets/package/activity/scripts/playGamePrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, EventTouch, instantiate, Label, Node, ProgressBar, ScrollView } from 'cc';
import { APPState } from '../../../../config/GameConfig';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { JumpHelper } from '../../../base/framework/manager/JumpHelper';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('playGamePrefabCtr')
@menu('prefab/activity/playGamePrefabCtr')
export class playGamePrefabCtr extends BaseComponent {
    
    @property({ tooltip: "累计积分", type: Label })
    private score: Label | null = null;

    @property({ tooltip: "奖励列表", type: Node })
    private rewardList: Node | null = null;

    @property({ tooltip: "克隆的奖励项", type: Node })
    private cloneProgressItem: Node | null = null;

    @property({ tooltip: "任务列表", type: Node })
    private taskList: Node | null = null;

    @property({ tooltip: "克隆的任务项", type: Node })
    private cloneItem: Node | null = null;

    @property({ tooltip: "scrollView节点", type: ScrollView })
    private scrollView: ScrollView | null = null;

    private playGameData = {};  // 活动数据
    private isClickShare = false;  // 是否点击了分享


    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_ACTIVITY_COLLECTION_CONFIG]: "initView",
        [AppEvent.SYS_SHOW_OR_HIDE]: "processApplicationActions"
    }

    onLoad() {
    };

    start() {
        let data = GCache.Activity.getActivityCollectionConf()
        let giftType = data['u_type'] || 1;

        if(giftType == 1){
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_2 });
        }else{
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_6 });
        }
        this.initView();
    };

    /** 初始化界面 */
    initView() {
        // 获取活动数据
        let data = GCache.Activity.getActivityCollectionConf()
        let hasData = false;
        data.data.forEach((item, index) => {
            if(item['tab'] == 2){
                this.playGameData = item || {};
                hasData = true;
            }
        })
        if(!hasData || !Object.keys(this.playGameData).length){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '获取活动数据失败' });
            return;
        }
        // 设置总积分
        let totalScore = this.playGameData['total_score'] || 0;
        this.score.string = totalScore;

        // 渲染积分列表
        this.rewardList.destroyAllChildren();
        let scoresData = this.playGameData['scores'];
        let canGetIndex = -1;
        let defalutIndex = -1;
        let endScore = 0;
        scoresData.forEach((item, index) => {
            let cloneItem = instantiate(this.cloneProgressItem);
            // 奖励
            cloneItem.getChildByName('rewardIcon').getChildByName('icon').getComponent(SpriteLoad).setRemoteUrl(item['img']);
            let countText = '';
            // item['num'] >= 10000 ? (Utils.number_textOf(item['num'], 1)) : item['num'] || '0';
            if(item['num'] >= 10000){
                if(item['num'] % 10000 == 0){
                    countText = Utils.number_textOf(item['num'], 0);
                }else{
                    countText = Utils.number_textOf(item['num'], 1);
                }
            }else{
                countText = String(item['num']);
            }
            cloneItem.getChildByName('count').getComponent(Label).string = countText; 
            // 进度条
            let lastScore = 0;
            if(index > 0){
                lastScore = scoresData[index - 1]['score'];
            }
            let progress = cloneItem.getChildByName('progressBar').getComponent(ProgressBar);
            if(totalScore >= item['score']){
                progress.progress = 1;
                cloneItem.getChildByName('dot').getChildByName('active').active = true;
                defalutIndex = index + 1;
            }else if(totalScore > lastScore && totalScore <= item['score']){
                progress.progress = (totalScore - lastScore) / (item['score'] - lastScore);
            }else{
                progress.progress = 0;
            }
            // 积分
            if(index > 0){
                cloneItem.getChildByName('score').getComponent(Label).string = String(lastScore) || '0';
            }
            if(index == scoresData.length - 1){
                let specialNode = cloneItem.getChildByName('specialNode');
                specialNode.getChildByName('selfScore').getComponent(Label).string = item['score'] || '0';
                specialNode.active = true;
                if(item['status'] > 0){
                    specialNode.getChildByName('active').active = true;
                }
                endScore = item['score'] || '0';
            }
            // 状态
            if(item['status'] == 1){
                if(canGetIndex == -1){
                    canGetIndex = index;
                }
                cloneItem.getChildByName('anim').active = true;
            }else if(item['status'] == 2){
                cloneItem.getChildByName('gou').active = true;
            }
            cloneItem.getChildByName('rewardIcon').getChildByName('redDot').active = item['status'] == 1;
            cloneItem['scoreData'] = item;
            cloneItem.active = true;
            this.rewardList.addChild(cloneItem);
        })
        let scrollScore = canGetIndex > -1 ? canGetIndex : defalutIndex;
        this.scheduleOnce(()=>{
            this.scrollView.scrollToPercentHorizontal(scrollScore / (scoresData.length - 1), 0, false);
        },0.1)

        // 任务列表排序
        let tasksData = this.playGameData['tasks'];
        let canGetRewardData = [], needToDoData = [], finishedData = [];
        tasksData.forEach(item => {
            if(item['status'] == 1){
                canGetRewardData.push(item);
            }else if(item['status'] == 0){
                needToDoData.push(item);
            }else{
                finishedData.push(item);
            }
        });
        // 同类任务间再次排序
        canGetRewardData.sort((a, b) => {
            return a.sort - b.sort;
        })
        needToDoData.sort((a, b) => {
            return a.sort - b.sort;
        })
        finishedData.sort((a, b) => {
            return a.sort - b.sort;
        })
        // 最终要渲染的列表
        let renderData = [...canGetRewardData, ...needToDoData, ...finishedData];
        // 渲染任务列表
        this.taskList.destroyAllChildren();
        renderData.forEach((item, index) => {
            let cloneItem = instantiate(this.cloneItem);
            // 任务描述
            cloneItem.getChildByName('taskDesc').getComponent(Label).string = item['desc'] +'(' + item['finished_num'] + '/' + item['num'] + ')';
            // 进度
            cloneItem.getChildByName('progressBar').getComponent(ProgressBar).progress = item['finished_num'] / item['num'];
            // 奖励
            let rewardListNode = cloneItem.getChildByName('rewardList');
            rewardListNode.getChildByName('rewardItem').getChildByName('rewardIcon').getComponent(SpriteLoad).setRemoteUrl(item['img']);
            rewardListNode.getChildByName('rewardItem').getChildByName('rewardCount').getComponent(Label).string = item['award_num'] || '0';
            rewardListNode.getChildByName('scoreItem').getChildByName('rewardCount').getComponent(Label).string = item['score'] || '0';
            // 按钮
            let btnsNode = cloneItem.getChildByName('btns');
            btnsNode['taskData'] = item;
            btnsNode.children.forEach((btnItem, btnIndex) => {
                btnItem.active = false;
            })
            if(item['status'] == 0){
                btnsNode.getChildByName('jump').active = true;
            }else if(item['status'] == 1){
                btnsNode.getChildByName('get').active = true;
            }else if(item['status'] == 2){
                btnsNode.getChildByName('got').active = true;
            }
            cloneItem.active = true;
            this.taskList.addChild(cloneItem);
        })
    };

    /** 点击按钮 */
    onClickButton(event: EventTouch, custom: string){
        let data = event['currentTarget']['taskData'];
        // 根据按钮状态响应不同事件
        if(data['status'] == 0){
            this.onClickJump(data);
        }else if(data['status'] == 1){
            this.onClickGet(data, 0);
        }
    }

    /** 点击积分按钮 */
    onClickScoreButton(event: EventTouch, custom: string){
        let data = event['currentTarget']['parent']['scoreData'];
        // 根据按钮状态响应不同事件
        if(data['status'] == 1){
            this.onClickGet(data, 1);
        }
    }

    /** 跳转 */
    onClickJump(data){
        let jumpCode = JSON.parse(data['jump_code'] || '{}');
        JumpHelper.getInstance().jumpToViewByCode(data['jump_code'], () => {
            if(jumpCode['cmd'] != 1019 && jumpCode['cmd'] != 1045){
                PopupController.getInstance().onCloseView("", UIID.ActivityCollectionPrefab);
            }
        });
        // if(jumpCode['cmd'] == 1045){
        //     // 签到 "{"cmd":"1045","tag":"SIGN"}"
        //     PopupController.getInstance().onOpenView("", UIID.SigninPrefab);
        // }else if(jumpCode['cmd'] == 1019){
        //     // 分享 "{"cmd":"1019"}"
        //     this.isClickShare = true;
        //     let _shareOptions = {};
        //     let shopShareMsg = GCache.ShareInfo.getShareConfigByType(GConstants.ShareSceneConf.friend);
        //     if (Utils.table_isEmpty(shopShareMsg)) {
        //         _shareOptions = {
        //             title: GameTxt.share_wx_friends_txt, //通用标题
        //             imageUrl: GameRes.AppCommon_Share_Friend_Comm.path, //通用img
        //         }
        //     } else {
        //         _shareOptions = {
        //             title: shopShareMsg[0]['title'],
        //             imageUrl: shopShareMsg[0]['img']
        //         }
        //     }
        //     Platform.shareWXFriends(_shareOptions);
        // }else if(jumpCode['cmd'] == 1007){
        //     // 玩牌、赢牌 "{"cmd":"1007"}"
        //     EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "game");
        // }else if(jumpCode['cmd'] == 1016){
        //     // 约局 "{"cmd":"1016"}"
        //     EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "private");
        // }else if(jumpCode['cmd'] == 1008){
        //     // 充值 "{"cmd":"1008"}"
        //     // PopupController.getInstance().onOpenView("", UIID.MallPrefab);
        //     PopupController.getInstance().onOpenView("", UIID.MallPrefab, {id: GConstants.ShopBigTabType.SILVER_COIN}, {});            
        // }
        // if(jumpCode['cmd'] != 1019 && jumpCode['cmd'] != 1045){
        //     PopupController.getInstance().onCloseView("", UIID.ActivityCollectionPrefab);
        // }
    }

    /** 领取 */
    onClickGet(data, type){
        // 请求领取奖励 type 0-任务奖励 1-积分奖励
        EventManager.dispatch(AppEvent.NET_REQ_PLAYGAME_REWARD, {'task_id': data['task_id'], 'type': type});
    }

    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        if (state == APPState.SHOW) {
            if (this.isClickShare == true) {
                this.isClickShare = false;
                // 更新数据
				this.scheduleOnce(()=>{
                    EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
                }, 0.5)
            }
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}