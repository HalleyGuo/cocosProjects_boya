/**
 * Name = PrivateSettlePrefabCtr
 * URL = db://assets/package/private/scripts/PrivateSettlePrefabCtr.ts
 * Time = Mon Nov 06 2023 19:49:02 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, Prefab, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomSettleViewInfo, inf_PrivateRoomUserInfo } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PrivateSettleViewPrefabCtr } from './PrivateSettleViewPrefabCtr';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateSettlePrefabCtr')
@menu('prefab/private/PrivateSettlePrefabCtr')
export class PrivateSettlePrefabCtr extends BaseComponent {
    /** 内容节点 */
    @property({ tooltip: "内容节点", type: Node })
    private nodeContentView: Node | null = null;
    @property({ tooltip: "关闭节点", type: Node })
    private closeNode: Node | null = null;
    @property({ tooltip: "tips节点", type: Node })
    private tips: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.APP_NOTIFY_CLOSE_SETTLE_DETAIL]: "onClickClose",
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
        let data = GCache.PrivateData.getPrivetePokerInfo();
        if (Utils.isNull(data)) {
            return;
        }
       

        console.log("PrivateSettlePrefabCtr.updateView", data)
        
        let dataSettleView: inf_PrivateRoomSettleViewInfo = {
            roundsTotal: Utils.number_valueOf(data["game_count"], 0),
            roundsCurrent: Utils.number_valueOf(data["curr_count"], 0),
            time: Utils.number_valueOf(data["time"], 0),
            recordList: []
        }

        if (!Utils.table_isEmpty(data["data"])) {
            let maxScore = 0;
            data["data"].forEach((value, index, array) => {
                let userInfo: inf_PrivateRoomUserInfo = {
                    nickName: value["nick"] || "",
                    sex: Utils.number_valueOf(value["sex"], 0),
                    avatar: value["icon"] || "",
                }

                let item = {
                    userId: Utils.number_valueOf(value["mid"], 0),
                    userInfo: userInfo,
                    isWiner: false,
                    isUser: Utils.number_valueOf(value["is_self"], 0) == 1,
                    currscore: Utils.number_valueOf(value["total_score"], 0),  
                    list: []
                }

                if (!Utils.table_isEmpty(value["scores"])) {
                    value["scores"].forEach((value2, index2, array2) => {
                        item.list.push({
                            wlscore: Utils.number_valueOf(value2, 0),
                            leftScore: 0,
                        });
                    });
                }

                dataSettleView.recordList.push(item);

                if (item.currscore > maxScore) {
                    maxScore = item.currscore;
                }
            });

            dataSettleView.recordList.forEach((value, index, array) =>{
                if (value.currscore == maxScore) {
                    value.isWiner = true;
                }
            })
        }

        let self = this;
        if (GCache.User.LoginRoomState == true && GCache.Desk) {
            this.getPreLoaderRes(GameRes.Prefab_Private_Settle_View.bundle, GameRes.Prefab_Private_Settle_View.path, Prefab, (res) => {
                if (self.node && self.node.isValid == true) {
                    self.nodeContentView.destroyAllChildren();
                    let privateSettleView = res.getComponent(PrivateSettleViewPrefabCtr) as PrivateSettleViewPrefabCtr;
                    self.nodeContentView.addChild(res);
                    privateSettleView.updateView(dataSettleView);
                }
            })
        } else {
            this.getPreLoaderRes(GameRes.Prefab_Private_Settle_View.bundle, GameRes.Prefab_Private_Settle_View.path, Prefab, (res) => {
                if (self.node && self.node.isValid == true) {
                    self.nodeContentView.destroyAllChildren();
                    let privateSettleView = res.getComponent(PrivateSettleViewPrefabCtr) as PrivateSettleViewPrefabCtr;
                    self.nodeContentView.addChild(res);
                    privateSettleView.updateView(dataSettleView);
                }
            })
        }
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy()
    };

    /** 销毁 */
    onDestroy() {
    };
}