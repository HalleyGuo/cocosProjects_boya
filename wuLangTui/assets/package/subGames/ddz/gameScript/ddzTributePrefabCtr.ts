
import { EventTouch, Node, _decorator } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzTributePrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzTributePrefabCtr.ts
 * Time = Wed May 18 2022 10:30:30 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzTributePrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzTributePrefabCtr')
export class ddzTributePrefabCtr extends BaseComponent {

	//内容节点
	@property({ tooltip: "内容节点", type: Node })
	contentNode: Node = null!;

	//单个节点
	@property({ tooltip: "单个节点", type: Node })
	itemNode: Node = null!;

	//牌节点
	@property({ tooltip: "牌节点", type: Node })
	cardNode: Node = null!;
	//贡牌图表
	@property({ tooltip: "贡牌图表", type: Node })
	tributeIcon: Node = null!;
	//贡牌标签
	@property({ tooltip: "贡牌标签", type: Node })
	tributeLabel: Node = null!;

	//关闭本界面
	closeSelf(event: EventTouch = null) {
		this.node.active = false;
	}

	//销毁
	onDestroy() {

	};

	clear() {
		this.contentNode.destroyAllChildren();
	}

	addTributeInfo(info) {
		this.print("addTributeInfo:", info);
		if(!info) {
			return;
		}

		// if(info.buyCards) {
		// 	info.buyCards.forEach(v => {
		// 		this.createBuyCardItem(v);
		// 	})
		// }
		// if(info.payCards) {
		// 	info.payCards.forEach(v => {
		// 		this.createPayCardItem(v);
		// 	})
		// }
		// if(info.antiTributes) {
		// 	info.antiTributes.forEach(v => {
		// 		this.createAntiTributeItem(v);
		// 	})
		// }
	}

	// createBuyCardItem(info: Common.BuyCardInfo) {
	// 	let buySeat = PlayerMgr.getInstance().getLocalSeatIdByUid(info.buyUid);
	// 	let sellSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(info.sellUid);

	// 	let str = "";
	// 	let isMeIncluded = (buySeat == 0 || sellSeat == 0);
	// 	let isFree = false;
	// 	if(info.moneyCard <= 0) {
	// 		isFree = true;
	// 	}

	// 	let moneyCard = info.moneyCard;
	// 	if(moneyCard > 0) {
	// 		str = Utils.string_formatByLua(DDZConstant.BUY_CARD_1, DDZConstant.POS_INFO[buySeat], DDZConstant.POS_INFO[sellSeat])
	// 	}
	// 	else {
	// 		str = Utils.string_formatByLua(DDZConstant.BUY_CARD_FREE, DDZConstant.POS_INFO[buySeat], DDZConstant.POS_INFO[sellSeat])
	// 	}


	// 	this.createTributeListItem({
	// 		text: str, 
	// 		icon: "statusBuy", 
	// 		moneyCard: moneyCard, 
	// 		sellCard: info.sellCard, 
	// 		isMeIncluded: isMeIncluded, 
	// 		isFree: isFree});
	// }

	// createPayCardItem(info: Common.PayCardInfo) {
	// 	let fromSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(info.fromUid);
	// 	let toSeat = PlayerMgr.getInstance().getLocalSeatIdByUid(info.toUid);

	// 	let str = "";
	// 	let isMeIncluded = (fromSeat == 0 || toSeat == 0);
	// 	str = Utils.string_formatByLua(DDZConstant.PAY_CARD, 
	// 		DDZConstant.POS_INFO[fromSeat], 
	// 		DDZConstant.POS_INFO[toSeat],
	// 	DDZConstant.Tribute_Text[info.type]);

	// 	let needCardNum = 0;
	// 	if(info.cards && info.cards.length > 0) {
	// 		needCardNum = info.cards.length;
	// 	}

	// 	let noCardNum = info.num - needCardNum;

	// 	let _tributeIconMap = {
	// 		[DDZConstant.Tribute_Type.DIAN]: "statusPoint",
	// 		[DDZConstant.Tribute_Type.SHAO]: "statusShao",
	// 		[DDZConstant.Tribute_Type.MEN]: "statusMen",
	// 		[DDZConstant.Tribute_Type.LA]: "statusLuo",
	// 	}
	// 	this.createTributeListItem({
	// 		text: str, 
	// 		icon: _tributeIconMap[info.type], 
	// 		payCards: info.cards, 
	// 		noCardNum: noCardNum,
	// 		isMeIncluded: isMeIncluded
	// 	})
	// }

	// createAntiTributeItem(data: Game.AntiTributeInfo) {
	// 	if(data.helpId != data.uid) {
	// 		return;
	// 	}

