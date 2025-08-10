/**
 * Name = AppControler
 * URL = db://assets/proj/AppControler.ts
 * Time = Fri Apr 29 2022 14:08:39 GMT+0800 (中国标准时间)
 * Author = xueya
 * app游戏控制器
 */
import { screen, view } from "cc";
import { ClientInfo } from "../../../../config/ClientInfo";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { ReportConfig } from "../../config/ReportConfig";
import { UIID } from "../../config/UIConfig";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { PopupController } from "./PopupController";


export class AppControler extends BaseController {

	private static _instance = null;
	
	private _topBarRect = {};
	
	public static getInstance(): AppControler {
		if (!this._instance || this._instance == null) {
			this._instance = new AppControler("AppControler");
		}
		return this._instance;
	}
	public static init(): AppControler {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		AppControler.getInstance()
		return
    }

	/**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        //程序生命周期
        this.addModelListener(AppEvent.UPDATE_USER_PROPERTY, this.onUpdateProperty)
        this.addModelListener(AppEvent.REPORT_CLICK_EVENT, this.reportClick)
	}

    /**
     * 显示toast信息
     */
    public showToast(content: string, timeOut: number = 0, isDebug: boolean = false){
		if(isDebug && ClientInfo.DEBUG == false){
			return;
		}
        if(content && content.length > 0){
			let param = {content: content}
			if(timeOut != 0){
				param["timeOut"] = timeOut;
			}
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, param)
        }
    }

	// 更新微信登录按钮
	public updateWxLoginBtn(visible,needReset: boolean = false){
		if(Platform.isWXPlatform()){
			if(visible == true){
				if (GCache.User.isLoginSuccesed() == true) {
					console.log("微信登录按钮---已登录")
					return;
				}
			}
			Platform.updateWxAuthSettingButtonVisible(visible,needReset);
		}
	}

	/**
	 * 显示通用弹窗
	 * @param param 
	 */
	public showCommonDialog(param){
		if(param == null){
			return;
		}
		// let param = {
		// 	txt_desc: "你现在正在组队房间，是否要离开？",
		// 	alignLeftTop: false,
		// 	notshowClose: true,
		// 	buttonsMap: [
		// 		{
		// 			label: GConstants.BtnConf.Label_Confirm,
		// 			click: () => {
		// 				let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
		// 				EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
		// 				this.node.destroy();
		// 			}
		// 		},
		// 		{
		// 			label: GConstants.BtnConf.Label_Cancel,
		// 			click: () => {
		// 			}
		// 		},
		// 	],
		// 	title: ""
		// }
		PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
	}
	
	// 刷新资产
	public refreshProperty(){
		let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GET_USERINFO,
            body: {
				cid: GCache.User.getUserCid(),
				mid: GCache.User.getUserMid(),
				fields: "money,silver"
			},
       }
       EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
	}

	// 更新资产
	protected onUpdateProperty(event, isSucc, data){
		if(isSucc && data && data["money"]){			 
			let cur_money = GCache.User.getUserMoneyByID(GConstants.PropertyType.SILVER_COIN)
			if(data["money"] != cur_money){
				GCache.User.updateUserMoneyByID(0, data["money"]);
			}
			// 设置用户破产下限
			GCache.User.setDataBrokenMoney(data["broken_money"]);
		}
	}

	/**
	 * 获取顶部工具类的位置信息
	 * @returns 
	 */
	public getTopBarRect(orientation:string = null){
		if( Platform.SystemInfo == null){
            return;
        }

		orientation = orientation || Platform.orientation
		if (!orientation){
			return
		}
		
		if (this._topBarRect[orientation]){
			// console.log("工具栏---读取缓存info", orientation, this._topBarRect)
			return this._topBarRect[orientation]
		}
		
        // 当前的屏幕大小px
		let windowHeight = Platform.windowHeight;
		let windowWidth = Platform.windowWidth;
		if (orientation == "portrait"){
			if (windowHeight < windowWidth){
				[windowHeight, windowWidth] = [windowWidth, windowHeight]
			}
		}else{
			if (windowHeight > windowWidth){
				[windowHeight, windowWidth] = [windowWidth, windowHeight]
			}
		}
		
		// 工具栏位置信息
		let rect = Platform.getTopMenuRect() 
		// console.log("工具栏---rect", rect)

		let ratio = screen.devicePixelRatio
		let scaleX = view.getScaleX()
		let scaleY = view.getScaleY()
		let info = { 
			top: rect.top * ratio / scaleY,
			right: (windowWidth - rect.left) * ratio / scaleX,
			width: rect.width * ratio / scaleX,
			height: rect.height * ratio / scaleY,
		}
		this._topBarRect[orientation] = info
		// console.log("工具栏---info", orientation, info, windowHeight,windowWidth,ratio,scaleX,scaleY)
		// if(info.top <= 40){
		// 	return info
		// }
		return info
	}

	/**点击事件上报 */
	public reportClick(event,param:{eventID: string, body?:{}, isFouce?: boolean }){
		this.reportClickEvent(param.eventID, param.body, param.isFouce)
	}
	
	/**
	 * 点击事件上报
	 * @param eventID :事件id定义ReportConfig
	 * @param body 上报信息
	 * @param isFouce  是否立即上报
	 */
	public reportClickEvent(eventID: string, body = {}, isFouce: boolean = false){
		if(eventID && ReportConfig[eventID]){
			EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig[eventID], body: body, isFouce: isFouce});
		}
	}

    /**
     * 显示toast信息
     */
    public hideToast(){
            EventManager.dispatch(AppEvent.SYS_CLOSE_TOAST_TIP)
    }
}