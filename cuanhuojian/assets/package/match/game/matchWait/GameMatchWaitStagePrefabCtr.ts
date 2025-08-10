/**
 * Name = GameMatchWaitStagePrefabCtr
 * URL = db://assets/package/match/game/matchWait/GameMatchWaitStagePrefabCtr.ts
 * Time = Mon Apr 22 2024 18:50:38 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, Node, UITransform, _decorator } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;
@ccclass('GameMatchWaitStagePrefabCtr')
@menu('prefab/match/game/GameMatchWaitStagePrefabCtr')

export class GameMatchWaitStagePrefabCtr extends BaseComponent {
    /** 阶段台阶 */
    @property({ tooltip: "阶段台阶", type: Node })
    private stageItem: Node | null = null;

    /** 文字 */
    @property({ tooltip: "文字", type: Label })
    private labelText: Label | null = null;

    /** 背景 */
    @property({ tooltip: "背景", type: Node })
    private nodeBg: Node | null = null;

    /** 点纹理 */
    @property({ tooltip: "点纹理", type: Node })
    private nodePointLeft: Node | null = null;
    @property({ tooltip: "点纹理", type: Node })
    private nodePointRight: Node | null = null;

    /** 星纹理 */
    @property({ tooltip: "星纹理", type: Node })
    private nodeStarLeft: Node | null = null;
    @property({ tooltip: "星纹理", type: Node })
    private nodeStarRight: Node | null = null;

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

    /** 更新数据 */
    setData(data: GameMatchWaitStageViewData, index: number, dataList: GameMatchWaitStageViewData[]) {
        if (index == 0) {
            this.labelText.string = Utils.string_format("{0}人夺冠", data.promotionNum);
        } else if (index == dataList.length - 1) {
            this.labelText.string = Utils.string_format("{0}人开赛", data.playerNum);
        } else {
            this.labelText.string = Utils.string_format("{0}人晋级", data.promotionNum);
        }

        let light = data.finish;
        this.setLight(this.nodeBg, light);
        this.setLight(this.nodePointLeft, light);
        this.setLight(this.nodePointRight, light);
        this.setLight(this.nodeStarLeft, light);
        this.setLight(this.nodeStarRight, light);

        let rate = (dataList.length - 1 - index) / (dataList.length - 1);
        let heightEnd = 308;
        let heightStart = heightEnd / dataList.length;
        let height = heightStart + (heightEnd - heightStart) * rate;
        this.node.getComponent(UITransform).height = height;

        let scaleEnd = 1;
        let scaleStart = 0.5;
        let scale = scaleStart + (scaleEnd - scaleStart) * rate;
        this.nodePointLeft.setScale(scale, scale, scale);
        this.nodePointRight.setScale(scale, scale, scale);
        this.nodeStarLeft.setScale(scale, scale, scale);
        this.nodeStarRight.setScale(scale, scale, scale);
    };

    setLight(node: Node, isLight: boolean) {
        if (node) {
            let gray = node.getChildByName("gray");
            if (gray) {
                gray.active = !isLight;
            }

            let light = node.getChildByName("light");
            if (light) {
                light.active = isLight;
            }
        }
    }

    /** 销毁 */
    onDestroy() {

    };
}

export interface GameMatchWaitStageViewData {
    playerNum: number,
    promotionNum: number,
    finish: boolean,
}