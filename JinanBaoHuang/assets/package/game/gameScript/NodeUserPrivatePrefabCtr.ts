/**
 * Name = NodeUserPrivatePrefabCtr
 * URL = db://assets/package/game/scripts/NodeUserPrivatePrefabCtr.ts
 * Time = Thu Oct 26 2023 09:24:02 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, Sprite, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { inf_PrivateRoomChangeSeatInfo } from '../../base/framework/InterfaceDefines';
import ButtonSimple from '../../base/framework/gui/button/ButtonSimple';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GlobalCmdHead } from '../../base/proj/gnet/GlobalCmd';
import { PlayerMgr } from './cache/PlayerMgr';
import { BHConstant } from './common/BHConstant';
import { GameEvent } from './common/GameEvent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('NodeUserPrivatePrefabCtr')
@menu('prefab/game/NodeUserPrivatePrefabCtr')
export class NodeUserPrivatePrefabCtr extends BaseComponent {
    /** 换座节点 */
    @property({ tooltip: "换座节点", type: Node })
    private nodeChangeSeat: Node | null = null;
    /** 换座节点 */
    @property({ tooltip: "换座节点", type: Node })
    private nodeInvite: Node | null = null;

    private hasChangeSeat: boolean = true;

    //玩家座位号
    private _seatId: number = -1;

    protected onInitModuleEvent(): void {
        // // 初始化用户位置
        // this.addModelListener(GameEvent.INIT_GAMEINFO_POS, this.onInitUserPos);
    }
    
    onLoad() {
        this.initView();
        this.onInitUserPos();
    };


    start() {
    };

    /** 初始化数据 */
    initData(seatId: number) {
        this._seatId = seatId;
        this.updateView();
    }

    /** 初始化界面 */
    initView() {
        this.hasChangeSeat = true;
        
        this.nodeChangeSeat.active = this.hasChangeSeat;
        this.nodeInvite.active = !this.hasChangeSeat;
    };

    onInitUserPos(){
        this.updateView();
    }

    /** 更新界面 */
    updateView() {
        if(this._seatId < 0){
            return;
        }
        let parent = this.node.getParent();

        if (Utils.isNull(parent)) {
            return;
        }
        
        let seatID: number = this._seatId;
        let pos = BHConstant.playerHeadPos[seatID];
        // let pos = GCache.GameInfo.getUserPosByPosId(this._seatId);
        if(pos == null || Utils.table_isEmpty(pos)){
            return
        }
        // let posWorld = LayerManager.camera2D.screenToWorld(LayerManager.camera3D.worldToScreen(pos as Vec3));
        // let use_pos = this.node.parent.getComponent(UITransform).convertToNodeSpaceAR(posWorld);
        // if(use_pos.x == 0 && use_pos.y == 0 && use_pos.z == 0){
        //     return
        // }
        this.node.active = seatID != 0;
        // console.log("nodeUser---private----use_pos", this._seatId, pos, posWorld,use_pos, this.node.getPosition());
        this.node.position = pos
    };

    setChangeSeatEnable(enable: boolean) {
        if (this.nodeChangeSeat.active) {
            let nodeHeadBox = this.nodeChangeSeat.getChildByName("nodeHeadBox")
            nodeHeadBox.getComponent(ButtonSimple).Interactable = enable;
            nodeHeadBox.getComponent(Sprite).grayscale = !enable;
        }
    }


    /** 邀请 */
    onClickInvite(event: EventTouch, custom: string) {
        EventManager.dispatch(GameEvent.PRIVATE_INVITE);
    };

    /** 换位 */
    onClickChangeSeat(event: EventTouch, custom: string) {
        let playerMy = PlayerMgr.getInstance().getMyPlayerInfo();
        if (playerMy != null) {
            let data: inf_PrivateRoomChangeSeatInfo = {
                sUid: GCache.User.getUserMid(),
                sSeatId: playerMy.seatId - 1,
                tUid: 0,
                tSeatId: PlayerMgr.getInstance().getServerSeatId(this._seatId) - 1,
            }
            
            let sendMsg = {
                cmd: GlobalCmdHead.CLIENT_APPLY_JIFEN_ROOM_CHANGE_SEAT,
                body: data,
            }
            EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        } else {
            console.log("onClickChangeSeat", "玩家数据丢失");
        }
                
    };

    /** 销毁 */
    onDestroy() {
        console.log("onDestroy", this._seatId);
    };
}