
import { Vec3, _decorator, sp, tween, v3, view } from 'cc';
import { SpineAniUtils } from '../../../../base/framework/manager/SpineAniUtils';
import { AnimationCtr } from '../common/AnimationCtr';
import { DDZConstant } from '../common/DDZConstant';
import { DDZRes } from '../common/DDZRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = FireAnimCtr
 * URL = db://assets/package/subGame/ddz/gameScript/FireAnimCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('FireAnimCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/FireAnimCtr')

export class FireAnimCtr extends AnimationCtr {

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
		this.print("FireAnimCtr:playAnim", this._data);
		if(!this._data) {
			this.stop();
		}

		let fromSeat = this._data.fromSeat;
		let toSeat  = this._data.toSeat;

		let fromPos=  DDZConstant.playerHeadPos[fromSeat];
		let toPos = DDZConstant.playerHeadPos[toSeat];

		let deltaPos: Vec3 = v3(toPos).add(v3(fromPos).multiplyScalar(-1));

		let angle = Math.atan2(deltaPos.y, deltaPos.x) * 180 / Math.PI + 180;    
		
		let resConf = DDZRes.Spine_CardFireAnim;
		// 出现动画
		SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, (err, data) => {
			if (!err){
				let startAnim = SpineAniUtils.createSpineNode(this.node, data, "1chuxian", 0, false)
				startAnim.eulerAngles = v3(0, 0, angle);
				startAnim.position = fromPos;
				startAnim.getComponent(sp.Skeleton).setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
					// 移动动画
					startAnim.getComponent(sp.Skeleton).setAnimation(0, "2yidong", true);
					startAnim.getComponent(sp.Skeleton).setCompleteListener(null);
					
					startAnim.position = fromPos;
					tween(startAnim)
					.to(0.5, {position:toPos})
					.call(() => {
						// 击中动画
						startAnim.getComponent(sp.Skeleton).setAnimation(0, "3huoqiu", false);
						
						startAnim.position = toPos;
						startAnim.getComponent(sp.Skeleton).setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
							// 调用结束
							this.stop();
						})
					})
					.start()
				})
			}
		})
	}

}

