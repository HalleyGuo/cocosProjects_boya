import { _decorator, Button, instantiate, Label, Node, Sprite, SpriteAtlas, Toggle, tween, Vec3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { privilegeBubblePrefabCtr } from '../../base/module/privilegeBubblePrefabCtr';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property } = _decorator;
/**
 * 幸运转盘
 */

@ccclass('TurnTableCtr')
export class TurnTableCtr extends BaseComponent {
    @property(SpriteAtlas)
    spriteAtlas = null
    @property(Node)
	turnTable = null;
    @property(Button)
	drawBtn = null;
    @property(Node)
	rewardItem = null;
    @property(Node)
	notifyNode = null;
    @property(Toggle)
	notifyToggle = null;
    @property(Node)
	vipNode = null;
    
    drawing: boolean;
    _proptyType = null; // 当前的抽奖方式，分享、视频
    _canLottery = false; // false:不开抽奖，true：可直接抽奖
    _isNotify = false; // 是否已经订阅了

    private _data:{
        paytype: string,
        shareText: string,
        shareBg: string,
        rule: string,
        accumulate: [],
        pool: [],
        extra: number,
        already_lottery_times: number,
        daylotterynum: number,
        tmpl_id:string,
        checkRedFun: Function
    };
    rewardItemArr: Node[] = [];
    private _needAddMoney: number = 0;
    private _rewardData: any[] = [];
    private _isTodayFirstDraw: boolean;

    protected onInitModuleEvent(): void {
		this.addModelListener(AppEvent.ACTIVITY_UPDATE_TURN_TABLE, this.updateView)
		this.addModelListener(AppEvent.NET_RESP_TURN_TABLE_DRAW_REWARD, this.onNetGetReward)
	}
    
    onLoad(){
        EventManager.dispatch(AppEvent.NET_REQ_TURN_TABLE_CONFIG)
        this.initView()
    }

    start() {
        AppControler.getInstance().reportClickEvent("activity_6")
    }

    initView(){
        this.createWheelItem()
        this.updateView()
    }

    createWheelItem(){
        for(let i = 0; i < 12; i++){
            let item = instantiate(this.rewardItem)
            item.parent = this.turnTable;
            item.eulerAngles = new Vec3(0, 0, -i * 30);
            this.rewardItemArr.push(item)
        }
    }

    updateView(){
        let data = Utils.table_verify(GCache.Activity.getTurnTableData());

        let paytype = Utils.number_valueOf(data?.paytype)
        this._proptyType = paytype
        this._data = data
        let turnTabledata = data.pool || []
        for(let i = 0; i < Math.min(12, turnTabledata.length); i++){
            this.rewardItemArr[i].getChildByName("nameTxt").getComponent(Label).string = turnTabledata[i].name;
            let spriteLoad = this.rewardItemArr[i].getChildByName("icon").getComponent(SpriteLoad)
            spriteLoad.setRemoteUrl(turnTabledata[i]["img"])
        }

        this.refreshNotifyNode();
        this.refreshDrawBtnStatus();
        this.refreshVipNode();
    }

    refreshNotifyNode(){
        let data = Utils.table_verify(GCache.Activity.getTurnTableData());
        this.notifyNode.active = Utils.number_valueOf(data?.already_lottery_times) <= 0
    }
    refreshDrawBtnStatus(){
        let leftNum = Utils.number_valueOf(this._data?.extra)
        let enbale = leftNum > 0
        this.drawBtn.interactable = enbale;        
        let spriteName = enbale ? (this._proptyType == GConstants.PayType.VIDEO ? "drawBtn_vedio" : "drawBtn") : "drawBtn1"
        this.drawBtn.getComponent(Sprite).spriteFrame = this.spriteAtlas.getSpriteFrame(spriteName)
    }
    refreshVipNode(){
        // 剩余抽奖次数
        let leftNum = Utils.number_valueOf(this._data?.extra);
        // vip免视频的次数
        let vipCount = this._data['luckylottery'] || 0;
        if (leftNum && vipCount > 0 && this._proptyType == GConstants.PayType.VIDEO) {
            // 如果还有vip免视频的次数。则显示特权
            this.vipNode.getComponent(privilegeBubblePrefabCtr).initView('免视频');
            this.vipNode.active = true;
        }else{
            this.vipNode.active = false;
        }
    }

