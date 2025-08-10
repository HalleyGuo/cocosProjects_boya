/**
 * Name = PrivateController
 * URL = db://assets/proj/controllers/PrivateController.ts
 * Time = Tue Oct 10 2023 15:20:10 GMT+0800 (中国标准时间)
 * Author = harvyson
 * 控制器
 */

import { ClientInfo } from "../../../../config/ClientInfo";
import { GameTxt } from "../../../../config/GameTxt";
import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../cache/GCache";
import { AppEvent } from "../../config/AppEvent";
import { GConstants } from "../../config/GameConstant";
import { UIID } from "../../config/UIConfig";
import { Encrypt } from "../../framework/crypto/Encrypto";
import { inf_GameSceneType, inf_PrivateRoomData, inf_PrivateRoomInviteBroadcastInfo, inf_PrivateRoomInviteUserInfo, inf_PrivateRoomKickInfo, inf_PrivateRoomMasterInfo, inf_PrivateRoomSearchInfo, inf_PrivateRoomSearchType, inf_PrivateRoomTableConfig, inf_PrivateRoomTableInfo } from "../../framework/InterfaceDefines";
import { EventManager } from "../../framework/manager/EventManager";
import { BaseController } from "../../framework/vc/BaseController";
import { GlobalCmdHead, GlobalCmdHeadPHP } from "../gnet/GlobalCmd";
import { PopupController } from "./PopupController";

export class PrivateController extends BaseController {
    private _searchInfo: inf_PrivateRoomSearchInfo = null;
    private _share_info: object = {};
	private static _instance = null;
    public static getInstance(): PrivateController {
        if (!this._instance || this._instance == null) {
            this._instance = new PrivateController("PrivateController");
        }
        return this._instance;
    }
    
    /** 实例化 */
	constructor(name:string){
		super(name)
	};

    public static init(): PrivateController {
        if (this._instance) {
            this._instance.clear()
        }
        this._instance = null
        PrivateController.getInstance();
        return
    }

    // 语音播放状态
    private _voicePlayStatus = false;

