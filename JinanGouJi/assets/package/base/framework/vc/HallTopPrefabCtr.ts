/**
 * Name = MatchHallTopPrefabCtr
 * URL = db://assets/package/match/matchHall/MatchHallTopPrefabCtr.ts
 * Time = Tue Jul 02 2024 10:16:38 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator } from 'cc';
import { GameSwitchConf } from '../../../../config/GameConfig';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../cache/GCache';
import { AppEvent } from '../../config/AppEvent';
import { GConstants } from '../../config/GameConstant';
import { UIID } from '../../config/UIConfig';
import { PopupController } from '../../proj/controllers/PopupController';
import { BaseComponent } from './BaseComponent';

const { ccclass, property, menu } = _decorator;
 
@ccclass('HallTopPrefabCtr')
@menu('vc/HallTopPrefabCtr')
export class HallTopPrefabCtr extends BaseComponent {
    //用户银币
    @property({ tooltip: "用户银币", type: Label })
    coinLabel: Label = null!;

    //充值银币
    @property({ tooltip: "充值银币", type: Node })
    addCoin: Node = null!;

    // 定义需要监听的事件
    event_defents = {
        //用户信息更新
        [AppEvent.USER_UPDATE_INFO]: "updatePropty",
        //用户资产更新
        [AppEvent.USER_UPDATE_PROPERTY]: "updatePropty",
    }

    onLoad() {
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this.initShopView();
    };

    //根据开关初始化商城的显示状态
    initShopView() {
        let status = GameSwitchConf.ShopFlag;
        this.addCoin.active = status;
    }


    /** 更新界面 */
    updateView() {
        this.updatePropty();
    };

    /**
     * 资产变化
     */
    updatePropty() {
        this.coinLabel.string = Utils.formatMoney(GCache.User.getUserMoneyByID(0),{maxLen:4, isSimplify: true})
    }


    // 打开商城
    onClickAddCoinBtn(event: EventTouch, custom: string) {
        if(GameSwitchConf.ShopFlag){
            // AppControler.getInstance().reportClickEvent("hall_6") 
            PopupController.getInstance().onOpenView("", UIID.MallPrefab, {id: GConstants.ShopBigTabType.SILVER_COIN}, {});
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}