
import { instantiate, Label, Layout, Node, Sprite, _decorator } from 'cc';
import { inf_GetPropItem } from '../../../framework/InterfaceDefines';
import { DelegateComponent } from '../../../framework/layer/DelegateComponent';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = getPropCtr
 * URL = db://assets/resources/prefab/Receive pop-up_Ctr.ts
 * Time = Wed Apr 13 2022 16:24:24 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 领取奖励弹窗
 */

@ccclass('getPropCtr')

//方便编辑器识别的菜单项目
@menu('prefab/common/getPropCtr')

export class getPropCtr extends BaseComponent {

	//道具父节点
	@property({ tooltip: "用户头像框", type: Node })
	private itemLayer: Node | null = null;
	//道具节点
	@property({ tooltip: "道具节点", type: Node })
	private itemNode: Node | null = null;

	//奖品数据
	private awardData: Array<inf_GetPropItem> = [];

	onLoad() {
		this.getComp();
		this.initView();
		this.updateView()
	};

	getComp() {
		let comp = this.node.getComponent(DelegateComponent);
		if (comp) {
			this.awardData = comp.getParams()
		}
		this.awardData = Utils.table_verify(this.awardData, true);
	}
	initView() {
		this.itemNode.active = false
	}
	start() {

	};

	updateView() {
		if (Utils.table_isEmpty(this.awardData)) {
			for (let item of this.itemLayer.children) {
				item.destroy()
			}
			return
		}
		let max: number = this.awardData.length
		let childLength: number = this.itemLayer.children.length
		let childs = this.itemLayer.children
		if (max < childLength) {
			max = childLength;
		}
		for (let i = (max - 1); i >= 0; i--) {
			let nodeItem = childs[i]
			if (nodeItem && !this.awardData[i]) {
				nodeItem.destroy();
			}
		}
		for (let j = 0; j < this.awardData.length; j++) {
			let data: object = this.awardData[j]
			let nodeItem = childs[j]
			if (!nodeItem) {
				nodeItem = instantiate(this.itemNode);
				this.itemLayer.addChild(nodeItem)
			}

			let type = data['type'];
			let num = data['num'];
			let name = data['name'];
			let str = "";
			if (!Utils.string_isEmpty(name)) {
				if (num > 1) {
					str = name + "X" + String(num);
				} else {
					str = name;
				}
			} else {
				str = String(num);
			}


			let itemName = nodeItem.getChildByName('num').getComponent(Label)
			let itemCoin = nodeItem.getChildByName('icon').getComponent(Sprite)
			itemName.string = str;
			itemCoin.node.active = false;

			this.getPreLoaderRemoteRes(data['icon'], '.png', (imageAsset) => {
				if (!imageAsset) { //资源可能还在加载中
					return
				}
				if (!itemCoin.node || itemCoin.node.isValid == false) {
					return;
				}
				let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
				if (spriteFrame) {
					itemCoin.spriteFrame = spriteFrame;
					itemCoin.node.active = true;
				}
			});
			nodeItem.active = true
		}
		this.itemLayer.getComponent(Layout).updateLayout();
		this.itemLayer.active = true;
	}

	onClickClose(event) {
		this.node.destroy()
	}

	// onClickClose(e: any, custom: string) {
	// 	this.node.destroy();
	// 	EventManager.dispatch(AppEvent.VIEW_UI_CLOSE, UIID.LimitGiftPrefab);
	// }


	//销毁
	onDestroy() {

	};

}

