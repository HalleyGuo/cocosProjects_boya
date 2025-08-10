/**
 * Name = NodeCreateViewCtr
 * URL = db://assets/package/private/scripts/NodeCreateViewCtr.ts
 * Time = Wed Oct 18 2023 17:34:49 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onInitModuleEvent-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Node, UITransform, Widget, _decorator, instantiate } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { PrivateInterfaceOptionType } from '../../base/cache/game/private/PrivateInterface';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { NodeCreateToggleViewCtr } from './NodeCreateToggleViewCtr';
const { ccclass, property, menu } = _decorator;
 
/** 参数类型 */
// export enum PrivateInterfaceOptionType {
//     Radio = "radio",
//     Checkbox = "checkbox",
// }

/** 玩法选项信息 */
export interface PrivateInterfaceOptionInfo {
    /** 参数字段名 */
    itemKey: string,
    /** 参数类型 */
    itemType: PrivateInterfaceOptionType,
    /** 参数中文名 */
    itemName: string,
    /** 参数选项 */
    itemOptions: {id: number, key: number, name: string}[],
    /** 参数布局 */
    itemVertical?: boolean,
    /** 参数默认数值 */
    itemDefault: number | number[] | null,
    /** 最大选项数量（用于布局） **/ 
    itemOptionsMax: number,
}

@ccclass('NodeCreateViewCtr')
@menu('prefab/private/NodeCreateViewCtr')
export class NodeCreateViewCtr extends BaseComponent {
    /** 玩法选项模板(单选列表) */
    @property({ tooltip: "玩法选项模板(单选列表)", type: Node })
    private nodeToggleView: Node | null = null;
    
    /** 玩法选项模板(复选列表) */
    @property({ tooltip: "玩法选项模板(复选列表)", type: Node })
    private nodeCheckBoxView: Node | null = null;

    @property({ tooltip: "玩法选项模板(复选列表)", type: Node })
    private nodeSliderView: Node | null = null;

    /** 配置数据 */
    private data: any = null;

    /** 玩法选项列表 */
    private list: PrivateInterfaceOptionInfo[] = null;

    onLoad() {
        this.initView();
        // this.updateView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this.nodeToggleView.active = false;
        this.nodeCheckBoxView.active = false;
        this.nodeSliderView.active = false;
    };

    /** 更新界面 */
    updateView(gameId: number, data: any = null) {
        this.node.destroyAllChildren();

        if (Utils.isNull(data)) {
            // 重新请求私人房配置
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_CONFIG);
            return;
        }

        let list = GCache.PrivateData.getPrivateRoomOptionInfo(gameId, data)
        this.data = data;
        this.list = list;
        
        this.node.getComponent(Widget).updateAlignment();
        let width = this.node.getComponent(UITransform).width;

        list.forEach((value, index, array) => {
            if (value.itemType == PrivateInterfaceOptionType.Radio) {
                let item = instantiate(this.nodeToggleView);
                item.active = true;
                this.node.addChild(item);
                item.getComponent(NodeCreateToggleViewCtr).updateView(value, width);
            } else if (value.itemType == PrivateInterfaceOptionType.Checkbox) {
                let item = instantiate(this.nodeCheckBoxView);
                item.active = true;
                this.node.addChild(item);
                item.getComponent(NodeCreateToggleViewCtr).updateView(value, width);
            // } else if (value.itemType == PrivateInterfaceOptionType.Slider) {
            //     let item = instantiate(this.nodeSliderView);
            //     item.active = true;
            //     this.node.addChild(item);
            //     item.getComponent(NodeCreateToggleViewCtr).updateView(value, width);
            }
        });
        
    };

    updateViewByParam(param: {}) {
        if (Utils.table_isEmpty(param)) {
            return;
        }
        
        this.node.children.forEach((value, index, array) => {
            if (this.list[index] && param[this.list[index].itemKey] != null) {
                value.getComponent(NodeCreateToggleViewCtr).updateViewByParam(param[this.list[index].itemKey]);
            }
        })
    }

    resetView() {
        this.node.children.forEach((value, index, array) => {
            value.getComponent(NodeCreateToggleViewCtr).resetView();
        })
    }

    /** 获取创建私人房参数 */
    getCreateParam(): any {
        let param = {};
        let isValid = true;
        let DIYIds = [];
        let configName = [];
        let custom = [];
        for (let i = 0; i < this.node.children.length; i++) {
            let dataItem = this.node.children[i].getComponent(NodeCreateToggleViewCtr).getCreateParam();
            if (Utils.isNotNull(dataItem)) {
                param[dataItem.itemKey] = dataItem.itemValue;

                dataItem.itemId.forEach((value, index, array) => {
                    if (value > 0) {
                        DIYIds.push(value);
                    }
                })
                
                dataItem.itemConfigName.forEach((value, index, array) => {
                    if (value) {
                        configName.push(value);
                    }
                })

                dataItem.itemCustom.forEach((value, index, array) => {
                    if (value) {
                        custom.push(value);
                    }
                })

            } else {
                isValid = false;
                break;
            }
        }    

        // console.log("getCreateParam", isValid, param)
        // console.log("getCreateParam", this.data)
        
        param["baseChip"] = this.data?.jetton[0];
        param["DIYIds"] = DIYIds;

        if (configName.length > 0) {
            param["configName"] = configName[0];
        }

        if (custom.length > 0) {
            custom.forEach((value, index, array) => {
                if (!Utils.table_isEmpty(value)) {
                    for (let key in value) {
                        param[key] = value[key];
                    }
                }
            })
        }

        if (isValid) {
            return param;
        } else {
            return null;
        }
    
        
    }

    /** 销毁 */
    onDestroy() {
    };
}