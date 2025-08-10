/**
 * Name = GameController
 * URL = db://assets/proj/GameController.ts
 * Time = Fri Apr 29 2022 14:08:39 GMT+0800 (中国标准时间)
 * Author = xueya
 * 游戏控制器
 */
import { Size, screen } from "cc";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { GameListUIConfig, UIConfigData, UIID } from "../../config/UIConfig";
import { LayerManager } from "../../framework/layer/LayerManager";
import { EventManager } from "../../framework/manager/EventManager";
import { PkgLoaderManager } from "../../framework/manager/PkgLoaderManager";
import { BaseController } from "../../framework/vc/BaseController";
import { Platform } from "../../platform/Platform";
import { GlobalCmdBinding, GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { GPBWriteAndRead } from "../gnet/GPBWriteAndRead";
import { PopupController } from "./PopupController";


export class GameController extends BaseController {
	//上报游戏版本记录
	_reportGameVerRecord = {};

	private static _instance = null;
	public static getInstance(): GameController {
		if (!this._instance || this._instance == null) {
			this._instance = new GameController("GameController");
		}
		return this._instance;
	}
	public static init(): GameController {
		if (this._instance) {
			this._instance.clear()
		}
		this._instance = null
		GameController.getInstance()
		return
	}
	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//显示游戏场景
		this.addModelListener(AppEvent.GAME_GOTO_SHOW, this.showGame)
		//退出游戏场景
		this.addModelListener(AppEvent.GAME_GOTO_EXIT, this.exitGame)
		//请求玩家玩某个游戏的信息
		this.addModelListener(AppEvent.NET_REQ_GAME_PLAY_INFO, this.reqGamePlayInfo);
		//玩家玩某个游戏的信息返回
		this.addModelListener(AppEvent.NET_RECEIVE_GAME_PLAY_INFO, this.respGamePlayInfo);

		//请求上报子游戏版本号
		this.addModelListener(AppEvent.NET_REQ_REPORT_GAME_VERSION, this.reqReportGameVer)
		/**截屏保存到相册 */
		this.addModelListener(AppEvent.VIEW_SCREENSHOT_TO_ALBUM, this.screenshotToAlbum);
	}
	
	//显示游戏界面
	showGame(event) {
		//此处要判断用户是否登录成功
		if (GCache.User.isLoginSuccesed()) {
			let gameId = GCache.SelectGame.intoGameData.GameID;
			let uiConfig = GameListUIConfig[gameId];
			console.warn("socket----是否正在加载:", LayerManager.has(uiConfig.gameUI),LayerManager.isLoading(uiConfig.gameUI))
			if (!LayerManager.has(uiConfig.gameUI) && !LayerManager.isLoading(uiConfig.gameUI)) {
				//关闭网络加载
				EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
				//初始化绑定绑定映射
				EventManager.dispatch(AppEvent.SYS_UPDATE_CMDMAPPING);
				GPBWriteAndRead.Write.initCommonCmd(GlobalCmdBinding, true);
				GPBWriteAndRead.Read.initCommonCmd(GlobalCmdBinding, true);
				if(PkgLoaderManager.getInstance().isLoaded(uiConfig.pkg)){
					this._jumpToGameScene(uiConfig)
				}else{
					EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, uiConfig.pkg, () => {
						this._jumpToGameScene(uiConfig)
					})
				}
			} else {
				this.print("游戏场景已存在，强制刷新===>")
				EventManager.dispatch(AppEvent.ROOM_VIEW_ONLOAD);
			}
		} else {
			//正在登录中
			if (GCache.User.isLogining()) {
				return
			}
			//重新登录
			LayerManager.clear(null);

			EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN,null,true)
		}
	}

	/**
	 * 进入游戏场景
	 * @returns 
	 */
	private _jumpToGameScene(uiConfig) {
		if (GCache.User.isLoginSuccesed() == false) {
			//重新登录
			LayerManager.clear(null);
			EventManager.dispatch(AppEvent.NET_GOTO_START_LOGIN,null,true);
			return;
		}
		if (LayerManager.has(uiConfig.gameUI) || LayerManager.isLoading(uiConfig.gameUI) == true) {
			return;
		}

		let cur_orientation = Platform.orientation
		// Platform.setDeviceOrientation("landscape", ()=>{
		// 	this.addSchedulerOnce(0, ()=>{
				this.print("游戏屏幕切换为横屏", cur_orientation, Platform.orientation)
				GCache.User.updateIsRoom(true, cur_orientation == Platform.orientation);
				if (LayerManager.has(uiConfig.gameUI) || LayerManager.isLoading(uiConfig.gameUI) == true) {
					return;
				}
				LayerManager.clearOther(UIConfigData[uiConfig.gameUI].layer);
				LayerManager.clear(UIConfigData[uiConfig.gameUI].layer);
				this.print("打开游戏场景===>")
				//通知:sys周期变化
				EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.Game_Will_Open);
				PopupController.getInstance().onOpenView("",uiConfig.gameUI, {ignoreRelease: true}, {
					onAdded: function () {
						//通知:主场景更换
						EventManager.dispatch(AppEvent.VIEW_UI_MAIN_UPDATE, uiConfig.gameUI);
						//通知:sys周期变化
						EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.Game_Opened);
					},
					onRemoved: function () {
						//通知:sys周期变化
						EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.Game_Closed);
					}
				})
		// 	})
		// })
	}

	//关闭游戏界面
	exitGame() {
		if (LayerManager.has(UIID.GameScenePrefab) || LayerManager.isLoading(UIID.GameScenePrefab)) {
			// LayerManager.clear(null, true);
			//初始化绑定绑定映射
			// EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, GConstants.PkgLoaderTaskList.Hall, () => {
			// 	if (GCache.User.isLoginSuccesed() == false) {
			// 		return;
			// 	}
				EventManager.dispatch(AppEvent.HALL_GOTO_SHOW, true);
			// })
		}
	}
	//请求上报子游戏版本号
	reqReportGameVer(event, gameID) {
		gameID = Utils.number_valueOf(gameID, null)
		if (Utils.isNull(gameID)) {
			return
		}
		if (!Utils.isNull(this._reportGameVerRecord[gameID])) {
			//每一个游戏只上报一次
			return
		}
		let ver = Utils.number_valueOf(GCache.SelectGame.getGameVersionByGameID(gameID), null)
		if (Utils.isNull(ver)) {
			return
		}
		let param = {
			gid: gameID,
			gameVer: ver
		};
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_REPORT_GAME_VERSION,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)

		this._reportGameVerRecord[gameID] = Utils.number_valueOf(this._reportGameVerRecord[gameID], 0) + 1
	}
	//请求php获取用户某个游戏的信息
	reqGamePlayInfo(event, gameID: Number) {
		gameID = Utils.number_valueOf(gameID, null);
		if (Utils.isNull(gameID)) {
			return
		}
		let param = {
			game_id: gameID,
		};
		let sendMsg = {
			cmd: GlobalCmdHeadPHP.PHP_GAME_PLAY_INFO,
			body: param,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
	}
	//php获取用户某个游戏的信息
	respGamePlayInfo(event, isSuccess, respData, reqData) {
		console.log("php获取用户某个游戏的信息返回", isSuccess, respData, reqData)
		if (isSuccess == false) {
			return;
		}
		let result = GCache.User.syncGamePlayRecord(respData["game_id"], respData);
		if (result != null) {
			//玩局记录有更新
			EventManager.dispatch(AppEvent.USER_UPDATE_GAMERECORD, result);
		}
	}

	/**
	 * 获取当前屏幕的大小
	 * @returns 
	 */
	_getSize(){
		let size = new Size();
		if(Platform.windowWidth && Platform.windowHeight){
			let ratio = screen.devicePixelRatio
			size = new Size();
			size.width = Platform.windowWidth*ratio;
			size.height = Platform.windowHeight*ratio;
		}else{
			size.width = screen.windowSize.width;
			size.height =screen.windowSize.height;
		}
		return size;		
	}
	
	/**
	 * 截屏保存到相册
	 */
	screenshotToAlbum(event, param){
		param = Utils.table_verify(param)
		if (Platform.isWXPlatform() && window["canvas"]?.toTempFilePath){
			let size = this._getSize();
			let width = size.width
			let height = size.height
			Platform.saveToAlbum({
				x: param["x"] == null? 0 : param["x"],
				y: param["y"] == null? 0 : param["y"],
				width: param["width"] == null? width : param["width"],
				height: param["height"] == null? height : param["height"],
				destWidth: param["destWidth"] == null? width : param["destWidth"],
				destHeight: param["destHeight"] == null? height : param["destHeight"],
				successCallBack : (path)=>{
					EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "已保存到相册" });
				},
			})
		}
	}
}

