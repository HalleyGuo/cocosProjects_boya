/**
 * Name = MatchHallTipsPrefabCtr
 * URL = db://assets/package/match/matchHall/MatchHallTipsPrefabCtr.ts
 * Time = Mon Apr 08 2024 09:45:56 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, RichText, _decorator, macro } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_MatchData } from '../../base/framework/InterfaceDefines';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchHallTipsPrefabCtr')
@menu('prefab/match/matchHall/MatchHallTipsPrefabCtr')
export class MatchHallTipsPrefabCtr extends BaseComponent {

    @property({ tooltip: "关闭按钮", type: Node })
    private btnClose: Node | null = null;
    /** 标题 */
    @property({ tooltip: "标题", type: Label })
    private labelTitle: Label | null = null;

    /** 按钮节点 */
    @property({ tooltip: "按钮节点", type: Node })
    private btnView1: Node | null = null;

    /** 按钮节点 */
    @property({ tooltip: "按钮节点", type: Node })
    private btnView2: Node | null = null;

    /** 内容节点 */
    @property({ tooltip: "内容节点", type: Node })
    private contentView1: Node | null = null;

    /** 内容节点 */
    @property({ tooltip: "内容节点", type: Node })
    private contentView2: Node | null = null;

    /** 文字 */
    @property({ tooltip: "文字", type: RichText })
    private richText: RichText | null = null;

    /** 图片 */
    @property({ tooltip: "图片", type: SpriteLoad })
    private nodeIcon: SpriteLoad | null = null;

    /** 文字 */
    @property({ tooltip: "文字", type: Label })
    private labelText: Label | null = null;

    /** 提示 */
    @property({ tooltip: "提示", type: Label })
    private labelTips: Label | null = null;

    /** 确定文字 */
    @property({ tooltip: "确定文字", type: Label })
    private labelConfirmBtnText: Label | null = null;

    /** 类型 */
    private _type: number = 0;

    /** 标题 */
    private _title: string = "";

    /** 数据 */
    private _data: any = null;

    /** 回调 */
    private _callback: Function = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }
    

    onLoad() {
        this.initData();
        this.resetView();
        this.initView();
    };


    start() {

    };

    initData() {
        let comp = this.node.getComponent(DelegateComponent);
		if (comp) {
            let params = comp.getParams()
            let type: number = params["type"]
            let title: string = params["title"]
            let data: any = params["data"]
            let callback: Function = params["callback"]
            this._type = type;
            this._title = title;
			this._data = data;
            this._callback = callback;

            if(params["isShowClose"] == false){
                this.btnClose.active = false;
            }
        }
    }

    resetView() {
        this.btnView1.active = false;
        this.btnView2.active = false;
        this.contentView1.active = false;
        this.contentView2.active = false;
    }

    /** 初始化界面 */
    initView() {
        if (Utils.isNull(this._title) || Utils.isNull(this._data)) {
            return;
        }
        
        this.labelTitle.string = this._title;
        
        if (this._type == 1) {
            // 富文本+一个确定按钮
            this.initViewRichText();
            this.btnView1.active = true;
            this.contentView1.active = true;
        } else if (this._type == 2) {
            // 取消+立即获取按钮
            this.initViewFee();
            let isPropSignUp = GCache.MatchData.checkIsPropSginup(this._data);
            this.btnView2.active = true;
            if(isPropSignUp){
                // 报名方式为道具时，不显示立即获取按钮
                this.btnView1.active = true;
                this.btnView2.active = false;
            }
            this.contentView2.active = true;
        } else if (this._type == 3) {
            this.initViewTime();
            this.initViewBtn();
            this.btnView1.active = true;
            this.contentView1.active = true;
        }
    };


    initViewFee() {
        let data: inf_MatchData = this._data;
        let fee = data.fee[0][0];
        let url = GCache.PropsConf.getPropIconUrlByID(fee.type);
        this.nodeIcon.setRemoteUrl(url);
        this.labelText.string = Utils.string_format("{0}", fee.num);
    }

    initViewTime() {
        let data: inf_MatchData = this._data;

        this.unscheduleAllCallbacks();

        let detal = data.stime - GCache.User.getServerTime();
        this.setDataTimeCount(data.sname, detal);
        
        this.schedule(() => {
            let detal = data.stime - GCache.User.getServerTime();
            this.setDataTimeCount(data.sname, detal);
            if (detal < 0) {
                this.unscheduleAllCallbacks();
                this.node.destroy();

                if (this._callback) {
                    this._callback("close");
                }
            }
        }, 1, macro.REPEAT_FOREVER, 0);
    }

    initViewBtn() {
        let data: inf_MatchData = this._data;
        if (data.status == GConstants.MatchStatus.SIGN_UP_AND_ALLOW_JOIN_IN) {
            this.labelConfirmBtnText.string = "马上参与"
        } else {
            this.labelConfirmBtnText.string = "确  定"
        }
    }

    setDataTimeCount(name: string, detal: number) {
        let time = Math.max(detal, 0);
        let min = Math.floor(time % 3600 / 60);
        let sec = time % 60

        let minStr = min >= 10? "" + min : "0" + min;
        let secStr = sec >= 10? "" + sec : "0" + sec;
        
        this.richText.string = Utils.string_format("<color=#454545>您报名的</color><color=#FD1010>{0}</color><color=#454545>还有</color><color=#FD1010>{1}:{2}</color><color=#454545>开赛，请及时参与比赛。</color>", name, minStr, secStr);
    };

    initViewRichText() {
        this.richText.string = this._data;
        this.richText.node.setPosition(0, 0, 0);
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();

        if (this._callback) {
            this._callback("close");
        }
    };

    /** 确认 */
    onClickConfirm(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();

        if (this._callback) {
            this._callback("confirm");
        }
    };

    /** 确认 */
    onClickGet(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
        PopupController.getInstance().onOpenView("", UIID.MallPrefab, {id: GConstants.ShopBigTabType.SILVER_COIN}, {});
        
        if (this._callback) {
            this._callback("confirm");
        }
    };

    /** 取消 */
    onClickCancel(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();

        if (this._callback) {
            this._callback("cancel");
        }
    };

    /** 销毁 */
    onDestroy() {

    };
}