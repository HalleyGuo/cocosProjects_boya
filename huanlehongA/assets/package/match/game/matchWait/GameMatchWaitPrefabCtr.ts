/**
 * Name = GameMatchWaitPrefabCtr
 * URL = db://assets/package/match/game/matchWait/GameMatchWaitPrefabCtr.ts
 * Time = Thu Apr 18 2024 11:18:52 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Layout, Node, Prefab, RichText, Sprite, SpriteFrame, UITransform, _decorator, instantiate } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GameRes } from '../../../base/config/GameRes';
import { inf_MatchRoundInfo } from '../../../base/framework/InterfaceDefines';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { nodeHeadPrefabCtr } from '../../../base/framework/vc/nodeHeadPrefabCtr';
import { GameMatchWaitStagePrefabCtr, GameMatchWaitStageViewData } from './GameMatchWaitStagePrefabCtr';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameMatchWaitPrefabCtr')
@menu('prefab/match/game/GameMatchWaitPrefabCtr')
export class GameMatchWaitPrefabCtr extends BaseComponent {
    /** 标题 */
    @property({ tooltip: "标题", type: Sprite })
    private spriteTitle: Sprite | null = null;
    /** 标题图片资源 */
    @property({ tooltip: "标题图片资源", type: SpriteFrame })
    private spriteFrameTitleWait: SpriteFrame | null = null;
    @property({ tooltip: "标题图片资源", type: SpriteFrame })
    private spriteFrameTitleWin: SpriteFrame | null = null;

    /** 提示 */
    @property({ tooltip: "提示", type: RichText })
    private richTextTips: RichText | null = null;

    /** 阶段节点 */
    @property({ tooltip: "阶段节点", type: Node })
    private stageView: Node | null = null;

    /** 阶段预制体 */
    @property({ tooltip: "阶段预制体", type: Prefab })
    private stageItemPrefab: Prefab | null = null;

    /** 排名 */
    @property({ tooltip: "排名", type: Label })
    private labelRank: Label | null = null;

    /** 头像节点 */
    @property({ tooltip: "头像节点", type: Node })
    private headView: Node | null = null;

    /** 奖杯节点 */
    @property({ tooltip: "奖杯节点", type: Node })
    private iconView: Node | null = null;

    /** 用户头像 */
    @property({ tooltip: "用户头像", type: nodeHeadPrefabCtr })
    private headNode: nodeHeadPrefabCtr = null!;


    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {

    };

    /** 更新界面 */
    updateView() {
        let data = GCache.MatchData.getMatchRound();
        if (Utils.isNull(data)) {
            return;
        }

        this.updateViewTips(data);
        this.updateViewUserHead(data);
        this.updateViewStage(data);
    };

    updateViewTitle(promotion: boolean) {
        if (promotion) {
            this.spriteTitle.spriteFrame = this.spriteFrameTitleWin;
        } else {
            this.spriteTitle.spriteFrame = this.spriteFrameTitleWait;
        }
    }

    updateViewTips(data: inf_MatchRoundInfo) {
        let str = Utils.string_format("<color=#FFF6C8>仅剩</color><color=#5FFF76>{0}</color><color=#FFF6C8>桌仍在比赛，下一阶段比赛马上开始</color>", data.notFinishTable);
        this.richTextTips.string = str;
    }

    /** 更新用户头像 */
    updateViewUserHead(data: inf_MatchRoundInfo) {
        let sex = GCache.User.getUserSex();
        let avatar = GCache.User.getUserHeadArray()['s']
        
        if(Utils.string_isEmpty(avatar)){
            // 使用本地图片
            this.headNode.updateHeadIcon({
                type: 0, // 本地图片
                bundle: sex == 2 ? GameRes.Picture_UserBigHead_girl.bundle : GameRes.Picture_UserBigHead_boy.bundle,
                path: sex == 2 ? GameRes.Picture_UserBigHead_girl.path : GameRes.Picture_UserBigHead_boy.path
            })
        } else {
            // 使用网络图片
            this.headNode.updateHeadIcon({
                type: 1, // 远程图片
                url: avatar,
            }); // 更新头像
        }
    }

    updateViewStage(roundData: inf_MatchRoundInfo) {
        let stateData = GCache.MatchData.getMatchStage();
        if (Utils.isNull(stateData)) {
            return;
        }

        this.stageView.destroyAllChildren();

        let roundIndex = roundData.roundIndex;
        let stageInfo: GameMatchWaitStageViewData[] = [];

        // 开赛人数
        let itemStart: GameMatchWaitStageViewData = {
            playerNum: roundData.playerNum,
            promotionNum: roundData.playerNum,
            finish: true,
        }
        stageInfo.push(itemStart);

        // 打立人数
        if (stateData.daliInfo.weedoutNum > 0 && stateData.daliInfo.promotionNum > 0) {
            let itemDali: GameMatchWaitStageViewData = {
                playerNum: stageInfo[stageInfo.length - 1].promotionNum,
                promotionNum: stateData.daliInfo.promotionNum,
                finish: roundData.stage > 1,
            }
            stageInfo.push(itemDali);
        }

        // 定局人数
        roundData.roundInfo.forEach((value, index) => {
            let light = false;
            if (roundData.stage != 1) {
                light = roundIndex > index
            }
            let item: GameMatchWaitStageViewData = {
                playerNum: stageInfo[stageInfo.length - 1].promotionNum,
                promotionNum: value.number,
                finish: light,
            }
            stageInfo.push(item);
        })

        stageInfo = stageInfo.reverse();

        this.print("比赛等待 stageInfo:", stageInfo)

        let roundIndexCurrent = 0;
        stageInfo.forEach((value, index ,array) => {
            let item = instantiate(this.stageItemPrefab);
            let itemCtr = item.getComponent(GameMatchWaitStagePrefabCtr);
            itemCtr.setData(value, index, array);
            this.stageView.addChild(item);

            this.print("比赛等待 index:", index, value)
            if (!value.finish) {
                roundIndexCurrent = index;
            }
        })

        this.print("比赛等待 roundIndexCurrent:", roundIndexCurrent)
        let playerNum = stageInfo[roundIndexCurrent].playerNum;
        let promotionNum = stageInfo[roundIndexCurrent].promotionNum;
        let promotion = (roundData.rank + 4 * roundData.notFinishTable) <= promotionNum;

        this.print("比赛等待 promotion:", promotion)
        
        if (promotion) {
            let dataItem = stageInfo[roundIndexCurrent];
            dataItem.finish = true;
            this.stageView.children[roundIndexCurrent].getComponent(GameMatchWaitStagePrefabCtr).setData(dataItem, roundIndexCurrent, stageInfo);
            
            this.updateViewTitle(promotion)
            this.updateViewRank(roundData, playerNum, promotionNum);
            this.updateViewRankPos(roundIndexCurrent)
        } else {
            this.updateViewTitle(promotion)
            this.updateViewRank(roundData, playerNum, promotionNum);
            this.updateViewRankPos(roundIndexCurrent+1)
        }
    }
    
    updateViewRank(data: inf_MatchRoundInfo, playerNum: number, promotionNum: number) {
        this.labelRank.string = Utils.string_format("{0}/{1}", data.rank, playerNum);
    };

    updateViewRankPos(lightIndex: number) {
        this.stageView.getComponent(Layout).updateLayout();
        
        let child = this.stageView.children[0];
        let height = child.getComponent(UITransform).height;
        let pos = child.getPosition()
        this.iconView.setPosition(pos.x - 25, pos.y + height + 5, pos.z);

        let childLight = this.stageView.children[lightIndex];
        if (childLight) {
            let heightLight = childLight.getComponent(UITransform).height;
            let posLight = childLight.getPosition()
            this.headView.setPosition(posLight.x - 25, posLight.y + heightLight + 5, posLight.z);
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
    };

    /** 销毁 */
    onDestroy() {

    };
}