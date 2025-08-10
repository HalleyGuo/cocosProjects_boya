/**
 * Name = privilegeItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallprivilegeItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Label, _decorator } from 'cc';
import { GCache } from '../../../base/cache/GCache';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';

const { ccclass, property, menu } = _decorator;
 
@ccclass('privilegeItemPrefabCtr')
@menu('prefab/hall/modules/privilegeItemPrefabCtr')
export class privilegeItemPrefabCtr extends TableCell {

    @property({ tooltip: "tab文本", type: Label })
    private text: Label | null = null;

    @property({ tooltip: "icon", type: SpriteLoad })
    private icon: SpriteLoad | null = null;

    // 定义需要监听的事件
    event_defents = {
        
    }

    _data: any = null;

    onLoad() {
        
    };

    updateData(data : any) {
        this.text.string = this.setScoreFormat(data?.num);
        let icon = GCache.PropsConf.getPropIconUrlByID(data['type'] || 0);
        this.icon.setRemoteUrl(icon);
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