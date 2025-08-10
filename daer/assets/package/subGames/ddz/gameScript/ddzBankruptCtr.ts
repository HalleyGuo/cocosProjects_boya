import { _decorator, Button, EventTouch, instantiate, Label, Node, Sprite, SpriteAtlas } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { ReportConfig } from '../../../base/config/ReportConfig';
import { inf_BankRuptGiftPack } from '../../../base/framework/InterfaceDefines';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { Platform } from '../../../base/platform/Platform';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { ddzPrivilegeBubblePrefabCtr } from './ddzPrivilegeBubblePrefabCtr';
const { ccclass, property, menu } = _decorator;
/**
 * 游戏结算破产礼包
 */
@ccclass('ddzBankruptCtr')
@menu('prefab/ddz/ddzBankruptCtr')
export class ddzBankruptCtr extends BaseComponent {

    @property({ tooltip: "商品列表容器", type: Node })
    private content: Node | null = null;

    @property({ tooltip: "商品node", type: Node })
    private goodsNode: Node | null = null;

    @property({ tooltip: "领取补助按钮", type: Node })
    private bankrupt_btn: Node | null = null;
    @property({ tooltip: "领取按钮文字图片", type: Node })
    private bank_btn: Node | null = null;
    @property({ tooltip: "播放视频按钮", type: Node })
    private vedioBtn: Node | null = null;
    @property({ tooltip: "购买按钮", type: Node })
    private priceBtnNode: Node | null = null;
    @property({ tooltip: "商品价格", type: Label })
    private priceNode: Label | null = null;
    @property({ tooltip: "破产补助", type: Label })
    private bank_tx: Label | null = null;
    @property({ tooltip: "破产补助次数", type: Label })
    private bank_num: Label | null = null;
    @property({ tooltip: "补助气泡", type: Node })
    private additiveBubble: Node | null = null;
    @property({ tooltip: "补助气泡文字", type: Label })
    private additiveBubbleTx: Label | null = null;
    @property({ tooltip: "拼图图集", type: SpriteAtlas })
	private imgAtlas: SpriteAtlas | null = null;
    @property({ tooltip: "VIP气泡", type: Node })
    private vipBubble: Node | null = null;
    // @property({ tooltip: "提示节点", type: Label })
    // private tipsNode: Label | null = null;

    /** 礼包配置 */
    private _giftData: inf_BankRuptGiftPack = null;

    private _sel_index: number = -1;

     // 定义需要监听的事件
     event_defents = {
        [AppEvent.NET_FORWARD_REPORT_PAY_ORDER]: "respPayOrder",//rmb支付回调
        [AppEvent.NET_RESP_SHARE_AWARD]: "respShareAndAdsAward",//分享支付回调
        [AppEvent.ACTIVITY_BANKUP_BACK]: "onBankRuptBack",//领取破产补助结果
        [AppEvent.HALL_RECEIVE_BANKRUP_MONEY]: "onBankRuptCountChange",//领取破产补助结果
    }

