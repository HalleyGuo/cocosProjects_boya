/**
 * Name = ExchangeHelpCtr
 * URL = db://assets/package/hall/modules/exchange/ExchangeHelpCtr.ts
 * Time = Wed May 08 2024 16:02:24 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, instantiate, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { GConstants } from '../../../base/config/GameConstant';
import { JumpHelper } from '../../../base/framework/manager/JumpHelper';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ExchangeHelpCtr')
@menu('prefab/exchange/ExchangeHelpCtr')
export class ExchangeHelpCtr extends BaseComponent {
    @property({ tooltip: "tips", type: Label })
    private tips: Label | null = null;
    @property({ tooltip: "列表容器", type: Node })
    private content: Node | null = null;
    @property({ tooltip: "列表item", type: Node })
    private item: Node | null = null;
    @property({ tooltip: "帮助tips", type: Node })
    private helpTips: Node | null = null;
    @property({ tooltip: "帮助tips内容", type: Label })
    private helpTipsContent: Label | null = null;

    private _helpInfo: any;
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };


    start() {
        this.initView();
    };

    /** 初始化界面 */
    initView() {
        this._helpInfo = GCache.ExchangeShop.getHelpInfo(); 
        for(let i = 0, len = this._helpInfo["caption"].length; i < len; i++){
            if(this._helpInfo["caption"][i] && !Utils.string_isEmpty(this._helpInfo["caption"][i]["content"])){
                let item = instantiate(this.item);
                this.content.addChild(item);
                item.active = true;
                this._updateItem(item, this._helpInfo["caption"][i]);
            }
        }
        this._initTips();
    };
    
    _updateItem(node:Node, data){
        let desc = node.getChildByName("desc").getComponent(Label);
        let topNode = node.getChildByName("topNode")
        let title = topNode.getChildByName("title").getComponent(Label);
        let btn = topNode.getChildByName("btn").getComponent(Button)
        title.string = data["title"];
        desc.string = data["content"];
        btn.clickEvents[0].customEventData = JSON.stringify(data["jumpCode"]);
    }

    /**帮助文案 */
    _initTips(){
        this.tips.string = `有${GCache.User.getUserMoneyByID(GConstants.PropertyType.DIAMOND)}兑换券在12月31日过期`
    }
    
    /** 更新界面 */
    updateView() {
    };

    // 过期时间提示
    _updateTips(str: string) {
        this.tips.string = str;
    }
    
    // 过期帮助说明
    _updateHelpTips(str: string) {
        this.helpTipsContent.string = str;
    }

    /** 点击跳转按钮 */
    onClickJump(event: EventTouch, custom: string) {
        AppControler.getInstance().reportClickEvent("activity_12")
        let data = JSON.parse(custom) 
        if(data){
            JumpHelper.getInstance().jumpToViewByCode(JSON.stringify(data))
        }
    };

    /** 点击提示按钮 */
    onClickHelp(event: EventTouch, custom: string) {
        let str = GCache.ExchangeShop.getHelpInfo()["capdescribe"];
        this.helpTipsContent.string = str;
        this.helpTips.active = true;
    };

    onClickCloseHelp(event: EventTouch, custom: string) {
        this.helpTips.active = false;
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };
}