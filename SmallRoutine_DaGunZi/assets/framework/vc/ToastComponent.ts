import { Label, Node, UITransform, _decorator } from "cc";
import { SystemConf } from "../../config/GameConfig";
import { BaseComponent } from "./BaseComponent";

const { ccclass, property, menu } = _decorator;

@ccclass('ToastComponent')
//方便编辑器识别的菜单项目
@menu('vc/ToastComponent')

export class ToastComponent extends BaseComponent {
    @property(Node)
    private lab_Bg: Node | null = null;

    @property(Label)
    private lab_content: Label | null = null;

    _overWidth = 40;



    onLoad() {

    }

    private updateTxt(str = "") {
        if (this.lab_content) {
            this.lab_content.string = String(str);
            console.log("显示吐司===>content:", str)
        }
    }
    private updateView() {
        let lblWidth = this.lab_content.getComponent(UITransform).width;
        let bgWidth = this.lab_Bg.getComponent(UITransform).width;
        if (lblWidth >= bgWidth) {
            let maxWidth = lblWidth + this._overWidth;
            if (maxWidth > SystemConf.DEV_SIZE.width) {
                maxWidth = SystemConf.DEV_SIZE.width;
            }
            this.lab_Bg.getComponent(UITransform).width = maxWidth;
        }
    }
    /**
     * 显示操作
     * @param param 文本
     */
    public toast(param: any) {
        if (param?.content) {
            this.updateTxt(param.content);
            let self = this;
            this.addSchedulerOnce(0.03, () => {
                if (self.node && self.node?.isValid == true) {
                    self.updateView();
                }
            })
        }
    }

}