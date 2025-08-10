/**
 * 私人房解散提示弹窗
 * 
 */

import { EventTouch, Label, Node, _decorator, instantiate } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomDissmissInfo } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { nodeHeadPrefabCtr } from '../../base/framework/vc/nodeHeadPrefabCtr';
import { GlobalCmdHead } from '../../base/proj/gnet/GlobalCmd';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateDismissPrefabCtr')
@menu('prefab/private/PrivateDismissPrefabCtr')
export class PrivateDismissPrefabCtr extends BaseComponent {
    @property({ tooltip: "解散提示说明", type: Node })
    private m_tips: Node | null = null;
    @property({ tooltip: "解散用户信息item", type: Node })
    private m_item: Node | null = null;
    @property({ tooltip: "底部按钮区域", type: Node })
    private m_bottom_btn: Node | null = null;
    @property({ tooltip: "关闭按钮", type: Node })
    private m_close_btn: Node | null = null;
    @property({ tooltip: "同意解散按钮", type: Node })
    private m_confirm_btn: Node | null = null;
    @property({ tooltip: "拒绝解散按钮", type: Node })
    private m_refuse_btn: Node | null = null;
    @property({ tooltip: "个人信息区域", type: Node })
    private m_user_view: Node | null = null;

    /** 解散超时时间 */
    private _dismiss_time_out: number = 120;

