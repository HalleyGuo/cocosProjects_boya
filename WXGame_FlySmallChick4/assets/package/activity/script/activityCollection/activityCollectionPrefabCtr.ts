/**
 * Name = activityCollectionPrefabCtr
 * URL = db://assets/package/activity/scripts/activityCollectionPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('activityCollectionPrefabCtr')
@menu('prefab/activity/activityCollectionPrefabCtr')
export class activityCollectionPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "关闭按钮", type: Node })
    private btnClose: Node | null = null;

    @property({ tooltip: "标题", type: Node })
    private title: Node | null = null;

    @property({ tooltip: "时间节点", type: Label })
    private time: Label | null = null;

    @property({ tooltip: "累计登录tab节点", type: Node })
    private tabItem1: Node | null = null;

    @property({ tooltip: "累计登录prefab节点", type: Node })
    private prefabItem1: Node | null = null;

    @property({ tooltip: "玩牌有奖tab节点", type: Node })
    private tabItem2: Node | null = null;

    @property({ tooltip: "玩牌有奖prefab节点", type: Node })
    private prefabItem2: Node | null = null;

    @property({ tooltip: "福利礼包tab节点", type: Node })
    private tabItem3: Node | null = null;

    @property({ tooltip: "福利礼包prefab节点", type: Node })
    private prefabItem3: Node | null = null;

    @property({ tooltip: "新手特权tab节点", type: Node })
    private tabItem4: Node | null = null;

    @property({ tooltip: "新手特权prefab节点", type: Node })
    private prefabItem4: Node | null = null;

    private activityData = null;  // 活动数据
    private giftType: number = 1;  // 1：新手礼包  2：回归礼包
    private currentActiveTab: number = 1;
    private isFirstRender: boolean = true;  // true: 首次渲染   false: 已经渲染过，不需要重新渲染title/tab

    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_ACTIVITY_COLLECTION_CONFIG]: "initView",
    }


    onLoad() {
        EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
    };


    start() {
        // this.initView();
    };

    /** 初始化界面 */
    initView() {
        this.activityData = Utils.nullToDefault(GCache.Activity.getActivityCollectionConf(), {});
        if(this.activityData.openCallBack){
            this.activityData.openCallBack(); // 通知活动今日已经打开了
        }
        if(this.isFirstRender){
            this.isFirstRender = false;
            this.initTitle();
            this.initTabs();
        }
        this.initTime();
        this.initRedDot();
    };

    /** 初始化title图片 */
    initTitle() {
        this.giftType = this.activityData['u_type'] || 1;
        this.title.getChildByName('title' + this.giftType).active = true;
    };

    /** 初始化活动剩余时间 */
    initTime() {
        let timeObj = Utils.timeRemaining(this.activityData['countdown'] * 1000);
        this.time.string = Utils.string_format("{0}天{1}小时", timeObj?.day || 0, timeObj.hours || 0)
    };

    /** 初始化tab */
    initTabs() {
        this.activityData['data'].forEach((item, index) => {
            let tab = this['tabItem' + item['tab']];
            if(index == 0){
                // 默认选中的tabId
                this.currentActiveTab = item['tab'];
                tab.getChildByName('normal').active = false;
                tab.getChildByName('active').active = true;
                this['prefabItem' + this.currentActiveTab].active = true;
            }
            if(item['tab'] == 4){
                if(this.giftType == 1){
                    tab.getChildByName('normal').getChildByName('Label1').active = true;
                    tab.getChildByName('normal').getChildByName('Label2').active = false;
                    tab.getChildByName('active').getChildByName('Label1').active = true;
                    tab.getChildByName('active').getChildByName('Label2').active = false;
                }else{
                    tab.getChildByName('normal').getChildByName('Label1').active = false;
                    tab.getChildByName('normal').getChildByName('Label2').active = true;
                    tab.getChildByName('active').getChildByName('Label1').active = false;
                    tab.getChildByName('active').getChildByName('Label2').active = true;
                }
            }
            tab.active = true;
        })
    };

    /** 红点显示 */
    initRedDot(){
        if(this.activityData['isSignRed']){
            this.tabItem1.getChildByName('redDot').active = true;
        }else{
            this.tabItem1.getChildByName('redDot').active = false;
        }

        if(this.activityData['isPlayRed']){
            this.tabItem2.getChildByName('redDot').active = true;
        }else{
            this.tabItem2.getChildByName('redDot').active = false;
        }
    }

    /** tab切换 */
    onClickTab(event: EventTouch, custom: string) {
        if(this.currentActiveTab == Number(custom)){
            return;
        }
        // 原来的tab和预制体取消选中状态
        let lastTab = this['tabItem' + this.currentActiveTab];
        lastTab.getChildByName('normal').active = true;
        lastTab.getChildByName('active').active = false;
        this['prefabItem' + this.currentActiveTab] ? this['prefabItem' + this.currentActiveTab].active = false : '';
        // 储存新的选中tabId
        this.currentActiveTab = Number(custom);
        // 设置新的tab和预制体选中状态
        let currentTab = this['tabItem' + this.currentActiveTab];
        currentTab.getChildByName('normal').active = false;
        currentTab.getChildByName('active').active = true;
        this['prefabItem' + this.currentActiveTab] ? this['prefabItem' + this.currentActiveTab].active = true : '';
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        this.node.destroy()
    };

    /** 销毁 */
    onDestroy() {

    };
}