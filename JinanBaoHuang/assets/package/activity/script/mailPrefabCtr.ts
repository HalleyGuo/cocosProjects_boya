
import { Button, EventTouch, Label, Layout, Node, NodeEventType, ScrollView, Sprite, UITransform, _decorator, instantiate } from 'cc';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_PopWindowParams } from '../../base/framework/InterfaceDefines';
import { Encrypt } from '../../base/framework/crypto/Encrypto';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';

const { ccclass, property, menu } = _decorator;

/**
 * Name = mailPrefabCtr
 * URL = db://assets/package/hall/scripts/mailPrefabCtr.ts
 * Time = Wed Sep 14 2022 09:54:06 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('mailPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/activity/mailPrefabCtr')
export class mailPrefabCtr extends BaseComponent {

	@property({ tooltip: "顶部节点", type: Node })
	private topNode: Node | null = null;
	@property({ tooltip: "内容区域节点", type: Node })
	private contentNode: Node | null = null;

	//左边邮件Item
	@property({ tooltip: "左边邮件Item", type: Node })
	private mailItem: Node | null = null;

	//左边邮件Layer
	@property({ tooltip: "左边邮件Layer", type: Node })
	private mailLayer: Node | null = null;

	//无邮件显示节点
	@property({ tooltip: "无邮件显示节点", type: Node })
	private noMailNode: Node | null = null;

	//邮件显示
	@property({ tooltip: "邮件显示", type: Node })
	private mailLayout: Node | null = null;

	//邮件标题
	@property({ tooltip: "邮件标题", type: Label })
	private mailTitle: Label | null = null;

	// 邮件内容滚动节点 - 无道具
	@property({ tooltip: "邮件内容滚动节点 - 无道具", type: Node })
	private noMailScrollView: Node | null = null;
	//邮件内容文本-无道具
	@property({ tooltip: "邮件内容文本-无道具", type: Label })
	private noMailContent: Label | null = null;
	// 邮件内容滚动节点 - 有道具
	@property({ tooltip: "邮件内容滚动节点 - 有道具", type: Node })
	private hasMailScrollView: Node | null = null;
	//邮件内容文本-有道具
	@property({ tooltip: "邮件内容文本-有道具", type: Label })
	private hasMailContent: Label | null = null;

	//邮件内容-无道具
	@property({ tooltip: "邮件内容-无道具", type: Node })
	private noMailLayout: Node | null = null;
	//邮件内容-有道具
	@property({ tooltip: "邮件内容-有道具", type: Node })
	private hasMailLayout: Node | null = null;

	//邮件内容按钮-无道具
	@property({ tooltip: "邮件内容按钮-无道具", type: Button })
	private noMailBtn: Button | null = null;
	//邮件内容按钮-有道具-领取
	@property({ tooltip: "邮件内容按钮-有道具", type: Button })
	private hasMailReceiveBtn: Button | null = null;
	//邮件内容按钮-有道具-删除
	@property({ tooltip: "邮件内容按钮-有道具", type: Button })
	private hasMailDeleteBtn: Button | null = null;

	@property({ tooltip: "道具列表", type: ScrollView })
	private itemList: ScrollView | null = null;
	//道具列表
	@property({ tooltip: "道具列表", type: Node })
	private itemLayer: Node | null = null;
	//道具Item
	@property({ tooltip: "道具Item", type: Node })
	private itemNode: Node | null = null;


	//邮件数量显示
	@property({ tooltip: "用户头像框", type: Label })
	private mailNum: Label | null = null;
	//一键领取按钮
	@property({ tooltip: "一键领取按钮", type: Button })
	private receiveBtn: Button | null = null;

	//删除已读按钮
	@property({ tooltip: "删除已读按钮", type: Button })
	private deleteBtn: Button | null = null;
	// //已读图片
	// @property({ tooltip: "已读图片", type: SpriteFrame })
	// private readImg: SpriteFrame | null = null;
	// //未读图片
	// @property({ tooltip: "未读图片", type: SpriteFrame })
	// private unDeadImg: SpriteFrame | null = null;
	//已领取图片
	// @property({ tooltip: "已领取图片", type: SpriteFrame })
	// private receiveImg: SpriteFrame | null = null;
	// //未领取图片
	// @property({ tooltip: "未领取图片", type: SpriteFrame })
	// private unReceiveImg: SpriteFrame | null = null;


	// 邮件奖励listview的宽度
	private award_listView_w = 0;
	//邮件数据缓存
	mailData = [];

	/**当前展示内容*/
	//下标
	curentIndex = null
	//数据
	currentData = null
	currentItem = null;

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		//刷新邮件界面
		this.addModelListener(AppEvent.NOTIFY_EMAIL_CHANGE, this.updateView);
		//请求领奖成功
		this.addModelListener(AppEvent.NET_RESP_EMAIL_REWARD, this.respGetAward);
		//请求一键领取邮件奖励回调
		this.addModelListener(AppEvent.NET_RESP_EMAIL_REWARD_ALL, this.respOneClickClaim);
		//请求删除邮件返回
		this.addModelListener(AppEvent.NET_RESP_EMAIL_DELETE, this.respEmailDelete)
	}

	onLoad() {
		this.initData();
		this.initView();
	};

	start() {
		//请求拉取信箱数据
		EventManager.dispatch(AppEvent.NET_CMD_REQ_WATCH);
		this._updatePos();
	};

	initData() {
		this.mailData = GCache.MailInfo.sortMsgData(GCache.MailInfo.MailData);
	}

	initView() {
		// 监听奖励内容大小更新scrollView的大小，解决居中问题
		this.itemLayer.on(NodeEventType.SIZE_CHANGED,this.resizeListSize,this)
		if (Utils.table_isEmpty(this.mailData)) {
			this.mailLayout.active = false;
			this.noMailNode.active = true;
			this.mailNum.string = `0/100`;
		} else {
			let len = this.mailData.length;
			for (let i = 0; i < this.mailData.length; i++) {
				let data = this.mailData[i];
				if (data.status == GConstants.MsgStatus.MSG_STATUS_DELETE) {
					len--;
				}
			}
				
			this.mailNum.string = `${len}/100`;
		}
		this.award_listView_w = this.itemList.getComponent(UITransform).width
		this.showView();
		this.setReadDeleteBtn()
	}
 
	// 对齐顶部状态栏位置
    _updatePos(){
        // let rect = AppControler.getInstance().getTopBarRect()
        // if(rect != null){
        //     let top_widget = this.topNode.getComponent(Widget)
        //     let top_trans = this.topNode.getComponent(UITransform)
        //     let msg_widget = this.contentNode.getComponent(Widget)
        //     let msg_trans = this.contentNode.getComponent(UITransform)
        //     // top_widget.top = rect.top; // 顶部菜单位置
        //     top_trans.height = rect.height + rect.top; // 顶部菜单位置大小
        //     msg_widget.top = top_trans.height + 20; // 中间区域内容位置
		// 	top_widget.updateAlignment();
		// 	msg_widget.updateAlignment();
        // }
    }

	showView() {
		this.mailLayer.removeAllChildren();
		this.mailData = GCache.MailInfo.sortMsgData(GCache.MailInfo.MailData);
		if (Utils.table_isEmpty(this.mailData)) {
			return;
		}
		this.noMailNode.active = false;
		let maxlenth;
		if (this.mailData.length > GConstants.MessageMaxNum) {
			maxlenth = GConstants.MessageMaxNum;
		} else {
			maxlenth = this.mailData.length;
		}
		if (this.curentIndex != null) {
			let oldID = null;
			if (this.currentData&&this.currentData.id) {
				oldID = this.currentData.id;
			}
			let newDataArr = this.getMailDataByID(oldID);
			if (newDataArr) {
				this.curentIndex = newDataArr[1];
				this.currentData = newDataArr[0];
			} else {
				this.curentIndex = null;
				this.currentData = null;
			}
		}

		let len = maxlenth
		for (let i = 0; i < maxlenth; i++) {
			let mailStatus = this.mailData[i].status;
			let data = this.mailData[i]
			let node = instantiate(this.mailItem);
			this.mailLayer.addChild(node);
			node["mailData"] = this.mailData[i];
			node["index"] = i;
			node.name = data.id;
			let img_new = node.getChildByName("img_new");
			// let img_gift = node.getChildByName("img_gift");
			if (this.curentIndex == null && i == 0) {
				// let currentData = this.mailData[0];
				// this.initRightView(currentData);
				// 记录一下当前展示内容的下标
				this.curentIndex = i;
				this.updateCurrentData()
			} else if (this.curentIndex != null && this.curentIndex == i) {
				// let currentData = this.mailData[i];
				// //界面打开状态
				// this.initRightView(currentData);
				this.updateCurrentData();
			}
			//设置标题
			let titleNode = node.getChildByName("label_title");
			titleNode.getComponent(Label).string = data.title + "  ";
			// let giftImg = node.getChildByName("titleLayout").getChildByName("gift");
			// let msgNode = node.getChildByName("label_msg");
			// msgNode.getComponent(Label).string = data.body;

			//设置日期
			let timeNode = node.getChildByName("label_time");
			let time = "";
			if (data.time != null) {
				let timeArray = Utils.timeToDataArray(data.time, true);
				time = Utils.string_format(`{0}-{1}  {2}:{3}`,timeArray["month"], timeArray["day"], timeArray["hour"], timeArray["minutes"]);
			}
			timeNode.getComponent(Label).string = time;

			//显示 new 标识图片,是否打开,是否领取标识
			let awardArr = Encrypt.JsonDecode(data.awards);
			// let giftSprite = img_gift.getComponent(Sprite);
			if (mailStatus == GConstants.MsgStatus.MSG_STATUS_FRESH) {
				img_new.active = true;
				// giftSprite.spriteFrame = this.unDeadImg
				// if (Utils.table_isEmpty(awardArr)) {
				// 	// giftImg.active = false;
				// }else{
				// 	giftImg.active = true;
				// 	giftImg.getComponent(Sprite).spriteFrame = this.unReceiveImg
				// }
			} else if (mailStatus == GConstants.MsgStatus.MSG_STATUS_READ) {
				// giftSprite.spriteFrame = this.readImg
				// if (Utils.table_isEmpty(awardArr)) {
				// 	giftImg.active = false;
				// }else{
				// 	giftImg.active = true;
				// 	giftImg.getComponent(Sprite).spriteFrame = this.receiveImg
				// }
				img_new.active = false;
			} else if (mailStatus == GConstants.MsgStatus.MSG_STATUS_DELETE) {
				this.mailLayer.removeChild(node);
				len--;
			} else {
				// giftSprite.spriteFrame = this.readImg
				img_new.active = false;
				// giftImg.active = true;
				// giftImg.getComponent(Sprite).spriteFrame = this.receiveImg
			}
			node.active = true;

		}
		this.mailLayer.getComponent(Layout).updateLayout();
		//更新右边邮件总数
		console.log("邮件总数:", len);
		this.mailNum.string = `${len}/100`;
	}



	/**
	 * 渲染邮件内容区域
	 * @param dataList 
	 */
	initRightView(dataList) {
		this.itemLayer.removeAllChildren();
		this.resizeListSize()
		this.noMailLayout.active = false;
		this.hasMailLayout.active = false;
		//设置邮件标题
		this.mailTitle.string = dataList.title;
		let show_layout;
		let awardArr = Encrypt.JsonDecode(dataList.awards);
		console.log("更新邮件数据:",dataList);
		//先判断是否带附件
		if (!Utils.table_isEmpty(awardArr)) {
			this.itemList.node.active = true;
			this.hasMailContent.string = dataList.body;
			this.hasMailScrollView.getComponent(ScrollView).scrollToTop();
			this.hasMailLayout.active = true;
			show_layout = this.hasMailLayout;
			for (let i = 0; i < awardArr.length; i++) {
				let v = awardArr[i];
				let node = instantiate(this.itemNode);
				node.active = true;
				this.itemLayer.addChild(node);
				let numLabel = node.getChildByName("label_num");
				let img_item = node.getChildByName("img_item");
				let propType = Utils.number_valueOf(v['type'], 0);
				let conf = GCache.PropsConf.getPropsInfoById(propType);
				numLabel.getComponent(Label).string = "x"+Utils.string_moneyToShortNumber(v.num,true);
				if (dataList.status == GConstants.MsgStatus.MSG_STATUS_HANDLED) {
					//已领取
					node.getComponent(Sprite).grayscale = true;  //领取状态 道具置灰
					img_item.getComponent(Sprite).grayscale = true;
				}
				let url = GCache.PropsConf.getPropIconUrlByID(propType)
				this.setSpriteFrame(img_item, url);
			}
			if (dataList.status == GConstants.MsgStatus.MSG_STATUS_HANDLED) {
				this.hasMailDeleteBtn.enabled = true;
				this.hasMailDeleteBtn.node.active = true;
				this.hasMailReceiveBtn.enabled = false;
				this.hasMailReceiveBtn.node.active = false;
			} else {
				this.hasMailDeleteBtn.enabled = false;
				this.hasMailDeleteBtn.node.active = false;
				this.hasMailReceiveBtn.enabled = true;
				this.hasMailReceiveBtn.node.active = true;
			}
		} else {
			this.itemList.node.active = false;
			this.noMailContent.string = dataList.body;
			this.noMailScrollView.getComponent(ScrollView).scrollToTop();
			this.noMailLayout.active = true;
			show_layout = this.noMailLayout;
		}
		let timeLabel = show_layout.getChildByName("label_time");
		timeLabel.active = false;
		let timeArray = Utils.timeToDataArray(dataList.time, true);
		let timeStr = Utils.string_format(`{0}.{1}.{2} {3}:{4}`, timeArray["year"], timeArray["month"], timeArray["day"], timeArray["hour"], timeArray["minutes"]);
		timeLabel.getComponent(Label).string = "有效期至：" + timeStr;
		this.mailLayout.active = true;
		this.setReadDeleteBtn()
	}

	resizeListSize(){
		let itemLayerUI = this.itemLayer.getComponent(UITransform);
		let itemListUI = this.itemList.getComponent(UITransform);
		this.award_listView_w = Math.min( this.itemLayer.getComponent(UITransform).width,620)
		let newWidth = Math.min(itemLayerUI.width, this.award_listView_w);
		this.itemList.node.getChildByName("view").getComponent(UITransform).width = newWidth;
		itemListUI.width = newWidth;
		this.itemList.getComponent(ScrollView).scrollToLeft();
	}

	/**
	 * 更新界面
	 * @param event 
	 * @param pData 
	 */
	updateView(event = null, pData = null) {
		this.initData();
		this.addSchedulerOnce(1, () => {
			console.log("mail request")
			this.initView();
		})
	}

	//点击邮件
	onMailClick(event) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		for (let child of this.mailLayer.children) {
		}
		let node = event.target;
		let img_new = node.getChildByName("img_new");

		// let img_gift = node.getChildByName("img_gift");
		// let giftSprite = img_gift.getComponent(Sprite);
		let currentData = node["mailData"];

		let awardArr = Encrypt.JsonDecode(currentData.awards);
		//文字点击即算opened ,奖励要领取才算
		console.log("点击邮件:", currentData)
		if (Utils.table_isEmpty(awardArr)) {
			if (currentData.status == GConstants.MsgStatus.MSG_STATUS_FRESH) {
				currentData.status = GConstants.MsgStatus.MSG_STATUS_READ
				GCache.MailInfo.updateMailDataInCache(currentData);
			}
			img_new.active = false;
			// giftSprite.spriteFrame = this.readImg
		}

		// 记录一下当前展示内容的下标
		this.curentIndex = node["index"]
		this.updateCurrentData()
		this.initRightView(currentData);
		this.mailLayout.active = true;
		this.setReadDeleteBtn()
	}


	/**
	 * 刷新当前选中邮件数据
	 */
	updateCurrentData() {
		let index = Number(this.curentIndex);
		let len = this.mailLayer.children.length;
		for (let i = 0; i < len; i++) {
			let node = this.mailLayer.children[index];
			if (index == i) {
				this.currentItem = node;
			}
		}
		this.currentData = this.mailData[this.curentIndex];
	}
	//根据邮件ID获取邮件内容
	getMailDataByID(mailID) {
		for (let i = 0; i < this.mailData.length; i++) {
			let data = this.mailData[i];
			if (data["id"] == mailID) {
				return [data, i];
			}
		}
		return null;
	}

	/**
	 * 设置远端图片
	 * @param node 节点
	 * @param path 图片地址
	 */
	setSpriteFrame(node, path) {
		if (Utils.string_isHttp(path)) {
			let self = this;
			resLoader.loadRemote(path, { ext: '.jpg' }, (err, imageAsset) => {
				if (!imageAsset) { //资源可能还在加载中
					return
				}
				if (!self.node || self.node.isValid == false) {
					return;
				}
				let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
				if (spriteFrame) {
					node.getComponent(Sprite).spriteFrame = spriteFrame;
					Utils.setAutoFitSpriteFrameSize(node.getComponent(Sprite), 75, 75)
				}
			})
		}
	}

	//点击一键领取按钮
	onOneClickClaimBtnClick() {
		if (this.mailLayer.children.length < 0) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "暂无可领取邮件" });
		}
		let msgids = []
		let unReadNum = 0
		for (let i = 0; i < this.mailLayer.children.length; i++) {
			let node = this.mailLayer.children[i];
			let data = node["mailData"];
			if (data.status == GConstants.MsgStatus.MSG_STATUS_FRESH) {
				let awardArr = Encrypt.JsonDecode(data.awards);
				if (Utils.table_isEmpty(awardArr)) {
					node.getChildByName("img_new").active = false; // 隐藏红点
					// node.getChildByName("img_gift").getComponent(Sprite).spriteFrame = this.readImg;
					data['status'] = GConstants.MsgStatus.MSG_STATUS_READ
            		GCache.MailInfo.updateMailDataInCache(data)
					unReadNum++
				} else {
					msgids.push(data.id)
				}
			}
		}
		if (msgids.length > 0) {
			console.log("发起一键领取请求", msgids);
			EventManager.dispatch(AppEvent.NET_REQ_EMAIL_REWARD_ALL, msgids);
		} else if (msgids.length == 0 && unReadNum == 0) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "暂无可领取邮件" });
		} else {
			this.setReadDeleteBtn()
		}
	}

	//一键领取请求回调
	respOneClickClaim(event, isSuccess, respData, reqData) {
		if (isSuccess != true) {
			return;
		}
		let msgids = reqData.msgid;
		for (let msgid of msgids) {
			let children = this.mailLayer.children;
			for (let child of children) {
				if (child.name == msgid) {
					child.getChildByName("img_new").active = false; // 隐藏红点
					// child.getChildByName("img_gift").getComponent(Sprite).spriteFrame = this.readImg;
					// child.getChildByName("titleLayout").getChildByName("gift").getComponent(Sprite).spriteFrame = this.receiveImg;
					let data = child["mailData"]
					data.status = GConstants.MsgStatus.MSG_STATUS_HANDLED;
					GCache.MailInfo.updateMailDataInCache(data);
					break;
				}
			}
		}
		this.setReadDeleteBtn()
	}

	/**
	 * 领取道具
	 * @param event 
	 */
	onReceiveClick(event: Event) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		console.log("领取道具", this.currentData)
		if (this.currentData) {
			let awardArr = Encrypt.JsonDecode(this.currentData.awards);
			if(!Utils.table_isEmpty(awardArr)){
				if (this.currentData.status == GConstants.MsgStatus.MSG_STATUS_HANDLED) {
					//如果已经领取
					EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: GameTxt.item_has_receive });
					this.currentItem.getChildByName("img_new").active = false; // 隐藏红点
					// this.currentItem.getComponent(Sprite).grayscale = true;  //领取状态 道具置灰
					// let img_item = this.currentItem.getChildByName("img_item");
					// img_item.getComponent(Sprite).grayscale = true;
					this.setReadDeleteBtn()
				} else {
					console.log("发起领取邮件奖励请求", this.currentData, this.currentData.id);
					EventManager.dispatch(AppEvent.NET_REQ_EMAIL_REWARD, this.currentData.id);
				}
			}
		}
	}

	/**
	 * 领奖返回
	 * @param event
	 * @param isSuccess 是否成功 
	 * @param respData 响应数据
	 * @param reqData 请求数据
	 * @returns 
	 */
	respGetAward(event, isSuccess, respData, reqData) {
		if (isSuccess != true) {
			return;
		}
		if (this.currentItem) {
			this.currentItem.getChildByName("img_new").active = false; // 隐藏红点

			this.currentData.status = GConstants.MsgStatus.MSG_STATUS_HANDLED
			GCache.MailInfo.updateMailDataInCache(this.currentData);
			// this.currentItem.getChildByName("titleLayout").getChildByName("gift").getComponent(Sprite).spriteFrame = this.receiveImg;
			// this.currentItem.getChildByName("img_gift").getComponent(Sprite).spriteFrame = this.receiveImg;
		}
		this.initRightView(this.currentData);
		this.setReadDeleteBtn()
	}

	/**
	* 设置一键删除按钮状态
	*/
	setReadDeleteBtn() {
		this.deleteBtn.interactable = false
		if (this.mailLayer.children.length<0) {
			return
		}
		for (let i = 0; i < this.mailLayer.children.length; i++) {
			let node = this.mailLayer.children[i];
			let data = node["mailData"];
			if (data.status == GConstants.MsgStatus.MSG_STATUS_READ || data.status == GConstants.MsgStatus.MSG_STATUS_HANDLED) {
				this.deleteBtn.interactable = true
				break
			}
		}
	}


	//删除已读按钮点击
	onDeleteReadBtnClick() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let tipParam: inf_PopWindowParams = {
			title: "温馨提示",
			alignLeftTop: false,
			notshowClose: false,
			txt_desc: GameTxt.mail_read_delete_tips,//正文内容
			dec_fontSize: 28,
			buttonsMap: [
				{
					label: GConstants.BtnConf.Label_Confirm,
					click: () => {
						//清除推荐弹窗队列
						EventManager.dispatch(AppEvent.RECOMMEND_POP_CLEAN_QUENE);
						// 点击回调
						this.deleteRead()
					}
				},
				{
					label: GConstants.BtnConf.Label_Cancel,
					click: () => {
						//清除推荐弹窗队列
						EventManager.dispatch(AppEvent.RECOMMEND_POP_CLEAN_QUENE);
					}
				},

			],
		}
		PopupController.getInstance().onOpenView("", UIID.SysPopWindow, tipParam);
	}

	//删除已读
	deleteRead() {
		if (this.mailLayer.children.length < 0 ) {
			return
		}
		let msgids = []
		for (let i = 0; i < this.mailLayer.children.length; i++) {
			let node = this.mailLayer.children[i];
			let data = node["mailData"];
			if (data.status == GConstants.MsgStatus.MSG_STATUS_READ || data.status == GConstants.MsgStatus.MSG_STATUS_HANDLED) {
				msgids.push(data.id)
			}
		}
		if (msgids.length > 0) {
			console.log("发起删除邮件请求", msgids);
			EventManager.dispatch(AppEvent.NET_REQ_EMAIL_DELETE, msgids);
		}
	}


	/**
	 * 删除邮件按钮点击
	 */
	onDeleteBtnClick() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		if (this.currentData && this.currentData["id"]) {
			console.log("发起删除邮件请求", this.currentData, this.currentData.id);
			let msgids = []
			msgids.push(this.currentData.id);
			EventManager.dispatch(AppEvent.NET_REQ_EMAIL_DELETE, msgids);
		}
	}

	/**
	 * 删除邮件返回
	 */
	respEmailDelete(event, isSuccess, respData, reqData) {
		console.log("删除邮件返回", isSuccess, respData, reqData);
		if (isSuccess != true) {
			return;
		}
		this.mailLayout.active = false;
		if (reqData.message_id != null) {
			for (let msgid of reqData.message_id) {
				let oldData = {};
				oldData = GCache.MailInfo.getMsgByID(msgid);
				oldData = Utils.table_verify(oldData);
				oldData['status'] = GConstants.MsgStatus.MSG_STATUS_DELETE
				GCache.MailInfo.updateMailDataInCache(oldData)
				let children = this.mailLayer.children;
				for (let child of children) {
					if (child.name == msgid) {
						this.mailLayer.removeChild(child);
						break;
					}
				}
			}
		}

		this.mailData = GCache.MailInfo.sortMsgData(GCache.MailInfo.MailData);
		if (Utils.table_isEmpty(this.mailData)) {
			// this.mailLayout.active = false;
			this.noMailNode.active = true;
			this.mailNum.string = `0/100`;
		} else {
			let len = this.mailData.length;
			for (let i = 0; i < this.mailData.length; i++) {
				let data = this.mailData[i];
				if (data.status == GConstants.MsgStatus.MSG_STATUS_DELETE) {
					len--;
				}
			}
			this.mailNum.string = `${len}/100`;
		}
		this.initView();
		this.setReadDeleteBtn()
	}

	/**
	 * 关闭
	 * @param event 
	 */
	onCloseClick(event: EventTouch) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.node.destroy();
	}

	//销毁
	onDestroy() {

	};
}