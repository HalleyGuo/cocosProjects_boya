/**
 * Name = recordGameItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallrecordGameItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Sprite, SpriteFrame, _decorator } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../../base/framework/manager/EventManager';
const { ccclass, property, menu } = _decorator;
 
@ccclass('recordGameItemPrefabCtr')
export class recordGameItemPrefabCtr extends TableCell {
    @property({ tooltip: "属性说明", type: Label })
    private textDate: Label | null = null;

    @property({ tooltip: "属性说明", type: Label })
    private levelTypeLbl: Label | null = null;

    @property({ tooltip: "属性说明", type: Label })
    private levelLbl: Label | null = null;

    @property({ tooltip: "属性说明", type: Label })
    private baseLbl: Label | null = null;
    
    @property({ tooltip: "属性说明", type: Sprite })
    private winOrLoseIcon: Sprite | null = null;
    @property({ tooltip: "属性说明", type: SpriteFrame })
    private winIcon: SpriteFrame | null = null;
    @property({ tooltip: "属性说明", type: SpriteFrame })
    private LoseIcon: SpriteFrame | null = null;
    
    @property({ tooltip: "属性说明", type: Label })
    private moneyLbl: Label | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }
    data: any;

    onLoad() {
        
    };

    updateData(data : any) {
        let date = Utils.timeToDataArray(data['play_time'], true);
        if (date){
            let dateText = `${date["month"]}/${date["day"]} ${date["hour"]}:${date["minutes"]}`;
            this.textDate.string = dateText;
        }
        let flag = data.play_status == 0 ? "-" : "+"
        this.moneyLbl.string = flag + Utils.string_moneyToShortNumber(data.money_plus)
        
        this.winOrLoseIcon.spriteFrame = data.play_status != 0 ? this.winIcon : this.LoseIcon;

        let levelData = GCache.SelectGame.getGameRoomInfoByRoomLevelID(ClientInfo.CurrentGameID, data.level)
		if (!Utils.table_isEmpty(levelData)) {
            this.levelTypeLbl.string = levelData.tab_name
            this.levelLbl.string = `${GCache.SelectGame.getCurGameName(data.game_id) || ""} ${levelData.levelname}`
            this.baseLbl.string = `底注:${levelData.base_chip}`
		}
    };

    /** 查看战绩详情 */
    onClickRecordInfo(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        // 通知PrivateController获取对应战绩的详情数据
        let tableKey: string = event.target["tableKey"];
        EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_DETAIL, {tableKey: tableKey, from: "hall"});
    };
}