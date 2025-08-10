
import { EventTouch, Label, Node, Sprite, _decorator } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = limitGiftCtr
 * URL = db://assets/resources/prefab/limitGiftCtr.ts
 * Time = Mon Apr 11 2022 15:32:28 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('limitGiftCtr')

//方便编辑器识别的菜单项目
@menu('prefab/activity/limitGift')

export class limitGiftCtr extends BaseComponent {

	@property(Node)
	buyNode: Node = null!;

	@property(Node)
	bgNode: Node = null!;

	//活动时间
	@property(Label)
	activityTime: Label = null!;
	//商品道具节点
	@property(Node)
	levelGift: Node = null!;
	//道具
	@property(Node)
	goods_1: Node = null!;
	//道具
	@property(Node)
	goods_2: Node = null!;
	//道具
	@property(Node)
	goods_3: Node = null!;

	//限时折扣礼包数据
	_holidaysGiftPackageData = null;
	//当前选中的商品节点
	_currowChooseIndex = null;

	//道具节点
	_goodsGiftArray = [];

	//远端背景资源缓存
	bgRes = null;
	//远端礼包资源缓存
	giftRes = [];

	/**
	 *
	 */
	constructor() {
		super();
		this.preLoadRemote();
	}

	preLoadRemote() {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		let self = this;
		this._holidaysGiftPackageData = Utils.table_verify(GCache.Activity.getHolidaysGiftPackage());
		if (this._holidaysGiftPackageData) {
			if (Utils.string_isEmpty(this._holidaysGiftPackageData["basemap"]) == false) {
				resLoader.loadRemote(this._holidaysGiftPackageData["basemap"], { ext: `.jpg` }, (err, imageAsset) => {
					if (!imageAsset) { //资源可能还在加载中
						return
					}
					self.bgRes = imageAsset;
					self.refreshImageBg();
				});
			}
			if (Utils.table_isEmpty(this._holidaysGiftPackageData["giftpack"]) == false) {
				for (let index = 0; index < 3; index++) {
					let goodGift = this._holidaysGiftPackageData["giftpack"][index];
					if (goodGift) {
						//加载远端资源图
						if (goodGift["icon"] && goodGift["icon"] != "") {
							resLoader.loadRemote(goodGift["icon"], { ext: `.jpg` }, (err, imageAsset) => {
								if (!imageAsset) { //资源可能还在加载中
									return
								}
								self.giftRes[index] = imageAsset;
								self.refreshImageGift(index);
							})
						}

					}

				}
			}
		}
	}

	onLoad() {
		this.activityTime.node.active = false;
		this._goodsGiftArray = [
			this.goods_1,
			this.goods_2,
			this.goods_3
		]
		this.updateView()
		EventManager.dispatch(AppEvent.NET_REQ_HOLIDAYS_GIFTPACKAGE)
	};
	//初始化模块事件
	onInitModuleEvent() {
		//限时礼包活动更新
		this.addModelListener(AppEvent.ACTIVITY_UPDATE_HOLIDAYSGIFTPACKAGE, this.updateView)
	}
	start() {

	};
	//更新界面
	updateView() {
		let self = this;
		//更新活动背景图
		if (this._holidaysGiftPackageData && this._holidaysGiftPackageData["basemap"] != "") {
			this.refreshImageBg();

			resLoader.loadRemote(this._holidaysGiftPackageData["basemap"], { ext: `.jpg` }, (err, imageAsset) => {
				if (!imageAsset) { //资源可能还在加载中
					return
				}
				self.bgRes = imageAsset;
				self.refreshImageBg();
			});
		}

		//更新购买按钮图
		if (this._holidaysGiftPackageData && this._holidaysGiftPackageData["giftpack"] != null) {
			let item = this._holidaysGiftPackageData["giftpack"];
			if (item[0].buyBtnIcon) {
				resLoader.loadRemote(item[0].buyBtnIcon, { ext: `.jpg` }, (err, imageAsset) => {
					if (!imageAsset) { //资源可能还在加载中
						return
					}
					if (!self.node || self.node.isValid == false) {
						return;
					}
					let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
					if (spriteFrame) {
						this.buyNode.getComponent(Sprite).spriteFrame = spriteFrame;
					}
				});
				this.buyNode.active = true;
			}

		} else {
			this.buyNode.active = false;
		}
		//更新活动时间
		this.activityTime.string = `${GameTxt.activity_holidaysgift_time}${this._holidaysGiftPackageData["sedate"] || ""}`
		//更新商品信息
		if (!this._currowChooseIndex) {
			this._currowChooseIndex = 0
			let Checkmark = this._goodsGiftArray[this._currowChooseIndex].getChildByName("Checkmark")
			if (Checkmark) {
				Checkmark.active = true
			}

		}
		for (let index = 0; index < this._goodsGiftArray.length; index++) {
			let Checkmark = this._goodsGiftArray[index].getChildByName("Checkmark")
			if (Checkmark) {
				this._goodsGiftArray[index]["Checkmark"] = Checkmark
			}
			if (!this._currowChooseIndex) {
				this._currowChooseIndex = 0
				if (this._goodsGiftArray[this._currowChooseIndex]["Checkmark"]) {
					this._goodsGiftArray[this._currowChooseIndex]["Checkmark"].active = true
				}
			}

			if (this._currowChooseIndex != index) {
				Checkmark.active = false;

			}
		}

		//这里要更新道具显示
		if (this._holidaysGiftPackageData["giftpack"]) {
			for (let index = 0; index < this._goodsGiftArray.length; index++) {
				let goodGift = this._holidaysGiftPackageData["giftpack"][index];
				this._goodsGiftArray[index].getComponent(Sprite).spriteFrame = Utils.image_ImageAssetToSpriteFrame(this.giftRes[index]);
				if (goodGift) {
					//加载远端资源图
					this._goodsGiftArray[index]["GoodsGift"] = goodGift
					if (goodGift["icon"] && goodGift["icon"] != "") {
						resLoader.loadRemote(goodGift["icon"], { ext: `.jpg` }, (err, imageAsset) => {
							if (!imageAsset) { //资源可能还在加载中
								return
							}
							self.giftRes[index] = imageAsset;
							self.refreshImageGift(index);
						})
					}

					this._goodsGiftArray[index].active = true
				} else {
					this._goodsGiftArray[index].active = false
				}

			}
			this.levelGift.active = true
			this.buyNode.active = true
			this.updateBtnBuy()
		} else {
			this.levelGift.active = false
			this.buyNode.active = false
		}

	}
	//刷新背景
	refreshImageBg() {
		if (this.bgRes && this.bgNode && this.bgNode.active == true) {
			this.bgNode.getComponent(Sprite).spriteFrame = Utils.image_ImageAssetToSpriteFrame(this.bgRes);
		}
	}
	//刷新礼包图片
	refreshImageGift(index: number = null) {
		if (this.giftRes.length > 0 && this._goodsGiftArray.length > 0 && this.node && this.node.active == true) {
			if (index != null && this.giftRes[index]) {
				this._goodsGiftArray[index].getComponent(Sprite).spriteFrame = Utils.image_ImageAssetToSpriteFrame(this.giftRes[index]);
			} else {
				for (let index = 0; index < this._goodsGiftArray.length; index++) {
					if (this.giftRes[index]) {
						this._goodsGiftArray[index].getComponent(Sprite).spriteFrame = Utils.image_ImageAssetToSpriteFrame(this.giftRes[index]);
					}
				}
			}
		}
	}

