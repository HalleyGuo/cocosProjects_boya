/**
 * Name = privilegeItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallprivilegeItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, Node, _decorator } from 'cc';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
const { ccclass, property, menu } = _decorator;
 
@ccclass('privilegeItemPrefabCtr')
@menu('prefab/hall/privilegeItemPrefabCtr')
export class privilegeItemPrefabCtr extends TableCell {

    @property({ tooltip: "特权文本", type: Label })
    private text: Label | null = null;

    @property({ tooltip: "新增icon", type: Node })
    private newIcon: Node | null = null;

    @property({ tooltip: "增加内容", type: Node })
    private addNode: Node | null = null;

    @property({ tooltip: "上一级加成文本", type: Label })
    private preText: Label | null = null;

    @property({ tooltip: "加成数量文本", type: Label })
    private addText: Label | null = null;


    private _type = {
        'luckylottery': '每日免费转盘次数',
        'sign': '每日签到奖励加成',
        'laddergradescore': '天梯段位积分加成',
        'laddergradeprotect': '每日段位保护次数',
        'recharge': '商城充值加赠比例',
        'bankruptpack': '破产补助加成'
    }

    private _bonusType = {
        'luckylottery': 'x次',
        'sign': 'x%',
        'laddergradescore': 'x%',
        'laddergradeprotect': 'x次',
        'recharge': 'x%',
        'bankruptpack': 'x%'
    }

    _data: any = null;

    onLoad() {
        
    };

    updateData(data : any) {
        if(this._type[data.type]){
            this.text.string = this._type[data.type];
            this.newIcon.active = data?.isNew;
            this.addNode.active = data?.isIncrease;
            if(data?.isIncrease){
                this.preText.string = this._bonusType[data.type].replace('x', data.num - data?.increaseNum);
                this.addText.string = this._bonusType[data.type].replace('x', data.num);
            }else{
                this.preText.string = this._bonusType[data.type].replace('x', data.num);
            }
        }
    };
}