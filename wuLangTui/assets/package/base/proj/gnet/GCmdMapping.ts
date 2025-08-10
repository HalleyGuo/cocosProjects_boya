/**
 * Name = GCmdMapping
 * URL = db://assets/proj/gnet/GCmdMapping.ts
 * Time = Fri May 13 2022 14:58:45 GMT+0800 (中国标准时间)
 * Author = xueya
 * 网络命令映射
 */
import { Logger } from "../../../../utils/Logger";
import { ICMD_BINDING_HEAD } from "../../framework/network/NetInterface";
import { GlobalCmdBinding, GlobalCmdBindingPHP } from "./GlobalCmd";

class _GCmdMapping {

	/**php消息的action映射 */
	mapCmdAction = {};
	/**发送php请求的headCmd映射 */
	mapCmdReqHead = {};
	/**解析PHP消息后的广播事件id */
	mapCmdEvent = {};
	/**cmd消息解析后的广播事件映射[cmd]:evendId */
	mapHeadCmdEvent = {};

	//新增加的命令
	_addPushCmdArrayList = {};

	private static _instance = null;
	public static get instance(): _GCmdMapping {
		if (!this._instance || this._instance == null) {
			this._instance = new _GCmdMapping();
		}
		return this._instance;
	}

	//实例化
	constructor() {

	};
	//刷新全局mapping
	refreshGloabelMapping() {
		Logger.logModel("[GCmdMapping]:refreshMapping 刷新mapping")
		for (let headCmd in GlobalCmdBinding) {
			if (Object.prototype.hasOwnProperty.call(GlobalCmdBinding, headCmd)) {
				let mapping: ICMD_BINDING_HEAD = GlobalCmdBinding[headCmd];
				/** 序列化 方便查找 */
				this.mapHeadCmdEvent[headCmd] = mapping.respEvent
			}
		}

		for (let cmd in GlobalCmdBindingPHP) {
			if (Object.prototype.hasOwnProperty.call(GlobalCmdBindingPHP, cmd)) {
				let mapping: ICMD_BINDING_HEAD = GlobalCmdBindingPHP[cmd];
				/** 序列化 方便查找 */
				this.mapCmdAction[cmd] = mapping.action
				this.mapCmdReqHead[cmd] = mapping.reqHead
				this.mapCmdEvent[cmd] = mapping.respEvent
			}
		}
	}
	//初始化通用映射
	initCommonMapping() {
		//cmd-action映射
		this.mapCmdAction = {};
		//cmd-reqHead映射
		this.mapCmdReqHead = {};
		//cmd-event映射
		this.mapCmdEvent = {};
		//headCmd-event映射
		this.mapHeadCmdEvent = {};

		this.refreshGloabelMapping()
	}
	//新增命令头映射
	pushHeadMapping(ArrayList) {
		if (!ArrayList) {
			return
		}
		for (let headCmd in ArrayList) {
			if (Object.prototype.hasOwnProperty.call(ArrayList, headCmd)) {
				let mapping: ICMD_BINDING_HEAD = ArrayList[headCmd];
				/** 序列化 方便查找 */
				if (mapping.respEvent != null) {
					this.mapHeadCmdEvent[headCmd] = mapping.respEvent
				}
			}
		}
	}
	
	/**
	 * 根据Cmd获取请求头， 发送php请求的headCmd映射
	 * @param cmd 
	 * @returns 
	 */
	public getReqHeadByCmd(cmd: number) {
		if (!cmd) {
			return null
		}
		return this.mapCmdReqHead[cmd]
	}

	/**
	 * 根据Cmd获取action，php消息的action映射
	 * @param cmd 
	 * @returns 
	 */
	public getActionByCmd(cmd: number) {
		if (!cmd) {
			return null
		}
		return this.mapCmdAction[cmd] || null
	}
	/**
	 * 根据cmd获取Event，解析PHP消息后的广播事件id
	 * @param cmd 
	 * @returns 
	 */
	public getEventIDByCmd(cmd: number) {
		if (!cmd) {
			return null
		}
		return this.mapCmdEvent[cmd] || null
	}

	/**
	 * 根据headCmd获取Event，cmd消息解析后的广播事件等的映射[cmd]:evendId
	 * @param headCmd 
	 * @returns 
	 */
	public getEventIDByHeadCmd(headCmd: number) {
		if (!headCmd) {
			return null
		}
		return this.mapHeadCmdEvent[headCmd] || null
	}

}

export const GCmdMapping = _GCmdMapping.instance