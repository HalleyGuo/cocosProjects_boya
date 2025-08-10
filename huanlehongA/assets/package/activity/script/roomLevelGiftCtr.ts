/**
 * Name = roomLevelGiftCtr
 * URL = db://assets/package/giftbag/script/roomLevelGiftCtr.ts
 * Time = Mon Mar 04 2024 14:52:09 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 *  游戏内资产不足，礼包支付弹窗
 */

import { _decorator, Button, EventTouch, instantiate, Label, Node, Sprite, SpriteAtlas, UITransform } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
/**
 * 游戏降场礼包
 */
@ccclass('roomLevelGiftCtr')
@menu('prefab/game/roomLevelGiftCtr')
export class roomLevelGiftCtr extends BaseComponent {
    @property({ tooltip: "商品容器", type: Node })
    private content: Node | null = null;

    @property({ tooltip: "商品item", type: Node })
    private itemsNode: Node | null = null;
    @property({ tooltip: "提示描述", type: Label })
    private tipsNode: Label | null = null;
    @property({ tooltip: "价格", type: Label })
    private buy_tx: Label | null = null;
    @property({ tooltip: "拼图图集", type: SpriteAtlas })
	private imgAtlas: SpriteAtlas | null = null;
    /**当前默认选中的商品索引 */
    private _selIndex: string = "-1"

