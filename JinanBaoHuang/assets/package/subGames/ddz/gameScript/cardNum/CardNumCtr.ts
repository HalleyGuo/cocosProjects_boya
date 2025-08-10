/**
 * Name = CardNumCtr
 * URL = db://assets/package/subGames/ddz/gameScript/cardNum/CardNumCtr.ts
 * Time = Wed Dec 04 2024 10:27:29 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 记牌器UI
 * 翻开底牌后，记牌器UI可见，游戏结束后
 */

import { _decorator, EventTouch, Label, Node, UITransform, Widget } from 'cc';
import { Utils } from '../../../../../utils/Utils';
import { GCache } from '../../../../base/cache/GCache';
import { AppEvent } from '../../../../base/config/AppEvent';
import { GConstants } from '../../../../base/config/GameConstant';
import { EventManager } from '../../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../../base/proj/controllers/AppControler';
import { CardCount } from '../cache/CardCount';
import { DDZEvent } from '../common/DDZEvent';
import { GameEvent } from '../common/GameEvent';
import { inf_UseCardNumData } from '../common/InterfaceDefines';
const { ccclass, property, menu } = _decorator;
 
@ccclass('CardNumCtr')
@menu('prefab/ddz/CardNumCtr')
export class CardNumCtr extends BaseComponent {

    @property({ tooltip: "记牌器节点", type: Node })
    private cardNumNode: Node | null = null;
    @property({ tooltip: "记牌器按钮", type: Node })
    private cardNumBtn: Node | null = null;
    @property({ tooltip: "记牌器数量", type: Label })
    private cardPopNum: Label | null = null;
    @property({ tooltip: "记牌器购买提示", type: Label })
    private buyTips: Label | null = null;
    @property({ tooltip: "记牌器购买提示背景", type: Node })
    private buyTipBg: Node | null = null;

    /**记牌器数量 */
    private m_cardNum: number = 0;
    private m_gameStatus: number = 0; //0为不能使用阶段  1为打牌阶段（可以使用阶段）
    private m_isUseProp: number = 0; //0为没有使用 1为请求中 2为使用记牌器道具
    private m_clickBuyTime: number = 0; // 购买点击时间

