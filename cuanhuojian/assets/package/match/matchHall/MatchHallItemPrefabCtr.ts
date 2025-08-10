/**
 * Name = MatchHallItemPrefabCtr
 * URL = db://assets/package/match/matchHall/MatchHallItemPrefabCtr.ts
 * Time = Mon Apr 01 2024 17:45:21 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, EventTouch, Label, Node, Sprite, SpriteFrame, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_MatchData } from '../../base/framework/InterfaceDefines';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../base/framework/manager/EventManager';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

@ccclass('MatchHallItemPrefabCtr')
@menu('prefab/match/matchHall/MatchHallItemPrefabCtr')
export class MatchHallItemPrefabCtr extends TableCell {
    /** 奖励图片 */
    @property({ tooltip: "奖励图片", type: SpriteLoad })
    private spriteAward: SpriteLoad | null = null;

    /** 比赛名称 */
    @property({ tooltip: "比赛名称", type: Label })
    private labelName: Label | null = null;

    /** 报名人数 */
    @property({ tooltip: "报名人数", type: Label })
    private labelNum: Label | null = null;

    /** 提示 */
    @property({ tooltip: "提示", type: Label })
    private labelTips: Label | null = null;

    /** 时间 */
    @property({ tooltip: "时间", type: Label })
    private labelTime: Label | null = null;

    /** 倒计时 */
    @property({ tooltip: "倒计时节点", type: Node })
    private nodeCountView: Node | null = null;
    @property({ tooltip: "倒计时数字节点", type: Node })
    private nodeCountNumView: Node | null = null;
    @property({ tooltip: "倒计时1", type: Label })
    private labelCount1: Label | null = null;
    @property({ tooltip: "倒计时2", type: Label })
    private labelCount2: Label | null = null;
    @property({ tooltip: "倒计时3", type: Label })
    private labelCount3: Label | null = null;
    @property({ tooltip: "倒计时4", type: Label })
    private labelCount4: Label | null = null;

    /** 报名按钮节点 */
    @property({ tooltip: "报名按钮节点", type: Node })
    private nodeBtnSignUp: Node | null = null;

    /** 报名按钮文字 */
    @property({ tooltip: "报名按钮文字", type: Label })
    private labelBtnSignUpText: Label | null = null;

    /** 报名费节点 */
    @property({ tooltip: "报名费节点", type: Node })
    private nodeBtnFeeView: Node | null = null;

    /** 报名按钮广告Icon */
    @property({ tooltip: "报名按钮广告Icon", type: Node })
    private nodeBtnAd: Node | null = null;

    /** 按钮图片(蓝) */
    @property({ tooltip: "按钮图片(蓝)", type: SpriteFrame })
    private spriteFrameBlue: SpriteFrame | null = null;

    /** 按钮图片(黄) */
    @property({ tooltip: "按钮图片(黄)", type: SpriteFrame })
    private spriteFrameYellow: SpriteFrame | null = null;

    /** 按钮图片(绿) */
    @property({ tooltip: "按钮图片(绿)", type: SpriteFrame })
    private spriteFrameGreen: SpriteFrame | null = null;
    
    /** 按钮图片(灰) */
    @property({ tooltip: "按钮图片(灰)", type: SpriteFrame })
    private spriteFrameGray: SpriteFrame | null = null;

    /** 比赛数据 */
    _data: inf_MatchData = null

    /** 比赛状态 */
    private _status: GConstants.MatchViewStatus = null

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };


    start() {

    };

    /** 初始化界面 */
    initView() {
    };

    /** 更新界面 */
    updateView() {

    };

    updateData(data: inf_MatchData, allData: inf_MatchData[]){
        this.initData(data);
        this.initView();
        this.initDataStatus(data);
        this.updateDataCommon(data);
        this.updateDataStatus(data);
        this.updateDataTime(data);
    }

    initData(data: inf_MatchData) {
        this._data = data
    };
    
    initDataStatus(data: inf_MatchData) {
        let serverTime = GCache.User.getServerTime();
        let detla = data.stime - serverTime;
        if (detla < 0) {
            this._status = GConstants.MatchViewStatus.OVER;
        } if (data.status == GConstants.MatchStatus.NOT_SIGN_UP) {
            if (Utils.table_isEmpty(data.fee) || Utils.table_isEmpty(data.fee[0])) {
                this._status = GConstants.MatchViewStatus.CAN_SIGNUP_FREE;
            } else if (GCache.MatchData.checkFeeList(data)) {
                this._status = GConstants.MatchViewStatus.CAN_SIGNUP_NOT_FREE;
            } else {
                this._status = GConstants.MatchViewStatus.CAN_NOT_SIGNUP;
            }
        } else if (data.status == GConstants.MatchStatus.SIGN_UP_AND_ALLOW_JOIN_IN) {
            this._status = GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_ENTER;
        } else {
            this._status = GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_NOT_ENTER;
        }
    }

    updateDataCommon(data: inf_MatchData) {
        this.labelName.string = data.mname;
        this.labelNum.string = String(data.allapplynum);
        this.spriteAward.setRemoteUrl(data.rewardUrl);
    }

    reset(){
        this.labelTime.unscheduleAllCallbacks();
    }
    // 刷新比赛开始时间信息
    updateDataTime(data: inf_MatchData) {
        let time = data.stime;
        let timeServer = GCache.User.getServerTime();
        if (Utils.time_isSampleDay(timeServer, time)) {
            this.labelTime.string = Utils.timeParse(time, "{3}:{4}", true);
            this.labelTips.string = "即将开始";
        } else {
            this.labelTime.string = Utils.timeParse(time, "{1}月{2}日{3}:{4}", true);
            this.labelTips.string = "开赛时间";
        }
        
        this.labelTime.unscheduleAllCallbacks();
        this.nodeCountView.active = false;
        this.nodeCountNumView.active = false;
        // 已报名，显示开始倒计时
        if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_ENTER ||
            this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_NOT_ENTER) {
            
                // 已报名
                let detla = time - GCache.User.getServerTime();
                let day = Math.floor(detla / (24 * 3600));
                let hour = Math.floor(detla % (24 * 3600) / 3600);
                let min = Math.floor(detla % 3600 / 60);
                let sec = detla % 60
                let str_tx = ""
                if(day > 0){
                    // 天、小时
                    this.labelTime.string = `${day}天${hour}时`;
                }else if(hour >= 1){
                    // 小时、分
                    this.labelTime.string = `${hour}时${min}分`;
                }else{
                    this.nodeCountView.active = true;
                    this.nodeCountNumView.active = true;
                    
                    // 分、秒
                    this.labelTime.string = "";
                    this.labelCount1.string = `${Math.floor(min / 10)}`
                    this.labelCount2.string = `${min % 10}`
                    this.labelCount3.string = `${Math.floor(sec / 10)}`
                    this.labelCount4.string = `${sec % 10}`
                
                }
                
                if(day <= 0 && hour <= 0){
                    this.labelTime.schedule(()=>{
                        detla --;
                        day = Math.floor(detla / (24 * 3600));
                        hour = Math.floor(detla % (24 * 3600) / 3600);
                        min = Math.floor(detla % 3600 / 60);
                        sec = detla % 60
                        this.labelTime.string = "";
                        this.labelCount1.string = `${Math.floor(min / 10)}`
                        this.labelCount2.string = `${min % 10}`
                        this.labelCount3.string = `${Math.floor(sec / 10)}`
                        this.labelCount4.string = `${sec % 10}`
                        
                        if(detla <= 0){
                            this.labelTime.unscheduleAllCallbacks();
                        }
                    }, 1)
                }
        }
    }
    
    updateDataStatus(data: inf_MatchData) {
        console.log("updateDataStatus", this._status);

        if (this._status == GConstants.MatchViewStatus.CAN_SIGNUP_FREE) {
            let isVideoMatch = data.isVideoMatch == 1;
            this.nodeBtnAd.active = isVideoMatch;
            this.labelBtnSignUpText.node.active = !isVideoMatch;
            this.labelBtnSignUpText.string = "免费报名";
            this.labelBtnSignUpText.color = new Color("#C15A1D");
            // this.labelBtnSignUpText.node.setPosition(0, 0, 0);
            this.nodeBtnFeeView.active = false;
            this.nodeBtnSignUp.getComponent(Sprite).spriteFrame = this.spriteFrameYellow;
        } else if (this._status == GConstants.MatchViewStatus.CAN_SIGNUP_NOT_FREE) {
            this.nodeBtnAd.active = false;
            this.labelBtnSignUpText.node.active = false;
            // this.labelBtnSignUpText.string = "报名";
            // this.labelBtnSignUpText.node.setPosition(0, 16, 0);
            this.nodeBtnFeeView.active = true;
            this.nodeBtnSignUp.getComponent(Sprite).spriteFrame = this.spriteFrameYellow;
            this.updateDataFee(data);
        } else if (this._status == GConstants.MatchViewStatus.CAN_NOT_SIGNUP) {
            this.nodeBtnAd.active = false;
            this.labelBtnSignUpText.node.active = false;
            // this.labelBtnSignUpText.string = "报名";
            // this.labelBtnSignUpText.node.setPosition(0, 16, 0);
            this.nodeBtnFeeView.active = true;
            this.nodeBtnSignUp.getComponent(Sprite).spriteFrame = this.spriteFrameYellow;
            this.updateDataFee(data);
        } else if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_ENTER) {
            this.nodeBtnAd.active = false;
            this.labelBtnSignUpText.node.active = true;
            this.labelBtnSignUpText.string = "进入比赛";
            this.labelBtnSignUpText.color = new Color("#018D49");
            // this.labelBtnSignUpText.node.setPosition(0, 0, 0);
            this.nodeBtnFeeView.active = false;
            this.nodeBtnSignUp.getComponent(Sprite).spriteFrame = this.spriteFrameGreen;
        } else if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_NOT_ENTER) {
            this.nodeBtnAd.active = false;
            this.labelBtnSignUpText.node.active = true;
            this.labelBtnSignUpText.string = "等待进入";
            this.labelBtnSignUpText.color = new Color("#345E90");
            // this.labelBtnSignUpText.node.setPosition(0, 0, 0);
            this.nodeBtnFeeView.active = false;
            this.nodeBtnSignUp.getComponent(Sprite).spriteFrame = this.spriteFrameBlue;
        } else if (this._status == GConstants.MatchViewStatus.OVER) {
            this.nodeBtnAd.active = false;
            this.labelBtnSignUpText.node.active = true;
            this.labelBtnSignUpText.string = "比赛结束";
            this.labelBtnSignUpText.color = new Color("#636975");
            // this.labelBtnSignUpText.node.setPosition(0, 0, 0);
            this.nodeBtnFeeView.active = false;
            this.nodeBtnSignUp.getComponent(Sprite).spriteFrame = this.spriteFrameGray;
        }
    }

    updateDataFee(data: inf_MatchData) {
        let fee = data.fee;
        let url = GCache.PropsConf.getPropIconUrlByID(fee[0][0].type);
        this.nodeBtnFeeView.getChildByName("view").getChildByName("img").getComponent(SpriteLoad).setRemoteUrl(url);
        this.nodeBtnFeeView.getChildByName("view").getChildByName("text").getComponent(Label).string = Utils.string_format("{0}", fee[0][0].num);
    }

    /** 详情 */
    onClickItem(event: EventTouch, custom: string) {
        console.log("onClickItem", this._status);
        
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        PopupController.getInstance().onOpenView("", UIID.MatchDetailPrefab, this._data, null, null, true);
    };

    /** 报名 */
    onClickSignUp(event: EventTouch, custom: string) {
        console.log("onClickSignUp", this._status);
        
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        if (this._status == GConstants.MatchViewStatus.CAN_SIGNUP_FREE) {
            EventManager.dispatch(AppEvent.SIGNUP_MATCH, this._data);
        } else if (this._status == GConstants.MatchViewStatus.CAN_SIGNUP_NOT_FREE) {
            EventManager.dispatch(AppEvent.SIGNUP_MATCH, this._data);
        } else if (this._status == GConstants.MatchViewStatus.CAN_NOT_SIGNUP) {
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 2, title: "报名费不足", data: this._data}, null, null, true)
        } else if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_ENTER) {
            EventManager.dispatch(AppEvent.SIGNUP_MATCH, this._data);
        } else if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_NOT_ENTER) {
            PopupController.getInstance().onOpenView("", UIID.MatchDetailPrefab, this._data, null, null, true);
        } else if (this._status == GConstants.MatchViewStatus.OVER) {

        }
    };


    /** 销毁 */
    onDestroy() {

    };
}