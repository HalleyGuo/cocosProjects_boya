
import { _decorator, isValid } from 'cc';
import { BaseComponent } from '../../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = animController
 * URL = db://assets/package/subGame/ddz/gameScript/animController.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('AnimationCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/AnimationCtr')

export class AnimationCtr extends BaseComponent {

    // 播放数据
	_data = null;

    set data(data) {
        this._data = data;
    }

    get data() {
        return this._data;
    }
	onLoad() {
        if(this._data) {
            this.playAnim();
        }
	};

	start() {

	};

	//播放动画
	playAnim() {
        this.stop();
	}

	//关闭动画
	stop(isComplete = true) {
        if(isValid(this.node)) {
            this.node.destroy();
        }
        if(this._data && this._data.onComplete && isComplete) {
            this._data.onComplete(this);
        }
    }

}