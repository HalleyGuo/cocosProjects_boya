import { Component, Enum, ImageAsset, Sprite, SpriteFrame, UITransform, _decorator } from 'cc';
import { Utils } from '../../../../../utils/Utils';
import { resLoader } from '../../loader/ResLoader';
const { ccclass, property, menu, requireComponent } = _decorator;

/**
 * Name = SpriteLoad
 * URL = db://assets/framework/gui/sprite/SpriteLoad.ts
 * Time = Thu Apr 07 2022 13:02:05 GMT+0800 (中国标准时间)
 * Author = xueya
 * 图片加载{支持本地和远端}
 */


/** spriteFrame支持加载的类型 */
enum SpriteLoadModel {
	/** 本地路径 */
	LOCAL,
	/** 远端路径Url */
	REMOTE,
}

@ccclass('SpriteLoad')
@requireComponent(Sprite)
//方便编辑器识别的菜单项目
@menu('gui/sprite/SpriteLoad')
export default class SpriteLoad extends Component {
	/** 加载模式 */
	@property({
		tooltip: "设置要加载的模式 LOCAL:本地 REMOTE:远端",
		type: Enum(SpriteLoadModel),
		visible() {
			this.checkSpriteComp();
			return true;
		}
	})
	modelType = SpriteLoadModel.LOCAL;

	/*******************远端加载**************************/
	@property({
		tooltip: "远端图片地址Url",
		visible() {
			if (this.modelType != SpriteLoadModel.REMOTE) {
				return false;
			}
			return true;
		}
	})
	remoteUrl: string = ""!;

	@property({
		tooltip: "是否提前做预加载",
		visible() {
			if (this.modelType != SpriteLoadModel.REMOTE) {
				return false;
			}
			return true;
		}
	})
	preLoadUrl: boolean = true;

	/*******************本地加载**************************/
	@property({
		tooltip: "分包包名,不填则默认为'resources'",
		visible() {
			if (this.modelType != SpriteLoadModel.LOCAL) {
				return false;
			}
			return true;
		}
	})
	bundleName: string = "resources"!;

	@property({
		tooltip: "相对包名的相对资源路径,不可为空,不带后缀",
		visible() {
			if (this.modelType != SpriteLoadModel.LOCAL) {
				return false;
			}
			return true;
		}
	})
	resPath: string = ""!;

	@property({tooltip: "图片size按照宽度等比例自适应。fitWidth和fitHeight同时填写，则按照比例最小的适配"})
	fitWidth: number | null = 0;
	@property({tooltip: "图片size按照宽度等比例自适应。fitWidth和fitHeight同时填写，则按照比例最小的适配"})
	fitHeight: number| null = 0;

	private _className: string = "SpriteLoad";
	/** 本类是否加载完毕 */
	private _isLoad = false;
	/** ui界面原本是否有Sprite组件(非代码添加) */
	private _uiHaveSprite = true;
	/** 是否可以一启动就加载 */
	private _isCanOnloadRevire = false;
	/**回调方法 */
	callFunc: Function;
	/**透传参数 */
	params: any;
	/**缓存的精灵帧 */
	_spriteFrameCache: { [name: string]: SpriteFrame } = {};
	
	//实例化
	constructor(name?: string) {
		super(name);
		this.checkPreLoad();
	};

	/** 检查预加载 */
	private checkPreLoad() {
		if (this._isCanOnloadRevire == true) {
			return;
		}
		this._isCanOnloadRevire = false;
		if (this.modelType == SpriteLoadModel.LOCAL) {
			if (Utils.string_isEmpty(this.bundleName) == false && Utils.string_isEmpty(this.resPath) == false) {
				this._isCanOnloadRevire = true;
				this.setLocalLoad(this.bundleName, this.resPath);
			}
		} else if (this.modelType == SpriteLoadModel.REMOTE) {
			if (Utils.string_isEmpty(this.remoteUrl) == false) {
				this._isCanOnloadRevire = true;
			}
		}
		if (this.modelType == SpriteLoadModel.REMOTE && this.preLoadUrl == true) {
			this.setRemoteUrl(this.remoteUrl);
		}
	}
	/** 检查uiTransform和spritefram组件 */
	private checkSpriteComp(): Sprite {
		let uiTransform = this.node.getComponent(UITransform);
		if (!uiTransform) {
			uiTransform = this.node.addComponent(UITransform);
			uiTransform.width = 100;
			uiTransform.height = 100;
		}
		let sprite = this.node.getComponent(Sprite);
		return sprite;
	}

