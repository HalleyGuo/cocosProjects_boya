import { _decorator, UITransform, Widget } from 'cc';
import { AppEvent } from '../../config/AppEvent';
import { Platform } from '../../platform/Platform';
import { BaseComponent } from '../vc/BaseComponent';
const { ccclass, property, menu, requireComponent } = _decorator;

@ccclass('SafeAreaAutoFit')
@requireComponent([UITransform, Widget])
@menu('gui/SafeAreaAutoFit')
export class SafeAreaAutoFit extends BaseComponent {
    private _startX: number = 0;

    protected onInitModuleEvent() {
        this.addModelListener(AppEvent.DEVICE_ORIENTATION_CHANGE, this.updateView);
	}

    onLoad() {
        this.initView();
        this.updateView();
    };

    start() {

    }

    initView() {
        let widget = this.node.getComponent(Widget);
        if (widget.isAlignLeft) {
            this._startX = widget.left;
        } else if (widget.isAlignRight) {
            this._startX = widget.right;
        }
        
        // console.log("SafeAreaAutoFit initView", this._startX);
    };

    updateView() {
        let safeArea = Platform.getScreenSafeAreaRect()
        if(safeArea && safeArea["x"] != null && safeArea["x"] != undefined){
            let x = safeArea["x"]
            this.print("updateView", Platform.orientation, safeArea);
            if (Platform.orientation === 'landscape') {
                let widget = this.node.getComponent(Widget);
                if (widget.isAlignLeft) {
                    widget.left = this._startX + x;
                } else if (widget.isAlignRight) { 
                    widget.right = this._startX;
                }
            } else if (Platform.orientation === 'landscapeReverse') {
                let widget = this.node.getComponent(Widget);
                if (widget.isAlignLeft) {
                    widget.left = this._startX;
                } else if (widget.isAlignRight) { 
                    widget.right = this._startX + x;
                }
            }
        }

    }

    onDestroy() {
    };
}


