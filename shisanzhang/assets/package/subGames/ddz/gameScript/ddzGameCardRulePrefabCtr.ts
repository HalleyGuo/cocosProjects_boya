/**
 * Name = ddzGameCardRulePrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzGameCardRulePrefabCtr.ts
 * Time = Tue Jul 30 2024 11:21:36 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, Tween, UITransform, Vec3, _decorator, tween, view } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ddzGameCardRulePrefabCtr')
@menu('prefab/ddz/ddzGameCardRulePrefabCtr')
export class ddzGameCardRulePrefabCtr extends BaseComponent {
    @property(Node)
	contentNode: Node = null!;
    
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.enterAnimation();
    };


    start() {

    };

    enterAnimation() {
        let width = this.contentNode.getComponent(UITransform).width;
        // 不让宽屏前摄像头挡住
        let widthBoarder = (view.getVisibleSize().width >= 1440) ? 57 : 0;
        Tween.stopAllByTarget(this.node);
        tween(this.contentNode)
            .to(0.3, {position: new Vec3(width/2 + widthBoarder, 0, 0)}, {easing: 'backOut'})
            .start();
    };

    exitAnimation() {
        let width = this.contentNode.getComponent(UITransform).width;
        Tween.stopAllByTarget(this.node);
        tween(this.contentNode)
            .to(0.2, {position: new Vec3(-width/2, 0, 0)})
            .call(() => {
                if (this.node && this.node.isValid)  {
                    this.node.destroy();
                }
            })
            .start();
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.exitAnimation();
    };

    /** 销毁 */
    onDestroy() {

    };
}