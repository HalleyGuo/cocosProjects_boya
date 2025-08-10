
import { Node, Sprite, SpriteAtlas, Vec3, _decorator, tween } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZRes } from './common/DGZRes';
const { ccclass, property, menu } = _decorator;

/**
 * Name = scorePrefabCtr
 * URL = db://assets/package/game/script/scorePrefabCtr.ts
 * Time = Fri Jun 17 2022 21:14:09 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('scorePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/scorePrefabCtr')

export class scorePrefabCtr extends BaseComponent {


	@property(Node)
	scoreNodeOne: Node = null!;

	@property(Node)
	scoreNodeTwo: Node = null!;

	@property(Node)
	scoreNodeThree: Node = null!;


	@property(Node)
	scoreAddNode: Node = null!;
	//当前已加载资源数
	_countLoad: number = 0;
	//最大加载资源数
	_currowLoadMax: number = 0;
	//是否已经onload了
	_isOnLoad: boolean = false
	//抓分数
	scoreNum: number = null;

	//原始缩放比例
	initScale: Vec3 = null;

	//原始位置
	initPosition: Vec3 = null;


	onInitModuleEvent() {
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
	}

	//预加载
	preLoadRes(event = null) {
		if (event) {
			this.getPreLoaderRes(DGZRes.Atlas_Game_Add_Score.bundle, DGZRes.Atlas_Game_Add_Score.path, SpriteAtlas);
		}
	}
	onLoad() {
		this._isOnLoad = true;
		this.initScale = new Vec3(this.node.scale.x, this.node.scale.y, this.node.scale.z);
		this.initPosition = new Vec3(this.node.position.x, this.node.position.y, this.node.position.z);
		this.playScoreAnim();
	};

	start() {

	};


	//更新抓分数
	updataScore(num: number) {
		if (num == null) {
			return;
		}
		this._countLoad = 0;
		this._currowLoadMax = 0;

		let callback = Utils.handler(this, this.playScoreAnim);

		this.scoreNum = num;
		//+号
		this.getPreLoaderRes(DGZRes.Atlas_Game_Add_Score.bundle, DGZRes.Atlas_Game_Add_Score.path, SpriteAtlas, (res) => {
			this.scoreAddNode.getComponent(Sprite).spriteFrame = res.spriteFrames["plus"];
			this._countLoad = this._countLoad + 1;
			callback();
		})
		//百 十 个
		let b_Num = Math.floor(this.scoreNum / 100 % 10);
		let s_Num = Math.floor(this.scoreNum / 10 % 10);
		let g_Num = Math.floor(this.scoreNum / 1 % 10);;
		console.log(b_Num, s_Num, g_Num);


		if (b_Num > 0) {
			this._currowLoadMax = 4;
			this.scoreNodeOne.active = true;
			this.scoreNodeTwo.active = true;
			this.scoreNodeThree.active = true;

			this.getPreLoaderRes(DGZRes.Atlas_Game_Add_Score.bundle, DGZRes.Atlas_Game_Add_Score.path, SpriteAtlas, (res) => {
				this.scoreNodeOne.getComponent(Sprite).spriteFrame = res.spriteFrames[`${b_Num}`];
				this.scoreNodeTwo.getComponent(Sprite).spriteFrame = res.spriteFrames[`${s_Num}`];
				this.scoreNodeThree.getComponent(Sprite).spriteFrame = res.spriteFrames[`${g_Num}`];

				this._countLoad = this._countLoad + 3;
				callback();
			})
		} else {
			if (s_Num > 0) {
				this._currowLoadMax = 3;
				this.scoreNodeOne.active = true;
				this.scoreNodeTwo.active = true;
				this.scoreNodeThree.active = false;

				this.getPreLoaderRes(DGZRes.Atlas_Game_Add_Score.bundle, DGZRes.Atlas_Game_Add_Score.path, SpriteAtlas, (res) => {
					this.scoreNodeOne.getComponent(Sprite).spriteFrame = res.spriteFrames[`${s_Num}`];
					this.scoreNodeTwo.getComponent(Sprite).spriteFrame = res.spriteFrames[`${g_Num}`];

					this._countLoad = this._countLoad + 2;
					callback();
				})
			} else {
				this._currowLoadMax = 2;
				this.scoreNodeOne.active = true;
				this.scoreNodeTwo.active = false;
				this.scoreNodeThree.active = false;

				this.getPreLoaderRes(DGZRes.Atlas_Game_Add_Score.bundle, DGZRes.Atlas_Game_Add_Score.path, SpriteAtlas, (res) => {
					this.scoreNodeOne.getComponent(Sprite).spriteFrame = res.spriteFrames[`${g_Num}`];

					this._countLoad = this._countLoad + 1;
					callback();
				})
			}
		}
	}

	//加载完毕的回调
	loadCallback() {
		if (this._countLoad != this._currowLoadMax || this._isOnLoad == false) {
			return;
		}
		this.playScoreAnim();
	}

	//飘分动画
	playScoreAnim() {
		this.node.scale = new Vec3(0.8, 0.8, 1);
		this.node.position = this.initPosition;

		tween(this.node).stop();
		setTimeout(() => {
			let tweenAfter = tween(this.node)
				.to(0.25, { position: new Vec3(0, 100, 0) }, { easing: 'sineOut' })
				.hide()
			tween(this.node)
				.show()
				.by(0.3, { scale: new Vec3(0.8, 0.8, 1) }, { easing: 'sineIn' })
				.delay(0.5)
				.then(tweenAfter)
				.start()
		}, 0);
	}

	//销毁
	onDestroy() {

	};

}

