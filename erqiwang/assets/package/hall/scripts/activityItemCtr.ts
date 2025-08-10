import { Label, Node, _decorator } from 'cc';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../base/framework/manager/EventManager';
import { JumpHelper } from '../../base/framework/manager/JumpHelper';
const { ccclass, property } = _decorator;
/**
 *  活动item
 */
@ccclass('activityItemCtr')
export class activityItemCtr extends TableCell {
    
    @property(Node)
    icon:Node = null;
    
    @property(Node)
    reddot:Node = null;

    @property(Node)
    countDownNode:Node = null;

    @property(Label)
    countDownLabel:Label = null;
    
    private _itemData: any;

    private _timer = null;

    start() {
        // 监听红点刷新
		EventManager.addListener(AppEvent.NOTIFY_UPDATE_RED_DOT, this.updateRedDot, this)
        // 监听倒计时刷新
		EventManager.addListener(AppEvent.NOTIFY_UPDATE_COUNTDOWN, this.setCountDown, this)
    }

    updateRedDot(event = null, keyType = null, params = null) {
        if(this._itemData && this._itemData.act_id){
            if(keyType){
                let actKey = GConstants.ActivityIDMap[this._itemData.act_id]
                if(actKey == keyType){
                    this.refreshRedDot();
                }
            }else{
                this.refreshRedDot();
            }
        }
    }
    
    refreshRedDot(){
        let actKey = GConstants.ActivityIDMap[this._itemData.act_id]
        if(actKey){
            if(this.reddot.isValid){
                // 刷新红点
                this.reddot.active = GCache.Activity.hasRedDot(actKey);
            }
            // 控制活动显隐
            let hide = GCache.Activity._checkActivityRemove(this._itemData);
            this.node.active = !hide;
        }
    }


    updateData(data : any) {
        this._itemData = data;
        this.icon.getComponent(SpriteLoad).setRemoteUrl(data.img)
        this.reddot.active = data.hasReddot;
        this.refreshRedDot()
    }

    onClickItem() {
        JumpHelper.getInstance().jumpToViewByActID(this._itemData.act_id, {param: this._itemData, from: "suqare"}, this._itemData)
    }

    // 设置倒计时
    setCountDown(){
        if(this.countDownNode && this.countDownNode.isValid){
            this.countDownNode.active = false;
            if(this._timer){
                clearInterval(this._timer)
                this._timer = null
            }
            
            let actKey = GConstants.ActivityIDMap[this._itemData.act_id]
            if(actKey == GConstants.RedDotConf.ActivityCashCow){
                // 显示摇钱树倒计时
                let time = GCache.Activity.getShakeEndTimeConf();
                if(time){
                    this.countDownNode.active = true;
                    this.countDown(time, ()=>{
                        this.countDownNode.active = false;
                    })
                }
            }
        }
    }

    countDown(time: number, callBack) {
        this.formatStr(time);
        if(time > 0){
            this._timer = setInterval(()=>{
                time--;
                this.formatStr(time);
                if(time <= 0){
                    clearInterval(this._timer);
                    this._timer = null;
                    callBack && callBack();
                }
            }, 1000)
        }
    }

    formatStr(time){
        let minutes = Math.floor(time / 60);
        let minutesStr = minutes < 10 ? "0" + minutes : minutes;
        let seconds = time % 60;
        let secondsStr = seconds < 10 ? "0" + seconds : seconds;
        this.countDownLabel.string =  `${minutesStr}:${secondsStr}`;
    }

    onDestroy(): void {
         // 监听红点刷新
		EventManager.removeListener(AppEvent.NOTIFY_UPDATE_RED_DOT, this)
        // 监听倒计时刷新
		EventManager.removeListener(AppEvent.NOTIFY_UPDATE_COUNTDOWN, this)

        if(this._timer){
            clearInterval(this._timer)
            this._timer = null
        }
    }
}


