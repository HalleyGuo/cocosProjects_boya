
import { Animation, AnimationClip, Layers, Node, Sprite, SpriteFrame, Vec3, _decorator, instantiate, tween } from 'cc';
import { GameRes } from '../../base/config/GameRes';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { BankFlyAnimCtr } from './animationCtr/BankFlyAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { Game } from './common/idl/Game';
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
		this.addModelListener(GJEvent.GAME_PLAYING_ANI, this.showAnim)
		//革命结果
		this.addModelListener(GJEvent.GAME_REVO_RESULT, this.onShowRevoResultAnim)
		this.addModelListener(GJEvent.SHOW_BANK_ANIM, this.onShowZhuangAnim)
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

	onShowRevoResultAnim(event, respData: Game.RevoResult) {
		let isSucc = false;
		if(respData.winner == respData.revoUid) {
			isSucc = true;
		}

		let img = GJRes.Picture_Revo_Result_Win;
		let str = "革命成功为四科";
		if(!isSucc) {
			img = GJRes.Picture_Revo_Result_Lose;
			str = "革命失败为大落";
		}

		let player = PlayerMgr.getInstance().findPlayerWithUserId(respData.revoUid);
		if(player) {
			str = "玩家" + player.gameUserInfo.nickName + str;
		}

		AppControler.getInstance().showToast(str);

		let imgNode = new Node();
		imgNode.layer = Layers.Enum.UI_2D;
		imgNode.parent = this.node;
		this.getPreLoaderRes(img.bundle, img.path, SpriteFrame, (res) => {
			imgNode.addComponent(Sprite).spriteFrame = res;
		});

		tween(imgNode)
		.delay(2)
		.removeSelf()
		.start();
	}

	onShowZhuangAnim(event, seatId) {

		let node = new Node();
        let comp = node.addComponent(BankFlyAnimCtr);
        comp.data = {
			seatId,
			onComplete: () => {
				EventManager.dispatch(GJEvent.SHOW_BANK_ICON, seatId);
			}
		};

        node.parent = this.node;
    }

}

