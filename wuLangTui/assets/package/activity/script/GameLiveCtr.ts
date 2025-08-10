/**
 * Name = GameLiveCtr
 * URL = db://assets/package/activity/scripts/GameLiveCtr.ts
 * Time = Tue May 07 2024 19:53:22 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 直播活动
 */

import { Button, EventTouch, instantiate, Label, Node, Sprite, SpriteAtlas, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { inf_LiveactConfig } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameLiveCtr')
@menu('prefab/activity/GameLiveCtr')
export class GameLiveCtr extends BaseComponent {

    @property({ tooltip: "关闭按钮", type: Node })
    private closeBtn: Node | null = null;
    @property({ tooltip: "列表容器", type: Node })
    private content: Node | null = null;
    @property({ tooltip: "列表item", type: Node })
    private item: Node | null = null;
    @property({ tooltip: "图集", type: SpriteAtlas })
    private imageAsset: SpriteAtlas | null = null;

    /**任务状态 */
    STATUS = {
        /**去完成 */
        TODO: 0,
        /**可领取 */
        RECEIVE: 1,
        /**已领取 */
        RECEIVED: 2,
    }
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.NOTICE_LIVE_STATE]: "onLiveState",
        [AppEvent.VIEW_LIVEACT_UPDATE]: "updateView",
    }
    onLoad() {

    };


    start() {
        AppControler.getInstance().reportClickEvent("activity_7")
        this.initView();
        // 检查是否有遗漏未上报的任务
        EventManager.dispatch(AppEvent.EVENT_CHECK_LIVE_ACTIVITY_STATE);
    };

    /** 初始化界面 */
    initView() {
        this.content.removeAllChildren();
        let data = GCache.Activity.getLiveactData();
        for(let i = 0, len = data.length; i < len; i++) {
            let item = instantiate(this.item);
            item.active = true;
            // item.setPosition(0, -i * 100);
            this.content.addChild(item);
            this.updateItem(item,data[i]);
        }
    };

    /** 更新界面 */
    updateView(event, param) {
        if(param?.tag == "refresh"){
            // 刷新列表
            this.initView();
        }else if(param?.tag == "reward"){
            // 领取奖励
            this.initView();
        }
    };

   //更新任务item
    updateItem(item: Node, data: inf_LiveactConfig){
        // 按钮状态： 去直播、领取奖励、已领取
        let icon = item.getChildByName("icon").getComponent(SpriteLoad); // 奖励图标
        let title = item.getChildByName("title").getComponent(Label); // 活动标题
        let progress = item.getChildByName("progress").getComponent(Label); // 任务进度
        let nums = item.getChildByName("nums").getComponent(SpriteLabel); // 奖励数量
        let btn = item.getChildByName("btn"); // 按钮

        title.string = data.name;
        progress.string = `${data.finish_num}/${data.num}`;
        nums.string = "x" + data.award_num;

        this.updateItemState(btn, data);
        
        if(Utils.string_isHttp(data.img)){
            icon.setRemoteUrl(data.img);
        }
    }

    //更新按钮状态
    updateItemState(btn: Node, data: inf_LiveactConfig) {
        // 按钮状态： 去直播、领取奖励、已领取
        let sprite = btn.getComponent(Sprite);
        btn.getComponent(Button).clickEvents[0].customEventData = JSON.stringify(data);
        if(data.status == this.STATUS.TODO){
            sprite.spriteFrame = this.imageAsset.getSpriteFrame("live_btn");            
        } else if(data.status == this.STATUS.RECEIVE){
            sprite.spriteFrame = this.imageAsset.getSpriteFrame("reward_btn");
        } else if(data.status == this.STATUS.RECEIVED){
            sprite.spriteFrame = this.imageAsset.getSpriteFrame("reward_gay");
            btn.getComponent(Button).interactable = false;
            // btn.clickEvents = null;
        }
    }

    //更新任务进度
    updateProgress(){

    }

    // 任务跳转
    onTaskJump(event: EventTouch, custom: string){
        let data = JSON.parse(custom);
        if(data){
            let status = Number(data["status"])
            if(status == this.STATUS.TODO){
                // 去直播
                AppControler.getInstance().showToast(`打开右上角【...】，点击【发起直播】按钮"`,5)
            } else if(status == this.STATUS.RECEIVE){
                // 领奖
                EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_ACTIVITY_LIVEACT_REWARD, param: {
                    id:data["id"]
                }}); 
            }
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
    };
}