    /**模块事件定义 */
	protected onInitModuleEvent() {
		this.addModelListener(GameEvent.VIEW_BROADCAST_GAME_OVER, this.onGameOver)
		this.addModelListener(DDZEvent.VIEW_ON_USE_CARD_PROP, this.onUseCardPropResult)
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK_END, this.updateCardPopNum)
		this.addModelListener(DDZEvent.GAME_START_CAN_OUTCARD, this.onStartPlay)     
	}

    onLoad() {
        
    };

    /** 初始化界面 */
    initView() {
        // this.onInitModuleEvent();
        this.cardNumNode.active = true;
        CardCount.getInstance().bindUpdate(this.uuid,(value,num,isReconnect)=>{
            this.updateView(value,num,isReconnect)
        })
        this.updateCardPopNum();

        let payInfo = GCache.ShopInfo.getPriceByResType(GConstants.ShopSmallTabType.PROPS, GConstants.UserPropsType.TYPE_CARDCOUNT);
        if(payInfo.goodsID){
            this.buyTips.string = `${payInfo.price}银币`;
        }else{
           AppControler.getInstance().showToast("未获取到记牌器商品配置",2,true);
        }
        this.cardNumNode.active = false;
    };


    /**更新记牌器数量 */
    updateCardPopNum(){
        // 获取记牌器道具数量
        let goodsItem = GCache.BackPack.getDataByBoxItemID(GConstants.UserPropsType.TYPE_CARDCOUNT);
        if(goodsItem && goodsItem['number'] != null){
            this.m_cardNum = goodsItem['number'] || 0;
        }else{
            this.m_cardNum = 0;
        }
        this.cardPopNum.string = `${this.m_cardNum}`;
        // 数量不足，显示购买提示
        this.buyTips.node.active = this.m_cardNum == 0;
        this.buyTipBg.active = this.m_cardNum == 0;
    }

    /**点击记牌器按钮 */
    onClickCardCount(){
        if( this.m_isUseProp == 2){
            // 记牌器使用中
            this.onCardViewActive(!this.cardNumNode.active);
        }else{
            if(this.m_cardNum == 0){
                // 购买道具
                this.onBuyProp();
            }else if(this.m_gameStatus == 0){
                AppControler.getInstance().showToast("牌局开始会自动使用");
            }else if(this.m_gameStatus == 1){
                // 打牌阶段，使用记牌器
                this.onUseCardProp();
            }
        }
    }

    /**
     * 更新游戏状态
     * @param status 
     */
    _updateGameStatus(status){
        this.m_gameStatus = status;
        this.onCardViewActive((this.m_isUseProp == 2 && status == 1) ? true: false);
        if(status == 1 && this.m_cardNum > 0 && this.m_isUseProp == 0){
            // 使用道具
            this.onUseCardProp()
        }
    }

    /**叫分、叫抢结束，开始玩牌 */
    onStartPlay(){
        if (this.m_gameStatus == 0){
            this._updateGameStatus(1);
            let data = CardCount.getInstance().getCardNumData();
            this._updateCardView(data)
        }
    }

    private _updateCardView(data){
        if(this.m_isUseProp == 2){
            Object.keys(data).forEach((key)=>{
                if(data[key]){
                    this.updateView(key,data[key],false)
                }
            })
        }
    }

    /**
     * 重连
     */
    onReconnect(){
        let data = CardCount.getInstance().getCardNumData();
        if(!Utils.table_isEmpty(data)){
            this.m_isUseProp = 2;
            this.m_gameStatus = 0;
            this.onStartPlay()
        }
    }

    /**
     * 记牌器节点是否显示
     * @param active 
     */
    onCardViewActive(active){
        this.cardNumNode.active = active;
        this._updteViewPos();
    }

    /**
     * 更新父节点位置
     */
    private _updteViewPos(){
        this.cardNumNode.parent.getComponent(UITransform).setContentSize(this.cardNumNode.active == true ? 690 : 295,76);
        this.cardNumNode.parent.children.forEach((child)=>{
            child.getComponent(Widget).updateAlignment();
        })
    }


    /** 更新界面 */
    updateView(value,num,isReconnect) {
        if(isReconnect){
            this.m_isUseProp = 2;
        }
        value = Utils.number_valueOf(value)
        let numNode = this.cardNumNode.getChildByName(`num${value}`);
        if(numNode?.isValid){
            numNode.getComponent(Label).string = num;
        }
    };

    /**
     * 游戏结束
     */
    onGameOver(){
        CardCount.getInstance().resetCardNums();
        this.m_isUseProp = 0;
        this._updateGameStatus(0);
    }

    /**
     * 购买记牌器道具
     */
    private onBuyProp(){
        if(this.m_clickBuyTime == 0 || Utils.time() - this.m_clickBuyTime > 5){
            this.m_clickBuyTime = Utils.time();
            let payInfo = GCache.ShopInfo.getPriceByResType(GConstants.ShopSmallTabType.PROPS, GConstants.UserPropsType.TYPE_CARDCOUNT);
            if(payInfo?.goodsID){
                if(this.checkProperty(payInfo.price)){
                    let itemData = {
                        gid: payInfo.goodsID,  //商品ID
                        gnum: 1,    //兑换的数量
                        isShowGetPropDialog: false, //是否显示获得道具弹窗
                    }
                    console.log('银币兑换道具参数', itemData)
                    EventManager.dispatch(AppEvent.NET_CMD_REQ_BUY_MALL_PROP, itemData);
                }
            }else{
                AppControler.getInstance().showToast("未获取到记牌器商品配置",2,true);
            }
        }
    }

    /**
     * 校验资产
     * @param price 
     * @returns 
     */
    checkProperty(price) {
        let minMoney = 0;
        let info = GCache.SelectGame.getCurRoomInfo()
		if(info){
			minMoney = info.min_money * 1.2; // 最低门槛
            if ((GCache.User.getUserMoneyByID(GConstants.PropertyType.SILVER_COIN) - minMoney) >= price) {
                return true;
            }else {
                AppControler.getInstance().showToast(`需要多于${minMoney + price}银币才可购买！`)
                return false;
            }
		}
        return false;
    }

    /** 道具购买结果 */
    notifyExchangeRes(event, res) {
        res = Utils.table_verify(res);
        if (res["state"] == true) {
            let data = res["data"]
            if(data && Utils.number_valueOf(data['propsId']) == GConstants.UserPropsType.TYPE_CARDCOUNT){
                // 请求房间互动道具配置
                this.updateCardPopNum();
                // 购买后立即使用
                if(this.m_gameStatus == 1){
                    this.onUseCardProp();
                    AppControler.getInstance().showToast("购买【记牌器】*1成功");
                }else{
                    AppControler.getInstance().showToast("购买【记牌器】*1成功，牌局开始才能使用记牌器道具");
                }
            }
        }
    }

    /**使用记牌器 */
    onUseCardProp(){
        let param = {
            propType: GConstants.UserPropsType.TYPE_CARDCOUNT,
            toUserId: GCache.User.getUserMid(),
            useCount: 1,
        };
        EventManager.dispatch(DDZEvent.NET_REQ_USE_CARDS, param);
    }
    
    /**
     * 使用了记牌器
     * @param event 
     * @param respData 
     */
    onUseCardPropResult(event,respData:inf_UseCardNumData){
        if(respData.propType != GConstants.UserPropsType.TYPE_CARDCOUNT) {
            return;
        }
        if(respData.state == 1){
            // 使用记牌器成功
            this.updateCardPopNum();
            this.m_isUseProp = 2;
            this.m_gameStatus = 0;
            this.onStartPlay();
            AppControler.getInstance().showToast("【记牌器】道具已生效！");
        }else{
            this.m_isUseProp = 0;
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {

    };

    /** 销毁 */
    onDestroy() {
        CardCount.getInstance().unBindUpdate(this.uuid);
    };
}