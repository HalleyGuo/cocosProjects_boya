/**
 * Name = cardGodItemCtr
 * URL = db://assets/package/activity/scripts/cardGodItemCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Label, _decorator } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { AppControler } from '../../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
@ccclass('cardGodItemCtr')
@menu('prefab/activity/cardGodItemCtr')
export class cardGodItemCtr extends TableCell {
    
    

    // 定义需要监听的事件
    event_defents = {
        
        
    }


    // 活动数据
    private _itemData = null;
    
    
    onLoad() {
        
    };

    start() {
        
    };

    updateData(item : any) {
            this._itemData = item;
            let activityData = GCache.Activity.getCardGodConf() || {};
            let rewardCloneNode = this.node;
            // 是否显示遮罩
            rewardCloneNode.getChildByName('mark').active = item.level > activityData.my_level ? true : false;
            // 设置等级
            rewardCloneNode.getChildByName('levelNode').getChildByName('level').getComponent(Label).string = `${item.level}级`;
            // 设置免费奖励
            let freeReward = rewardCloneNode.getChildByName('freeRewardItem');
            freeReward.getComponent(Button).clickEvents[0].customEventData = 'free_' + item.level;
            let freeRewardIcon = GCache.PropsConf.getPropIconUrlByID(item['freeprop'] || 0);
            freeReward.getChildByName('icon').getComponent(SpriteLoad).setRemoteUrl(freeRewardIcon);
            freeReward.getChildByName('count').getComponent(Label).string = this.setScoreFormat(item['freenum']);
            // freeReward.getChildByName('clock').active = item['free_status'] == 0 ? true : false;
            freeReward.getChildByName('select').active = item['free_status'] == 1 ? true : false;
            freeReward.getChildByName('gou').active = item['free_status'] == 2 ? true : false;
            // 设置付费奖励
            let payReward = rewardCloneNode.getChildByName('payRewardNode');
            payReward.getComponent(Button).clickEvents[0].customEventData = 'pay_' + item.level;
            payReward.children.forEach((payItem, payIndex) => {
                payItem.active = false;
            })
            item.active_awards.forEach((payItem, payIndex) => {
                let reward = payReward.getChildByName('rewardItem' + (payIndex + 1));
                let payRewardIcon = GCache.PropsConf.getPropIconUrlByID(payItem['type'] || 0);
                reward.getChildByName('icon').getComponent(SpriteLoad).setRemoteUrl(payRewardIcon);
                reward.getChildByName('count').getComponent(Label).string = this.setScoreFormat(payItem['num']);
                reward.getChildByName('clock').active = item['active_status'] == 0 ? true : false;
                reward.getChildByName('select').active = item['active_status'] == 1 ? true : false;
                reward.getChildByName('gou').active = item['active_status'] == 2 ? true : false;
                reward.active = true;
            });
            rewardCloneNode.active = true;
    }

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

    /** 点击领取等级奖励 */
    onClickLevelReward(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        if(Utils.table_isEmpty(this._itemData)){
            return;
        }
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("activity_cardGod_7");
        let arr = custom.split('_');
        if(arr[0] == 'free'){
            if(this._itemData['free_status'] == 1){
                EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_LEVEL_REWARD, {level: Number(arr[1]), type: 0});
            }
        }else{
            if(this._itemData['active_status'] == 1){
                EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_LEVEL_REWARD, {level: Number(arr[1]), type: 1});
            }
        }
    };

    /** 初始化界面 */
    initView() {
        
    };

    

    /** 销毁 */
    onDestroy() {
        
    };
}