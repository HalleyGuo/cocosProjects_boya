/**
 * Name = PrivateFriendListCtr
 * URL = db://assets/package/private/scripts/PrivateFriendListCtr.ts
 * Time = Thu Oct 26 2023 15:09:34 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 *  私人房房间内，好友邀请列表
 */

import { EventTouch, Node, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateFriendListCtr')
@menu('prefab/private/PrivateFriendListCtr')
export class PrivateFriendListCtr extends BaseComponent {
    
    /** 我的好友弹出层背景 */
    @property({ tooltip: "我的好友弹出层背景", type: Node })
    private bgMyFriend: Node | null = null;

    /** 开放域 */
    @property({ tooltip: "开放域", type: Node })
    private subConetnt: Node | null = null;

    /** 授权节点 */
    @property({ tooltip: "授权节点", type: Node })
    private nodeAuthorize: Node | null = null;
    
    private player_num: number = 0

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_SUBCONTEXT]: "onUpdateSubContext", // 监听开放数据域
    }

    onLoad() {
        let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this.player_num = param["player_num"]
			}
		}
    };


    start() {
        this.initView();    
    };

    /** 初始化界面 */
    initView() {
        this.scheduleOnce(() =>{
            this.getFriendsListData();
        },0)
    };

    getFriendsListData(){
        if (!this.node || this.node.isValid == false) {
            return
        }
        let self = this;
        if (Platform.WxAuthSettingFriends == 1) {
            self.setNodeAuthorizeActive(false);
            let shareValue = Encrypt.JsonDecode(GCache.WxShareData.getShareParam(GConstants.ShareType.Invite, GCache.PrivateData.getPrivateRoomData()))["shareValue"];
            let queryData = {
                shareMessageToFriendScene: GConstants.ShareType.Invite,
                query: Utils.obj2str({
                    shareType: GConstants.ShareType.Invite,
                    shareValue: shareValue
                })
            }
            Platform.setMessageToFriendQuery(queryData);
            let tableId = GCache.PrivateData.getPrivateRoomTableInfo()?.tableId;
            let roomData = GCache.PrivateData.getPrivateRoomData();
            let shareText = Utils.string_format(GameTxt.share_wx_friends_in_room_text, ClientInfo.AppName, tableId, roomData?.rounds || 4, roomData?.baseChip || 100, this.player_num, 4 - this.player_num)
            let nodeSize = Utils.node_PositionSizeToScreen(this.subConetnt);
            GCache.User.getCloudStorageSaveList((resParam) => {
                Platform.setPlatformCloudStorage(resParam);
                let data = {}
                data["UIKey"] = GConstants.SubContextScenes.ROOM_INVITE;
                data["reloadUI"] = true;
                data["param"] = GCache.User.getCloudStorageParam();
                data["param"]["shareOptions"]["title"] = shareText;
                data["size"] = {
                    x: nodeSize.pos.x,
                    y: nodeSize.pos.y,
                    width: nodeSize.size.width,
                    height: nodeSize.size.height,
                }
                GCache.SubContext.postMessage(data);
            })
        } else if (Platform.WxAuthSettingFriends == -1) {
            self.setNodeAuthorizeActive(true);
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
        }
    };

    // 点击授权
    onClickAuthorize(){
        // Platform.openSetting(false, Utils.handler(this, this.getFriendsListData))
        let self = this;
        Platform.openSetting(false, ()=>{
            Platform.reqPlatformFriendInteraction(() => {
                if (Platform.WxAuthSettingFriends == 1) {
                    self.getFriendsListData();
                } else if (Platform.WxAuthSettingFriends == -1) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                }
            });
        })
    }

    /** 更新界面 */
    updateView() {

    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivateFriendsListPrefab);
    };

    /**
     * 更新开放数据域
     * @param event 
     * @param scene 
     * @param param 
     */
    onUpdateSubContext(event, scene, param){
        if(scene == GConstants.SubContextScenes.ROOM_INVITE){
            this.print("开放数据域监听-----",scene, param)
            if(param.tag == "close"){ 
                // AppControler.getInstance().showToast("关闭了私人房房间好友")
                this.subConetnt.destroyAllChildren();
            }else if(param.tag == "reloadUI"){
                // 重新加载好友列表
                // AppControler.getInstance().showToast("重新加载了私人房房间好友")
                this.subConetnt.destroyAllChildren();
                this.initView();
            }else if(param.tag == "show"){
                // 显示开放数据域节点
                // AppControler.getInstance().showToast("显示了私人房房间好友")
                this.scheduleOnce(()=>{
                    this.node.active = true;
                },0.1)
            }else if(param.tag == "hide"){
                // 隐藏开放数据域节点
                // AppControler.getInstance().showToast("隐藏了私人房房间好友")
                this.node.active = false;
            }
        }
    }

    /** 删除好友列表 */
    _removeFriendList(recoverLast:boolean = false){
        // AppControler.getInstance().showToast("关闭了私人房房间好友")
        GCache.SubContext.postMessage({
            UIKey: GConstants.SubContextScenes.ROOM_INVITE,
            close: true,
            recoverLast: recoverLast
        });
    }

    /** 销毁 */
    onDestroy() {
        this._removeFriendList(true);
        super.onDestroy();
    };

    setNodeAuthorizeActive(active:boolean){
        if(this.nodeAuthorize?.isValid){
            this.nodeAuthorize.active = active;
        }
    }
}