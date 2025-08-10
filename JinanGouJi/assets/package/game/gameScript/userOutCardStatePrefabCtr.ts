
import { Sprite, SpriteFrame, _decorator } from 'cc';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJEvent } from './common/GJEvent';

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
	statusSFList: SpriteFrame[] = [];

	_uid: number = 0;

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//玩家退出
		this.addModelListener(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, this.onStatusChange);
	}

	onStatusChange(event, uid, status) {
		if(uid == this._uid || uid == 0) {
			if(this.statusSFList[status - 1]) {
				this.statusSprite.spriteFrame = this.statusSFList[status - 1];
				this.statusSprite.node.active = true;
			}
			else {
				this.statusSprite.spriteFrame = null;
				this.statusSprite.node.active = false;
			}
		}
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