	//商品的点击
	onClickGoods(event: EventTouch, custom: string) {
		let node = event.getCurrentTarget()

		let Checkmark = node.getChildByName("Checkmark")
		if (Checkmark) {
			Checkmark.active = true
		}
		if (this._currowChooseIndex) {
			let Checkmark = this._goodsGiftArray[this._currowChooseIndex]["Checkmark"]
			if (Checkmark) {
				Checkmark.active = false
			}
		}
		for (let index = 0; index < this._goodsGiftArray.length; index++) {
			if (node.name == this._goodsGiftArray[index].name) {
				this._currowChooseIndex = index
				break;
			}
		}
		this.updateBtnBuy()

	}
	//购买商品
	onClickBuyGoods(event: EventTouch, custom: string) {
		if (Utils.isNotNull(this._currowChooseIndex, this._goodsGiftArray[this._currowChooseIndex]["GoodsGift"])) {
			if (GCache.Activity.checkHaveHolidaysGiftPackage() == false) {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.activity_outtime })
				return
			}
			let gid = this._goodsGiftArray[this._currowChooseIndex]["GoodsGift"]["gid"];
			//支付场景赋值
			GCache.CurrowPaySceneType = GConstants.UBPaySceneConfig.KHolidayGifg;
			//发起支付
			EventManager.dispatch(AppEvent.OTHER_PAY_WILL, GConstants.GoodsListID.limitPack, gid);
			//支付完成 关闭自身
			EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.LimitGiftPrefab);
		}
	}
	//关闭自身
	onClickClose(event: EventTouch, custom: string) {
		EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.LimitGiftPrefab);
	}
	//更新购买按钮的显示
	updateBtnBuy() {
		//加载远端资源图
		if (!Utils.isNull(this._currowChooseIndex) && !Utils.isNull(this._goodsGiftArray[this._currowChooseIndex]["GoodsGift"])) {
			let cData = this._goodsGiftArray[this._currowChooseIndex]["GoodsGift"]

		}
		let self = this;
		let btnIcon = null;
		let buyBtnIcon = null;
		if (this._holidaysGiftPackageData) {
			btnIcon = this._holidaysGiftPackageData["giftpack"][this._currowChooseIndex].icon;
			buyBtnIcon = this._holidaysGiftPackageData["giftpack"][this._currowChooseIndex].buyBtnIcon
		}
		if (buyBtnIcon && buyBtnIcon != "") {
			resLoader.loadRemote(buyBtnIcon, { ext: `.jpg` }, (err, imageAsset) => {
				if (!imageAsset || err) { //资源可能还在加载中
					return
				}
				if (!self.node || self.node.isValid == false) {
					return;
				}
				let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
				if (spriteFrame) {
					self.buyNode.getComponent(Sprite).spriteFrame = spriteFrame;
				}
				self.buyNode.active = true;
			});
		} else {
			this.buyNode.active = false;
		}


	}
}

