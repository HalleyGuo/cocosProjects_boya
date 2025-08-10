
import { Button, EventTouch, Label, Node, Sprite, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';

const { ccclass, property, menu } = _decorator;

/**
 * Name = buyPropDialogCtr
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 购买道具通用弹窗
 */

@ccclass('buyPropDialogCtr')

//方便编辑器识别的菜单项目
@menu('vc/buyPropDialogCtr')


export class buyPropDialogCtr extends BaseComponent {

    //道具父节点
    @property({ tooltip: "道具父节点", type: Node })
    nodeCenter: Node = null!;
    //道具节点
    @property({ tooltip: "道具节点", type: Node })
    nodeItem: Node = null!;

    //购买按钮节点
    @property({ tooltip: "购买按钮节点", type: Node })
    btnBuy: Node = null!;

    // //购买按钮节点-icon
    // @property({ tooltip: "购买按钮节点-icon", type: Sprite })
    // btnBuyIcon: Sprite = null!;

    //购买总price
    @property({ tooltip: "购买总price", type: Label })
    buyPrice: Label = null!;

    //购买数量
    @property({ tooltip: "购买数量", type: Label })
    itemNum: Label = null!;

    //物品说明
    @property({ tooltip: "物品说明", type: Label })
    itemDesc: Label = null!;

    //增加按钮节点
    @property({ tooltip: "增加按钮节点", type: Node })
    btnAdd: Node = null!;
    //减少按钮节点
    @property({ tooltip: "减少按钮节点", type: Node })
    btnCut: Node = null!;


    //当前传递的参数
    private _currowParam = {
        /** 商品ID */
        goodsId: null,
        /** 分类ID（可不传） */
        itmeId: null,
        /** 支付场景 */
        scene: null,
        /** 是否来自游戏 */
        fromGame: false,
        /** 付费场景 */
        pay_scene: null
    };

    private _currowViewParam = {
        num: 1,
        payInfo: null
    };
    //fromGame:false
    // goodsId: goodid,
    // itmeId: GConstants.GoodItemIDs.SIGN_CARD,
    // scene: GConstants.PayModel.sign_card


    onInitModuleEvent() {
        //添加兑换结果监听
        this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)
    }
    onLoad() {
        AppControler.getInstance().reportClickEvent("mall_5");
        this.getParams();
        this.initView();
    };

    start() {
        if (Utils.table_isEmpty(this._currowParam)) {
            this.scheduleOnce(() => {
                this.node.destroy();
            });
            return;
        }
        this.updateView();
    };

    getParams() {
        let comp;
        comp = this.node.getComponent("DelegateComponent")
        if (comp) {
            let params = comp.getParams();
            if (Utils.table_isEmpty(params)) {
                this._currowParam = null;
                return;
            }
            this._currowParam = params;
        }
    }

    initView() {
        this.btnBuy.active = false;
        this.nodeCenter.active = false;
    }

    updateView() {
        let isExitGoods = GCache.ShopInfo.isExitByGoodsid(this._currowParam.goodsId);
        console.log("购买道具界面传递的参数", this._currowParam, isExitGoods)
        if (isExitGoods == false) {
            if (this._currowParam.itmeId != null) {
                let temp = GCache.ShopInfo.getPriceByResId(GConstants.ShopSmallTabType.PROPS, this._currowParam.itmeId);
                this._currowParam.goodsId = temp.goodsID;
            } else {
                return;
            }
        }

        let config = {
            num: 1,
            payInfo: GCache.ShopInfo.getPriceByResId(GConstants.ShopSmallTabType.PROPS, this._currowParam.goodsId),
        }
        this._currowViewParam = config;
        console.log("输出商品信息：", this._currowViewParam);
        let item = this.nodeItem.getChildByName("node_img");
        let name = this.nodeItem.getChildByName("label_name");
        this.setSpriteFrame(item, config.payInfo.icon);
        name.getComponent(Label).string = config.payInfo.name || "";
        this.itemDesc.string = config.payInfo.desc || "无";
        this.updateBuyConf();
        this.updateOptBtnState();
        this.btnBuy.active = true;
        this.nodeCenter.active = true;

    }
    //更新购买价格和货币图标显示
    updateBuyConf() {
        console.log('this._currowViewParam', this._currowViewParam)
        console.log('渲染价格', this._currowViewParam.payInfo.payID, GConstants.PayType.SILVER)
        // if (this._currowViewParam.payInfo.payID == GConstants.PayType.SILVER) {
        //     let path = GameRes.Picture_Hall_Coin_bg;
        //     let self = this;
        //     this.getPreLoaderRes(path.bundle, path.path, ImageAsset, (imgAssert: ImageAsset) => {
        //         if (!self.btnBuyIcon || self.btnBuyIcon.isValid == false) {
        //             return;
        //         }
        //         let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imgAssert)
        //         if (spriteFrame) {
        //             self.btnBuyIcon.spriteFrame = spriteFrame;
        //         }
        //     })
        // }
        //道具默认银币购买 预留金条
        this.updateBuyPrice();

    }
    /** 更新购买价格 */
    updateBuyPrice() {
        let price = this._currowViewParam.payInfo.price * this._currowViewParam.num;
        this.buyPrice.string = Utils.nullToDefault(price, "--");
    }

    /** 按钮减的点击事件 */
    onClicBtnCut(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("mall_6");
        this._currowViewParam.num = this._currowViewParam.num - 1;
        this.itemNum.string = String(this._currowViewParam.num);
        this.updateBuyPrice();
        this.updateOptBtnState();
    }
    /** 按钮加的点击事件 */
    onClicBtnAdd(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("mall_6");
        this._currowViewParam.num = this._currowViewParam.num + 1;
        this.itemNum.string = String(this._currowViewParam.num);
        this.updateBuyPrice();
        this.updateOptBtnState();
    }

    /** 更新增减按钮的状态 */
    updateOptBtnState() {
        // 选择的数量大于1时，减号按钮可点击
        this.setBtnState(this.btnCut, this._currowViewParam.num > 1);
        
        // 购买数量限制最高99
        this.setBtnState(this.btnAdd, this._currowViewParam.num < 99);

        // 判断是否有限购 
        let payInfo = this._currowViewParam.payInfo;
        if (payInfo && (!payInfo.limit_buy_way || payInfo.limit_buy_way != 0)) {
            // 判断已购买的数据+当前选择的数量，是否已经超过购买限制数量
            if ((payInfo["bought_num"] + this._currowViewParam.num) >= payInfo["limit_buy_num"]) {
                // 超过数量限制，按钮不开点击
                this.setBtnState(this.btnAdd, false);
            }
        }
    }

    // 设置加减按钮状态
    setBtnState(btn, status: boolean = true) {
        btn.getComponent(Button).interactable = status;
        btn.getChildByName('active').active = status;
    }

    /** 点击了购买 */
    onClickBuy(event: EventTouch) {
        console.log('点击了购买')
        AppControler.getInstance().reportClickEvent("mall_9");
        let res = this._checkProperty();
        if (res) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: res[1] });
            // let jump_temp = {
            //     //银币跳转道具
            //     [GConstants.PayType.SILVER]: GConstants.ShopBigTabType.PROPS,
            //     //人民币跳转银币 
            //     [GConstants.PayType.RMB]: GConstants.ShopBigTabType.SILVER_COIN,
            // }
            // if (jump_temp[res[0]] != null) {
            //     this.node.destroy();
            //     if (Platform.isCanPay() == false) {
            //         return;
            //     }
            //     //跳转商城
            //     PopupController.getInstance().onOpenView("", UIID.MallPrefab, { id: jump_temp[res[0]] }, {});
            //     return;
            // }
            return;
        }
        this._startExchange();
    }

    /** 开始兑换 */
    _startExchange() {
        let itemData = {
            gid: this._currowViewParam.payInfo.goodsID,  //商品ID
            gnum: this._currowViewParam.num,    //兑换的数量
        }
        console.log('银币兑换道具参数', itemData)
        EventManager.dispatch(AppEvent.NET_CMD_REQ_BUY_MALL_PROP, itemData);
    }
    /** 检查资产是否满足条件 */
    _checkProperty() {
        let brokenMoney = GCache.User.getDataBrokenMoney();
        brokenMoney = brokenMoney == 0 ? 3000 : brokenMoney;
        if ((GCache.User.getUserMoneyByID(GConstants.PropertyType.SILVER_COIN) - brokenMoney) < (this._currowViewParam.payInfo.price * this._currowViewParam.num)) {
            let tips = `老板，您至少需要${(this._currowViewParam.payInfo.price * this._currowViewParam.num) + brokenMoney}银币才能购买该商品`;
            AppControler.getInstance().reportClickEvent("mall_7");
            return [this._currowViewParam.payInfo.payID, tips];
        }
        return null;
    }

    //点击了关闭
    onClickClose(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    }
    /** 通知兑换结果 */
    notifyExchangeRes(event, res) {
        res = Utils.table_verify(res);
        if (res["state"] == true) {
            // 销毁当前节点
            this.node.destroy();
        }
    }
    /**设置远端图片 */
    setSpriteFrame(node, path, isSliced = false) {
        if (Utils.string_isHttp(path)) {
            let self = this;
            resLoader.loadRemote(path, { ext: '.jpg' }, (err, imageAsset) => {
                if (!imageAsset) { //资源可能还在加载中
                    return
                }
                if (!node || node.isValid == false) {
                    return;
                }

                let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
                if (spriteFrame) {
                    let sprite: Sprite = node.getComponent(Sprite);
                    sprite.spriteFrame = spriteFrame;
                }
                node.active = true;
            })
        } else {
            node.active = false;
        }
    }

    //销毁
    onDestroy() {

    };
}

