
import { _decorator, EventTouch, instantiate, Label, Node, ScrollView, Sprite } from 'cc';
import { APPState } from '../../../config/GameConfig';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { shopGoodsPrefabCtr } from './shopGoodsPrefabCtr';

const { ccclass, property, menu } = _decorator;

/**
 * Name = mallPrefabCtr
 * URL = db://assets/package/hall/scripts/mallPrefabCtr.ts
 * Time = Tue Sep 13 2022 15:54:48 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 商城模块
 */

@ccclass('mallPrefabCtr')
@menu('prefab/hall/mallPrefabCtr')
export class mallPrefabCtr extends BaseComponent {
    //银币页面节点
    @property({ tooltip: "银币页面节点", type: Node })
    private silverView: Node | null = null;
    //银币商品根节点
    @property({ tooltip: "银币根节点", type: Node })
    private silverCoinLayer: Node | null = null;


    @property({ tooltip: "银币节点", type: Label })
    private node_money: Label | null = null;
    
    @property({ tooltip: "商品列表", type: ScrollView })
    private good_scrollview: ScrollView | null = null;

    // 克隆的商品节点
    @property({ tooltip: "克隆的商品节点", type: Node })
    private cloneItemNode: Node | null = null;

    //道具页面节点
    @property({ tooltip: "道具页面节点", type: Node })
    private propView: Node | null = null;
    //道具根节点
    @property({ tooltip: "道具根节点", type: Node })
    private propViewLayer: Node | null = null;
    @property({ tooltip: "道具列表", type: ScrollView })
    private prop_scrollview: ScrollView | null = null;

    //装扮页面节点
    @property({ tooltip: "装扮页面节点", type: Node })
    private makeupView: Node | null = null;
    //装扮根节点
    @property({ tooltip: "装扮根节点", type: Node })
    private makeupViewLayer: Node | null = null;
    @property({ tooltip: "装扮列表", type: ScrollView })
    private makeup_scrollview: ScrollView | null = null;


    @property({ tooltip: "银币tab", type: Node })
    private tabMoney: Node | null = null;

    @property({ tooltip: "道具tab", type: Node })
    private tabProp: Node | null = null;

    @property({ tooltip: "装扮tab", type: Node })
    private tabMakeup: Node | null = null;

    //页面节点缓存
    mallViewLayer = {};
    //页面商品根节点缓存
    goodsRootLayer = {};
    //页面商品根节点缓存
    scrollViewList = {};

    //当前展示页面
    currentScene: number = null;
    
    //当前选中物品ID
    currowChooseGoodsID: number = null;
    //当前选中道具ID
    currowChoosePropsID: number = null;
    /** 当前支付场景 */
    payScene = null;
    /** 上一个跳转过来的付费场景 */
    private _FowardPayScene: string = null;


    private _isOnload = false;

