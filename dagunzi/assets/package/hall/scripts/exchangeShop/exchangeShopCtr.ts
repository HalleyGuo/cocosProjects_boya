/**
 * Name = exchangeShopCtr
 * URL = db://assets/package/hall/modules/exchangeShop/exchangeShopCtr.ts
 * Time = Thu May 09 2024 11:37:40 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 兑换商城首页
 */

import { Button, Color, EventTouch, instantiate, Label, Node, Widget, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { inf_DiamondShopConfig, inf_DiamondTabConfig } from '../../../base/framework/InterfaceDefines';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { PopupController } from '../../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('exchangeShopCtr')
@menu('prefab/exchange/exchangeShopCtr')
export class exchangeShopCtr extends BaseComponent {
    @property({ tooltip: "顶部菜单区域", type: Widget })
    private menuNode: Widget | null = null;
    @property({ tooltip: "资产栏区域", type: Widget })
    private toolBarNode: Widget | null = null;
    @property({ tooltip: "分类菜单栏区域", type: Widget })
    private tabNode: Widget | null = null;
    @property({ tooltip: "列表内容区域", type: Widget })
    private contentNode: Widget | null = null;



    @property({ tooltip: "当前资产", type: Label })
    private moneyTx: Label | null = null;
    @property({ tooltip: "兑换券", type: Label })
    private couponTx: Label | null = null;
    @property({ tooltip: "列表容器", type: Node })
    private content: Node | null = null;
    @property({ tooltip: "列表item", type: Node })
    private cloneItem: Node | null = null;
    @property({ tooltip: "tabitem", type: Node })
    private tabItem: Node | null = null;
    @property({ tooltip: "tab容器", type: Node })
    private tabContent: Node | null = null;
    @property({ tooltip: "buy按钮", type: Node })
    private buyBtn: Node | null = null;

    //玩法选中颜色
	private tabColor = {
		sel: new Color(182, 85, 14),
		unSel: new Color(255, 255, 255),
	}
    /**当前选中的tab标签索引 */
    private _tabIndex: number = 0;
    /**当前选中的商品索引 */
    private _goodsIndex: number = 0;
    /**tab列表 */
    private _tabList = []
    /**tab下的商品列表 */
    private _goodsList = []
    /**当前tab标签数据 */
    private _curTabData: inf_DiamondTabConfig = null
    /**兑换券数量 */
    private _dhqNum: number = 0;
    
    // 定义需要监听的事件
    event_defents = {
        [AppEvent.VIEW_DIAMOND_REFRESH]: "updateView",
        [AppEvent.USER_UPDATE_PROPERTY]: "updatePropty", 
        [AppEvent.UPDATE_USER_EXCHANGE_TICKET_CHANGE]: "updateDHQ",
    }

    onLoad() {

    };


    start() {
        // let rect = AppControler.getInstance().getTopBarRect()
		// if(rect != null){
        //     // let height = this.toolBarNode.getComponent(UITransform).height
        //     // this.toolBarNode.top = rect.top + rect.height /2 - height/2;
        //     this.toolBarNode.right = rect.right + 50;
		// 	this.toolBarNode.updateAlignment();
		// }
        this.scheduleOnce(()=>{
            this.initView();
        }, 0)
    };

    /** 初始化界面 */
    initView() {
        this.updatePropty();
        this.initTabView();
    };

    initPropty(){
        // 银币
        this.moneyTx.string = Utils.formatMoney(GCache.User.getUserMoneyByID(),{maxLen:4, isSimplify: true});
        // 兑换券数量
        this.updateDHQ();
    }

    updatePropty(){
        // 银币
        this.moneyTx.string = Utils.formatMoney(GCache.User.getUserMoneyByID(),{maxLen:4, isSimplify: true});
        // 兑换券数量
        this._dhqNum = GCache.User.getUserMoneyByID(GConstants.PropertyType.DIAMOND) || 0;
        this.couponTx.string = Utils.formatMoney(this._dhqNum,{maxLen:4, isSimplify: true});
    }

    updateDHQ(){
        let dhq = GCache.BackPack.getDataByBoxItemID(58);
        this._dhqNum = dhq ? dhq.number : 0
        // 兑换券数量
        this.couponTx.string = Utils.formatMoney(this._dhqNum,{maxLen:4, isSimplify: true});
    }

    /**初始化tab */
    initTabView(){
        this._tabList = GCache.ExchangeShop.getExchangeData();
        if(!Utils.table_isEmpty(this._tabList)){
            for(let i = 0, len = this._tabList.length; i < len; i++){
                let item = instantiate(this.tabItem);
                this.tabContent.addChild(item);
                item.active = true;
                this._updateTabItem(item, this._tabList[i], i);
            }
            this.showShopListView();
        }
    }
    
    /** 更新tabitem */
    _updateTabItem(node: Node, data:inf_DiamondTabConfig, index: number){
        let name = node.getChildByName("name").getComponent(Label);
        let tag = node.getChildByName("tag").getComponent(SpriteLoad);
        let tab_sel = node.getChildByName("tab_sel")
        name.string = data.name;
        if(Utils.string_isHttp(data.event_icon)){
            tag.setRemoteUrl(data.event_icon);//设置角标
            tag.node.active = true;
        }
        // 字体颜色
        name.color = index == this._tabIndex ? this.tabColor.sel : this.tabColor.unSel;
        // 点击事件透传的数据
        node.getComponent(Button).clickEvents[0].customEventData = index.toString();
        // 选中时显示底部bar
        tab_sel.active = (index == this._tabIndex);
    }
    
    /** 更新界面 */
    updateView(event, param) {
        if(param?.tag == "shopList"){
            this.updateShopListView(param.info);
        }else if(param?.tag == "buy" && param["gid"] != null && param["goods"] != null){
            // 购买商品
            let child = this.content.children;
            let update = false;
            for(let i = 0, len = child.length; i < len; i++){ 
                if(this._goodsList[i].gid == param["gid"]){
                    this._goodsList[i] = param.goods
                    this._updateShopItem(child[i], this._goodsList[i]);
                    update = true;
                    break;
                }
            }
            // if(update){
            //     this._updateByBtnState(param.goods);
            // }
            this.updatePropty();
        }
    };

    /**点击tab标签 */
    onClickTab(event: EventTouch, custom: string) {
        if(this._tabIndex == Number(custom)){
            return
        }
        this._goodsIndex = 0
        this._tabIndex = Number(custom);
        let child = this.tabContent.children;
        for(let i = 0, len = child.length; i < len; i++){
            child[i].getChildByName("tab_sel").active = (i == this._tabIndex);
            child[i].getChildByName("name").getComponent(Label).color = (i == this._tabIndex) ? this.tabColor.sel : this.tabColor.unSel;
        }
        this.showShopListView();
    }

    /**显示兑换商城列表数据 */
    showShopListView(){
        let data = this._tabList[this._tabIndex] as inf_DiamondTabConfig;
        this._curTabData = data;
        let list = GCache.ExchangeShop.getShopListByType(data.id,data.showtype)
        this.updateShopListView(list);
    }

    updateShopListView(list){
        this.content.removeAllChildren();
        if(Utils.table_isEmpty(list)){
            // 对应的商品列表为空
            // this.buyBtn.active = false;
            this._goodsList = [];
            return;
        }
        this._goodsList = list;
        // this.buyBtn.active = true;
        if(this._goodsIndex == 0){
            this._goodsIndex = Number(list[0].gid);
        }
        let defaultData = null;
        for(let i = 0, len = list.length; i < len; i++){
            let item = instantiate(this.cloneItem);
            this.content.addChild(item);
            item.active = true;
            this._updateShopItem(item, list[i]);
            if(this._goodsIndex != 0 && this._goodsIndex == list[i].gid){
                defaultData = this._goodsList[i]
            }
        }
        if(defaultData == null){
            defaultData = this._goodsList[0];
            this._goodsIndex = defaultData.gid;
        }
        // this._updateByBtnState(defaultData);
    }

    /**刷新商品列表item */
    _updateShopItem(node, data: inf_DiamondShopConfig){
        let label_name = node.getChildByName("label_name").getComponent(Label);
        let icon = node.getChildByName("icon").getComponent(SpriteLoad);
        // let img_select = node.getChildByName("img_select");
        let label_num = node.getChildByName("img_numbg").getChildByName("label_num");//限购数量
        let label_price = node.getChildByName("proptyNode").getChildByName("label_price").getComponent(Label);

        label_name.string = data.gname;
        label_price.string = (data.is_limit_time == 1 ? data.limit_time_diamond : data.diamond).toString();
        if(Utils.string_isHttp(data.url)){
            icon.setRemoteUrl(data.url);
        }
        node.getComponent(Button).clickEvents[0].customEventData = data.gid.toString();
        // img_select.active = (data.gid == this._goodsIndex)
        if(data.is_limit_num){
            // 限购
            label_num.getComponent(Label).string = `${data.exchange}/${data.limit_per_user}`
            node.getChildByName("img_numbg").active = true;
        }
    }

    /**点击兑换商品 */
    onClickShopItem(event: EventTouch, custom: string) {
        this._goodsIndex = Number(custom);
        this.onClickExchange(null, '');
    }

    // /**更新底部按钮状态 */
    // _updateByBtnState(data:inf_DiamondShopConfig){
    //     let tx = this.buyBtn.getChildByName("tx").getComponent(Label)
    //     let interactable = true;
    //     let str = "立即兑换"
    //     if(Number(data?.gnum) == 0 || data.allow_status == GCache.ExchangeShop.ALLOW_STATUS.OVER){
    //         // 兑换物品总数量用完时，按钮为置灰的[暂无库存]，按钮点击无效
    //         str = "暂无库存";
    //         interactable = false;
    //     } else if(data.allow_status == GCache.ExchangeShop.ALLOW_STATUS.LIMIT ||
    //         (data.limit_per_user > 0 && data.exchange >= data.limit_per_user)){
    //         // 有限兑换
    //         // 物品兑换总数或个人今日兑换达到兑换上限时，按钮为置灰的[今日上限]，按钮点击无效
    //         str = "今日上限";
    //         interactable = false;
    //     }      
    //     this.buyBtn.getComponent(Button).interactable = interactable
    //     tx.string = str;
    //     this.buyBtn.getComponent(Sprite).grayscale = !interactable;
    // }

    /**
     * 兑换商城帮助说明
     * @param event 
     * @param custom 
     */
    onClickHelp(event: EventTouch, custom: string) {
        AppControler.getInstance().reportClickEvent("activity_10")
        let helpInfo = GCache.ExchangeShop.getHelpInfo();
        if(Utils.string_isEmpty(helpInfo["capdescribe"])){
            return;
        }
        let param = {
            txt_desc: helpInfo["capdescribe"], //正文内容
            notshowClose: false,
            alignLeftTop: true,
            buttonsMap: [{}],
        }
        PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
        
    }
    /**
     * 点击查看兑换券规则说明
     * @param event 
     * @param custom 
     */
    onClickCouponRules(event: EventTouch, custom: string) {
        AppControler.getInstance().reportClickEvent("activity_11")
        let helpInfo = GCache.ExchangeShop.getHelpInfo();
        if(Utils.table_isEmpty(helpInfo["caption"])){
            return;
        }
        PopupController.getInstance().onOpenView("", UIID.ExchangeHelpPrefab, helpInfo["caption"])
    }
    /**点击打开背包 */
    onClickBag(event: EventTouch, custom: string) {
        PopupController.getInstance().onOpenView("", UIID.PlayerInfoCenter, {'tab': 'bag'}, null, null, true);
    }
    /**点击打开兑换记录 */
    onClickHistory(event: EventTouch, custom: string) {
        AppControler.getInstance().reportClickEvent("activity_9")
        PopupController.getInstance().onOpenView("", UIID.ExchangeHistoryPrefab, null, null, null, true)
    }
    /**点击兑换 */
    onClickExchange(event: EventTouch, custom: string) {
        console.log("点击兑换")
        if(Utils.table_isEmpty(this._goodsList)){
            AppControler.getInstance().showToast("兑换商城数据为空");
            return;
        }
        this._goodsList.forEach((data) => {
            if(data.gid == this._goodsIndex){
                let price = data.is_limit_time == 1 ? data.limit_time_diamond : data.diamond;
                if(this._dhqNum < price){
                    AppControler.getInstance().showToast("您的兑换券不足，无法进行兑换！");
                    return;
                }
                PopupController.getInstance().onOpenView("", UIID.ExchangeViewPrefab, {goods: data, tabData: this._curTabData}, null, null, true);
            }
        })
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        GCache.ExchangeShop.reset();
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };
}