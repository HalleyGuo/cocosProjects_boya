import { Node, Prefab, Sprite, SpriteFrame, _decorator, instantiate } from 'cc';
import { Utils } from 'db://assets/utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { chiItemPrefabCtr } from './chiItemPrefabCtr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';

const { ccclass, property, menu } = _decorator;

/**
 * Name = chiViewPrefabCtr
 * URL = db://assets/package/game/script/chiViewPrefabCtr.ts
 * Time = Fri Apr 29 2022 10:39:16 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad//>onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('chiViewPrefabCtr')
//方便编辑器识别的菜单项目
@menu('prefab/game_gj/chiViewPrefabCtr')
export class chiViewPrefabCtr extends BaseComponent {

	//吃牌预制体
	@property(Prefab)
	chiItemPrefab: Prefab = null!;

	//吃牌界面
	@property(Node)
	chiView: Node = null!;

	//拜牌界面1
	@property(Node)
	baiView1: Node = null!;

	//界面背景图片列表
	@property([SpriteFrame])
	viewBkgSFList: SpriteFrame[] = [];

	//拜牌界面2
	@property(Node)
	baiView2: Node = null!;

	//吃牌牌列表界面
	@property(Node)
	chiCardListView: Node = null!;

	//拜牌牌列表界面1
	@property(Node)
	baiCardListView1: Node = null!;

	//拜牌牌列表界面2
	@property(Node)
	baiCardListView2: Node = null!;
	
	card: number = 0;
	cardList: number[] = [];
	opts = null;
	closeCallback = null;
	chiCode: 0;
	baiCode01: 0;
	baiCode02: 0

	/** 开始加载 */
	onLoad() {
	}

	init(card, cardList, opts, closeCallback) {
		this.card = card;
		this.cardList = cardList;
		this.opts = opts;
		this.closeCallback = closeCallback;

		let chiOpts = this.checkChiData(cardList, card, opts);

		this.chiCardListView.removeAllChildren();

		this.chiView.getComponent(Sprite).spriteFrame = this.viewBkgSFList[chiOpts.length > 3 ? 1 : 0];
		
		this.baiView1.active = false;
		this.baiView2.active = false;

		chiOpts.forEach(v => {
			let cards = GJPokerhHelper.getCardsByOptCode(card, v.optCode);
			if(cards.length) {
				let chiItemNode = instantiate(this.chiItemPrefab)
				chiItemNode.getComponent(chiItemPrefabCtr).init(card, cards, v, this.onChiItemClick.bind(this));
				chiItemNode.parent = this.chiCardListView;
			}
		});
	}

	onChiCloseBtnClick() {
		this.node.active = false;

		if(this.closeCallback) {
			this.closeCallback();
		}
	}

	onBai1CloseBtnClick() {
		this.hideItemBkg(0);

		this.baiView1.active = false;
		this.baiView1.active = false;
	}

	onBai2CloseBtnClick() {
		this.hideItemBkg(1);

		this.baiView1.active = false;
	}

	onChiItemClick(card, tabData, view: chiItemPrefabCtr) {
		this.hideItemBkg(0);
		if(view) {
			view.setBgVisible(true);
		}

		this.chiCode = tabData.optCode;

		if(!tabData.childOpts || tabData.childOpts.length == 0) {
			this.sendOpMsg([this.chiCode]);
		}
		else {
			this.baiCardListView1.removeAllChildren();
	
			this.baiView1.getComponent(Sprite).spriteFrame = this.viewBkgSFList[tabData.childOpts.length > 3 ? 1 : 0];
			
			this.baiView1.active = true;
			this.baiView2.active = false;
	
			tabData.childOpts.forEach(v => {
				let cards = GJPokerhHelper.getCardsByOptCode(card, v.optCode);
				if(cards.length) {
					let chiItemNode = instantiate(this.chiItemPrefab)
					chiItemNode.getComponent(chiItemPrefabCtr).init(card, cards, v, this.onBaiItemClick1.bind(this));
					chiItemNode.parent = this.baiCardListView1;
				}
			});
		}
	}

	onBaiItemClick1(card, tabData, view: chiItemPrefabCtr) {
		this.hideItemBkg(1);
		if(view) {
			view.setBgVisible(true);
		}

		this.baiCode01 = tabData.optCode;
		
		if(!tabData.childOpts || tabData.childOpts.length == 0) {
			this.sendOpMsg([this.chiCode, this.baiCode01]);
		}
		else {
			this.baiCardListView2.removeAllChildren();
	
			this.baiView2.getComponent(Sprite).spriteFrame = this.viewBkgSFList[tabData.childOpts.length > 3 ? 1 : 0];
			
			this.baiView2.active = true;
	
			tabData.childOpts.forEach(v => {
				let cards = GJPokerhHelper.getCardsByOptCode(card, v.optCode);
				if(cards.length) {
					let chiItemNode = instantiate(this.chiItemPrefab)
					chiItemNode.getComponent(chiItemPrefabCtr).init(card, cards, v, this.onBaiItemClick2.bind(this));
					chiItemNode.parent = this.baiCardListView2;
				}
			});
		}
	}

	onBaiItemClick2(card, tabData, view: chiItemPrefabCtr) {
		this.hideItemBkg(2);
		if(view) {
			view.setBgVisible(true);
		}
		this.baiCode02 = tabData.optCode;
		this.sendOpMsg([this.chiCode, this.baiCode01, this.baiCode02]);
	}
		
	//新加的方法
	checkChiData(cardArray, card, opts) {
		// body
		let curCardArray = Utils.clone(cardArray);
		let optCodes = [];
		let chiMax = 0;
		curCardArray.forEach((v, k) => {
			if(v == card) {
				chiMax = chiMax + 1;
			}
		})

		if(chiMax >= 3) {
			return;
		}

		let optTmps = [];
		opts = opts || {};
		opts.forEach((v, k) => { 
			if(	v == GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI || 
				v == GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI || 
				v == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE || 
				v == GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI ||
				v == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME || 
				v == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX || 
				v == GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN) {
				optTmps.push(v);
			}
		})

		let newOpts = [];
		optTmps.forEach((v, k) => { 
			let tmp = {
				optCode: 0,
				childOpts: null
			};
			tmp.optCode = v;
			tmp.childOpts = this.checkChiDataByCode(curCardArray, card, optTmps, v, false)[0];
			newOpts.push(tmp);
		})
		return newOpts;
	}

	checkChiDataByCode(cardArray, card, opts, curOpt, isRemoveSelf) {
		// body
		let chiCards = GJPokerhHelper.getCardsByOptCode(card, curOpt);
		let newOpts = [];
		if(chiCards.length != 0) {
			let isHasMySelf = false;
			if(!isRemoveSelf) {//说明此时是第一次来的，并且是吃来的
				//从读取的牌中删除自己
				chiCards.forEach((v, k) => { 
					if(v == card) {
						chiCards.splice(k, 1);
						return;
					}
				})
			} else {
				//此时是摆来的
				//此时判断是否存在自己
				cardArray.forEach((v, k) => { 
					if(v == card) {
						isHasMySelf = true;
					}
				})
				if(!isHasMySelf) {//如果在摆的时候已经没有自己了，就说明此时不能往下摆
					return [newOpts, false];
				}
			}

			let delNum = chiCards.length;
			let delRes = [];
			let curCardArray = Utils.clone(cardArray);
			for(let i=0; i < delNum; ++i) {
				curCardArray.forEach((v, k) => { 
					if(v == chiCards[i]) {
						curCardArray.splice(k, 1);
						return;
					}	
				})
			}
			let [childOpts, isCanBai] = this.checkChiDataInArray(curCardArray, card, opts);
			if(childOpts && childOpts.length != 0) {
				childOpts.forEach((v, k) => { 
					let tmp = {
						optCode: 0,
						childOpts: []
					};
					tmp.optCode = v;
					let childOpts1, isCanBai1 = this.checkChiDataByCode(curCardArray, card, opts, v, true);
					if(isCanBai1) {
						tmp.childOpts = childOpts1;
						newOpts.push(tmp);
					}
				})
			}
			return [newOpts, isCanBai!=false];
		}
		return [newOpts, true];
	}


	checkChiDataInArray(cardArray, card, opts): [number[], boolean] {
		// body
		let cardArrayTmp = [];
		let isRemoveSelf = false;
		cardArray.forEach((v, k) => { 
			if(v == card) {
				if(isRemoveSelf) {
					cardArrayTmp.push(v);
				}
				isRemoveSelf = true;
			} else {
				cardArrayTmp.push(v);
			}
		})

		if(!isRemoveSelf) {
			return [null, true];
		}

		let optCodes = [];
		//判断是否有左吃
		let isHasLeft1 = 0;
		let isHasMid1 = 0;
		let isHasRight1 = 0;
		let isHasEQS1 = 0;

		let isHasLeft2 = 0;
		let isHasMid2 = 0;
		let isHasRight2 = 0;
		let isHasEQS2 = 0;

		let isHasSame = 0;
		let isHasMix1 = 0;
		let isHasMix2 = 0;

		cardArrayTmp.forEach((v, k) => { 
			if(v == card-2) {
				isHasRight1 = isHasRight1 + 1;
			}

			if(v == card-1) {
				isHasRight2 = isHasRight2 + 1;
				isHasMid1 = isHasMid1 + 1;
			}

			if(v == card+1) {
				isHasMid2 = isHasMid2 + 1;
				isHasLeft1 = isHasLeft1 + 1;
			}

			if(v == card+2) {
				isHasLeft2 = isHasLeft2 + 1;
			}

			if(v == card) {
				isHasMix1 = isHasMix1 + 1;
			}

			if(card>10) {
				if(v == card-10) {
					isHasMix2 = isHasMix2 + 1;
					isHasSame = isHasSame + 1;
				}
			} else {
				if(v == card+10) {
					isHasMix2 = isHasMix2 + 1;
					isHasSame = isHasSame + 1;
				}
			}

			if(card == 2 || card == 12) {
				if(v == card + 5) {
					isHasEQS1 = isHasEQS1 + 1;
				} else if( v == card + 8) {
					isHasEQS2 = isHasEQS2 + 1;
				}
			} else if( card == 7 || card == 17) {
				if(v == card - 5) {
					isHasEQS1 = isHasEQS1 + 1;
				} else if( v == card + 3) {
					isHasEQS2 = isHasEQS2 + 1;
				}
			} else if( card == 10 || card == 20) {
				if(v == card - 8) {
					isHasEQS1 = isHasEQS1 + 1;
				} else if( v == card - 3) {
					isHasEQS2 = isHasEQS2 + 1;
				}
			}
		})

		isHasLeft1 = isHasLeft1 > 2 && 0 || isHasLeft1;
		isHasLeft2 = isHasLeft2 > 2 && 0 || isHasLeft2;
		isHasRight1 = isHasRight1 > 2 && 0 || isHasRight1;
		isHasRight2 = isHasRight2 > 2 && 0 || isHasRight2;
		isHasMid1 = isHasMid1 > 2 && 0 || isHasMid1;
		isHasMid2 = isHasMid2 > 2 && 0 || isHasMid2;
		isHasSame = isHasSame > 2 && 0 || isHasSame;
		isHasEQS1 = isHasEQS1 > 2 && 0 || isHasEQS1;
		isHasEQS2 = isHasEQS2 > 2 && 0 || isHasEQS2;
		isHasMix1 = isHasMix1 > 2 && 0 || isHasMix1;
		isHasMix2 = isHasMix2 > 2 && 0 || isHasMix2;

		if(isHasLeft1>0 && isHasLeft2>0 && (card == 1 || card == 11)) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE) {
					optCodes.push(v);
					return;
				}
			})
		}
		if(isHasMid1>0 && isHasMid2>0 && (card == 2 || card == 12)) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE) {
					optCodes.push(v);
					return;
				}
			})
		}
		if(isHasRight1>0 && isHasRight2>0 && (card == 3 || card == 13)) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE) {
					optCodes.push(v);
					return;
				}
			})
		}
		if(isHasLeft1>0 && isHasLeft2>0 && (card != 1 && card != 11)) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI) {
					optCodes.push(v);
					return;
				}
			})
		}

		if(isHasMid1>0 && isHasMid2>0 && (card != 2 && card != 12)) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI) {
					optCodes.push(v);
					return;
				}
			})
		}

		if(isHasRight1>0 && isHasRight2>0 && (card != 3 && card != 13)) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI) {
					optCodes.push(v);
					return;
				}
			})
		}

		if(isHasSame >= 2) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME) {
					optCodes.push(v);
					return;
				}
			})
		} 

		if(isHasEQS1>0 && isHasEQS2>0) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN) {
					optCodes.push(v);
					return;
				}
			})
		} 

		if(isHasMix1 >0 && isHasMix2 > 0 ) {
			opts.forEach((v, k) => { 
				if(v == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX) {
					optCodes.push(v);
					return;
				}
			})
		}

		if(optCodes.length != 0) {
			return [optCodes, true];
		} else {
			if(isRemoveSelf) {
				return [null, false];
			} else {
				return [null, true];
			}
		}
	}

	sendOpMsg(opList) {
		this.node.active = false;
		EventManager.dispatch(GJEvent.NET_REQ_TAKE_OPERATION, opList);
	}

	hideItemBkg(id) {
		let view = this.chiCardListView;
		if(id == 1) {
			view = this.baiCardListView1;
		}
		else if(id == 2) {
			view = this.baiCardListView2;
		}

		let children = view.children;
		children.forEach(child => {
			let itemCtr = child.getComponent(chiItemPrefabCtr)
			if(itemCtr) {
				itemCtr.setBgVisible(false);
			}
		})
	}
}

