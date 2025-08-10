
import { Label, Node, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants, StoreKey } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { LocalStorage } from '../../base/framework/LocalStorage';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = RankInheritPrefabCtr
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * IOS购买弹窗
 */

@ccclass('RankInheritPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/RankInheritPrefabCtr')

export class RankInheritPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "之前段位节点", type: Node })
	private beforeNode: Node | null = null;

    @property({ tooltip: "箭头节点", type: Node })
	private arrowNode: Node | null = null;

    @property({ tooltip: "现在段位节点", type: Node })
	private nowNode: Node | null = null;

    @property({ tooltip: "之前段位Icon", type: SpriteLoad })
	private beforeIcon: SpriteLoad | null = null;

    @property({ tooltip: "之前段位文本Icon", type: SpriteLoad })
	private beforeText: SpriteLoad | null = null;

    @property({ tooltip: "现在段位Icon", type: SpriteLoad })
	private nowIcon: SpriteLoad | null = null;

    @property({ tooltip: "现在段位文本Icon", type: SpriteLoad })
	private nowText: SpriteLoad | null = null;

    @property({ tooltip: "时间文本", type: Label })
	private timeText: Label | null = null;
    
    
    event_defents = {
        
    }

    onLoad() {
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_1 });
    };

    start() {
        // 设置新赛季时间
        let startTime = Utils.timeToDataArray(GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.STime) * 1000 || 0);
        let endTime = Utils.timeToDataArray(GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.ETime) * 1000 || 0);
        this.timeText.string = `${startTime['year']}.${startTime['month']}.${startTime['day']} - ${endTime['year']}.${endTime['month']}.${endTime['day']}`;
        // 渲染之前的段位节点图片
        let score = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LastLadderScore) || 0;
        let config = GCache.LadderData.getLadderConfig(score);
        if(Utils.table_isEmpty(config)){
            return;
        }
        let iconData = GCache.LadderData.getLadderRankIconByLevel(config.level);
        let currentRank = 0;
        if(config?.level == GConstants.RankConstant.RANK_TOP_LEVEL){
            currentRank = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.CurrentRank) || 0;
        }
        let txtData = GCache.LadderData.getLadderRankTxtByLevel(config.level, currentRank > 0 && currentRank <= GConstants.RankConstant.RANK_TOP_NUM);
        this.beforeNode.active = true;
        let lastScore = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.LastLadderScore) || 0;
        if(ClientInfo.CurrentGameID != 202 && lastScore != 0){
            // 如果是打滚子，直接继承上个赛季的段位，所以只显示一个段位，其余的游戏段位直接重置 || 新玩家也只显示一个段位
            this.arrowNode.active = true;
            this.nowNode.active = true;
        }
        this.beforeIcon.setLocalLoad(iconData.bundle, iconData.path);
        this.beforeText.setLocalLoad(txtData.bundle, txtData.path);
    };

    //关闭
    onClickClose(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_2 });
        let key = Utils.string_format(StoreKey.USER_INHERIT_LADDER_CACHE, GCache.User.getUserMid());
        let startTime = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.STime);
        LocalStorage.set(key, startTime);
        this.node.destroy();
    }

    //销毁
    onDestroy() {
	};
}

