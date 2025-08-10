/**
 * Name = moreGameItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallmoreGameItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, _decorator } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
const { ccclass, property, menu } = _decorator;
 
@ccclass('moreGameItemPrefabCtr')
@menu('prefab/hall/modules/moreGameItemPrefabCtr')
export class moreGameItemPrefabCtr extends TableCell {

    @property({ tooltip: "文本", type: Label })
    private text: Label | null = null;


    // 定义需要监听的事件
    event_defents = {
        
    }

    _data: any = null;

    onLoad() {
        
    };

    updateData(data : any) {
        this._data = data;
        this.text.string = data?.name || '';
    };

    /**点击跳转其它小游戏 */
    onClickJumpGame(event: EventTouch, custom: string){
        if(!this._data || !this._data.link){
            AppControler.getInstance().showToast(GameTxt.navigate_to_mini_program_error);
            return;
        }
        if(Platform.isWindows()){
            AppControler.getInstance().showToast("跳转：" + this._data.name);
            return;
        }
        Platform.navigateToMiniProgram({
            shortLink: this._data['link'],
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

}