	onLoad() {
		this._isLoad = true;
		this.updateView();
	}

	start() {

	}

	setCompleteCallBack(callFunc:Function, params:any){
		this.callFunc = callFunc
		this.params = params
	}
	/**
	 * Local:本地图片资源加载
	 * @param bundle 包名
	 * @param path 路径名
	 * @param errCallback 出错时的回调(仅当节点有效时)
	 * @returns 
	 */
	setLocalLoad(bundle: string, path: string, errCallback: Function = null) {
		if ((bundle == null || bundle == "") && (path == null || path == "")) {
			return;
		}
		if (Utils.string_isEmpty(bundle) || Utils.string_isEmpty(bundle)) {
			console.error(`${this._className} 本地资源加载失败，bundle:${bundle} path:${path}`);
			return;
		}
		this.modelType = SpriteLoadModel.LOCAL;
		let self = this;
		this.bundleName = bundle;
		this.resPath = path;
		resLoader.load(this.bundleName, this.resPath, ImageAsset, (err: Error | null, imageAsset) => {
			if (!self.node || self.node.isValid == false) {
				return;
			}
			if (err) {
				console.error(`${this._className} 加载资源出错，bundle:${bundle} path:${path}`);
				if (errCallback) {
					errCallback({ bundle: this.bundleName, path: this.resPath });
				}
				return;
			}
			if (!imageAsset) { //资源可能还在加载中
				if (errCallback) {
					errCallback({ bundle: this.bundleName, path: this.resPath });
				}
				return
			}
			self._isCanOnloadRevire = true;
			self._initSpriteFrame(imageAsset, this.resPath);
			if (self._isLoad == true) {
				self.updateView();
			}
		})
	}
	/**
	 * REMOTE:设置Url
	 * @param url 要设置的url
	 * @param errCallback 出错时的回调(仅当节点有效时)
	 * @returns 
	 */
	setRemoteUrl(url: string, errCallback: Function = null) {
		if (url == null || url == "") {
			if (errCallback) {
				errCallback(url);
			}
			return;
		}
		this.modelType = SpriteLoadModel.REMOTE;
		let self = this;
		this.remoteUrl = url;
		// let imageAsset = resLoader.getRemoteCache(this.remoteUrl) as ImageAsset
		// if (imageAsset) {
		// 	this._isCanOnloadRevire = true;
			// imageAsset.addRef()
		// 	this._imageAssetCache[imageAsset._nativeUrl] = imageAsset
		// 	this.updateView()
		// 	return;
		// }
		// if(this._imageAssetCache[this.remoteUrl]){
		// 	this.updateView()
		// 	return;
		// }

		if (String(url).includes("http://") || String(url).includes("https://")) {
			resLoader.loadRemote(url, { ext: `.jpg` }, (err, imageAsset) => {
				if (!self.node || self.node.isValid == false) {
					return;
				}
				if (err) {
					console.error(`${this._className} 加载资源出错，url:${url} `);
					if (errCallback) {
						errCallback(url);
					}
					return;
				}
				if (!imageAsset) { //资源可能还在加载中
					if (errCallback) {
						errCallback(url);
					}
					return;
				}
				self._isCanOnloadRevire = true;
				self._initSpriteFrame(imageAsset, url);
				if (self._isLoad == true) {
					self.updateView();
				}
			});
		} else {
			if (errCallback) {
				errCallback(url);
			}
			console.error(`${this._className}加载Url出错 url不正确 url=${url}`)
		}
	}

