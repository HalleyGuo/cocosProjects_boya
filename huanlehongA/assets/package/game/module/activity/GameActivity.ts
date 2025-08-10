/**
 * Name = GameActivity
 * URL = db://assets/package/game/module/activity/GameActivity.ts
 * Time = Wed Mar 26 2025 19:08:59 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 游戏内活动
 * 
 * 新手(activityCollectionPrefabCtr/activityMainPrefab)
 * 回归礼包(合集，包含签到、回归礼包、玩牌任务、特权礼包)(activityCollectionPrefabCtr/activityMainPrefab)
 * 牌神令(cardGodPrefabCtr)
 *  其中新手/回归礼包和牌神令二选一，有礼包时显示礼包，没礼包时显示牌神令
 * 
 * 首充礼包(giftFirstPayPrefabCtr)
 * 摇钱树(cashCowPrefabCtr)
 * 存钱罐(存钱罐活动)
 * 折扣礼包(giftDiscountCtr)
 * 幸运宝箱(lucklySilverPrefabCtr)
 * 
 */
import { _decorator, Button, EventTouch, instantiate, Label, Layout, Node, ProgressBar, RichText, ScrollView, Sprite, SpriteFrame, UITransform } from 'cc';
import { Utils } from 'db://assets/utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { GConstants } from '../../../base/config/GameConstant';
import { UIID } from '../../../base/config/UIConfig';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { JumpHelper } from '../../../base/framework/manager/JumpHelper';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameActivity')
@menu('prefab/game/GameActivity')
export class GameActivity extends BaseComponent {

    @property({ tooltip: "活动容器", type: Node })
    private content: Node | null = null;

    @property({ tooltip: "活动容器", type: ScrollView })
    private scrollview: Node | null = null;

    @property({ tooltip: "活动列表", type: Node })
    private list: Node | null = null;
     
    @property({ tooltip: "遮罩节点", type: Node })
    private mask: Node | null = null;

    @property({ tooltip: "活动item", type: Node })
    private item: Node | null = null;

    @property({ tooltip: "退出宝箱", type: Node })
    private gameBox: Node | null = null;
    private gameBoxItem: Node | null = null;

    @property({ tooltip: "活动箭头资源", type: [SpriteFrame]})
	arraws: SpriteFrame[] = []; 
    
    @property({ tooltip: "活动icon资源", type: [SpriteFrame]})
	iconFrames: SpriteFrame[] = []; 

    @property({ tooltip: "活动箭头", type: Sprite})
	arrawFrame: Sprite | null = null; 

    /**对局宝箱活动数据 */
    private gameBoxData = null;

    /**活动菜单是否展开 */
    private isOpen: boolean = false;
    /**菜单大小 */
    private initSize = {width:0, height:0};
    /**活动数量 */
    private showAcNum = 0;
    /**是否显示对局宝箱活动 */
    private showGameBox: boolean = false;