    /**
     * 点击抽奖按钮
     * @returns 
     */
    onClickDrawBtn(){
        if (Utils.table_isEmpty(this._data)){
            return
        }
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_turnTable_2});
        
        if (Utils.number_valueOf(this._data.already_lottery_times) <= 0) {
            // 抽奖次数不足
            if (Platform.isWXPlatform()){
                if ( this.notifyToggle.isChecked) {
                    Platform.requestSubscribeMessage([this._data.tmpl_id], this.onSuccessSubscribeMessage.bind(this), this.onFailSubscribeMessage.bind(this))
                    return
                }
            }
        }
        // vip免视频的次数
        let vipCount = this._data['luckylottery'] || 0;
        if(this._canLottery || (vipCount && this._proptyType == GConstants.PayType.VIDEO)){ 
            // 当前用户已经符合直接抽奖的条件了
            this._reqLottery()
            return;
        }
        this.notifyNode.active = false
        this.onLottery()
    }

    /**
     * 开始抽奖
     * @param isNotify：true：订阅成功，false：订阅失败
     */
    onLottery(isNotify:boolean = false){
        console.log("TurnTableCtr:onLottery", isNotify, Platform.WxAuthSettingSubscriptions)
        let paytype = Utils.number_valueOf(this._data?.paytype)
        this._isNotify = isNotify
        console.log("TurnTableCtr:onLottery-----paytype=", paytype)
        switch (paytype) {
            case GConstants.PayType.SHARE://分享支付
                let data = {
                    "title": this._data.shareText,
                    "imageUrl": this._data.shareBg,
                    "scene": GConstants.ActivityRedToAcId[GConstants.RedDotConf.Turntable] || 0
                }
                EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, data, null, this.shareResult.bind(this));
                break;
            case GConstants.PayType.VIDEO://看视频
            let vipCount = this._data['luckylottery'] || 0;
            if(vipCount > 0){ 
                this._reqLottery();
            }else{
                Platform.playerAdVideo((result, extData)=>{
                    this.doRedioOperation(result, extData)
                }, isNotify)
            }
                break;
            default:
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:不支持的支付方式 code=" + paytype });
                break;
        }
    }
    
    /**消息订阅成功回调 */
    onSuccessSubscribeMessage(res){
        if(this.node?.isValid){
            //如果用户自己手动去设置修改了权限，回调里的权限也会是修改后的
            console.log("TurnTableCtr:onSuccessSubscribeMessage", res)
            let status = res[this._data?.tmpl_id]
            if (status == "accept"){
                this.onLottery(true)
            }else if (status == "reject"){
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "您已关闭订阅消息，无法收到通知，请去设置里打开"});
                this.scheduleOnce(()=>{
                    this.onLottery()
                }, 2)
            }else{
                //可能是被ban了
                this.onLottery()
            }
        }
    }

    /**消息订阅失败回调 */
    onFailSubscribeMessage(){
        if(this.node?.isValid){
            this.onLottery()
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
        console.log("分享------转盘-------shareResult----", state, isSuccess, reqData)
        if(state == GConstants.ShareStateType.START){
            // 开始分享
        }else if(state == GConstants.ShareStateType.RESULT){
            // 分享结束 
            if (isSuccess == true ) {
                this._reqLottery();
            }
        }
    }

    /**
     * 视频回调
     * reportType：上报场景，默认为0
     * @param isNotify:是否已经订阅了
     */
    doRedioOperation(result, isNotify:boolean = false){
        console.log("TurnTableCtr:doRedioOperation 广告回调--", result, isNotify)
        if(result == true){
            this._reqLottery();
        }else{
            this.refreshNotifyNode();
        }
    }
    
    /**发生抽奖请求 */
    _reqLottery(){
        this._canLottery = true
        this.drawBtn.interactable = false;
        EventManager.dispatch(AppEvent.NET_REQ_TURN_TABLE_DRAW_REWARD, {reportType : 0, is_sub: this._isNotify ? 1 : 0})
    }

    /**
     * 抽奖结果
     * @param event 
     * @param isSuccess 
     * @param respData 
     * @param reqData 
     */
    onNetGetReward(event, isSuccess, respData, reqData){
        this._canLottery = false
        console.log("请求幸运转盘抽奖返回", isSuccess, respData, reqData);
        if (isSuccess){
            this.doDrawAnim(respData)
        }else{
            this.drawBtn.interactable = true;
        }
    }

    doDrawAnim(rewardData){
        let id = rewardData.id
        let index
        let pool = this._data?.pool || []
        for (let i = 0; i < pool.length; i++){
            if (pool[i]["id"] === id) {
                index = i
                break
            }
        }

        if (index !== 0 && !index){
            return
        }
        if (this.drawing){
            return
        }
        this.drawing = true;
        
        let awardData = []
        let money = 0
        if (rewardData.awardData != null) {
            for (let i = 0; i < rewardData.awardData.length; i++) {
                awardData.push({
                    icon: rewardData.awardData[i].imgurl,
                    name: rewardData.awardData[i].name,
                    num: rewardData.awardData[i].num
                })
                if (Utils.number_valueOf(rewardData.awardData[i].type, -1)  === GConstants.PropertyType.SILVER_COIN){
                    money += rewardData.awardData[i].num
                }
            }
        }

        this._needAddMoney = money
        this._rewardData = awardData
        
        let angles = 30 * index
        this.turnTable.eulerAngles.z = this.turnTable.eulerAngles.z % 360
        angles = -360 * 4 + angles - this.turnTable.eulerAngles.z
        let angles1  = Math.floor(0.3 * angles)
        let angles2 = Math.floor(0.46 * angles)
        let angles3 = angles - angles1 - angles2
        tween(this.turnTable)
            .by(0.8, {eulerAngles: new Vec3(0, 0, angles1)}, {easing: 'quadIn'})
            .by(0.8, {eulerAngles: new Vec3(0, 0, angles2)}, {easing: 'linear'})
            .by(1.5, {eulerAngles: new Vec3(0, 0, angles3)}, {easing: 'cubicOut'})
            .call(()=>{
                this.drawing = false;
                this.refreshDrawBtnStatus()
                if (money > 0){
                    GCache.User.updateUserMoneyByID(0, GCache.User.getUserMoneyByID() + this._needAddMoney)
                    this._needAddMoney = 0
                }
                if (awardData.length > 0){
                    PopupController.getInstance().onOpenView("", UIID.GongXiHuoDePrefab, awardData)
                }
                this._rewardData = null
                EventManager.dispatch(AppEvent.NET_REQ_TURN_TABLE_CONFIG)
            })
            .start(); 
    }

    onClickRuleBtn(){
        let param = {
            title: "活动规则",      
            txt_desc: this._data.rule, //正文内容
            alignLeftTop: true,   //正文是否从左上开始
            notshowClose: false,
            dec_fontSize: 25,      //正文内容大小
        }
        //增加弹窗异地登录
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_turnTable_4});
        PopupController.getInstance().onOpenView("", UIID.PopWindow, param);
    }

    onClickCloseBtn(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID:  ReportConfig.gift_turnTable_5});
        this.node.destroy()
    }


    onDestroy(): void {
        Platform.closeAdVideo(); // 关闭激励视频
        if (this._needAddMoney > 0){
            GCache.User.updateUserMoneyByID(0, GCache.User.getUserMoneyByID() + this._needAddMoney)
        }
        if (this._rewardData && this._rewardData.length > 0){
            PopupController.getInstance().onOpenView("", UIID.GongXiHuoDePrefab, this._rewardData)
        }
    }
}


