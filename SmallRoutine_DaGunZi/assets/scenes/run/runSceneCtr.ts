
import { Node, Sprite, _decorator } from 'cc';
import { GCache } from '../../cache/GCache';
import { AppEvent } from '../../config/AppEvent';
import { AppRunLife, PkgLoaderTaskList } from '../../config/GameConstant';
import { GameResPreLoad } from '../../config/GameRes';
import { UIConfigData } from '../../config/UIConfig';
import { inf_PkgLoaderTaskAdd } from '../../framework/InterfaceDefines';
import { LayerManager } from '../../framework/layer/LayerManager';
import { EventManager } from '../../framework/manager/EventManager';
import { Utils } from '../../framework/Utils';
import { BaseComponent } from '../../framework/vc/BaseComponent';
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
	@property({ tooltip: "UI底图", type: Sprite })
	bg: Sprite = null!;

	//游戏根节点
	@property({ tooltip: "UI根节点", type: Node })
	gui: Node = null!;

	//加载节点
	@property({ tooltip: "加载节点", type: Node })
	loading: Node = null!;

	/** 分包加载延迟句柄 */
	private _handlerLoadPackage = null;

	protected onInitModuleEvent() {
		//分包加载任务
		this.addModelListener(AppEvent.SYS_PACKAGE_LOAD, this.packageLoad);
	}

	onLoad() {
		//通知:sys周期变化
		EventManager.dispatch(AppEvent.SYS_APP_LIFE, AppRunLife.RunScence);
		LayerManager.initUIConfig(UIConfigData)
		LayerManager.reload(this.gui)

		this.loading.active = true;
		//加载进入登录
		EventManager.dispatch(AppEvent.LOGIN_GOTO_SHOW);
	};

	start() {

	};
	/** 分包加载 */
	packageLoad(event, taskID, callbackFunc: Function) {
		this.loading.active = false;
		let self = this;
		let startCallFunc = Utils.handler(this, this.onStartCallback);
		let updateCallFunc = Utils.handler(this, this.onUpdateLoadingCallback);
		let endCallFunc = function (_taskID) {
			if (_taskID == PkgLoaderTaskList.Login) {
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
		EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD_TASK_ADD, param)
	}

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
	//销毁
	onDestroy() {

	};

}

