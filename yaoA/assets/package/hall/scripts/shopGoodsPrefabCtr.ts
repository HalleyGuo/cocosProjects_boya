
import { EventTouch, Label, Node, Sprite, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { GConstants } from '../../base/config/GameConstant';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = shopGoodsPrefabCtr
 * URL = db://assets/package/hall/scripts/shopGoodsPrefabCtr.ts
 * Time = Mon Oct 31 2022 12:19:06 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('shopGoodsPrefabCtr')
@menu('prefab/hall/shopGoodsPrefabCtr')
export class shopGoodsPrefabCtr extends BaseComponent {
    //商品名称
    @property({ tooltip: "商品名称", type: Label })
    private labelName: Label | null = null;

    //商品描述
    @property({ tooltip: "商品描述", type: Label })
    private labelDesc: Label | null = null;

    //商品图标节点
    @property({ tooltip: "商品图标节点", type: Node })
    private iconNode: Node | null = null;

    //商品兑换价格
    @property({ tooltip: "商品价格", type: Label })
    private label_price: Label | null = null;

    //商品数量背景显示
    @property({ tooltip: "商品数量背景显示", type: Node })
    private node_NumBg: Node | null = null;
    //商品数量
    @property({ tooltip: "商品数量", type: Label })
    private label_NumBg: Label | null = null;

    //商品优惠角标显示
    @property({ tooltip: "商品优惠角标显示", type: Sprite })
    private sprite_Corner: Sprite | null = null;

    //加赠文字展示
    @property({ tooltip: "加赠文字展示", type: Label })
    private jiazen_desc: Label | null = null;

    //商品点击层节点
    @property({ tooltip: "商品点击层节点", type: Node })
    private node_ClickMask: Node | null = null;

    @property({ tooltip: "红点", type: Sprite })
    private reddot: Sprite | null = null;

    //vip节点
    @property({ tooltip: "vip节点", type: Node })
    private vipNode: Node | null = null;

    //vip加赠文字
    @property({ tooltip: "vip加赠文字", type: Label })
    private vipDesc: Label | null = null;


    //商品数据缓存
    _goodsData = null;
    /** 商品是否可显示选中框 */
    isGoodsSelect: boolean = false;
    /** 是否已加载 */
    _isOnLoad = false;

    /** 回调函数 */
    _callbackFunc = null;

    /** 设置物品数据 */
    set goodsData(data) {
        this._goodsData = data;
        if (this._isOnLoad) {
            this.updateView();
        }
    }
    get goodsData() {
        return this._goodsData;
    }

    /** 设置选中状态 */
    set isSelect(isSelect: boolean) {
        this.isGoodsSelect = isSelect;
        if (this._isOnLoad) {
            this.updateSelelctState();
        }
    }
    /** 设置选中状态 */
    set clickCallback(func: Function) {
        this._callbackFunc = func;
    }


    onLoad() {

    };

    start() {
        this._isOnLoad = true;
        this.initView();
    };

    initView() {
        this.updateView();
    }


    /** 更新界面 */
    updateView() {
        console.log("更新的商品", this._goodsData)
        if (Utils.table_isEmpty(this._goodsData)) {
            this.node_ClickMask.active = false;
            return
        }
        //商品名称
        this.labelName.string = Utils.nullToDefault(this._goodsData.name, "");
        //商品描述
        this.labelDesc.string = Utils.nullToDefault(this._goodsData.desc, "");
        //商品图标
        this.setSpriteFrameByRemote(this.iconNode, this._goodsData.icon);
        //是否已购买
        let isHadBuy = false;
        //更新商品数量/是否限购
        if (!this._goodsData.limit_buy_way || this._goodsData.limit_buy_way == '0') {
            // 不限购
            this.node_NumBg.active = false;
        } else {
            this.node_NumBg.active = true;
            let maxNum = this._goodsData.limit_buy_num || 0;
            let hadNum = this._goodsData.bought_num || 0;
            this.label_NumBg.string = `${hadNum}/${maxNum}`;
            if (Utils.number_valueOf(hadNum, -1) >= Utils.number_valueOf(maxNum, 0)) {
                //超限购禁止购买
                isHadBuy = true;
                this.getComponent(Sprite).grayscale = true;
                this.iconNode.getComponent(Sprite).grayscale = true;
            }
        }
        this.reddot.node.active = false
        // 判断是否加赠 
        if (!!this._goodsData.specialDesc) {
            this.jiazen_desc.string = this._goodsData.specialDesc
            this.jiazen_desc.node.parent.active = true;
            // this.jiazen_desc.node.active = true;
            // this.node_NumBg.active = true;
        } else {
            // this.jiazen_desc.node.active = false
            // this.node_NumBg.active = false;
            this.jiazen_desc.node.parent.active = false;
        }
        //更新角标图片
        if (Utils.string_isHttp(this._goodsData.eventIcon) == true) {
            console.log('添加了角标')
            this.setSpriteFrameByRemote(this.sprite_Corner.node, this._goodsData.eventIcon);
            this.sprite_Corner.node.active = true;
        } else {
            this.sprite_Corner.node.active = false
        }
        //商品价格 展示金条兑换 下次再做
        switch (this._goodsData.currency) {
            case GConstants.PayType.RMB:// rmb 1 	//人民币支付
                this.label_price.string = `${this._goodsData.price}元`;
                break;
            case GConstants.PayType.SILVER:
                this.label_price.string = `${this._goodsData.price}银币`;
                break;
            case GConstants.PayType.TICKET:
                this.label_price.string = `${this._goodsData.price}兑换券`;
                break;
            case GConstants.PayType.SHARE:
                this.label_price.string = `分享`;
                this.jiazen_desc.string = "去分享"
                // this.node_NumBg.active = false;
                this.reddot.node.active = !isHadBuy; // 有剩余分享次数，显示红点
                break;
            case GConstants.PayType.VIDEO:
                    this.label_price.string = "看视频";
                    this.jiazen_desc.string = "看视频"
                    // this.node_NumBg.active = false;
                break;
            default:
                this.label_price.string = `${this._goodsData.price}`;
                break;
        }
        this.updateSelelctState();
        this.node_ClickMask.active = true;

        // 判断是否有贵族加赠
        let privilege = GCache.User.getUserCurrentVipPrivilege('recharge');
        if (privilege && this._goodsData.currency == GConstants.PayType.RMB) {
            this.vipNode.active = true;
            this.vipDesc.string = `${privilege}%`;
        }else{
            this.vipNode.active = false;
        }
    }

    /** 更新选中状态 */
    updateSelelctState() {
        // this.node_Select.active = this.isGoodsSelect;
    }

    /** 点击函数 */
    onClickFunc(event: EventTouch) {
        if (this._callbackFunc) {
            this._callbackFunc(event);
        }
    }
    /**设置远端图片 */
    setSpriteFrameByRemote(node, path, callFunc: Function = null) {
        if (!path) {
            return
        }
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
                    if(callFunc){
                        callFunc();
                    }
                }
            })
        }
    }

    //销毁
    onDestroy() {

    };

}

