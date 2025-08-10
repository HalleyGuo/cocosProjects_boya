/**
 * Name = GameMatchSettleAwardItemPrefabCtr
 * URL = db://assets/package/match/game/matchOver/GameMatchSettleAwardItemPrefabCtr.ts
 * Time = Thu Apr 25 2024 10:35:02 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, _decorator } from 'cc';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { inf_MatchDetailDataAwardItem } from '../../../base/framework/InterfaceDefines';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameMatchSettleAwardItemPrefabCtr')
@menu('prefab/match/game/GameMatchSettleAwardItemPrefabCtr')
export class GameMatchSettleAwardItemPrefabCtr extends BaseComponent {
    /** 名称 */
    @property({ tooltip: "名称", type: Label })
    private labelName: Label | null = null;

    /** 图片 */
    @property({ tooltip: "图片", type: SpriteLoad })
    private spriteIcon: SpriteLoad | null = null;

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
    updateView() {

    };

    setData(data: inf_MatchDetailDataAwardItem, index: number, dataList: inf_MatchDetailDataAwardItem[]) {
        this.spriteIcon.setRemoteUrl(data.icon);
        this.labelName.string = data.desc;
        
    };

    /** 销毁 */
    onDestroy() {

    };
}