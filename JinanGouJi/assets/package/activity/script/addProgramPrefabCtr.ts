/**
 * Name = addProgramPrefabCtr
 * URL = db://assets/package/activity/addProgram/addProgramPrefabCtr.ts
 * Time = Tue Jan 16 2024 15:27:46 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Label, Node, sp, Sprite, SpriteFrame, _decorator } from 'cc';
import { Utils } from "../../../utils/Utils";
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import { inf_GetPropItem } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';

const { ccclass, property, menu } = _decorator;

@ccclass('addProgramPrefabCtr')
@menu('prefab/temp/addProgramPrefabCtr')
export class addProgramPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "领奖红点", type: Node })
    private reddot: Node | null = null;

    @property({ tooltip: "领奖按钮", type: Button })
    private getBtn: Button | null = null;

    //动画
	@property({ tooltip: "动画", type: Node })
	private testAnim: Node | null = null;

    //领奖完
    @property({ tooltip: "领奖完", type: SpriteFrame })
    private Pic: SpriteFrame | null = null;

    //文字
	@property({ tooltip: "按钮文字", type: Label })
	private text: Label | null = null;

    private extparam = {}; // 模块外的透传参数

    getStatus: number = 0;
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.addProgram_2 });
    };

    /**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		this.addModelListener(AppEvent.NET_RESP_ADDMYWXAMP_GET, this.reqAddMyWxAmp)
        this.addModelListener(AppEvent.NET_RESP_ADDMYWXAMP_AWARD, this.respAddMyWxAmp)
	}

    start() {
        this.extparam = this.getExtParam();
        this.initView()
    };

    getExtParam() {
        let comp = this.node.getComponent(DelegateComponent)
        if (comp) {
            let param = comp.getParams()
            if (param && param["param"] ) {
                return param["param"];
            }
        }
    }

    /** 初始化界面 */
    initView() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.addProgram_1 });
		let spine = this.testAnim.getComponent(sp.Skeleton)
		spine.setAnimation(0, "animation", true)

        let status = this.extparam["status"] || 0; // 是否已经领奖了，1：未领奖
        let awardStatus = 0;
        this.reddot.active = false;
        this.getBtn.enabled = false;
        this.getBtn.getComponent(Sprite).grayscale = true;

        //根据可领取状态设置按钮状态
        if (status == 1){
            this.text.string = "领 取";
            this.getBtn.enabled = true
            this.getBtn.getComponent(Sprite).grayscale = false;
        }else{
            this.text.string = "已 领 取";
            this.getBtn.getComponent(Sprite).spriteFrame = this.Pic
        }

        let referrerInfo = GCache.WxShareData.getShareDataByType(GConstants.ShareType.AddToProgram)
        if (referrerInfo && Number(referrerInfo['scene']) == GConstants.AppLunchScene["1104"]) {
            // AppControler.getInstance().showToast("我的小程序进入")
            awardStatus = 1
        }

        if((status == 1) && (awardStatus == 1)) {
            this.getStatus = 1
            this.reddot.active = true;
        }
    };

    onClickGetAward(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.addProgram_4 });
        if(this.getStatus == 1) 
        {
            this.reqAddMyWxAmp(null);
        }else{
            AppControler.getInstance().showToast("从我的小程序进入，才能领奖哦")
        }
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.addProgram_3 });
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };

    playGoldAnim(isGold: boolean) {
			this.testAnim.active = true;
			let spine = this.testAnim.getComponent(sp.Skeleton)
			spine.setAnimation(0, "default", true)
	}

    reqAddMyWxAmp(event) {
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_ADD_MY_WXAMP,
            body: null,
        }
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
    }

    respAddMyWxAmp(event, isSuccess, respData, reqData) {
        console.log("添加到我的小程序返回", respData, isSuccess, reqData)
        if(isSuccess){
            this.reddot.active = false;
            this.getBtn.enabled = false;
            this.getBtn.getComponent(Sprite).grayscale = true;
            this.getBtn.getComponent(Sprite).spriteFrame = this.Pic

            let awardData: Array<inf_GetPropItem> = [];

            let data: inf_GetPropItem = {
                icon: respData.award["icon"],
                name: respData.award["name"],
                num: respData.award["num"],
            }

            awardData.push(data);

            let goodType = parseInt(respData.award["type"]);
            let goodNum = parseInt(respData.award["num"]);
            if (goodType == GConstants.PropertyType.SILVER_COIN) {
                let money = GCache.User.getUserMoneyByID(goodType);
                GCache.User.updateUserMoneyByID(goodType, money + goodNum);
            }
            GCache.WxShareData.updateShareStatus(GConstants.ShareType.AddToProgram,0);
            //通知:恭喜获得
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GongXiHuoDePrefab, awardData);
        }else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
        }

        // EventManager.dispatch(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_CONFIG);
    }
}