
import { Component, ImageAsset, Layers, Node, Size, Sprite, SpriteFrame, Texture2D, UITransform, Vec2, _decorator } from 'cc';
import { resLoader } from '../../loader/ResLoader';
import { Logger } from '../../log/Logger';
import { Utils } from '../../Utils';
const { ccclass, property, menu } = _decorator;

/**
 * Name = SpriteFrameLoad
 * URL = db://assets/framework/gui/sprite/SpriteFrameLoad.ts
 * Time = Thu Apr 28 2022 12:19:38 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 分包图片类型的资源加载
 */

@ccclass('SpriteFrameLoad')
//方便编辑器识别的菜单项目
@menu('gui/sprite/SpriteFrameLoad')
export default class SpriteFrameLoad extends Component {

	@property({ tooltip: "分包包名,不填则默认为'resources'" })
	bundleName: string = "resources"!;

	@property({ tooltip: "相对包名的相对资源路径,不可为空,不带后缀" })
	resPath: string = ""!;

	@property({
		tooltip: "显示的宽度", min: 0,
		visible() {
			return !this.isAutoSizeWithParent;
		}
	})
	width: number = 0;

	@property({
		tooltip: "显示的高度", min: 0,
		visible() {
			return !this.isAutoSizeWithParent;
		}
	})
	height: number = 0;

	@property({ tooltip: "加载完成的Node名字" })
	nodeName: string = "NodeSpriteFrame"!;

	@property({ tooltip: "是否与父节点宽高保持一致,若一致,宽高设置失效", })
	isAutoSizeWithParent: boolean = true;


	//真实的宽高
	realSize: Size = null;
	//是否有效
	private isEffective: boolean = false;
	//节点
	private sprNode: Node = null;

	//UI组件
	private sprNodeUITransform = null;
	//节点精灵组件
	private spr: Sprite = null;
	//加载的资源
	private imgAsset: ImageAsset = null;

	private logTag: string = "";

	onLoad() {
		this.logTag = `[bundle]${this.bundleName} [resPath]${this.resPath}`
		if (Utils.string_isEmpty(this.bundleName) || Utils.string_isEmpty(this.resPath) || Utils.string_isEmpty(this.nodeName)) {
			this.isEffective = false
			return
		}
		this.isEffective = true
		this.reloadRes(this.bundleName, this.resPath)
	};

	start() {
		if (!this.isEffective) {
			return
		}
		this.countSize()
		this.updateSprite(this.imgAsset)
	};
	/**逻辑：计算大小 */
	private countSize() {
		if (this.isAutoSizeWithParent) {
			let uiTFComponent = this.node.getComponent(UITransform)
			if (uiTFComponent) {
				this.realSize = new Size(uiTFComponent.contentSize.width, uiTFComponent.contentSize.height)
			} else {
				this.realSize = new Size(0, 0)
			}
		} else {
			this.realSize = new Size(this.width, this.height)
		}
	}
	/**加载资源 */
	public reloadRes(bundleName: string, resPath: string) {
		if (Utils.string_isEmpty(bundleName) || Utils.string_isEmpty(resPath)) {
			return
		}
		this.logTag = `[bundle]${bundleName} [resPath]${resPath}`
		let content = this
		this.countSize()
		this.createSprNode()
		resLoader.load(bundleName, resPath, ImageAsset, (err: Error | null, imageAsset) => {
			if (err) {
				Logger.error("加载资源出错" + this.logTag)
				Logger.error(err);
				return
			}
			content.bundleName = bundleName
			content.resPath = resPath
			content.updateSprite(imageAsset)
		})

	}
	/** 显示出来 */
	private updateSprite(imageAsset: ImageAsset) {
		if (!this.sprNode) {
			return
		}
		if (!imageAsset) { //资源可能还在加载中
			return
		}
		this.imgAsset = imageAsset

		let spriteFrame = new SpriteFrame();
		let texture = new Texture2D();
		texture.image = imageAsset;
		spriteFrame.texture = texture;

		this.spr.spriteFrame = spriteFrame //SpriteFrame.createWithImage(imageAsset);
		this.updateSize(this.realSize)

	}
	/**更新大小 */
	public updateSize(size: Size) {
		if (!size) {
			return
		}
		this.realSize = size
		this.sprNodeUITransform.setContentSize(this.realSize)
	}
	/**创建一个新的节点 */
	private createSprNode() {
		if (!this.sprNode) {
			this.sprNode = new Node(this.nodeName);
			this.sprNode.parent = this.node;
			this.sprNode.layer = Layers.Enum.UI_2D //这句非常重要,否则无论如何显示不出来	

			this.sprNodeUITransform = this.sprNode.addComponent(UITransform);
			this.sprNodeUITransform.setAnchorPoint(new Vec2(0.5, 0.5))
			this.spr = this.sprNode.addComponent(Sprite);

		}
	}


	//销毁
	onDestroy() {

	};

}

