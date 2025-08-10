
import { Button, EventTouch, Label, Node, Prefab, ProgressBar, RichText, ScrollView, UITransform, Vec2, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { UIID } from '../../../base/config/UIConfig';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import ListView from '../../../base/framework/gui/tableView/ListView';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PopupController } from '../../../base/proj/controllers/PopupController';



const { ccclass, property, menu } = _decorator;

/**
 * Name = vipPrefabCtr
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 购买弹窗
 */

@ccclass('vipPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/vipPrefabCtr')

export class vipPrefabCtr extends BaseComponent {

    @property({ tooltip: "距离升级还差多少文字", type: RichText })
    private disLabel: RichText | null = null;

    @property({ tooltip: "进度条", type: ProgressBar })
    private progressBar: ProgressBar | null = null;

    @property({ tooltip: "经验文字", type: Label })
    private progressLabel: Label | null = null;

    @property({ tooltip: "当前等级", type: Label })
    private currentLevelLabel: Label | null = null;

    @property({ tooltip: "下一等级", type: Label })
    private nextLevelLabel: Label | null = null;

    @property({ tooltip: "下一等级节点", type: Node })
    private nextLevelNode: Node | null = null;

    @property({ tooltip: "去升级按钮", type: Node })
    private upgradeBtn: Node | null = null;

    @property({ tooltip: "tabs节点", type: ListView })
    private tabsList: ListView | null = null;

    @property({ tooltip: "特权列表", type: ListView })
    private privilegeList: ListView | null = null;

    @property({ tooltip: "专享礼包按钮", type: Node })
    private giftBtn: Node | null = null;

    @property({ tooltip: "专享礼包奖励图片", type: SpriteLoad })
    private giftIcon: SpriteLoad | null = null;
    
    @property({ tooltip: "每日贵族礼包列表", type: ListView })
    private dailyGiftList: ListView | null = null;

    @property({ tooltip: "tab克隆节点", type: Prefab })
    private tabCloneItem: Prefab | null = null;

    @property({ tooltip: "已领取节点", type: Node })
    private gotBtn: Node | null = null;

    private _data: any = null;
    private _currentTabIndex: number = 0;
    private _isRender: boolean = false; // 是否已经渲染过,如果已渲染过，则不重新渲染等级信息、tabs信息

     // 定义需要监听的事件
     event_defents = {
        [AppEvent.EVENT_TAB_CLICK]: "renderView",
        [AppEvent.EVENT_UPDATE_VIP_CONFIG]: "updateView",
    }

    onLoad() {
        
    }

    getCompParam() {
        
    }

    start() {
        this.initView();
    }

    initView() {
        this._data = GCache.User.getVipConfigData();
        if(Utils.table_isEmpty(this._data)){
            this.onClickClose(null);
            return;
        }
        this._currentTabIndex = this._data.currentIndex > -1 ?  this._data.currentIndex : 0;
        this.updateLevel();
        this.updateTabs();
        this.scheduleOnce(() => {
            // 默认显示在玩家当前所处的贵族等级页面
            this.dealTabsPos();
            EventManager.dispatch(AppEvent.EVENT_TAB_CLICK, this._currentTabIndex);
        }, 0.1)
    }

    /** 更新等级信息 */
    updateLevel() {
        this.currentLevelLabel.string = GCache.User.getUserCurrentVipLevel();
        if(this._data.nextIndex > -1){
            // 如果当前不是最高等级，则显示以下内容
            let nextLevelData = this._data['list'][this._data.nextIndex];
            this.nextLevelLabel.string = nextLevelData.level;
            // this.nextLevelNode.active = true;
            // this.upgradeBtn.active = true;
            Utils.setGray(this.upgradeBtn, false);
            this.upgradeBtn.getComponent(Button).interactable = true;
            let currentPay = this.roundToTwo(this._data.myscore / this._data.score_exchange_radio);
            let nextLevelPay = this.roundToTwo(nextLevelData.score / this._data.score_exchange_radio);
            this.disLabel.string = `<color=#ffffff>还需充值</color=><color=#fecb60>${nextLevelPay - currentPay}</color><color=#ffffff>元即可升级至</color=><color=#fecb60>VIP${nextLevelData.level}</color>`;
            this.progressLabel.node.active = true;
            this.progressLabel.string = `${this._data.myscore}/${nextLevelData.score}`;
            this.progressBar.progress = this.roundToTwo(this._data.myscore / nextLevelData.score);
        }else{
            // this.nextLevelNode.active = false;
            this.nextLevelLabel.string = '';
            // this.upgradeBtn.active = false;
            Utils.setGray(this.upgradeBtn, true);
            this.upgradeBtn.getComponent(Button).interactable = false;
            this.disLabel.string = "您已经达到最高等级";
            this.progressLabel.node.active = false;
            this.progressBar.progress = 1;
        }
    }