	/** 初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
        //请求私人房配置
        this.addModelListener(AppEvent.NET_REQ_PRIVATE_ROOM_CONFIG, this.reqPrivateRoomConfig)
        //请求私人房配置返回
        this.addModelListener(AppEvent.NET_RESP_PRIVATE_ROOM_CONFIG, this.respPrivateRoomConfig)
        //请求银币场记录列表
        this.addModelListener(AppEvent.NET_REQ_GAME_RECORD_LIST, this.reqGameRecordList)
        //请求银币场记录列表返回
        this.addModelListener(AppEvent.NET_RESP_GAME_RECORD_LIST, this.respGameRecordList)
        //请求私人房约牌记录列表
        this.addModelListener(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_LIST, this.reqPrivateRoomRecordList)
        //请求私人房约牌记录列表返回
        this.addModelListener(AppEvent.NET_RESP_PRIVATE_ROOM_RECORD_LIST, this.respPrivateRoomRecordList)
        //请求私人房约牌记录详情
        this.addModelListener(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_DETAIL, this.reqPrivateRoomRecordDetail)
        //请求私人房约牌记录详情返回
        this.addModelListener(AppEvent.NET_RESP_PRIVATE_ROOM_RECORD_DETAIL, this.respPrivateRoomRecordDetail)

        //请求创建私人房
        this.addModelListener(AppEvent.NET_REQ_CREATE_PRIVATE_ROOM, this.reqCreatePrivateRoom) 
        //请求进入私人房
        this.addModelListener(AppEvent.NET_REQ_ENTER_PRIVATE_ROOM, this.reqEnterPrivateRoom) 
        //请求搜索私人房
        this.addModelListener(AppEvent.NET_REQ_SEARCH_PRIVATE_ROOM, this.reqSearchPrivateRoom)
        //请求搜索私人房返回
        this.addModelListener(AppEvent.NET_RESP_SEARCH_PRIVATE_ROOM, this.respSearchPrivateRoom)
        //广播私人房房间配置
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_CONFIG, this.broadcastPrivateRoomConfig)
        //广播私人房房间信息
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_INFO, this.broadcastPrivateRoomInfo)
        //广播私人房房主信息
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_MASTER_INFO, this.broadcastPrivateRoomMasterInfo)
        //广播私人房踢人
        this.addModelListener(AppEvent.BROADCAST_PRIVATE_ROOM_KICK_USER, this.broadcastPrivateRoomKickUser)
        //通知私人房踢人
        this.addModelListener(AppEvent.NOTIFY_PRIVATE_ROOM_BE_KICK_USER, this.notifyPrivateRoomBeKickUser)


        //请求约牌房邀请(增, 删, 改, 查, 查找key)
        this.addModelListener(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, this.reqPrivateRoomInvite)
        //请求约牌房邀请返回(增, 删, 改, 查, 查找key)
        this.addModelListener(AppEvent.NET_RESP_PRIVATE_ROOM_INVITE, this.respPrivateRoomInvite)
        //请求约牌房邀请(广播)
        this.addModelListener(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE_BROADCAST, this.reqPrivateRoomInviteBroadcast)
        //请求约牌房邀请返回(广播)
        this.addModelListener(AppEvent.NET_RESP_PRIVATE_ROOM_INVITE_BROADCAST, this.respPrivateRoomInviteBroadcast)

        // 监听语音广播
        this.addModelListener(AppEvent.NOTIFY_CHAT_VOICE, this.getChatVoice)
        // 监听语音播放开始
        this.addModelListener(AppEvent.CHAT_VOICE_PLAY_START, this.voicePlayStart)
        // 监听语音播放结束
        this.addModelListener(AppEvent.CHAT_VOICE_PLAY_END, this.voicePlayEnd)
        // 监听语音播放结束
        this.addModelListener(AppEvent.CHAT_VOICE_LIST_EMPTY, this.voiceListEmpty)
        // 重置播放状态
        this.addModelListener(AppEvent.CHAT_VOICE_RESET_PLAY_STATUS, this.resetPlayStatus)
    }
	
    /**
     * 请求私人房配置
     * @param event 
     */
    reqPrivateRoomConfig(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_CONFIG,
            body: {
                // typeList: 
                hall_version: ClientInfo.HallVer,
                cli_ver:  -1,
            },
        }
        this.print("请求私人房配置", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求私人房配置返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respPrivateRoomConfig(event, isSuccess, respData, reqData) {
        this.print("请求私人房配置返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            if (Utils.isNull(respData.data)) {
                return
            }
            let data = respData.data;
            GCache.PrivateData.updatePrivateRoomConfig(data)
            EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_CONFIG);
        }
    }

    reqGameRecordList(){
        let recordListData = GCache.PrivateData.getGameRecordList();
        let reqEndTime = Utils.table_length(recordListData) == 0 ? 0 : recordListData[0]["play_time"];
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_GAME_RECORD_DETAIL,
            body: {
                end_time: reqEndTime,
            },
        }
        this.print("请求银币场记录列表", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
    }

    respGameRecordList(event, isSuccess, respData, reqData) {
        this.print("请求银币场记录列表返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            let recordListData = GCache.PrivateData.getGameRecordList();
            let data = Utils.mergeArray(respData, recordListData).slice(0, GCache.PrivateData.recordMaxLen);
            GCache.PrivateData.updateGameRecordList(data);
            EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_RECORD_LIST);
            // GCache.PrivateData.updateGameRecordList(respData);
        }
    }

    /**
     * 请求私人房约牌记录列表
     * @param event 
     */
    reqPrivateRoomRecordList(event) {
        let recordListData = GCache.PrivateData.getPriveteRecordList();
        let reqEndTime = Utils.table_length(recordListData) == 0 ? 0 : recordListData[0]["end_time"];
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_RECORD_LIST,
            body: {
                end_time: reqEndTime,
            },
        }
        console.log("请求私人房约牌记录列表", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg);
    }

    /**
     * 请求私人房约牌记录列表返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respPrivateRoomRecordList(event, isSuccess, respData, reqData) {
        console.log("请求私人房约牌记录列表返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            let recordListData = GCache.PrivateData.getPriveteRecordList();
            let data = Utils.mergeArray(respData, recordListData).slice(0, GCache.PrivateData.recordMaxLen);
            GCache.PrivateData.updatePrivateRecordList(data);
            EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_RECORD_LIST);
        }
    }

    /**
     * 请求私人房约牌记录详情
     * @param event 
     * @param tableKey 记录标识
     */
    reqPrivateRoomRecordDetail(event, param) {
        this._share_info = param;
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_RECORD_DETAIL,
            body: {
                table_key: param.tableKey,
            },
        }
        this.print("请求私人房约牌记录详情", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求私人房约牌记录详情返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respPrivateRoomRecordDetail(event, isSuccess, respData, reqData) {
        this.print("请求私人房约牌记录详情返回", respData, isSuccess, reqData, this._share_info)
        GCache.WxShareData.updateShareStatus(GConstants.ShareType.Record, 0); // 标记分享数据已经被使用了
        if (isSuccess) {   
            let data = Utils.table_verify(respData);
            GCache.PrivateData.updatePrivatePokerInfo(data);
            if(this._share_info && this._share_info["from"]){
                if (this._share_info["from"] == "hall") {
                    PopupController.getInstance().onOpenView("", UIID.PrivateTableRecordInfoPrefab, null, null);
                } else if (this._share_info["from"] == "game") {
                    PopupController.getInstance().onOpenView("", UIID.PrivateSettlePrefab, null, {});
                }
            }
        }else{
            if(respData.errorType == 8001){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.private_room_record_fail || "error" })
            }else{
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData.errorTips || "error" })
            }
        }
        this._share_info = null;
    }

    /**
     * 请求创建私人房
     * @param event 
     * @param gameId 游戏id
     */
    reqCreatePrivateRoom(event, gameId, param) {
        console.log("请求创建私人房", param);
        if (Utils.isNull(param)) {
            return;
        }

        let data: inf_PrivateRoomData = {
            gameId: 0,
            tableId: 0,
            tableIdLong: 0,
            serverId: 0,
            tableType: 0,
            roomLevel: 0,
            userCount_on: 0,
            userCount_max: 0,
            requireMoney: 0,
            baseChip: 0,
            isCanEscape: false,
            times: 0,
            rounds: 0,
            param: "",
            creator: 0,
        }

        for (const key in param) {
            if (Utils.isNotNull(data[key])) {
                data[key] = param[key];
            }
        }
    
        data.gameId = gameId
        data.tableType = GConstants.PrivateTableType.Score
        data.roomLevel = GCache.PrivateData.getPrivateRoomLevelByTableType(data.tableType);
        data.creator = GCache.User.getUserMid()
        data.param = Encrypt.JsonEncode(param)

        GCache.PrivateData.setLastCreateParam(data.gameId, data.param);
        GCache.PrivateData.setPrivateRoomData(data);
        GCache.SelectGame.checkIntoPrivateRoom(gameId, data, inf_GameSceneType.Private);

        // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.private_create_tips })
    }

    /**
     * 请求进入私人房
     * @param event 
     * @param data 私人房房间数据
     */
    reqEnterPrivateRoom(event, data: inf_PrivateRoomData, scene: inf_GameSceneType) {
        console.log("请求进入私人房", data);
        if (Utils.isNull(data)) {
            return;
        }

        GCache.PrivateData.setPrivateRoomData(data);
        GCache.SelectGame.checkIntoPrivateRoom(data.gameId, data, scene);
    }


    /**
     * 请求搜索私人房
     * @param event 
     * @param tableId 房间号
     */
    reqSearchPrivateRoom(event, data: inf_PrivateRoomSearchInfo) {
        this._searchInfo = data;
        
        let sendMsg = {
			cmd: GlobalCmdHead.SEARCH_PRIVATE_ROOM_REQUEST,
			body: { tableId: data.searchKeyword },
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求搜索私人房返回
     * @param event 
     * @param respData 房间列表
     */
    respSearchPrivateRoom(event, respData: inf_PrivateRoomData[] = null) {

        console.log("分享----请求搜索私人房返回respData=", respData, "--this._searchInfo=", this._searchInfo);
        GCache.WxShareData.updateShareStatus(GConstants.ShareType.Invite,0); // 更新分享数据使用状态
        
        if (!Utils.table_isEmpty(respData)) {
            // 过滤非当前游戏的房间
            let roomData = respData[0]
            if(roomData != null){
                if(Number(roomData.gameId) != ClientInfo.CurrentGameID){
                    // 没有找到当前子游戏的私人房间信息
                    let param = {
                        txt_desc: GameTxt.private_search_room_empty, //正文内容
                        notshowClose: false,
                        alignLeftTop: false,
                        buttonsMap: [{}],
                    }
                    PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
                    return;
                }
            }
        }

        if (this._searchInfo?.searchType == inf_PrivateRoomSearchType.Join) {
            let roomData = null;
            let errorMsg = "";
            if (!Utils.table_isEmpty(respData)) {
                roomData = respData[0]
                roomData.roomLevel = GCache.PrivateData.getPrivateRoomLevelByTableType(roomData.tableType);
                
                if (roomData.userCount_on >= roomData.userCount_max) {
                    errorMsg = GameTxt.private_search_room_full;
                }
            } else {
                errorMsg = GameTxt.private_search_room_empty;
            }
            
            if (!Utils.string_isEmpty(errorMsg)) {
                EventManager.dispatch(AppEvent.UPDATE_SEARCH_PRIVATE_ROOM, null);
                
                let param = {
                    txt_desc: errorMsg,
                    alignLeftTop: false,
                    notshowClose: false,
                    buttonsMap: [{}],
                    title: ""
                }
                PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
            } else {
                EventManager.dispatch(AppEvent.UPDATE_SEARCH_PRIVATE_ROOM, roomData);
            }
        } else if (this._searchInfo?.searchType == inf_PrivateRoomSearchType.Game) {
            if (!Utils.table_isEmpty(respData)) {
                let roomData = respData[0]
                roomData.roomLevel = GCache.PrivateData.getPrivateRoomLevelByTableType(roomData.tableType);
                GCache.PrivateData.setPrivateRoomData(roomData);
            } else {
                // 私人房数据为空强制退出房间
                EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
            }
        } else if (this._searchInfo?.searchType == inf_PrivateRoomSearchType.Invite) {
            console.log("分享----请求搜索私人房返回--------2");
            let roomData = null;
            let errorMsg = "";
            if (!Utils.table_isEmpty(respData)) {
                roomData = respData[0]
                roomData.roomLevel = GCache.PrivateData.getPrivateRoomLevelByTableType(roomData.tableType);
                
                if (roomData.userCount_on >= roomData.userCount_max) {
                    errorMsg = GameTxt.private_search_room_full;
                }
            }
            
            if (!Utils.string_isEmpty(errorMsg)) {
                let param = {
                    txt_desc: errorMsg, //正文内容
                    notshowClose: true,
                    alignLeftTop: false,
                    buttonsMap: [
                        {
                            label: GConstants.BtnConf.Label_Confirm,
                            click: () => {
                                // if (LayerManager.has(UIID.PrivatePrefab) || LayerManager.isLoading(UIID.PrivatePrefab)) {
                                //     EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivatePrefab);
                                // }

                                // 重置私人房
                                EventManager.dispatch(AppEvent.RESET_PRIVATE_ROOM_INVITE);
                            }
                        },
                    ],
                    
                }
                PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
            } else if (Utils.isNull(roomData)) {
                // 重置私人房
                EventManager.dispatch(AppEvent.RESET_PRIVATE_ROOM_INVITE);
            } else {
                this.reqEnterPrivateRoom(AppEvent.NET_REQ_ENTER_PRIVATE_ROOM, roomData, inf_GameSceneType.Hall)
            }
        }
    }

    /**
     * 广播私人房房间配置
     * @param event 
     * @param respData 房间配置
    */
    broadcastPrivateRoomConfig(event, respData: inf_PrivateRoomTableConfig = null) {
        console.log("广播私人房房间配置", respData);
        GCache.PrivateData.setPrivateRoomTalbeConfig(respData);
        
    }
    
    /**
     * 广播私人房房间信息
     * @param event 
     * @param respData 房间信息
    */
    broadcastPrivateRoomInfo(event, respData: inf_PrivateRoomTableInfo = null) {
        console.log("广播私人房房间信息", respData);
        GCache.PrivateData.setPrivateRoomTalbeInfo(respData);

        let roomData = GCache.PrivateData.getPrivateRoomData();

        if (Utils.isNotNull(roomData)) {
            roomData.tableId = respData.tableId;
            roomData.tableIdLong = respData.tableIdLong;
            roomData.isCanEscape = respData.isCanEscape;
        }

        let searchInfo: inf_PrivateRoomSearchInfo = {
            searchType: inf_PrivateRoomSearchType.Game,
            searchKeyword: String(respData.tableId)
        }

        if (roomData && roomData.creator != null && GCache.User.getUserMid() == roomData.creator) {
            let midList =  GCache.PrivateData.getPrivateRoomInviteUserIdList()
            if (!Utils.table_isEmpty(midList)) {
                let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
                let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList(GCache.User.getUserMid())
                if (!Utils.table_isEmpty(midList)) {
                    let info: inf_PrivateRoomInviteBroadcastInfo = {
                        mid: GCache.User.getUserMid(),
                        operate: "start",
                        param: {
                            tableId: respData.tableId,
                        }
                    }
                    this.reqPrivateRoomInviteBroadcast(null, inviteKey, midList, info)
                }

                // 房主创建房间成功，通知其它玩家进入游戏
                let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo()
                if(roomInfo){
                    roomInfo.tableId = respData.tableId;
                    this.reqPrivateRoomInvite(null, inviteKey, "setCom", roomInfo);
                }
            }
        }

        this.reqSearchPrivateRoom(null, searchInfo);

        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_TABLE_INFO, respData);
    }

    /**
     * 广播私人房房主信息
     * @param event 
     * @param respData 房主信息
    */
    broadcastPrivateRoomMasterInfo(event, respData: inf_PrivateRoomMasterInfo = null) {
        console.log("广播私人房房主信息", respData);
        GCache.PrivateData.setPrivateRoomMasterInfo(respData);
        
        if (respData.reconnectFlag == 0) {
            if (respData.userId == GCache.User.getUserMid()) {
                let roomData = GCache.PrivateData.getPrivateRoomData();
                if (roomData.creator != GCache.User.getUserMid()) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "恭喜你成为房主，获得房主权限！" });
                }
            }
        }
        
        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_MASTER_INFO, respData);
    }

    /**
     * 广播私人房踢人
     * @param event 
     * @param respData 踢人信息
    */
    broadcastPrivateRoomKickUser(event, respData: inf_PrivateRoomKickInfo = null) {
        console.log("广播私人房踢人", respData);
        let str = "";
        if (respData.errorcode == 0) {
            let myMid = GCache.User.getUserMid()
            if (respData.sUid == myMid) {
                str = Utils.string_format(GameTxt.private_room_user_kick, respData.tName);
            } else if (respData.tUid == myMid) {
                str = Utils.string_format(GameTxt.private_room_user_be_kick, respData.sName);
            } else {
                str = Utils.string_format(GameTxt.private_room_kick, respData.sName, respData.tName);
            }
        } else {
            if (respData.errorcode == 1) {
                str = GameTxt.private_room_kick_user_exit;
            } else if (respData.errorcode == 2) {
                str = GameTxt.private_room_kick_has_playing;
            } else if (respData.errorcode == 3) {
                str = GameTxt.private_room_kick_is_not_master;
            } else {
                str = GameTxt.private_room_kick_fail;
            }
        }
        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: str });
    }

    /**
     * 通知私人房被提出
     * @param event 
     * @param respData 踢人信息
    */
    notifyPrivateRoomBeKickUser(event, respData: inf_PrivateRoomKickInfo = null) {
        console.log("通知私人房被提出", respData);
        let myMid = GCache.User.getUserMid()
        if (respData.tUid == myMid) {
            let str = Utils.string_format(GameTxt.private_room_user_be_kick, respData.sName);
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: str });
        }
    }


    //////////////////////////////////////////// 私人房邀请 ///////////////////////////////////////
    /**
     * 请求私人房邀请
     * @param event 
     * @param cmd 操作
     */
    reqPrivateRoomInvite(event, key: string, operate: string, data: any = null, param: any = null) {
        let sendMsg = null;

        if (operate == "getRoomInfo") {
            sendMsg = {
                cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                body: {
                    op: operate,
                    joinRoomCode: key,
                    param: data,
                },
            }
        } else if (operate == "clear") {
            sendMsg = {
                cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                body: {
                    op: operate,
                    joinRoomCode: key,
                },
            }
        } else if (operate == "add") {
            let info: inf_PrivateRoomInviteBroadcastInfo = {
                mid: GCache.User.getUserMid(),
                operate: operate,
                param: {},
            }
            let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList()
            if (!Utils.table_isEmpty(midList)) {

                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        param: Encrypt.JsonEncode(data),
                        bc: {
                            content: Encrypt.JsonEncode(info),
                            to: midList,
                        }
                    },
                }
                
            } else {
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        param: Encrypt.JsonEncode(data),
                        bc: {
                            content: Encrypt.JsonEncode(info),
                            to: [GCache.User.getUserMid()],
                        }
                    },
                }
            }
        } else if (operate == "leave") {
            let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList(GCache.User.getUserMid())
            if (!Utils.table_isEmpty(midList)) {
                let info: inf_PrivateRoomInviteBroadcastInfo = {
                    mid: GCache.User.getUserMid(),
                    operate: operate,
                    param: {}
                }
                
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        bc: {
                            content: Encrypt.JsonEncode(info),
                            to: midList,
                        }
                    },
                }
            } else {
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                    },
                }
            }
            
            
        } else if (operate == "kick") {
            let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList()
            if (!Utils.table_isEmpty(midList)) {
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        kickMid: data["param"]["midT"] || 0,
                        bc: {
                            content: Encrypt.JsonEncode(data),
                            to: midList,
                        }
                    },
                }
            } else {
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        kickMid: data["param"]["midT"] || 0,
                    },
                }
            }
        } else if (operate == "setCom") {
            let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList()
            if (!Utils.table_isEmpty(midList)) {
                let info: inf_PrivateRoomInviteBroadcastInfo = {
                    mid: GCache.User.getUserMid(),
                    operate: operate,
                    param: {}
                }
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        param: Encrypt.JsonEncode(data),
                        bc: {
                            content: Encrypt.JsonEncode(info),
                            to: midList,
                        }
                    },
                }
            } else {
                sendMsg = {
                    cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE,
                    body: {
                        op: operate,
                        joinRoomCode: key,
                        param: Encrypt.JsonEncode(data),
                    },
                }

            }
        }
        this.print("请求私人房邀请", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求私人房邀请返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respPrivateRoomInvite(event, isSuccess, respData, reqData) {
        this.print("分享---请求私人房邀请返回", respData, isSuccess, reqData)
        GCache.WxShareData.updateShareStatus(GConstants.ShareType.InviteFast, 0); // 更新分享数据使用状态
        if (isSuccess) {   
            let op = reqData["op"] || "";
            if (op == "getRoomInfo") {
                let data = null;
                if (!Utils.table_isEmpty(respData)) {
                    data = {
                        key: reqData["joinRoomCode"],
                        data: respData,
                        param: reqData["param"],
                    }
                    GCache.PrivateData.updateInviteInfo(data)
                } else {
                    GCache.PrivateData.initPrivateRoomInviteInfo();
                }
                if(ClientInfo.deviceInfo.is_support_private){
                    EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "private", data);
                }
            } else {
                let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey()
                if (inviteKey != reqData["joinRoomCode"]) {
                    console.log("请求私人房邀请返回异常", "joinRoomCode不匹配")
                    return;
                }

                if (op == "add") {
                    if (respData && respData == 1) {
                        let mid = Utils.number_valueOf(reqData["mid"])
                        let param: inf_PrivateRoomInviteUserInfo = Encrypt.JsonDecode(reqData["param"])
                        GCache.PrivateData.addPrivateRoomInviteInfo(mid, param)
                        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE, reqData);
                    }
                } else if (op == "leave") {
                    if (respData && respData == 1) {
                        let mid = Utils.number_valueOf(reqData["mid"])
                        GCache.PrivateData.removePrivateRoomInviteInfo(mid)
                        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE, reqData);
                    }
                } else if (op == "kick") {
              
                } else if (op == "clear") {
                    GCache.PrivateData.clearPrivateRoomInviteInfo();
                } else if (op == "setCom") {
                    
                }
            }
            
        }
    }

    /**
     * 请求私人房邀请广播
     * @param event 
     */
    reqPrivateRoomInviteBroadcast(event, key: string, midList: number[], info: inf_PrivateRoomInviteBroadcastInfo) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_PRIVATE_ROOM_INVITE_BROADCAST,
            body: {
                joinRoomCode: key,
                content: Encrypt.JsonEncode(info),
                to: midList,
            },
        }
        this.print("请求私人房邀请广播", sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    /**
     * 请求私人房邀请广播返回
     * @param event 
     * @param isSuccess 是否成功
     * @param respData 响应数据
     * @param reqData 请求数据
     */
    respPrivateRoomInviteBroadcast(event, isSuccess, respData, reqData) {
        this.print("请求私人房邀请广播返回", respData, isSuccess, reqData)
        if (isSuccess) {   
            // if (Utils.isNull(respData.data)) {
            //     return
            // }
            // let data = respData.data;
            // GCache.PrivateData.updatePrivateRoomInvite(data)
            // EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE_BROADCAST, respData);
        }
    }

    /**
     * 私人房广播推送
     * @param data 
     */
    receivePrivateRoonInviteBroadcast(data) {
        this.print("私人房推送", data)
        
        if (Utils.isNull(data)) {
            return
        }
        let joinRoomCode = data["joinRoomCode"];
        let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey()
        if (inviteKey != joinRoomCode) {
            console.log("私人房广播推送异常", "joinRoomCode不匹配")
            return;
        }

        let roomData = data["room"];
        let content = data["content"];
        let info: inf_PrivateRoomInviteBroadcastInfo = Utils.table_verify(Encrypt.JsonDecode(content));

        EventManager.dispatch(AppEvent.UPDATE_PRIVATE_ROOM_INVITE_BROADCAST, joinRoomCode, roomData, info);
        
        if (info?.operate == "quickMsg" || info?.operate == "emoji") {
            // 通知收到新的聊天消息
            EventManager.dispatch(AppEvent.NOTIFY_PRIVATE_CHATMSG_STATUS, {tag : "receive"});
        }
    }

    /**
     * 私人房语音广播推送
     * @param data 
     */
    getChatVoice(event, data){
        console.log("收到php私人房语音广播推送", data);
        GCache.PrivateData.setPrivateRoomChatVoiceList(data);
        EventManager.dispatch(AppEvent.NOTIFY_PRIVATE_CHATMSG_STATUS, {tag : "receive"});
        // EventManager.dispatch(AppEvent.UPDATE_CHAT_VOICE);
        if(!this._voicePlayStatus){
            this.dealVoiceList();
        }
    }

    // 处理语音队列
    dealVoiceList(){
        let voice = GCache.PrivateData.shiftPrivateRoomChatVoiceList();
        if(voice){
            console.log('录音voice', voice.mid == GCache.User.getUserMid())
            this.voicePlayStart(null, voice)
        }else{
            console.log('全部语音播放完毕');
            // 全部语音播放完毕
            EventManager.dispatch(AppEvent.CHAT_VOICE_LIST_EMPTY);
        }
    }

    // 开始播放语音
    voicePlayStart(event, voice){
        console.log('开始播放语音', voice);
        this._voicePlayStatus = true;
        if(voice){
            console.log('开始播放语音11111', voice);
            EventManager.dispatch(AppEvent.CHAT_VOICE_PLAY_START_NEW, voice);
        }
        
    }

    // 停止了播放
    stopPlayVoice(){
        this._voicePlayStatus = false;
    }

    // 单条语音播放完毕，继续播放下一条
    voicePlayEnd(){
        this.dealVoiceList();
    }

    // 全部语音播放完成
    voiceListEmpty(){
        this._voicePlayStatus = false;
        GCache.PrivateData.clearPrivateRoomChatVoiceList();
        console.log('语音   全部语音播放完成', this._voicePlayStatus);
    }

    // 重设播放状态
    resetPlayStatus(){
        this.voiceListEmpty();
        GCache.PrivateData.clearChatHistoryData();
        console.log('语音   重设播放状态', this._voicePlayStatus);
    }
}

