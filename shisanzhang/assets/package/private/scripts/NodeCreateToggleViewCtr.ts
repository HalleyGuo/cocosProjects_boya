/**
 * Name = NodeCreateToggleViewCtr
 * URL = db://assets/package/private/scripts/NodeCreateToggleViewCtr.ts
 * Time = Wed Oct 18 2023 16:39:39 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onInitModuleEvent-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Layout, Node, Toggle, ToggleContainer, UITransform, Widget, _decorator, instantiate } from 'cc';
import { Utils } from '../../../utils/Utils';
import { PrivateInterfaceOptionType } from '../../base/cache/game/private/PrivateInterface';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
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
    itemOptions: {id: number, key: number, name: string, configName?: string, custom?: {}}[],
    /** 参数布局 */
    itemVertical?: boolean,
    /** 参数默认数值 */
    itemDefault: number | number[] | null,
    /** 最大选项数量（用于布局） **/ 
    itemOptionsMax: number,
}

interface CreateParamInfo {
    itemKey: string,
    itemValue: number | number[],
    itemId: number[],
    itemConfigName: string[],
    itemCustom: {}[],
}

enum ToggleStatus {
    Normal = 0,
    Setting = 1,
}
 
@ccclass('NodeCreateToggleViewCtr')
@menu('prefab/private/NodeCreateToggleViewCtr')
export class NodeCreateToggleViewCtr extends BaseComponent {
    /** 玩法选项模板(单选) */
    @property({ tooltip: "玩法选项模板(单选)", type: Node })
    private nodeToggle: Node | null = null;

    /** 玩法参数数据 */
    private data: PrivateInterfaceOptionInfo = null;

    /** 修改前的点击状态 */
    private isClick: boolean = false;
    private isChecked: boolean = false;

    // slider: Slider = null;
    // itemLayout: Layout = null;
    // selectIdx: number;

    onLoad() {
    };
    
    init(){
        // if(this.itemLayout){
        //     // 已经初始化了
        //     return;
        // }
        // this.itemLayout = this.node.getChildByName("group").getComponent(Layout);
        // this.initSlider()
        this.initView();
    }

    // initSlider(){
    //     let slider = this.node.getChildByName("sliderBg")?.getChildByName("Slider")?.getComponent(Slider)
    //     if (slider){
    //         this.slider = slider;
    //         // 监听拖动事件
    //         this.slider.handle.node.on(Node.EventType.TOUCH_MOVE, ()=>{
    //             this.onSliderTouchMoved();
    //         }, this)
    //         this.slider.handle.node.on(Node.EventType.TOUCH_END, ()=>{
    //             this.onSliderTouchEnd();
    //         }, this)
    //         this.slider.handle.node.on(Node.EventType.TOUCH_CANCEL, ()=>{
    //             this.onSliderTouchEnd();
    //         }, this)
    //         // 监听点击事件
    //         this.slider.node.on(Node.EventType.TOUCH_START, ()=>{
    //         }, this)
    //         this.slider.node.on(Node.EventType.TOUCH_END, ()=>{
    //             this.onSliderTouchEnd();
    //         }, this)
    //         this.slider.node.on(Node.EventType.TOUCH_CANCEL, ()=>{
    //             this.onSliderTouchEnd();
    //         }, this)
    //     }
    // }

    start() {

    };
    
    /** 初始化界面 */
    initView() {
        this.nodeToggle.active = false;
    };

    /** 更新界面 */
    updateView(data: PrivateInterfaceOptionInfo = null, width: number = 0) {
        if (Utils.isNull(data)) {
            return;
        }
        this.init()
        this.data = data;
        let name = data.itemName;
        let title = this.node.getChildByPath("titleView/title");
        title.getComponent(Label).string = Utils.string_format("{0}：", name) 

        if (data.itemType == PrivateInterfaceOptionType.Radio) {
            this.updateViewToggle(data, width);
        } else if (data.itemType == PrivateInterfaceOptionType.Checkbox) {
            this.updateViewCheckBox(data, width);
        // } else if (data.itemType == PrivateInterfaceOptionType.Slider) {
        //     if(this.slider){
        //         this.updateViewSlider(data, width);
        //     }
        }
    };

