/**
 * Name = SuperPayGiftItem
 * URL = db://assets/package/activity/superPayGift/SuperPayGiftItem.ts
 * Time = Wed Apr 16 2025 14:42:56 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 超级狂欢充值礼包item
 */

import { _decorator, Button, Color, EventTouch, Label, Node, Sprite, SpriteFrame } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { in_SuperPayItem } from '../../../base/framework/InterfaceDefines';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { GlobalCmdHeadPHP } from '../../../base/proj/gnet/GlobalCmd';
const { ccclass, property, menu } = _decorator;
 
@ccclass('SuperPayGiftItem')
@menu('prefab/activity/SuperPayGiftItem')
export class SuperPayGiftItem extends TableCell {
     
    @property({ tooltip: "礼包背景", type: Sprite})
    private bg: Sprite | null = null;
    @property({ tooltip: "礼包选中框", type: Sprite})
    private selFrame: Sprite | null = null;
    
    @property({ tooltip: "背景资源数组", type: [SpriteFrame]})
	bgArray: SpriteFrame[] = []; 

    @property({ tooltip: "礼包名称", type: Label })
    private nameLabel: Label | null = null;

    @property({ tooltip: "礼包价格", type: Label })
    private price: Label | null = null;
     
    @property({ tooltip: "礼包icon", type: SpriteLoad })
    private icon: SpriteLoad | null = null;

    @property({ tooltip: "礼包上锁标志", type: Node })
    private lock: Node | null = null;

    @property({ tooltip: "礼包按钮", type: Button })
    private btn: Button | null = null;
    @property({ tooltip: "银币", type: SpriteFrame })
    private goodIcon: SpriteFrame = null;

    // 活动数据
    private _itemData:in_SuperPayItem = null;


    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };

    updateData(item : in_SuperPayItem) {
        this._itemData = item;

        let propConf = GCache.PropsConf.getPropsInfoById(item.type);
        
        if(item.status == 1){
            this.price.string = "已领取";
            this.btn.node.getComponent(Sprite).grayscale = true;
            this.price.color = new Color(84, 84, 84, 255);
            this.selFrame.node.active = false;
            this.lock.active = false; // 是否上锁
        }else{
            this.price.color = new Color(255, 255, 255, 255);
            this.btn.node.getComponent(Sprite).grayscale = false;
            if(propConf?.item_name.includes("(互动道具)")){
                propConf.item_name = propConf.item_name.replace("(互动道具)", '');
            }
            this.nameLabel.string = propConf.item_name + " X" + item.num;
            this.price.string = item.good_price == 0 ? "免 费" : item.good_price + " 元";
            this.selFrame.node.active = item.valid;
            this.lock.active = !item.valid; // 是否上锁
        }
        this.setGoodIcon(item.type);


        // 背景
        this.bg.spriteFrame = this.bgArray[item.valid ? 0 : 1];
        
    }

    setGoodIcon(itemId){
        if(itemId != 0){
            let propIcon = GCache.PropsConf.getPropIconUrlByID(itemId);
            this.icon.setRemoteUrl(propIcon)
        }else{
            this.icon.node.getComponent(Sprite).spriteFrame = this.goodIcon;
        }
    }

    onClickBtn(event: EventTouch, custom: string) {
        console.log("onClickBtn", this._itemData);
        if(this._itemData.valid){
            // 免费领奖或充值礼包
            if(this._itemData.good_price == 0){
                // 免费领奖
                EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_SUPER_PAY_REWARD, param: {gift_id: this._itemData.id}});
            }else{
                //  支付
                EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.SuperPay, this._itemData.gid);
            }
        }else{
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "该礼包暂未解锁" });
        }
    }
}