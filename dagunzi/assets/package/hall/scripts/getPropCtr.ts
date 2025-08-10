
import { instantiate, Label, Layout, Node, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { inf_GetPropItem } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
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
	@property({ tooltip: "道具父节点", type: Node })
	private itemLayer: Node | null = null;
	//道具节点
	@property({ tooltip: "道具节点", type: Node })
	private itemNode: Node | null = null;

	//道具父节点滚动
	@property({ tooltip: "scrollView", type: Node })
	private scrollView: Node | null = null;

	//scrollView内容
	@property({ tooltip: "scrollView内容", type: Node })
	private scrollViewContent: Node | null = null;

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
		this.scrollView.active = false;
		this.itemLayer.active = false;
		let max: number = this.awardData.length;
		if(max > 6){
			this.scrollViewContent.destroyAllChildren();
			for (let j = 0; j < max; j++) {
				let data: object = this.awardData[j]
				let nodeItem = instantiate(this.itemNode);
				let num = data['num'];
				let name = data['name'];
				let itemNum = nodeItem.getChildByName('num').getComponent(Label)
				let itemName = nodeItem.getChildByName('name').getComponent(Label)
				let itemCoin = nodeItem.getChildByName('icon')
				itemNum.string = "x" + String(num || 0);
				itemName.string = name || '';
				itemCoin.getComponent(SpriteLoad).setRemoteUrl(data['icon'], () => {});
				nodeItem.active = true;
				this.scrollViewContent.addChild(nodeItem);
			}
			this.scrollView.active = true;
		}else{
			// 奖励个数小于等于6，直接显示全部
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
			for (let j = 0; j < max; j++) {
				let data: object = this.awardData[j]
				let nodeItem = childs[j]
				if (!nodeItem) {
					nodeItem = instantiate(this.itemNode);
					this.itemLayer.addChild(nodeItem)
				}
				let num = data['num'];
				let name = data['name'];
				let itemNum = nodeItem.getChildByName('num').getComponent(Label)
				let itemName = nodeItem.getChildByName('name').getComponent(Label)
				let itemCoin = nodeItem.getChildByName('icon')
				itemNum.string = "x" + String(num || 0);
				itemName.string = name || '';
				itemCoin.getComponent(SpriteLoad).setRemoteUrl(data['icon'], () => {});
				nodeItem.active = true
			}
			this.itemLayer.getComponent(Layout).updateLayout();
			this.itemLayer.active = true;
		}
		
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.GetGoods);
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

