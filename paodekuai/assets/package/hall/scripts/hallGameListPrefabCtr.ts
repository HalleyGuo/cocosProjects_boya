

import { _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { GameTxt } from '../../../config/GameTxt';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';

const { ccclass, property, menu } = _decorator;

/**
 * Name = hallSceneCtr
 * URL = db://assets/model/hall/hallSceneCtr.ts
 * Time = Sat Apr 02 2022 17:35:04 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *	
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('hallGameListPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/hallGameListPrefabCtr')

export class hallGameListPrefabCtr extends BaseComponent {
    
    constructor() {
        super();
    }

    //当前levelID
	private _currowLeaveTabID = null;

    onLoad() {
        
    }

    onRoomClick(e: any, custom: string) {
		this.clickEffect();
        GCache.SelectGame.updateCurGameId(ClientInfo.CurrentGameID);
		if (custom == "mainGame") {  //快速场
			this._currowLeaveTabID = 0
			this.gotoGameLeave()
		} else if (custom == "more") {//更多游戏
			EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_35 });
            EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.MoreGamePrefab);
		} else if (custom == "match") {//比赛
			PopupController.getInstance().onOpenView("", UIID.MatchHallPrefab, null, {});
		} else if (custom == "private") {//私人房
            GCache.PrivateData.initPrivateRoomInviteInfo();
            EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.PrivatePrefab);
			PopupController.getInstance().onOpenView("", UIID.PrivatePrefab, null, {});
		}else if (custom == "ddz") {//斗地主
            GCache.SelectGame.updateCurGameId(GConstants.GameID.DDZ);
			this._currowLeaveTabID = 0
			this.gotoGameLeave()
		}
	}

    //前往单个场次
	gotoGameLeave() {
		let curGameId = GCache.SelectGame.getCurGameId();
		if (GCache.SelectGame.getGameConfigByGameID(curGameId) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_game_not_have })
			return
		}
		if (GCache.SelectGame.getGameLevelRule(curGameId, this._currowLeaveTabID) == null) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.hall_leave_not_have })
			return
		}

		let param = {
			game_id: curGameId,
			tab_id: this._currowLeaveTabID
		}
		EventManager.dispatch(AppEvent.VIEW_UI_OPEN, UIID.GjPrefab, param);
	}

    clickEffect() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
    }
}