    /** 更新界面 携带参数 */
    updateViewByParam(param: any) { 
        let itemGroup = this.node.getChildByName("group");
        if (this.data.itemType == PrivateInterfaceOptionType.Radio) {
            let toggleContainer = itemGroup.getComponent(ToggleContainer);
            if (!Utils.table_isEmpty(toggleContainer.toggleItems)) {
                toggleContainer.toggleItems.forEach((value, index, array) => {
                    value.isChecked = this.data.itemOptions[index].key == param;
                });
            }
        } else if (this.data.itemType == PrivateInterfaceOptionType.Checkbox) {
            if (!Utils.table_isEmpty(itemGroup.children)) {
                let paramMap : { [key: number]: boolean} = {};

                if (!Utils.table_isEmpty(param)) {
                    param.forEach((value, index, array) => {
                        paramMap[value] = true;
                    })
                }

                itemGroup.children.forEach((value, index, array) => {
                    let key = this.data.itemOptions[index].key;
                    if (paramMap[key]) {
                        value.getComponent(Toggle).isChecked = true;
                    } else {
                        value.getComponent(Toggle).isChecked = false;
                    }
                });
            }
        // }else if (this.data.itemType == PrivateInterfaceOptionType.Slider) {
        //     console.log("updateViewByParam Slider-----", this.data)
        //     if(this.slider){
        //         if (!Utils.table_isEmpty(this.data.itemOptions) && !Utils.isNull(param)) {
        //             this.data.itemOptions.forEach((value, index, array) => {
        //                 if(value["key"] == param){
        //                     this.setSliderSelectIdx(index)
        //                 }
        //             })
        //         }
        //     }
        }
    }

    /** 重置界面 */
    resetView() {
        let itemGroup = this.node.getChildByName("group");
        if (this.data.itemType == PrivateInterfaceOptionType.Radio) {
            let toggleContainer = itemGroup.getComponent(ToggleContainer);
            if (!Utils.table_isEmpty(toggleContainer.toggleItems)) {
                toggleContainer.toggleItems.forEach((value, index, array) => {
                    value.isChecked = index == 0;
                });
            }
        } else if (this.data.itemType == PrivateInterfaceOptionType.Checkbox) {
            if (!Utils.table_isEmpty(itemGroup.children)) {
                itemGroup.children.forEach((value, index, array) => {
                    value.getComponent(Toggle).isChecked = false;
                });
            }
        // } else if (this.data.itemType == PrivateInterfaceOptionType.Slider) {
        //     this.setSliderSelectIdx(0)
        }
    }
    
    updateViewToggle(data: PrivateInterfaceOptionInfo, width: number = 0) {
        let itemGroup = this.node.getChildByName("group");
        itemGroup.destroyAllChildren();
        
        if (!Utils.table_isEmpty(data.itemOptions)) {
            let defaultIndex = -1;
            
            let itemOptionsMax = data.itemOptionsMax > 0? data.itemOptionsMax: 2;
            let itemLyaout = itemGroup.getComponent(Layout);
            // let itemWidthMax = width - itemGroup.getComponent(Widget).left;
            let itemWidthMax = width;
            let itemWidth = (itemWidthMax - itemLyaout.spacingX * (itemOptionsMax - 1)) / itemOptionsMax;
            itemLyaout.constraintNum = itemOptionsMax;
            
            data.itemOptions.forEach((value, index, array) => {
                let itemToggle = instantiate(this.nodeToggle);
                let textNor = itemToggle.getChildByPath("Node/text").getComponent(Label);
                let textSel = itemToggle.getChildByPath("Checkmark/text").getComponent(Label);
                textNor.string = value["name"] || "";
                textSel.string = value["name"] || "";
                // textNor.fontSize = textNor.string.length > 5? 28: 36;
                // textSel.fontSize = textNor.string.length > 5? 28: 36;

                let itemNodeTransform = itemToggle.getComponent(UITransform);
                itemNodeTransform.setContentSize(itemWidth, itemNodeTransform.height)

                itemToggle.active = true;
                itemGroup.addChild(itemToggle);
                
                if (Utils.isNotNull(data.itemDefault)) {
                    if (value["key"] == data.itemDefault) {
                        defaultIndex = index;
                        itemToggle.getComponent(Toggle).isChecked = true;
                    } else {
                        itemToggle.getComponent(Toggle).isChecked = false;
                    }
                }
            })

            itemLyaout.updateLayout();
            let uiTransform = this.node.getComponent(UITransform);
            let uiTransformGroup = itemGroup.getComponent(UITransform);
            let uiTransformTitleView = this.node.getChildByName("titleView").getComponent(UITransform);
            uiTransform.setContentSize(uiTransform.width, uiTransformGroup.height + uiTransformTitleView.height);

            if (defaultIndex < 0) {
                let toggleItems = itemGroup.getComponentsInChildren(Toggle);
                toggleItems[0].isChecked = true;
            }
        }
    }

