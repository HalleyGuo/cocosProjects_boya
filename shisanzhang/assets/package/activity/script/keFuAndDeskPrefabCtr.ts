/**
 * Name = keFuAndDeskPrefabCtr
 * URL = db://assets/package/activity/notice/keFuAndDeskPrefabCtr.ts
 * Time = Tue Jan 16 2024 15:27:46 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Node, _decorator } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
@ccclass('keFuAndDeskPrefabCtr')
@menu('prefab/temp/keFuAndDeskPrefabCtr')
export class keFuAndDeskPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "属性说明", type: Node })
    private content: Node | null = null;
    /** 属性说明 */
    @property({ tooltip: "客服", type: Node })
    private kefu: Node | null = null;
    /** 属性说明 */
    @property({ tooltip: "桌面", type: Node })
    private desk: Node | null = null;
    
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    type: any;
    
    data: {};

    onLoad() {
        this.initView()
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        let param = this.getComponent(DelegateComponent).getParams();
        this.type = param?.tabIndex || 1
        this.initData()
    };

    initData(){
        if (this.type == 1){
            AppControler.getInstance().reportClickEvent("activity_3");
            // 添加桌面
            this.desk.active = true;
            this.kefu.active = false;
        }else if (this.type == 2){
            AppControler.getInstance().reportClickEvent("activity_7");
            // 联系客服
            this.desk.active = false;
            this.kefu.active = true;
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };

    onClickContent(){
        if (this.type == 2){
            //联系客服有奖
            let shareKefuData = GCache.ShareInfo.getShareConfigByType(GConstants.ShareSceneConf.kefugift)
            let shareParams = {}
            if (Utils.table_isEmpty(shareKefuData)) {
                shareParams = {
                    sessionFrom: "",
                    success: () => { },// 成功的回调
                    fail: () => { },// 失败的回调
                    complete: () => { },// 失败或者的回调
                    showMessageCard: true,//是否发送小程序气泡消息
                    sendMessageTitle: GameTxt.share_wx_friends_txt, //通用标题, //转发标题，不传则默认使用当前小游戏的昵称
                    sendMessagePath: '',//气泡消息小程序路径
                    sendMessageImg: GameRes.AppCommon_Share_Friend_Comm.path,// 转发图片
                    shareID: shareKefuData[0]['share_id']
                }
            } else {
                shareParams = {
                    sessionFrom: "",
                    success: () => { },// 成功的回调
                    fail: () => { },// 失败的回调
                    complete: () => { },// 失败或者的回调
                    showMessageCard: true,//是否发送小程序气泡消息
                    sendMessageTitle: shareKefuData[0]['title'], //转发标题，不传则默认使用当前小游戏的昵称
                    sendMessagePath: '',//气泡消息小程序路径
                    sendMessageImg: shareKefuData[0]['img'],// 转发图片
                    shareID: shareKefuData[0]['share_id']
                }
            }

            Platform.openCustomerServiceConversation(shareParams, Utils.handler(this, this.__doCallBackSerCon))
        }
    }

    __doCallBackSerCon(state, option = null) {
        if (!state) {
            return;
        }

        EventManager.dispatch(AppEvent.NET_REQ_SHARE_AWARD, option["shareID"], GConstants.ReqUrl.shareType.other, false)
    }
}