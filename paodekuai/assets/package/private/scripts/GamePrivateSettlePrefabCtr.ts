/**
 * Name = GamePrivateSettlePrefabCtr
 * URL = db://assets/package/game/scripts/GamePrivateSettlePrefabCtr.ts
 * Time = Mon Nov 06 2023 19:45:20 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, Prefab, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomSettleInfo, inf_PrivateRoomSettleViewInfo } from '../../base/framework/InterfaceDefines';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { PrivateSettleViewPrefabCtr } from '../../private/scripts/PrivateSettleViewPrefabCtr';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GamePrivateSettlePrefabCtr')
@menu('prefab/game/GamePrivateSettlePrefabCtr')
export class GamePrivateSettlePrefabCtr extends BaseComponent {
    /** 内容节点 */
    @property({ tooltip: "内容节点", type: Node })
    private nodeContentView: Node | null = null;

    /** 结算数据 */
    private _data: inf_PrivateRoomSettleInfo = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.initData();
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化数据 */
    initData() {
        let comp = this.node.getComponent(DelegateComponent);
		if (comp) {
            this._data = comp.getParams();
		}
    };

    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView() {
        let data = this._data;
        if (Utils.isNull(data)) {
            return;
        }
        
        let dataSettleView: inf_PrivateRoomSettleViewInfo = {
            roundsTotal: data.roundsTotal,
            roundsCurrent: data.roundsCurrent,
            time: GCache.User.getServerTime(),
            recordList: []
        }

        let currscoreMax = 0;
        data.recordList.forEach((value, index, array) => {
            if (value.currscore > currscoreMax) {
                currscoreMax = value.currscore;
            }
        });

        data.recordList.forEach((value, index, array) => {
            let item = {
                userId: value.userId,
                userInfo: value.userInfo,
                isWiner: value.currscore == currscoreMax,
                isUser: value.userId == GCache.User.getUserMid(),
                currscore: value.currscore,  
                list: value.list,
            }

            dataSettleView.recordList.push(item);
        });

        let prefab = GameRes.Prefab_Private_Settle_View;
        if (ClientInfo.PlayerNum == 6) {
            prefab = GameRes.Prefab_Private_Settle_View_Six;
        }

        let self = this;
        this.getPreLoaderRes(prefab.bundle, prefab.path, Prefab, (res) => {
            if (self.node && self.node.isValid == true) {
                self.nodeContentView.destroyAllChildren();
                let privateSettleView = res.getComponent(PrivateSettleViewPrefabCtr) as PrivateSettleViewPrefabCtr;
                self.nodeContentView.addChild(res);
                privateSettleView.updateView(dataSettleView);
            }
        })
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy()
    };

    /** 分享 */
    onClickShare(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let _shareOptions = {};
        let roomConfig = GCache.PrivateData.getPrivateRoomConfigByGameId(ClientInfo.CurrentGameID);
        let data = {table_key: GCache.PrivateData.getPrivateRoomMasterInfo().tableKey}
        let queryData = Utils.obj2str(Encrypt.JsonDecode(GCache.WxShareData.getShareParam(GConstants.ShareType.Record, data)));
        console.log('queryData', queryData);
        _shareOptions = {
            title: GameTxt.share_wx_friends_game_record,
            imageUrl: roomConfig['record_share'] || GameRes.AppCommon_Share_Friend_Comm.path,
            query: queryData
        }
        Platform.shareWXFriends(_shareOptions);
    };

    /** 再来一局 */
    onClickStartAgain(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.NET_REQ_PLAYER_AGAIN);
        this.node.destroy()
    };

    /** 销毁 */
    onDestroy() {
        EventManager.dispatch(AppEvent.PRIVATE_SETTLE_FINAL, {});
    };
}