    updateViewCheckBox(data: PrivateInterfaceOptionInfo, width: number = 0) {
        let itemGroup = this.node.getChildByName("group");
        itemGroup.destroyAllChildren();
        
        if (!Utils.table_isEmpty(data.itemOptions)) {
            let mapDefault = {};
            if (!Utils.table_isEmpty(data.itemDefault)) {
                let itemDefault = data.itemDefault as number[]
                itemDefault.forEach((value, index, array) => {
                    mapDefault[String(value)] = 1;
                }) 
            }
            
            // let itemOptionsMax = data.itemOptionsMax > 0? data.itemOptionsMax: 3;
            let itemOptionsMax = 2;
            let itemLyaout = itemGroup.getComponent(Layout);
            let itemWidthMax = width - itemGroup.getComponent(Widget).left;
            let itemWidth = (itemWidthMax - itemLyaout.spacingX * (itemOptionsMax - 1)) / itemOptionsMax;
            itemLyaout.constraintNum = itemOptionsMax;

            data.itemOptions.forEach((value, index, array) => {
                let itemToggle = instantiate(this.nodeToggle);
                itemToggle.getChildByPath("Node/text").getComponent(Label).string = value["name"] || "";
                itemToggle.getChildByPath("Checkmark/text").getComponent(Label).string = value["name"] || "";
                let itemNodeTransform = itemToggle.getComponent(UITransform);
                itemNodeTransform.setContentSize(itemWidth, itemNodeTransform.height)

                itemToggle.active = true;
                itemGroup.addChild(itemToggle);

                if (mapDefault[String(value["key"])]) {
                    itemToggle.getComponent(Toggle).isChecked = true;
                } else {
                    itemToggle.getComponent(Toggle).isChecked = false;
                }
            })
                
            itemLyaout.updateLayout();
            let uiTransform = this.node.getComponent(UITransform);
            let uiTransformGroup = itemGroup.getComponent(UITransform);
            let uiTransformTitleView = this.node.getChildByName("titleView").getComponent(UITransform);
            uiTransform.setContentSize(uiTransform.width, uiTransformGroup.height + uiTransformTitleView.height);

        }
    }

    // /**
    //  * NodeCreateViewCtr中创建私人房规则
    //  * @param data 
    //  * @param width 
    //  */
    // updateViewSlider(data: PrivateInterfaceOptionInfo, width: number = 0) {
    //     if(!this.slider?.node?.isValid || !this.itemLayout?.node?.isValid){
    //         return;
    //     }
    //     let slider = this.slider.node
    //     let itemGroup = this.itemLayout.node;
    //     itemGroup.destroyAllChildren();
        
    //     if (!Utils.table_isEmpty(data.itemOptions)) {
    //         let mapDefault = {};
    //         if (!Utils.table_isEmpty(data.itemDefault)) {
    //             let itemDefault = data.itemDefault as number[]
    //             itemDefault.forEach((value, index, array) => {
    //                 mapDefault[String(value)] = 1;
    //             }) 
    //         }
            
    //         let itemOptionsMax = data.itemOptionsMax > 0? data.itemOptionsMax: 3;
    //         let itemLyaout = itemGroup.getComponent(Layout);
    //         let itemWidthMax = width - itemGroup.getComponent(Widget).left;
    //         let itemWidth = (itemWidthMax - itemLyaout.spacingX * (itemOptionsMax - 1)) / itemOptionsMax;
    //         itemLyaout.constraintNum = itemOptionsMax;

    //         let defaultIdx = 0
    //         data.itemOptions.forEach((value, index, array) => {
    //             let node = Utils.create_2DNode("node")
    //             let itemNodeTransform = node.getComponent(UITransform);
    //             itemNodeTransform.setContentSize(95, 46)
    //             itemGroup.addChild(node);

    //             let lblNode = Utils.create_2DNode("lbl")
    //             let lbl = lblNode.addComponent(Label)
    //             lbl.fontSize = 30
    //             lbl.string = value["name"] || ""
    //             node.addChild(lblNode);

    //             if (mapDefault[String(value["key"])]) {
    //                 defaultIdx = index
    //             }
    //         })

    //         itemLyaout.updateLayout(true);
    //         let uiTransformGroup = itemGroup.getComponent(UITransform);

    //         let sliderTrans = slider.getComponent(UITransform)
    //         sliderTrans.setContentSize(uiTransformGroup.width, uiTransformGroup.height)
    //         this.setSliderSelectIdx(defaultIdx)
    //     }
    // }

    // onSliderTouchMoved() {
    //     let sliderWidth = this.itemLayout.getComponent(UITransform).width
    //     let offsetWidth = this.slider.handle.getComponent(UITransform).width / 2
    //     let progress = this.slider.progress
    //     if (progress < offsetWidth / sliderWidth){
    //         this.slider.progress = offsetWidth / sliderWidth
    //     }else if (progress > (sliderWidth - offsetWidth) / sliderWidth){
    //         this.slider.progress = (sliderWidth - offsetWidth) / sliderWidth
    //     }
    // }

