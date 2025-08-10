
import { Camera, DirectionalLight, director, EventTouch, Node, NodeEventType, Prefab, profiler, renderer, screen, sp, SphereLight, UITransform, Vec3, _decorator } from 'cc';
import { DEBUG } from 'cc/env';
import { ClientInfo } from '../../config/ClientInfo';
import { GameConfig } from '../../config/GameConfig';
import { GCache } from '../../package/base/cache/GCache';
import { inf_PkgLoaderTaskAdd, inf_ResLoader } from '../../package/base/framework/InterfaceDefines';
import { LayerManager } from '../../package/base/framework/layer/LayerManager';
import { EventManager } from '../../package/base/framework/manager/EventManager';
import { PkgLoaderManager } from '../../package/base/framework/manager/PkgLoaderManager';
import { SchedulerManager } from '../../package/base/framework/manager/SchedulerManager';
import { SpineAniUtils } from '../../package/base/framework/manager/SpineAniUtils';
import { Network } from '../../package/base/framework/network/NetState';
import { BaseComponent } from '../../package/base/framework/vc/BaseComponent';
import { Platform } from '../../package/base/platform/Platform';
import { GlobalCmdBinding } from '../../package/base/proj/gnet/GlobalCmd';
import { GPBWriteAndRead } from '../../package/base/proj/gnet/GPBWriteAndRead';
import { Logger } from '../../utils/Logger';
import { Utils } from '../../utils/Utils';
import { AppEvent } from './config/AppEvent';
import { GConstants } from './config/GameConstant';
import { GameRes, GameResPreLoad } from './config/GameRes';
import { UIConfigData } from './config/UIConfig';
const { ccclass, property, menu } = _decorator;


