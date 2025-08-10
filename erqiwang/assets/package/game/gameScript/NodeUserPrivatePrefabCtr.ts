/**
 * Name = NodeUserPrivatePrefabCtr
 * URL = db://assets/package/game/scripts/NodeUserPrivatePrefabCtr.ts
 * Time = Thu Oct 26 2023 09:24:02 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, Vec3, _decorator, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { inf_PrivateRoomChangeSeatInfo } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GlobalCmdHead } from '../../base/proj/gnet/GlobalCmd';
import { PlayerMgr } from '../cache/PlayerMgr';
import { RoomMgr } from '../cache/RoomMgr';
import { GameEvent } from '../common/GameEvent';
import { CardUtil } from '../util/CardUtil';
const { ccclass, property, menu } = _decorator;
 
@ccclass('NodeUserPrivatePrefabCtr')
@menu('prefab/game/NodeUserPrivatePrefabCtr')
export class NodeUserPrivatePrefabCtr extends BaseComponent {
    /** 换座节点 */
    @property({ tooltip: "换座节点", type: Node })
    private nodeHeadBg: Node | null = null;

    //玩家座位号
    private _seatId: number = -1;

    //用户位置坐标节点
	private _playerNodePosConf = {};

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
        let width = view.getDesignResolutionSize().width;
		let height = view.getDesignResolutionSize().height;
		this._playerNodePosConf = {
			[0]: new Vec3(-width / 2 + 60, -height / 2 + 50 - 53, 0),
			[1]: new Vec3(width / 2 - 65, 75 - 53, 0),
			[2]: new Vec3(80, height / 2 - 55 - 53, 0),
			[3]: new Vec3(-width / 2 + 65, 75 - 53, 0),
		}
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
        let pos = this._playerNodePosConf[seatID];
        // let pos = GCache.GameInfo.getUserPosByPosId(this._seatId);
        if(pos == null || Utils.table_isEmpty(pos)){
            return
        }
        // let posWorld = LayerManager.camera2D.screenToWorld(LayerManager.camera3D.worldToScreen(pos as Vec3));
        // let use_pos = this.node.parent.getComponent(UITransform).convertToNodeSpaceAR(posWorld);
        // if(use_pos.x == 0 && use_pos.y == 0 && use_pos.z == 0){
        //     return
        // }
        this.node.active = true;
        // console.log("nodeUser---private----use_pos", this._seatId, pos, posWorld,use_pos, this.node.getPosition());
        this.node.position = pos
    };

    setChangeSeatEnable(enable: boolean) {
        this.nodeHeadBg.active = enable;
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
                tSeatId: CardUtil.calculatePlayerSeatByDifference(RoomMgr.getInstance().mySeatId, this._seatId) - 1,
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