    /**活动配置 */
    private ActivityConfig = [
        {uiid: UIID.SuperPayGiftPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.SuperPayGift], active: false, scale: 0.7},
        {uiid: UIID.ActivityCollectionPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.ActivityCollectionNew], active: false, scale: 0.65},
        {uiid: UIID.ActivityCollectionPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.ActivityCollectionReturn], active: false, scale: 0.65},
        {uiid: UIID.CardGodPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.ActivityCardGod], active: false, scale: 0.58},
        
        {uiid: UIID.FirstPayPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.FirstPay], active: false, scale: 0.75},
        {uiid: UIID.CashCowPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.ActivityCashCow], active: false, scale: 0.65},
        {uiid: UIID.PiggyBankPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.PiggyBank], active: false, scale: 0.7},
        {uiid: UIID.GiftDiscountPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.Holiday], active: false, scale: 0.7},
        {uiid: UIID.LucklySilverPrefab, actID: GConstants.ActivityRedToAcId[GConstants.RedDotConf.ActivityLucklySilver], active: false, scale: 0.65},
    ]

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.NOTIFY_UPDATE_RED_DOT]: "refreshRedDot",
        [AppEvent.UPDATE_ACTIVITY_COLLECTION_CONFIG] : "refreshMenu",
        [AppEvent.UPDATE_CARD_GOD_CONFIG]: "refreshMenu",
        [AppEvent.ACTIVITY_UPDATE_FIRSTPAY_CONF]: "refreshMenu",
        [AppEvent.UPDATE_CASH_COW_CONFIG]: "refreshMenu",
        [AppEvent.UPDATE_PIGGY_BANK_CONFIG]: "refreshMenu",
        [AppEvent.ACTIVITY_UPDATE_HOLIDAYSGIFTPACKAGE]: "refreshMenu",
        [AppEvent.UPDATE_LUCKLY_SILVER_CONFIG]: "refreshMenu",
        
        [AppEvent.EVENT_UPDATE_GAME_BOX_CONFIG]: "onUpdateGameBoxConfig",
        [AppEvent.GAME_ROOM_LEVEL_UP]: "onUpdateGameBoxData",
        [AppEvent.GAME_ROOM_LEVEL_DOWN_RECHANGE]: "onUpdateGameBoxData",

    }

    onLoad() {

    };


    start() {
        let size = this.content.getComponent(UITransform).contentSize
        this.initSize = {width:size.width, height:size.height};
        this.initActivityConfig();
        this.initView();
    };

    /**
     * 初始化活动数据
     * @returns 
     */
    private initActivityConfig(){        
        let num = 0;
        let superGift = GCache.Activity.getSuperPayConf(); // 超级疯狂礼包
        if(superGift?.gifts?.length > 0){
            ++ num;
            this.ActivityConfig[0].active = true;
        }else{
            this.ActivityConfig[0].active = false;
        }

        // 新手、回归活动数据
        let data = GCache.Activity.getActivityCollectionConf()
        if(data && Utils.isNotNull(data['u_type'])){
            let giftType = Utils.number_valueOf(data['u_type'],1);// 1：新手礼包  2：回归礼包
            if(giftType == 1){
                ++ num;
                this.ActivityConfig[1].active = true;
                this.ActivityConfig[2].active = false;
            }else{
                ++ num;
                this.ActivityConfig[1].active = false;
                this.ActivityConfig[2].active = true;
            }
        }else{
            let cardGodData = GCache.Activity.getCardGodConf();// 牌神令数据
            if(cardGodData?.day_tasks?.length > 0){
                ++ num;
                this.ActivityConfig[3].active = true;
            }else{
                this.ActivityConfig[4].active = false;
            }
        }
        
        let firstPayConf = GCache.Activity.getFirstPayPackage(); // 首充礼包数据
        if(!Utils.table_isEmpty(firstPayConf?.giftpack)){
            ++ num;
            this.ActivityConfig[4].active = true;
        }else{
            this.ActivityConfig[4].active = false;
        }

        let crashCowData = GCache.Activity.getCashCowConf();// 摇钱树
        if(!Utils.table_isEmpty(crashCowData)){
            ++ num;
            this.ActivityConfig[5].active = true;
        }else{
            this.ActivityConfig[5].active = false;
        }
        let piggyBankData = GCache.Activity.getPiggyBankConf();// 存钱罐
        if(!Utils.table_isEmpty(piggyBankData)){
            ++ num;
            this.ActivityConfig[6].active = true;
        }else{
            this.ActivityConfig[6].active = false;
        }
        
        let holidayConf = GCache.Activity.getHolidaysGiftPackage(); // 折扣礼包数据
        if(!Utils.table_isEmpty(holidayConf)){
            ++ num;
            this.ActivityConfig[7].active = true;
        }else{
            this.ActivityConfig[7].active = false;
        }
        
        let lucklySilverData = GCache.Activity.getLucklySilverConf(); // 幸运宝箱数据
        if(!Utils.table_isEmpty(lucklySilverData)){
            ++ num;
            this.ActivityConfig[8].active = true;
        }else{
            this.ActivityConfig[8].active = false;
        }

        

        this.gameBoxData = GCache.Activity.getGameBoxConf();
        if(!Utils.table_isEmpty(this.gameBoxData)){
            this.showGameBox = true;
        }else{
            this.onUpdateGameBoxData();
            // 没有数据，则隐藏界面
            this.showGameBox = false;
        }

        return num;
    }

    refreshMenu(event, act_id){
        let acnum = this.initActivityConfig();
        if(this.showAcNum != acnum){
            this.initView();
            this._updateContentSize();
            return true;
        }
    }

    /** 初始化界面 */
    initView() {
        this.gameBoxItem = null;
		this.list.destroyAllChildren();
        let hasShow = false;
        this.showAcNum = 0;
		this.ActivityConfig.forEach((itemData,index)=>{
			let btnNode = instantiate(this.item)
            if(this.isOpen){
                btnNode.active = itemData.active;
            }else{
                btnNode.active = false;
                if(itemData.active && hasShow == false){
                    hasShow = true;
                    btnNode.active = true;
                }
            }
            if(itemData.active){
                ++this.showAcNum;
            }
            this.list.addChild(btnNode)
			btnNode.getChildByName("icon").getComponent(Sprite).spriteFrame = this.iconFrames[index]
			btnNode["actID"] = GConstants.ActivityIDMap[itemData?.actID]
			btnNode.getComponent(Button).clickEvents[0].customEventData = "" + itemData.actID;
		})
        //对局宝箱按钮
        let btnNode = instantiate(this.gameBox);
        btnNode.active = this.isOpen && this.showGameBox;
        btnNode.name = "gameBox"
        this.gameBoxItem = btnNode;
        this.list.addChild(btnNode)
        this.node.active = this.showAcNum > 0;
        this.scheduleOnce(()=>{
            this.refreshRedDot();
        })
	}

    /**
     * 活动红点刷新
     * @param event 
     * @param actID 
     * @param hasRed 
     * @param isRemove 
     * @returns 
     */
    updateActBtnByID(event, actID:string, hasRed:number, isRemove){
		let children = this.list.children
		for (let i = 0; i < children.length; i++) {
		    if (actID == children[i]["actID"]){
				if (isRemove){
					children[i].destroy()
					return
				}
				children[i].getChildByName("dot").active = hasRed == 1
			}
		}
	}

    /**
     * 点击打开活动
     * @param event 
     * @param actID 
     */
	onClickActButton(event:EventTouch, actID){
		let idx = this.list.children.indexOf(event.target);
		JumpHelper.getInstance().jumpToViewByActID(actID, {from: "room", scale: this.ActivityConfig[idx].scale}, null,null, null, null, true)
	}

    /**
     * 点击箭头收缩菜单
     */
    onClickArraw(){
        if(this.isOpen == false){
            // 展开菜单
            if(this.refreshMenu(null,null)){
                return;
            }
            for( let i = 0; i < this.list.children.length; i++){
                if(this.ActivityConfig[i]){
                    this.list.children[i].active = this.ActivityConfig[i].active;
                }else if( this.list.children[i].name == "gameBox"){
                    this.list.children[i].active = this.showGameBox;
                }
            }
        }else{
            // 收拢菜单
            let hasShow = false;
            this.list.children.forEach((item, index)=>{
                item.active = false;
                if(this.ActivityConfig[index]){
                    if(this.ActivityConfig[index].active && hasShow == false){
                        hasShow = true;
                        item.active = true;
                    }
                }else if( item.name == "gameBox"){
                    item.active = false;
                }
            })
        }
        this.isOpen = !this.isOpen;
        this._updateContentSize();
        this.arrawFrame.spriteFrame = this.arraws[this.isOpen ? 0 : 1];
        this.mask.active = this.isOpen;
        this.refreshGameBox();
    }

    private _updateContentSize(){
        if(this.isOpen == true){
            this.list.getComponent(Layout).updateLayout();
            let size = this.list.getComponent(UITransform).contentSize; 
            let height = size.height + 10;
            if(size.height > 445){
                height = 500;
            }
            this.content.getComponent(UITransform).setContentSize(this.initSize.width, height);
            // this.scrollview.getComponent(UITransform).contentSize = new Size(this.initSize.width, height);
        }else{
            this.list.getComponent(Layout).updateLayout();
            this.content.getComponent(UITransform).setContentSize(this.initSize.width, this.initSize.height);
            // this.scrollview.getComponent(UITransform).setContentSize(this.initSize.width, this.initSize.height);
        }
    }
    /**
     * 刷新红点
     */
    refreshRedDot(){
        let children = this.list.children;
        children.forEach((item,index)=>{
            if(this.ActivityConfig[index]){
                let redType = GConstants.ActivityIDMap[this.ActivityConfig[index].actID];
                let active = GCache.Activity.hasRedDot(redType)
                item.getChildByName("dot").active = active;
            }else{
                console.log("刷新红点错误", index)
            }
        })
    }

    /**
     * 点击对局宝箱
     */
    onClickGameBox(){
        let nodeBubble = this.gameBoxItem.getChildByName("tipBg")
        let textBubble = nodeBubble.getChildByName("text").getComponent(RichText)
        if(!nodeBubble.active){
            textBubble.string = `<color=#fdf4a9>再打</color><color=#5bf058>${this.gameBoxData.total_num - this.gameBoxData.finish_num}</color><color=#fdf4a9>局</color>\n<color=#fdf4a9>领取奖励</color>`;
            nodeBubble.active = true;
        }else{
            nodeBubble.active = false;
        }
    }
    onUpdateGameBoxConfig(){
        this.gameBoxData = GCache.Activity.getGameBoxConf();
        let gameBox = this.list.getChildByName("gameBox")
        if(gameBox){
            if(Utils.table_isEmpty(this.gameBoxData)){
                gameBox.active = false;
                // 没有数据，则隐藏界面
                this._updateContentSize();
                return;
            }else{
                this.showGameBox = true;
                gameBox.active = this.isOpen;
                this._updateContentSize();
            }
            this.refreshGameBox();
        }
    }

    onUpdateGameBoxData(){
        // 请求配置数据
        this.scheduleOnce(() => {
            EventManager.dispatch(AppEvent.NET_REQ_GAME_BOX_CONFIG);
        }, 0.5);
    }

    private refreshGameBox(){
        if(this.gameBoxItem && this.gameBoxData){
            let progressBar = this.gameBoxItem.getChildByName("progressBar");        
            progressBar.getComponent(ProgressBar).progress = this.gameBoxData.finish_num / this.gameBoxData.total_num;
            progressBar.getChildByName("text").getComponent(Label).string = `${this.gameBoxData.finish_num}/${this.gameBoxData.total_num}`;
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        let nodeBubble = this.gameBoxItem.getChildByName("tipBg");
        if(nodeBubble.active){
            nodeBubble.active = false;
        }else{
            this.onClickArraw();
        }
    };

    /** 销毁 */
    onDestroy() {

    };
}