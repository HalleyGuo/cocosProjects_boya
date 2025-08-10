
import { Node, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { APPState } from '../../../config/GameConfig';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';

const { ccclass, property, menu } = _decorator;

/**
 * Name = IosRechargeCtr
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * IOS购买弹窗
 */

@ccclass('IosRechargeCtr')

//方便编辑器识别的菜单项目
@menu('vc/IosRechargeCtr')

export class IosRechargeCtr extends BaseComponent {

    @property({ tooltip: "节点", type: Node })
    private maskNode: Node | null = null;
    @property({ tooltip: "节点", type: Node })
    private guidNode: Node | null = null;
    @property({ tooltip: "节点", type: Node })
    private tipsNode: Node | null = null;
    // 支付透传参数
    private _extParam = {};
    /**是否显示了客服 */
    private _isShowCustom = false;

    event_defents = {
        // [AppEvent.SYS_CLOSE_NETLOADING]: "onCloseNetLoading",
        // [AppEvent.NET_FORWARD_PAYMENT_ORDER]: "onRepCreateOrder",
        [AppEvent.SYS_SHOW_OR_HIDE]: "processApplicationActions"
    }

    onLoad() {
        this.getComp();
    };

    start() {
        this.updateView();
        this.print("打开客服进行支付")
    };

    getComp() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._extParam = param
			}
		}
	}
    
    /**创建订单 */
    createOrder(){
        let sendMsg = {
            cmd: GlobalCmdHeadPHP.PHP_SEND_PAYMENT_ORDER,
            body: {
                item_id: this._extParam["gid"],      //商品Id
                ptype: 520,                               //IOS公众号支付渠道
                sceneId: this._extParam["scene"],             //支付商品分类
                v: Platform.isAndroid() == true ? 2 : 0,  //支付版本：1为IOS(老版本)、2为安卓、6: IOS(新版) 其他为PC客户端
                operation: ClientInfo.PhoneCardType,
                bundleId: ClientInfo.BundleId,
                mobileid: 0,
                hall_version: ClientInfo.HallVer,
            },
        }
        EventManager.dispatch(AppEvent.SYS_SHOW_NETLOADING);
        this.print("支付参数:",sendMsg)
        EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        
    }

    /**下单结果 */
    onRepCreateOrder(event, isSuccess, respData, reqData) {
        this.print("下单结果",respData)
        EventManager.dispatch(AppEvent.SYS_CLOSE_NETLOADING);
        if(!isSuccess || Utils.table_isEmpty(respData) || Utils.table_isEmpty(respData["orderSundry"]) || Utils.table_isEmpty(respData["orderinfo"])){
            // 下单失败
            AppControler.getInstance().showToast("下单失败",2,true)
            this.onClickRecharge();
            return;
        }
        EventManager.dispatch(AppEvent.NET_REQ_REPORT_PAY_ORDER, respData);
        this.openCustom();
    }

    //更新界面
    updateView() {
        // this.createOrder();
        this.openCustom();
    }

    /**打开客服 */
    openCustom(){
        this.maskNode.active = true;
        this.guidNode.active = true;
        this.tipsNode.active = true;
        this._extParam["event"] = "recharge";
        this._extParam["uid"] = GCache.User.getUserMid();
        let params = {
            sessionFrom: Encrypt.JsonEncode(this._extParam) || "",
            showMessageCard: true,
            sendMessageTitle: "点我充值",
            sendMessagePath:"recharge", // 气泡消息小程序路径
            sendMessageImg: GameRes.AppCommon_IOS_PAY_IMG.path,// 气泡消息图片
            delay:0, // 延迟回到时间
        }
        Platform.openCustomerServiceConversation(params, Utils.handler(this, this.__doCallBackSerCon));
        this._isShowCustom = true;
    }
    
    /** 点击关闭支付 */
    onClickRecharge() {
        this._closeView();
    }

    __doCallBackSerCon(state, option = null) {
        this.print("客服sdk回调----", state, option);
        this._closeView();
    }

    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        if (state == APPState.HIDE) {
            if(this._isShowCustom){
                // 调用客服回到游戏时，关闭页面
                this._closeView();
            }
        }
    }

    /**下单超时 */
    onCloseNetLoading(event, param){
        if(param == null){
            this._closeView();
        }
    }

    _closeView(){
        if(this.node?.isValid){
            this.node.destroy();
        }
    }

    //销毁
    onDestroy() {
	};
}

