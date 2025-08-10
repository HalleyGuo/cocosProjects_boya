/**
 * Name = PopupController
 * URL = db://assets/proj/controllers/PopupController.ts
 * Time = Sat Nov 26 2022 18:06:36 GMT+0800 (中国标准时间)
 * Author = xueya
 * 弹窗控制器
 */

import { Utils } from "../../../../utils/Utils";
import { AppEvent } from "../../config/AppEvent";
import { UIID } from "../../config/UIConfig";
import { inf_UICallbacks } from "../../framework/InterfaceDefines";
import { LayerManager } from "../../framework/layer/LayerManager";
import { BaseController } from "../../framework/vc/BaseController";

export class PopupController extends BaseController {
	private static _instance = null;
	public static getInstance(): PopupController {
		if (!this._instance || this._instance == null) {
			this._instance = new PopupController("PopupController");
		}
		return this._instance;
	}

	private _curMainLayer = null;
	private _mainLayerArray: Array<any> = [];
	/** 恭喜获得弹窗队列 */
	private _dequeAnim: Array<any> = [];

	get MainLayerCode() {
		return this._curMainLayer;
	}
	//实例化
	constructor(name: string) {
		super(name);
	};
	public static init(): PopupController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		PopupController.getInstance();
		return
	}

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//更新主场景标志
		this.addModelListener(AppEvent.VIEW_UI_MAIN_UPDATE, this.updateMainLayer)
		//回滚主场景标志
		this.addModelListener(AppEvent.VIEW_UI_MAIN_ROLLBACK, this.rollBackMainLayer)

		//将要打开界面
		this.addModelListener(AppEvent.VIEW_UI_OPEN, this.onOpenView)
		//将要关闭界面
		this.addModelListener(AppEvent.VIEW_UI_CLOSE, this.onCloseView)

		//打开了界面
		this.addModelListener(AppEvent.VIEW_UI_OPENED, this.onOpenedView)
		//关闭了界面
		this.addModelListener(AppEvent.VIEW_UI_CLOSED, this.onClosedView)

		//显示网络loading
		this.addModelListener(AppEvent.SYS_SHOW_NETLOADING, this.showNetLoading)
		//关闭网络loading
		this.addModelListener(AppEvent.SYS_CLOSE_NETLOADING, this.closeNetLoading)

		//显示吐司提示
		this.addModelListener(AppEvent.SYS_TOAST_TIP, this.showToastTips)
		//关闭吐司提示
		this.addModelListener(AppEvent.SYS_CLOSE_TOAST_TIP, this.closeToastTips)


	}

	/** 更新主场景标志 */
	private updateMainLayer(event: string, code) {
		this.print("更新主场景标志: code=", code)
		this._curMainLayer = code;
		this._mainLayerArray.push(this._curMainLayer);
	}
	/** 回滚主场景标志 */
	private rollBackMainLayer(event: string) {
		this.print("回滚主场景标志: 当前：", this._curMainLayer, "上一个:", this._mainLayerArray[this._mainLayerArray.length - 2])
		if (this._mainLayerArray.length >= 2) {
			this._curMainLayer = this._mainLayerArray[this._mainLayerArray.length - 2];
			this._mainLayerArray.splice(this._mainLayerArray.length - 1, 1);
		} else {
			this._curMainLayer = this._mainLayerArray[0] != null ? this._mainLayerArray[0] : null;
			this._mainLayerArray = [];
		}
		this.print("回滚主场景标志: 回滚后：", this._curMainLayer)
	}

	/** 即将打开界面 */
	public onOpenView(event: string, uiId: number, uiArgs: any = null, callbacks: inf_UICallbacks = null, parent = null, isClickSpanceClose: boolean = false, isAutoRecover: boolean = false) {
		this.print("[OpenView]即将打开界面:" + uiId)
		LayerManager.open(uiId, uiArgs, callbacks, parent, isClickSpanceClose, isAutoRecover);
	}
	/**
	 * 当前界面是否打开
	 * @param uiId 
	 * @param parent 
	 */
	public hasView(uiId: number, parent = null) {
		return LayerManager.has(uiId, parent);
	}

	/** 即将关闭界面 */
	public onCloseView(event: string, uiId: number, parent = null) {
		this.print("[CloseView]即将关闭界面:" + uiId)
		LayerManager.remove(uiId, true, parent);
	}
	/** 打开了界面 */
	private onOpenedView(event: string, viewParam: Object) {
		this.print("[OpenedView]打开了界面:" + viewParam["Prefab"])
	}
	/** 关闭了界面 */
	private onClosedView(event: string, viewParam: Object) {
		this.print("[ClosedView]关闭了界面:" + viewParam["Prefab"])
	}

	/**显示网络loading */
	private showNetLoading(event: string = null, time = 15, param: any = null) {
		this.print("===开启网络加载===",time)
		this.onCloseView(null, UIID.NetLoading);
		this.onOpenView(null, UIID.NetLoading, { time: time, param: param });
	}
	/**关闭网络loading */
	private closeNetLoading(event: string = null) {
		this.print("===关闭网络加载===")
		this.onCloseView(null, UIID.NetLoading);
	}

	/**显示吐司提示 */
	private showToastTips(event: string, param: any) {
		this.print("显示吐司===>")
		if (param && param.content && Utils.string_isEmpty(param.content) == false) {
			this.onOpenView(null, UIID.ToastTip, param);
		}
	}

	/**显示吐司提示 */
	private closeToastTips(event: string) {
		this.print("关闭吐司===>")
		this.onCloseView(event, UIID.ToastTip);
	}
}