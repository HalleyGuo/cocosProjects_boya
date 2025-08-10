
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
		this.addModelListener(GJEvent.PLAYER_OPERATION_STATUS_CLEAR, this.onOperationClear);
	}


	onStatusChange(event, uid, status) {
        console.log("userOutCardStatePrefabCtr--更新玩家的操作状态======", uid, status);
		if((uid == this._uid || uid == 0) && this.node.parent != null) {
			if (status == GJConstant.PlayCardStateShowCode.STATE_NULL) {
                this._setSpriteFrame(null);
            }
            else if (status == GJConstant.PlayCardStateShowCode.STATE_PASS) {
                let index = Utils.Rand(0, this.statusPassSFList.length - 1);

                if(this.statusPassSFList[index]) {
                    this.statusSprite.node.scale = new Vec3(1, 1, 1);
					this._setSpriteFrame(this.statusPassSFList[index]);

					let sexType = "M";
					//播放音效
					let palyerObj = PlayerMgr.getInstance().findPlayerWithUserId(this._uid);
					if (palyerObj) {
						let sex = palyerObj.gameUserInfo.sex;
						sexType = sex == 2 ? "W" : "M";   
					}
					let path = Utils.string_format(GJRes.Audio_Pass.path, sexType)
            		EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, { bundle: GJRes.Audio_Pass.bundle, path: path });
                }
                else {
                    this._setSpriteFrame(null);
                }
            } else {
                if(this.statusOperationSFList[status - 1]) {
                    this.statusSprite.node.scale = new Vec3(1, 1, 1);
					this._setSpriteFrame(this.statusOperationSFList[status - 1]);
                }
                else {
					this._setSpriteFrame(null);
                }
            }
		}
	}

	_setSpriteFrame(spriteFrame: SpriteFrame) {
		// console.trace("_setSpriteFrame", spriteFrame, this._uid);
		if(this.statusSprite.spriteFrame){
			this.statusSprite.unscheduleAllCallbacks();
		}
		this.statusSprite.spriteFrame = spriteFrame;
	}

    onOperationClear(event, uid, delay: number = 0) {
		if(this.statusSprite.spriteFrame){
			if(delay > 0){
				this.statusSprite.scheduleOnce(()=>{
					this._setSpriteFrame(null);
					console.log("userOutCardStatePrefabCtr--清空玩家的操作状态======", this._uid);
				}, delay)
			}else{
				this._setSpriteFrame(null);
				console.log("userOutCardStatePrefabCtr--清空玩家的操作状态======", this._uid);
			}
		}
    }

	setUid(uid) {
		this._uid = uid;
	}

	onUserPlayStart(event, param) {
		if(param.uid == this._uid) {
			this._setSpriteFrame(null);
		}
	}


	onLoad() {

	};

	start() {

	};

	onDestroy(): void {
		super.onDestroy();
		console.log("userOutCardStatePrefabCtr--销毁了", this._uid)
	}

}

