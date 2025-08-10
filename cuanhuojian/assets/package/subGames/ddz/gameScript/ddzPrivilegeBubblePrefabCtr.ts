
import { Label, _decorator } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';



const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzPrivilegeBubblePrefabCtr
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 购买弹窗
 */

@ccclass('ddzPrivilegeBubblePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzPrivilegeBubblePrefabCtr')

export class ddzPrivilegeBubblePrefabCtr extends BaseComponent {

    @property({ tooltip: "特权文案", type: Label })
    private label: Label | null = null;

    onLoad() {
    }

    start() {
        
    }

    initView(str: string) {
        this.label.string = str;
    }
    
    //销毁
    onDestroy() {

	};
}

