
import { Label, Node, _decorator, sp } from 'cc';
import { DelegateComponent } from '../layer/DelegateComponent';
import { EventManager } from '../manager/EventManager';
import { BaseComponent } from './BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = NetLoadingComponent
 * URL = db://assets/framework/vc/NetLoadingComponent.ts
 * Time = Tue Sep 06 2022 12:30:05 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 透传参数说明：
 * time：loading显示超时时间，单位秒
 * param:扩展参数
 * 		eventId：定时间结束，广播通知事件id
 *  	showType: 类型，
 * 			scheduler类型：显示倒计时, showTips:倒计时显示文案
 */

@ccclass('NetLoadingComponent')
//方便编辑器识别的菜单项目
@menu('vc/NetLoadingComponent')
export class NetLoadingComponent extends BaseComponent {

	//动画根节点
	@property({ tooltip: "spine动画加载节点", type: Node })
	private spineAniNode: Node | null = null;

	//加载动画资源组件根节点
	@property({ tooltip: "spine动画加载节点", type: sp.Skeleton })
	private spineAniSkeleton: sp.Skeleton | null = null;

	@property({ tooltip: "文字提示layer", type: Node })
	private tipsLayer: Node | null = null;
	@property({ tooltip: "提示文案", type: Label })
	private tipsLab: Label | null = null;

	/** 超时自动关闭的时间 */
	private _countTime: number = 15;
	/**透传参数 */
	private _extParam = {};
	onLoad() {
		this.setSpineAni(0, "loading_big", true);
		this.getParamData();
		this.startCountDown();
	};
	/** 获取传递参数 */
	getParamData() {
		let comp = null;
		comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams();
			if (param) {
				if(param["time"] != null){
					this._countTime = param["time"];
				}
				this._extParam = param["param"] || {}
			}
		}
	}

	start() {
		if(this._extParam && this._extParam["showType"] && this._extParam["showTips"]){
			this.spineAniSkeleton.node.active = false;
			this.tipsLayer.active = true;
			this.tipsLab.node.active = true;
			let time = this._countTime
			
			this.tipsLab.string = `${this._extParam["showTips"]}(${time})`;
			this.tipsLab.schedule(() => {
			    time --;
				if(time <= 0){
					this.tipsLab.unscheduleAllCallbacks();
					return;
				}
				this.tipsLab.string = `${this._extParam["showTips"]}(${time})`;
			},1)
		}
	};

	/** 开始倒计时 */
	startCountDown() {
		let self = this;
		if(this._countTime > 0){
			this.addSchedulerOnce(this._countTime, () => {
				if (self.node && self.node.isValid == true) {
					if(this._extParam && this._extParam["eventId"]){
						// 广播通知
						EventManager.dispatch(this._extParam["eventId"]);
					}
					self.node.destroy();
				}
			})
		}
	}

	//根据传入参数播放指定骨骼动画
	setSpineAni(num, name, isLoop) {
		this.spineAniSkeleton.setAnimation(num, name, isLoop)
	}

	//销毁
	onDestroy() {
	};

}

