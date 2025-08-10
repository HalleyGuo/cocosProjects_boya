
import { Animation, AnimationClip, Layers, Node, Sprite, SpriteFrame, Vec3, _decorator, instantiate, sp } from 'cc';
import { GameRes, SPINE_ANI_TYPE } from '../../base/config/GameRes';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DecideBankerAnimCtr } from './animationCtr/DecideBankerAnimCtr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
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

	_spineAnimNode = null;

	protected onInitModuleEvent() {
		//播放动画
		this.addModelListener(GJEvent.GAME_PLAYING_ANI, this.showAnim)
		//播放动画
		this.addModelListener(GJEvent.GAME_PLAYING_SPINE_ANI, this.showSpineAnim)
		//播放动画
		this.addModelListener(GJEvent.GAME_REMOVE_SPINE_ANI, this.removeSpineAnim)
		//播放动画
		this.addModelListener(GJEvent.GAME_DECIDE_BANKER_ANIM, this.showDecideBankerAnim)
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
	

	//播放动画
	showSpineAnim(event, animType, seatId = -1) {
		this.print("播放动画, animType:", animType);
		
		this.removeSpineAnim();

		if(animType == SPINE_ANI_TYPE.PLAY_BAO_CHUN) {
			let node = new Node();
			this.node.addChild(node);
			this._spineAnimNode = node;
			let pos = GJConstant.outPutCardPos[seatId];
			if(pos) {
				this._spineAnimNode.position = pos;
			}

			this.getPreLoaderRes(GJRes.Picture_BaoChun_Icon.bundle, 
				GJRes.Picture_BaoChun_Icon.path, 
				SpriteFrame, 
				(res) => {
					let numNode = new Node();
					numNode.layer = Layers.Enum.UI_2D;
					numNode.addComponent(Sprite).spriteFrame = res;
					numNode.parent = node;
				});

			return;
		}

		let resConf = GameRes.SpineAniConf[animType];
		if(!resConf) {
			return;
		}

		let cb = (err, data) => {
			if (!err && this.node && this.node.isValid){
				this._spineAnimNode = SpineAniUtils.createSpineNode(this.node, data, resConf.animation, null, resConf.loop)
				if(this._spineAnimNode){
					let pos = GJConstant.outPutCardPos[seatId];
					if(pos) {
						this._spineAnimNode.position = pos;
					}
					this._spineAnimNode.name = "spineAnim"
					let spine = this._spineAnimNode.getComponent(sp.Skeleton)
					spine.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
						if(resConf.loop) {
							this.removeSpineAnim();
						}
					});
				}
			}
		}
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
	}
	
	//删除动画
	removeSpineAnim() {
		if(this._spineAnimNode) {
			this._spineAnimNode.removeFromParent();
			this._spineAnimNode = null;
		}
	}

	showDecideBankerAnim(event, seatId) {
		let node = new Node();
        let comp = node.addComponent(DecideBankerAnimCtr);
        let data = {
            seatId,
            onComplete: () => {
                EventManager.dispatch(GJEvent.GAME_UPDATE_BANKER);
            }
        }
        comp.data = data;

        node.parent = this.node;
	}

	//关闭动画
	closeAnim(event, param) {

	}

	//销毁
	onDestroy() {

	};
}