    private _clickGoodItemCallBack = null;
    private _clickPropItemCallBack = null;
    /** 读取前后台记录的时间 */
    private _isStartCountDown = true;
    /** 当前分享的data */
    private _currowShareData = null;
  
    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        /**通知:商品有更新 */
        this.addModelListener(AppEvent.NOTIFY_GOODS_CHANGE, this.refreshViewByData);
        /**通知:商品列表数据更新 */
        this.addModelListener(AppEvent.ACTIVITY_SHOPLIST_UPDATE, this.refreshViewByScene);
        //前后台事件
        this.addModelListener(AppEvent.SYS_SHOW_OR_HIDE, this.processApplicationActions)
        //玩家资产更新
        this.addModelListener(AppEvent.USER_UPDATE_PROPERTY, this.updatePropty);
        /**支付成功 */
        this.addModelListener(AppEvent.NOTIFY_PAY_SUCCESS, this.respPaySuccess);
    }

    onLoad() {
        this.mallViewLayer = {
            [GConstants.ShopBigTabType.SILVER_COIN]: this.silverView,
            [GConstants.ShopBigTabType.PROPS]: this.propView,
            [GConstants.ShopBigTabType.MAKEUP]: this.makeupView,
        };
        this.goodsRootLayer = {
            [GConstants.ShopBigTabType.SILVER_COIN]: this.silverCoinLayer,
            [GConstants.ShopBigTabType.PROPS]: this.propViewLayer,
            [GConstants.ShopBigTabType.MAKEUP]: this.makeupViewLayer,
        };
        this.scrollViewList = {
            [GConstants.ShopBigTabType.SILVER_COIN]: this.good_scrollview,
            [GConstants.ShopBigTabType.PROPS]: this.prop_scrollview,
            [GConstants.ShopBigTabType.MAKEUP]: this.makeup_scrollview,
        };

        this.getComp();
        this.initView(true);
        AppControler.getInstance().refreshProperty(); // 刷新资产
    };
    start() {
        this._isOnload = true;
        this._clickGoodItemCallBack = Utils.handler(this, this.onClickPay);
        this.initView();
        // 根据BigTab请求拉取对应商城配置
        if(this.currentScene == GConstants.ShopBigTabType.PROPS){
            EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: GConstants.GoodsListID.MarketProp });
        }else{
            EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: GConstants.GoodsListID.MarketSilver });
        }
    };

    getComp() {
        let comp = this.node.getComponent(DelegateComponent)
        if (comp) {
            let param = comp.getParams();
            param = Utils.table_verify(param);
            //获取上一个付费场景
            this._FowardPayScene = (param["pay_scene"] || null);
            this.currentScene = (param["id"] != null ? param["id"] : GConstants.ShopBigTabType.SILVER_COIN);
            this.updatePayScene();
        }
    }
    //初始化界面
    initView(isOnload = false) {
        // 初始化界面展示次数
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.mall_4 });
        if (isOnload) {
            this.cloneItemNode.active = false;
            // for (let key in this.mallViewLayer) {
            //     let pageNode = this.mallViewLayer[key];
            //     pageNode.active = false;
            // }
            // this._updatePos();
        } else {
            this.updateView();
        }
        this.updatePropty();
    }

    // 对齐顶部状态栏位置
    // _updatePos(){
    //     let rect = AppControler.getInstance().getTopBarRect()
    //     if(rect != null){
    //         // let menu_widget = this.node_menu.getComponent(Widget)
    //         let menu_trans = this.node_menu.getComponent(UITransform)
    //         let tips_widget = this.node.getChildByName('notice').getComponent(Widget)
    //         let tips_trans = this.node.getChildByName('notice').getComponent(UITransform)
    //         let tab_widget = this.node.getChildByName('tabs').getComponent(Widget)
    //         let tab_trans = this.node.getChildByName('tabs').getComponent(UITransform)
    //         let silver_widget = this.silverView.getComponent(Widget)
    //         let silver_trans = this.silverView.getComponent(UITransform)
    //         // menu_widget.top = rect.top; // 顶部菜单位置
    //         menu_trans.height = rect.height + rect.top; // 顶部菜单位置大小
    //         money_widget.top = menu_trans.height + 20; // 资产栏位置
    //         tips_widget.top = money_widget.top + money_trans.height + 20; // 提示位置
    //         tab_widget.top = money_widget.top + money_trans.height + 20 + tips_trans.height; // tab位置
    //         silver_widget.top = tab_widget.top + tab_trans.height + 20; // 中间区域内容位置
    //         silver_trans.height = silver_trans.height - rect.top; // 中间区域内容大小
    //         this.propView.getComponent(Widget).top = silver_widget.top
    //         this.propView.getComponent(UITransform).height = silver_trans.height
    //         this.good_scrollview.getComponent(UITransform).height = silver_trans.height;//scrollview大小修改
    //         this.prop_scrollview.getComponent(UITransform).height = silver_trans.height;//scrollview大小修改
    //     }
    // }

    respPaySuccess(event, param){
        if(param?.type == 4){
            //请求商城银币数据
            EventManager.dispatch(AppEvent.NET_REQ_GOODS_INFO, { scene: GConstants.GoodsListID.MarketSilver}); 
        }
    }
    getShopData(type = null) {
        let res = GCache.ShopInfo.getDataList(type);
        return Utils.clone(res);
    }

    /**商城数据有更新 */
    refreshViewByData(event, data) {
        if (!this._isOnload) {
            return;
        }
        console.log("商城数据有更新 或则角色刷新，或兑换成功===>>>", data);
        this.updateView();
    }

    /** 商城页签数据有关系 */
    refreshViewByScene(event, scene) {
        if (this.currentScene != scene) {
            return;
        }
        this.updateView();
    }

    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        if (this._isStartCountDown != true) {
            return;
        }
        //先后台再前台
        this.print(`[商城前后台事件]:${state == APPState.SHOW && "前台" || "后台"}`);
        if (state == APPState.SHOW) {
            this._isStartCountDown = false;
            let isCanShare = GCache.ShareInfo.checkCanShareToFriend()
            console.log('gid', isCanShare, this._currowShareData)
            if (isCanShare == true && this._currowShareData) {
                EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, this._currowShareData, GConstants.ReqUrl.shareType.shop, true)
            } else {
                // 判断有gid是分享再提示
                if (this._currowShareData) {
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.shareFailMsg });
                }
            }

        } else if (state == APPState.HIDE) {
            //后台事件开始计时
            GCache.ShareInfo.recodeShareFriendStart()
        }
    }
    
    // 当前资产
    updatePropty(){
        this.node_money.string = Utils.formatMoney(GCache.User.getUserMoneyByID(GConstants.PropertyType.SILVER_COIN) ,{maxLen:4, isSimplify: true});
        let _activityCardGodData = GCache.Activity.getCardGodConf();
        if(_activityCardGodData){
            // 有牌神令数据，则成功之后更新其数据
            EventManager.dispatch(AppEvent.NET_REQ_CARD_GOD_CONFIG);
        }
    }

    /**设置远端图片 */
    setSpriteFrameByRemote(node, path) {
        if (Utils.string_isHttp(path)) {
            let self = this;
            resLoader.loadRemote(path, { ext: '.jpg' }, (err, imageAsset) => {
                if (!imageAsset) { //资源可能还在加载中
                    return
                }
                if (!self.node || self.node.isValid == false) {
                    return;
                }
                let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
                if (spriteFrame) {
                    node.getComponent(Sprite).spriteFrame = spriteFrame;
                    node.active = true;
                }
            })
        }
    }
 
    /**刷新商城页面 */
    updateView() {
        if (this.currentScene == null) {
            this.currentScene = GConstants.ShopBigTabType.SILVER_COIN;
            this.updatePayScene();
        }
        for (let key in this.mallViewLayer) {
            let pageNode = this.mallViewLayer[key];
            if (key == String(this.currentScene)) {
                pageNode.active = true;
            } else {
                pageNode.active = false;
            }
        }
        this.updateTabStatus();
        this.updateCenterLayout();
    }

    /** 更新中间商品界面 */
    updateCenterLayout() {
        this.showGoodsList(this.currentScene);
    }
    //更新支付场景ID
    updatePayScene() {
        console.log('更新了支付场景,updatePayScene')
        switch (this.currentScene) {
            case GConstants.ShopBigTabType.SILVER_COIN:
                this.payScene = GConstants.PayModel.shop_silver_coin;
                break;
            case GConstants.ShopBigTabType.PROPS:
                this.payScene = GConstants.PayModel.shop_props;
                break;
            default:
                this.payScene = GConstants.PayModel.shop_dress;
                break;
        }
    }
    /**显示商品列表 */
    showGoodsList(goodsType: number) {
        let scrollview = this.scrollViewList[goodsType];
        let rootLayer = this.goodsRootLayer[goodsType];

        // 显示当前页
        Object.keys(this.mallViewLayer).forEach((type) => {
            this.mallViewLayer[type].active = (Number(type) == goodsType);
        })

        let offset = scrollview.getScrollOffset()
        let goodsData = this.getShopData(goodsType);
        goodsData = Utils.table_verify(goodsData, true);
        goodsData = this.dealGoodsSort(goodsData);
        console.log('当前渲染的商品', goodsData)
        let childrens = rootLayer.children;
        var maxlen = goodsData.length > childrens.length ? goodsData.length : childrens.length;
        for (let i = 0; i < maxlen; i++) {
            if(i >= goodsData.length){
                if(childrens[i]){
                    childrens[i].destroy();
                }
            }else{
                let nodeItem = childrens[i] || instantiate(this.cloneItemNode)
                rootLayer.addChild(nodeItem);
                let comp = nodeItem.getComponent(shopGoodsPrefabCtr);
                comp.goodsData = goodsData[i];  //赋值渲染数据           
                comp.clickCallback = this._clickGoodItemCallBack;
                nodeItem.active = true;
            }
        }
        scrollview.scrollToOffset(offset); // 偏移位置
    }

    /** 点击了页签 */
    onClickPageView(event: EventTouch) {
        //EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let goodData = event.target["GoodData"];
        if (Utils.table_isEmpty(goodData)) {
            return;
        }
        console.log("点击了页签==>", event.target["GoodData"]);
        console.log("即将跳转==>", goodData["item_url"])
        if (goodData["item_url"] != null) {
            //EventManager.dispatch(AppEvent.VIEW_UI_JUMP, { url: goodData["item_url"] })
        }
    }

    // 点击支付
    onClickPay(event: EventTouch) {
        AppControler.getInstance().reportClickEvent("mall_3");
        let nodeGoodItem: Node = event.target.parent;
        let nodeGoodItemComp = nodeGoodItem.getComponent(shopGoodsPrefabCtr);
        let goodsID = Utils.table_verify(nodeGoodItemComp.goodsData)["gid"];
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.mall_3, body: { gsubname: goodsID } });
        if (!goodsID) {
            return
        }
        this.currowChooseGoodsID = goodsID;
        if(this.currowChooseGoodsID == null){
            return;
        }
        //以最新的缓存数据为准再次查找数据
        let goodsData = GCache.ShopInfo.getShopDataByGoodsID(this.currowChooseGoodsID)
        if(goodsData == null){
            return;
        }
        console.log('普通商品点击===>，在缓存里查找对应的数据', goodsData)
        this.payProcess(goodsData)
    }

    /**先走一遍支付流程 */
    payProcess(goodsItem) {
        let payData = GCache.ShopInfo.getPriceByGoodsSceneId(this.currentScene, this.currowChooseGoodsID);
        console.log('当前要支付的商品', goodsItem, '缓存查到的支付的信息', payData)
        // 如果超过最大购买数量，直接弹出提示
        if (Utils.number_valueOf(goodsItem.limit_buy_way) == 1 && Utils.number_valueOf(goodsItem.bought_num) > 0 && Utils.number_valueOf(goodsItem.bought_num) >= Utils.number_valueOf(goodsItem.limit_buy_num)) {
            return EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "已超过最大次数上限" })
        }
        let self = this
        switch (goodsItem.currency) {
            case GConstants.PayType.RMB: //rmb 1
                //获取人民币类型
                let param = {
                    title: "商品内容",
                    itemData: goodsItem,
                    // isConfirm: goodsItem.specialDesc ? false : true, //没有加赠 值为 'true  
                    isConfirm: false, //没有加赠 值为 'false  
                    callFunc: (pData) => {
                        //模拟支付
                        self.__paySure(pData, { payID: GConstants.PayType.RMB, price: goodsItem.price });
                    }
                }
                PopupController.getInstance().onOpenView("", UIID.BuyDialogPrefab, param);
                break;
            case GConstants.PayType.SILVER: //银币支付 2
                //银币购买道具
                if (this.currentScene == GConstants.ShopBigTabType.PROPS) {
                    //考虑配置多种支付
                    return this.willShowBuyPropDialog(goodsItem, { payID: payData['payID'], price: payData['price'] });
                }
                break;
            case GConstants.PayType.TICKET://兑换券支付
                break;
            case GConstants.PayType.SHARE:
                AppControler.getInstance().reportClickEvent("mall_10");
                // 判断是否可以分享 返回分享的参数和距离下次分享的时间
                let _allowShareMsg = GCache.ShareInfo.shareTimeAllowed(goodsItem['gid'], GConstants.ShareSceneConf.shopshare)
                if (_allowShareMsg['allowShare']) {
                    Platform.shareWXFriends(_allowShareMsg['shareParams'], Utils.handler(self, self.__doCallBackShare), _allowShareMsg['gid'])
                } else {
                    // 请勿在短时间内重复分享
                    EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: `请在${_allowShareMsg['nextSharetime']}秒后再次分享` });
                }
                break;
            case GConstants.PayType.VIDEO://看视频
                AppControler.getInstance().reportClickEvent("mall_11");
                Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), goodsItem['gid'])
                break;
        }
    }
    /** 分享完商品发放奖励发奖励 */
    __doCallBackShare(data) {
        this._currowShareData = data;
        this._isStartCountDown = true;
    }
    /** 看完视频广告发奖励 */
    __doCallBackWatchADs(status, goodsID) {
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "看广告失败" });
            return;
        }
        EventManager.dispatch(AppEvent.NET_REQ_ADS_AWARD, goodsID, GConstants.ReqUrl.shareType.shop, true)
    }
    /** 即将显示购买道具弹窗 */
    willShowBuyPropDialog(goodData, payData) {
        // if (GCache.User.getUserMoneyByID(0) + 3000 < payData.price) {
        //     //银币不够且只有一个方式 跳转商城购买 商城内不用跳转
        //     EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "银币不足" });
        // } else {
        //     let param = {
        //         goodsId: goodData["gid"],
        //         scene: GConstants.PayModel.shop_props
        //     }
        //     PopupController.getInstance().onOpenView("", UIID.BuyPropDialogPrefab, param);
        // }
        let param = {
            goodsId: goodData["gid"],
            scene: GConstants.PayModel.shop_props
        }
        PopupController.getInstance().onOpenView("", UIID.BuyPropDialogPrefab, param);
    }
    /**支付确认 */
    __paySure(data, payData) {
        if (Utils.table_isEmpty(data) || Utils.table_isEmpty(payData)) {
            return;
        }
        switch (payData.payID) {
            case GConstants.PayType.SILVER:
                // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "调接口去开始兑换" });
                break;
            case GConstants.PayType.RMB:
                GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.kHallMarketGold;
                EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.ShopBigTabType.SILVER_COIN, data.gid);
                break;
        }
    }

    //点击返回按钮
    onClickReturn(event: EventTouch) {
        this.node.destroy();
    }

    // 点击tab
    onClickTab(event, data:any){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        
        if(data == this.currentScene){
            return;
        }
        this.currentScene = data;
        let reportStr = "mall_1";
        if(this.currentScene == GConstants.ShopBigTabType.PROPS) {
            reportStr = "mall_2";
        } 
        else if(this.currentScene == GConstants.ShopBigTabType.MAKEUP) {
            reportStr = "mall_3";
        } 
        AppControler.getInstance().reportClickEvent(reportStr);

        this.updatePayScene();
        this.updateView();
    }

    // 更新tab状态
    updateTabStatus(){
        if(this.currentScene == GConstants.ShopBigTabType.SILVER_COIN){
            this.tabMoney.getChildByName('active').active = true;
            this.tabProp.getChildByName('active').active = false;
            this.tabMakeup.getChildByName('active').active = false;
        }else if(this.currentScene == GConstants.ShopBigTabType.PROPS){
            this.tabMoney.getChildByName('active').active = false;
            this.tabProp.getChildByName('active').active = true;
            this.tabMakeup.getChildByName('active').active = false;
        } else {
            this.tabMoney.getChildByName('active').active = false;
            this.tabProp.getChildByName('active').active = false;
            this.tabMakeup.getChildByName('active').active = true;
        }
    }

    // 处理商品排序
    dealGoodsSort(data: Array<any>){
        let sortData = Utils.clone(data || []);
        let canBuyGoods = [];
        let canNotBuyGoods = [];
        sortData.forEach(item => {
            if(item['limit_buy_way'] > 0 && item['bought_num'] >= item['limit_buy_num']){
                // 超过最大购买数量的商品
                canNotBuyGoods.push(item);
            }else{
                // 未超过最大购买数量的商品
                canBuyGoods.push(item);
            }
        });
        canBuyGoods.sort((a, b) => {
            return a['sort'] - b['sort'];
        });
        canNotBuyGoods.sort((a, b) => {
            return a['sort'] - b['sort'];
        });
        return canBuyGoods.concat(canNotBuyGoods);
    }


    //销毁
    onDestroy() {
        // EventManager.dispatch(AppEvent.SYS_PLAY_MUSIC_LAST);
    };

}

