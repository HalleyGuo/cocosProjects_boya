
import { Label, Node, ProgressBar, Sprite, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';

const { ccclass, property, menu } = _decorator;

/**
 * Name = RankSeasonPrefabStr
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * IOS购买弹窗
 */

@ccclass('RankSeasonPrefabStr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/RankSeasonPrefabStr')

export class RankSeasonPrefabStr extends BaseComponent {

    @property({ tooltip: "赛季文本", type: Label })
	private seasonText: Label | null = null;

    @property({ tooltip: "时间文本", type: Label })
	private timeText: Label | null = null;

    @property({ tooltip: "天梯分", type: Label })
	private ladderScore: Label | null = null;

    @property({ tooltip: "段位Icon", type: Sprite })
	private ladderIcon: Sprite | null = null;

    @property({ tooltip: "文字Icon", type: Sprite })
	private textIcon: Sprite | null = null;

    @property({ tooltip: "进度条", type: ProgressBar })
	private progress: ProgressBar | null = null;

    @property({ tooltip: "红点", type: Node })
	private redDot: Node | null = null;

    private _curGameId = null;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.EVENT_UPDATE_RANK_RED_DOT]: "updateView",        
        [AppEvent.USER_UPDATE_GAMERECORD]: "onUpdateRankInfo",
    }

    onLoad() {
        this._curGameId = GCache.SelectGame.getCurGameId();
        // 校验游戏天梯配置
		GCache.LadderData.checkUpdateLadderData(this._curGameId);
        let gameInfo = GCache.User.getGamePlayRecordByKey(this._curGameId);
		if(Utils.table_isEmpty(gameInfo)){
			EventManager.dispatch(AppEvent.NET_REQ_GAME_PLAY_INFO, this._curGameId);
		}
    };

    start() {
        this.redDot.active = GCache.LadderData.hasRedDot(GCache.SelectGame.getCurGameId());
        this.updateView();
    };

    onUpdateRankInfo(){
        this.redDot.active = GCache.LadderData.hasRedDot(this._curGameId);
        let score = GCache.User.getGamePlayRecordByKey(this._curGameId, GConstants.UserGameRecodeKey.LadderScore) || 0;
		let config = GCache.LadderData.getLadderConfig(score);
		if (!Utils.table_isEmpty(config)){
			this.ladderScore.string = `${score}/${config.endRange}`; //天梯分
            this.progress.progress = score / config.endRange;
			let iconData = GCache.LadderData.getLadderRankEpauletByLevel(config.level);
			let currentRank = 0;
			if(config?.level == GConstants.RankConstant.RANK_TOP_LEVEL){
				currentRank = GCache.User.getGamePlayRecordByKey(this._curGameId, GConstants.UserGameRecodeKey.CurrentRank) || 0;
			}
            let txtData = GCache.LadderData.getLadderRankTxtByLevel(config.level, currentRank);
			this.ladderIcon.getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path);
			this.textIcon.getComponent(SpriteLoad).setLocalLoad(txtData.bundle, txtData.path);
		}
        // 设置赛季标题
        this.seasonText.string = GCache.User.getGamePlayRecordByKey(this._curGameId, GConstants.UserGameRecodeKey.SeasonName) || '';
        // 设置时间
        let startTime = Utils.timeToDataArray(GCache.User.getGamePlayRecordByKey(this._curGameId, GConstants.UserGameRecodeKey.STime) * 1000 || 0);
        let endTime = Utils.timeToDataArray(GCache.User.getGamePlayRecordByKey(this._curGameId, GConstants.UserGameRecodeKey.ETime) * 1000 || 0);
        if(!startTime || !endTime){
            this.timeText.string = ``;
        }else{
            this.timeText.string = `${startTime['year']}.${startTime['month']}.${startTime['day']} - ${endTime['year']}.${endTime['month']}.${endTime['day']}`;
        }
    }

    onClickRankIcon(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_10});
        // EventManager.dispatch(AppEvent.EVENT_OPEN_RANK_CHALLENGE_DIALOG, {'tab': 'reward', 'subTab': 'rank'});
        // EventManager.dispatch(AppEvent.JUMP_HALL_MAIN_VIEW, "rank");
        PopupController.getInstance().onOpenView("", UIID.RankPrefab, {'game_id': GCache.SelectGame.getCurGameId()});
    }

    onClickRuleBtn(){
        EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.rank_challenge_11 });
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		EventManager.dispatch(AppEvent.EVENT_OPEN_RANK_CHALLENGE_DIALOG, {'tab': 'reward'});
    }

    updateView(){
        this.redDot.active = GCache.LadderData.hasRedDot(GCache.SelectGame.getCurGameId());
        this.onUpdateRankInfo();
    }

    updateRankRedDot(event, bool: boolean = false){
        this.redDot.active = bool;
    }

    //销毁
    onDestroy() {
	};
}

