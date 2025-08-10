/**
 * Name = GamePrivateTipsPrefabCtr
 * URL = db://assets/package/game/scripts/GamePrivateTipsPrefabCtr.ts
 * Time = Mon Oct 30 2023 17:53:38 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomChangeSeatInfo } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { nodeHeadPrefabCtr } from '../../base/framework/vc/nodeHeadPrefabCtr';
import { GlobalCmdHead } from '../../base/proj/gnet/GlobalCmd';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GamePrivateTipsPrefabCtr')
@menu('prefab/game/GamePrivateTipsPrefabCtr')
export class GamePrivateTipsPrefabCtr extends BaseComponent {
    /** 用户头像 */
    @property({ tooltip: "用户头像", type: nodeHeadPrefabCtr })
    private headNode: nodeHeadPrefabCtr = null!;

    /** 文字内容 */
    @property({ tooltip: "文字内容", type: Label })
    private labelContent: Label | null = null;

    /** 当前换座申请 */
    private curChangeSeatInfo: inf_PrivateRoomChangeSeatInfo = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView() {
        this.showNextChangeSeatInfo();
    };

    /** 更新界面内容 */
    updateViewContent(changeSeatInfo: inf_PrivateRoomChangeSeatInfo) {
        this.curChangeSeatInfo = changeSeatInfo;
        
        if (changeSeatInfo.tUid == GCache.User.getUserMid() && Utils.isNotNull(changeSeatInfo.sUserInfo)) {
            this.updateUserHead(changeSeatInfo.sUserInfo.sex, changeSeatInfo.sUserInfo.avatar);

            let str = Utils.string_format("{0}想和你互换座位\n是否同意?", changeSeatInfo.sUserInfo.nickName);
            this.updateViewText(str);
        }
    }

    /** 更新用户头像 */
    updateUserHead(sex: number, avatar: string) {
        if(Utils.string_isEmpty(avatar)){
            // 使用本地图片
            this.headNode.updateHeadIcon({
                type: 0, // 本地图片
                bundle: sex == 2 ? GameRes.Picture_UserBigHead_girl.bundle : GameRes.Picture_UserBigHead_boy.bundle,
                path: sex == 2 ? GameRes.Picture_UserBigHead_girl.path : GameRes.Picture_UserBigHead_boy.path
            })
        } else {
            // 使用网络图片
            this.headNode.updateHeadIcon({
                type: 1, // 远程图片
                url: avatar,
            }); // 更新头像
        }
    }

    /** 更新文本 */
    updateViewText(text: string = "") {
        this.labelContent.string = text;
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.showNextChangeSeatInfo();
    };

    /** 同意 */
    onClickAgree(event: EventTouch, custom: string) {
        if (Utils.isNull(this.curChangeSeatInfo)) {
            this.node.destroy();
            return;
        }

        this.replyChangeSeat(this.curChangeSeatInfo, true);

        this.atuoRefuse(this.curChangeSeatInfo.sUid);
        
        this.node.destroy();
    };

    /** 拒绝 */
    onClickRefuse(event: EventTouch, custom: string) {
        if (Utils.isNull(this.curChangeSeatInfo)) {
            this.node.destroy();
            return;
        }

        this.replyChangeSeat(this.curChangeSeatInfo, false);

        this.showNextChangeSeatInfo();
    };
    
    replyChangeSeat(changeSeatInfo: inf_PrivateRoomChangeSeatInfo, isAgree: boolean) {
        changeSeatInfo.replyType = isAgree ? 1 : 0;

        let sendMsg = {
            cmd: GlobalCmdHead.CLIENT_REPLY_JIFEN_ROOM_CHANGE_SEAT,
            body: changeSeatInfo,
        }
        console.log("replyChangeSeat", sendMsg);
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    atuoRefuse(sUid: number) {
        let changeSeatInfoList =  GCache.PrivateData.getPrivateRoomChangeSeatInfoList();
        if (Utils.table_isEmpty(changeSeatInfoList)) {
            return;
        }

        changeSeatInfoList.forEach((value, index, array) => {
            if (sUid == value.sUid) { //同一个玩家发的多条请求，第一条同意后后面的就自动忽略
             
            } else { // 不同玩家向玩家发的多条请求，第一条同意后后面的就自动拒绝
                this.replyChangeSeat(value, false);
            }
        });

        GCache.PrivateData.resetPrivateRoomChangeSeatInfo()
    }

    showNextChangeSeatInfo() {
        let changeSeatInfoList =  GCache.PrivateData.getPrivateRoomChangeSeatInfoList();
        if (Utils.table_isEmpty(changeSeatInfoList)) {
            this.scheduleOnce(() => {
                this.node.destroy();
            });
            return;
        }

        let changeSeatInfo = changeSeatInfoList.splice(0, 1)[0];
        this.updateViewContent(changeSeatInfo);
    }

    /** 销毁 */
    onDestroy() {

    };
}