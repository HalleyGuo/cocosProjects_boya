
import { Animation, AnimationClip, Layers, Node, Sprite, SpriteFrame, Vec3, _decorator, instantiate, tween } from 'cc';
import { resLoader } from '../../../base/framework/loader/ResLoader';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { LiGunJueGunAnimCtr } from './animationCtr/LiGunJueGunAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { DDZEvent } from './common/DDZEvent';
import { DDZAniConf, DDZRes } from './common/DDZRes';
import { Game } from './common/idl/Game';
const { ccclass, property, menu } = _decorator;

/**
 * Name = animController
 * URL = db://assets/package/subGame/ddz/gameScript/animController.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('animController')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/animController')

export class animController extends BaseComponent {

	@property(Node)
	animNode: Node = null!;

	protected onInitModuleEvent() {
		//播放动画
		this.addModelListener(DDZEvent.GAME_PLAYING_ANI, this.showAnim)
		//革命结果
		this.addModelListener(DDZEvent.GAME_REVO_RESULT, this.onShowRevoResultAnim)
		this.addModelListener(DDZEvent.SHOW_LIGUN_ANIM, this.onShowLiGunAnim)
	}


	onLoad() {

	};

	start() {

	};

	//播放动画
	showAnim(event, name, pos = null) {
		if (name == null || DDZAniConf[name] == null) {
			return;
		}
		let animNode = instantiate(this.animNode);
		let anim = animNode.getComponent(Animation);

		resLoader.load(DDZAniConf[name].bundle, DDZAniConf[name].path, AnimationClip, (err, res) => {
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

		let img = DDZRes.Picture_Revo_Result_Win;
		let str = "革命成功为四科";
		if(!isSucc) {
			img = DDZRes.Picture_Revo_Result_Lose;
			str = "革命失败为大落";
		}

		let player = PlayerMgr.getInstance().findPlayerWithUserId(respData.revoUid);
		if(player) {			
			str = "玩家" + PlayerMgr.getInstance().getUserNick(player?.gameUserInfo) + str;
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

	onShowLiGunAnim(event, param) {
		if(param.select == 0) {
			return;
		}

		let node = new Node();
        let comp = node.addComponent(LiGunJueGunAnimCtr);
        comp.data = param;

        node.parent = this.node;
    }

}

