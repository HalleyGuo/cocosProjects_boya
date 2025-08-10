/**
 * Name = siginPrefabCtr
 * URL = db://assets/package/activity/scripts/siginPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, EventTouch, Label, Node, sp } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { ReportConfig } from '../../../base/config/ReportConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../../base/framework/vc/SpriteLabel';
const { ccclass, property, menu } = _decorator;
 
@ccclass('siginPrefabCtr')
@menu('prefab/activity/siginPrefabCtr')
export class siginPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "第一天节点", type: Node })
    private day1: Node | null = null;

    @property({ tooltip: "第二天节点", type: Node })
    private day2: Node | null = null;

    @property({ tooltip: "第三天节点", type: Node })
    private day3: Node | null = null;

    @property({ tooltip: "第四天节点", type: Node })
    private day4: Node | null = null;

    @property({ tooltip: "第五天节点", type: Node })
    private day5: Node | null = null;

    @property({ tooltip: "第六天节点", type: Node })
    private day6: Node | null = null;

    @property({ tooltip: "第七天节点", type: Node })
    private day7: Node | null = null;

    private signData = [];  // 签到数据
    private currentClickDay: number = 1;  // 当前点击天数
    private isAniming: boolean = false;  // 是否正在播放动画中
    private isWaiting: boolean = false;  // 是否正在等待服务器返回数据

    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_ACTIVITY_COLLECTION_CONFIG]: "initView",
        // 返回翻倍、领奖数据
        [AppEvent.NET_FORWARD_SIGNIN_REWARD_RESULT]: "reqCallback",
    }


    onLoad() {
        
    };


    start() {
        let data = GCache.Activity.getActivityCollectionConf()
        let giftType = data['u_type'] || 1;

        if(giftType == 1){
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_1 });
        }else{
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_5 });
        }
        this.initView();
    };

    /** 初始化界面 */
    initView() {
        this.isWaiting = false;
        this.isAniming = false;
        let data = GCache.Activity.getActivityCollectionConf()
        let hasData = false;
        data.data.forEach((item, index) => {
            if(item['tab'] == 1){
                this.signData = item['days'] || [];
                hasData = true;
            }
        })
        if(!hasData || !this.signData.length){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '获取活动数据失败' });
            return;
        }
        this.signData.forEach((item, index) => {
            let dayNode = this['day' + item['day']];
            // 奖励
            let rewardNode = dayNode.getChildByName('reward');
            rewardNode.getComponent(SpriteLoad).setRemoteUrl(item['img']);
            // 数值
            dayNode.getChildByName('count').getComponent(Label).string = item['num'];
            // 倍数
            let multipleNode = dayNode.getChildByName('multipleNode');
            multipleNode.children.forEach(element => {
                element.active = false;
            });
            if(item['bei_num'] > 0){
                let resultNode = multipleNode.getChildByName('result');
                resultNode.getChildByName('num').getComponent(SpriteLabel).string = String(item['bei_num']);
                resultNode.active = true;
                multipleNode.active = true;
            }else{
                multipleNode.active = false;
            }
            // 按钮
            let btnNode = dayNode.getChildByName('btns');
            btnNode.children.forEach(element => {
                element.active = false;
            });
            if(item['status'] == 0){
                // 未翻倍
                let multipleBtn = btnNode.getChildByName('multiple');
                multipleBtn.active = true;
                multipleNode.getChildByName('handAnim').active = true;
                multipleNode.active = true;
            }else if(item['status'] == 1){
                // 可领奖
                btnNode.getChildByName('get').active = true;
            }else if(item['status'] == 2){
                // 已领奖
                btnNode.getChildByName('got').active = true;
                dayNode.getChildByName('mask').active = true;
            }else if(item['status'] == 3){
                // 时间未到
                btnNode.getChildByName('grey').active = true;
            }else if(item['status'] == 4){
                // 明日可领
                btnNode.getChildByName('tomorrow').active = true;
            }
        });
    };

    /** 点击按钮 */
    onClickButton(event: EventTouch, custom: string){
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        if(this.isWaiting){
            return;
        }
        let clickNodeData = this.signData[Number(custom) - 1];
        // 根据按钮状态响应不同事件
        if(clickNodeData['status'] == 0){
            this.isWaiting = true;
            this.onClickMultiple(custom);
        }else if(clickNodeData['status'] == 1){
            this.isWaiting = true;
            this.onClickGet(custom);
        }
    }

    /** 翻倍 */
    onClickMultiple(custom: string){
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        if(this.isAniming) return;
        this.isAniming = true;
        this.currentClickDay = Number(custom);
        let dayNode = this['day' + custom];
        let animNode = dayNode.getChildByName('multipleNode');
        animNode.getChildByName('handAnim').active = false;

        // 请求翻倍数据
        EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_REWARD, {'day': Number(custom), 'type': 0});
    }

    /** 翻倍、领奖数据返回*/
    reqCallback(event, data){
        // 播放翻倍动画
        let dayNode = this['day' + this.currentClickDay];
        let animNode = dayNode.getChildByName('multipleNode');
        animNode.active = true;
        let countAnimNode = animNode.getChildByName('countAnim');
        let spine = countAnimNode.getComponent(sp.Skeleton);
        spine.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
            countAnimNode.active = false;
            // 显示翻倍结果
            let lightAnimNode = animNode.getChildByName('lightAnim');
            lightAnimNode.active = true;
            let resultNode = animNode.getChildByName('result');
            resultNode.getChildByName('num').getComponent(SpriteLabel).string = String(data);
            resultNode.active = true;
            this.scheduleOnce(() => {
                // 重新请求数据
                EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
                this.isAniming = false;
                this.isWaiting = false;
            }, 0.5)
        });
        countAnimNode.active = true;
    }

    /** 领取 */
    onClickGet(custom: string){
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        this.currentClickDay = Number(custom);
        // 请求领取奖励
        EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_REWARD, {'day': Number(custom), 'type': 1});
        this.isWaiting = false;
    }

    /** 更新页面 */
    updateView(){
        // 遍历7天的奖励状态（倍数、是否已领取）
    }


    /** 销毁 */
    onDestroy() {

    };
}