/**
 * Name = rankChallengeRankItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallRankChallengeRankItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, instantiate, Label, Node, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../base/framework/manager/EventManager';
const { ccclass, property, menu } = _decorator;
 
@ccclass('rankChallengeRankItemPrefabCtr')
@menu('prefab/hall/modules/rankChallengeRankItemPrefabCtr')
export class rankChallengeRankItemPrefabCtr extends TableCell {

    @property({ tooltip: "排名icon", type: SpriteLoad })
    private rankSortIcon: SpriteLoad | null = null;

    @property({ tooltip: "排名文本icon", type: SpriteLoad })
    private rankSortTextIcon: SpriteLoad | null = null;

    @property({ tooltip: "奖励列表", type: Node })
    private rewardList: Node | null = null;

    @property({ tooltip: "奖励滚动列表", type: Node })
    private rewardScrollList: Node | null = null;

    @property({ tooltip: "奖励滚动内容节点", type: Node })
    private rewardScrollListContent: Node | null = null;

    @property({ tooltip: "克隆节点", type: Node })
    private cloneItem: Node | null = null;

    @property({ tooltip: "历史最高段位", type: Node })
    private historyRank: Node | null = null;

    @property({ tooltip: "当前段位", type: Node })
    private currentRank: Node | null = null;

    _data = null;

    onLoad() {
        
    };

    updateData(data : any) {
        this._data = data;
        // 渲染段位节点
        let iconRes = GCache.LadderData.getLadderRankIconByLevel(data.level || 0);
        let iconTextRes = GCache.LadderData.getLadderRankTxtByLevel(data.level || 0);
        this.rankSortIcon.setLocalLoad(iconRes.bundle, iconRes.path);
        this.rankSortTextIcon.setLocalLoad(iconTextRes.bundle, iconTextRes.path);

        // 渲染奖励内容
        if(data?.awards?.length > 4){
            this.rewardScrollList.active = true;
            this.rewardScrollListContent.removeAllChildren();
            this.rewardList.active = false;
            this.rewardScrollList.getComponent(Button).clickEvents[0].customEventData = data.level;
            for (let i = 0; i < data?.awards.length; i++) {
                let item = instantiate(this.cloneItem);
                let spriteLoad = item.getChildByName('icon').getComponent(SpriteLoad);
                let icon = GCache.PropsConf.getPropIconUrlByID(data.awards[i].type || 0);
                spriteLoad.setRemoteUrl(icon);
                item.getChildByName('num').getComponent(Label).string = this.setScoreFormat(data.awards[i].num);
                item.active = true;
                this.rewardScrollListContent.addChild(item);
                let select = item.getChildByName('select');
                let mark = item.getChildByName('mark');
                if(data.status == 1){
                    // 可领取
                    select.active = true;
                    mark.active = false;
                }else if(data.status == 2){
                    // 已领取
                    select.active = false;
                    mark.active = true;
                }else{
                    select.active = false;
                    mark.active = false;
                }
            }
        }else{
            this.rewardScrollList.active = false;
            this.rewardList.active = true;
            this.rewardList.children.forEach((node) => {
                node.active = false;
            });
            this.rewardList.getComponent(Button).clickEvents[0].customEventData = data.level;
            for (let i = 0; i < data?.awards?.length; i++) {
                let item = this.rewardList.getChildByName('item_'+(i+1));
                let spriteLoad = item.getChildByName('icon').getComponent(SpriteLoad);
                let icon = GCache.PropsConf.getPropIconUrlByID(data.awards[i].type || 0);
                spriteLoad.setRemoteUrl(icon);
                item.getChildByName('num').getComponent(Label).string = this.setScoreFormat(data.awards[i].num);
                let select = item.getChildByName('select');
                let mark = item.getChildByName('mark');
                if(data.status == 1){
                    // 可领取
                    select.active = true;
                    mark.active = false;
                }else if(data.status == 2){
                    // 已领取
                    select.active = false;
                    mark.active = true;
                }else{
                    select.active = false;
                    mark.active = false;
                }
                item.active = true;
            }
        }

        // 渲染上赛季最高段位
        let lastRankSocre = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LastLadderScore) || 0;
        if(lastRankSocre > 0){
            let lastConfig = GCache.LadderData.getLadderConfig(lastRankSocre);
            let lastLevel = lastConfig?.level || 0;
            this.historyRank.active = data.level == lastLevel;
        }
        
        // 渲染当前段位
        let currentRankSocre = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LadderScore) || 0;
        let config = GCache.LadderData.getLadderConfig(currentRankSocre);
        let currentLevel = config?.level || 0;
        this.currentRank.active = data.level == currentLevel;
    };

    // 设置数量格式,保留一位小数
    setScoreFormat(score: number, showUnit: boolean=true) {
        let text = '0';
        if(score > 10000){
            let a = Math.floor(score / 10000);
            let b = Math.floor((score % 10000) / Math.pow(10, 3));
            if (score % 10000 == 0) {
                text = showUnit ? `${a}万` : `${a}`
            } else {
                if(b == 0){
                    text = showUnit ? `${a}万` : `${a}`
                }else{
                    text = showUnit ? `${a}.${b}万` : `${a}.${b}`
                }
            }
        }else{
            text = String(score);
        }
        return text;
    }

    onClickGetReward(event, cursom){
        if(this._data.status == 1){
            let param = {
                segment: this._data.segment,
                game_id: ClientInfo.CurrentGameID
            }
            EventManager.dispatch(AppEvent.NET_REQ_RANK_REWARD, param);
        }
    }
}