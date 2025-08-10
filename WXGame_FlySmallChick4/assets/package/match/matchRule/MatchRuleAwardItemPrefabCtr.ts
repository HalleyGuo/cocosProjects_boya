/**
 * Name = MatchRuleAwardItemPrefabCtr
 * URL = db://assets/package/match/matchRule/MatchRuleAwardItemPrefabCtr.ts
 * Time = Tue Apr 09 2024 15:24:24 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, Sprite, SpriteFrame, _decorator } from 'cc';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { inf_MatchDetailDataAward } from '../../base/framework/InterfaceDefines';
const { ccclass, property, menu } = _decorator;
 
@ccclass('MatchRuleAwardItemPrefabCtr')
@menu('prefab/match/matchRule/MatchRuleAwardItemPrefabCtr')
export class MatchRuleAwardItemPrefabCtr extends TableCell {
    /** 排名图片 */
    @property({ tooltip: "排名图片", type: Sprite })
    private spriteRank: Sprite | null = null;

    /** 排名文字 */
    @property({ tooltip: "排名文字", type: Label })
    private labelRank: Label | null = null;

    /** 奖励文字 */
    @property({ tooltip: "奖励文字", type: Label })
    private labelAward: Label | null = null;

    /** 冠军图片 */
    @property({ tooltip: "冠军图片", type: SpriteFrame })
    private spriteFrameRank1: SpriteFrame | null = null;

    /** 亚军图片 */
    @property({ tooltip: "亚军图片", type: SpriteFrame })
    private spriteFrameRank2: SpriteFrame | null = null;

    /** 季军图片 */
    @property({ tooltip: "季军图片", type: SpriteFrame })
    private spriteFrameRank3: SpriteFrame | null = null;
    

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

    updateData(data: inf_MatchDetailDataAward, allData: inf_MatchDetailDataAward[]){
        this._data = data;

        this.labelAward.string = data.desc;

        if (data.sort == 1) {
            this.labelRank.node.active = false;
            this.spriteRank.node.active = true;
            this.spriteRank.spriteFrame = this.spriteFrameRank1;
        } else if (data.sort == 2) {
            this.labelRank.node.active = false;
            this.spriteRank.node.active = true;
            this.spriteRank.spriteFrame = this.spriteFrameRank2;
        } else if (data.sort == 3) {
            this.labelRank.node.active = false;
            this.spriteRank.node.active = true;
            this.spriteRank.spriteFrame = this.spriteFrameRank3;
        } else {
            this.labelRank.node.active = true;
            this.spriteRank.node.active = false;
            this.labelRank.string = data.rank;
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}