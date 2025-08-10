/**
 * Name = ddzUserPrivatePrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzUserPrivatePrefabCtr.ts
 * Time = Thu Aug 29 2024 10:23:14 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { inf_PrivateRoomChangeSeatInfo } from '../../../base/framework/InterfaceDefines';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { GlobalCmdHead } from '../../../base/proj/gnet/GlobalCmd';
import { PlayerMgr } from './cache/PlayerMgr';
import { DDZEvent } from './common/DDZEvent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ddzUserPrivatePrefabCtr')
@menu('prefab/ddz/ddzUserPrivatePrefabCtr')
export class ddzUserPrivatePrefabCtr extends BaseComponent {
    //房主标识节点
	@property(Node)
	masterNode: Node = null!;
    
    //换座节点
    @property({ tooltip: "换座节点", type: Node })
    private nodeChangeSeat: Node = null!;

    _mid: number = 0;

    // 定义需要监听的事件
    event_defents = {
        [DDZEvent.BROADCAST_PRIVATE_ROOM_MASTER_INFO]: "broadcastMasterInfo",
    }

    onLoad() {
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this.masterNode.active = false;
        this.nodeChangeSeat.active = false;
    };

    /** 更新界面 */
    updateView() {

    };

    onGameStart() {
        this.nodeChangeSeat.active = false;
    }

    onGameOver() {
        // this.nodeChangeSeat.active = true;
    }

    onGameStartFapai() {
        this.nodeChangeSeat.active = false;
    }

    broadcastMasterInfo(event) {
        let masterInfo = GCache.PrivateData.getPrivateRoomMasterInfo();
        if (Utils.isNotNull(masterInfo) && this._mid == masterInfo.userId) {
            this.masterNode.active = true;
        } else {
            this.masterNode.active = false;
        }
    }

    updatePlayer(mid: number) {
        this._mid = mid;
        this.broadcastMasterInfo(null);
    }

    /** 换位 */
    onClickChangeSeat(event: EventTouch) {
        if (this._mid) {
            let playerMy = PlayerMgr.getInstance().getMyPlayerInfo();
            let player = PlayerMgr.getInstance().findPlayerWithUserId(this._mid);
            if (player != null && playerMy != null) {
                let data: inf_PrivateRoomChangeSeatInfo = {
                    sUid: GCache.User.getUserMid(),
                    sSeatId: playerMy.seatId - 1,
                    tUid:  player.userId,
                    tSeatId: player.seatId - 1,
                }
                
                let sendMsg = {
                    cmd: GlobalCmdHead.CLIENT_APPLY_JIFEN_ROOM_CHANGE_SEAT,
                    body: data,
                }
                console.log("onClickChangeSeat", sendMsg);
                EventManager.dispatch(DDZEvent.NET_SEND_MSG, sendMsg)
                EventManager.dispatch(DDZEvent.SYS_TOAST_TIP, { content: "换座请求已发出..." });
            } else {
                console.log("onClickChangeSeat", "玩家数据丢失");
            }
        }
    };

    //玩家显示准备手势
	updatePrepare(event = null, mid = null) {
        if (!GCache.SelectGame.isInPrivateRoom()) {
            return;
        }
        
		if (this._mid == 0) {
			return;
		}
		if (mid != null && mid != this._mid) {
            if (PlayerMgr.getInstance().getMyPlayerInfo().isReady == 1) {
                // 用户准备，如果自己已经准备，其它头像的换座按钮需要隐藏
                this.nodeChangeSeat.active = false;
            }

			return;
		}
        
        let isReady = PlayerMgr.getInstance().getPlayerReadyStatus(this._mid);
        if (isReady && this._mid == GCache.User.getUserMid()) {
            this.nodeChangeSeat.active = false;
        } else if (mid == this._mid) {
            if (PlayerMgr.getInstance().getMyPlayerInfo().isReady == 1) {
                this.nodeChangeSeat.active = false;
            } else {
                if(GCache.PrivateData.getPrivateRoundFinish() == false){
                    // 私人房当前轮未结束，隐藏换座按钮
                    this.nodeChangeSeat.active = false;
                }else{
                    this.nodeChangeSeat.active = !isReady;
                }
            }
        }
	}

    /** 销毁 */
    onDestroy() {

    };
}