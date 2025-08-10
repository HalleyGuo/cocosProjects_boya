/**
 * Name = GameWriteAndRead
 * URL = db://assets/package/game/socket/GameWriteAndRead.ts
 * Time = Fri May 27 2022 15:58:43 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏模块读写解析
 */

import { AppEvent } from "../../../base/config/AppEvent";
import { EventManager } from "../../../base/framework/manager/EventManager";
import { DGZHeadCmdBinding } from "../common/DGZCmd";


/**命令序列 */
export interface ICmdWriteReadArray {
	cmd: any,   //命令
	binding: Function,   //绑定函数

}
export class GameWriteAndRead {
	private static _instance = null;
	public static getInstance(): GameWriteAndRead {
		if (!this._instance || this._instance == null) {
			this._instance = new GameWriteAndRead("GameWriteAndRead");
		}
		return this._instance;
	}
	public static init(): GameWriteAndRead {
		if (this._instance) {
			this._instance = null
		}
		GameWriteAndRead.getInstance()
		return
	}

	//实例化
	constructor(name) {
		console.log(`${name} 实例化`)
		//绑定读写
		//读写 0读 1写
		let writerArray = []
		let readArray = []
		for (let headCmd in DGZHeadCmdBinding.WRITE) {
			if (Object.prototype.hasOwnProperty.call(DGZHeadCmdBinding.WRITE, headCmd)) {
				let value = DGZHeadCmdBinding.WRITE[headCmd]
				if (value && value.pbType != null) {
					let arr: ICmdWriteReadArray = {
						cmd: headCmd,
						binding: value.pbFunc
					}
					writerArray.push(arr)
				}
			}
		}
		for (let headCmd in DGZHeadCmdBinding.READE) {
			if (Object.prototype.hasOwnProperty.call(DGZHeadCmdBinding.READE, headCmd)) {
				let value = DGZHeadCmdBinding.READE[headCmd]
				if (value && value.pbType != null) {
					let arr: ICmdWriteReadArray = {
						cmd: headCmd,
						binding: value.pbFunc
					}
					readArray.push(arr)
				}
			}
		}
		EventManager.dispatch(AppEvent.SYS_UPDATE_PROTOBUF, 0, readArray)
		EventManager.dispatch(AppEvent.SYS_UPDATE_PROTOBUF, 1, writerArray)
	};

}

