/**
 * Name = largeDeliveryRulePrefabCtr
 * URL = db://assets/package/activity/scripts/largeDeliveryRulePrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, RichText, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('largeDeliveryRulePrefabCtr')
@menu('prefab/activity/largeDeliveryRulePrefabCtr')
export class largeDeliveryRulePrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "关闭按钮", type: Node })
    private btnClose: Node | null = null;

    @property({ tooltip: "规则内容节点", type: Node })
    private nodeRule: Node | null = null;


    // 定义需要监听的事件
    event_defents = {
    }


    onLoad() {
        this.initView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        let activityData = Utils.nullToDefault(GCache.Activity.getGiftLargeDeliveryConf(), {});
        if(activityData.rule){
            this.nodeRule.getComponent(RichText).string = activityData.rule;
        }
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        this.node.destroy()
    };

    /** 销毁 */
    onDestroy() {

    };
}