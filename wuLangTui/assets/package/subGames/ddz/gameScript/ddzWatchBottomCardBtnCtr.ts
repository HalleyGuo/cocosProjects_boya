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

import { _decorator, Label, Node } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { DDZEvent } from './common/DDZEvent';
import { inf_UseCardNumData } from './common/InterfaceDefines';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ddzWatchBottomCardBtnCtr')
@menu('prefab/ddz/ddzWatchBottomCardBtnCtr')
export class ddzWatchBottomCardBtnCtr extends BaseComponent {
    @property({ tooltip: "记牌器数量", type: Label })
    private cardPopNum: Label | null = null;
    @property({ tooltip: "记牌器购买提示", type: Label })
    private buyTips: Label | null = null;
    @property({ tooltip: "记牌器购买提示背景", type: Node })
    private buyTipBg: Node | null = null;

    /**记牌器数量 */
    private m_cardNum: number = 0;

    /**模块事件定义 */
	protected onInitModuleEvent() {
		this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)
		this.addModelListener(DDZEvent.VIEW_ON_USE_CARD_PROP, this.onUseCardPropResult)
		this.addModelListener(AppEvent.NET_CMD_RESP_USER_BACKPACK_END, this.updateCardPopNum)
	}

    onLoad() {
        
    };

    onEnable() {
        this.initView();
    }

    /** 初始化界面 */
    initView() {
        this.updateCardPopNum();

        let payInfo = GCache.ShopInfo.getPriceByResType(GConstants.ShopSmallTabType.PROPS, GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD);
        if(payInfo.goodsID){
            this.buyTips.string = `${payInfo.price}银币`;
        }
    };


    /**更新记牌器数量 */
    updateCardPopNum(){
        // 获取记牌器道具数量
        let goodsItem = GCache.BackPack.getDataByBoxItemID(GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD);

        if(goodsItem){
            this.m_cardNum = goodsItem['number'] || 0;
        }else{
            this.m_cardNum = 0;
        }
        console.log("看底牌--更新记牌器数量-----------", this.m_cardNum, goodsItem)
        this.cardPopNum.string = `${this.m_cardNum}`;
        // 数量不足，显示购买提示
        this.buyTips.node.active = this.m_cardNum == 0;
        this.buyTipBg.active = this.m_cardNum == 0;
    }

    /**点击记牌器按钮 */
    onClickWatchBottonCard(){
        console.log("看底牌--点击看底牌按钮-----------",this.m_cardNum)
        if(this.m_cardNum == 0){
            // 购买道具
            this.onBuyProp();
        }else{
            // 打牌阶段，使用记牌器
            this.onUseCardProp();
        }
    }

    /**
     * 购买记牌器道具
     */
    private onBuyProp(){
        let payInfo = GCache.ShopInfo.getPriceByResType(GConstants.ShopSmallTabType.PROPS, GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD);
        if(payInfo.goodsID){
            if(this.checkProperty(payInfo.price)){
                console.log("看底牌--请求购买看牌器-----------")
                let itemData = {
                    gid: payInfo.goodsID,  //商品ID
                    gnum: 1,    //兑换的数量
                    isShowGetPropDialog: false, //是否显示获得道具弹窗
                }
                console.log('银币兑换道具参数', itemData)
                EventManager.dispatch(AppEvent.NET_CMD_REQ_BUY_MALL_PROP, itemData);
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
			minMoney = info.min_money * 1.5; // 最低门槛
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
            if(data && Utils.number_valueOf(data['propsId']) == GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD){
                console.log("看底牌--购买成功请求使用记牌器结果-----11------")
                // 请求房间互动道具配置
                this.updateCardPopNum();
                // 购买后立即使用
                this.onUseCardProp();
            }
        }
    }

    /**使用看牌器 */
    onUseCardProp(){
        console.log("看底牌--请求使用看牌器------1-----")
        this.scheduleOnce(()=>{
            let param = {
                propType: GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD,
                toUserId: GCache.User.getUserMid(),
                useCount: 1,
            };
            EventManager.dispatch(DDZEvent.NET_REQ_USE_CARDS, param);
        },0.1)
    }
    
    /**
     * 使用了记牌器
     * @param event 
     * @param respData 
     */
    onUseCardPropResult(event,respData:inf_UseCardNumData){
        console.log("看底牌--请求使用记牌器结果------1-----")
        if(respData.propType == GConstants.UserPropsType.TYPE_WATCH_BOTTOM_CARD) {
            --this.m_cardNum
            this.updateCardPopNum();
        }
    }
}