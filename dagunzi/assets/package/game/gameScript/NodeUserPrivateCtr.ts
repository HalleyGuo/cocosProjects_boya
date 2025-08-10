/**
 * Name = NodeUserPrivateCtr
 * URL = db://assets/package/game/scripts/NodeUserPrivateCtr.ts
 * Time = Thu Oct 26 2023 09:52:18 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Node, Prefab, _decorator, instantiate } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from '../cache/PlayerMgr';
import { RoomMgr } from '../cache/RoomMgr';
import { Common } from '../common/idl/Common';
import { CardUtil } from '../util/CardUtil';
import { NodeUserPrivatePrefabCtr } from './NodeUserPrivatePrefabCtr';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';
const { ccclass, property, menu } = _decorator;
 
@ccclass('NodeUserPrivateCtr')
@menu('prefab/game/NodeUserPrivateCtr')
export class NodeUserPrivateCtr extends BaseComponent {
    /** 用户节点列表 */
    private userNodes: Node[] = [];

    // 定义需要监听的事件
    event_defents = {
        [DGZEvent.GAME_PLAYER_ENTER]: "playerEnter",
        [DGZEvent.GAME_PLAYER_EXIT]: "palyerExit",
        [DGZEvent.GAME_PLAYER_INTO]: "playerInfo",
        // [GameEvent.VIEW_BROADCAST_PLAYER_ENTER]: "playerEnter",
        // [GameEvent.VIEW_BROADCAST_PLAYER_EXIT]: "palyerExit",
        // [GameEvent.VIEW_BROADCAST_PLAYER_READY]: "playerReady",
    }

    onLoad() {
        this.initView()
        this.updateView()
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        let self = this;
        this.getPreLoaderRes(DGZRes.Prefab_NodeUserPrivate.bundle, DGZRes.Prefab_NodeUserPrivate.path, Prefab, (res) => {
            if (!self.node || self.node.isValid == false) {
                return;
            }

            for (let i = 0; i < 4; i++) {
                let userNode = instantiate(res);
                let comp: NodeUserPrivatePrefabCtr = userNode.getComponent(NodeUserPrivatePrefabCtr);
                userNode.active = i != 0;
                this.node.addChild(userNode);
                comp.setChangeSeatEnable(false);
                comp.initData(i);
            }

            PlayerMgr.getInstance().playerList.forEach((value, index, array) => {
                let seatID: number = CardUtil.calculatePlayerSeat(RoomMgr.getInstance().mySeatId, value.seatId);
                if (this.node.children[seatID]) {
                    this.node.children[seatID].active = false;
                }
            })
        })
    };

    /** 更新界面 */
    updateView() {
        
    };
    
    playerInfo() {
        PlayerMgr.getInstance().playerList.forEach((value, index, array) => {
            let seatID: number = CardUtil.calculatePlayerSeat(RoomMgr.getInstance().mySeatId, value.seatId);
            if (this.node.children[seatID]) {
                this.node.children[seatID].active = false;
            }
        }) 
    }


    //收到消息:用户进入房间
    playerEnter(event, uid: number = null) {
        console.log("playerEnter", uid)
        let player: Common.IPlayerInfo = PlayerMgr.getInstance().findPlayerWithUserId(uid);
        if (!player) {
            return;
        }

        let seatID: number = CardUtil.calculatePlayerSeat(RoomMgr.getInstance().mySeatId, player.seatId);
        if (this.node.children[seatID]) {
            this.node.children[seatID].active = false;
        }
    }

    //收到消息:用户退出房间
    palyerExit(event, uid: number = null){
        console.log("playerEnter", uid)
        let player:Common.IPlayerInfo = PlayerMgr.getInstance().findPlayerWithUserId(uid);
        if(player){
            let seatID: number = CardUtil.calculatePlayerSeat(RoomMgr.getInstance().mySeatId, player.seatId);
            if (this.node.children[seatID]) {
                this.node.children[seatID].active = true;
    
                // if (PlayerMgr.getInstance().getMyPlayerInfo()) {
                //     let comp: NodeUserPrivatePrefabCtr = this.node.children[seatID].getComponent(NodeUserPrivatePrefabCtr);
                //     comp.setChangeSeatEnable(PlayerMgr.getInstance().getMyPlayerInfo().isReady == 0);
                // }
            }
        }
    }

    // playerReady(event, uid: number = null) {
    //     console.log("playerEnter", uid)
    //     if (uid == GCache.User.getUserMid()) {
    //         this.node.children.forEach((value, index, array) => {
    //             if (value && value.active) {
    //                 let comp: NodeUserPrivatePrefabCtr = value.getComponent(NodeUserPrivatePrefabCtr);
    //                 comp.setChangeSeatEnable(false);
    //             }
    //         })
    //     }
    // }

    /** 销毁 */
    onDestroy() {

    };
}