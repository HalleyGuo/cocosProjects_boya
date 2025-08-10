/**
 * Name = PrivateFriendPrefabCtr
 * URL = db://assets/package/private/scripts/PrivateFriendPrefabCtr.ts
 * Time = Fri Jan 05 2024 19:29:48 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 *  私人房创建界面，邀请好友列表
 */

import { EventTouch, Node, _decorator } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateFriendPrefabCtr')
@menu('prefab/private/PrivateFriendPrefabCtr')
export class PrivateFriendPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "属性说明", type: Node })
    private nodeSubContext: Node | null = null;
    @property({ tooltip: "属性说明", type: Node })
    private nodeAuthorize: Node | null = null;
    @property({ tooltip: "属性说明", type: Node })
    private node_friend: Node | null = null;

    private _authorizeSucc: boolean = false;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_SUBCONTEXT]: "onUpdateSubContext", // 监听开放数据域
    }

    onLoad() {
    };


    start() {       
        if(this.nodeSubContext){
            this.nodeSubContext.active = true;
            // this.initFriendList();
            this.scheduleOnce(()=>{
                this.showFriendList(true); 
            })
        }
    };

    /** 初始化界面 */
    initView() {

    };

    /** 初始化数据开放域好友列表 */
    initFriendList() {
        // 平台好友授权
        let self = this; 
        if (Platform.WxAuthSettingFriends == 1) {
            self.setNodeAuthorizeActive(false);
        } else {
            let self = this;
            self.setNodeAuthorizeActive(true);
            if(Platform.WxAuthSettingFriends == 0){
                Platform.reqPlatformFriendInteraction(() => {
                    if (Platform.WxAuthSettingFriends == 1) {
                        self.initFriendList();
                    } else if (Platform.WxAuthSettingFriends == -1) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                    }
                });
            }
        }
    }

    showFriendList(isShow: boolean){
        if (Platform.WxAuthSettingFriends == 1) {
            if(isShow){
                if(this.nodeSubContext && this.nodeSubContext.active){
                    let queryData = {
                        shareMessageToFriendScene: GConstants.ShareType.InviteFast,
                        query: Utils.obj2str({
                            shareType: GConstants.ShareType.InviteFast,
                            shareValue: GCache.PrivateData.getPrivateRoomInviteInfoKey()
                        })
                    }
                    Platform.setMessageToFriendQuery(queryData);
                    let data = {}
                    data["UIKey"] = GConstants.SubContextScenes.ROOM_INVITE;
                    data["reloadUI"] = true;
                    data["param"] = GCache.User.getCloudStorageParam();
                    data["param"]["shareOptions"]["title"] = GameTxt.share_wx_friends_invite;
                    let nodeSize = Utils.node_PositionSizeToScreen(this.nodeSubContext);
                    data["size"] = {
                        x: nodeSize.pos.x,
                        y: nodeSize.pos.y,
                        width: nodeSize.size.width,
                        height: nodeSize.size.height,
                    }
                    // 天梯排行配置
                    let rankConfg = GCache.LadderData.getDataByLocal();
                    data["param"]["rankConfg"] = rankConfg && rankConfg["data"] ? rankConfg["data"] : [];
                    GCache.SubContext.postMessage(data);
                }
            }else{
                this._removeFriendList()
            }
        }else if (Platform.WxAuthSettingFriends == -1) {
            this.setNodeAuthorizeActive(true);
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
        }else{
            this.setNodeAuthorizeActive(true);
        }
        
    }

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
                // AppControler.getInstance().showToast("关闭了私人房首页好友")
                this.nodeSubContext.destroyAllChildren();
            }else if(param.tag == "reloadUI"){
                // 重新加载好友列表
                // AppControler.getInstance().showToast("重新加载了私人房首页好友")
                this.nodeSubContext.destroyAllChildren();
                this.showFriendList(true);
            }else if(param.tag == "show"){
                // 显示开放数据域节点
                // AppControler.getInstance().showToast("显示了私人房首页好友")
                this.scheduleOnce(()=>{
                    this.nodeSubContext.active = true;
                },0.1)
            }else if(param.tag == "hide"){
                // 隐藏开放数据域节点
                // AppControler.getInstance().showToast("隐藏了私人房首页好友")
                this.nodeSubContext.active = false;
            }
        }
    }

    // 点击授权
    onClickAuthorize(){
        if(!Platform.isWXPlatform()){
            return;
        }
        let self = this;
        console.log('好友 点击授权 Platform.WxAuthSettingFriends', Platform.WxAuthSettingFriends);
        if(Platform.WxAuthSettingFriends == -1){
            Platform.openSetting(false, ()=>{
                Platform.reqPlatformFriendInteraction(() => {
                    if (Platform.WxAuthSettingFriends == 1) {
                        self.setNodeAuthorizeActive(false);
                        self.showFriendList(true);
                        self._authorizeSucc = true;
                    } else if (Platform.WxAuthSettingFriends == -1) {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                    }
                });
            })
        }else{
            Platform.reqPlatformFriendInteraction(() => {
                if (Platform.WxAuthSettingFriends == 1) {
                    self.setNodeAuthorizeActive(false);
                    self.showFriendList(true);
                    self._authorizeSucc = true;
                } else if (Platform.WxAuthSettingFriends == -1) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "tip:已拒绝好友授权" })
                }
            });
        }

    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy()
    };

    /** 删除好友列表 */
    _removeFriendList(recoverLast:boolean = false){
        // AppControler.getInstance().showToast("关闭了私人房创建界面，邀请好友列表")
        GCache.SubContext.postMessage({
            UIKey: GConstants.SubContextScenes.ROOM_INVITE,
            close: true,
            recoverLast: recoverLast
        });
    }

    /** 销毁 */
    onDestroy() {
        this.nodeSubContext.active = false;
        this._removeFriendList(true);
        if(this._authorizeSucc){
            EventManager.dispatch(AppEvent.NOTIFY_SUBCONTEXT_AUTHRIZE);
        }
        super.onDestroy();
    };

    setNodeAuthorizeActive(active:boolean){
        if(this.nodeAuthorize?.isValid){
            this.nodeAuthorize.active = active;
        }
    }
}