    /**礼包列表 */
    private _listData = []
    /** 外部透传参数 */
    private _extParam = {}

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_MODULE_GIFT]: "updateView",
        [AppEvent.NET_FORWARD_REPORT_PAY_ORDER]: "respPayOrder",//rmb支付回调
        [AppEvent.NET_RESP_SHARE_AWARD]: "respShareAndAdsAward",//分享支付回调
    }

    onLoad(): void {
        this.getComp()
    };
    
    
    start() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_4 });
        this.initView();
    };

    getComp() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._extParam = param
			}
		}
	}

    /** 更新界面 */
    updateView(event,param) {
        if(param?.module == "RoolLevelGift"){
            if(param?.isSuccess){
                this.initView();
            }else{

            }
        }
    };

    /** 初始化界面 */
    initView() {
        this.tipsNode.string = `还差${this._extParam["differentVal"] || 3000}银币可进入该场次`
        this.content.destroyAllChildren();
        this._listData = this.getgiftData();
        this.buy_tx.string = "购买"
        if(!Utils.table_isEmpty(this._listData)){
            let length = this._listData.length;
            length = length > 3 ? 3 : length;
            for(let i = 0; i < length; i++){
                let item = instantiate(this.itemsNode);
                this.content.addChild(item);
                this.updateItem(item, i)
            }
            this.buy_tx.string = this._getPriceDsc(true)
        }else{
            // AppControler.getInstance().showToast(`找不到合适的降场礼包配置，需要礼包银币超过${this._extParam["differentVal"]}`,3,true)
            AppControler.getInstance().showToast(GameTxt.common_not_enough_money)
            this.onClickClose(null,null);
        }
    };
    
    // 获取礼包商品信息
    getgiftData() {
        let temp = []
        let data = GCache.SelectGame.getRoomLevelGiftData()
        if(data && !Utils.table_isEmpty(data.packArr)){
            let length = data.packArr?.length || 0
            let sceneId = GConstants.GoodsListID.MarketGoldLevelChange;
            if(this._extParam["type"] == 1) {
                sceneId = GConstants.GoodsListID.RoomLevelDown;
            }
            for(let i = 0; i < length; i++){
                let payData = GCache.ShopInfo.getPriceByGoodsSceneId(sceneId, data.packArr[i].goodId);
                if(!payData["isEmpty"]){
                    let _temp = data.packArr[i]
                    _temp.payData = payData
                    _temp.priceDsc = this._getPriceDsc(false,_temp)
                    temp.push(_temp)
                }
            }
            if(Utils.table_isEmpty(temp)){
                // 商城中找不到升场礼包商品信息
                EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO,{ scene: sceneId })
            }
        }

        this.print("入场礼包配置：",temp)
        return temp;
    }
    updateItem(item: Node, index: number) {
        let data = this._listData[index]
        if(data && !data.payData["isEmpty"]){
            item.active = true;
            item.getComponent(Button).clickEvents[0].customEventData = index.toString();
            item.getChildByName("name").getComponent(Label).string = data.payData["name"];// 名称
            item.getChildByName("price").getComponent(Label).string = `${Number(data["price"])}元`;// 价格描述
            // 商品图标
            let icon = item.getChildByName("goodIcon").getComponent(Sprite)
            let levelImg = this.imgAtlas.spriteFrames["icon_" + index]
            if(levelImg != null && levelImg != undefined){
                icon.spriteFrame = levelImg
            }
            let reward_bg = item.getChildByName("reward_bg")
            let rewardNode = item.getChildByName("reward").getComponent(Label)
            if(Utils.number_valueOf(data.payData["payID"]) == GConstants.PayType.RMB){
                reward_bg.active = true;
                rewardNode.node.active = true;
                let _rewardTx = "无加赠"
                if(!Utils.table_isEmpty(data.payData["reward"])){
                    if(data.payData["reward"][0]){
                        if(data.payData["reward"][0].id == GConstants.PropertyType.SILVER_COIN){
                            _rewardTx = `加赠${data.payData["reward"][0].n}银币`
                        }
                    }
                }
                // if(!Utils.table_isEmpty(data.payData) && data.payData["specialDesc"] != ''){
                //     _rewardTx = data.payData["specialDesc"]
                // }
                rewardNode.string = _rewardTx;//加赠
                rewardNode.scheduleOnce(()=>{
                    reward_bg.getComponent(UITransform).width = rewardNode.getComponent(UITransform).width + 20
                })
                // rmb 购买，不显示限购信息
                if(this._selIndex == "-1"){
                    this._selIndex = index.toString();
                }
            }else{
                // 分享不显示加赠
                item.getChildByName("price").getComponent(Label).string = `分享`;// 价格描述
                reward_bg.active = false;
                rewardNode.node.active = false;
                if (data.payData["limitNum"] == 0 || data.payData["boughtNum"] < data.payData["limitNum"]) {
                    // 未达到限购次数
                    item.getChildByName("valid").active = false
                    item.getComponent(Button).interactable = true
                    if(this._selIndex == "-1"){
                        this._selIndex = index.toString();
                    }
                } else {
                    // 判断是否已经达到限购次数，加上遮罩 
                    item.getChildByName("valid").active = true
                    item.getComponent(Button).interactable = false
                }
                if(Utils.number_valueOf(data.payData["limitNum"]) != 0){
                    item.getChildByName("share_tag").active = true;
                    item.getChildByName("share_tag").getChildByName("share_tx").getComponent(Label).string = `${data.payData["boughtNum"]}/${data.payData["limitNum"]}`;
                }
            }
            item.getChildByName("sel").active = this._selIndex == index.toString();// 是否选中
        }
    }

    /**选择商品 */
    onSelItemClick(event: EventTouch, custom: string){
        if(this._selIndex == custom){
            this.onBuyClick()
            return;
        }
        this._selIndex = custom;
        let children = this.content.children
        let length = children.length
        for(let i = 0; i < length; i++){
            children[i].getChildByName("sel").active = i.toString() == custom;
        }
        this.buy_tx.string = this._getPriceDsc(true)
    }

    /**
     * 获取价格描述信息
     * @param isPrice 
     * @param payData 
     * @returns 
     */
    _getPriceDsc(isPrice:boolean = false, payData = null){
        let tx = "购买"
        let data = payData || this._listData[Utils.number_valueOf(this._selIndex)]
        if(data && !data.payData["isEmpty"]){
            let payID = data.payData["payID"]
            switch (payID) {
                case GConstants.PayType.RMB: //rmb 1
                    if(isPrice){
                        tx = `${Number(data["price"])}元`
                    }else{
                        tx = `${Number(data["price"])}元`
                    }
                    break;
                case GConstants.PayType.SHARE://分享支付
                    tx = "分享"
                    break;
                case GConstants.PayType.VIDEO://看视频          
                    tx = "看视频"
                    break;
                default: 
                    tx = "购买"
                break;
            }            
        }
        return tx;
    }

    /**点击购买 */
    onBuyClick(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_6 });
        let data = this._listData[Utils.number_valueOf(this._selIndex)]
        let sceneId = GConstants.GoodsListID.MarketGoldLevelChange;
        if(this._extParam["type"] == 1) {
            sceneId = GConstants.GoodsListID.RoomLevelDown;
        }
        if(data){
            if(!data.payData["isEmpty"]){
                let payID = data.payData["payID"]
                switch (payID) {
                    case GConstants.PayType.RMB: //rmb 1
                        GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.KGameLevelUp;
                        EventManager.dispatch(AppEvent.OTHER_PAY_WILL, sceneId, data.goodId);
                        break;
                    case GConstants.PayType.SHARE://分享支付
                        let self = this;
                        let _allowShareMsg = GCache.ShareInfo.shareTimeAllowed(data.goodId, GConstants.ShareSceneConf.roomLevelGift)
                        if (_allowShareMsg['allowShare']) {
                            EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, 
                                _allowShareMsg, 
                                data.goodId,
                                this.shareResult.bind(this)
                            );
                        } else {
                            // 请勿在短时间内重复分享
                            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `请勿在短时间内重复分享` });
                        }
                        break;
                    case GConstants.PayType.VIDEO://看视频
                        this.buy_tx.string = "看视频"            
                        break;
                    default: 
                        this.buy_tx.string = "购买"
                        break;
                }
            }else{
                GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.KGameLevelUp;
                EventManager.dispatch(AppEvent.OTHER_PAY_WILL, sceneId, data.goodId);
            }
        }      
    }

    /**
     * 分享结果回调
     * @param state 
     * @param isSuccess 
     * @param reqData 
     * @returns 
     */
    shareResult(state, isSuccess, reqData){
        console.log("分享------升降场礼包分享-------shareResult----", state, isSuccess, reqData)
        if(state == GConstants.ShareStateType.START){
            // 开始分享
        }else if(state == GConstants.ShareStateType.RESULT){
            // 分享结束 
            if (isSuccess == true ) {
                EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, reqData, GConstants.ReqUrl.shareType.shop, true);  
            }
        }
    }
    
     /** 请求看视频领奖和分享领奖返回 */
     respShareAndAdsAward(event, isSuccess, respData, reqData) {
        console.log("升降场看视频领奖和分享领奖返回", isSuccess, respData, reqData)
        if (isSuccess == false) {
            return;
        }
        this.node.destroy();
    }

    /** 支付订单返回 */
    respPayOrder(event, isSuccess, respData, reqData) {
        console.log("respPayOrder:升降场", isSuccess, respData, reqData)
        if (isSuccess == false) {
            return;
        }
        this.node.destroy();
    }
    
    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_5 });
        EventManager.dispatch(AppEvent.NET_REQ_GAME_CHANGE_DESK, true); // 未支付，换桌后自动准备
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
    };
}