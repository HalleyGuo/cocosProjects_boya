
import { EventTouch, Label, Layers, Node, Prefab, Rect, UITransform, Vec2, Vec3, _decorator, instantiate, tween, v3, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { cardPrefabCtr } from './cardPrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZPokerhHelper } from './common/DGZPokerhHelper';
import { DGZRes } from './common/DGZRes';
const { ccclass, property } = _decorator;

/**
 * Name = handerCardsCtr
 * URL = db://assets/package/game/script/handerCardsCtr.ts
 * Time = Tue Jul 19 2022 14:18:26 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

const Dgz_unfoldState = {  //展开状态
    Normal: -1,
    MajorCard: 0,          //主牌
    SpadesCard: 1,
    HeartsCard: 2,
    ClubsCard: 3,
    DiamondsCard: 4,
    NoUnfold: 5            //不展开
};
const colorStates = {
    [DGZConstant.CardColor.RedBlock]: Dgz_unfoldState.DiamondsCard,
    [DGZConstant.CardColor.BlackFlower]: Dgz_unfoldState.ClubsCard,
    [DGZConstant.CardColor.RedHeart]: Dgz_unfoldState.HeartsCard,
    [DGZConstant.CardColor.BlackHeart]: Dgz_unfoldState.SpadesCard,
    [DGZConstant.CardColor.JokerKing]: Dgz_unfoldState.MajorCard
};

@ccclass('handerCardsCtr')
export class handerCardsCtr extends BaseComponent {

    //手牌预制体
    @property({ tooltip: "手牌预制体", type: Prefab })
    cardPref: Prefab = null!;

    //主牌个数节点
    @property({ tooltip: "主牌个数节点", type: Node })
    zhuCardNumNode: Node = null!;

    //主牌个数标签
    @property({ tooltip: "主牌个数标签", type: Label })
    zhuCardNumLabel: Label = null!;

    //牌的实际宽高
    _defaultPokerWidth = 198;
    _defaultPokerHeight = 268;
    //设置的宽高
    _pokerWidth = 198 * 0.75;
    _pokerHeight = 268 * 0.75;
    //牌与牌之间的最大间距
    _maxCardDistance = 125;
    //间隔倍数
    _CIM = 10;

    //手牌队列
    _pokerViewArray: Array<Node> = [];

    /** 发牌定时器句柄 */
    _handlerSchedulerFaPai = null;
    /** 状态 */
    _unfoldStatus = Dgz_unfoldState.Normal;
    /** 宽高脚本 */
    _UITransComp: UITransform = null;

    /** 当前开始触摸的坐标 */
    _currStartTouchPos: Vec2 = null;
    /** 当前结束触摸的位置 */
    _currEndTouchPos: Vec2 = null;

    /** 发牌阶段 要操作亮主/改主的牌 */
    _recordLiangZhuCardMap = null;
    /** 手牌是否可触发监听 */
    _isCanClick: boolean = true;

    /** 手牌是否可显示主牌和级牌 */
    _isCanShowRobMain: boolean = true;

    /** 触摸只展开牌，不做其他操作 */
    _touchInvalid: boolean = false;


    //选中牌 {node:boolean = false}
    choiceCardList: Map<any, boolean> = new Map();

    onLoad() {
        this._UITransComp = this.node.getComponent(UITransform);
        
        let width = view.getVisibleSize().width;
        let widthBoarder = (width >= 1440) ? 57 : 20;
        // this.getComponent(Widget).left == widthBoarder;
        // this.getComponent(Widget).right == widthBoarder;
        // this.getComponent(Widget).updateAlignment();
        this._UITransComp.width = width - widthBoarder * 2;
    };
    /** 初始化模块事件 */
    protected onInitModuleEvent() {
        //重置手牌
        this.addModelListener(DGZEvent.GAME_RESET_HAND_CARD, this.clear);

        //开始发牌
        this.addModelListener(DGZEvent.GAME_START_FAPAI, this.onDealCard);
        //发牌完成
        this.addModelListener(DGZEvent.GAME_FINISH_FAPAI, this.onFinishCard);
        //排序手牌
        this.addModelListener(DGZEvent.GAME_SORT_HAND_CARD, this.onSortCard);
        //排序手牌
        this.addModelListener(DGZEvent.GAME_SET_HAND_CARD_VISIBLE, this.onSetHandCardVisible);

        //我出牌 整理手牌
        this.addModelListener(DGZEvent.GAME_REFRESH_HAND_CARDS, this.onRefreshHandlerCard)
        //我出牌 整理手牌
        this.addModelListener(DGZEvent.GAME_INSERT_BASE_CARD, this.onInsertBaseCards)

        //更新手牌是否可点击
        this.addModelListener(DGZEvent.GAME_UPDATE_HAND_CAN_CLICK, this.updateHandCardClick);
        //刷新手牌为未选中状态
        this.addModelListener(DGZEvent.GAME_UPDATE_HAND_NOT_CHOOSE, this.resetHanderCardPos);

        //显示提示牌
        this.addModelListener(DGZEvent.GAME_PLAY_TIPS, this.showTipsCards);

		//有人出牌,刷新牌折叠
		this.addModelListener(DGZEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard)

		//有人出牌,刷新牌折叠
		this.addModelListener(DGZEvent.GAME_REAL_START, this.showZhuCardNum);


    }
    //点击事件
    protected onClickCallback(event: EventTouch) {
        if (this._isCanClick == false) {
            return;
        }
        this.onTouchtEventCallback(event);
    }

    /**更新手牌选中记录*/
    protected onClickChooseCallback(param, isRemove = false) {
        if (param == null || param == undefined) {
            return;
        }
        if (!isRemove) {
            this.choiceCardList.set(param, true);
        } else {
            this.choiceCardList.set(param, false);
        }
        //选中的牌
        let chooseCardsMap = [];
        this.choiceCardList.forEach((value, card) => {
            if (value == true && card.isValid == true) {
                chooseCardsMap.push(card);
            }
        })
        //通知:手牌记录有更新
        EventManager.dispatch(DGZEvent.GAME_TOAST_HANDCARD_RECORD, chooseCardsMap);
    }

    //触摸回调
    protected onTouchtEventCallback(event: EventTouch) {
        // console.log("触摸回调", event, "坐标:", event.touch.getStartLocation());
        let touchWorldPos = event.touch.getUILocation();
        if (event.type == Node.EventType.TOUCH_START) {
            this._currStartTouchPos = Utils.node_PositionCanvasToWorldPos(touchWorldPos);
            this._currEndTouchPos = this._currStartTouchPos;

            // 检查触摸卡牌是否是当前折叠展开花色
            let unfoldState = this.getUnfoldStateByCardMap(event.target.getComponent(cardPrefabCtr).cardMap);
            if(this._unfoldStatus != unfoldState && this._unfoldStatus != Dgz_unfoldState.NoUnfold) {
                this._unfoldStatus = unfoldState;
                this.updateCardPos(this._unfoldStatus);
                this._touchInvalid = true;
            }
            else {
                this._touchInvalid = false;
            }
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
    /** 计算区域内的牌(当前节点坐标系下的位置) */
    protected countTouchPokerView(touchStartPosition: Vec2, touchEndPosition: Vec2, isEnding: boolean = false, node: Node = null) {
        //计算滑动的矩形区域
        let width = Math.abs(Math.abs(touchStartPosition.x) - Math.abs(touchEndPosition.x));
        let height = Math.abs(Math.abs(touchStartPosition.y) - Math.abs(touchEndPosition.y));
        let x = touchStartPosition.x > touchEndPosition.x ? touchEndPosition.x : touchStartPosition.x;
        let y = touchStartPosition.y > touchEndPosition.y ? touchEndPosition.y : touchStartPosition.y;

        let rect = new Rect(x, y, width, height);

        let pokerRectArray = this.getShowPokerViewRect(node.parent);
        // console.log("矩形区域：", rect);
        // console.log("点的坐标：", touchEndPosition, "矩形区域：", pokerRectArray)
        let count = 0;
        let allChildren = node.parent.children;

        for (let i = 0; i < pokerRectArray.length; i++) {
            if (allChildren[i] && allChildren[i].active == true) {
                let cardCtr = allChildren[i].getComponent(cardPrefabCtr);
                // 不可点击，不进行判断
                if(!cardCtr.isCanClick) {
                    continue;
                }

                if (pokerRectArray[i].intersects(rect) == true) {
                    count = count + 1;
                    let cardMap = cardCtr.cardMap;
                    // console.log("当前选中牌：", cardMap);
                    cardCtr.setCardGray(true);
                    if (isEnding == true) {
                        this.touchPokerCickEnding(cardCtr, allChildren[i]);
                    }
                } else {
                    cardCtr.setCardGray(false);
                }
            };
        }
        if (count == 0 && node) {//容错一张未选中 区域问题
            let cardCtr = node.getComponent(cardPrefabCtr);
            if(cardCtr.isCanClick) {
                cardCtr.setCardGray(true);
                if (isEnding == true) {
                    this.touchPokerCickEnding(cardCtr, node);
                }
            }
        }
        if (isEnding == true) {
            this.playClickMusic();
        }

    }
    /**poker点击结束的处理 */
    protected touchPokerCickEnding(cardCtr: cardPrefabCtr, pokerView: Node) {
        // let unfoldStatus = 5 - cardCtr.cardMap[0]; 
        // if(unfoldStatus == this._unfoldStatus) {
            cardCtr.updateChoiceAni();
        // }
        // else {
            // this._unfoldStatus = unfoldStatus;
            // this.updateCardPos(this._unfoldStatus);
        // }
    }
    /**poker点击结束的音效处理 */
    protected playClickMusic() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Card_Click);
    }

    /** 获取每张poker矩形显示区域的坐标(左下角为原点) */
    protected getShowPokerViewRect(parent: Node): Array<Rect> {
        let allChildren = parent.children;
        //10 9 8 7 
        let posArray: Array<Rect> = [];

        //从右往左计算
        for (let i = allChildren.length - 1; i >= 0; i--) {
            let pokerView = allChildren[i];
            let uiTrans = pokerView.getComponent(UITransform);

            let pos = pokerView.worldPosition;
            let pos2 = Utils.node_PositionCanvasToWorldPos(new Vec2(pos.x, pos.y))

            let width = uiTrans.width * pokerView.scale.x;
            let height = uiTrans.height * pokerView.scale.y;
            let x = pos2.x - width / 2;
            let y = pos2.y - height / 2;
            // console.log("牌节点的坐标：i= " + i, pokerView.position, "世界坐标", pos, pos2)
            let rect = new Rect(x, y, width, height);

            if (posArray.length > 0) {//计算相交区域
                let isContains = rect.intersects(posArray[posArray.length - 1]);
                if (isContains) {
                    // console.log(`矩形包含  第${i}张牌`,)
                    let lastRect = posArray[posArray.length - 1];
                    if (pokerView.getSiblingIndex() > allChildren[i + 1].getSiblingIndex()) {//当前张在上一张上面
                        if (lastRect.x >= rect.x) {//上张在当前张右边 对上张处理
                            //相交区域的宽
                            let rectWidth = width - Math.abs(Math.abs(lastRect.x) - Math.abs(rect.x));
                            lastRect.x = lastRect.x + rectWidth;
                            lastRect.width = lastRect.width - rectWidth;

                        } else {//上张在当前张左边 要对上张做处理
                            lastRect.width = Math.abs(Math.abs(lastRect.x) - Math.abs(rect.x));
                        }
                    } else {//当前张在上一张下面
                        if (lastRect.x >= rect.x) {//上张在当前张右边 对当前张处理
                            //相交区域的宽
                            let rectWidth = width - Math.abs(Math.abs(lastRect.x) - Math.abs(rect.x));
                            rect.width = rect.width - rectWidth;

                        } else {//上张在当前张左边 要对当前张做处理
                            //相交区域的宽
                            let rectWidth = lastRect.width - Math.abs(Math.abs(lastRect.x) - Math.abs(rect.x));
                            rect.x = rect.x + rectWidth;
                            rect.width = rect.width - rectWidth;
                        }
                    }
                    posArray.push(rect)
                } else {
                    posArray.push(rect);
                }
            } else {
                posArray.push(rect);
            }
        }
        let res = posArray.reverse();
        return res
    }

    /** 处理牌 */
    onDealCard(isFast: boolean = false) {
        this.zhuCardNumNode.active = false;
        this.stopDealCardAnim();
        if (isFast == true) {
            let handCardMap = GCache.Desk.originalCardsMap;  //手牌
            let mainColor = GCache.Desk.mainColor;           //主花色
            let handCardList = DGZPokerhHelper.SortCards(handCardMap, mainColor);
            this.setCardArray(handCardList);

        } else {
            // let handCardMap = GCache.Desk.originalCardsMap;  //手牌
            // this.playDealCardAnim(handCardMap);
        }
    }
    /** 发牌完成 */
    onFinishCard(event = null, isSendFinishCmd: boolean = false) {
        this.zhuCardNumNode.active = false;
        this.stopDealCardAnim();
        this._recordLiangZhuCardMap = null;
        let handCardMap = GCache.Desk.originalCardsMap;  //手牌

        this._unfoldStatus = Dgz_unfoldState.HeartsCard;
        this.updateHanderPokerByData(handCardMap);

        this.addSchedulerOnce(0.01, () => {
            this.onSortCard(true);
        });
    }
    /** 整理刷新牌 */
    onRefreshHandlerCard(event, needCleanCardsMap, recordPokerList, isShowMainCard: boolean = null) {
        needCleanCardsMap = Utils.nullToDefault(needCleanCardsMap, []);
        recordPokerList = Utils.nullToDefault(recordPokerList, []);
        for (let i = 0; i < needCleanCardsMap.length; i++) {
            let trueCardNode = null;
            for (let m = 0; m < recordPokerList.length; m++) {
                let sendCardNode = recordPokerList[m];
                if (sendCardNode.isValid == true) {
                    let cardcomp = sendCardNode.getComponent(cardPrefabCtr);
                    if (cardcomp.cardColor == needCleanCardsMap[i][0] && cardcomp.cardNumber == needCleanCardsMap[i][1]) {
                        trueCardNode = sendCardNode;
                        recordPokerList.splice(m, 1);
                        break;
                    }
                }
            }
            this.refreshHandCardList();
            for (let m = 0; m < this._pokerViewArray.length; m++) {
                let cardNode = this._pokerViewArray[m];
                if (cardNode) {
                    if (cardNode == trueCardNode) {
                        this._pokerViewArray.splice(m, 1);
                        break;
                    } else {
                        if (cardNode.isValid == true) {
                            let cardcomp = cardNode.getComponent(cardPrefabCtr);
                            if (cardcomp.cardColor == needCleanCardsMap[i][0] && cardcomp.cardNumber == needCleanCardsMap[i][1]) {
                                trueCardNode = cardNode;
                                recordPokerList.splice(m, 1);
                                break;
                            }
                        }
                    }
                }
            }
            if (trueCardNode) {
                trueCardNode.destroy();
            }
        }
        //显示主牌花色
        if (isShowMainCard == true) {
            this.showHandlerPokerMainColor()
        }
        //重置手牌位置
        this.resetHanderCardPos(null, false);

        this.refreshHandCardList();

        this.updateCardPos(this._unfoldStatus, false);
    }
    /** 显示提示牌 */
    showTipsCards(event, cardsMap) {
        cardsMap = Utils.nullToDefault(cardsMap, []);
        if (cardsMap.length == 0 || cardsMap.length > this._pokerViewArray.length) {
            console.error("提示牌数据有误", cardsMap, this._pokerViewArray, cardsMap.length, this._pokerViewArray.length)
            return;
        }

        // 展开折叠
        let unfoldState = this.getUnfoldStateByCardMap(cardsMap[0]);
        if(this._unfoldStatus != unfoldState) {
            this._unfoldStatus = unfoldState;
            this.updateCardPos(this._unfoldStatus);
        }

        let resultNode = [];
        let clearNode = {};
        for (let i = 0; i < cardsMap.length; i++) {
            for (let m = 0; m < this._pokerViewArray.length; m++) {
                let cardNode = this._pokerViewArray[m];
                if (cardNode && cardNode.isValid == true) {
                    let cardcomp = cardNode.getComponent(cardPrefabCtr);
                    if (cardcomp.cardColor == cardsMap[i][0] && cardcomp.cardNumber == cardsMap[i][1]) {
                        if (clearNode[m] != true) {
                            resultNode.push(cardNode);
                            clearNode[m] = true;
                            break;
                        }
                    }
                }
            }
        }
        if (resultNode.length == cardsMap.length) {
            this.resetHanderCardPos(null, false);
            setTimeout(() => {
                for (let i = 0; i < resultNode.length; i++) {
                    let comp = resultNode[i].getComponent(cardPrefabCtr);
                    if (comp) {
                        comp.updateChoiceAni();
                    }
                }
            }, 0);
        }

    }
    /** 根据数据刷新牌 */
    updateHanderPokerByData(cardsMap) {
        let tempPoker: Array<Node> = [];
        let needAddCardsMap = [];
        for (let index = 0; index < this._pokerViewArray.length; index++) {
            if (this._pokerViewArray[index] && this._pokerViewArray[index].active == true) {
                tempPoker.push(this._pokerViewArray[index]);
            }
        }

        let mainColor = GCache.Desk.mainColor;           //主花色
        let cardLevel = GCache.Desk.bankerLevel;         //庄家级别

        if (this._pokerViewArray.length > cardsMap.length) {
            for (let i = this._pokerViewArray.length - 1; i >= cardsMap.length; i--) {
                let pokerView = this._pokerViewArray[i];
                if (pokerView && pokerView.active == true) {
                    pokerView.destroy();
                }
                this._pokerViewArray.splice(i, 1);
            }
        }
        for (let i = 0; i < cardsMap.length; i++) {
            let cardMap = cardsMap[i];
            if (tempPoker[i]) {
                let pokerView = tempPoker[0];
                let cardCtr = pokerView.getComponent(cardPrefabCtr);
                cardCtr.initData();
                cardCtr.setIsPokerChoice(false);
                cardCtr.cardMap = cardMap;

                if (this._isCanShowRobMain == true) {
                    cardCtr.updateMainCardEnable = true;
                    let isShowStar = false;
                    if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor || cardMap[1] == cardLevel) {
                        isShowStar = true;
                    }
                } else {//发牌动画主牌不可见
                    cardCtr.updateMainCardEnable = false;
                }
                cardCtr.initView();
            } else {
                needAddCardsMap.push(cardMap);
            }
        }
        if (needAddCardsMap.length > 0) {
            this.addCards(needAddCardsMap, false)
        } else {
            this.updateCardPos(this._unfoldStatus, false);
        }
        this.refreshHandCardList();
    }
    /** 同步牌节点 */
    protected refreshHandCardList() {
        this._pokerViewArray = [];
        for (let index = 0; index < this.node.children.length; index++) {
            let pokerView = this.node.children[index];
            if (pokerView.isValid == true && pokerView.active == true) {
                this._pokerViewArray.push(pokerView);
            }
        }
    }
    /** 排序手牌 */
    protected onSortCard(event, isReconnect: boolean = false) {
        this.onDealCard(true);
    }
    /** 重置手牌位置 */
    protected resetHanderCardPos(event = null, isRunAni = true) {
        this.choiceCardList.clear();
        //通知:手牌记录有更新
        EventManager.dispatch(DGZEvent.GAME_TOAST_HANDCARD_RECORD, []);
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let card = this._pokerViewArray[i];
            if (card && card.isValid == true) {
                let comp = card.getComponent(cardPrefabCtr);
                if (comp) {
                    let isChoose = comp.getIsPokerChoice();
                    if (isRunAni == false) {
                        comp.setIsPokerChoice(false);
                        this.choiceCardList.set(card, false);
                    } else {
                        if (isChoose == true) {
                            comp.updateChoiceAni();
                        } else {
                            // comp.updateCardPos();
                            this.choiceCardList.set(card, false);
                        }
                    }

                }
            }
        }
    }
    /** 更新手牌点击状态 */
    updateHandCardClick(event, canSelectAll, canSelectCards) {
        this.resetHanderCardPos(event, false);

        this._pokerViewArray.forEach(pokerNode => {
            let pokerComp = pokerNode.getComponent(cardPrefabCtr);
            let canClick = canSelectAll;
            let map = pokerComp.cardMap;
            if(!canClick) {
                canSelectCards.forEach(card => {
                    let cardMap = DGZPokerhHelper.key2Local(card);

                    if(map[0] == cardMap[0] && map[1] == cardMap[1]) {
                        canClick = true;
                    }
                })
            }
            pokerComp.isCanClick = canClick;
            pokerComp.setCardGray(!canClick);
        })
    }

    /** 停止发牌定时器 */
    stopDealCardAnim() {
        console.log("结束发牌动画==>，");
        this.stopScheduler(this._handlerSchedulerFaPai);
        this._handlerSchedulerFaPai = null;
    }

    /** 播放发牌动画 */
    playDealCardAnim(cardsMap) {
        this.stopDealCardAnim();
        this.clear();
        const self = this;
        let index = 0;
        this._recordLiangZhuCardMap = null;

        this._handlerSchedulerFaPai = this.addScheduler(0.05, () => {
            self.onDealCardTimerCallback(index, cardsMap[index], cardsMap[index + 1]);
            index++;
            if (index == cardsMap.length) {
                console.log("发牌动作结束了 通知下==>，", cardsMap.length);
                self.stopDealCardAnim();
                self.onDealCard(true);
                //通知:发牌完成
                // EventManager.dispatch(GJEvent.GAME_FINISH_FAPAI);
            }
        })
    }
    /** 发牌动画回调*/
    onDealCardTimerCallback(index, cardMap, nextCardMap) {
        if (cardMap) {
            let temp = [cardMap];
            this.addCards(temp, true);

            if (cardMap[0] == DGZConstant.CardColor.JokerKing && cardMap[1] == 2) {
                if (nextCardMap) {
                    if (GCache.Desk.optRobMain == false) {//自己本轮还未操作过
                        //记录要亮主或改主的牌
                        this._recordLiangZhuCardMap = nextCardMap;
                        if (GCache.Desk.bankerLocalSeatID == -1 || GCache.Desk.isNewWheel) {//庄家未定 只有亮主
                            // toui:亮主
                            // EventManager.dispatch(DGZEvent.GAME_OPTION_SHOW, DGZConstant.OPT_STATE.START_LIANGZHU);
                        }
                    }
                }
            }
        }
    }
    /** 插入底牌*/
    onInsertBaseCards(event, cardsMap) {
        let mainColor = GCache.Desk.mainColor;           //主花色
        let cardLevel = GCache.Desk.bankerLevel;         //庄家级别

        cardsMap = DGZPokerhHelper.SortCards(cardsMap, mainColor);
        
        this.addCards(cardsMap, true, true);
    }
    /** 显示手牌中主牌 */
    showHandlerPokerMainColor() {
        this.refreshHandCardList();
        this._isCanShowRobMain = true;
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let cardCtr = this._pokerViewArray[i].getComponent(cardPrefabCtr);
            cardCtr.updateMainCardEnable = true;
        }
    }
    /** 插入牌队列(排序好的 手牌缩进) */
    setCardArray(cardsMap) {
        this._unfoldStatus = Dgz_unfoldState.Normal;
        this.refresh(cardsMap);
        this.updateCardPos(this._unfoldStatus, false);
    }
    /** 添加牌 */
    addCards(cardsMap, isShowAni: boolean = false, isBaseCards = false) {
        cardsMap = Utils.nullToDefault(cardsMap, [])

        let mainColor = GCache.Desk.mainColor;           //主花色
        let cardLevel = GCache.Desk.bankerLevel;         //庄家级别
        this.refreshHandCardList();

        let handCardMap = this.getHandCardsMap();
        handCardMap = handCardMap.concat(cardsMap);
        handCardMap = DGZPokerhHelper.SortCards(handCardMap, mainColor);
        this.refresh(handCardMap);
        console.log("发牌==>，", handCardMap);
        
        EventManager.dispatch(DGZEvent.GAME_DEAL_HANDCARD_MAP, handCardMap);
        
        let cardIndex = 0
        for (let i = 0; i < cardsMap.length; i++) {
            let cardMap = cardsMap[i];
            while(cardIndex < handCardMap.length) {
                let normalCardMap = handCardMap[cardIndex];
                if (cardMap[0] == normalCardMap[0] && cardMap[1] == normalCardMap[1] && cardMap[2] == normalCardMap[2]) {
                    let cardNode = this._pokerViewArray[cardIndex];
                    
                    let cardCtr = cardNode.getComponent(cardPrefabCtr);
                    cardCtr.setIsPokerChoice(false);
                    cardCtr.setBottomVisible(isBaseCards);

                    if (this._isCanShowRobMain == true) {
                        cardCtr.updateMainCardEnable = true;

                        let isShowStar = false;
                        if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor || cardMap[1] == cardLevel) {
                            isShowStar = true;
                        }
                    } else {//发牌动画主牌不可见
                        cardCtr.updateMainCardEnable = false;
                    }
                    ++cardIndex;
                    break;
                }
                ++cardIndex;
            }
        }
        
        this.refreshHandCardList();
        this.updateCardPos(this._unfoldStatus, isShowAni);

    }
    //刷新手牌及位置
    refresh(cardsMap) {
        this.clear();
        //点击回调
        let onClickFunc = Utils.handler(this, this.onClickCallback);
        //选中回调
        let onChooseFunc = Utils.handler(this, this.onClickChooseCallback);
        //牌的缩放比例
        let rate = this._pokerHeight / this._defaultPokerHeight;
        //单张宽高 张数
        let pokerWidth = this._pokerWidth,
            pokerSize = cardsMap.length;

        let extraSize = this.getExtraDistanceSize(cardsMap);
        //真实牌距
        let distance = rate * this._maxCardDistance;
        let unfoldDistance = distance;
        let maxWidth = (pokerSize - 1) * distance + pokerWidth;
        let startX = 0 - this._UITransComp.width / 2;
        //加上半边牌的宽度
        startX = startX + pokerWidth / 2;

        if (this._UITransComp.width >= maxWidth) {
            startX = 0 - (maxWidth) / 2;
            //加上半边牌的宽度
            startX = startX + pokerWidth / 2;
            this._unfoldStatus = Dgz_unfoldState.NoUnfold;
        } else {
            distance = (this._UITransComp.width - pokerWidth) / (pokerSize + extraSize - 1) + 3;
            unfoldDistance = distance * 2;
            if (unfoldDistance > rate * this._maxCardDistance) {
                unfoldDistance = rate * this._maxCardDistance;
                let unfoldWidth = unfoldDistance * extraSize;
                distance = (this._UITransComp.width - pokerWidth - unfoldWidth) / (pokerSize - extraSize - 1);
            }
        }

        let mainColor = GCache.Desk.mainColor;
        let lastColor = null,
            curColor = null;


        for (let i = 0; i < pokerSize; i++) {
            let card = cardsMap[i];

            lastColor = curColor;
            let isShowStar = false;

            if (DGZPokerhHelper.isCommonZhu(card) || card[0] == mainColor) {
                curColor = 0;
                isShowStar = true;
            } else {
                curColor = card[0];
            }
            let pokerList = this.getOneCard();
            let pokerView = pokerList.Poker;

            pokerView.setScale(new Vec3(rate, rate, 1));

            if (i != 0) {
                // console.log("同堆间隔", distance);
                // console.log("堆与堆间隔", unfoldDistance);
                if (lastColor != curColor) {
                    startX = startX + unfoldDistance;
                } else {
                    startX = startX + distance;
                }
            }
            pokerView.position = new Vec3(startX, 0, 0);
            pokerView.setSiblingIndex(i);
            pokerView.layer = Layers.Enum.UI_2D;

            let cardCtr = pokerView.getComponent(cardPrefabCtr);
            cardCtr.initData();
            //设置牌值
            cardCtr.cardMap = card;
            //设置主牌可见
            cardCtr.updateMainCardEnable = true;
            //注册点击回调
            cardCtr.DelegateClickCallback = onClickFunc;
            //注册选中回调
            cardCtr.DelegateChooseCallback = onChooseFunc;

            this.node.addChild(pokerView);
        }
        this.refreshHandCardList();

    }
    /** 更新牌的位置 */
    updateCardPos(state, isShowAni: boolean = false) {
        let pokerSize = 0;
        let tempArray = [];
        let [unfoldIndex, unfoldCount, extraSize] = this.getUnfoldData(state);

        this.refreshHandCardList();
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let pokerView = this._pokerViewArray[i];
            if (pokerView) {
                pokerSize = pokerSize + 1;
                tempArray.push(pokerView);
            }
        }

        //牌的缩放比例
        let rate = this._pokerHeight / this._defaultPokerHeight;
        //单张宽高 张数
        let pokerWidth = this._pokerWidth,
            pokerHeight = this._pokerHeight;
        //真实牌距
        let distance = rate * this._maxCardDistance;
        let unfoldDistance = distance;
        let maxWidth = (pokerSize - 1) * distance + pokerWidth;
        let startX = 0 - this._UITransComp.width / 2;
        //加上半边牌的宽度
        startX = startX + pokerWidth / 2;

        let zeroPosX = startX;

        if (this._UITransComp.width >= maxWidth) {
            startX = 0 - (maxWidth) / 2;
            //加上半边牌的宽度
            startX = startX + pokerWidth / 2;
            this._unfoldStatus = Dgz_unfoldState.NoUnfold;

        } else if (state == Dgz_unfoldState.NoUnfold) {
            distance = (this._UITransComp.width - pokerWidth) / (pokerSize - 1);
            unfoldDistance = distance;
            this._unfoldStatus = Dgz_unfoldState.NoUnfold;
        } else {

            this._unfoldStatus = state;
            if (unfoldCount > 0) {
                distance = (this._UITransComp.width - pokerWidth) / (pokerSize - 1 + extraSize * (this._CIM - 1) + (unfoldCount - 1) * (this._CIM - 1));
                unfoldDistance = distance * this._CIM;
                if (unfoldDistance > this._maxCardDistance * rate) {
                    unfoldDistance = this._maxCardDistance * rate;
                    let unfoldWidth = unfoldDistance * (extraSize + (unfoldCount - 1));
                    distance = (this._UITransComp.width - unfoldWidth - pokerWidth) / (pokerSize - extraSize - (unfoldCount - 1) - 1);

                }
            } else {
                distance = (this._UITransComp.width - pokerWidth) / (pokerSize - 1 + extraSize);
                unfoldDistance = distance * 2;
                if (unfoldDistance > this._maxCardDistance * rate) {
                    unfoldDistance = this._maxCardDistance * rate;
                    let unfoldWidth = unfoldDistance * extraSize;
                    distance = (this._UITransComp.width - pokerWidth - unfoldWidth) / (pokerSize - 1 - extraSize);
                }
            }
        }

        // 主牌数节点位置
        this.zhuCardNumNode.position = v3(startX - pokerWidth / 2, this.zhuCardNumNode.position.y, this.zhuCardNumNode.position.z);
        this.showZhuCardNum(false);

        let mainColor = GCache.Desk.mainColor;
        let lastColor = null,
            curColor = null;


        for (let i = 0; i < pokerSize; i++) {
            let pokerView = this._pokerViewArray[i];

            if (pokerView) {
                lastColor = curColor;

                let comp = pokerView.getComponent(cardPrefabCtr);
                let cardMap = comp.cardMap;
                if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
                    curColor = 0;
                } else {
                    curColor = cardMap[0];
                }
                let old_x = pokerView.position.x,
                    old_y = pokerView.position.y,
                    old_z = pokerView.position.z;

                if (i == 0) {
                    lastColor = curColor;
                } else {
                    if (this._unfoldStatus == Dgz_unfoldState.NoUnfold) {
                        startX = startX + distance;
                    } else {
                        if (lastColor != curColor || (unfoldCount > 0 && i >= unfoldIndex && i <= unfoldIndex + unfoldCount - 1)) {
                            startX = startX + unfoldDistance;
                        } else {
                            startX = startX + distance;
                        }
                    }
                }
                pokerView.position = new Vec3(startX, old_y, old_z);
                pokerView.setSiblingIndex(i);
                pokerView.layer = Layers.Enum.UI_2D;
                if (isShowAni == true) {
                    if (this._handlerSchedulerFaPai != null) {
                        if (old_y > 0) {
                            pokerView.getComponent(cardPrefabCtr).updateChoiceAni();
                        }
                    } else {
                        //缩放动画
                        tween(pokerView)
                            .to(0.2, { position: new Vec3(pokerView.position.x, old_y, old_z) })
                            .call(() => {
                                pokerView.position = new Vec3(pokerView.position.x, old_y, old_z);
                            })
                            .start()
                    }
                }
            }
        }
        this.refreshHandCardList();
    }
    /** 获取展开的数据 */
    getUnfoldData(state) {
        let unfoldIndex = null;
        let unfoldCount = 0;
        let extraSize = 0;

        this.refreshHandCardList();

        if (state == Dgz_unfoldState.NoUnfold) {
            unfoldIndex = 1;
            unfoldCount = this._pokerViewArray.length;
        } else {

            let mainColor = GCache.Desk.mainColor;

            let lastColor = null, curColor = null;
            for (let i = 0; i < this._pokerViewArray.length; i++) {
                let pokerView = this._pokerViewArray[i];

                if (pokerView) {
                    lastColor = curColor;

                    let comp = pokerView.getComponent(cardPrefabCtr);
                    let cardMap = comp.cardMap;
                    if (state >= Dgz_unfoldState.Normal && state <= Dgz_unfoldState.DiamondsCard) {
                        if (state == Dgz_unfoldState.MajorCard) {
                            if (unfoldIndex == null) {
                                unfoldIndex = 1;
                            }
                            if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
                                unfoldCount = unfoldCount + 1;
                            }
                        } else {
                            if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
                            } else {
                                if (colorStates[cardMap[0]] == state) {
                                    if (unfoldIndex == null) {
                                        unfoldIndex = i;
                                    }
                                    unfoldCount = unfoldCount + 1;
                                }
                            }
                        }

                    }
                    if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
                        curColor = 0;
                    } else {
                        curColor = cardMap[0];
                    }
                    if (i != 0 && lastColor != curColor) {
                        extraSize = extraSize + 1;
                    }
                }

            }
        }
        return [unfoldIndex, unfoldCount, extraSize];
    }
    /** 获取花色与花色之间的间隔个数 */
    getExtraDistanceSize(cardsMap) {
        cardsMap = Utils.table_verify(cardsMap);

        let extraSize = 0;
        let lastColor = null,
            curColor = null;

        let mainColor = GCache.Desk.mainColor;
        let cardLevel = GCache.Desk.bankerLevel;
        for (let i = 0; i < cardsMap.length; i++) {
            lastColor = curColor;
            if (DGZPokerhHelper.isCommonZhu(cardsMap[i]) || cardsMap[0] == mainColor || cardsMap[1] == cardLevel) {
                curColor = 0;
            } else {
                curColor = cardsMap[i][0];
            }
            if (i == 0) {
                lastColor = curColor;
            } else if (lastColor != curColor) {
                extraSize = extraSize + 1;
            }
        }
        return extraSize;
    }
    /** 获取当前手牌的牌值队列 */
    getHandCardsMap() {
        let cardsMap = [];
        this.refreshHandCardList();
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let pokerView = this._pokerViewArray[i];
            if (pokerView && pokerView.active == true) {
                let comp = pokerView.getComponent(cardPrefabCtr);
                if (comp.cardMap) {
                    cardsMap.push(comp.cardMap);
                }
            }
        }
        return cardsMap;
    }
    /** 获取一张牌 */
    getOneCard(): { Poker: Node, isReload: boolean } {
        let pokerView = instantiate(this.cardPref);
        return { Poker: pokerView, isReload: false }
    }
    //清理手牌
    protected clear() {
        // this.stopDealCardAnim();
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let poker = this._pokerViewArray[i];
            if (poker && poker.active == true) {
                poker.destroy();
            }
        }
        this._pokerViewArray = [];
        this.choiceCardList.clear();
    }
    start() {

    };

    //销毁
    onDestroy() {

    };

    getUnfoldStateByCardMap(cardMap) {
        // 检查触摸卡牌是否是当前折叠展开花色
        let mainColor = GCache.Desk.mainColor;

        let cardColor = cardMap[0];
        if (DGZPokerhHelper.isCommonZhu(cardMap) || cardMap[0] == mainColor) {
            cardColor = DGZConstant.CardColor.JokerKing;
        } else {
            cardColor = cardMap[0];
        }
        let unfoldState = colorStates[cardColor];

        return unfoldState;
    }

    playerOutCard(event, param) {
        let lastOutCard = GCache.Desk.getLastOutCardData();
        // 此轮只出牌了一次
        if(lastOutCard && lastOutCard.length == 1) {
            this.resetHanderCardPos(event, false);
            
            let cardsMap = lastOutCard[0].cardsMap;
            
            // 展开折叠
            let unfoldState = this.getUnfoldStateByCardMap(cardsMap[0]);
            if(this._unfoldStatus != unfoldState) {
                this._unfoldStatus = unfoldState;
                this.updateCardPos(this._unfoldStatus);
            }
        }
    }
    
    /**游戏真正开始响应函数 */
    showZhuCardNum(isShow = true) {
        let handCardMap = GCache.Desk.originalCardsMap;  //手牌
        let mainColor = GCache.Desk.mainColor;           //主花色
        let bankLevel = GCache.Desk.bankerLevel;         //庄家级别
        let zhuCardNum = DGZPokerhHelper.getZhuCardNum(handCardMap, mainColor);

        this.zhuCardNumLabel.string = "主牌" + zhuCardNum + "张";
        if(isShow) {
            this.zhuCardNumNode.active = zhuCardNum > 0;
        }
        
        if(zhuCardNum <= 0) {
            this.zhuCardNumNode.active = false;
        }
    }

    onSetHandCardVisible(event, isVisible) {
        this.node.active = isVisible;
    }
}

