
import { Button, EventTouch, instantiate, Node, _decorator } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { GCache } from '../../base/cache/GCache';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';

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

    @property({ tooltip: "克隆节点", type: Node })
    cloneItem: Node = null!;

    private _dataList = null;


    onLoad() {
        
        this.initView();
    };

    initView() {
        let listData = GCache.SquareData.getData() || [];
        listData.forEach(item => {
            if(item['module_id'] == 1){
                this.content.destroyAllChildren();
                this._dataList = item['list'];
                this._dataList.forEach((_item, _index) => {
                    let cloneItem = instantiate(this.cloneItem);
                    cloneItem.getComponent(SpriteLoad).setRemoteUrl(_item.img);
                    cloneItem.getComponent(Button).clickEvents[0].customEventData = _index;
                    cloneItem.active = true;
                    this.content.addChild(cloneItem);
                })
            }
        });
    }

    onClickItem(event: EventTouch, custom: string){
        let game = this._dataList[custom]
        if(!game || !game.link){
            AppControler.getInstance().showToast(GameTxt.navigate_to_mini_program_error);
            return;
        }
        if(Platform.isWindows()){
            AppControler.getInstance().showToast("跳转：" + game.name);
            return;
        }
        Platform.navigateToMiniProgram({
            shortLink: game['link'],
            envVersion: 'release',
            success(res) {
                console.log("跳转小程序成功！",res);
            },
            fail(res) {
                console.log("跳转小程序失败！",res);
            },
            complete(res) {
                console.log("跳转小程序结束回调！",res);
            } 
        })
    }

    OnClickClose(){
        this.node.destroy()
    }

    onDestroy() {

    };
}