	// 	let seat = PlayerMgr.getInstance().getLocalSeatIdByUid(data.uid);
	// 	let isMeIncluded = (seat == 0);
	// 	let antiType = 1;
	// 	let str = "";
	// 	if(data.type == DDZConstant.Anti_Tribute_Type.SINGLE) {
	// 		str = Utils.string_formatByLua(DDZConstant.ANTI_TRIBUTE_SELF_1, DDZConstant.POS_INFO[seat], data.cards.length);
	// 	}
	// 	else {
	// 		if(seat == 0 || seat == 2 || seat == 4) {
	// 			str = Utils.string_formatByLua(DDZConstant.ANTI_TRIBUTE_ALLY_1, DDZConstant.POS_INFO[seat], data.cards.length);
	// 			antiType = 2;
	// 		}
	// 		else {
	// 			str = Utils.string_formatByLua(DDZConstant.ANTI_TRIBUTE_ENEMY_1, DDZConstant.POS_INFO[seat], data.cards.length);
	// 			antiType = 3;
	// 		}
	// 	}

		
	// 	this.createTributeListItem({
	// 		text: str, 
	// 		icon: "statusKang", 
	// 		antiCards: data.cards, 
	// 		antiType: antiType,
	// 		isMeIncluded: isMeIncluded
	// 	})
	// }

	// createTributeListItem(data) {
	// 	this.print("TributePrefabCtr:createTributeListItem",data);
	// 	let payNode = instantiate(this.itemNode);
	// 	payNode.active = true;
	// 	payNode.parent = this.contentNode;

	// 	if(data.icon) {
	// 		let icon = instantiate(this.tributeIcon);
	// 		icon.active = true;
	// 		icon.parent = payNode;
	// 		this.getPreLoaderRes(DDZRes.Picture_TributeIcon.bundle, 
	// 			DDZRes.Picture_TributeIcon.path + data.icon + "/spriteFrame", 
	// 			SpriteFrame, (res) => {
	// 			icon.getComponent(Sprite).spriteFrame = res;
	// 		})
	// 	}

	// 	if(data.text) {
	// 		let txt = instantiate(this.tributeLabel);
	// 		txt.active = true;
	// 		txt.parent = payNode;
	// 		txt.getComponent(Label).string = data.text;
	// 		if(data.isMeIncluded) {
	// 			txt.getComponent(Label).color = color(255, 0, 0);
	// 		}
	// 	}

	// 	//购买牌列表
	// 	if(data.payCards && data.payCards.length > 0) {
	// 		data.payCards.forEach(card => {
	// 			let cardMap = PokerHelper.key2Local(card);
	// 			let cardNode = instantiate(this.cardNode);
	// 			cardNode.active = true;
	// 			cardNode.getComponent(ddzTributeCardCtr).setCardMap(cardMap);
	// 			cardNode.parent = payNode;
	// 		});
	// 	}

	// 	if(data.noCardNum && data.noCardNum > 0) {
	// 		for(let index = 0; index < data.noCardNum; ++index) {
	// 			let noCardText = instantiate(this.tributeLabel);
	// 			noCardText.active = true;
	// 			noCardText.getComponent(Label).string = "无";

	// 			noCardText.parent = payNode;
	// 		}
	// 	}

	// 	//抗贡信息
	// 	if(data.antiCards) {
	// 		let cardNode = instantiate(this.cardNode);
	// 		cardNode.active = true;
	// 		let cardMap = PokerHelper.key2Local(data.antiCards[0]);
	// 		cardNode.getComponent(ddzTributeCardCtr).setCardMap(cardMap);
	// 		cardNode.parent = payNode;

	// 		let antiTxt = DDZConstant.ANTI_TRIBUTE_SELF_2;
	// 		if(data.antiType == 1) {
	// 			antiTxt = DDZConstant.ANTI_TRIBUTE_SELF_2;
	// 		}
	// 		else if(data.antiType == 2) {
	// 			antiTxt = DDZConstant.ANTI_TRIBUTE_ALLY_2;
	// 		}
	// 		else if(data.antiType == 3) {
	// 			antiTxt = DDZConstant.ANTI_TRIBUTE_ENEMY_2;
	// 		}

	// 		let antiLabel = instantiate(this.tributeLabel);
	// 		antiLabel.active = true;
	// 		antiLabel.getComponent(Label).string = antiTxt;
	// 		if(data.isMeIncluded) {
	// 			antiLabel.getComponent(Label).color = color(255, 0, 0);
	// 		}
	// 		antiLabel.parent = payNode;
	// 	}
		
	// 	if(data.moneyCard && data.moneyCard > 0) {
	// 		let cardMap = PokerHelper.key2Local(data.moneyCard);
	// 		let cardNode = instantiate(this.cardNode);
	// 		cardNode.active = true;
	// 		cardNode.parent = payNode;
	// 		cardNode.getComponent(ddzTributeCardCtr).setCardMap(cardMap);

	// 		// 买字
	// 		let buyLabel = instantiate(this.tributeLabel);
	// 		buyLabel.getComponent(Label).string = DDZConstant.BUY_CARD_2;
	// 		buyLabel.active = true;
	// 		buyLabel.parent = payNode;
	// 		if(data.isMeIncluded) {
	// 			buyLabel.getComponent(Label).color = color(255, 0, 0);
	// 		}
	// 	}

	// 	// 买牌信息（后）
	// 	if(data.sellCard) {
	// 		let cardMap = PokerHelper.key2Local(data.sellCard);
	// 		let cardNode = instantiate(this.cardNode);
	// 		cardNode.active = true;
	// 		cardNode.parent = payNode;
	// 		cardNode.getComponent(ddzTributeCardCtr).setCardMap(cardMap);

	// 	}
	// }

	getTributeNum() {
		return this.contentNode.children.length;
	}
}

