import { Component, Layers, Layout, Node, Sprite, SpriteAtlas, UITransform, _decorator } from 'cc';
const { ccclass, property, menu, requireComponent } = _decorator;

@ccclass('SpriteLabel')
@requireComponent([UITransform, Layout])
@menu('prefab/framework/vc/SpriteLabel')
export class SpriteLabel extends Component {
    /** 文本图片拼图 */
    @property(SpriteAtlas)
    private _spriteAtlas: SpriteAtlas | null = null;

    @property(SpriteAtlas)
    get spriteAtlas(): SpriteAtlas {
        return this._spriteAtlas;
    }

    set spriteAtlas(value: SpriteAtlas) {
        this._spriteAtlas = value;
        this.updateView();
    }

    /** 文本 */
    @property(String)
    private _string: String = "";
    
    @property(String)
    get string(): String {
        return this._string;
    }

    set string(value: String) {
        this._string = value;
        this.updateView();
    }

    onLoad() {
        
    }

    resetView() {
        this.node.destroyAllChildren();
    }

    updateView() {
        this.resetView();

        if (this._spriteAtlas == null || this._string == "") {
            return;
        }
        
        for (let i = 0; i < this._string.length; i++) {
            let char = this._string.charAt(i);
            let sprite = this._spriteAtlas.getSpriteFrame(char);
            let spriteNode = new Node("num");
            spriteNode.layer = Layers.Enum.UI_2D;

            let uiTransform = this.node.getComponent(UITransform);
            spriteNode.addComponent(UITransform).setAnchorPoint(uiTransform.anchorPoint.x, uiTransform.anchorPoint.y);
            spriteNode.addComponent(Sprite).spriteFrame = sprite;
            this.node.addChild(spriteNode);
        }
    }

    start() {
        this.updateView();
    }

    onDestroy() {
        
    }

}