    /** 外部透传的数据 */
    private _param:inf_PrivateRoomDissmissInfo = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_OPT]: "onDismissResult",
        [AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_GAME]: "onDismissGame",
        [AppEvent.BROADCAST_PRIVATE_ROOM_DISMISS_GAME_OLD]: "onDismissGame",
    }

    onLoad() {
        this.initData();
    };

    /**
     * 获取透传的数据
     */
    initData() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._param = param;
                this.initPlayers(this._param.players)
                this._dismiss_time_out = GCache.PrivateData.getPrivateRoomTableConfig().dismissTime;
			}
        }
    }

    start() {
        this.initView()
    };

    /** 初始化界面 */
    initView() {
        this.showTips();
        this.initUserInfo();
    };

    /** 更新界面 */
    updateView() {

    };

    initPlayers(data : any){
        this._param.players.sort((a, b) => {
            if(a.order != null && b.order != null){
                return a.order - b.order
            }
        }); // 操作人排序到第一位
        this._param.players.forEach(player =>{
            if(player["uid"] == this._param.applyUserId){
                this._param.nickName = player["nickName"]; // 昵称
            }
        })
    }

    /**显示解散提示信息 */
    showTips(){
        this.updateViewTime();
        this.schedule((this.onScheduleEvent), 1); // 1s回调一次
    }

    /** 更新解散提示文案 */
    updateViewTime(){
        let name = this._param.nickName
        let time = this._dismiss_time_out;
        let str = `${name!}发起了牌桌解散，等待其它玩家确认，${time}s后未操作默认同意解散`;
        this.m_tips.getComponent(Label).string = str;
    }

    private _stopSchedule() {
        this.unschedule(this.onScheduleEvent);
    }

    /** 计时回调 */
    private onScheduleEvent() {
        this._dismiss_time_out--;
        if (this._dismiss_time_out < 0) {
            this._stopSchedule();
            this.onConfirmClick(null); // 超时默认同意
        } else {
            this.updateViewTime();
        }
    }
    /**
     * 
     * @returns 初始化用户列表
     */
    initUserInfo(){
        this.m_user_view.destroyAllChildren();
        let users = this._param.users
        if(Utils.table_isEmpty(users)){
            return;
        }
        let hideBtn = false;
        this._param.players.forEach((player:{})=>{
            let item = instantiate(this.m_item)
            item.active = true;
            let prefag = item.getComponentInChildren(nodeHeadPrefabCtr); // 获取到头像预制体对应的脚本
            if(Utils.string_isEmpty(player["avatar"])){
                // 使用本地图片
                prefag.updateHeadIcon({
                    type: 0, // 本地图片
                    bundle: player["sex"] == 2 ? GameRes.Picture_UserBigHead_girl.bundle : GameRes.Picture_UserBigHead_boy.bundle,
                    path: player["sex"] == 2 ? GameRes.Picture_UserBigHead_girl.path : GameRes.Picture_UserBigHead_boy.path
                })

            } else {
                // 使用网络图片
                prefag.updateHeadIcon({
                    type: 1, // 远程图片
                    url: player["avatar"],
                }); // 更新头像
            }
            item.getChildByName("nickName").getComponent(Label).string = Utils.string_subString(player["nickName"] || "", 6);// 用户昵称
            let wait_comfirm = item.getChildByName("wait_comfirm") //等待确认
            let comfirm_tag = item.getChildByName("comfirm_tag") // 已经确认
            users.forEach(user=>{
                if(user["uid"] == player["uid"]){
                    if(player["uid"] == this._param.myUserId && (user["optType"] == 1 || user["optType"] == 2)){
                        // 发起了解散或已经同意解散了，需要隐藏操作按钮
                        hideBtn = true;
                    }
                    // 找到当前用户
                    if(user["optType"] == 1){
                        // 发起解散
                        wait_comfirm.active = false;
                        comfirm_tag.active = true;
                    }else if(user["optType"] == 2){
                        // 同意解散
                        wait_comfirm.active = false;
                        comfirm_tag.active = true;
                    }else if(user["optType"] == 3){
                        // 拒绝解散
                        wait_comfirm.active = false;
                        comfirm_tag.active = true;
                        wait_comfirm.getComponent(Label).string = "拒绝解散";
                    }
                }
            });
            this.m_user_view.addChild(item);
            item.name = player["uid"]! + ""; // 设置节点名称
        })
        if (hideBtn || this._param.applyUserId == this._param.myUserId){
            this.m_bottom_btn.active = false;
        }else{
            this.m_bottom_btn.active = true;
        }
    }

    /**更新用户状态 */
    updateUserStatus(param: {}){
        if(Utils.table_isEmpty(param) && param["uid"] != null){
            return;
        }
        this.m_user_view.children.forEach(childNode => {
            if(childNode.name == param["uid"] + ""){
                let wait_comfirm = childNode.getChildByName("wait_comfirm")
                let comfirm_tag = childNode.getChildByName("comfirm_tag")
                if(param["optType"] == 2){
                    // 同意解散
                    wait_comfirm.active = false;
                    comfirm_tag.active = true;
                }else if(param["optType"] == 3){
                    wait_comfirm.getComponent(Label).string = "拒绝解散";
                    this._param.players.forEach(player=>{
                        if(player["uid"] == param["uid"]){
                            // 提示谁拒绝了
                            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "玩家（" + player["nickName"]! +"）拒绝解散牌局" })
                            this.onClickClose(null);
                        }
                    });
                }
                return;
            }
        });
    }

    /** 关闭 */
    onClickClose(event: EventTouch) {
        this.node.destroy()
    };

    /** 同意解散 */
    onConfirmClick(event: EventTouch){
        this._stopSchedule();
        this.reqDissmissOperation({
            param:{
                applyUserId: this._param.myUserId, // 当前用户
                reason: "我不想打了，申请解散",
            },
            optType: 2 // 同意解散
        })
    }

    /** 拒绝解散 */
    conRefuseCkick(event: EventTouch){
        this._stopSchedule();
        this.reqDissmissOperation({
            param:{
                applyUserId: this._param.myUserId, // 当前用户
                reason: "拒绝解散",
            },
            optType: 3 // 拒绝解散
        })
    }

    /**
     * 解散操作
     * @param param 
     */
    reqDissmissOperation(param:{}){
        let sendMsg = {
            cmd: GlobalCmdHead.CLIENT_COMMAND_JIFEN_DISMISS_OPT,
            body: param,
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    // 解散操作结果
    onDismissResult(event, respData: inf_PrivateRoomDissmissInfo = null){
        if(respData && respData.users){
            respData.users.forEach(element => {
                this.updateUserStatus(element)
            });
        }
        if(respData.applyUserId == respData.myUserId){
            // 自己操作成功，隐藏按钮
            this.m_bottom_btn.active = false;
        }
    }

    // 广播私人房解散
    onDismissGame(respData:{}){
        this.onClickClose(null)
        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "房间解散成功" })
    }

    /** 销毁 */
    onDestroy() {
        
    };
}