/**
 * 头像组件
 * 
 */

import { Node, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import SpriteLoad from '../framework/gui/sprite/SpriteLoad';
import { BaseComponent } from '../framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('nodeHeadPrefabCtr')
@menu('vc/nodeHeadPrefabCtr')
export class nodeHeadPrefabCtr extends BaseComponent {
    @property({ tooltip: "头像节点", type: Node })
    private headNode: Node | null = null;
    @property({ tooltip: "头像框节点", type: Node })
    private headFrame: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };


    start() {

    };

    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView() {

    };

    /**
     * 更新头像框图片
     * @param type 
     * 0:本地图片，需要的参数 
     *      bundle 包路径
     *      path 图片路径
     * 1：远程图片，需要的参数 
     *      url 图片地址
     *      mageType 图片格式(默认：.png)
     */
    updateHeadFrame(param:{}) {
        if(Utils.table_isEmpty(param)){
            return;
        }
        if(Utils.number_valueOf(param["type"]) == 1){
            this.headFrame.getComponent(SpriteLoad).setRemoteUrl(param["url"])
        }else{
            this.headFrame.getComponent(SpriteLoad).setLocalLoad(param["bundle"],param["path"])
        }
    }

    /**
     * 更新头像图片
     * @param type 
     * 0:本地图片，需要的参数 
     *      bundle 包路径
     *      path 图片路径
     * 1：远程图片，需要的参数 
     *      url 图片地址
     *      mageType 图片格式(默认：.png)
     */
    updateHeadIcon(param:{}) {
        if(Utils.table_isEmpty(param)){
            return;
        }        
        if(Utils.number_valueOf(param["type"]) == 1){
            this.headNode.getComponent(SpriteLoad).setRemoteUrl(param["url"])
        }else{
            this.headNode.getComponent(SpriteLoad).setLocalLoad(param["bundle"],param["path"])
        }
    };

    /** 销毁 */
    onDestroy() {

    };
}