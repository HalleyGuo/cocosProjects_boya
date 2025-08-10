
import { Node, Prefab, Vec3, _decorator } from 'cc';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';
import { DGZTxt } from './common/DGZTxt';
const { ccclass, property, menu } = _decorator;

/**
 * Name = lastCardPrefabCtr
 * URL = db://assets/package/game/script/lastCardPrefabCtr.ts
 * Time = Wed May 18 2022 16:58:23 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('lastCardPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/lastCardPrefabCtr')
export class lastCardPrefabCtr extends BaseComponent {

	//牌节点
	@property(Node)
	cardNode: Node = null!;

	//遮罩节点
	@property(Node)
	maskNode: Node = null!;

	//是否更新
	isUpdata: boolean = false;

	onLoad() {
		this.showView()
	};

	showView() {

		this.isUpdata = false;
		this.updateView();
		this.node.active = true;
		this.startCloseCountTime();
	}

	start() {

	};

	startCloseCountTime() {
		this.stopAllScheduler();
		// if()
		this.addScheduler(DGZConstant.DgzTimeConfig.LastCardUIAutoClose || 2, () => {
			this.stopAllScheduler()
			this.node.removeFromParent();
		})
	}
	//更新界面
	updateView() {
		//本轮没出完 则用上轮牌
		let lastCardsMap = GCache.Desk.serverLastRoundList

		if (lastCardsMap.length == 0) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, DGZTxt.room_not_lastcard)
			this.maskNode.active = false;
		} else {
			this.maskNode.active = true;
		}
		this.showCard(lastCardsMap)
	}
	//清除所有牌
	clearAllCard() {
		let childMaps = this.cardNode.children
		if (childMaps && childMaps?.length > 0) {
			for (let i = 0; i < childMaps.length; i++) {
				let child = childMaps[i];
				child.destroy();
			}
		}
	}
	//显示牌
	showCard(list) {
		if (this.isUpdata == true || list == null) {

			return;
		}
		this.clearAllCard();
		for (let index = 0; index < list.length; index++) {
			let cardMap = DGZPokerhHelper.key2LocalList(list[index].cards);
			let seatid = GCache.Desk.getPlayerLocalSeatIDByMid(list[index].userId);
			for (let i = 0; i < cardMap.length; i++) {
				this.getPreLoaderRes(DGZRes.Prefab_GamePoker.bundle, DGZRes.Prefab_GamePoker.path, Prefab, (outCard) => {
					let comp = outCard.getComponent(cardPrefabCtr);
					comp.cardMap = cardMap[i];
					comp.updateMainCardEnable = true;
					outCard.scale = new Vec3(0.48, 0.48, 0);
					this.cardNode.addChild(outCard);
					setTimeout(() => {
						this.setPos(seatid, i, outCard);
					}, 0);
				})
			}
		}
		this.isUpdata = true;
	}

	setPos(seatid, i, node) {
		let posList = {
			[0]: new Vec3(i * 30, -60, 0),
			[1]: new Vec3(200 + i * 30, 60, 0),
			// [2]: new Vec3(i * 30, 120, 0),
			[2]: new Vec3(-200 + i * 30, 60, 0)
		}
		node.position = posList[seatid];
	}

	//点击事件
	closeNode(e: any) {
		this.node.removeFromParent();
	}

	//销毁
	// onDestroy() {
	// 	this.stopAllScheduler();
	// };

}

