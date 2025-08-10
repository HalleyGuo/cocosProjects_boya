/**
 * Name = CountdownTimeCtr
 * URL = db://assets/package/base/module/CountdownTimeCtr.ts
 * Time = Fri Apr 18 2025 11:01:20 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 *  时间组件，用来显示时间倒计时
 */

import { _decorator, Label } from 'cc';
import { Utils } from 'db://assets/utils/Utils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('CountdownTimeCtr')
@menu('prefab/base/CountdownTimeCtr')
export class CountdownTimeCtr extends BaseComponent {

    @property({ tooltip: "时间节点", type: Label })
    private timeNode: Label | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };

    start() {

    };

    /** 初始化界面 */
    startClock(time, timeDiffFun?: Function, callBack?: Function) {
        let leftTime = time;
        this.stoptClock()
        this.timeNode.schedule(()=>{
            -- leftTime;
            this.timeNode.string = timeDiffFun ? timeDiffFun(leftTime) : Utils.calculateTimeDifference(leftTime);
            if(leftTime == 0){
                this.stoptClock();
                this.timeNode.string = timeDiffFun ? timeDiffFun(leftTime) : "0秒";
                callBack && callBack();
            }
        },1,leftTime)
    };

    stoptClock() {
        this.timeNode.unscheduleAllCallbacks();
    };
}