    start() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_7 });
        this.initView();
        this.updateBankRuptInfo();
    }

    onBankRuptCountChange() {
        this.initView();
        this.updateBankRuptInfo();
    }

    initView() {
        this.content.destroyAllChildren();
        this._giftData = this.getGiftData();
        if(!Utils.table_isEmpty(this._giftData?.giftPack)){
            this.print("破产礼包：",this._giftData)
            let length = this._giftData.giftPack.length;
            for (let i = 0; i < length; i++) {
                let item = instantiate(this.goodsNode);
                item.active = true;
                this.content.addChild(item);
                item.getComponent(Button).clickEvents[0].customEventData = i.toString();
                this.updteItem(item, i);
            }
            this.priceNode.string = this._getPriceDsc(true) 
            // 当前所有商品都已经支付了时，按钮置灰，不可点击
            this.priceBtnNode.getComponent(Sprite).grayscale = (this._sel_index == -1) ? true : false;
            this.priceBtnNode.getComponent(Button).interactable = (this._sel_index != -1) ? true : false;
        }else{
            this.onCloseClick()
        }
    }

    updateBankRuptInfo(){
        let bankupCount = GCache.BankrupData.curBankruptCount;
        let maxCount = GCache.BankrupData.getBankruptMaxCount();
        let getMoney = Utils.number_valueOf(GCache.BankrupData.curBankruptReward);
        if(getMoney == 0){
            getMoney = 4000;
        }
        // 今日是否还可以领取破产补助
        let isBankruptRewardBol = GCache.BankrupData.isBankruptRewardRemain();
        this.bankrupt_btn.getComponent(Button).interactable = isBankruptRewardBol;
        // bankupCount = (bankupCount - 1 < 0) ? 0 : (bankupCount - 1)
        bankupCount = isBankruptRewardBol ? bankupCount : maxCount
        this.bank_tx.string = isBankruptRewardBol ? `${getMoney}银币` : "今日已领完";
        this.bank_num.string = String(bankupCount)+"/"+String(maxCount);
        if(!isBankruptRewardBol){
            if(this._checkVedioGoods()){
                return
            }
            // 全部领完，图片置灰
            this.bank_btn.getComponent(Sprite).grayscale = true;
            this.bankrupt_btn.getComponent(Sprite).grayscale = true;
        }
        this.vedioBtn.active = false;
        this.bank_btn.active = true;

        // 如果又有贵族特权和新手、回归特权，则显示贵族特权
		let isShowVipPrivilege = false;
        // 判断是否有vip特权
        let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('bankruptpack');
        if(vipPrivilege && isBankruptRewardBol){
            this.vipBubble.active = true;
            this.vipBubble.getComponent(ddzPrivilegeBubblePrefabCtr).initView(`加成${vipPrivilege}%`);
            isShowVipPrivilege = true;
        }else{
            this.vipBubble.active = false;
        }

        // 判断是否有新手、回归活动、显示气泡
        let data = GCache.Activity.getActivityCollectionConf()
        if (data == null || data == undefined || isShowVipPrivilege) {
            return;
        }
        let giftType = data['u_type'] || 1;
        let num = 0;
        data.data.forEach((item, index) => {
            if (item['tab'] == 4) {
                let privilegesData = item || {};
                // 更新特权图片
                let privileges = privilegesData['privileges'] || {};
                for (let i = 0; i < privileges.length; i++) {
                    if (privileges[i]["type"] == "bankruptsubsidy") {
                        num = privileges[i]["num"] || 0;
                    }
                }
            }
        })
        if(num > 0){
            if (giftType == 1) {
                this.additiveBubble.active = true;
                this.additiveBubbleTx.string = "新手补助次数+" + num;
            } else if (giftType == 2) {
                this.additiveBubble.active = true;
                this.additiveBubbleTx.string = "回归补助次数+" + num;
            }
        }else{
            this.additiveBubble.active = false;
            this.additiveBubbleTx.string = "";
        }

        this.scheduleOnce(()=>{
            this.additiveBubble.active = false;
        }, 3)
    }

    /** 检查视频商品信息 */
    _checkVedioGoods(){
        let data = GCache.ShopInfo.getVedioShopInfo();
        if(Utils.table_isEmpty(data)){
            console.log("检查视频商品信息，商城找不到视频的商品信息")
            return;
        }
        this.bank_tx.string = data["name"]; // 商品名称
        this.bank_num.string = ""; // 视频播放不限次数
        // 按钮显示看视频
        this.vedioBtn.active = true;
        this.bank_btn.active = false;
        // 商品ID
        this.vedioBtn.getComponent(Button).clickEvents[0].customEventData = data["gid"].toString();

        return true;
    }

    /**获取礼包数据 */
    getGiftData(){
        let temp: inf_BankRuptGiftPack = {
            role_skill: {
                skill_icon: '',
                skill_desc: ''
            },
            giftPack: []
        }
        let data = GCache.BankrupData.getNewBankUpGiftConf() as inf_BankRuptGiftPack;
        if(!Utils.table_isEmpty(data?.giftPack)){
            let length = data.giftPack.length;
            temp.role_skill = data.role_skill;
            for (let i = 0; i < length; i++) {
                let payData = GCache.ShopInfo.getPriceByGoodsSceneId(GConstants.GoodsListID.Bankruptcy, data.giftPack[i].id);
                if(!payData["isEmpty"]){
                    let _temp = data.giftPack[i]
                    _temp.payData = payData;
                    _temp.priceDsc = this._getPriceDsc(false,_temp)
                    temp.giftPack.push(_temp)
                }
            }
        }
        if(!Utils.table_isEmpty(data?.giftPack) && Utils.table_isEmpty(temp)){
            // 商城中找不到破除礼包商品信息
            console.log("商城中找不到破除礼包商品信息---", GCache.ShopInfo.getShopList())
            EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO,{ scene: GConstants.GoodsListID.Bankruptcy })
        }
        this.print("破产礼包配置：",temp)
        return temp;
    }

    updteItem(node: Node, index: number){
        let data = this._giftData.giftPack[index]        
        // 奖励名称
        node.getChildByName("name").getComponent(Label).string = data.name;
        // 价格信息
        node.getChildByName("price").getComponent(Label).string = data.priceDsc;
  
        if(!data.payData["isEmpty"]){
            // 商品图标
            let icon = node.getChildByName("icon").getComponent(Sprite)
            let levelImg = this.imgAtlas.spriteFrames["icon_" + index]
            if(levelImg != null && levelImg != undefined){
                icon.spriteFrame = levelImg
            }
            if(Utils.number_valueOf(data.payData["payID"]) == GConstants.PayType.RMB){
                let _rewardTx = "无加赠"
                if(!Utils.table_isEmpty(data.payData["reward"])){
                    if(data.payData["reward"][0]){
                        if(data.payData["reward"][0].id == GConstants.PropertyType.SILVER_COIN){
                            let money = Utils.formatMoney(data.payData["reward"][0].n,{maxLen:4, isSimplify: true});
                            _rewardTx = `加赠\n${money}`
                        }
                    }
                }
                // 加赠描述
                node.getChildByName("falg").getChildByName("rewardTx").getComponent(Label).string = _rewardTx; 
                // rmb 购买，不显示限购信息
                if(this._sel_index == -1){
                    this._sel_index = index;
                }
            }else{
                node.getChildByName("falg").active = false; //分享隐藏加赠信息
                if (data.payData["limitNum"] == 0 || data.payData["boughtNum"] < data.payData["limitNum"]) {
                    // 未达到限购次数
                    node.getChildByName("valid").active = false
                    node.getComponent(Button).interactable = true
                    if(this._sel_index == -1){
                        this._sel_index = index;
                    }
                } else {
                    // 判断是否已经达到限购次数，加上遮罩 
                    node.getChildByName("valid").active = true
                    node.getComponent(Button).interactable = false
                }
                if(Utils.number_valueOf(data.payData["limitNum"]) != 0){
                    node.getChildByName("share_tag").active = true;
                    node.getChildByName("share_tag").getChildByName("share_tx").getComponent(Label).string = `${data.payData["boughtNum"]}/${data.payData["limitNum"]}`;
                }
            }
            
            // 选中状态
            node.getChildByName("lite").active = (this._sel_index == index)
        }
    }

    /**
     * 获取价格描述信息
     * @param isPrice 
     * @param payData 
     * @returns 
     */
    _getPriceDsc(isPrice:boolean = false, payData = null){
        let tx = "已购买"
        let data = payData || this._giftData.giftPack[this._sel_index]
        if(data && !data.payData["isEmpty"]){
            let payID = data.payData["payID"]
            switch (payID) {
                case GConstants.PayType.RMB: //rmb 1
                    if(isPrice){
                        tx = `${data.payData["price"]}元`
                    }else{
                        tx = `${data.payData["price"]}元`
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

    /**点击支付 */
    onBuyClick(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_9 });
        let info = this._getPayId();
        if(info && info["payId"] != null){
            switch (info["payId"]) {
                case GConstants.PayType.RMB: //rmb 1
                    GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.KBankrupt_1;
                    EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.Bankruptcy, info["data"].id);
                    break;
                case GConstants.PayType.SHARE://分享支付
                    let self = this;
                    let _allowShareMsg = GCache.ShareInfo.shareTimeAllowed(info["data"].id, GConstants.ShareSceneConf.roomLevelGift)
                    if (_allowShareMsg['allowShare']) {
                        EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, 
                            _allowShareMsg['shareParams'], 
                            {goodsId: info["data"].id}, 
                            this.shareResult.bind(this)
                        );
                    } else {
                        // 请勿在短时间内重复分享
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `请勿在短时间内重复分享` });
                    }
                    break;
                case GConstants.PayType.VIDEO://看视频        
                    break;
                default: 
                    break;
            }
        }
    }

    /**
     * 获取当前选中礼包的支付方式
     * @returns 
     */
    _getPayId(){
        if(this._giftData?.giftPack && this._sel_index >= 0 ){
            let data = this._giftData?.giftPack[this._sel_index];
            if(data){
                return {payId: data.payData["payID"], data: data}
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
        console.log("分享------破产分享-------shareResult----", state, isSuccess, reqData)
        if(state == GConstants.ShareStateType.START){
            // 开始分享
        }else if(state == GConstants.ShareStateType.RESULT){
            // 分享结束 
            if (isSuccess == true ) {
                reqData = Utils.table_verify(reqData);        
                EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, reqData["goodsId"], GConstants.ReqUrl.shareType.shop, true);
            }
        }
    }

    /**点击领取破产补助 */
    onGetBankruptClick(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_10 });
        this._getBankruptReward();
    }

    /**选择礼包 */
    onItemClick(event: EventTouch, custom: string){
        if(Utils.number_valueOf(custom) == this._sel_index){
            let info = this._getPayId();
            if(info && info["payId"] != null && info["payId"] == GConstants.PayType.RMB){
                this.onBuyClick()
            }
            return;
        }
        this._sel_index = Utils.number_valueOf(custom)
        let children = this.content.children
        let length = children.length
        for(let i = 0; i < length; i++){
            children[i].getChildByName("lite").active = (i == Utils.number_valueOf(custom))
        }
        this.priceNode.string = this._getPriceDsc(true) 
    }

    /**点击观看视频 */
    onVedioClick(event: EventTouch, custom: string){
        Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), custom)
    }

     /** 看完视频广告发奖励 */
     __doCallBackWatchADs(status, goodsID) {
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "看广告失败" });
            return;
        }
        EventManager.dispatch(AppEvent.NET_REQ_ADS_AWARD, goodsID, GConstants.ReqUrl.shareType.shop, true)
    }

    onCloseClick(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.event_8 });
        this._getBankruptReward();
        this.node.destroy();
    }

    /**请求领取破产补助 */
    _getBankruptReward(){
        if(GCache.BankrupData.isMineBankrupt() && GCache.BankrupData.isBankruptRewardRemain()){
            // 领取破产补助
            EventManager.dispatch(AppEvent.NET_REQ_BANKRUPT);
        } else{
            if(Utils.table_isEmpty(this._giftData?.giftPack)){
                AppControler.getInstance().showToast("您的资产不足~")
            }
        }        
    }

    /** 请求看视频领奖和分享领奖返回 */
    respShareAndAdsAward(event, isSuccess, respData, reqData) {
        console.log("结算破产礼包领奖和分享领奖返回", isSuccess, respData, reqData)
        if (isSuccess == false) {
            return;
        }
        this.node.destroy();
    }

    /** 支付订单返回 */
    respPayOrder(event, isSuccess, respData, reqData) {
        console.log("respPayOrder:结算破产礼包", isSuccess, respData, reqData)
        if (isSuccess == false) {
            return;
        }
        this.node.destroy();
    }
    
    /**领取破产补助结果 */
    onBankRuptBack(){
        if(!GCache.BankrupData.isMineBankrupt()){
            this.node.destroy();
        }
    }

    onDestroy(): void {
        let isShow = GCache.Activity.isShowPiggyBank();
		if(isShow){
            EventManager.dispatch(AppEvent.NOTIFY_ACTIVITY_VIEW_OPEN,{module: "PiggyBankPrefab"})
			GCache.Activity.updatePiggyBankRemainPopNum();
		}
    }
}