/**
 * Name = LayerPopup
 * URL = db://assets/framework/layer/LayerPopup.ts
 * Time = Thu Apr 14 2022 12:03:00 GMT+0800 (中国标准时间)
 * Author = xueya
 * Pop弹窗
 */
import { BlockInputEvents, Color, EventTouch, ImageAsset, Layers, Node, Sprite, SpriteFrame, Texture2D } from "cc";
import { inf_PopViewParams, inf_UIConfig, inf_ViewParams } from "../InterfaceDefines";
import { resLoader } from "../loader/ResLoader";
import { DelegateComponent } from "./DelegateComponent";
import { LayerUI } from "./LayerUI";

/*
 * Popup层，调用add显示，可以显示暗色背景，弹框参数可以查看PopViewParams
 * 允许同时弹出多个不同资源文件的窗口(同一个则禁止弹出)
 */
export class LayerPopUp extends LayerUI {
    protected black!: BlockInputEvents;

    constructor(name: string) {
        super(name);
        this.init();
        this.regMaskTouch();
    }

    private init() {
        let self = this;
        let sprComp = this._maskNode.addComponent(Sprite);
        resLoader.load("resources", "image/default/default_sprite_splash", ImageAsset, (err, imageAsset) => {
            if (err || !self._maskNode || self._maskNode.isValid == false) {
                return;
            }
            let spriteFrame = new SpriteFrame();
            let texture = new Texture2D();
            texture.image = imageAsset;
            spriteFrame.texture = texture;
            sprComp.spriteFrame = spriteFrame;
            sprComp.color = new Color(0, 0, 0, 150);
        })
        //背景
        this.layer = Layers.Enum.UI_2D;
        //防穿透
        this.black = this.addComponent(BlockInputEvents);
        this.black.enabled = false;
    }
    /** 注册遮罩层的点击事件 */
    protected regMaskTouch() {
        this._maskNode.on(Node.EventType.TOUCH_END, this.onTouchMaskEnd, this);
    }
    /** 遮罩层的点击事件 */
    protected onTouchMaskEnd(event: EventTouch) {
        if (this.children.length >= 2) {
            let topChild = this.children[this.children.length - 1];
            if (topChild && topChild.active == true && topChild.isValid == true) {
                let delegateComponent = topChild.getComponent(DelegateComponent);
                if (delegateComponent) {
                    let viewParams: inf_ViewParams = delegateComponent.viewParams;
                    if (viewParams && viewParams.isClickSpanceClose == true) {
                        topChild.destroy();
                    }
                }
            }
        }
    }
    /**
     * 添加一个预制件节点到PopUp层容器中，该方法将返回一个唯一uuid来标识该操作节点
     * @param prefabPath 预制件路径
     * @param params     传给组件onAdded、onRemoved方法的参数。
     * @param popParams  弹出界面的设置定义，详情见PopViewParams
     * @param isClickSpanceClose 是否点击自动关闭 默认 false 不关闭
     * @param isAutoRecover 是否自动释放加载的资源 默认false不释放
     */
    add(config: inf_UIConfig, params: any, popParams?: inf_PopViewParams, isClickSpanceClose?: boolean, isAutoRecover?: boolean): string {
        this.black.enabled = true;
        return super.add(config, params, popParams, isClickSpanceClose, isAutoRecover);
    }
    /** 更新遮罩层点击状态 */
    updateMaskState() {
        super.updateMaskState()
        if (this.isValid == false || !this._maskNode) {
            return;
        }
        this.black.enabled = this._maskNode.active;
    }

    /**
     * 根据预制体路径移除
     * @param prefabPath 预制体路径
     * @param isDestroy 是否销毁
     */
    remove(prefabPath: string, isDestroy: boolean): void {
        super.remove(prefabPath, isDestroy);
        if (this.isValid == false) {
            return
        }
        this.black.enabled = false;
    }
    /**
     * 根据预制体唯一UUID移除
     * @param prefabPath 预制体路径
     * @param isDestroy 是否销毁
     */
    removeByUuid(prefabPath: string, isDestroy: boolean): void {
        super.removeByUuid(prefabPath, isDestroy);
        if (this.isValid == false) {
            return
        }
        this.black.enabled = false;
    }

    clear(isDestroy: boolean) {
        super.clear(isDestroy)
        if (this.isValid == false) {
            return
        }
        this.black.enabled = false;
        this.active = false;
    }
}