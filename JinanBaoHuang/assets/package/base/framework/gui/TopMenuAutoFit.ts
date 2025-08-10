/**
 * Name = TopMenuAutoFit
 * URL = db://assets/package/base/framework/gui/TopMenuAutoFit.ts
 * Time = Wed Jul 03 2024 19:18:57 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Component, Enum, UITransform, Widget, _decorator, view } from 'cc';
import { Platform } from '../../platform/Platform';
import { AppControler } from '../../proj/controllers/AppControler';
const { ccclass, property, menu, requireComponent } = _decorator;

/** 是否支持对齐微信工具栏 */
enum SwitchModel {
	/** 支持 */
	TRUE,
	/** 不支持 */
	FALSE,
}

/** 对齐方式 */
enum AlignModel {
	NODE,
	/** 顶部对齐工具栏 */
    TOP,
	/** 顶部对齐工具栏 + diff_y */
	TOPDIFF,
}

@ccclass('TopMenuAutoFit')
@requireComponent([UITransform, Widget])
@menu('gui/TopMenuAutoFit')
export class TopMenuAutoFit extends Component {

    private _startX: number = 0;

    /** 加载模式 */
	@property({
		tooltip: "是否支持对齐微信工具栏",
		type: Enum(SwitchModel),
		visible() {
			return true;
		}
	})
	isSupport = SwitchModel.TRUE;

    /** 对齐模式 */
	@property({
		tooltip: "对齐模式",
		type: Enum(AlignModel),
		visible() {
			return true;
		}
	})
	alignMod = AlignModel.NODE;

    /** 对齐偏移x */
	@property({
		tooltip: "对齐偏移x",
		type: Number,
		visible() {
			return true;
		}
	})
	diff_x = 0;

    /** 对齐偏移y */
	@property({
		tooltip: "对齐偏移y",
		type: Number,
		visible() {
			return true;
		}
	})
	diff_y = 0;
    
    onLoad() {
        console.log("TopMenuAutoFit onLoad");
        this.initView();
        this.updateView();
    };

    start() {

    };

    initView() {
        let widget = this.node.getComponent(Widget);
        if (widget.isAlignLeft) {
            this._startX = widget.left;
        } else if (widget.isAlignRight) {
            this._startX = widget.right;
        }
        
        console.log("TopMenuAutoFit initView", this._startX);
    };

    updateView() {
        if(!Platform.isWXPlatform()){
            return;
        }
        if(this.isSupport == SwitchModel.TRUE){
            let rect = AppControler.getInstance().getTopBarRect()
            console.log("TopMenuAutoFit updateView rect", rect);
            if(rect != null && rect.top > 0){
                let uiTransform = this.node.getComponent(UITransform);
                let widget = this.node.getComponent(Widget);
                if(this.alignMod == AlignModel.TOP){
                    // 顶部对齐工具栏底部
                    widget.top = rect.top + rect.height;
                }else if(this.alignMod == AlignModel.TOPDIFF){
                    // 顶部对齐工具栏底部+diff_y
                    widget.top += rect.top + rect.height + this.diff_y;
                }else if(this.alignMod == AlignModel.NODE){
                    if (widget.isAlignLeft) {
                        // 保持和工具栏相同的水平位置
                        // widget.top = rect.top + rect.height / 2 - uiTransform.height / 2;
                        // widget.left = rect.left + this._startX;
                    } else if (widget.isAlignRight) {
                        // 保持和工具栏相同的水平位置，右侧对齐工具栏
                        // widget.top = rect.top + rect.height / 2 - uiTransform.height / 2;
                        widget.right = rect.right + this._startX;
                    }
                    this.topAlign();
                }
            }
        }
    }

    topAlign(){
        const systemInfo = Platform.SystemInfo;
        const designSize = view.getDesignResolutionSize();
        
        // 计算工具栏顶部在设计分辨率下的坐标
        const scaleY = designSize.height / systemInfo.screenHeight;
        const toolbarTop = systemInfo.safeArea.top * scaleY;

        // 获取按钮组件 
        const uiTrans = this.node.getComponent(UITransform)!;

        // 方案1：代码直接控制位置
        const buttonHeight = uiTrans.height;
        const targetY = designSize.height/2 - toolbarTop + buttonHeight/2;
        this.node.setPosition(this.node.position.x, targetY);

        // 方案2：通过Widget组件对齐（需提前挂载Widget）
        // const widget = this.node.getComponent(Widget)!;
        // widget.top = toolbarTop - uiTrans.height/2;
        // widget.updateAlignment();
    }

    onDestroy() {

    };
}