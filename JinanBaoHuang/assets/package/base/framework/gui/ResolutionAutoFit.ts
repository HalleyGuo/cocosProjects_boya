/**
 * Name = GUI
 * URL = db://assets/framework/gui/GUI.ts
 * Time = Thu Apr 28 2022 12:19:38 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 图形界面适配
 */

import { NodeEventType, ResolutionPolicy, Size, Widget, _decorator, screen, size, view } from "cc";
import { BaseComponent } from "../vc/BaseComponent";

const { ccclass, menu, property } = _decorator;

/** 引擎对外接口 */
@ccclass('ResolutionAutoFit')
@menu('gui/ResolutionAutoFit')
export class ResolutionAutoFit extends BaseComponent {
    private _oldSize:Size = size();
    onLoad(){
        this.node.on(NodeEventType.SIZE_CHANGED, this.adjustResolutionPolicy, this);
        this.node.on(NodeEventType.TRANSFORM_CHANGED, this.adjustResolutionPolicy, this);
        this.adjustResolutionPolicy()
    }

    adjustResolutionPolicy(){
        let winSize = screen.windowSize;
		if(!this._oldSize.equals(winSize)){
			let ratio = winSize.width / winSize.height;
			let drs = view.getDesignResolutionSize();
			let drsRatio = drs.width / drs.height;

			if(ratio > drsRatio){
				//wider than desgin. fixed height
				view.setResolutionPolicy(ResolutionPolicy.FIXED_HEIGHT);
				// view.setResolutionPolicy(ResolutionPolicy.SHOW_ALL);
			}
			else{
				// view.setResolutionPolicy(ResolutionPolicy.FIXED_WIDTH);
				view.setResolutionPolicy(ResolutionPolicy.SHOW_ALL);
			}
			this._oldSize.set(winSize);
			this.getComponent(Widget)?.updateAlignment()
		}
    }
}