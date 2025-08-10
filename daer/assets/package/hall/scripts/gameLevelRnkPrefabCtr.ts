

import { _decorator, Node, Widget } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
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

@ccclass('gameLevelRnkPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/hall/gameLevelRnkPrefabCtr')

export class gameLevelRnkPrefabCtr extends BaseComponent {
    
    constructor() {
        super();
    }

	//玩法列表节点
	@property({ tooltip: "排行榜内容节点", type: Node })
	private rankContentNode: Node | null = null;

    // 定义监听事件
    event_defents = {
		//更新排行榜数据
        [AppEvent.NET_CMD_RANK_DATA_UPDATE]: "initAllRankView",
	}

    onLoad() {
		this.setSafePos();
	}

	start() {
        this.updateView();
		// 获取全服榜数据
        EventManager.dispatch(AppEvent.NET_CMD_REQ_RANK_DATA, { game_id: GCache.SelectGame.getCurGameId() });
		// EventManager.dispatch(AppEvent.NET_CMD_REQ_RANK_DATA, { game_id: 203 });
	}

	// 设置安全距离
    setSafePos(){
        let safeArea = Platform.getScreenSafeAreaRect()
        if(safeArea && Utils.isNotNull(safeArea["x"])){
            let x = safeArea["x"];
            this.node.getComponent(Widget).left = x > 0 ? x : 50;
        }
    }

	onClickRank(){
        PopupController.getInstance().onOpenView("", UIID.RankPrefab, {'game_id': GCache.SelectGame.getCurGameId()});
		// PopupController.getInstance().onOpenView("", UIID.RankPrefab, {'game_id': 203});
    }

	initAllRankView(event, param){
        if(param["gameId"] == GCache.SelectGame.getCurGameId()){
            this.updateView();
        }
    }

    updateView(){
        let id = GCache.SelectGame.getCurGameId().toString()
        let data = GCache.RankData.getData(id);
        if(!Utils.table_isEmpty(data && data.rank || {})){
           for (let i = 0; i < 4; i++) {
                let item = data.rank[i];
                if (item) {
                    let node = this.rankContentNode.getChildByName("item_" + i);
                    let spriteLoad = node.getComponent(SpriteLoad);
                    spriteLoad.setRemoteUrl(item.icon, () => {
                        if (item.sex == 2) {
                            spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
                        } else {
                            spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
                        }
                    })
                }
           }
        }
    }
    
}