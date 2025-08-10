/**
 * Name = welfareCenterPrefabCtr
 * URL = db://assets/package/activity/addProgram/welfareCenterPrefabCtr.ts
 * Time = Tue Jan 16 2024 15:27:46 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, instantiate, Node, Prefab, _decorator } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { GlobalCmdHeadPHP } from '../../../base/proj/gnet/GlobalCmd';
import { welfareCenterItemCtr } from './welfareCenterItemCtr';

const { ccclass, property, menu } = _decorator;

@ccclass('welfareCenterPrefabCtr')
@menu('prefab/temp/welfareCenterPrefabCtr')
export class welfareCenterPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "内容节点", type: Node })
    private content: Node | null = null;

    @property({ tooltip: "暂无活动节点", type: Node })
    private noData: Node | null = null;

    @property({ tooltip: "克隆节点", type: Prefab })
    private cloneItem: Prefab | null = null;

    
    // 定义需要监听的事件
    event_defents = {
        // 广场数据返回，渲染活动列表
        [AppEvent.NOTIFY_HALL_SQUARE]: "updateActivityView"
    }

    onLoad() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.addProgram_2 });
    };

    /**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		
	}

    start() {
        this.initView()
    };

    /** 初始化界面 */
    initView() {
        this.updateActivityView();
    };

    updateActivityView(){
        let listData = GCache.SquareData.getData() || [];
        listData.forEach(item => {
            if(item['module_id'] == 2){
                this.content.destroyAllChildren();
                let mfActivities = item['list'];
                this.noData.active = mfActivities.length == 0;
                mfActivities.forEach(item => {
                    let cloneItem = instantiate(this.cloneItem);
                    cloneItem.getComponent(welfareCenterItemCtr).updateData(item);
                    this.content.addChild(cloneItem);
                })
            }
        });
    }
    
    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
        EventManager.dispatch(AppEvent.REQ_ACTIVITY_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_HALL_SQUARE })
    };
}