/**
 * Name = runSceneCtr
 * URL = db://assets/scenes/run/runSceneCtr.ts
 * Time = Tue Apr 26 2022 17:01:25 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('runSceneCtr')

//方便编辑器识别的菜单项目
@menu('scenes/runSceneCtr')

export class runSceneCtr extends BaseComponent {
	//游戏根节点
	@property({ tooltip: "UI底图", type: Node })
	bg: Node = null!;
	@property({ tooltip: "UILogo", type: Node })
	logo: Node = null!;

	// //动画根节点
	// @property({ tooltip: "动画根节点", type: sp.Skeleton })
	// bgSkel: sp.Skeleton = null!;

	//游戏根节点
	@property({ tooltip: "UI根节点", type: Node })
	gui: Node = null!;

    //摄像头节点
	@property({ tooltip: "摄像头节点", type: Camera })
	camera2D: Camera = null!;

	//3D根节点
	@property({ tooltip: "UI根节点", type: Node })
	root3D: Node = null!;

	//3D摄像头
	@property({ tooltip: "3D摄像头节点", type: Camera })
	camera3D: Camera = null!;

    //球面光
	@property({ tooltip: "球面光", type: SphereLight })
	sphereLight: SphereLight = null!;

    //平行光
	@property({ tooltip: "平行光", type: DirectionalLight })
	directionalLight: DirectionalLight = null!;

	//游戏debug节点
	@property({ tooltip: "游戏debug节点", type: Node })
	debugNode: Node = null!;
	//加载节点
	@property({ tooltip: "加载节点", type: Node })
	loading: Node = null!;

	//点击最上层
	@property({ tooltip: "点击最上层", type: Node })
	aniClick: Node = null!;
	/** 分包加载延迟句柄 */
	private _handlerLoadPackage = null;
	private clickSpine: Node;

	/**初始化的角度 */
	private cur_direction: number = -1;
	private last_direction: number = -1;
	private diff_time = 0;

	// 背景的Y坐标位置
	private _bg_y = 0;

	protected onInitModuleEvent() {
		//分包加载任务
		this.addModelListener(AppEvent.SYS_PACKAGE_LOAD, this.packageLoad);
		// //生命周期变化
		this.addModelListener(AppEvent.SYS_APP_LIFE, this.appChangeLife)

		this.addModelListener(AppEvent.VIEW_UI_3D_ADD, this.view3DAdd);
		this.addModelListener(AppEvent.VIEW_UI_3D_REMOVE, this.view3DRemove);

        this.addModelListener(AppEvent.VIEW_GET_LIGHT_DATA, this.viewGetLightData);
        this.addModelListener(AppEvent.VIEW_SET_LIGHT_DATA, this.viewSetLightData);

        this.addModelListener(AppEvent.DEVICE_ORIENTATION_CHANGE, this.initCamera3D);
		
		// 横版有问题，先不使用该功能
        // this.addModelListener(AppEvent.PRIVACY_DIALOG_INIT_END, this.onPrivacyDialogInitEnd);
	}

	onLoad() {
		SchedulerManager.instance.unscheduleAll();
		if(ClientInfo.DEBUG == false){
			Logger.setTags(0);
		}
	};

	start() { 
		this.scheduleOnce(() => {
			this.initCamera3D()
			// this.bgSkel.enabled = true;
			this.regTouchEvent();
			//通知:sys周期变化
			EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.RunScence);
			LayerManager.initCamara(this.camera2D, this.camera3D);
			LayerManager.initUIConfig(UIConfigData)
			LayerManager.reload(this.gui)
			this.loading.active = true;
			Platform.initAdVideo(ClientInfo.deviceInfo.adunitId);//初始化广告
			this.reloadDebugView();
			
			this.node.on(NodeEventType.SIZE_CHANGED, this.initCamera3D, this);
			this.initBase()
			this.scheduleOnce(() => {
				//加载进入登录
				EventManager.dispatch(AppEvent.LOGIN_GOTO_SHOW, { state: "first_login" });
			})
		},0.1)
	};

	//初始化基础配置
    initBase() {
        /**设置FPS是否显示 */
        if (DEBUG) {
			profiler.showStats();
        }else{
			profiler.hideStats()
		}
        Platform.initBase();
		Network.getInstance();
        GameConfig.instance;
        LayerManager.initUIConfig(UIConfigData)
        GPBWriteAndRead.Write.initCommonCmd(GlobalCmdBinding, true)
        GPBWriteAndRead.Read.initCommonCmd(GlobalCmdBinding, true)
    }

	initCamera3D() {
        if (screen.windowSize.width / screen.windowSize.height < 1280 / 720) {
			this.camera3D.node.setPosition(0, 138.7, 111.6);
			this.camera3D.node.setRotationFromEuler(-53, 0, 0);
            this.camera3D.fovAxis = renderer.scene.CameraFOVAxis.HORIZONTAL;
            this.camera3D.fov = 45;
		} else {
			this.camera3D.node.setPosition(0, 106.4, 105.0);
			this.camera3D.node.setRotationFromEuler(-48.3, 0, 0);
            this.camera3D.fovAxis = renderer.scene.CameraFOVAxis.VERTICAL;
            this.camera3D.fov = 28.2;
		}
	}

	/** 加载debug界面 */
	reloadDebugView() {
		this.debugNode.destroyAllChildren();
		if (ClientInfo.DEBUG) {
			let self = this;
			let param: inf_ResLoader = {
				bundle: GameRes.Prefab_DebugWindow.bundle,
				path: GameRes.Prefab_DebugWindow.path,
				resType: Prefab,
				callFunc: (debugNode, key) => {
					if (debugNode && self.debugNode && self.debugNode.isValid == true) {
						self.debugNode.addChild(debugNode);
					}
				}
			}
			EventManager.dispatch(AppEvent.SYS_RELOADD_LOCAL, param);
		}
	}

	/** 分包加载 */
	packageLoad(event, taskID, callbackFunc: Function) {
		this.loading.active = false;
		let self = this;
		let startCallFunc = Utils.handler(this, this.onStartCallback);
		let updateCallFunc = Utils.handler(this, this.onUpdateLoadingCallback);
		let endCallFunc = function (_taskID) {
			if (_taskID == GConstants.PkgLoaderTaskList.Login) {
				GCache.firstRunLoadSuccess = true;
			}
			self.stopScheduler(self._handlerLoadPackage);
			self._handlerLoadPackage = self.addScheduler(1, () => {
				self.stopScheduler(self._handlerLoadPackage);
				if (self.loading && self.loading.isValid == true) {
					self.loading.active = false;
				}
				if (callbackFunc) {
					callbackFunc();
				}
			})
		};
		let param: inf_PkgLoaderTaskAdd = {
			taskID: taskID,
			taskList: GameResPreLoad[taskID],
			startCallFunc: startCallFunc,
			updateCallFunc: updateCallFunc,
			endCallFunc: endCallFunc,
		}
		PkgLoaderManager.getInstance().addTask(AppEvent.SYS_PACKAGE_LOAD_TASK_ADD,param);
	}
	
	/** 生命周期变化 */
	appChangeLife(event, life) {
		if (life == GConstants.AppRunLife.Hall_Opened) {
			this.bg.active = false;
			this.logo.active = false
		}else if (life == GConstants.AppRunLife.Hall_Will_Open) {
			this.bg.active = true;
			this.logo.active = false
		}else if (life == GConstants.AppRunLife.Login_Opened) {
			this.bg.active = true;
            this.logo.active = true
		}else if(life == GConstants.AppRunLife.Login_Closed){
			Platform.onCompassListen({tag: "stop"})
		}
	}

	// 横版有问题，先不使用该功能
    // onPrivacyDialogInitEnd(event, listenChange: boolean = false) {
	// 	Platform.onCompassListen({tag: "start", listenChange: listenChange},(res)=>{
	// 		if(this.cur_direction == -1 ){
	// 			this.bg.getComponent(Widget).updateAlignment();
	// 			this._bg_y = this.bg.getPosition().y;
	// 			if(Platform.isAndroid()){
	// 				if(res.accuracy == "high" || res.accuracy == "medium" ||res.accuracy == "low"){
	// 					this.cur_direction = res.direction; // 角度
	// 				}
	// 			}else{
	// 				this.cur_direction = res.direction; // 角度
	// 			}
	// 			this.last_direction = res.direction
	// 			this.diff_time = Utils.timeEx();
	// 		}else{
	// 			let difDirection = Math.abs(this.last_direction - res.direction)
	// 			let initDiff = Math.abs(this.cur_direction - res.direction)
	// 			if(difDirection > 1 && initDiff <= 90){
	// 				if(Platform.isAndroid()){
	// 					if(((Utils.timeEx() - this.diff_time)/1000) > 0.5){
	// 						this.diff_time = Utils.timeEx();
	// 						return;
	// 					}
	// 				}
	// 				let tweenDuration: number = 0.2;// 缓动的时长
	// 				this.diff_time = Utils.timeEx();
	// 				this.last_direction = res.direction
	// 				// 偏移角度超过10度						 
	// 				let x = Math.floor((this.cur_direction - res.direction) * 1.5)                        
	// 				Tween.stopAllByTarget(this.bg)
	// 				tween(this.bg)
	// 					.to(tweenDuration, { position: new Vec3(x, this._bg_y, 0) }, {  // 这里以node的位置信息坐标缓动的目标 
	// 						easing: "sineOut",  // 缓动函数，正弦曲线缓出函数，运动由快到慢
	// 						onComplete: (target?: object) => {// 回调，当缓动动作更新时触发。
	// 						}
	// 					})
	// 					.start();
	// 			}
	// 		}
	// 	})
    // }

	onStartCallback(taskID) {
		if (!this.node || this.node.isValid == false) {
			return;
		}
		EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD_SHOW, 0, taskID);
		this.loading.active = true;
	}
	onUpdateLoadingCallback(taskID, progress) {
		if (!this.node || this.node.isValid == false) {
			return;
		}
		EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD_SHOW, progress, taskID);
	}

	/** 注册定义事件 */
	public regTouchEvent() {
		if (!this.node) {
			return;
		}
		this.aniClick.on(Node.EventType.TOUCH_START, this.onTouchtStart, this, true);
	}

	/** 点击效果 */
	onTouchtStart(event: EventTouch) {
		let touchUIPos = event.touch.getUILocation();
		let outPos = new Vec3();
		this.aniClick.getComponent(UITransform).convertToNodeSpaceAR(new Vec3(touchUIPos.x, touchUIPos.y, 0), outPos)

		if (!this.clickSpine) {
			let resConf = GameRes.Spine_ClickAni
			let cb = (err, data) => {
				if (!err && this.aniClick && this.aniClick.isValid){
					this.clickSpine?.destroy()
					this.clickSpine = SpineAniUtils.createSpineNode(this.aniClick, data, "dianji_ani")
					if(this.clickSpine){
						this.clickSpine.position = outPos
					}
				}
			}
			SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb)
		}else{
			this.clickSpine.getComponent(sp.Skeleton).setAnimation(0, "dianji_ani", false);
			this.clickSpine.position = outPos
		}
	}

	/** 添加3D界面 */
	private view3DAdd(event: string, node: Node) {
		this.print("view3DAdd")
		if (Utils.isNotNull(node)) {
			this.root3D.addChild(node);
		}
	}

	/** 移除3D界面 */
	private view3DRemove(event: string) {
		this.print("view3DRemove")
		this.root3D.destroyAllChildren();
	}

    /** 获取光照数据 */
    private viewGetLightData(event: string) {
        let data = {
            ambientLum: director.getScene().globals.ambient.skyIllum,
            // spherePosition: this.sphereLight.node.position,
            // sphereRotation: this.sphereLight.node.eulerAngles,
            sphereLum: this.sphereLight.luminousFlux,
            // directionalPosition: this.directionalLight.node.position,
            directionalRotation: this.directionalLight.node.eulerAngles.x,
            directionalLum: this.directionalLight.illuminance,
        }
        this.print("viewGetLightData", data)
        EventManager.dispatch(AppEvent.VIEW_GET_LIGHT_DATA_RESP, data);
    }

    /** 设置光照数据 */
    private viewSetLightData(event: string, data: any) {
        this.print("viewSetLightData", data)
        if (Utils.isNull(data)) {
            return;
        }

        if (Utils.isNotNull(data.ambientLum)) {
            director.getScene().globals.ambient.skyIllum = data.ambientLum;
        }

        // if (Utils.isNotNull(data.spherePosition)) {
        //     this.sphereLight.node.setPosition(data.spherePosition);
        // }

        // if (Utils.isNotNull(data.sphereRotation)) {
        //     this.sphereLight.node.setRotationFromEuler(data.sphereRotation);
        // }

        if (Utils.isNotNull(data.sphereLum)) {
            this.sphereLight.luminousFlux = data.sphereLum;
        }

        // if (Utils.isNotNull(data.directionalPosition)) {
        //     this.directionalLight.node.setPosition(data.directionalPosition);
        // }

        if (Utils.isNotNull(data.directionalRotation)) {
            this.directionalLight.node.setRotationFromEuler(new Vec3(data.directionalRotation, this.directionalLight.node.eulerAngles.y, this.directionalLight.node.eulerAngles.z));
        }

        if (Utils.isNotNull(data.directionalLum)) {
            this.directionalLight.illuminance = data.directionalLum;
        }
    }

	protected onDisable(): void {
		super.onDisable();
		if (this.aniClick && this.aniClick.isValid) {
			this.aniClick.off(Node.EventType.TOUCH_START, this.onTouchtStart, this, true);
		}
	}
	//销毁
	onDestroy() {
        LayerManager.initCamara();        
	};

}

