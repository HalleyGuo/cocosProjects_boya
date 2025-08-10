
import { EventTouch, Label, Node, ScrollView, Sprite, SpriteAtlas, UITransform, Vec3, _decorator, instantiate, tween, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GConstants } from '../../base/config/GameConstant';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { GJTxt } from './common/GJTxt';
const { ccclass, property, menu } = _decorator;

/**
 * Name = chatPrefabCtr
 * URL = db://assets/package/game/script/chatPrefabCtr.ts
 * Time = Wed May 18 2022 10:30:30 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('chatPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/chatPrefabCtr')
export class chatPrefabCtr extends BaseComponent {

	//常用消息界面
	@property({ tooltip: "常用消息界面", type: Node })
	nodeChat: Node = null!;

	//表情界面
	@property({ tooltip: "表情界面", type: Node })
	nodeFace: Node = null!;

	//聊天消息滚动视图组件
	@property({ tooltip: "聊天消息滚动视图组件", type: ScrollView })
	scrollViewChat: ScrollView = null!;

	//聊天消息滚动条
	@property({ tooltip: "聊天消息滚动条", type: Node })
	scrollBarChat: Node = null!;

	//消息列表父节点
	@property({ tooltip: "消息列表父节点", type: Node })
	nodeChatListPanel: Node = null!;

	//消息子控件
	@property({ tooltip: "消息子控件", type: Node })
	nodeChatItem: Node = null!;



	//表情滚动视图组件
	@property({ tooltip: "表情滚动视图组件", type: ScrollView })
	scrollViewFace: ScrollView = null!;

	//表情滚动条
	@property({ tooltip: "表情滚动条", type: Node })
	scrollBarFace: Node = null!;

	//表情列表父节点
	@property({ tooltip: "表情列表父节点", type: Node })
	nodeFaceListPanel: Node = null!;

	//表情子控件
	@property({ tooltip: "表情子控件", type: Node })
	nodeFaceItem: Node = null!;

	//表情选项Tab
	@property({ tooltip: "表情选项Tab", type: Node })
	nodeFaceTab: Node = null!;

	AniStartPos: Vec3 = null;
	AniEndPos: Vec3 = null;

	nodeItemChatSpanceY = 0; //聊天节点子控件间距(行)
	nodeItemFaceSpanceY = 10; //聊天节点子控件间距(行)
	nodeItemFaceSpanceX = 20; //聊天节点子控件间距(列)
	maxNumLineFace = 3;      //一行3个表情

	currowChooseFaceTab: number = 1;   //当前选择的表情tab

	onLoad() {
		let node = this.node.getChildByName("bg");
		this.AniStartPos = new Vec3(view.getDesignResolutionSize().width / 2, node.position.y, node.position.z)
		this.AniEndPos = new Vec3(node.position.x, node.position.y, node.position.z)

		node.active = true;
		this.runAction(1)
		this.nodeFace.active = false;
		this.nodeChat.active = true;
		this.registerEvent();
		this.updateChatPanel();
		this.updateFacePanel();

		// this.createExpression();
	};
	registerEvent() {
		this.scrollViewChat.node.on(ScrollView.EventType.SCROLLING, this.onScrollingEvent, this);
		this.scrollViewChat.node.on(ScrollView.EventType.SCROLL_BEGAN, this.onScrollBeganEvent, this);
		this.scrollViewFace.node.on(ScrollView.EventType.SCROLLING, this.onScrollingEvent, this);
		this.scrollViewFace.node.on(ScrollView.EventType.SCROLL_BEGAN, this.onScrollBeganEvent, this);

	}
	onScrollingEvent(scrollView: ScrollView) {
	}
	onScrollBeganEvent(scrollView: ScrollView) {
	}

	//更新聊天面板
	updateChatPanel() {
		this.nodeChatListPanel.active = true;
		this.nodeChatListPanel.removeAllChildren();
		let chatList = Utils.nullToDefault(GJTxt.common_chat_list, [])
		if (chatList.length == 0) {
			return;
		}
		let parent = this.nodeChatListPanel;
		let cloneItem = this.nodeChatItem;
		let parentUITransComp = parent.getComponent(UITransform)
		let itemUITransComp = cloneItem.getComponent(UITransform)
		//注意：parent坐标Anor必须为左上角(0,1)
		let startX = parentUITransComp.width / 2;
		let startY = 0 - itemUITransComp.height / 2;
		//先计算父容器总宽高
		//子控件总宽高度
		let countHeight = itemUITransComp.height * chatList.length + (chatList.length - 1) * this.nodeItemChatSpanceY
		let countWidth = parentUITransComp.width
		parentUITransComp.width = countWidth;
		parentUITransComp.height = countHeight;

		for (let i = 0; i < chatList.length; i++) {
			let txt = chatList[i];
			let item = instantiate(cloneItem);
			parent.addChild(item);

			let label = item.getChildByName("Label");
			if (label) {
				label.getComponent(Label).string = txt;
			}
			item.position = new Vec3(startX, startY, 0);
			item["MsgData"] = { msg: txt, index: i + 1 };

			startY = startY - itemUITransComp.height - this.nodeItemChatSpanceY
		}
		this.scrollBarChat.active = countHeight > this.scrollViewChat.getComponent(UITransform).height
	}
	//更新表情面板
	updateFacePanel() {
		this.nodeFaceListPanel.active = true;
		this.nodeFaceTab.active = true;
		this.nodeFaceListPanel.removeAllChildren();

		let parent = this.nodeFaceListPanel;
		let cloneItem = this.nodeFaceItem;
		cloneItem.active = false;
		let parentUITransComp = parent.getComponent(UITransform)
		let itemUITransComp = cloneItem.getComponent(UITransform)
		//注意：parent坐标Anor必须为左上角(0,1)
		let startX = 0 + itemUITransComp.width / 2;
		let startY = 0 - itemUITransComp.height / 2;

		switch (this.currowChooseFaceTab) {
			case 1:
				let maxNormalNum = 15;
				//计算出的行的数量
				let lineNum = Math.ceil(maxNormalNum / this.maxNumLineFace);
				//先计算父容器总宽高
				//子控件总宽高度
				let countHeight = itemUITransComp.height * lineNum + (lineNum - 1) * this.nodeItemFaceSpanceY
				let countWidth = parentUITransComp.width
				parentUITransComp.width = countWidth;
				parentUITransComp.height = countHeight;
				this.getPreLoaderRes(GJRes.Common_GameFace_Normal.bundle, GJRes.Common_GameFace_Normal.path, SpriteAtlas, (res) => {
					for (let i = 1; i <= 15; i++) {
						let item = instantiate(cloneItem);
						item.active = true;
						parent.addChild(item);
						let isChangeLine = false;
						if (i % this.maxNumLineFace == 0) {
							startX = startX + (this.maxNumLineFace - 2) * (this.nodeItemFaceSpanceX + itemUITransComp.width)
							isChangeLine = true;
						} else {
							startX = startX + (i % this.maxNumLineFace - 1) * (this.nodeItemFaceSpanceX + itemUITransComp.width)
						}
						item.position = new Vec3(startX, startY, 0);
						let nodePng = item.getChildByName("expression")

						let indexArray = GConstants.ChatEmojiAniIndex;
						let index = indexArray[i];
						if (nodePng) {
							nodePng.getComponent(Sprite).spriteFrame = res.spriteFrames[`expression${index}`];
						}
						item["Index"] = index;
						if (isChangeLine) {
							startX = 0 + itemUITransComp.width / 2
							startY = startY - itemUITransComp.height - this.nodeItemFaceSpanceY;
						}
					}
				})

				this.scrollBarFace.active = countHeight > this.scrollViewFace.getComponent(UITransform).height
				break;
			case 2:

				break;
			case 3:

				break;

			default:
				this.scrollBarFace.active = false;
				break;
		}
	}
	//点击了聊天item
	onClickItmChat(e: any) {
		this.nodeChat.active = true;
		this.nodeFace.active = false;

		// this.updateChatPanel();
	}

	//点击了表情item
	onClickItmFace(e: any) {
		this.nodeChat.active = false;
		this.nodeFace.active = true;
		this.updateFacePanel();
	}
	//点击了表情Tab
	onClickFaceTab(event: EventTouch = null) {
		let node: Node = event.getCurrentTarget();

		let tab = Number(node.name)
		if (isNaN(tab)) {
			tab = 1;
		}
		this.currowChooseFaceTab = tab;
		this.updateFacePanel;
	}

	//点击语音消息
	onChatItemClick(event: EventTouch) {
		this.closeSelf()
		let node: Node = event.getCurrentTarget();
		if (node["MsgData"]) {
			EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_CHAT, node["MsgData"])
		}
	}

	//点击表情
	onFaceItemClick(event: EventTouch) {
		this.closeSelf()
		let node: Node = event.getCurrentTarget();
		if (node["Index"]) {
			EventManager.dispatch(GJEvent.NET_REQ_GAME_USER_FACE, this.currowChooseFaceTab, node["Index"])
		}
	}
	runAction(type) {
		let node = this.node.getChildByName("bg");
		if (type == 1) {
			node.position = this.AniEndPos;
			tween(node)
				.to(0.3, { position: this.AniStartPos })
				.start()
		} else if (type == 2) {
			tween(node)
				.to(0.2, { position: this.AniEndPos })
				.call(() => {
					this.node.destroy();
				})
				.start()
		}
	}
	//关闭本界面
	closeSelf(event: EventTouch = null) {
		this.runAction(2)
	}

	//销毁
	onDestroy() {

	};

}