    // onSliderTouchEnd(){
    //     let sliderWidth = this.itemLayout.getComponent(UITransform).width
    //     let progress = this.slider.progress
    //     let padding = this.itemLayout.paddingLeft
    //     let space = this.itemLayout.spacingX
    //     let curPos = progress * sliderWidth
    //     let selectIdx = Math.ceil((curPos - padding - space/2) / (95 + space/2)) - 1
    //     selectIdx = selectIdx >= this.data.itemOptions.length ? this.data.itemOptions.length - 1 : selectIdx
    //     this.setSliderSelectIdx(selectIdx)
    //     EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE_PARAM)
    // }

    // setSliderSelectIdx(selectIdx:number = 0){
    //     let sliderWidth = this.itemLayout.getComponent(UITransform).width
    //     let padding = this.itemLayout.paddingLeft
    //     let space = this.itemLayout.spacingX
    //     let max = this.data.itemOptions.length
    //     selectIdx = selectIdx < 0 ? 0 : selectIdx
    //     selectIdx = selectIdx >= max ? max - 1 : selectIdx
    //     let pos = padding - space/2 + (95 + space) * ( selectIdx + 0.5)
    //     this.slider.progress = pos / sliderWidth
    //     this._updateLabColor("#FFFFFF");
    //     this.selectIdx = selectIdx;
    //     this._updateLabColor("#8A4D06");
    // }

    // /**更新lab颜色 */
    // _updateLabColor(color){
    //     if(this.selectIdx != undefined && this.selectIdx != null){
    //         let child = this.itemLayout?.node?.children[this.selectIdx]
    //         if (child && child.getChildByName("lbl")?.isValid){
    //             child.getChildByName("lbl").getComponent(Label).color = new Color(color)
    //         }
    //     }
    // }

    /**获取私人房当前的配置选项 */
    getCreateParam(): CreateParamInfo {
        // console.log("getCreateParam", this.data)
        if (Utils.isNull(this.data)) {
            return null;
        }

        let data = this.data;
        let itemGroup = this.node.getChildByName("group");
        let toggleItems = itemGroup.getComponentsInChildren(Toggle);
        let indexList = [];
        if (data.itemType == PrivateInterfaceOptionType.Radio) {
            toggleItems.forEach((value, index, array) => {
                if (value.isChecked) {
                    indexList.push(index);
                }
            })
            
            let index = indexList[0]
            if (Utils.isNotNull(this.data.itemOptions[index])) {
                let item: CreateParamInfo = {
                    itemKey: this.data.itemKey,
                    itemValue: this.data.itemOptions[index].key,
                    itemId: [this.data.itemOptions[index].id],
                    itemConfigName: [this.data.itemOptions[index].configName],
                    itemCustom: [this.data.itemOptions[index].custom],
                }

                return item;
            }
            
            return null;


        } else if (data.itemType == PrivateInterfaceOptionType.Checkbox) {
            toggleItems.forEach((value, index, array) => {
                if (value.isChecked) {
                    indexList.push(index);
                }
            })
    
            let keyList = [];
            let idList = [];
            let configNameList = [];
            let customList = [];
            indexList.forEach((value, index, array) => {
                keyList.push(this.data.itemOptions[value].key)
                idList.push(this.data.itemOptions[value].id)
                configNameList.push(this.data.itemOptions[value].configName)
                customList.push(this.data.itemOptions[value].custom);
            })
    
            let item: CreateParamInfo = {
                itemKey: this.data.itemKey,
                itemValue: keyList,
                itemId: idList,
                itemConfigName: configNameList,
                itemCustom: customList,
            }
    
            return item;
        // }else if (data.itemType == PrivateInterfaceOptionType.Slider){
        //     let index = this.selectIdx
        //     if (Utils.isNotNull(this.data.itemOptions[index])) {
        //         let item: CreateParamInfo = {
        //             itemKey: this.data.itemKey,
        //             itemValue: this.data.itemOptions[index].key,
        //             itemId: [this.data.itemOptions[index].id],
        //             itemConfigName: [this.data.itemOptions[index].configName],
        //             itemCustom: [this.data.itemOptions[index].custom]
        //         }
        //         return item;
        //     }
        //     return null
        }
    }

    /**单选，toggle点击 */
    onClickToggle(event: EventTouch, custom: string) {
        this.isClick = true;
        this.isChecked = event.target.getComponent(Toggle).isChecked
    }

    /**单选，teggle修改isChecked时回调 */
    onCheckToggle(event: EventTouch, custom: string) {
        let isChecked = event.target.getComponent(Toggle).isChecked
        if (this.isClick && !this.isChecked && isChecked) {
            this.isClick = false;
            EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE_PARAM)
        }
    }
    
    /**复选框点击 */
    onClickCheckBox(event: EventTouch, custom: string) {
        this.isClick = true;
    }
    /**复选框点击回调 */
    onCheckCheckBox(event: EventTouch, custom: string) {
        if (this.isClick) {
            this.isClick = false;
            EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE_PARAM)
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}