
import { Label, Node, ProgressBar, RichText, _decorator } from 'cc';
import { Utils } from '../../../../../utils/Utils';
import { GCache } from '../../../../base/cache/GCache';
import { AppEvent } from '../../../../base/config/AppEvent';
import SpriteLoad from '../../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = GameBoxPrefabCtr
 * URL = db://assets/package/ddz/scripts/GameBoxPrefabCtr.ts
 * Time = Fri Sep 09 2022 10:51:07 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * 菜单栏
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('GameBoxPrefabCtr')
@menu('prefab/ddz/GameBoxPrefabCtr')
export class GameBoxPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "遮罩节点", type: Node })
	public nodeMask: Node | null = null;

    @property({ tooltip: "奖励icon", type: Node })
	public nodeIcon: Node | null = null;

    @property({ tooltip: "气泡节点", type: Node })
	public nodeBubble: Node | null = null;

    @property({ tooltip: "气泡文本", type: RichText })
	public textBubble: RichText | null = null;

    @property({ tooltip: "进度条1", type: ProgressBar })
	public progressBar1: ProgressBar | null = null;

    @property({ tooltip: "进度条1文字", type: Label })
	public progressBarText: Label | null = null;

    private activityData: any = {};

    protected onInitModuleEvent() {
        // 对局宝箱配置更新
        this.addModelListener(AppEvent.EVENT_UPDATE_GAME_BOX_CONFIG, this.updateView);
        // 升场
        this.addModelListener(AppEvent.GAME_ROOM_LEVEL_UP, this.updateData);
        // 降场
        this.addModelListener(AppEvent.GAME_ROOM_LEVEL_DOWN_RECHANGE, this.updateData);
    }

    onLoad() {
        
    }

    start() {
        if(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
            return;
        }
        this.updateData();
    }

    updateData(){
        // 请求配置数据
        this.scheduleOnce(() => {
            EventManager.dispatch(AppEvent.NET_REQ_GAME_BOX_CONFIG);
        }, 0.5);
    }

    getConfig(){
        if(!Utils.table_isEmpty(this.activityData) && !(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom())){
            this.updateData();
        }
    }

    updateView(){
        console.log("updateView")
        if(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
            return;
        }
        this.activityData = GCache.Activity.getGameBoxConf();
        if(Utils.table_isEmpty(this.activityData)){
            // 没有数据，则隐藏界面
            this.nodeIcon.active = false;
            this.onClickMask();
            return;
        }
        
        // 奖励icon
        this.nodeIcon.getComponent(SpriteLoad).setRemoteUrl(this.activityData.task_icon);
        this.nodeIcon.active = true;
        // 进度条1
        this.progressBar1.progress = this.activityData.finish_num / this.activityData.total_num;
        this.progressBarText.string = `${this.activityData.finish_num}/${this.activityData.total_num}`;
        this.nodeIcon.active = true;
    }

    // 控制气泡显隐
    operBubbleNode(bool: boolean = false) {
        if(bool){
            this.scheduleOnce(this.onClickMask, 2)
        }else{
            this.unschedule(this.onClickMask)
        }
        this.nodeMask.active = bool;
        this.nodeBubble.active = bool;
    }

    // 点击奖励图片
    onClickIcon() {
        if(!this.nodeBubble.active){
            this.textBubble.string = `<color=#fdf4a9>再打</color><color=#5bf058>${this.activityData.total_num - this.activityData.finish_num}</color><color=#fdf4a9>局</color>\n<color=#fdf4a9>领取奖励</color>`;
            this.operBubbleNode(true);
        }else{
            this.onClickMask();
        }
    }
        
    // 点击气泡遮罩
    onClickMask() {
        this.operBubbleNode(false);
    }

    // 销毁
    onDestroy() {
        
    };
}