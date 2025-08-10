
import { Sprite, SpriteFrame, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJEvent } from './common/GJEvent';
import { Game } from './common/idl/Game';

const { ccclass, property, menu } = _decorator;

/**
 * Name = preparePrefabCtr
 * URL = db://assets/package/game/script/preparePrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('userOutCardStatePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/userOutCardStatePrefabCtr')
export class userOutCardStatePrefabCtr extends BaseComponent {

	//status精灵
	@property(Sprite)
	statusSprite: Sprite = null!;

    //status精灵团列表
	@property([SpriteFrame])
	statusOperationSFList: SpriteFrame[] = [];

	_uid: number = 0;

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
        //玩家退出
		this.addModelListener(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, this.onOperationStatusChange);
        //玩家退出
		this.addModelListener(GJEvent.PLAYER_OPERATION_STATUS_CLEAR, this.onOperationClear);
		//清理显示牌
		this.addModelListener(GJEvent.GAME_USER_PLAY_START, this.onUserPlayStart);
	}

    onOperationStatusChange(event, uid, status) {
		if(uid == this._uid || uid == 0) {
			this.statusSprite.spriteFrame = this.statusOperationSFList[status];
		}
	}

	onUserPlayStart(event, param: Game.PlayStartResp) {
		if(param.uid == this._uid) {
			this.statusSprite.spriteFrame = null;
		}
	}

    onOperationClear(event, uid) {
        this.statusSprite.spriteFrame = null;
    }

	setUid(uid) {
		this._uid = uid;
	}


	onLoad() {

	};

	start() {

	};

	//销毁
	onDestroy() {

	};

}

