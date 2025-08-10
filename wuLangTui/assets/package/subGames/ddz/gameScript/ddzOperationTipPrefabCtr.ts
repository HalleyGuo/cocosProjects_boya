
import { Layout, Node, Sprite, SpriteAtlas, Vec3, _decorator } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';

const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzOperationTipPrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzOperationTipPrefabCtr.ts
 * Time = Fri May 20 2022 10:38:59 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzOperationTipPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzOperationTipPrefabCtr')
export class ddzOperationTipPrefabCtr extends BaseComponent {

	//数字提示节点
	@property(Node)
	numNode: Node = null!;

	//游戏提示节点
	@property(Node)
	tipsNode: Node = null!;

	//游戏提示数字节点
	@property(Node)
	tipsNumNode: Node = null!;

	//游戏提示数字节点2
	@property(Node)
	tipsNumTwoNode: Node = null!;

	//提示图片名称
	picName: string;

	//玩家座位号
	seatid: number;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//隐藏玩家操作提示
		this.addModelListener(DDZEvent.GAME_OPT_TIPS_HIDE, this.hideOptTips)
	}

	onLoad() {
		this.tipsNode.getComponent(Sprite).spriteFrame = null;
		this.picName = null;
		this.seatid = null;
	};

	start() {

	};

	updateView(name, seatid = null, num = null) {
		if (name) {
			this.picName = name;
			this.seatid = seatid;
			this.updateTips(num);
			this.node.active = true;
		}

	}

	//隐藏操作提示
	hideOptTips() {
		this.node.active = false;
		this.tipsNode.getComponent(Sprite).spriteFrame = null;
		this.tipsNumNode.getComponent(Sprite).spriteFrame = null;
		this.tipsNumTwoNode.getComponent(Sprite).spriteFrame = null;
		this.node.position = new Vec3(0, 0, 0);
		this.seatid = null;
		this.picName = null;
	}

	//刷新提示
	updateTips(num) {
		if (!this || !this.node) {
			return;
		}
		if (this.seatid == null) {
			this.getPreLoaderRes(DDZRes.Atlas_Game_Desk_Tips.bundle, DDZRes.Atlas_Game_Desk_Tips.path, SpriteAtlas, (res) => {
				this.tipsNode.getComponent(Sprite).spriteFrame = res.spriteFrames[this.picName];
			})

			if (this.picName == "tips_9" || this.picName == "tips_10") {//进贡、反贡

				if (num <= 9) {
					this.numNode.getComponent(Layout).paddingLeft = 10
					this.getPreLoaderRes(DDZRes.Atlas_Game_Desk_Tips.bundle, DDZRes.Atlas_Game_Desk_Tips.path, SpriteAtlas, (res) => {
						this.tipsNumNode.getComponent(Sprite).spriteFrame = res.spriteFrames[`tips_num_${num}`];
					})
				} else {
					let a = Math.floor(num / 10);
					let b = num % 10;
					this.numNode.getComponent(Layout).paddingLeft = 5
					this.getPreLoaderRes(DDZRes.Atlas_Game_Desk_Tips.bundle, DDZRes.Atlas_Game_Desk_Tips.path, SpriteAtlas, (res) => {
						this.tipsNumNode.getComponent(Sprite).spriteFrame = res.spriteFrames[`tips_num_${a}`];
					})

					this.getPreLoaderRes(DDZRes.Atlas_Game_Desk_Tips.bundle, DDZRes.Atlas_Game_Desk_Tips.path, SpriteAtlas, (res) => {
						this.tipsNumTwoNode.getComponent(Sprite).spriteFrame = res.spriteFrames[`tips_num_${b}`];
					})
				}
			}
		} else {
			// let pos = {
			// 	[0]: new Vec3(-200, -100, 0),
			// 	[1]: new Vec3(400, 50, 0),
			// 	[2]: new Vec3(200, 200, 0),
			// 	[3]: new Vec3(-400, 50, 0),
			// }
			// if (this.seatid < 0 && this.seatid > 4) {
			// 	return;
			// }
			// this.node.position = pos[this.seatid];
			// this.getPreLoaderRes(DDZRes.Atlas_Game_Opt_Tips.bundle, DDZRes.Atlas_Game_Opt_Tips.path, SpriteAtlas, (res) => {
			// 	this.tipsNode.getComponent(Sprite).spriteFrame = res.spriteFrames[this.picName];
			// })
			// this.addScheduler(0.5, () => {
			// 	this.stopAllScheduler();
			// 	this.node.active = false;
			// 	this.tipsNode.getComponent(Sprite).spriteFrame = null;
			// 	this.tipsNumNode.getComponent(Sprite).spriteFrame = null;
			// 	this.tipsNumTwoNode.getComponent(Sprite).spriteFrame = null;
			// 	this.node.position = new Vec3(0, 0, 0);
			// 	this.seatid = null;
			// 	this.picName = null;
			// })
		}
	}

	//销毁
	onDestroy() {

	};

}

