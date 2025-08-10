
import { Animation, AnimationClip, Node, Vec3, _decorator, instantiate, sp } from 'cc';
import { GameRes } from '../../base/config/GameRes';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';
import { BHRes } from './common/BHRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = animController
 * URL = db://assets/package/game/script/animController.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('animController')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/animController')

export class animController extends BaseComponent {

	@property(Node)
	animNode: Node = null!;

	protected onInitModuleEvent() {
		//播放动画
		this.addModelListener(BHEvent.GAME_PLAYING_ANI, this.showAnim)
		//玩家角色更新
		this.addModelListener(BHEvent.GAME_UPDATE_USER_ROLE, this.onUpdateUserRole);
	}


	onLoad() {

	};

	start() {

	};

	//播放动画
	showAnim(event, name, pos = null) {
		if (name == null) {
			return;
		}
		let animNode = instantiate(this.animNode);
		let anim = animNode.getComponent(Animation);

		resLoader.load(GameRes.AniConf[name].bundle, GameRes.AniConf[name].path, AnimationClip, (err, res) => {
			if (err) {
				console.error("动画加载出错", res)
				return;
			}
			if (!this.node || this.node.isValid == false) {
				return;
			}
			anim.defaultClip = res;
			if (pos != null) {
				animNode.position = pos;
			}

			switch (name) {
				case "gunzi":
					animNode.scale = new Vec3(2, 2, 0);
					break;
				case "zidan":
					animNode.position = new Vec3(animNode.position.x + 50, animNode.position.y, 0);
					break;
				default:
					break;
			}

			this.node.addChild(animNode);
			anim.play();
			anim.on(Animation.EventType.FINISHED, () => {
				animNode.destroy();
			})

		})


	}

	//关闭动画
	closeAnim(event, param) {

	}

	//销毁
	onDestroy() {

	};

	onUpdateUserRole(event, uid, role, noShow) {
		if(noShow) {
			return;
		}

		let resConf = null;

		let sexStr = "M";
		let player = PlayerMgr.getInstance().findPlayerWithUserId(uid);
		if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
			sexStr = "W";
		}
		
		if(role == BHConstant.PLAYER_ROLE_TYPE.EMPIRE) {
			resConf = BHRes.Spine_AscendAnim;
			
			EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes["Audio_Card_Guard"+ sexStr]);
		}
		else if(role == BHConstant.PLAYER_ROLE_TYPE.GUARD) {
			resConf = BHRes.Spine_GuardAnim;
			
			EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes["Audio_Card_Guard"+ sexStr]);
		}

		if(resConf) {
			let cb = (err, data) => {
				if (!err){
					let anim = SpineAniUtils.createSpineNode(this.node, data, role == BHConstant.PLAYER_ROLE_TYPE.GUARD ? "animation3" : "animation", 0, false);
					anim.getComponent(sp.Skeleton).setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
						anim.removeFromParent();
					});
				}
			}
			SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb)
		}
}
}

