
import { EventTouch, Layout, Node, Rect, UITransform, Vec3, _decorator, tween } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZEvent } from './common/DGZEvent';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';
import { DGZTxt } from './common/DGZTxt';
import { handerCardsCtr } from './handerCardsCtr';
const { ccclass, property } = _decorator;

/**
 * Name = KouDiCardsCtr
 * URL = db://assets/package/game/script/KouDiCardsCtr.ts
 * Time = Mon Jul 25 2022 15:27:02 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('KouDiCardsCtr')
export class KouDiCardsCtr extends handerCardsCtr {

	//手牌预制体
	@property({ tooltip: "要去往的节点", type: Node })
	toNode: Node = null!;

	//手牌预制体
	@property({ tooltip: "要去往的节点", type: SpriteLabel })
	chooseNumLabel: SpriteLabel = null!;
	//创建的位置记录{index : Vec3}
	_recordCreatePokerPos: any = {};

	//多选延时显示
	chooseManyTime = false;

	constructor() {
		super();
	}
	onLoad() {
		//设置的宽高
		this._pokerWidth = 198 * 0.75;
		this._pokerHeight = 268 * 0.75;
	};
	/** 当前牌 */
	private _currowCardsMap = [];

	/** 选中的牌 */
	private _chooseCardsMap = [];

	/** 初始化模块事件 */
	protected onInitModuleEvent() {

	}
	/** 确认扣底 */
	public onClickSendKouDi(event: EventTouch) {
		let cardList = [];
		for (let i = 0; i < this.toNode.children.length; i++) {
			let pokerView: Node = this.toNode.children[i];
			if (pokerView && pokerView.activeInHierarchy == true) {
				cardList.push(pokerView.getComponent(cardPrefabCtr).cardMap);
			}
		}
		EventManager.dispatch(DGZEvent.NET_REQ_PLACE_BASE, cardList)
	};
	/** 开始加载 */
	public startLoad(cardsMap, bottomCardList) {
		console.log("要创建的牌:", cardsMap, this.toNode);
		this._UITransComp = this.node.getComponent(UITransform);

		this.clear();
		//适配
		let layout = this.node.getComponent(Layout);
		layout.spacingX = 0 - this._pokerWidth / 2;

		let mainColor = GCache.Desk.mainColor;           //主花色
		let sortCardsList = DGZPokerhHelper.SortCards(cardsMap, mainColor)
		let bottomSortCardList = DGZPokerhHelper.SortCards(bottomCardList, mainColor)

		// setTimeout(() => {
			this.addCards(sortCardsList, false, false)
			this.addCards(bottomSortCardList, false, true)
		// }, 0);
		this._currowCardsMap = this._currowCardsMap.concat(bottomSortCardList);;
	};


	/** 点击回调 */
	protected onClickCallback(event: EventTouch) {
		if (this._chooseCardsMap.length >= 8 && event.target.parent == this.node) {
			console.log("超出8张===>");
			return;
		}
		this.onTouchtEventCallback(event);
	}
	/** 触摸回调 */
	//触摸回调
	//触摸回调
	protected onTouchtEventCallback(event: EventTouch) {
		// super.onTouchtEventCallback(event);
        // console.log("触摸回调", event, "坐标:", event.touch.getStartLocation());
        let touchWorldPos = event.touch.getUILocation();
        if (event.type == Node.EventType.TOUCH_START) {
            this._currStartTouchPos = Utils.node_PositionCanvasToWorldPos(touchWorldPos);
            this._currEndTouchPos = this._currStartTouchPos;

            this._touchInvalid = false;
            // // 检查触摸卡牌是否是当前折叠展开花色
            // let unfoldState = this.getUnfoldStateByCardMap(event.target.getComponent(cardPrefabCtr).cardMap);
            // if(this._unfoldStatus != unfoldState && this._unfoldStatus != Dgz_unfoldState.NoUnfold) {
            //     this._unfoldStatus = unfoldState;
            //     this.updateCardPos(this._unfoldStatus);
            //     this._touchInvalid = true;
            // }
            // else {
            //     this._touchInvalid = false;
            // }
        } else {
            this._currEndTouchPos = Utils.node_PositionCanvasToWorldPos(touchWorldPos);
        }

        // 点击开始，不是此时展开花色，只展开
        if(!this._touchInvalid) {
            let isEnding = false;
            if (event.type == Node.EventType.TOUCH_END || event.type == Node.EventType.TOUCH_CANCEL) {
                isEnding = true;
            }
            this.countTouchPokerView(this._currStartTouchPos, this._currEndTouchPos, isEnding, event.target);
        }
	}

	/** 获取每张poker矩形显示区域的坐标(左下角为原点) */
	protected getShowPokerViewRect(parent: Node): Array<Rect> {
		let pokerRectArray = super.getShowPokerViewRect(parent);
		for (let i = pokerRectArray.length - 1; i >= 0; i--) {
			for (let m = (i - 1); m >= 0; m--) {

				if (i != m && pokerRectArray[i].intersects(pokerRectArray[m]) == true) {
					//重叠矩形
					let newRect = new Rect();
					Rect.intersection(newRect, pokerRectArray[i], pokerRectArray[m]);
					if (pokerRectArray[i].y < pokerRectArray[m].y) {
						pokerRectArray[m].y = pokerRectArray[m].y + newRect.height;
						pokerRectArray[m].height = pokerRectArray[m].height - newRect.height;
					}
				}
			}
		}
		return pokerRectArray;
	}
	/** 松开的回调 */
	protected touchPokerCickEnding(cardCtr: cardPrefabCtr, pokerView: Node) {
		cardCtr.setCardGray(false);
		if (pokerView.parent == this.node) {//选中了
			setTimeout(() => {
				if (this._chooseCardsMap.length >= 8) {
					if (this.chooseManyTime == false) {
						//扣底的牌多于6张
						EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: DGZTxt.option_placeBase_card_too_enough });
						this.chooseManyTime = true;
						let timeout = this.addScheduler(3, () => {
							this.stopScheduler(timeout);
							this.chooseManyTime = false;
						})
					}

					return;
				}
				this.addChoosePoker(cardCtr, pokerView);
			}, 0);
		} else if (pokerView.parent == this.toNode) {//取消选中
			setTimeout(() => {
				this.cancelChoosePoker(cardCtr, pokerView);
			}, 0);
		}
	}
	/**poker点击结束的音效处理 */
	protected playClickMusic(isCanPlay = false) {
		if (isCanPlay == true) {
			EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Card_Click);
		}
	}

	/** 添加选中 */
	addChoosePoker(cardCtr: cardPrefabCtr, pokerView: Node) {
		if (!pokerView || pokerView.isValid == false) {
			return;
		}
		
		if (!this.toNode) {
			return;
		}
		//适配
		let layout = this.toNode.getComponent(Layout);
		layout.spacingX = 0 - this._pokerWidth * 0.7;

		this._chooseCardsMap.push(pokerView);

		let pos = this.getWillMoveToWorldPos(cardCtr, this.toNode);
		this.runChooseAni(cardCtr, pokerView, this.toNode, pos);
		this.playClickMusic(true);
	}
	/** 取消选中 */
	cancelChoosePoker(cardCtr: cardPrefabCtr, pokerView: Node) {
		if (!pokerView || pokerView.isValid == false) {
			return;
		}
		for (let i = 0; i < this._chooseCardsMap.length; i++) {
			let one = this._chooseCardsMap[i];
			if (one == pokerView) {
				this._chooseCardsMap.splice(i, 1);
				let pos = this.getWillMoveToWorldPos(cardCtr, this.node);
				this.runChooseAni(cardCtr, pokerView, this.node, pos);
				break;
			}
		}
		this.playClickMusic(true);
	}
	/** 获取将要移到位置的坐标 */
	getWillMoveToWorldPos(cardCtr: cardPrefabCtr, toEndParent: Node) {
		let index = -1;
		let resultWorldPos = toEndParent.getWorldPosition();
		if (toEndParent == this.node) {
			index = cardCtr.index;

			let [willIndex, sordCardsMap] = this.assertCardMap(cardCtr.cardMap, toEndParent);

			if (this._recordCreatePokerPos && this._recordCreatePokerPos[willIndex]) {
				resultWorldPos = this._recordCreatePokerPos[willIndex];
			}
		}
		return resultWorldPos;
	}
	/** 插入一张牌 获取新队列和插入索引 */
	assertCardMap(cardMap, parent: Node, isSort: boolean = true) {
		let currowCardsMap = [];

		for (let i = 0; i < parent.children.length; i++) {
			let pokerView: Node = parent.children[i];
			if (pokerView && pokerView.activeInHierarchy == true) {
				currowCardsMap.push(pokerView.getComponent(cardPrefabCtr).cardMap);
			}
		}
		if (cardMap) {
			currowCardsMap.push(cardMap);
		}
		let sortCardsMap;
		if (isSort == true) {
			let mainColor = GCache.Desk.mainColor;           //主花色
			let sortCardsList = DGZPokerhHelper.SortCards(currowCardsMap, mainColor)

			sortCardsMap = sortCardsList;
		} else {
			sortCardsMap = currowCardsMap;
		}

		let index = 0;
		for (let i = 0; i < sortCardsMap.length; i++) {
			if (cardMap && cardMap[0] == sortCardsMap[i][0] && cardMap[1] == sortCardsMap[i][1]) {
				index = i;
				break;
			};
		}
		return [index, sortCardsMap]
	}
	/** 选中动画 */
	runChooseAni(cardCtr: cardPrefabCtr, pokerView: Node, toEndParent: Node, toEndPos = null) {
		setTimeout(() => {
			if (!pokerView || pokerView.isValid == false) {
				return;
			}
			let startWorldPos = toEndPos ? toEndPos : toEndParent.getWorldPosition();
			let startNodePos = new Vec3();
			pokerView.active = true;
			pokerView.parent.getComponent(UITransform).convertToNodeSpaceAR(startWorldPos, startNodePos);
			tween(pokerView)
				.to(0.1, { position: startNodePos })
				.call(() => {
					pokerView.removeFromParent();
					toEndParent.addChild(pokerView);
					this.refreshPokerListByData(null, toEndParent);

					this.refreshNumLabel();
				})
				.start()
		}, 0);
	}
	/** 添加牌 */
	addCards(cardsMap, isShowAni: boolean = false, isBaseCards = false) {
		cardsMap = Utils.nullToDefault(cardsMap, [])

		//点击回调
		let onClickFunc = Utils.handler(this, this.onClickCallback);
		//牌的缩放比例
		let rate = this._pokerHeight / this._defaultPokerHeight;

		let mainColor = GCache.Desk.mainColor;           //主花色

        let handCardMap = this.getHandCardsMap();
        handCardMap = handCardMap.concat(cardsMap);
        handCardMap = DGZPokerhHelper.SortCards(handCardMap, mainColor);
        console.log("发牌==>，", handCardMap);
		this.clear();
		//适配
		let layout = this.node.getComponent(Layout);
		let allChildWidth = this._pokerWidth * (handCardMap.length);
		if (allChildWidth / this._UITransComp.width > 1) {
			layout.spacingX = 0 - (this._pokerWidth - 55);
			layout.spacingY = 0;
		} else {
			layout.spacingX = 0;
			layout.spacingY = 0;
		}
		//创建poker
		for (let i = 0; i < handCardMap.length; i++) {
			let cardMap = handCardMap[i];
			if (cardMap && DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
				let pokerList = this.getOneCard();
				let pokerView = pokerList.Poker;
				//设置牌的缩放比例
				pokerView.setScale(new Vec3(rate, rate, 1));

				let cardCtr = pokerView.getComponent(cardPrefabCtr);
				cardCtr.initData();
				cardCtr.setIsPokerChoice(false);
				cardCtr.cardMap = cardMap;
				pokerView.parent = this.node;
				//记录下表标
				cardCtr.index = i;
				//注册点击回调
				cardCtr.DelegateClickCallback = onClickFunc;

				cardCtr.updateMainCardEnable = true;
				let isShowStar = false;
				if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
					isShowStar = true;
				}
				if (mainColor != null && isShowStar != null) {
					cardCtr.setStarVisible(isShowStar);
				}

				// setTimeout(() => {
				if(pokerView.position) {
					// cardCtr.initPositionY = pokerView.position.y;
					//记录位置
					this._recordCreatePokerPos[i] = pokerView.getWorldPosition();
				}
				// }, 0);
			}
		}
		this.refreshHandCardList();
        
        let cardIndex = 0
        for (let i = 0; i < cardsMap.length; i++) {
            let cardMap = cardsMap[i];
            while(cardIndex < handCardMap.length) {
                let normalCardMap = handCardMap[cardIndex];
                if (cardMap[0] == normalCardMap[0] && cardMap[1] == normalCardMap[1] && cardMap[2] == normalCardMap[2]) {
                    let cardNode = this._pokerViewArray[cardIndex];
                    
					if(cardNode) {
						let cardCtr = cardNode.getComponent(cardPrefabCtr);
						// cardCtr.setIsPokerChoice(isShowAni == true);
						cardCtr.setBottomVisible(isBaseCards);
					}

                    ++cardIndex;
                    break;
                }
                ++cardIndex;
            }
        }
	}

	/** 根据数据刷新牌 */
	refreshPokerListByData(cardsMap, parent: Node) {
		let [index, sortCardsMap] = this.assertCardMap(cardsMap, parent, parent == this.node);
		//适配
		if (parent == this.node) {
			let layout = parent.getComponent(Layout);
			let allChildWidth = this._pokerWidth * (sortCardsMap.length);
			if (allChildWidth / this._UITransComp.width > 1) {
				layout.spacingX = 0 - (this._pokerWidth - 55);
				layout.spacingY = 0;
			} else {
				layout.spacingX = 0;
				layout.spacingY = 0;
			}
		}

		let tempPoker: Array<Node> = [];
		let needAddCardsMap = [];
		for (let index = 0; index < parent.children.length; index++) {
			if (parent.children[index].activeInHierarchy == true) {
				tempPoker.push(parent.children[index]);
			}
		}

		if (tempPoker.length > sortCardsMap.length) {
			for (let i = tempPoker.length - 1; i >= sortCardsMap.length; i--) {
				let pokerView = tempPoker[i];
				if (pokerView && pokerView.activeInHierarchy == true) {
					pokerView.destroy();
				}
				tempPoker.splice(i, 1);
			}
		}

		let mainColor = GCache.Desk.mainColor;           //主花色

		for (let i = 0; i < sortCardsMap.length; i++) {
			let cardMap = sortCardsMap[i];
			if (tempPoker[i]) {
				let pokerView = tempPoker[i];
				let cardCtr = pokerView.getComponent(cardPrefabCtr);
				if (cardCtr.cardMap[0] != cardMap[0] || cardCtr.cardMap[1] != cardMap[1]) {
					cardCtr.cardMap = cardMap;

					cardCtr.updateMainCardEnable = true;
					cardCtr.setCardGray(false);
					let isShowStar = false;
					if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
						isShowStar = true;
					}
					if (mainColor != null && isShowStar != null) {
						cardCtr.setStarVisible(isShowStar);
					}
					cardCtr.initView();

				}
			}
		}
	}

	protected clear() {
		super.clear();
		this._chooseCardsMap = [];
		this._recordCreatePokerPos = {};
		this.toNode && this.toNode.removeAllChildren();
	}


	start() {

	};

	refreshNumLabel() {
		this.chooseNumLabel.string = this.toNode.children.length.toString();
	}

	//销毁
	onDestroy() {

	};

}

