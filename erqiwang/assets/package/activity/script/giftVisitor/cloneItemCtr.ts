/**
 * Name = cloneItemCtr
 * URL = db://assets/package/activity/scripts/cloneItemCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, RichText, Sprite, SpriteAtlas, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { ReportConfig } from '../../../base/config/ReportConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { Platform } from '../../../base/platform/Platform';
const { ccclass, property, menu } = _decorator;
 
@ccclass('cloneItemCtr')
@menu('prefab/activity/cloneItemCtr')
export class cloneItemCtr extends TableCell {
    
    @property({ tooltip: "礼包图集", type: SpriteAtlas })
    private giftAtlas: SpriteAtlas | null = null;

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
        let conf = item;
        this.node.getChildByName("icon").getComponent(SpriteLoad).setRemoteUrl(conf['icon'])
        let text = "<color=#7D7D7D>x/z</color>"
        text = text.replace("x", conf["finish_num"])
        text = text.replace("z", conf["task_num"])
        this.node.getChildByName("tasknum").getComponent(RichText).string = text
        this.node.getChildByName("desc").getComponent(RichText).string = conf['name']
        this.node.getChildByName("coinbg").getChildByName("coinnum").getComponent(Label).string = 'x' + conf['prop_num']
        let status = conf["status"]
        let imgName = "bt" + status
        if(status == 3){
            imgName = "bt1"; // 已领奖和未完成任务时，按钮保持一致
            this.node.getChildByName("coinbg").getChildByName("rewardedTag").active = true; // 显示已领奖
        }

        this.node.getChildByName("btn").getComponent(Sprite).spriteFrame = this.giftAtlas.spriteFrames[imgName]
        this.node["Index"] = conf["idx"]
        this.node["Status"] = status
        this.node["Link"] = conf["link"]
    }


    /** 点击按钮 */
    onClickOp(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let obj = event.currentTarget.parent
        if (obj["Index"] == null || obj["Status"] == null) {
            return
        }
        let idx = obj["Index"]
        let conf = this._itemData
        let region = Utils.number_valueOf(conf["region"])
        let self = this
        if (obj["Status"] == 1 || obj["Status"] == 3) {
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_visitor_2 })
            if (Platform.isWindows()) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "windows跳转开始请求" })
                EventManager.dispatch(AppEvent.NET_REQ_GIFT_VISITOR_COMPLETE, region)
                return;
            }
            Platform.navigateToMiniProgram({
                shortLink: obj["Link"],
                envVersion: 'release',
                success(res) {
                    //跳转小程序成功,请求
                    console.log("新游体验跳转小程序成功！", res);
                    GCache.User.setCompleteTaskReqData(region)
                    EventManager.dispatch(AppEvent.NET_REQ_GIFT_VISITOR_COMPLETE, region)
                },
                fail(res) {
                    console.log("新游体验跳转小程序失败！", res);
                },
                complete(res) {
                    console.log("新游体验跳转小程序结束回调！", res);
                }
            })
        } else if (obj["Status"] == 2) {
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.gift_visitor_2 });
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_VISITOR_REWARD, region)
        }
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

    /** 销毁 */
    onDestroy() {
        
    };
}