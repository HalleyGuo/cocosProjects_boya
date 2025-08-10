
import { Button, EventTouch, Label, Layout, Node, NodeEventType, RichText, Sprite, UITransform, Vec3, Widget, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { UIID } from '../../base/config/UIConfig';
import { inf_GameSceneType, inf_PrivateRoomInviteBroadcastInfo, inf_PrivateRoomInviteUserInfo, inf_PrivateRoomSearchInfo, inf_PrivateRoomSearchType } from '../../base/framework/InterfaceDefines';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { AudioManager } from '../../base/framework/manager/AudioManager';
import { EventManager } from '../../base/framework/manager/EventManager';
import { JumpHelper } from '../../base/framework/manager/JumpHelper';
import { PkgLoaderManager } from '../../base/framework/manager/PkgLoaderManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PrivateChatCtr } from '../../base/framework/vc/PrivateChatCtr';
import { PrivateChatVoiceCtr } from '../../base/framework/vc/PrivateChatVoiceCtr';
import { nodeHeadPrefabCtr } from '../../base/framework/vc/nodeHeadPrefabCtr';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { NodeCreateViewCtr } from './NodeCreateViewCtr';
import { NodeHeadChatPrefabCtr } from './NodeHeadChatPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = PrivatePrefabCtr
 * URL = db://assets/package/private/scripts/PrivatePrefabCtr.ts
 * Time = Tue Oct 10 2023 14:22:36 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onInitModuleEvent-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */
 
@ccclass('PrivatePrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/private/PrivatePrefabCtr')
export class PrivatePrefabCtr extends BaseComponent {
    
    /** 右节点布局 */
    @property({ tooltip: "右节点布局", type: Widget })
    private widgetRight: Widget | null = null;

    /** 中间节点布局 */
    @property({ tooltip: "中间节点布局", type: Widget })
    private widgetCenter: Widget | null = null;

    /** 用户界面 */
    @property({ tooltip: "用户界面", type: Node })
    private nodeUserListView: Node | null = null;
    
    /** 创建界面 */
    @property({ tooltip: "创建界面", type: NodeCreateViewCtr })
    private nodeCreateView: NodeCreateViewCtr | null = null;

    /** 用户界面标题 */
    @property({ tooltip: "用户界面标题", type: Node })
    private nodeUserTitle: Node | null = null;
    
    /** 创建按钮 */
    @property({ tooltip: "创建按钮", type: Button })
    private btnCreate: Button | null = null;

    @property({ tooltip: "语音节点", type: Node })
    private node_voice: Node | null = null;

    @property({ tooltip: "最新的聊天信息", type: RichText })
    private chatHistoryLbl1: RichText | null = null;
    @property({ tooltip: "最新的聊天信息", type: RichText })
    private chatHistoryLbl2: RichText | null = null;
    @property({ tooltip: "最新的聊天信息", type: RichText })
    private chatHistoryLbl3: RichText | null = null;

    @property({ tooltip: "推荐活动节点", type: Node })
    private activityNode: Node | null = null;

    @property({ tooltip: "", type: Node })
	private actBtnLayout: Node | null = null;

	@property({ tooltip: "", type: Node })
	private actBtnItem: Node | null = null;

    /** 当前选择tab */
    private _curSeletedTab: string = "";

    /** 当前数据 */
    private _dataUserInfo: inf_PrivateRoomInviteUserInfo[] = null;

    /** 当前数据 */
    private _dataStartInfo: inf_PrivateRoomSearchInfo = null;

    /** 当前房主 */
    private _curMaster: number = 0;

    // 加载成功回调
	private _loadedCallBack = {};

    // 语音播放状态
    private _voicePlayStatus = false;
    // 语音播放定时器句柄
    private _voicePlayTimer = null;
    // 音效开关
    private _switchEffect = -1;   // -1:未获取  0：关闭  1：开启
    private _switchMusic = -1;

    // private _initParams = false;

    chatHistoryTxts: string[][] = [];


    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_PRIVATE_ROOM_CONFIG]: "onUpdatePrivateRoomConfig",
        [AppEvent.RESET_PRIVATE_ROOM_INVITE]: "onResetPrivateRoomInvite",
        [AppEvent.UPDATE_PRIVATE_ROOM_INVITE]: "onUpdatePrivateRoomInvite",
        [AppEvent.UPDATE_PRIVATE_ROOM_INVITE_BROADCAST]: "onUpdatePrivateRoomInviteBroadcast",
        [AppEvent.UPDATE_PRIVATE_ROOM_INVITE_PARAM]: "onUpdatePrivateRoomInviteParam",
        [AppEvent.CHAT_VOICE_PLAY_START]: "playChatVoice",
        [AppEvent.CHAT_VOICE_PLAY_START_NEW]: "playChatVoice",
        [AppEvent.CHAT_VOICE_LIST_EMPTY]: "playChatVoiceEnd",
        [AppEvent.NOTIFY_CHAT_VOICE]: "onUpdateVoiceData",
        [AppEvent.USER_UPDATE_INFO]: "onUpdateUserInfo",
        // [AppEvent.NOTIFY_PRIVATE_CHATMSG_STATUS]: "onUpdatePrivateChatRed",
        [AppEvent.APP_CLICK_RECORD_VEDIO]: "onClickRecordVedio",
        [AppEvent.NET_CMD_RESP_ACT_ENTER]: "initActBtn",
        [AppEvent.NOTIFY_UPDATE_RED_DOT]: "updateActBtnByID",
    }

    onLoad() {
        let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._loadedCallBack = param["callBack"] || {};
			}
		}
        // 注册方法获取当前的用户信息
        this.node_voice.getComponent(PrivateChatCtr).onSetGetPlayerFunc(()=>{
            return GCache.PrivateData.getPrivateRoomInviteUserIdList()
        })

        this.node.on(NodeEventType.SIZE_CHANGED, this.onSizeChanged, this)
        this.nodeCreateView.node.on(NodeEventType.SIZE_CHANGED, this.onScrollContentSizeChanged, this)

        this.initView();
        // this.initActBtn()
        this.updateView();
        AppControler.getInstance().refreshProperty(); // 刷新资产
        // 清空聊天记录以及播放状态
        EventManager.dispatch(AppEvent.CHAT_VOICE_RESET_PLAY_STATUS);
        // 储存自己的信息
        GCache.PrivateData.setChatHistoryUserData({
            mid: GCache.User.getUserMid(),
            nick: GCache.User.getUserName(),
            icon: GCache.User.getUserHeadArray()['s'],
            sex: GCache.User.getUserSex(),
        });

        this.checkParam(null);
    };

    private _checkCallBack(){
        this.scheduleOnce(()=>{
            if(this._loadedCallBack && this._loadedCallBack["eventId"] && this._loadedCallBack["tag"]){
                EventManager.dispatch(this._loadedCallBack["eventId"], this._loadedCallBack["tag"]);
                this._loadedCallBack = null;
            }
        },0)
	}

    start() {
        AppControler.getInstance().reportClickEvent("hall_9")
        this.closeHallFriendList();
        this._checkCallBack();
        // GCache.Activity.bundAcvitity({parent: this.node, act_id:GConstants.RedDotConf.ActivityAppointment, act_node: this.activityNode, 
        //     uuid: UIID.AppointmentPrefab, clickId:"active_appointment_5"})
    };

    onEnable(): void {
        console.log("PrivatePrefabCtr.onEnable");
        //修改大厅toolbar按钮
        // EventManager.dispatch(AppEvent.UPDATE_TOOLBAR, {isShow : true, items : ["coin", "history", "rule"]});
        // this.updateView();
    }

    // // dirty的写法：由于大厅逻辑丢失调用路径，需要加入中间层逻辑恢复调用路径
    // onSetParams() {
    //     let params = this.params;
    //     console.log("PrivatePrefabCtr.onSetParams", params);
    //     let showType = params["showType"];
        
    //     if (showType == "room") {
    //         this.checkParam(null)
    //     } else if (showType == "share") {

    //     } else if (showType == "login") {
            
    //     } else if (showType == "click") {
    //         // if (!this._initParams) {
    //             this.checkParam(null)
    //         // }
    //     } else if (showType == "jump") {
    //         this.checkParam(params["showData"])
    //     }
    //     this._initParams = true;
    // }

    onSizeChanged(){
        this.node.walk(()=>{

        },(node)=>{
            node.getComponent(Widget)?.updateAlignment()
        })
        this.onScrollContentSizeChanged()
    }

    onScrollContentSizeChanged(){
        // let viewHeight = this.getComponent(UITransform).height
        // let centerHeight = 0
        // let trans = this.nodeCreateView.node.getComponent(UITransform)
        // let scrollHeight = Math.min(viewHeight - centerHeight - 166 - 20, trans.height)
        let rightTop = 90
        this.widgetRight.top = rightTop

        // this.widgetCenter.top = (rightTop - centerHeight) / 2
    }

    onClickToolBtn(btnName){
        if ("history" == btnName){
            this.onClickRecord(null)
        }
    }

    closeHallFriendList(){
        EventManager.dispatch(AppEvent.CLOSE_HALL_FRIEND_LIST);
    }
    
    checkParam(param: any) {
        console.log("checkParam", param)
        // if (param && Utils.isNotNull(param["key"])) { 
            let invite_key = GCache.PrivateData.getPrivateRoomInviteInfoKeyHall();
            let data = GCache.PrivateData.getPrivateRoomInviteUserList();
            console.log("checkParam---data=", data)
            let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo();
            if(roomInfo && roomInfo?.param){
                this.nodeCreateView.updateViewByParam(roomInfo?.param)
            }

            let userInfo = GCache.PrivateData.getPrivateRoomInviteInfo(GCache.User.getUserMid());
            if (Utils.isNotNull(roomInfo) && roomInfo.tableId > 0) {
                console.log("checkParam", "房间已经开始游戏")
                // 房间已经开始则直接进入房间
                this.updateViewUserList()
                
                let tableId = String(roomInfo.tableId)
                let searchInfo: inf_PrivateRoomSearchInfo = {
                    searchType: inf_PrivateRoomSearchType.Invite,
                    searchKeyword: tableId,
                    searchParam: invite_key,
                }
                EventManager.dispatch(AppEvent.NET_REQ_SEARCH_PRIVATE_ROOM, searchInfo);
            } else if (Utils.isNotNull(userInfo)) {
                console.log("checkParam", "玩家在房间中")
                // 已在房间内刷新界面
                this.updateViewUserList()
            } else if (data.length >= 1 && data.length < 4) {
                console.log("checkParam", "玩家加入房间")
                // 未在房间内加入房间
                this.addRoom();
            } else {
                console.log("checkParam", "玩家新建房间")
                // 新建房间并加入
                GCache.PrivateData.initPrivateRoomInviteInfo();
                this.addRoom();
            }

            // // 储存聊天记录用户的信息
            // let midList  = GCache.PrivateData.getPrivateRoomUserList();
            // console.log('聊天记录 midList', midList);
            // for (let midKey in midList) {
            //     let _user = midList[midKey]["userInfo"];
            //     GCache.PrivateData.setChatHistoryUserData({
            //         mid: _user["mid"],
            //         nick: _user["nick"],
            //         icon: _user["avatar"]
            //     });
            // }
        // } else {
        //     console.log("checkParam", "玩家新建房间")
        //     // 新建房间并加入
        //     GCache.PrivateData.initPrivateRoomInviteInfo();
        //     this.addRoom();
        // }
    }

    private addRoom() {
        let info: inf_PrivateRoomInviteUserInfo = {
            time: Utils.time(),
            userInfo: {
                mid: GCache.User.getUserMid(),
                nick: GCache.User.getUserName(),
                sex: GCache.User.getUserSex(),
                avatar: GCache.User.getUserHeadArray().s,
                platform: "miniGame",
            },
        }
        let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
        EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "add", info)
    }

    /**
	 * 校验用户头像信息
	 * @param gameUserInfo 
	 */
	checkUserAvatarInfo(userInfo){
		if(userInfo != null){
			if(userInfo?.platform == "miniGame"){
				// 小游戏用户
			}else{
				// app用户，用户头像清空，使用默认头像
				userInfo.avatar = "";
			}
		}
		return userInfo;
	}

    // private _checkCallBack(){
    //     this.scheduleOnce(()=>{
    //         if(this._loadedCallBack && this._loadedCallBack["eventId"] && this._loadedCallBack["tag"]){
    //             EventManager.dispatch(this._loadedCallBack["eventId"], this._loadedCallBack["tag"]);
    //             this._loadedCallBack = null;
    //         }
    //     },0)
	// }

    /** 初始化界面 */
    initView() {
        // this.updateContentViewPos();

        let playerNum = ClientInfo.PlayerNum;
        this.nodeUserListView.children.forEach((value, index, array) => {
            value.active = index < playerNum;
        });

        let col = 4;
        if (playerNum <= 4) {
            this.nodeUserTitle.position = new Vec3(0, 168, 0);
            this.btnCreate.node.position = new Vec3(0, -150, 0);
        } else {
            this.nodeUserTitle.position = new Vec3(0, 208, 0);
            this.btnCreate.node.position = new Vec3(0, -200, 0);
            col = 3;
        }
        let width = this.nodeUserListView.children[0].getComponent(UITransform).width * col;
        let space = this.nodeUserListView.getComponent(Layout).spacingX * (col - 1);
        this.nodeUserListView.getComponent(UITransform).width = width + space;
    };

    // updateContentViewPos() {
    //     this.widgetCenter.updateAlignment();
    //     let transformRoot = this.node.getComponent(UITransform)
    //     let transformCenter = this.widgetCenter.node.getComponent(UITransform);

    //     let width = (transformRoot.width + transformCenter.width) / 2;
    //     this.widgetLeft.right = width
    //     this.widgetRight.left = width
    //     this.widgetLeft.updateAlignment();
    //     this.widgetRight.updateAlignment();
    // }

    // initActBtn(){
	// 	let data = GCache.Activity.hallActEnterCfg?.private || []
	// 	let children = this.actBtnLayout.children
	// 	for (let i = data.length; i < children.length; i++) {
	// 		children[i].destroy()
	// 	}

	// 	data.forEach((itemData,index)=>{
	// 	    let btnNode = children[index]
	// 		if (!btnNode){
	// 			btnNode = instantiate(this.actBtnItem)
	// 			btnNode.active = true
	// 			this.actBtnLayout.addChild(btnNode)
	// 		}
	// 		btnNode.getChildByName("icon").getComponent(SpriteLoad).setRemoteUrl(itemData.img)
	// 		btnNode.getChildByName("dot").active = itemData.status == 1
	// 		btnNode["actID"] = GConstants.ActivityIDMap[itemData?.act_id]

	// 		let btn = btnNode.getComponent(Button)
	// 		let handler = new EventHandler();
	// 		handler.target = this.node;
	// 		handler.component = 'PrivatePrefabCtr';
	// 		handler.handler = 'onClickActButton';
	// 		handler.customEventData = "" + itemData.act_id;
	// 		btn.clickEvents = [handler];
	// 	})
	// }

	// updateActBtnByID(event, actID:string, hasRed:number, isRemove){
	// 	let children = this.actBtnLayout.children
	// 	for (let i = 0; i < children.length; i++) {
	// 	    if (actID == children[i]["actID"]){
	// 			if (isRemove){
	// 				children[i].destroy()
	// 				return
	// 			}
	// 			children[i].getChildByName("dot").active = hasRed == 1
    //             break
	// 		}
	// 	}
	// }

	onClickActButton(event:EventTouch, actID){
		let idx = this.actBtnLayout.children.indexOf(event.target);
		AppControler.getInstance().reportClickEvent("hall_gameSelect_actBtn_"+ (idx + 1))
		JumpHelper.getInstance().jumpToViewByActID(actID)
	}

    /** 更新界面 */
    updateView() {
        this.updateViewTab();
    };

    updateViewTab() {
        let data = GCache.PrivateData.getPrivateRoomGameList();

        if (Utils.table_isEmpty(data)) {
            return;
        }

        this.updateViewCreate(data[0].gameKey)
    }
    
    updateViewCreate(gameKey: string) { 
        let gameId = Utils.number_valueOf(gameKey);
        let config = GCache.PrivateData.getPrivateRoomConfigByGameId(gameId);
        console.log("updateViewCreate", config);
        this.nodeCreateView.updateView(gameId, config);

        let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo();
        this.nodeCreateView.updateViewByParam(roomInfo?.param)
    
        this._curSeletedTab = gameKey;
    }

    updateViewUserList() {
        let data = GCache.PrivateData.getPrivateRoomInviteUserList();
        console.log("私人房---updateViewUserList", data);
        this._dataUserInfo = data;
        let isMaster = false;
        if (!Utils.table_isEmpty(data)) {
            isMaster = GCache.User.getUserMid() == data[0].userInfo.mid
        }

        this.btnCreate.enabled = isMaster;
        this.btnCreate.node.getComponent(Sprite).grayscale = !isMaster;

        this.nodeUserListView.children.forEach((value, index, array) => {
            let node = this.nodeUserListView.getChildByName('user'+(index + 1))
            if (Utils.isNotNull(data[index])) {
                let nodeHead = node.getChildByName("nodeHeadPrefab");
                let nodeHeadPrefab = nodeHead.getComponent(nodeHeadPrefabCtr)
                data[index].userInfo = this.checkUserAvatarInfo(data[index].userInfo)
                if(Utils.string_isEmpty(data[index].userInfo.avatar)){
                    // 使用本地图片
                    nodeHeadPrefab.updateHeadIcon({
                        type: 0, // 本地图片
                        bundle: data[index].userInfo.sex == 2 ? GameRes.Picture_UserBigHead_girl.bundle : GameRes.Picture_UserBigHead_boy.bundle,
                        path: data[index].userInfo.sex == 2 ? GameRes.Picture_UserBigHead_girl.path : GameRes.Picture_UserBigHead_boy.path
                    })
                } else {
                    // 使用网络图片
                    nodeHeadPrefab.updateHeadIcon({
                        type: 1, // 远程图片
                        url: data[index].userInfo.avatar,
                    }); // 更新头像
                }

                let tick = nodeHead.getChildByName("kick")
                if (tick) {
                    tick.active = isMaster && data[index].userInfo.mid != GCache.User.getUserMid()
                } 
                
                nodeHead.active = true;
                node.getChildByName("nodeSeat").active = false;

                let name = node.getChildByName("nameView");
                name.getChildByName("name").getComponent(Label).string = Utils.string_subString(data[index].userInfo.nick, 4);
                name.getComponent(Button).enabled = false;
            
                let vedio = nodeHead.getChildByName("PrivateChatVoicePrefab")
                if(vedio.getComponent(PrivateChatVoiceCtr)){
                    vedio.getComponent(PrivateChatVoiceCtr).setUserMid( data[index].userInfo.mid );
                }
                else{
                    console.log("vedio is null")
                }
                // 设置头像的聊天节点mid
                let nodeHeadChat = nodeHead.getChildByName("NodeHeadChatPrefab")
                if(nodeHeadChat.getComponent(NodeHeadChatPrefabCtr)){
                    nodeHeadChat.getComponent(NodeHeadChatPrefabCtr).setUserMid( data[index].userInfo.mid );
                }
                else{
                    console.log("nodeHeadChat is null")
                }
            } else {
                node.getChildByName("nodeHeadPrefab").active = false;
                node.getChildByName("nodeSeat").active = true;
                let name = node.getChildByName("nameView");
                name.getChildByName("name").getComponent(Label).string = "邀好友玩";
                name.getComponent(Button).enabled = true;
            }
        })

        let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo();
        this.nodeCreateView.updateViewByParam(roomInfo?.param)

        // 储存聊天记录用户的信息
        let midList  = GCache.PrivateData.getPrivateRoomUserList();
        console.log('聊天记录 midList', midList);
        for (let midKey in midList) {
            let _user = midList[midKey]["userInfo"];
            GCache.PrivateData.setChatHistoryUserData({
                mid: _user["mid"],
                nick: _user["nick"],
                icon: _user["avatar"],
                sex: _user["sex"]
            });
        }
    }


    onUpdatePrivateRoomConfig() {
        // let config = GCache.PrivateData.getPrivateRoomConfig();
        // console.log("onUpdatePrivateRoomConfig", config);
        this.updateView();
    }

    onResetPrivateRoomInvite(event: string = null) {
        console.log("onResetPrivateRoomInvite", "重建私人房")
        
        let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
        if (!Utils.string_isEmpty(inviteKey)) {
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
        }

        GCache.PrivateData.initPrivateRoomInviteInfo();
        this.addRoom();
    }

    onUpdatePrivateRoomInvite(event, data) {
        if (data["op"] == "add") {
            this.updateViewUserList();
            
            // // 储存聊天记录用户的信息
            // let midList  = GCache.PrivateData.getPrivateRoomUserList();
            // console.log('聊天记录 midList', midList);
            // for (let midKey in midList) {
            //     let _user = midList[midKey]["userInfo"];
            //     GCache.PrivateData.setChatHistoryUserData({
            //         mid: _user["mid"],
            //         nick: _user["nick"],
            //         icon: _user["avatar"]
            //     });
            // }
        }
    }

    onUpdatePrivateRoomInviteBroadcast(event, key: string, data: {}, info: inf_PrivateRoomInviteBroadcastInfo) {
        if (info.operate == "add") {
            GCache.PrivateData.initPrivateRoomInviteInfo(key)
    
            if (Utils.isNotNull(data)) {
                for (const key in data) {
                    let str = Encrypt.JsonDecode(data[key] || "")
                    if (key == "com") {
                        GCache.PrivateData.setPrivateRoomInviteRoomInfo(str);
                    } else {
                        let mid = Utils.number_valueOf(key)
                        GCache.PrivateData.addPrivateRoomInviteInfo(mid, str)
                    }
                }
            }
            
            this.updateViewUserList();

            let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList()
            if (midList.length == 1) {
                let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo()
                if(roomInfo){
                    roomInfo.param = this.nodeCreateView.getCreateParam();
                    let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
                    EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "setCom", roomInfo)
                }
            }

            // // 储存用户信息，用于聊天记录显示
            // if(info.operate == "add"){
            //     let tempData = Encrypt.JsonDecode(data[info["mid"]] || '{}');
            //     let userInfo = tempData['userInfo'];
            //     if(userInfo){
            //         GCache.PrivateData.setChatHistoryUserData({
            //             mid: userInfo["mid"],
            //             nick: userInfo["nick"],
            //             icon: userInfo["avatar"]
            //         });
            //     }
            // }
            
        } else if (info.operate == "leave") {
            // 房主变更判断
            let lastMaster = 0;
            if (info.mid != GCache.User.getUserMid() && !Utils.table_isEmpty(this._dataUserInfo)) {
                lastMaster = this._dataUserInfo[0].userInfo.mid
            }
            
            GCache.PrivateData.initPrivateRoomInviteInfo(key)
            
            if (Utils.isNotNull(data)) {
                for (const key in data) {
                    let str = Encrypt.JsonDecode(data[key] || "")
                    if (key == "com") {
                        GCache.PrivateData.setPrivateRoomInviteRoomInfo(str);
                    } else {
                        let mid = Utils.number_valueOf(key)
                        GCache.PrivateData.addPrivateRoomInviteInfo(mid, str)
                    }
                }
            }
            
            this.updateViewUserList();
            
            let midList = GCache.PrivateData.getPrivateRoomInviteUserIdList()
            if (midList.length == 1) {
                let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo()
                if(roomInfo){
                    roomInfo.param = this.nodeCreateView.getCreateParam();
                    let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
                    EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "setCom", roomInfo)
                }
            }
            
            // 房主变更判断
            if (info.mid != GCache.User.getUserMid() && !Utils.table_isEmpty(this._dataUserInfo)) {
                if (lastMaster > 0) {
                    if (lastMaster != this._dataUserInfo[0].userInfo.mid) {
                        if (this._dataUserInfo[0].userInfo.mid == GCache.User.getUserMid()) {
                            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "恭喜你成为房主，获得房主权限！" });
                        } else {
                            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: Utils.string_format("恭喜{0}成为房主！", this._dataUserInfo[0].userInfo.nick) });
                        } 
                    }
                }
            }
        } else if (info.operate == "kick") {
            GCache.PrivateData.initPrivateRoomInviteInfo(key)
    
            if (Utils.isNotNull(data)) {
                for (const key in data) {
                    let str = Encrypt.JsonDecode(data[key] || "")
                    if (key == "com") {
                        GCache.PrivateData.setPrivateRoomInviteRoomInfo(str);
                    } else {
                        let mid = Utils.number_valueOf(key)
                        GCache.PrivateData.addPrivateRoomInviteInfo(mid, str)
                    }
                }
            }
            
            this.updateViewUserList();
            
            if (Utils.isNotNull(info.param)) {
                let midS = info.param["midS"] || 0;
                let nickS = info.param["nickS"] || "";  
                let midT = info.param["midT"] || 0;
                let nickT = info.param["nickT"] || "";
                if (GCache.User.getUserMid() == midT) {
                    let str = "您被房主踢出了房间！";
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: str });
                    GCache.PrivateData.initPrivateRoomInviteInfo();
                    this.addRoom();
                } else if (GCache.User.getUserMid() == midS) {
                    let str = Utils.string_format("你将{0}踢出了房间！", nickT);
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: str });
                } else {
                    let str = Utils.string_format("{0}被房主踢出了房间！", nickT);
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: str });
                }
            }
        } else if (info.operate == "load") {
            if (GCache.User.getUserMid() == info.mid) {
                return;
            }

            console.log("test load", PkgLoaderManager.getInstance().isLoaded(GConstants.PkgLoaderTaskList.Game))

            if (!PkgLoaderManager.getInstance().isLoaded(GConstants.PkgLoaderTaskList.Game)) {
                // 加载子游戏的资源包
                EventManager.dispatch(AppEvent.SYS_PACKAGE_LOAD, GConstants.PkgLoaderTaskList.Game, () => {
                    if (Utils.isNotNull(this._dataStartInfo)) {
                        // 有房间信息，查询到房间后进入房间
                        EventManager.dispatch(AppEvent.NET_REQ_SEARCH_PRIVATE_ROOM, this._dataStartInfo);
                        this._dataStartInfo = null;
                    } else {
                        // 未获取到房间信息，加loading 等待房间创建
                        EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING);
                    }
                })
            }
        } else if (info.operate == "start") {
            // 可以进入游戏了
            if (Utils.isNull(info.param)) {
                return;
            }

            if (GCache.User.getUserMid() == info.mid) {
                return;
            }
            
            let tableId = String(info.param["tableId"]);
            let searchInfo: inf_PrivateRoomSearchInfo = {
                searchType: inf_PrivateRoomSearchType.Invite,
                searchKeyword: tableId
            }

            console.log("test start", PkgLoaderManager.getInstance().isLoaded(GConstants.PkgLoaderTaskList.Game))
            
            if (PkgLoaderManager.getInstance().isLoaded(GConstants.PkgLoaderTaskList.Game)) {
                // 游戏资源包已经加载成功，查询私人房信息后进入房间
                EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
                EventManager.dispatch(AppEvent.NET_REQ_SEARCH_PRIVATE_ROOM, searchInfo);
                this._dataStartInfo = null;
            } else {
                // 游戏资源包未加载成功，记录房间信息。加载成功后再进入游戏
                this._dataStartInfo = searchInfo;
            }
            
        } else if (info.operate == "setCom") {
            if (Utils.isNotNull(data)) {
                for (const key in data) {
                    let str = Encrypt.JsonDecode(data[key] || "")
                    if (key == "com") {
                        GCache.PrivateData.setPrivateRoomInviteRoomInfo(str);
                    } else {
                        let mid = Utils.number_valueOf(key)
                        GCache.PrivateData.addPrivateRoomInviteInfo(mid, str)
                    }
                }
            }
            
            this.updateViewUserList();
        } else if (info.operate == "quickMsg" || info.operate == "emoji") {
            console.log('语音 收到记录', info);
            let users = GCache.PrivateData.getChatHistoryUserData();
            if(users && info['mid'] && users[info['mid']]){
                let lastMag = info.param || null;
                if(!lastMag){
                    // this.setChatHistoryTxt('开始聊天吧！')
                    return;
                }
                let text = [`${Utils.string_subString(users[info['mid']]["nick"], 4, false, "...")}:`];
                if(info.operate == "quickMsg"){
                    let txt = Utils.string_subString(lastMag['text'], 9, false, "...")
                    text.push(txt)
                }else if(info.operate == "emoji"){
                    text.push("【表情】")
                }
                this.setChatHistoryTxt(text)
                GCache.PrivateData.setChatHistoryMsgData(info);
            }
        }
    }

    setChatHistoryTxt(txt:Array<string>){
        this.chatHistoryTxts.unshift(txt)
        if (this.chatHistoryTxts.length > 1){
            this.chatHistoryTxts.splice(-1, 1)
        }
        let opacitys1 = [1, 0.5, 0.2]
        let opacitys2 = [1, 0.3, 0.15]
        for (let i = 0; i < 1; i++) {
            const txts = this.chatHistoryTxts[i];
            if (txts){
                let opcnum = Math.floor(opacitys1[i] * 255)
                let opcStr1 = opcnum.toString(16)
                opcnum = Math.floor(opacitys2[i] * 255)
                let opcStr2 = opcnum.toString(16)
                this["chatHistoryLbl" + (i+1)].string = `<color=#E6E6E6${opcStr1}>${txts[0]}<color><color=#E6E6E6${opcStr2}>${txts[1]}<color>`
            }
        }
    }

    //监听聊天消息变化，显示红点
    onUpdatePrivateChatRed(event = null, param = null){
        if(param && param["tag"]){
            if(param["tag"] == "receive"){
                // 收到新的聊天消息
                // this.chat_red.active = true;
            }else if(param["tag"] == "clear"){
                // 聊天消息已经阅读
                // this.chat_red.active = false;
            }
        }
    }

    onUpdatePrivateRoomInviteParam(event) {
        let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
        let roomInfo = GCache.PrivateData.getPrivateRoomInviteRoomInfo()
        if(roomInfo){
            roomInfo.param = this.nodeCreateView.getCreateParam();
            console.log("onUpdatePrivateRoomInviteParam", roomInfo)
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "setCom", roomInfo)
        }
    }

    // /** 重置 */
    // onClickReset(event: EventTouch){
    //     EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
    //     this.nodeCreateView.resetView();
    // };

    /** 创建 */
    onClickCreate(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        let midList =  GCache.PrivateData.getPrivateRoomInviteUserIdList(GCache.User.getUserMid())
        if (!Utils.table_isEmpty(midList)) {
            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
            let info: inf_PrivateRoomInviteBroadcastInfo = {
                mid: GCache.User.getUserMid(),
                operate: "load",
                param: {}
            }
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE_BROADCAST, inviteKey, midList, info);
        }

        let param = this.nodeCreateView.getCreateParam();
        let gameId = Utils.number_valueOf(this._curSeletedTab);
        EventManager.dispatch(AppEvent.NET_REQ_CREATE_PRIVATE_ROOM, gameId, param);
    };

    /** 关闭 */
    onClickClose(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        if (!Utils.table_isEmpty(this._dataUserInfo) && this._dataUserInfo.length > 1) {
            let param = {
                txt_desc: "你现在正在组队房间，是否要离开？",
                alignLeftTop: false,
                notshowClose: true,
                buttonsMap: [
                    {
                        label: GConstants.BtnConf.Label_Confirm,
                        click: () => {
                            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
                            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
                            this.node.destroy();
                        }
                    },
                    {
                        label: GConstants.BtnConf.Label_Cancel,
                        click: () => {
                        }
                    },
                ],
                title: ""
            }
            PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
        } else {
            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
            this.node.destroy();
        }
    };

    /** 加入房间 */
    onClickJoin(event: EventTouch){
        AppControler.getInstance().reportClickEvent("hall_20")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        PopupController.getInstance().onOpenView("", UIID.PrivateJoinPrefab, {scene: inf_GameSceneType.Private}, null, null, true);
    };

    /** 创建新房间 */
    onClickCreateNew(event: EventTouch, custom: string ){
        AppControler.getInstance().reportClickEvent("hall_17")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.onResetPrivateRoomInvite()
    }

    /** 战绩 */
    onClickRecord(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        // EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_LIST);
        // PopupController.getInstance().onOpenView("", UIID.PrivateRecordPrefab, null, null, null, true);
        PopupController.getInstance().onOpenView("", UIID.PlayerInfoCenter, {'tab': 'record', 'subTab': '2'}, null, null, true);
    };

    //好友类别点击
    onClickFriend(event: EventTouch){
        AppControler.getInstance().reportClickEvent("hall_14")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        PopupController.getInstance().onOpenView("", UIID.PrivateFriendPrefab);
    };

    /** 邀请 */
    onClickInvite(event: EventTouch){
        AppControler.getInstance().reportClickEvent("hall_13")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let queryData = {
            shareType: GConstants.ShareType.InviteFast,
            shareValue: GCache.PrivateData.getPrivateRoomInviteInfoKey()
        }
        let queryString = Utils.obj2str(queryData);
        let shareOptions = {
            title: GameTxt.share_wx_friends_invite,
            imageUrl: GameRes.AppCommon_Share_Friend_Comm.path, //通用img
            query: queryString
        };
        console.log('onClickInvite', shareOptions);
        Platform.shareWXFriends(shareOptions);
    };

    /** 踢人 */
    onClickTick(event: EventTouch, custom: string ){
        AppControler.getInstance().reportClickEvent("hall_19")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let userIndex = Utils.number_valueOf(custom) - 1;
        if(userIndex >= 0 && userIndex < this._dataUserInfo.length) {
            let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
            let info: inf_PrivateRoomInviteBroadcastInfo = {
                mid: GCache.User.getUserMid(),
                operate: "kick",
                param: {
                    midS: GCache.User.getUserMid(),
                    nickS: GCache.User.getUserName(),
                    midT: this._dataUserInfo[userIndex].userInfo.mid,
                    nickT: this._dataUserInfo[userIndex].userInfo.nick,
                }
            }
            EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, info.operate, info)
        }
    };

    /**点击了录音按钮 */
    onClickRecordVedio(event, data){
        AppControler.getInstance().reportClickEvent("hall_18")
    }
    // 设置语音播放时的音效开关
    playChatVoice(event, data){
        if( this._switchEffect == -1 || this._switchMusic == -1 ){
            // 先记录用户的音效开关状态
            this._switchEffect =  AudioManager.getInstance().getSwitchEffect() ? 1 : 0;
            this._switchMusic =  AudioManager.getInstance().getSwitchMusic() ? 1 : 0;
            // 关闭音效和背景音乐
            if(this._switchEffect){
                AudioManager.getInstance().setSwitchEffect(false);
            }
            if(this._switchMusic){
                AudioManager.getInstance().setSwitchMusic(false);
            }
        }
    };

    // 语音播放结束
    playChatVoiceEnd(){
        console.log('playChatVoiceEnd', this._switchEffect, this._switchMusic);
        if(this._switchEffect == 1){
            AudioManager.getInstance().setSwitchEffect(true);
            this._switchEffect = -1;
        }
        if(this._switchMusic == 1){
            AudioManager.getInstance().setSwitchMusic(true);
            this._switchEffect = -1;
        }
    }

    onUpdateVoiceData(event, data){
        let users = GCache.PrivateData.getChatHistoryUserData();
        let text = [Utils.string_subString(users[data['mid']]["nick"], 4, false, "") + ":", "【语音】"]
        this.setChatHistoryTxt(text)
    }

    onUpdateUserInfo(event, data) {
        this.addRoom();
    }

    // 打开聊天记录
    onClickChatHistory(){
        AppControler.getInstance().reportClickEvent("hall_15")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.ChatHistoryPrefab);
    }

    /** 销毁 */
    onDestroy () {
        // GCache.Activity.bundAcvitity({})// 清空活动节点的监听
        // 清除语音播放状态
        EventManager.dispatch(AppEvent.CHAT_VOICE_RESET_PLAY_STATUS);
        this._checkCallBack()
        clearTimeout(this._voicePlayTimer);
        if(this._switchEffect == 1){
            AudioManager.getInstance().setSwitchEffect(true);
        }
        if(this._switchMusic == 1){
            AudioManager.getInstance().setSwitchMusic(true);
        }
        EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.ChatHistoryPrefab);
    };
}
