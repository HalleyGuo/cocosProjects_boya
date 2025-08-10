
import { Animation, AnimationClip, Node, Vec3, _decorator, instantiate } from 'cc';
import { GameRes } from '../../base/config/GameRes';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { BankFlyAnimCtr } from './animationCtr/BankFlyAnimCtr';
import { MainColorFlyAnimCtr } from './animationCtr/MainColorFlyAnimCtr';
import { DGZEvent } from './common/DGZEvent';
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
@menu('prefab/game_dgz/animController')

export class animController extends BaseComponent {

	@property(Node)
	animNode: Node = null!;

	protected onInitModuleEvent() {
		//播放动画
		this.addModelListener(DGZEvent.GAME_PLAYING_ANI, this.showAnim)
		this.addModelListener(DGZEvent.SHOW_BANK_ANIM, this.onShowZhuangAnim)
		this.addModelListener(DGZEvent.SHOW_MAIN_COLOR_ANIM, this.onShowMainColorAnim)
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

	onShowZhuangAnim(event, seatId) {

		let node = new Node();
        let comp = node.addComponent(BankFlyAnimCtr);
        comp.data = {
			seatId,
			onComplete: () => {
				EventManager.dispatch(DGZEvent.SHOW_BANK_ICON, seatId);
			}
		};

        node.parent = this.node;
    }

	onShowMainColorAnim(event, color) {

		let node = new Node();
        let comp = node.addComponent(MainColorFlyAnimCtr);
        comp.data = {
			color,
			onComplete: () => {
				EventManager.dispatch(DGZEvent.GAME_MAIN_COLOR_UPDATE);
			}
		};

        node.parent = this.node;
    }

	//关闭动画
	closeAnim(event, param) {

	}

	//销毁
	onDestroy() {

	};

}

