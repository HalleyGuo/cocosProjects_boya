/**
 * Name = rankChallengeLevelItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallRankChallengeLevelItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { instantiate, Label, Node, _decorator } from 'cc';
import { GCache } from '../../base/cache/GCache';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
const { ccclass, property, menu } = _decorator;
 
@ccclass('rankChallengeLevelItemPrefabCtr')
@menu('prefab/hall/modules/rankChallengeLevelItemPrefabCtr')
export class rankChallengeLevelItemPrefabCtr extends TableCell {

    @property({ tooltip: "排名文本", type: Label })
    private rankSortNum: Label | null = null;

    @property({ tooltip: "排名icon", type: Node })
    private rankSortIcon: Node | null = null;


    @property({ tooltip: "奖励列表", type: Node })
    private rewardList: Node | null = null;

    @property({ tooltip: "奖励滚动列表", type: Node })
    private rewardScrollList: Node | null = null;

    @property({ tooltip: "奖励滚动内容节点", type: Node })
    private rewardScrollListContent: Node | null = null;

    @property({ tooltip: "克隆节点", type: Node })
    private cloneItem: Node | null = null;

    onLoad() {
        
    };

    updateData(data : any) {
        // 渲染段位节点
        if(data.rank >0 && data.rank < 4){
            this.rankSortNum.node.active = false;
            this.rankSortIcon.children.forEach((item: Node, index: number) => {
                item.active = (index + 1) == data.rank;
            })
            this.rankSortIcon.active = true;
        }else{
            this.rankSortNum.string = data.rank.toString();
            this.rankSortNum.node.active = true;
            this.rankSortIcon.active = false;
        }

        // 渲染奖励内容
        if(data?.awards?.length > 4){
            this.rewardScrollList.active = true;
            this.rewardScrollListContent.removeAllChildren();
            this.rewardList.active = false;
            for (let i = 0; i < data?.awards.length; i++) {
                let item = instantiate(this.cloneItem);
                let spriteLoad = item.getChildByName('icon').getComponent(SpriteLoad);
                let icon = GCache.PropsConf.getPropIconUrlByID(data.awards[i].type || 0);
                spriteLoad.setRemoteUrl(icon);
                item.getChildByName('num').getComponent(Label).string = this.setScoreFormat(data.awards[i].num);
                item.active = true;
                this.rewardScrollListContent.addChild(item);
            }
        }else{
            this.rewardScrollList.active = false;
            this.rewardList.active = true;
            this.rewardList.children.forEach((node) => {
                node.active = false;
            });
            for (let i = 0; i < data?.awards?.length; i++) {
                let item = this.rewardList.getChildByName('item_'+(i+1));
                let spriteLoad = item.getChildByName('icon').getComponent(SpriteLoad);
                let icon = GCache.PropsConf.getPropIconUrlByID(data.awards[i].type || 0);
                spriteLoad.setRemoteUrl(icon);
                item.getChildByName('num').getComponent(Label).string = this.setScoreFormat(data.awards[i].num);
                item.active = true;
            }
        }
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
}