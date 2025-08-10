
import { Node, ScrollView, Widget, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';

const { ccclass, property } = _decorator;

/**
 * Name = gameRuleDialogPrefabCtr
 * URL = db://assets/package/login/scripts/gameRuleDialogPrefabCtr.ts
 * Time = Thu Aug 04 2022 17:12:23 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 * 用户协议和隐私政策
 */

@ccclass('gameRuleDialogPrefabCtr')
export class gameRuleDialogPrefabCtr extends BaseComponent {
    //滚动条容器
    @property({ tooltip: "滚动条容器", type: Node })
    scrollowContent: Node = null!;
    
    @property({ tooltip: "规则内容节点", type: Node })
    ruleContent: Node = null!;

    @property({ tooltip: "规则tab", type: Node })
    ruleTab: Node = null!;

    @property({ tooltip: "段位内容节点", type: Node })
    rankContent: Node = null!;

    @property({ tooltip: "段位tab", type: Node })
    rankTab: Node = null!;

    @property({ tooltip: "规则节点列表", type: [Node] })
    roleNodeList: Node[] = [];
    @property({ tooltip: "段位节点列表", type: [Node] })
    rankNodeList: Node[] = [];

    private _roleIndexForGameId = {
        1802: 0,
        203: 1
    }

    //内容列表
    private _contentList: Node[] = null;

    //当前选择tab
    private _curSeletedTab: number = 0;
    
    private _key = null;
    
    private _gameId = null;
    
    onLoad() {
        this.initData();
        this.initView();
        this.updateView();
    };
    start() {
        
    }

    initData() {
        let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let param = comp.getParams()
			if (param) {
				this._key = param["key"];
				this._gameId = param["game_id"];
			}
		}
        let safeTop = Platform.getSafeTopDisc(5);
		if(safeTop){
            let bgWidget = this.node.getChildByName('bg').getComponent(Widget);
            bgWidget.top = safeTop;
            bgWidget.updateAlignment();
        }

        // this.roleNodeList[this._roleIndexForGameId[this._gameId]].active = true;
        this.ruleContent = this.roleNodeList[this._roleIndexForGameId[this._gameId]];
        
        this.rankContent = this.rankNodeList[this._roleIndexForGameId[this._gameId]];

        this.ruleContent.active = true;
    }

    initView() {
        this._contentList = [this.ruleContent, this.rankContent];

        if(this._key){
            this._curSeletedTab = this._key;
        }

        // 切换地区会更换图片，修改sizemode适配图片大小
        this.rankContent.getComponent(SpriteLoad).setAutoFitSize(787, 0);
        this.ruleContent.getComponent(SpriteLoad).setAutoFitSize(787, 0);
    }

    /** 更新界面 */
    updateView() {
        this._contentList.forEach((value, index, array) => {
            value.active = (index == this._curSeletedTab);
        });
        
        this.ruleTab.getChildByName('active').active = (this._curSeletedTab == 0);
        this.rankTab.getChildByName('active').active = (this._curSeletedTab == 1);

        this.scrollowContent.getComponent(ScrollView).scrollToTop(0.01, false);
    }

    onClickItem(event: Event, custom: string) {
        this._curSeletedTab = Utils.number_valueOf(custom, 0)
        this.updateView();
    }

    //点击了取消/关闭
    onClickCancel() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    }

    //销毁
    onDestroy() {

    };

}