	/** 更新界面 */
	updateView() {
		if (this._isLoad == false || this._isCanOnloadRevire != true) {
			return;
		}
		if (this.modelType == SpriteLoadModel.REMOTE) {
			this._updateSpriteframe(this.remoteUrl,2)
		} else {
			this._updateSpriteframe(this.resPath,0)
		}

		this.setAutoFitSize(this.fitWidth, this.fitHeight)
		if (this.callFunc){
			this.callFunc(this.params);
		}
	}

	/**
	 * 初始化精灵帧
	 * @param imageAsset 
	 */
	_initSpriteFrame(imageAsset:ImageAsset, path: string){
		// let spFrame = this._spriteFrameCache[path];
		// if (!spFrame) {
		// 	spFrame = new SpriteFrame();
		// 	let texture = new Texture2D();
		// 	texture.image = imageAsset;
		// 	spFrame.texture = texture;
		// 	this._spriteFrameCache[path] = spFrame; // 添加映射表记录
		// 	imageAsset.addRef()
		// }
		let sp = this._spriteFrameCache[path]
		if (!sp) {
			sp = Utils.image_ImageAssetToSpriteFrame(imageAsset)
			this._spriteFrameCache[path] = sp
			sp.addRef()
		}
		return sp
	}

	/**
	 * 更新节点的精灵帧
	 * @param imageAsset 
	 * @param sizeMode 
	 */
	_updateSpriteframe(path: string, sizeMode: number){
		let sprite = this.checkSpriteComp();
		let spFrame = this._spriteFrameCache[path];
		if (spFrame) {
			if (this._uiHaveSprite == false) {//自己添加的 就改为和父节点一致
				sprite.sizeMode = sizeMode;
				sprite.type = 0;
			}
			// spFrame.addRef();
			sprite.spriteFrame = spFrame;
		}
	}

	// width 或者height为0或者null时，表示不以width或者height适配
	setAutoFitSize(width:number|null = null, height:number|null = null) {
		this.fitWidth = width
		this.fitHeight = height
		if ((!width && !height)){
			return
		}
		let spriteFrame = this.getComponent(Sprite)?.spriteFrame
		if (!spriteFrame){
			return
		}
		let w = spriteFrame.originalSize.width;
        let h = spriteFrame.originalSize.height;
		let tansfrom = this.getComponent(UITransform)

		if (width && height){
			if (w / h > width / height){
				tansfrom.width = width
				tansfrom.height = h * width / w
			}else{
				tansfrom.width = w * height / h
				tansfrom.height = height
			}
		}else{
			if (! width){
				tansfrom.width = w * height / h
				tansfrom.height = height
			}else if (! height){
				tansfrom.width = width
				tansfrom.height = h * width / w
			}
		}
	}

	onDestroy() {
		Object.keys(this._spriteFrameCache).forEach((k) => {
			let spriteFrame = this._spriteFrameCache[k] as SpriteFrame;
			this._releaseSpriteFrame(spriteFrame)
		});
		this._spriteFrameCache = {}
	}

	/**
	 * 释放资源
	 * @param spriteFrame 
	 */
	_releaseSpriteFrame(spriteFrame: SpriteFrame) {
		// if(spriteFrame && spriteFrame.texture){
		// 	const spFrame = spriteFrame;
		// 	while(spriteFrame.refCount > 0){
		// 		spriteFrame.decRef(false); // 只把计数减1
		// 	}
		// 	spriteFrame = null;
		// 	if (spFrame.refCount <= 0) {
		// 		let texture = spFrame.texture as Texture2D;
		// 		// 如果已加入动态合图，必须取原始的Texture2D
		// 		if (spFrame.packable) {
		// 			texture = (spFrame.original?._texture as Texture2D) || texture;
		// 		}
		// 		if (texture) {
		// 			delete this._spriteFrameCache[texture.image!._nativeUrl]; // 删除映射表记录
		// 			texture.image?.decRef();
		// 			texture.destroy();
		// 		}
		// 		spFrame.destroy();
		// 	}
		// }
		if(spriteFrame?.isValid){
			spriteFrame.decRef()
		}
	}
}