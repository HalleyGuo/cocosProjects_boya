
import { Button, Color, EventTouch, Node, Sprite, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import { GoodsListID, UBPaySceneConfig } from '../../../config/GameConstant';
import { resLoader } from '../../../framework/loader/ResLoader';
import { EventManager } from '../../../framework/manager/EventManager';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { DGZEvent } from '../common/DGZEvent';
import { DGZTxt } from '../common/DGZTxt';
const { ccclass, property, menu } = _decorator;

/**
 * Name = bankupGiftCtr
 * URL = db://assets/resources/prefab/bankupGiftCtr.ts
 * Time = Mon Apr 11 2022 15:05:47 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 破产礼包
 */

@ccclass('bankupGiftCtr')

//方便编辑器识别的菜单项目
@menu('prefab/activity/bankupGift')
export class bankupGiftCtr extends BaseComponent {


	//购买按钮节点
	@property(Node)
	buyBtnNode: Node = null!;

	//领取按钮节点
	@property(Node)
	getMoneyBtnNode: Node = null!;

	//logo节点
	@property(Node)
	logoNode: Node = null!;

	//背景节点
	@property(Node)
	BGNode: Node = null!;

	//道具
	@property(Node)
	item_1: Node = null!;
	//道具
	@property(Node)
	item_2: Node = null!;
	//道具
	@property(Node)
	item_3: Node = null!;

	//破产数据缓存
	_bankrupFeedbackData = null;


	//当前选中的商品节点
	_currowChooseIndex = null;

	//道具节点
	_goodsGiftArray = [];

	onLoad() {
		this._goodsGiftArray = [
			this.item_1,
			this.item_2,
			this.item_3
		]
		this.updataBankUpData();
		this.updateView()
	};

	start() {

	};

	//初始化模块事件
	onInitModuleEvent() {
		//领取补助结果返回
		this.addModelListener(DGZEvent.ACTIVITY_BANKUP_BACK, this.getOnGetMoneyCallBack)
	}

	//更新破产配置
	updataBankUpData() {
		if (GCache.Activity && GCache.Activity.getNewBankUpGiftConf()) {
			this._bankrupFeedbackData = GCache.Activity.getNewBankUpGiftConf();
			// console.log(GCache.Activity.getNewBankUpGiftConf(), GCache.BankrupData.getBankUpFeedbackData(), "破产配置")
		} else {
			// console.log(GCache.Activity.getNewBankUpGiftConf(), GCache.BankrupData.getBankUpFeedbackData(), "无破产配置")
		}
	}

	//更新界面
	updateView() {
		let self = this;
		let giftPack = null;
		if (this._bankrupFeedbackData) {
			giftPack = this._bankrupFeedbackData["giftPack"];
		}

		//更新商品信息
		for (let index = 0; index < this._goodsGiftArray.length; index++) {
			let Checkmark = this._goodsGiftArray[index]
			if (Checkmark) {
				this._goodsGiftArray[index] = Checkmark
			}
			if (this._currowChooseIndex == null || this._currowChooseIndex < 0) {
				this._currowChooseIndex = -1
			} else {
				if (this._goodsGiftArray[this._currowChooseIndex]) {
					this._goodsGiftArray[this._currowChooseIndex].getComponent(Sprite).color = new Color(136, 136, 136);
				}
			}

			if (this._currowChooseIndex != index) {
				Checkmark.getComponent(Sprite).color = new Color(255, 255, 255);

			}
		}

		//商品显示
		if (giftPack && giftPack.length != 0) {
			let len = giftPack.length;
			for (let index = 0; index < len; index++) {
				let icon = giftPack[index].icon;
				if (icon) {
					//加载远端资源图
					if (icon && icon != "") {
						resLoader.loadRemote(icon, { ext: `.jpg` }, (err, imageAsset) => {
							if (!imageAsset) { //资源可能还在加载中
								return
							}
							if (!self.node || self.node.isValid == false) {
								return;
							}
							let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
							if (spriteFrame) {
								this._goodsGiftArray[index].getComponent(Sprite).spriteFrame = spriteFrame;
							}
						})
					}
				}

			}
		}



	}

	//购买商品
	onClickBuyGoods(event: EventTouch, custom: string) {
		if (this._currowChooseIndex == -1 || this._currowChooseIndex == null) {
			EventManager.dispatch(DGZEvent.SYS_TOAST_TIP, DGZTxt.not_choose_goodgift);
			return;
		}
		if (Utils.isNotNull(this._currowChooseIndex, this._bankrupFeedbackData["giftPack"][this._currowChooseIndex])) {
			//支付场景赋值
			GCache.CurrowPaySceneType = UBPaySceneConfig.KRoomBrokenRecharge;
			let gid = this._bankrupFeedbackData["giftPack"][this._currowChooseIndex]["id"];
			//发起支付
			EventManager.dispatch(DGZEvent.OTHER_PAY_WILL, GoodsListID.Bankruptcy, gid);
			//支付完成 关闭自身
			this.node.destroy();
		}
	}

	//商品的点击
	onClickGoods(event: EventTouch) {
		let Checkmark = event.getCurrentTarget()
		if (Checkmark) {
			Checkmark.getComponent(Sprite).color = new Color(136, 136, 136);
		}
		if (this._currowChooseIndex) {
			let CheckNode = this._goodsGiftArray[this._currowChooseIndex]
			if (CheckNode) {
				CheckNode.getComponent(Sprite).color = new Color(255, 255, 255);
			}
			this._currowChooseIndex = -1;
		}
		for (let index = 0; index < this._goodsGiftArray.length; index++) {
			if (Checkmark.name == this._goodsGiftArray[index].name) {
				this._currowChooseIndex = index
			} else {
				this._goodsGiftArray[index].getComponent(Sprite).color = new Color(255, 255, 255);
			}
		}
	}

	//返回大厅
	onClickReturn() {
		EventManager.dispatch(DGZEvent.GAME_GOTO_EXIT);
	}

	//领取补助
	onClickGetMoney() {
		//领取救济金
		EventManager.dispatch(DGZEvent.NET_REQ_BANKRUPT);
	}

	//领取补助返回
	getOnGetMoneyCallBack(event, isSuccess, packetInfo) {
		if (isSuccess) {
			this.getMoneyBtnNode.getComponent(Button).interactable = false;
		}

	}

	onMaskClick() {
		this.node.destroy();
	}

	//销毁
	onDestroy() {

	};

}

