
import { _decorator, EventTouch, Node } from 'cc';
import { GCache } from '../../base/cache/GCache';
import ListView from '../../base/framework/gui/tableView/ListView';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = moreGamePrefabCtr
 */

@ccclass('moreGamePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/moreGamePrefabCtr')


export class moreGamePrefabCtr extends BaseComponent {

    @property({ tooltip: "列表节点", type: Node })
    content: Node = null!;
    @property({ tooltip: "tabMj", type: Node })
    private tabMj: Node | null = null;
    @property({ tooltip: "tabPk", type: Node })
    private tabPk: Node | null = null;
    @property({ tooltip: "麻将游戏列表容器", type: ListView })
    private contentMj: ListView | null = null;
    @property({ tooltip: "扑克游戏列表容器", type: ListView })
    private contentPk: ListView | null = null;

    private _dataList = null;
    /**当前显示tab */
    private _currentTab = 1;


    onLoad() {
        
        this.initView();
    };

    initView() {
        let listData = GCache.SquareData.getData() || [];
        listData.forEach(item => {
            if(item['module_id'] == 1){
                this._dataList = item['list'];
                let mj = [], pk = [];
                this._dataList.forEach((_item) => {
                    if(_item?.cate == 1){
                        mj.push(_item)
                    }else if(_item?.cate == 2){
                        pk.push(_item)
                    }
                })
                this.contentMj.setData(mj);
                this.contentPk.setData(pk);
            }
        });
    }

    /** 点击tab */
    onClickTab(event: EventTouch, custom: string) {
        this._currentTab = parseInt(custom);
        if(this._currentTab == 1){
            this.tabMj.active = true;
            this.tabPk.active = false;
            this.contentMj.node.active = true;
            this.contentPk.node.active = false;
        }else{
            this.tabMj.active = false;
            this.tabPk.active = true;
            this.contentMj.node.active = false;
            this.contentPk.node.active = true;
        }
    };

    OnClickClose(){
        this.node.destroy()
    }

    onDestroy() {

    };
}

