/**
 * Name = welfareGiftPackagePrefabCtr
 * URL = db://assets/package/giftbag/script/activityCollection/welfareGiftPackagePrefabCtr.ts
 * Time = Mon Mar 18 2024 17:31:29 GMT+0800 (中国标准时间)
 * Author = Assppwe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Label, Node, _decorator } from 'cc';
import { GameTxt } from 'db://assets/config/GameTxt';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { ReportConfig } from '../../../base/config/ReportConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

@ccclass('welfareGiftPackagePrefabCtr')
@menu('prefab/temp/welfareGiftPackagePrefabCtr')
export class welfareGiftPackagePrefabCtr extends BaseComponent {
    
    @property({ tooltip: "礼包根节点", type: Node })
    private giftPackageRoot: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NOTIFY_PAY_SUCCESS]: "respPaySuccess",//rmb支付回调
        [AppEvent.UPDATE_ACTIVITY_COLLECTION_CONFIG]: "initView"
    }

    private _giftData;

    private _sel_index: number = -1;

    giftType: number = 1;

    onLoad() {

    };


    start() {
        this.initView();
    };

    /** 初始化界面 */
    initView() {
        // 获取活动数据
        let data = GCache.Activity.getActivityCollectionConf()

        this.giftType = data['u_type'] || 1;

        if (this.giftType == 1) {
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_3 });
        } else {
            EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.new_return_collection_7 });
        }

        let hasData = false;
        data.data.forEach((item, index) => {
            if (item['tab'] == 3) {
                this._giftData = item || {};
                hasData = true;
            }
        })

        if (!hasData || !Object.keys(this._giftData).length) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '获取活动数据失败' });
            return;
        }

        this.giftPackageRoot.children.forEach((item, index) => {
            item.active = false;
        });
        if (!Utils.table_isEmpty(this._giftData?.stalls)) {
            let length = this._giftData?.stalls.length;
            for (let i = 0; i < length; i++) {
                let item = this.giftPackageRoot.getChildByName("item" + (i+1));
                item.active = true;
                this.updteItem(item, i);
            }
        }

    };

    /** 更新礼包 */
    updteItem(node: Node, index: number) {
        let data = this._giftData.stalls[index]
        // 限购次数
        node.getChildByName("timesBg").getChildByName("times").getComponent(Label).string = data.finished_num + "/" + data.num

        let sceneID = GConstants.GoodsListID.NoviceGiftPack
        if (this.giftType == 2) {
            sceneID = GConstants.GoodsListID.ReturnGiftPack
        }
        let goodInfo = GCache.ShopInfo.getPriceByGoodsSceneId(sceneID, data.gid);

        // 奖励数量
        node.getChildByName("number").getComponent(Label).string = goodInfo["number"];
        // 价格信息
        node.getChildByName("price").getChildByName("Label").getComponent(Label).string = goodInfo["price"] + "元";

        // 折扣数值 自己计算
        if (goodInfo["original_price"] == 0 || goodInfo["price"] / goodInfo["original_price"] == 1) {
            node.getChildByName("discount").active = false;
        } else {
            let ratio: string = "2.5";
            if (goodInfo["original_price"] !== 0) {
                let result = goodInfo["price"] / goodInfo["original_price"] * 10;
                ratio = Number.isInteger(result) ? String(result) : result.toFixed(1);
            }
            node.getChildByName("discount").getChildByName("discountnum").getComponent(Label).string = ratio;
        }
        node.getChildByName("icon").getComponent(SpriteLoad).setRemoteUrl(goodInfo['icon']);

        if (data["num"] > 0 && data["finished_num"] < data["num"] && data["status"] == 0) {
            // 未达到限购次数
            node.getChildByName("price").getComponent(Button).interactable = true;
            Utils.setGray(node, false);
        } else {
            node.getChildByName("price").getComponent(Button).interactable = false;
            Utils.setGray(node, true);
        }
    }


    /**购买 */
    onPurchaseBtn(event: EventTouch, custom: string) {
        if(GCache.Desk?.hasReady() == true){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.game_invalid_reward });
            return;
        }
        let sceneID = GConstants.GoodsListID.NoviceGiftPack
        if (this.giftType == 2) {
            sceneID = GConstants.GoodsListID.ReturnGiftPack
        }

        if (!Utils.table_isEmpty(this._giftData?.stalls)) {
            let data = this._giftData.stalls[custom];
            let goodInfo = GCache.ShopInfo.getPriceByGoodsSceneId(sceneID, data.gid);
            if (data) {
                let payID = goodInfo["payID"]
                switch (payID) {
                    case GConstants.PayType.RMB: //rmb 1
                        EventManager.dispatch(AppEvent.OTHER_PAY_WILL, sceneID, data.gid);
                        break;
                    default:
                        break;
                }
            }
        }
    }

    /** 支付订单返回 */
    respPaySuccess(event, param) {
        console.log("respPayOrder:新手/回归礼包支付回调", param)
        if(param?.type == 24){
            EventManager.dispatch(AppEvent.NET_REQ_ACTIVITY_COLLECTION_CONFIG);
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {

    };

    /** 销毁 */
    onDestroy() {

    };
}