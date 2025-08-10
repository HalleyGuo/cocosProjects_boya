
import { _decorator, Button, Color, EventTouch, instantiate, Label, Node, PageView, Sprite } from 'cc';
import { ClientInfo } from 'db://assets/config/ClientInfo';
import { GameSwitchConf } from '../../../config/GameConfig';
import { GameTxt } from '../../../config/GameTxt';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import { ReportConfig } from '../../base/config/ReportConfig';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { privilegeBubblePrefabCtr } from '../../base/module/privilegeBubblePrefabCtr';
import { Platform } from '../../base/platform/Platform';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';
const { ccclass, property } = _decorator;

/**
 * Name = signinCtr
 * URL = db://assets/package/activity/script/signinCtr.ts
 * Time = Tue Jun 27 2023 12:00:14 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('signinCtr')
export class signinCtr extends BaseComponent {
	//活动时间
	@property({ tooltip: "活动时间", type: Label })
	time: Label = null!;

	@property({ tooltip: "每日签到节点", type: Node })
	itemView: Node = null!;

	@property({ tooltip: "每日签到模板", type: Node })
	itemTemplate: Node = null!;

	@property({ tooltip: "连续签到节点", type: Node })
	continueView: Node = null!;

	@property({ tooltip: "连续签到模板", type: Node })
	continueTemplate: Node = null!;

	@property({ tooltip: "签到按钮", type: Button })
	confirmBtn: Button = null!;

	@property({ tooltip: "签到按钮动画", type: Node })
	confirmBtnAnim: Node = null!;

	@property({ tooltip: "连续签到页左边按钮", type: Button })
	continueLeftBtn: Button = null!;

	@property({ tooltip: "连续签到页右边按钮", type: Button })
	continueRightBtn: Button = null!;

	@property({ tooltip: "签到分享勾选区域", type: Button })
	checkBox: Button = null!;

	@property({ tooltip: "看视频", type: Node })
	viedo: Node = null!;

	@property({ tooltip: "补签卡数量", type: Label })
	bqkNum: Label = null!;

	@property({ tooltip: "vip特权", type: Node })
	vipNode: Node = null!;


	_data = null;
	/** 今天 */
	_itemToday: Node = null;
	/** 今天下标 */
	_itemIndexToday: number = null;
	/** 勾选框状态 */
	_checkBoxStatus: boolean = true;
	/** 是否支持分享签到 */
	_canShareSignin: boolean = false;
	/** 补签卡数量 */
	_bqkNum: number = 0;
	/** 补签卡日期 */
	_bqkDay: number = 0;

	_dayMap = {
		1: '周一',
		2: '周二',
		3: '周三',
		4: '周四',
		5: '周五',
		6: '周六',
		7: '周日',
	}

	/**签到状态 */
	STATUS = {
		/**0 不可签到 */
		NO: 0,
		/**1 今日未签到，可签到 */
		UNSING:1,
		/**2 未签到（可补签)*/
		SING:2,
		/**3 已签到 */
		SINGED:3,
	}

	/**初始化添加事件绑定 */
	protected onInitModuleEvent(): void {
		/** 签到配置数据更新 */
		this.addModelListener(AppEvent.ACTIVITY_UPDATE_SIGNIN_CONF, this.respUpdateSignConf)
		/** 签到结果返回 */
		this.addModelListener(AppEvent.BROADCAST_SIGNIN_RESULT, this.respSignResult)
		/** 连续签到结果返回 */
		this.addModelListener(AppEvent.NET_FORWARD_SIGNIN_CONTINU_AWARD, this.respSignContinueAwardResult)
	}

	onLoad() {
		this.initView();
		this.updateData();
		this.updateView(true);
	};

	start() {

	};

	//销毁
	onDestroy() {
		// let red = GCache.Activity.signCanShow(); //有奖励未领取，入口可见
		// if(red == true){
		// 	EventManager.dispatch(AppEvent.UPDATE_ACTIVITY_MENU,"signin",red);
		// }
		GCache.RedDot.update_signin(this._data);
	};

	initView() {
		this.continueTemplate.active = false;
	}
	/** 更新数据 */
	updateData() {
		this._data = Utils.table_verify(GCache.Activity.getSigninData());
	}
	/** 更新界面 */
	updateView(isAll = false) {
		if (Utils.table_isEmpty(this._data)) {
			EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_CONFIG)
			return;
		}
		this.updateData();
		this.updateShareView(true);
		// this.updateViewTime();
		if (isAll == true) {
			this.updateViewContinueList();
		}
		this.updateViewItemList(true);
		this.updateViewBtn();
		this.updateBqkNum();
	};
	/** 更新补签卡数量 */
	updateBqkNum(isUpdate = false) {
		if(isUpdate){
			this._bqkNum = this._bqkNum > 0 ? this._bqkNum - 1 : 0;
		}else{
			let goodsItem = GCache.BackPack.getDataByBoxItemID(10);
			if(goodsItem){
				this._bqkNum = goodsItem['number'] || 0;
			}else{
				this._bqkNum = 0;
			}
		}
		this.bqkNum.string = `我的补签卡：${String(this._bqkNum)}张`;
	}
	/** 更新时间 */
	updateViewTime() {
		this.time.string = this._data.date || ""
	};
	/** 更新连签页面 */
	updateViewItemList(isRunAni = false) {
		if (!Utils.table_isEmpty(this._data.signAward)) {
			let data = this._data.signAward;
			for (let index = 0; index < data.length; index++) {
				let nodeItem = this.itemView.children[index];
				this.updateViewItem(nodeItem, index, data[index]);
			}
		}
	};

	/** 更新单个签到节点 */
	updateViewItem(item: Node, index: number, itemData: any) {
		this.print("updateViewItem", itemData);
		let itemBg = item.getChildByName("itemBg");
		let itemActiveBg = itemBg.getChildByName("activeBg");
		let awardView = itemBg.getChildByName("awardView");
		let itemTag = itemBg.getChildByName("itemTag");
		let itemGet = itemBg.getChildByName("itemGet");
		let awardViewIcon = awardView.getChildByName("icon");
		let awardViewText = awardView.getChildByName("text");
		let fillCheck = itemBg.getChildByName("itemFill"); // 补签

		let btn = item.getComponent(Button)
		if (itemData.day < itemData.today) {
			if(itemData.status == this.STATUS.SING){
				// 可补签
				fillCheck.active = true;
				btn.interactable = true; // 可点击
				btn.clickEvents[0].customEventData = String(itemData.day);
				itemGet.active = false;
			}else{
				fillCheck.active = false;
				btn.interactable = false;
				itemGet.active = true; // 灰色遮罩
			}
		} else if (itemData.day == itemData.today) {
			if (itemData.status == 1) {
				itemGet.active = false;
				itemActiveBg.active = true;
				btn.clickEvents[0].customEventData = String(itemData.day);
			} else {
				itemGet.active = true;
				itemActiveBg.active = false;
				btn.interactable = false;
			}
		} else {
			itemGet.active = false;
		}


		let spriteLoad = awardViewIcon.getComponent(SpriteLoad)
		if (spriteLoad != null) {
			spriteLoad.setRemoteUrl(itemData.icon);
		}

		let label = awardViewText.getComponent(Label)
		if (label != null) {
			label.string = 'x' + String(itemData.num);
			label.color = itemData.day == (itemData.today && itemData.status == this.STATUS.UNSING) ? new Color('#cf861d') : new Color('#5597bd');
		}

		// status: 0 不可签到 1 未签到 2 未签到（补签） 3 已签到
		if (itemData.status == this.STATUS.NO) {
			itemTag.active = false;
		} else if (itemData.status == this.STATUS.UNSING) {
			itemTag.active = false;
		} else if (itemData.status == this.STATUS.SING) {
			itemTag.active = false;
		} else if (itemData.status == this.STATUS.SINGED) {
			itemTag.active = true;
		}
	}
	/** 更新连续签到列表 */
	updateViewContinueList() {
		if (!Utils.table_isEmpty(this._data.continueAward)) {
			let pageView: PageView = this.continueView.getComponent(PageView);

			let data = this._data.continueAward;
			let childLength = pageView.getPages().length;
			if (!data) {
				for (let i = (childLength - 1); i >= 0; i--) {
					pageView.removePageAtIndex(i);
				}
				return;
			}
			let max = data.length;
			if (max < childLength) {
				max = childLength;
			}
			for (let i = (max - 1); i >= 0; i--) {
				let nodeItem = this.itemView.children[i];
				if (nodeItem && !data[i]) {
					nodeItem.destroy();
				}
			}

			let pageIndex = 0;
			let allPages = pageView.getPages();
			for (let index = 0; index < data.length; index++) {
				let nodeItem = allPages[index];
				if (!nodeItem) {
					nodeItem = instantiate(this.continueTemplate);
					pageView.addPage(nodeItem);
				}
				nodeItem.active = true;
				this.updateViewContinue(nodeItem, index, data[index]);

				if (data[index]["status"] == 2) {
					if (index == data.length - 1) {
						pageIndex = data.length - 1;
					} else {
						pageIndex = index + 1;
					}
				}

			}
			this.checkContinueBtnActive()
			pageView.stopAutoScroll();
			this.addSchedulerOnce(0, () => {
				pageView.scrollToPage(pageIndex);
			})
		}
	}
	/** 更新单个连续签到 */
	updateViewContinue(item: Node, index: number, itemData: any) {
		let continueBg = item.getChildByName("continueBg");
		let continueDay = item.getChildByName("Label1");
		let icon = item.getChildByName("icon");
		let getBtn = item.getChildByName("btn");
		let awardNumBg = item.getChildByName("numBg");
		let awardNum = awardNumBg.getChildByName("num");

		let spriteContinueBg = continueBg.getComponent(Sprite);
		if (spriteContinueBg != null) {
			if (itemData.day == 3) {
				continueDay.getComponent(Label).string = "连续3天";
			} else if (itemData.day == 7) {
				continueDay.getComponent(Label).string = "连续7天";
			}
		}

		let spriteLoadIcon = icon.getComponent(SpriteLoad)
		if (spriteLoadIcon != null) {
			spriteLoadIcon.setRemoteUrl(itemData.icon);
		}

		let label = awardNum.getComponent(Label)
		if (label != null) {
			label.string = String(itemData.num)
		}
		// if (!Utils.table_isEmpty(btn.clickEvents)) {
		// 	btn.clickEvents[0].customEventData = String(index);
		// 	getBtn.getComponent(Button).clickEvents[0].customEventData = String(index);
		// }

		let btn = getBtn.getComponent(Button);
		let getBtnLabel = getBtn.getChildByName('Label').getComponent(Label);
		btn.clickEvents[0].customEventData = String(index);
		// status: 0 不可领取 1 可领取 2 已领取
		if (itemData.status == 0) {
			getBtnLabel.string = '领取';
			btn.interactable = false;
			Utils.setGray(getBtn, true);
		} else if (itemData.status == 1) {
			getBtnLabel.string = '领取';
			btn.interactable = true;
			Utils.setGray(getBtn, false);
		} else if (itemData.status == 2) {
			getBtnLabel.string = '已领取';
			btn.interactable = false;
			Utils.setGray(getBtn, true);
		}
	}
	/** 更新签到按钮 */
	updateViewBtn() {
		console.log('签到 updateViewBtn this._data', this._data);
		console.log('签到 updateViewBtn this._data', this._data);
		this.vipNode.active = false;
		let vipPrivilege = GCache.User.getUserCurrentVipPrivilege('sign');
		this.confirmBtn.clickEvents[0].customEventData = String(this._data.today);
		if (this._data.todayStatus == 0) {
			this.confirmBtn.enabled = true;
			this.checkBox.enabled = true;
			this.confirmBtn.node.getChildByName('img').active = !this._checkBoxStatus;
			this.confirmBtn.getComponent(Sprite).grayscale = false;
			this.confirmBtn.node.getChildByName("spriteShare").active = this._checkBoxStatus;
			let childrenComponent = this.confirmBtn.getComponentsInChildren(Sprite);
			for (let index = 0; index < childrenComponent.length; index++) {
				childrenComponent[index].grayscale = false;
			}
			// this.confirmBtnAnim.active = true;
			this.viedo.active = false;
			if(vipPrivilege){
				this.vipNode.active = true;
				this.vipNode.getComponent(privilegeBubblePrefabCtr).initView(`加成${vipPrivilege}%`);
			}
		} else {
			let canSign = false;
			let temp = this._data.signAward[this._data.today - 1]
			if(temp.status == this.STATUS.SINGED){
				if(temp.saw_video == 0){
					// 可视频签到
					if(!Utils.string_isEmpty(ClientInfo.deviceInfo.adunitId)){
						// 校验是否有广告参数
						canSign = true;
					}
				}
			}
			console.log('签到 updateViewBtn canSign', canSign);
			this.viedo.active = canSign; // 视频签到
			this.checkBox.node.active = false;
		 
			this.confirmBtn.node.getChildByName('img').active = false; // 正常签到
			this.confirmBtn.node.getChildByName('spriteShare').active = false; // 分享签到
			
			if(!canSign){
				this.confirmBtn.node.getChildByName('img').active = true; // 正常签到
				console.log('签到 updateViewBtn !canSign', !canSign);
				this.confirmBtn.enabled = false;
				this.confirmBtn.getComponent(Sprite).grayscale = true;
				let childrenComponent = this.confirmBtn.getComponentsInChildren(Sprite);
				for (let index = 0; index < childrenComponent.length; index++) {
					childrenComponent[index].grayscale = true;
				}
			}else{
				if(vipPrivilege){
					this.vipNode.active = true;
					this.vipNode.getComponent(privilegeBubblePrefabCtr).initView(`加成${vipPrivilege}%`);
				}
			}
		}
	};

	onPageEventContinueView(event: Event, custom: string) {
		this.print("onPageEventContinueView", event, custom);
		this.checkContinueBtnActive()
	}

	checkContinueBtnActive() {
		let pageView = this.continueView.getComponent(PageView);
		let index = pageView.getCurrentPageIndex();
		let length = pageView.getPages().length;

		this.continueLeftBtn.enabled = index > 0;
		this.continueRightBtn.enabled = index < length - 1;
		this.continueLeftBtn.node.getChildByName('active').active = index < length - 1;
		this.continueRightBtn.node.getChildByName('active').active = index > 0;
	}

	onClickContinueAward(event: Event, custom: string) {
		this.print("onClickContinueAward", event, custom);
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		if (Utils.table_isEmpty(this._data)) {
			return;
		}

		if (!Utils.table_isEmpty(this._data.continueAward)) {
			let index = Utils.number_valueOf(custom);
			let data = this._data.continueAward[index];
			if (!Utils.table_isEmpty(data)) {
				if (data.status == 1) {
					EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_CONTINU_AWARD, data.day)
				}
			}
		}
	}
	/** 点击翻页 */
	onClickContinuePageBtn(event: Event, custom: string) {
		this.print("onClickContinuePageBtn", event, custom);
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		let pageView = this.continueView.getComponent(PageView);
		if (custom == "left") {
			pageView.scrollToPage(pageView.getCurrentPageIndex() - 1)
		} else if (custom == "right") {
			pageView.scrollToPage(pageView.getCurrentPageIndex() + 1)
		}
	}
	/** 签到配置数据更新 */
	respUpdateSignConf(event, isSuccess) {
		if (!isSuccess) {
			return;
		}
		this.updateData();
		this.updateView(true);
	}
	/** 签到结果 */
	respSignResult(event, isSuccess) {
		if (!isSuccess) {
			return;
		}
		this.updateData();
		this.updateViewItemList();
		this.updateViewContinueList();
		this.updateViewBtn();
		if(this._bqkDay > 0){
			this.updateBqkNum(true);
			//更新背包配置数据
			EventManager.dispatch(AppEvent.NET_CMD_REQ_USER_BACKPACK);
		}
	}
	/** 更新连续签到领奖 */
	respSignContinueAwardResult(event, isSuccess) {
		if (!isSuccess) {
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "连续签到失败" })
			return;
		}
		this.updateData();
		this.updateViewContinueList();
	}

	onClickCloseBtn(event: EventTouch, custom: string) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.node.destroy();
	};

	onClickConfirmBtn(event: Event, custom: string) {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.print("onClickConfirmBtn", event, custom);
		if (Utils.table_isEmpty(this._data)) {
			return;
		}

		if(custom == this._data.today){
			if(this._data.todayStatus == 0){
				this._bqkDay = 0;
				// 清除缓存的补签日期
				GCache.Activity.updateSignDay(this._bqkDay);
				if(this._checkBoxStatus){
					// 调起分享
					this.shareToFriend();
				}else{
					// 普通签到
					EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_AWARD, this._data.today);
					EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_signin_1 });
				}
			}else{
				let temp = this._data?.signAward
				let today = custom || this._data?.today;
				if(temp && temp[Number(today)-1] && temp[Number(today)-1]['status']== this.STATUS.SINGED){
					if(temp[Number(today)-1]['saw_video'] == 0){
						// 看视频签到
						Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), {
                            today: today, 
                            scene: GConstants.ActivityRedToAcId[GConstants.RedDotConf.Sign] || 0
                        })
					}
				}	
			}
		}else{
			if(Number(custom) >= 0 && this._data?.signAward && this._data.signAward[Number(custom)-1]['status']== this.STATUS.SING){
				// 补签提示
				let param = {
					txt_desc: `补签一次将消耗一张补签卡\n是否补签${this._dayMap[custom]}？`,
					notshowClose: true,
					buttonsMap: [
						{
							label: GConstants.BtnConf.Label_Confirm,
							click: () => {
								PopupController.getInstance().onCloseView("", UIID.NoticeDialog);
								// 校验补签卡数量
								if(this._bqkNum < 1){
									// 如果是ios并且商城开关没打开
									let isIosSwitchClose = Platform.isIOS() && !GameSwitchConf.ShopFlag;
									let param1 = {
										txt_desc: `补签卡不足，无法补签！`,
										notshowClose: true,
										buttonsMap: [
											{
												label: isIosSwitchClose ? '确定' : '获取补签卡',
												click: () => {
													if(!isIosSwitchClose){
														PopupController.getInstance().onOpenView("", UIID.MallPrefab, {id: 3}, null, null, true);
														this.node.destroy();
													}
													PopupController.getInstance().onCloseView("", UIID.NoticeDialog);
												}
											},
										],
										title: ""
									}
									PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param1)
								}else{
									this._bqkDay = Number(custom);
									// 缓存补签日期
									GCache.Activity.updateSignDay(this._bqkDay);
									// 补签卡签到
									EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_AWARD, custom);
									EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_signin_3 });
								}
							}
						},
						{
							label: GConstants.BtnConf.Label_Cancel,
							click: () => {
								PopupController.getInstance().onCloseView("", UIID.NoticeDialog)
							}
						},
					],
					title: ""
				}
				PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param)
				
			}
		}
	}

	/** 看完视频广告发奖励 */
	__doCallBackWatchADs(status, param) {
        param = Utils.table_verify(param);
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "看广告失败" });
            return;
        }
		EventManager.dispatch(AppEvent.NET_REQ_CONFIG, {cmd: GlobalCmdHeadPHP.PHP_SIGNINAWARD_VIDEO, param: {day: Number(param["today"])}})
		this.scheduleOnce(()=>{
			EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_CONFIG)
		}, 0.2)
    }

	onClickShareCheckBoxBtn(event: Event, custom: string){
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this._checkBoxStatus = !this._checkBoxStatus;
		this.checkBox.node.getChildByName("spriteGou").active = this._checkBoxStatus;
		this.confirmBtn.node.getChildByName("spriteShare").active = this._checkBoxStatus;
		this.confirmBtn.node.getChildByName("img").active = !this._checkBoxStatus;
	}

	// 分享
    shareToFriend() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let _shareOptions = {};
        // let shopShareMsg = GCache.ShareInfo.getShareConfigByType(GConstants.ShareSceneConf.friend);
        // if (Utils.table_isEmpty(shopShareMsg)) {
            _shareOptions = {
                title: GameTxt.share_wx_friends_txt, //通用标题
                imageUrl: GameRes.AppCommon_Share_Friend_Comm.path, //通用img
				scene: GConstants.ActivityRedToAcId[GConstants.RedDotConf.Sign] || 0
			}
        // } else {
        //     _shareOptions = {
        //         title: shopShareMsg[0]['title'],
        //         imageUrl: shopShareMsg[0]['img']
        //     }
        // }

		EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, _shareOptions, null, this.shareResult.bind(this));
    }

	/**
     * 分享结果回调
     * @param state 
     * @param isSuccess 
     * @param reqData 
     * @returns 
     */
	shareResult(state, isSuccess, reqData){
		if(this._data?.todayStatus != 0 || !this._checkBoxStatus){
			return;
		}
		if(state == GConstants.ShareStateType.START){
			console.log("分享------签到-------shareResult----开始分享")
			// 开始分享
		}else if(state == GConstants.ShareStateType.RESULT){
			// 分享结束
			console.log("分享------签到-------shareResult----分享结束")
			if (isSuccess == true) {
				EventManager.dispatch(AppEvent.NET_REQ_SIGNIN_AWARD, this._data.today, true);
				EventManager.dispatch(AppEvent.REPORT_CLIENT_CLICK, { eventID: ReportConfig.hall_signin_2 });
				GCache.Activity.updateTodayShareSign();
			} else {
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '请成功分享给您的好友或好友群！' });
			}
		}
	}

	// 根据配置是否显示分享加倍
	updateShareView(config: boolean){
		// 处理分享签到
		if(this._data.shareStatus > 0){
			this._checkBoxStatus = true;
			this.checkBox.node.active = true;
			this.confirmBtn.node.getChildByName('spriteShare').active = true;
		}else{
			this._checkBoxStatus = false;
			this.checkBox.node.active = false;
			this.confirmBtn.node.getChildByName('spriteShare').active = false;
		}
	}

}

