/**
 * Name = freeRewardPrefabCtr
 * URL = db://assets/package/activity/scripts/freeRewardPrefabCtr.ts
 * Time = Tue May 07 2024 19:53:22 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 */

import { Button, Color, EventTouch, Label, Node, ProgressBar, ScrollView, UITransform, Vec2, _decorator, instantiate } from 'cc';
import { APPState } from 'db://assets/config/GameConfig';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('freeRewardPrefabCtr')
@menu('prefab/activity/freeRewardPrefabCtr')
export class freeRewardPrefabCtr extends BaseComponent {

    @property({ tooltip: "按钮", type: Node })
    private normalBtn: Node | null = null;
    @property({ tooltip: "分享节点", type: Node })
    private shareNode: Node | null = null;
    @property({ tooltip: "看视频节点", type: Node })
    private videoNode: Node | null = null;
    @property({ tooltip: "当前进度节点", type: Label })
    private progressText: Label | null = null;
    @property({ tooltip: "克隆节点1", type: Node })
    private cloneNode1: Node | null = null;
    @property({ tooltip: "克隆节点2", type: Node })
    private cloneNode2: Node | null = null;
    @property({ tooltip: "克隆节点3", type: Node })
    private cloneNode3: Node | null = null;
    @property({ tooltip: "mainCenter", type: Node })
    private mainCenter: Node | null = null;
    @property({ tooltip: "mainList", type: Node })
    private mainList: Node | null = null;
    @property({ tooltip: "mainListContent", type: Node })
    private mainListContent: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // 活动数据更新
        [AppEvent.UPDATE_FREE_REWARD_CONFIG]: "updateView",
        // 前后台事件
        [AppEvent.SYS_SHOW_OR_HIDE]: "processApplicationActions",
        // 奖励结果返回
        [AppEvent.NET_FORWARD_FREE_REWARD_REWARD]: "onReward",
        // 任务进度更新
        [AppEvent.UPDATE_FREE_REWARD_PROGRESS]: "onTaskUpdate",
    }

    _data = null;
    _realList : Node;
    _btnType = 1; //  1分享 2看视频
    _isSharing = false; // 是否分享
    _prePgrogress = -1; // 上一次进度
    _pendTime = 0; // 请求时间戳

    onLoad() {
        GCache.ShareInfo.resetShareSenceTime();
        GCache.ShareInfo.setShareSence(GConstants.ActivityRedToAcId[GConstants.RedDotConf.FreeReward] || 0);
        EventManager.dispatch(AppEvent.NET_REQ_FREE_REWARD_CONFIG);
    };


    start() {
        AppControler.getInstance().reportClickEvent("activity_freeReward_1");
    };

    /** 更新界面 */
    updateView() {
        this._pendTime = Utils.time();
        this._data = Utils.table_verify(GCache.Activity.getFreeRewardConf());
        if(!this._data){
            PopupController.getInstance().onCloseView("", UIID.FreeRewardPrefab);
            return;
        }
        if(this._data?.openCallBack){
            // 通知活动今日已经打开了
            this._data.openCallBack();
        }
        
        // 设置当前进度
        this.progressText.string = `${this._data?.current_process || 0}%`;
        // 设置按钮状态
        Utils.setGray(this.normalBtn, this._data?._btnStatus == 1 || this._data?.current_process >= 100);
        this._btnType = this._data?._btnType;
        this.shareNode.active = this._btnType == 1;
        this.videoNode.active = this._btnType == 2;

        this.dealList();
    };

    // 处理列表显示
    dealList() {
        if(this._data?.process_awards.length > 4){
            this.mainCenter.active = false;
            this.mainList.active = true;
            this._realList = this.mainListContent;
        }else{
            this.mainCenter.active = true;
            this.mainList.active = false;
            this._realList = this.mainCenter;
        }
        this.initList();
    };

    // 列表数据
    initList() {
        this._realList.destroyAllChildren();
        // 当前进度
        let currentProgress = this._data?.current_process || 0;
        let data = this._data?.process_awards;
        let canGetIndex = -1;
        let defalutIndex = -1;
        data.forEach((item: any, index: number) => {
            let node: Node;
            if(index == 0){
                node = instantiate(this.cloneNode1);
            }else if(index == data.length - 1){
                node = instantiate(this.cloneNode3);
            }else{
                node = instantiate(this.cloneNode2);
            }
            node.active = true;
            // 点击事件赋值
            node.getComponent(Button).clickEvents[0].customEventData = String(index);
            // 进度
            node.getChildByName("progress").getComponent(Label).string = `${item.process}%`;
            // 进度条
            let lastProgress = 0;
            if(index > 0){
                lastProgress = data[index - 1]['process'];
            }
            let progress = node.getChildByName('ProgressBar').getComponent(ProgressBar);
            if(currentProgress >= item['process']){
                progress.progress = 1;
                defalutIndex = index + 1;
            }else if(currentProgress > lastProgress && currentProgress <= item['process']){
                let _progress = (currentProgress - lastProgress) / (item['process'] - lastProgress);
                if(index == data.length - 1 && currentProgress < 100){
                    _progress = _progress * 0.666;
                }
                progress.progress = _progress;
            }else{
                progress.progress = 0;
            }
            let bg = node.getChildByName('bg');
            // 奖励
            let rewardConf = GCache.PropsConf.getPropsInfoById(item['type'] ? item['type'] : 0);
            let rewardIcon = GCache.PropsConf.getPropIconUrlByID(item['type'] ? item['type'] : 0);
            let rewardText = bg.getChildByName('rewardText').getComponent(Label);
            console.log('免费rewardConf',rewardConf,item['type'],`${rewardConf["item_name"]} x${this.setScoreFormat(item['num'])}`);

            rewardText.string = `${rewardConf["item_name"]} x${this.setScoreFormat(item['num'])}`;
            bg.getChildByName('rewardIcon').getComponent(SpriteLoad).setRemoteUrl(rewardIcon);
            // 状态
            if(item['status'] == 1){
                if(canGetIndex == -1){
                    canGetIndex = index;
                }
                bg.getChildByName('active').active = true;
                bg.getChildByName('border').active = true;
                bg.getChildByName('activeStatus').active = true;
                rewardText.color = new Color('#AF4B19');
            }else if(item['status'] == 2){
                bg.getChildByName('active').active = true;
                bg.getChildByName('gotStatus').active = true;
                rewardText.color = new Color('#AF4B19');
            }
            this._realList.addChild(node);
        });
        let scrollScore = canGetIndex > -1 ? canGetIndex : defalutIndex;
        if(data.length > 4){
            // 滚动到当前可领取的奖励
            this.scheduleOnce(()=>{
                let itemWidth = this.cloneNode2.getComponent(UITransform).width;
                let pos = itemWidth * (scrollScore - 1);
                pos = pos > 0 ? pos : 0;
                this.mainList.getChildByName('ScrollView').getComponent(ScrollView).scrollToOffset(new Vec2(pos, 0), 0);
            },0.1)
        }
    };

    // 设置数量格式,保留一位小数
    setScoreFormat(score: number, showUnit: boolean=true) {
        let text = '0';
        if(score > 10000){
            let a = Math.floor(score / 10000);
            let b = Math.floor((score % 10000) / Math.pow(10, 3));
            if (score % 10000 == 0) {
                text = showUnit ? `${a}万` : `${a}`
            } else {
                if(b == 0){
                    text = showUnit ? `${a}万` : `${a}`
                }else{
                    text = showUnit ? `${a}.${b}万` : `${a}.${b}`
                }
            }
        }else{
            text = String(score);
        }
        return text;
    }

    /** 获取进度奖励 */
    onClickReward(event: EventTouch, custom: string) {
        let data = this._data['process_awards'][custom];
        if(data.status != 1){
            return;
        }

        let currentTime = Utils.time();
        if( currentTime - this._pendTime < 1){
            return;
        }
        this._pendTime = currentTime;

        // 获取奖励
        EventManager.dispatch(AppEvent.NET_REQ_FREE_REWARD_REWARD, {process_id: Number(custom)});
    }

    /** 进度奖励返回 */
    onReward(event, isSuccess, respData, reqData){
        console.log("进度奖励返回", respData, isSuccess, reqData);
        if (isSuccess) {
            // 更新数据
            GCache.Activity.updateFreeRewardAwards(reqData['process_id']);
            this._data = Utils.table_verify(GCache.Activity.getFreeRewardConf());
            // 更新UI
            let chilNode = this._realList.children[reqData['process_id']];
            let bg = chilNode.getChildByName('bg');
            bg.getChildByName('activeStatus').active = false;
            bg.getChildByName('border').active = false;
            bg.getChildByName('gotStatus').active = true;
        }
    }


    /** 获取进度按钮点击 */
    onClickProgressBtn() {
        if(Utils.isNull(this._data)){
            return;
        }
        if((this._data['_btnStatus'] == 1 && this._data['process_tasks'].length - 1 == this._data['_taskId']) || this._data?.current_process >= 100){
            // 今日次数用完了或者进度已达100%
            return;
        }
        let currentTime = Utils.time();
        if( currentTime - this._pendTime < 1){
            return;
        }
        this._pendTime = currentTime;
        this._isSharing = false;
        if (this._btnType == 1) {
            this.onShare();
        }else {
            this.onVideo();
        }
    }

    /** 分享 */
    onShare() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_freeReward_3");
        let _shareOptions = {};
        if (this._data.share_title && this._data.share_img) {
            _shareOptions = {
                title: this._data.share_title,
                imageUrl: this._data.share_img
            }
        } else {
            _shareOptions = {
                title: GameTxt.share_wx_friends_txt, //通用标题
                imageUrl: GameRes.AppCommon_Share_Friend_Comm.path, //通用img
            }
        }
        this._isSharing = true;
        GCache.ShareInfo.setShareSenceTime();
        Platform.shareWXFriends(_shareOptions);
    };

    /** 看视频 */
    onVideo() {
        AppControler.getInstance().reportClickEvent("activity_freeReward_4");
        Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs));
    };

    /** 看完视频广告回调 */
    __doCallBackWatchADs(status) {
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "看广告失败" });
            return;
        }
    }

    /** 任务进度更新 */
    onTaskUpdate() {
        if(this._isSharing){
            return;
        }
        this._data = Utils.table_verify(GCache.Activity.getFreeRewardConf());
        // 设置当前进度
        this.progressText.string = `${this._data?.current_process || 0}%`;
        // 设置按钮状态
        Utils.setGray(this.normalBtn, this._data?._btnStatus == 1 || this._data?.current_process >= 100);
        this._btnType = this._data?._btnType;
        this.shareNode.active = this._btnType == 1;
        this.videoNode.active = this._btnType == 2;
        this.updateList();
        if(this._data?._get_process){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `任务完成，获得${this._data?._get_process}%进度` });
        }
    }

    // 更新列表数据
    updateList() {
        // 当前进度
        let currentProgress = this._data?.current_process || 0;
        let data = this._data?.process_awards;
        this._realList.children.forEach((item: Node, index: number) => {
            let _data = data[index];
            // 进度条
            let lastProgress = 0;
            if(index > 0){
                lastProgress = data[index - 1]['process'];
            }
            let progress = item.getChildByName('ProgressBar').getComponent(ProgressBar);
            if(currentProgress >= _data['process']){
                progress.progress = 1;
            }else if(currentProgress > lastProgress && currentProgress <= _data['process']){
                let _progress = (currentProgress - lastProgress) / (_data['process'] - lastProgress);
                if(index == data.length - 1 && currentProgress < 100){
                    _progress = _progress * 0.666;
                }
                progress.progress = _progress;
            }else{
                progress.progress = 0;
            }
            let bg = item.getChildByName('bg');
            // 奖励
            let rewardText = bg.getChildByName('rewardText').getComponent(Label);
            // 状态
            if(_data['status'] == 1){
                bg.getChildByName('active').active = true;
                bg.getChildByName('border').active = true;
                bg.getChildByName('activeStatus').active = true;
                rewardText.color = new Color('#AF4B19');
            }else if(_data['status'] == 2){
                bg.getChildByName('active').active = true;
                bg.getChildByName('gotStatus').active = true;
                rewardText.color = new Color('#AF4B19');
            }
        });
    };

    /** 规则按钮 */
    onClickRule(event: EventTouch, custom: string) {
        let param = {
            title: '规则说明',
            txt_desc: this._data?.rule, //正文内容
            notshowClose: false,
            alignLeftTop: true,
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param);
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        AppControler.getInstance().reportClickEvent("activity_freeReward_2");
        this.node.destroy();
    };

    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        if(!this._isSharing){
            return;
        }
        //先后台再前台
        this.print(`[前后台事件]:${state == APPState.SHOW && "前台" || "后台"}`);
        if (state == APPState.SHOW) {
            this._isSharing = false;
            this.onTaskUpdate();
        } else if (state == APPState.HIDE) {
            // //后台事件开始计时
            // GCache.WxShareData.recodeShareFriendStart();
        }
    }

    /** 销毁 */
    onDestroy() {
        GCache.ShareInfo.resetShareSence();
        GCache.ShareInfo.resetShareSenceTime();
    };
}