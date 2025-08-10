/**
 * Name = CustomerCareCtr
 * URL = db://assets/package/activity/scripts/CustomerCareCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Label, Node, ScrollView, Widget, _decorator, instantiate } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameConfig } from '../../../config/GameConfig';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { HttpRequest } from '../../base/framework/network/HttpRequest';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';

const { ccclass, property, menu } = _decorator;
 
@ccclass('CustomerCareCtr')
@menu('prefab/CustomerCareCtr')
export class CustomerCareCtr extends BaseComponent {

    @property({ tooltip: "弹窗", type: Node })
    private dialogNode: Node | null = null;
    
    @property({ tooltip: "关闭按钮", type: Node })
    private closeBtn: Node | null = null;

    @property({ tooltip: "一级tab", type: Node })
    private tabs: Node | null = null;

    @property({ tooltip: "二级tab", type: Node })
    private subTabs: Node | null = null;

    @property({ tooltip: "内容scorllView", type: ScrollView })
    private scorllView: ScrollView | null = null;

    @property({ tooltip: "q&a内容", type: Node })
    private content: Node | null = null;

    @property({ tooltip: "一级tab克隆节点", type: Node })
    private tabsCloneItem: Node | null = null;

    @property({ tooltip: "二级tab克隆节点", type: Node })
    private subTabsCloneItem: Node | null = null;

    @property({ tooltip: "question内容", type: Label })
    private questionText: Label | null = null;

    @property({ tooltip: "answer内容", type: Label })
    private answerText: Label | null = null;


    
    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.NET_FORWARD_CUSTOMER_CONFIG]: "onResponseCustomerConfig",
    }
    // 来源
    private _from = '';
    // 配置数据
    private _configData = null;
    // 当前选中的一级tab
    private _currentTab = '';
    // 当前选中的二级tab
    private _currentSubTab = '';
    
    onLoad() {
        // 上报打开活动来源
        let param = this.getComponent(DelegateComponent).getParams();
        let from = param?.from || ""
        this._from = from;
        if(from == 'login'){
            AppControler.getInstance().reportClickEvent("customer_care_1");
        }else if(from == 'hall'){
            AppControler.getInstance().reportClickEvent("customer_care_2");
        }else if(from == 'setting'){
            AppControler.getInstance().reportClickEvent("customer_care_3");
        }
        this.initView();
    };

    start() {
        
    };

    /** 初始化界面 */
    initView() {
        this.node.active = false;
        if(this._from == 'login'){
            // 登陆页面需用直接请求php的方法处理，因为还未建立socket连接
            let data = {
                action: "kfquestion.getData",
                app: ClientInfo.PlatFormAppID,
                hallVer: ClientInfo.HallVer
            }
            let http = new HttpRequest();
            http.post(GameConfig.instance.AppUrlConf.Web, JSON.stringify(data), (receiveData) => {
                let _resultData = Encrypt.JsonDecode(receiveData)
                _resultData = Utils.table_verify(_resultData);
                this.responseCustomerConfig(_resultData)
            })
        }else{
            console.log("请求客服反馈配置数据")
            let sendMsg = {
                cmd: GlobalCmdHeadPHP.PHP_CUSTOMER_CONFIG,
                body: {},
            }
            EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        }
    };

    /** 配置数据返回 */
    onResponseCustomerConfig(event, isSuccess, respData, reqData) {
        console.log("客服反馈配置返回", respData, isSuccess, reqData)
        if (isSuccess) {
            this._configData = Utils.table_verify(respData?.cfg) || {};
            this.updateViewData();
        } else {
            if (respData && !Utils.string_isEmpty(respData["errorTips"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["errorTips"] })
            }
            this.node.destroy();
        }
    }

    /** 配置数据返回 */
    responseCustomerConfig(respData) {
        console.log("客服反馈配置返回", respData)
        if (respData && respData["code"] == 200) {
            this._configData = Utils.table_verify(respData.result.cfg) || {};
            this.updateViewData();
        } else {
            if (respData && !Utils.string_isEmpty(respData["error"])) {
                EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: respData["error"] })
            }
            this.node.destroy();
        }
    }

    /** 更新界面 */
    updateViewData() {
        let tabs = Object.keys(this._configData) || [];
        this.dealTab(tabs);
        let subTabs = Object.keys(tabs[0] ? this._configData[tabs[0]] : {}) || [];
        this.dealSubTab(subTabs);
        this.dealQA();
        this.node.active = true;
        let safeTop = Platform.getSafeTopDisc(5);
		if(safeTop){
            let bgWidget = this.dialogNode.getComponent(Widget);
            bgWidget.top = safeTop;
            bgWidget.updateAlignment();
        }
    };

    /** 处理一级tab */
    dealTab(tabs) {
        tabs.forEach((item, index) => {
            let nodeItem = instantiate(this.tabsCloneItem);
            nodeItem.getComponent(Button).clickEvents[0].customEventData = item;
            nodeItem.getChildByName('text').getComponent(Label).string = item;
            let activeStatusNode = nodeItem.getChildByName('active');
            if(index == 0){
                activeStatusNode.active = true;
                this._currentTab = item;
            }else{
                activeStatusNode.active = false;
            }
            if(tabs.length - 1 == index){
                nodeItem.getChildByName('line').active = false;
            }
            nodeItem.active = true;
            this.tabs.addChild(nodeItem);
        });
        // this.tabs.getComponent(Widget).updateAlignment();
    }

    /** 处理二级tab */
    dealSubTab(subTabs) {
        this.subTabs.destroyAllChildren();
        subTabs.forEach((item, index) => {
            let nodeItem = instantiate(this.subTabsCloneItem);
            nodeItem.getComponent(Button).clickEvents[0].customEventData = item;
            nodeItem.getChildByName('text').getComponent(Label).string = item;
            let activeStatusNode = nodeItem.getChildByName('active');
            activeStatusNode.getChildByName('text').getComponent(Label).string = item;
            if(index == 0){
                activeStatusNode.active = true;
                this._currentSubTab = item;
            }else{
                activeStatusNode.active = false;
            }
            nodeItem.active = true;
            this.subTabs.addChild(nodeItem);
        });
        // this.subTabs.getComponent(Widget).updateAlignment();
    }

    /** 处理q&a展示内容 */
    dealQA() {
        this.questionText.string = this._configData[this._currentTab] && this._configData[this._currentTab][this._currentSubTab] ? this._configData[this._currentTab][this._currentSubTab]["question"] : '-';
        this.answerText.string = this._configData[this._currentTab] && this._configData[this._currentTab][this._currentSubTab] ? this._configData[this._currentTab][this._currentSubTab]["way"] : '-';
        this.scorllView.scrollToTop(0);
    }

    /** 点击一级tab按钮 */
    onClickTabItem(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        if(this._currentTab == custom){
            return;
        }
        this.tabs.children.forEach(item => {
            if(item.getChildByName('text').getComponent(Label).string == custom){
                item.getChildByName('active').active = true;
            }else{
                item.getChildByName('active').active = false;
            }
        })
        this._currentTab = custom;
        // 二级tab数据
        let subTabsArr = Object.keys(this._configData[this._currentTab]) || [];
        this._currentSubTab = subTabsArr[0];
        // 更新二级tab
        this.dealSubTab(subTabsArr);
        this.dealQA();
    };

    /** 点击二级tab按钮 */
    onClickSubTabItem(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        if(this._currentSubTab == custom){
            return;
        }
        this.subTabs.children.forEach(item => {
            if(item.getChildByName('text').getComponent(Label).string == custom){
                item.getChildByName('active').active = true;
            }else{
                item.getChildByName('active').active = false;
            }
        })
        this._currentSubTab = custom;
        this.dealQA();
    };

    
    /** 点击联系客服 */
    onClickCustomer(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        AppControler.getInstance().reportClickEvent("customer_care_4");
        if (Platform.isWXPlatform()) {
            Platform.openCustomerServiceConversation();
        } else {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "点击了联系客服" });
        }
    };

    
    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };
}