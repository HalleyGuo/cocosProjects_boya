/**
 * Name = SubContext
 * URL = db://assets/cache/SubContext.ts
 * Time = Fri Jan 12 2024 09:18:59 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 */

import { APPState } from "../../../config/GameConfig";
import { AppEvent } from "../config/AppEvent";
import { EventManager } from "../framework/manager/EventManager";
import { Network, NetworkState } from "../framework/network/NetState";
import { BaseCache } from "../framework/vc/BaseCache";
import { Platform } from "../platform/Platform";
import { AppControler } from "../proj/controllers/AppControler";


/**
 * 管理开放数据域
 */
export class SubContext extends BaseCache {
	/** 用户类 */
    // private __User: User = null;

	private subContextList: string[] = [];
	/**记录打开的场景 */
	private scenes: string[] = [];
    
	/** 实例化 */
	constructor(superClass) {
        super("SubContext");
		// Platform.WxAuthSettingFriends = 1
		EventManager.addListener(AppEvent.SYS_SHOW_OR_HIDE, this.processApplicationActions, this); // 前后台事件
		EventManager.addListener(AppEvent.SYS_NET_CHANGE_STATE, this.networkChange, this); // 监听网络状态
	};

	/**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        if (state == APPState.SHOW) {
			// 延迟显示开放数据域节点
			this._showSubContext();
        } else if (state == APPState.HIDE) {
            // 隐藏开放数据域节点
			this._hidSubContext();
        }
    }
	
	/**网络变化*/
    networkChange(event: string){
        if(Platform.isIOS()){
            if (Network.getInstance().state == NetworkState.OFFLINE) {
                // 隐藏开放数据域节点
				this._hidSubContext();
            }else if (Network.getInstance().state == NetworkState.ONLINE) {
                // 延迟显示开放数据域节点
				this._showSubContext();
            }
        }
    }

	/**延迟显示开放数据域节点 */
	_showSubContext(){
		if(this.subContextList?.length > 0){
			let UIKey = this.subContextList[0];
			EventManager.dispatch(AppEvent.UPDATE_SUBCONTEXT, UIKey, {tag:"show"})
		}
	}

	/**隐藏开放数据域节点 */
	_hidSubContext(){
		if(this.subContextList?.length > 0){
			let UIKey = this.subContextList[0];
			EventManager.dispatch(AppEvent.UPDATE_SUBCONTEXT, UIKey, {tag:"hide"})
		}
	}

	/**
	 * 新增数据加入数组
	 * @param message 
	 */
	_add(message: object){
		var delayTime = -1	
		if(this.subContextList.indexOf(message["UIKey"]) != -1){
			this._remove(message["UIKey"]);
			this.onRemoveScene(message["UIKey"])
			// 当前场景已经存在，需要先删除
			let data = {
				"UIKey": message["UIKey"],
				"close": true
			}
			Platform.postMessage(data);
		}
		if(this.subContextList.length > 0){
			// 当前已经存在开放数据域时，需要先删除。同时只允许有且只有一个canvas
			let UIKey = this.subContextList[0];
			let data = {
				"UIKey": UIKey,
				"close": true
			}
			Platform.postMessage(data);
			this._remove(UIKey); //从队列中删除
			//通知业务场景删除开放数据域节点
			EventManager.dispatch(AppEvent.UPDATE_SUBCONTEXT, UIKey, {tag:"close"})
			delayTime = 20;
		}
		this.subContextList.push(message["UIKey"]);
		console.log('好友 delayTime', delayTime);
		return delayTime;
	}

	/**
	 * 从数组中移除数据
	 * @param UIKey 
	 */
	_remove(UIKey: string){
		this.subContextList = this.subContextList.filter(item => item != UIKey);
	}
	/**
	 * 添加场景
	 * @param UIKey 
	 */
	_addcene(UIKey: string){
		if(this.scenes.indexOf(UIKey) == -1){
			this.scenes.push(UIKey);
		}else{
			this.print("")
		}
	}

	/**
	 * 删除场景
	 * @param UIKey 
	 */
	onRemoveScene(UIKey: string, recoverLast: boolean = false){
		this.scenes = this.scenes.filter(item => item != UIKey);
		console.log('好友 onRemoveScene', this.scenes);
		if(recoverLast && this.scenes.length > 0){
			// 通知上一个场景显示
			setTimeout(()=>{
				EventManager.dispatch(AppEvent.UPDATE_SUBCONTEXT, this.scenes[this.scenes.length - 1], {tag:"reloadUI"})
			},0)
		}
	}

	/** 向开放的数据域发送消息 */
    postMessage(message: object) {
		console.log('好友 postMessage', message);
		if(message["preLoad"] || message["reLoad"]){
			// 刷新开放数据域数据
			Platform.postMessage(message);
			return;
		}
		if(!message["UIKey"]){
			AppControler.getInstance().showToast("开放数据域未传UIKey参数")
			return;
		}
		var delayTime = -1;
		if(message["close"] == true){
			// 关闭开放数据域，从队列中移除
			this._remove(message["UIKey"]);
			this.onRemoveScene(message["UIKey"],message["recoverLast"]);
		} else if(message["reloadUI"] == true){
			// 重新加载开放数据，加入队列
			delayTime = this._add(message);
			this._addcene(message["UIKey"]);

		}else if(message["enable"] == true){
			// 响应点击事件，响应栈顶的canvas点击

		}else if(message["enable"] == false){
			// 屏蔽点击事件，屏蔽栈顶的canvas点击

		}else if(message["init"] == false){
			// 初始化数据域，加入队列
			delayTime = this._add(message);
			this._addcene(message["UIKey"]);
		}		
		this.print("当前的数据域信息：", this.subContextList, this.scenes)
		// 通知子域处理逻辑
		if(delayTime >= 0){
			setTimeout(()=>{
				Platform.postMessage(message);
			},delayTime)
		}else{
			Platform.postMessage(message);
		}
    }

}