    /** 默认将当前用户等级tab滚动到前面 */
    dealTabsPos(){
        let itemHeight = this.tabCloneItem.data.getComponent(UITransform).height + 1;
        let currentIndex = Math.max(this._data?.currentIndex, 0);;
        let pos = itemHeight * currentIndex;
        this.tabsList.getComponent(ScrollView).scrollToOffset(new Vec2(0, pos), 0);
    }

    /** 更新tabs */
    updateTabs() {
        this.tabsList.setData(this._data?.list || []);
    }

    /** 渲染视图 */
    renderView(event, index) {
        this._currentTabIndex = Number(index);
        this.renderContent();
    }

    /** 更新视图 */
    updateView(event, index) {
       this._data = GCache.User.getVipConfigData();
        if(Utils.table_isEmpty(this._data)){
            this.onClickClose(null);
            return;
        }
        this.updateLevel();
        this.renderContent();
    }

    /** 渲染特权内容 */
    renderContent() {
        let data = this._data?.list[this._currentTabIndex];
        // 专属特权
        this.privilegeList.setData(data?.privilege || []);
        // 专享礼包
        this.giftIcon.setRemoteUrl(data?.level_gift.img);
        let text = '';
        this.giftBtn.getChildByName('grey').active = false;
        this.giftBtn.getChildByName('redDot').active = false;
        if(data?.level_gift.status == 1){
            text = '领取';
            this.giftBtn.getChildByName('redDot').active = true;
        }else if(data?.level_gift.status == 2){
            text = '已领取';
            this.giftBtn.getChildByName('grey').active = true;
        }else{
            text = `特权${data?.level}开启`;
        }
        this.giftBtn.getChildByName('Label').getComponent(Label).string = text;

        // 每日礼包
        this.dailyGiftList.setData(data?.day_gift?.award || []);
        this.gotBtn.active = data?.day_gift?.status != 1;
        this.gotBtn.parent.getChildByName('redDot').active = data?.day_gift?.status == 1;
        this.gotBtn.getChildByName('Label').getComponent(Label).string = data?.day_gift?.status == 0 ? (data?.level > GCache.User.getUserCurrentVipLevel() ? '等级未到' : '已激活更高等级') : '今日已领取';
    }

    /** 去升级 */
    onClickUpgrade(event: EventTouch) {
        EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.MallPrefab);
        this.onClickClose(null);
    }

    /** 点击了规则 */
    onClickRule(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let param = {
            title: '规则说明',
            txt_desc: this._data?.rule, //正文内容
            notshowClose: true,
            alignLeftTop: true,
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param);
    }

    /** 点击领取专享礼包 */
    onClickGift(event: EventTouch) {
        let data = this._data?.list[this._currentTabIndex]['level_gift'];
        if(data.status == 1){
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
            let data = this._data?.list[this._currentTabIndex];
            EventManager.dispatch(AppEvent.NET_REQ_VIP_GIFT_REWARD, {type: 1, level:data.level});
        }
    }

    /** 点击领取每日礼包 */
    onClickDailyGift(event: EventTouch) {
        let data = this._data?.list[this._currentTabIndex]['day_gift'];
        if(data.status == 1){
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
            let data = this._data?.list[this._currentTabIndex];
            EventManager.dispatch(AppEvent.NET_REQ_VIP_GIFT_REWARD, {type: 2, level:data.level});
        }
    }

    /** 点击了关闭 */
    onClickClose(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    }

    // 设置数量格式,保留一位小数
    setScoreFormat(score: number, showUnit: boolean=true) {
        let text = '0';
        if(score > 10000){
            let a = Math.floor(score / 10000);
            let b = Math.floor((score % 10000) / Math.pow(10, 3));
            if (score % 10000 == 0) {
                text = showUnit ? `${a}万` : `${a}`
            } else {
                if(b == 0){
                    text = showUnit ? `${a}万` : `${a}`
                }else{
                    text = showUnit ? `${a}.${b}万` : `${a}.${b}`
                }
            }
        }else{
            text = String(score);
        }
        return text;
    }

    roundToTwo(num) {
        return Math.round((num + Number.EPSILON) * 100) / 100;
    }
    
    //销毁
    onDestroy() {

	};
}

