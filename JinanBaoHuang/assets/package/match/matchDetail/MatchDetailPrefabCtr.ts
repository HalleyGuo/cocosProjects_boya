/**
 * Name = MatchDetailPrefabCtr
 * URL = db://assets/package/match/matchDetail/MatchDetailPrefabCtr.ts
 * Time = Tue Apr 02 2024 11:48:43 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, RichText, ScrollView, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_MatchData } from '../../base/framework/InterfaceDefines';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import ListView from '../../base/framework/gui/tableView/ListView';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchDetailPrefabCtr')
@menu('prefab/match/matchDetail/MatchDetailPrefabCtr')
export class MatchDetailPrefabCtr extends BaseComponent {
    /** 比赛名称 */
    @property({ tooltip: "比赛名称", type: Label })
    private labelMatchName: Label | null = null;

    /** 比赛人数 */
    @property({ tooltip: "比赛人数", type: RichText })
    private labelMatchNum: RichText | null = null;

    /** 比赛描述 */
    @property({ tooltip: "比赛描述", type: Label })
    private labelMatchDesc: Label | null = null;

     /** 已报名标签 */
    @property({ tooltip: "已报名标签", type: Node })
    private nodeIconSignup: Node | null = null;

    /** 报名按钮文字 */
    @property({ tooltip: "报名按钮文字", type: Label })
    private btnSignUpText: Label | null = null;

    /** 报名按钮图片 */
    @property({ tooltip: "报名按钮广告图片", type: Node })
    private btnSignUpAdImg: Node | null = null;

    /** 报名按钮图片 */
    @property({ tooltip: "报名按钮图片", type: SpriteLoad })
    private btnSignUpImg: SpriteLoad | null = null;

    /** 冠军奖励图片 */
    @property({ tooltip: "冠军奖励图片", type: SpriteLoad })
    private awardImg1: SpriteLoad | null = null;

    /** 亚军奖励图片 */
    @property({ tooltip: "亚军奖励图片", type: SpriteLoad })
    private awardImg2: SpriteLoad | null = null;

    /** 季军奖励图片 */
    @property({ tooltip: "季军奖励图片", type: SpriteLoad })
    private awardImg3: SpriteLoad | null = null;

    /** 冠军奖励文字 */
    @property({ tooltip: "冠军奖励文字", type: Label })
    private awardText1: Label | null = null;

    /** 亚军奖励文字 */
    @property({ tooltip: "亚军奖励文字", type: Label })
    private awardText2: Label | null = null;

    /** 季军奖励文字 */
    @property({ tooltip: "季军奖励文字", type: Label })
    private awardText3: Label | null = null;

    /** 报名按钮 */
    @property({ tooltip: "报名按钮", type: Node })
    private btnSignUp: Node | null = null;

    /** 退赛按钮 */
    @property({ tooltip: "退赛按钮", type: Node })
    private btnUnSignUp: Node | null = null;

    /** 奖励列表 */
    @property({ tooltip: "奖励列表", type: ListView })
    private listViewAward: ListView | null = null;
    

    /** 比赛数据 */
    private _data: inf_MatchData = null;

    /** 比赛状态 */
    private _status: GConstants.MatchViewStatus = null

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.USER_UPDATE_PROPERTY]: "updateMatchList",
        [AppEvent.UPDATE_MATCH_LIST]: "updateMatchList",
        [AppEvent.UPDATE_MATCH_DETAIL]: "updateMatchDetail",
        [AppEvent.UPDATE_MATCH_SIGNUP]: "updateMatchSignUp",
        [AppEvent.UPDATE_MATCH_UNSIGNUP]: "updateMatchSignUp",
        [AppEvent.UPDATE_BROADCAST_MATCH_ENTER]: "updateBroadcastMatchEnter",
    }

    onLoad() {
        this.initData();
        this.initView();
        this.updateView();
    };


    start() {
        EventManager.dispatch(AppEvent.NET_REQ_MATCH_DETAIL, this._data.id)
    };

    initData() {
		let comp = this.node.getComponent(DelegateComponent);
		if (comp) {
            let data: inf_MatchData = comp.getParams()
			this._data = data;
		}
	}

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

    /** 初始化界面 */
    initView() {
        this.labelMatchName.string = this._data.mname;

    
        let timeStr = Utils.timeParse(this._data.stime, "{1}月{2}日 {3}:{4}", true)
        let feeStr = this.getFeeStr();
        
        let thresholdStr = "无门槛";
        if (this._data.threshold > 0) {
            thresholdStr = Utils.string_format("拥有{0}以上{1}", this._data.threshold, this._data.thresholdType == GConstants.PropertyType.GOLD_BAR? "金条" : "银币");
        }
        let matchStr = Utils.string_format("开赛时间：{0}\n最低开赛：{1}人\n报名条件：{2}\n报名门槛：{3}", 
            timeStr, this._data.requestnum, feeStr, thresholdStr);
        this.labelMatchDesc.string = matchStr;

        this.nodeIconSignup.active = false;
        this.btnSignUp.active = false;
        this.btnUnSignUp.active = false;
        this.listViewAward.node.parent.active = false;
    };

    getFeeStr() {
        if (!Utils.table_isEmpty(this._data.fee) && !Utils.table_isEmpty(this._data.fee[0])) {
            return this._data.fee[0][0].desc
        }
        return "免费报名";
    }

    /** 更新界面 */
    updateView() {
        this.initDataStatus(this._data);
        this.updateViewStatus(this._data);
        this.updateMatchDetail("");
        this.updateMatchNum();
    };

    updateMatchNum() {
        let num = Math.max(this._data.requestnum - this._data.allapplynum, 0);
        this.labelMatchNum.string = Utils.string_format("<color=#4C64A0>已报名</color><color=#D25C5C>{0}</color><color=#4C64A0>人，还需</color><color=#D25C5C>{1}</color><color=#4C64A0>人即可开赛</color>", this._data.allapplynum, num);
    }

    updateMatchList(event) {
        let data = GCache.MatchData.getMatchById(this._data.id);
        if (Utils.isNull(data)) {
            this.node.destroy(); // 比赛已经不存在，关闭比赛详情
        } else {
            this.updateView();
        }
    }

    updateMatchDetail(event) {
        let matchDetail = GCache.MatchData.getMatchDetail(Utils.number_valueOf(this._data.id));
        console.log("比赛详情",this._data.id,matchDetail);
        if (Utils.table_isEmpty(matchDetail)) {
            return;
        }

        let award = matchDetail.award
        let awardImgList = [
            {img: this.awardImg1, text: this.awardText1}, 
            {img: this.awardImg2, text: this.awardText2}, 
            {img: this.awardImg3, text: this.awardText3}, 
 
        ];

        awardImgList.forEach((value, index, arrray) => {
            if (!Utils.table_isEmpty(award[index]) && !Utils.table_isEmpty(award[index].awardsList)) {
                if (value.img.isValid && value.text.node.isValid) {
                    value.img.setRemoteUrl(award[index].awardsList[0].icon);
                    value.text.string = award[index].awardsList[0].desc;
                    // value.text.updateRenderData();
                    // let uiTransform = value.text.node.getParent().getComponent(UITransform)
                    // let width = value.text.node.getComponent(UITransform).width;
                    // if (width > 150) {
                    //     uiTransform.width = width + 30;
                    // } else {
                    //     uiTransform.width = 180;
                    // }
                }
            }
        })
        
        let awardData = matchDetail.award.filter(item => item.sort > 3);

        if (Utils.table_isEmpty(awardData)) {
            this.listViewAward.node.parent.active = false;
        } else{
            this.listViewAward.node.parent.active = true;
            
            this.listViewAward.node.getComponent(ScrollView).scrollToTop(0.01, false);
            this.listViewAward.setData(matchDetail.award);
        }
        
    }

    /** 报名更新 */
    updateMatchSignUp(event: string, data: inf_MatchData) {
        if (Utils.table_isEmpty(data)) {
            return;
        }

        if (data.id == this._data.id) {
            this._data = data;
            this.print("更新比赛界面 ", this._data)
            this.updateView();       
        }
    }

    /** 通知进场更新 */
    updateBroadcastMatchEnter(event: string, data: inf_MatchData) {
        if (Utils.table_isEmpty(data)) {
            return;
        }

        if (data.id == this._data.id) {
            this.updateView();       
        }
    }

    updateViewStatus(data: inf_MatchData) {
        console.log("updateViewStatus", this._status);

        if (this._status == GConstants.MatchViewStatus.CAN_SIGNUP_FREE) {
            this.nodeIconSignup.active = false;
            this.btnSignUp.active = true;
            this.btnUnSignUp.active = false;
            this.btnSignUpText.string = "免费报名";
            this.btnSignUpAdImg.active = data.isVideoMatch == 1;
            this.btnSignUpImg.node.active = false;
        } else if (this._status == GConstants.MatchViewStatus.CAN_SIGNUP_NOT_FREE) {
            this.nodeIconSignup.active = false;
            this.btnSignUp.active = true;
            this.btnUnSignUp.active = false;
            this.btnSignUpAdImg.active = data.isVideoMatch == 1;
            this.btnSignUpImg.node.active = true;
            let url = GCache.PropsConf.getPropIconUrlByID(data.fee[0][0].type);
            this.btnSignUpImg.getComponent(SpriteLoad).setRemoteUrl(url);
            this.btnSignUpText.string = Utils.string_format("{0}", this.getFeeStr());
        } else if (this._status == GConstants.MatchViewStatus.CAN_NOT_SIGNUP) {
            this.nodeIconSignup.active = false;
            this.btnSignUp.active = true;
            this.btnUnSignUp.active = false;
            this.btnSignUpImg.node.active = true;
            this.btnSignUpAdImg.active = data.isVideoMatch == 1;
            let url = GCache.PropsConf.getPropIconUrlByID(data.fee[0][0].type);
            this.btnSignUpImg.getComponent(SpriteLoad).setRemoteUrl(url);
            this.btnSignUpText.string = Utils.string_format("{0}", this.getFeeStr());
        } else if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_ENTER) {
            this.nodeIconSignup.active = false;
            this.btnSignUp.active = true;
            this.btnUnSignUp.active = false;
            this.btnSignUpText.string = "进入比赛";
            this.btnSignUpImg.node.active = false;
            this.btnSignUpAdImg.active = false;
        } else if (this._status == GConstants.MatchViewStatus.AREALDY_SIGNUP_CAN_NOT_ENTER) {
            this.nodeIconSignup.active = true;
            this.btnSignUp.active = false;
            this.btnUnSignUp.active = true;
            this.btnSignUpText.string = "退赛";
            this.btnSignUpImg.node.active = false;
            this.btnSignUpAdImg.active = false;
        } else if (this._status == GConstants.MatchViewStatus.OVER) {
            this.nodeIconSignup.active = false;
            this.btnSignUp.active = false;
            this.btnUnSignUp.active = true;
            this.btnSignUpText.string = "比赛结束";
            this.btnSignUpImg.node.active = false;
            this.btnSignUpAdImg.active = false;
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy()
    };

    /** 奖励 */
    onClickAward(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let matchDetail = GCache.MatchData.getMatchDetail(this._data.id);
        if (Utils.table_isEmpty(matchDetail)) {
            return;
        }
        PopupController.getInstance().onOpenView("", UIID.MatchRulePrefab, {tab: 0, matchDetail: matchDetail}, null, null, true);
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
            let matchData = this._data;
            let str = Utils.table_isEmpty(matchData.fee)? "马上就开赛了，现在退出等于退赛。" : "马上就开赛了，现在退出等于退赛，报名费退还。"
            let param = {
                txt_desc: str,
                alignLeftTop: false,
                notshowClose: true,
                buttonsMap: [
                    {
                        label: "确定退出",
                        click: () => {
                            EventManager.dispatch(AppEvent.NET_REQ_MATCH_UNSIGNUP, matchData);
                        }
                    },
                    {
                        label: GConstants.BtnConf.Label_Cancel,
                        click: () => {
                        }
                    },
                ],
                title: ""
            }
            PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
        } else if (this._status == GConstants.MatchViewStatus.OVER) {

        }
    };

    /** 规则 */
    onClickRule(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        
        let matchDetail = GCache.MatchData.getMatchDetail(this._data.id);
        if (Utils.table_isEmpty(matchDetail)) {
            return;
        }
        PopupController.getInstance().onOpenView("", UIID.MatchRulePrefab, {tab: 1, matchDetail: matchDetail}, null, null, true);
    };

    /** 销毁 */
    onDestroy() {

    };
}