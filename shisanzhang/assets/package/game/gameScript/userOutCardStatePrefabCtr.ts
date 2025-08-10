
import { Sprite, SpriteFrame, Vec3, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';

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

    //status精灵团列表
	@property([SpriteFrame])
	statusPassSFList: SpriteFrame[] = [];

    //status精灵团列表
	@property([SpriteFrame])
	statusOperationSFList: SpriteFrame[] = [];

	_uid: number = 0;

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//玩家退出
		this.addModelListener(GJEvent.PLAYER_OUT_CARD_STATUS_CHANGE, this.onStatusChange);
        //玩家退出
		this.addModelListener(GJEvent.PLAYER_OPERATION_STATUS_CHANGE, this.onOperationStatusChange);
        //玩家退出
		this.addModelListener(GJEvent.PLAYER_OPERATION_STATUS_CLEAR, this.onOperationClear);
	}

	onStatusChange(event, uid, status) {
        // this.print("onStatusChange", uid, status)
		if((uid == this._uid || uid == 0) && this.node.parent != null) {
            if (status == GJConstant.UseOutCardStatus.STATUS_PASS) {
                let index = Utils.Rand(0, this.statusPassSFList.length - 1);

                if(this.statusPassSFList[index]) {
                    this.statusSprite.node.scale = new Vec3(1, 1, 1);
                    this.statusSprite.spriteFrame = this.statusPassSFList[index];
                }
                else {
                    this.statusSprite.spriteFrame = null;
                }

				let sexType = "m";
				//播放音效
				let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(this._uid);
				if (palyerObj) {
					let sex = palyerObj.gameUserInfo.sex;
					sexType = sex == 2 ? "w" : "m";   
				}
				let path = Utils.string_format(GJRes.Audio_Operation.path, 1, (index + 1), sexType)
				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Operation.bundle, path: path });
            } else {
                if(this.statusSFList[status - 1]) {
                    this.statusSprite.node.scale = new Vec3(1, 1, 1);
                    this.statusSprite.spriteFrame = this.statusSFList[status - 1];
                }
                else {
                    this.statusSprite.spriteFrame = null;
                }
            }
		}
	}

    onOperationStatusChange(event, uid, status) {
		if(uid == this._uid || uid == 0) {
            if (status == GJConstant.PlayCardOPCode.PLAY_OP_NOT_GAN) {
                // this.statusSprite.node.scale = new Vec3(1.5, 1.5, 1.5);
                this.statusSprite.spriteFrame = this.statusOperationSFList[0];
            } else {
                this.statusSprite.spriteFrame = null;
            }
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

}

