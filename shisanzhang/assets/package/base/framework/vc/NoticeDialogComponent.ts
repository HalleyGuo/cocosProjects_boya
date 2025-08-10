
import { Button, EventTouch, Label, LabelComponent, Node, Widget, _decorator } from 'cc';
import { GameTxt } from '../../../../config/GameTxt';
import { inf_PopWindowButton } from '../InterfaceDefines';
import { DelegateComponent } from '../layer/DelegateComponent';
import { BaseComponent } from './BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = NoticeDialogComponent
 * Time = Wed Apr 13 2022 16:27:07 GMT+0800 (中国标准时间)
 * Author = Aby
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 通用提示框
 */

@ccclass('NoticeDialogComponent')

//方便编辑器识别的菜单项目
@menu('vc/NoticeDialogComponent')


export class NoticeDialogComponent extends BaseComponent {


	//关闭按钮
	@property({ tooltip: "关闭按钮", type: Node })
	closeNode: Node = null!;

	//弹窗标题
	@property({ tooltip: "弹窗标题", type: Label })
	dialogTitle: Label = null!;

	//内容背景
	@property({ tooltip: "内容背景", type: Node })
	subBg: Node = null!;

	//内容列表
	@property({ tooltip: "内容列表", type: Node })
	scrollNode: Node = null!;

	//内容标题
	@property({ tooltip: "内容标题", type: Label })
	mainTitle: Label = null!;

	//内容描述
	@property({ tooltip: "内容描述", type: Label })
	mainDesc: Label = null!;

	//弹窗按钮
	@property({ tooltip: "弹窗按钮", type: Node })
	btns: Node = null!;

	//传递的参数
	_params: {
		title: "",            //窗口标题名
		txt_title: "",         //正文大标题
		txt_desc: "",         //正文内容
		alignLeftTop: false,   //正文是否从左上开始
		notshowClose: false,   //不显示关闭按钮
		notAutoClickClose: false,  //不自动点击关闭按钮
		buttonsMap: [],        //按钮配置队列
		ignore_close: false,     //true:忽略点击遮罩区域关闭弹窗
		closeCallback: ()=>{},  //关闭回调
	};
	
	//点击的回调函数
	clickFuncList = {};
	

	onLoad() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			this._params = comp.getParams()
		}
		this.updateView();
	};

	//更新界面
	updateView() {
		// 关闭按钮
		this.closeNode.active = !this._params.notshowClose;
		// 弹窗标题
		if(this._params.title){
			this.dialogTitle.string = this._params.title;
		}
		// 内容标题
		if(this._params.txt_title){
			this.mainTitle.string = this._params.txt_title;
		}else{
			this.mainTitle.node.active = false;
			this.scrollNode.getComponent(Widget).top = 20
		}
		// 内容描述
		if(this._params.txt_desc){
			this.mainDesc.string = this._params.txt_desc;
			if(this._params.alignLeftTop){
				this.mainDesc.horizontalAlign = 0;
			}
		}else{
			this.mainDesc.node.active = false;
		}
		if(this._params.ignore_close){
			this.node.getComponent(Button).interactable = false;
		}
		// 按钮
		if(this._params.buttonsMap && this._params.buttonsMap.length){
			this.btns.children.forEach((btn) => {
				btn.active = false;
			});
			for (let key in this._params.buttonsMap) {
				if (Object.prototype.hasOwnProperty.call(this._params.buttonsMap, key)) {
					let btnConf: inf_PopWindowButton = this._params.buttonsMap[key];
					let btn = this.btns.getChildByName("btn_" + key)
					if (btn) {
						btn.active = true;
						let btnLabel = btn.getChildByName("Label");
						if (btnLabel) {
							let labelComm = btnLabel.getComponent(LabelComponent)
							if (labelComm) {
								labelComm.string = btnConf?.label || GameTxt.common_btn_queding;
							}
						}
						this.clickFuncList["btn_" + key] = btnConf?.click || null;
					}
				}
			}
			// if(!this._params.txt_title){
			// 	// 如果没有按钮，并且没有内容标题，内容描述区域铺满
			// 	let widgetScroll = this.scrollNode.getComponent(Widget);
			// 	widgetScroll.top = 20;
			// 	widgetScroll.bottom = 20;
			// 	widgetScroll.updateAlignment();
			// }
		}else{
			this.btns.active = false;
			// 如果没有按钮，则内容背景铺满
			let widget = this.subBg.getComponent(Widget);
			widget.bottom = 20;
			widget.updateAlignment();
			if(!this._params.txt_title){
				// 如果没有按钮，并且没有内容标题，内容描述区域铺满
				let widgetScroll = this.scrollNode.getComponent(Widget);
				widgetScroll.top = 20;
				widgetScroll.bottom = 20;
				widgetScroll.updateAlignment();
			}
		}
	}

	//点击了两个按钮中的左边一个
	onClickLeftButton(event: EventTouch) {
		let node: Node = event.getCurrentTarget();
		if (this.clickFuncList[node.name]) {
			this.clickFuncList[node.name]();
			if (!this._params?.notAutoClickClose) {
				this.node.destroy();
			}
		}
	}
	//点击了两个按钮中的右边一个
	onClickRightButton(event: EventTouch) {
		let node: Node = event.getCurrentTarget();
		if (this.clickFuncList[node.name]) {
			this.clickFuncList[node.name]();
			if (!this._params?.notAutoClickClose) {
				this.node.destroy();
			}
		}
	}
	
	//点击了关闭
	onClickClose(event: EventTouch) {
		this._params.closeCallback && this._params.closeCallback();
		this.node.destroy();
	}

	//销毁
	onDestroy() {

	};




}

