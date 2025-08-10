/**
 * Name = ddzGamePriveteInfoCtr
 * URL = db://assets/package/subGame/ddz/gameScripts/scripts/ddzGamePriveteInfoCtr.ts
 * Time = Tue Dec 12 2023 14:46:54 GMT+0800 (中国标准时间)
 * Author = beginner_fy
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('ddzGamePriveteInfoCtr')
@menu('prefab/ddz/ddzGamePriveteInfoCtr')
export class ddzGamePriveteInfoCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "标题", type: Node })
    private title: Node | null = null;

    @property({ tooltip: "玩法说明", type: Node })
    private info: Node | null = null;
    @property({ tooltip: "规则描述", type: Node })
    
    private desc: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {

    };


    start() {

    };

    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView(data) {
        this.title.getComponent(Label).string = data.title;

        let roomData = GCache.PrivateData.getPrivateRoomData();
        if (Utils.isNull(roomData)) {
            this.node.active = false;
            return;
        }
        
        let config = GCache.PrivateData.getPrivateRoomConfigByGameId(roomData.gameId);
        if (Utils.isNull(config)) {
            this.node.active = false;
            return;
        }

        let gameInfoList = GCache.PrivateData.getPrivateRoomGameInfo(roomData.gameId, config, roomData.param)
        if (!Utils.table_isEmpty(gameInfoList)) {
            if(gameInfoList.length >= 2){
                let temp = gameInfoList.slice(0, 1);
                let info_str = temp[0]["itemName"] + "："+  temp[0]["itemStr"];
                temp = gameInfoList.slice(1, 2);
                info_str = info_str + "\n" + temp[0]["itemName"] + "："+  temp[0]["itemStr"];
                this.info.getComponent(Label).string = info_str
                gameInfoList = gameInfoList.slice(3, gameInfoList.length);
            }
            
            let desc_str = ""
            gameInfoList.forEach((value, index, array) => {
                desc_str = (desc_str == "" ? "" : desc_str + "，") + value["itemStr"]          
            })
            this.desc.getComponent(Label).string = desc_str;
        }
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {

    };

    /** 销毁 */
    onDestroy() {

    };
}