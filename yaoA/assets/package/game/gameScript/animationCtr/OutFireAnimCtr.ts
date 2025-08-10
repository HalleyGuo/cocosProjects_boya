
import { _decorator, sp, tween, v3, view } from 'cc';
import { SpineAniUtils } from '../../../base/framework/manager/SpineAniUtils';
import { AnimationCtr } from '../common/AnimationCtr';
import { GJConstant } from '../common/GJConstant';
import { GJRes } from '../common/GJRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = OutFireAnimCtr
 * URL = db://assets/package/game/script/OutFireAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('OutFireAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/OutFireAnimCtr')

export class OutFireAnimCtr extends AnimationCtr {

	_cardPrefab: null;

	moveCardsPos = [
		v3(0, -45, 0),
		v3(view.getVisibleSize().width / 2 - 310, -30, 0),
		v3(view.getVisibleSize().width / 2 - 310, 120, 0),
		v3(0, view.getVisibleSize().height / 2 - 90, 0),
		v3(-view.getVisibleSize().width / 2 + 290, 120, 0),
		v3(-view.getVisibleSize().width / 2 + 290, -30, 0),
	];
	playAnim(): void {
		this.print("OutFireAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		let fromSeat = this._data.fromSeat;
		let toSeat  = this._data.toSeat;

		let fromPos=  GJConstant.playerHeadPos[fromSeat];
		let toPos = GJConstant.playerHeadPos[toSeat]; 
		
		let resConf = GJRes.Spine_OutFireAnim;
		// 出现动画
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, (err, data) => {
			if (!err){
				let startAnim = SpineAniUtils.createSpineNode(this.node, data, "1chuxian", 0, false);
				let skeComp = startAnim.getComponent(sp.Skeleton);
				startAnim.position = fromPos;
				skeComp.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
					skeComp.setCompleteListener(null);
					// 移动动画
					skeComp.setAnimation(0, "2yidong", true);
					startAnim.position = fromPos;

					tween(startAnim)
					.to(0.5, {position:toPos})
					.call(() => {
						// 击中动画
						skeComp.setAnimation(0, "3poshui", false);
						startAnim.position = toPos;
						skeComp.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
							skeComp.setCompleteListener(null);
								// 调用结束
								// 击中动画
							skeComp.setAnimation(0, "4poshui", false);
							startAnim.position = toPos;
							skeComp.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
								// 调用结束
								skeComp.setCompleteListener(null);
								this.stop();
							})
						})
					})
					.start()
				})
			}
		})
	}

}

