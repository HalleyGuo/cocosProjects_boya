/**
 * Name = ddzNodeUserPrivateCtr
 * URL = db://assets/package/subGame/ddz/gameScripts/scripts/ddzNodeUserPrivateCtr.ts
 * Time = Thu Oct 26 2023 09:52:18 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Node, Prefab, _decorator, instantiate } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { DDZConstant } from './common/DDZConstant';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';
import { Common } from './common/idl/Common';
import { ddzNodeUserPrivatePrefabCtr } from './ddzNodeUserPrivatePrefabCtr';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ddzNodeUserPrivateCtr')
@menu('prefab/ddz/ddzNodeUserPrivateCtr')
export class ddzNodeUserPrivateCtr extends BaseComponent {
    /** 用户节点列表 */
    private userNodes: Node[] = [];

    // 定义需要监听的事件
    event_defents = {
        [DDZEvent.GAME_PLAYER_ENTER]: "playerEnter",
        [DDZEvent.GAME_PLAYER_EXIT]: "palyerExit",
        [DDZEvent.GAME_PLAYER_INTO]: "playerInfo",
        [DDZEvent.GAME_PLAYER_PREPARE]: "playerReady",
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
        this.getPreLoaderRes(DDZRes.Prefab_NodeUserPrivate.bundle, DDZRes.Prefab_NodeUserPrivate.path, Prefab, (res) => {
            if (!self.node || self.node.isValid == false) {
                return;
            }

            let changeSeatEnable = true;
            if (PlayerMgr.getInstance().getMyPlayerInfo()) {
                changeSeatEnable = PlayerMgr.getInstance().getMyPlayerInfo().isReady == 0;
            }

            for (let i = 0; i < DDZConstant.GjPlayerMaxNum; i++) {
                let userNode = instantiate(res);
                let comp: ddzNodeUserPrivatePrefabCtr = userNode.getComponent(ddzNodeUserPrivatePrefabCtr);
                userNode.active = i != 0;
                this.node.addChild(userNode);
                comp.initData(i);
                comp.setChangeSeatEnable(changeSeatEnable);
            }
            let players = PlayerMgr.getInstance().getPlayerList()
            players.forEach((value, index, array) => {
                let seatID: number = PlayerMgr.getInstance().getLocalSeatId(value.seatId);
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
        let players = PlayerMgr.getInstance().getPlayerList()
        players.forEach((value, index, array) => {
            let seatID: number = PlayerMgr.getInstance().getLocalSeatId(value.seatId);
            if (this.node.children[seatID]) {
                this.node.children[seatID].active = false;
            }
        }) 

        if (PlayerMgr.getInstance().getMyPlayerInfo()) {
            this.node.children.forEach((value, index, array) => {
                let comp: ddzNodeUserPrivatePrefabCtr = value.getComponent(ddzNodeUserPrivatePrefabCtr);
                comp.setChangeSeatEnable(PlayerMgr.getInstance().getMyPlayerInfo().isReady == 0);
            });
        }
    }


    //收到消息:用户进入房间
    playerEnter(event, uid: number = null) {
        console.log("playerEnter", uid)
        let player: Common.UserInfo = PlayerMgr.getInstance().findPlayerWithUserId(uid);
        if (!player) {
            return;
        }

        let seatID: number = PlayerMgr.getInstance().getLocalSeatId(player.seatId);
        if (this.node.children[seatID]) {
            this.node.children[seatID].active = false;
        }
    }

    //收到消息:用户退出房间
    palyerExit(event, uid: number = null){
        console.log("playerEnter", uid)
        let player:Common.UserInfo = PlayerMgr.getInstance().findPlayerWithUserId(uid);
        if(player){
            let seatID: number = PlayerMgr.getInstance().getLocalSeatId(player.seatId);
            if (this.node.children[seatID]) {
                this.node.children[seatID].active = true;
    
                if (PlayerMgr.getInstance().getMyPlayerInfo()) {
                    let comp: ddzNodeUserPrivatePrefabCtr = this.node.children[seatID].getComponent(ddzNodeUserPrivatePrefabCtr);
                    comp.setChangeSeatEnable(PlayerMgr.getInstance().getMyPlayerInfo().isReady == 0);
                }
            }
        }
    }

    playerReady(event, uid: number = null) {
        console.log("playerEnter", uid)
        if (uid == GCache.User.getUserMid()) {
            this.node.children.forEach((value, index, array) => {
                if (value && value.active) {
                    let comp: ddzNodeUserPrivatePrefabCtr = value.getComponent(ddzNodeUserPrivatePrefabCtr);
                    comp.setChangeSeatEnable(false);
                }
            })
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}