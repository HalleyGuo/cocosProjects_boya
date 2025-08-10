
import { EventTouch, Layers, Node, Prefab, Rect, UITransform, Vec2, Vec3, _decorator, instantiate, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { ShowFirstOutCardAnimCtr } from './animationCtr/ShowFirstOutCardAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { cardPrefabCtr } from './cardPrefabCtr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes } from './common/GJRes';
import { AiManager, SortStateType } from './common/ai/AiManager';
import { Common } from './common/idl/Common';
const { ccclass, property } = _decorator;

/**
 * Name = handerCardsCtr
 * URL = db://assets/package/game/script/handerCardsCtr.ts
 * Time = Tue Jul 19 2022 14:18:26 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('handerCardsCtr')
export class handerCardsCtr extends BaseComponent {

    //手牌预制体
    @property({ tooltip: "手牌预制体", type: Prefab })
    cardPref: Prefab = null!;

    //牌的实际宽高
    _defaultPokerWidth = 198;
    _defaultPokerHeight = 268;
    //设置的宽高
    _pokerWidth = 198 * 0.7;
    _pokerHeight = 268 * 0.7;
    //牌与牌之间的最大间距
    _maxCardDistance = 60;
    //间隔倍数
    _CIM = 10;

    //手牌队列
    _pokerViewArray: Array<Node> = [];

    /** 发牌定时器句柄 */
    _handlerSchedulerFaPai = null;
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


    //选中牌 {node:boolean = false}
    choiceCardList: Map<any, boolean> = new Map();

    onLoad() {
        this._UITransComp = this.node.getComponent(UITransform);
    };
    /** 初始化模块事件 */
    protected onInitModuleEvent() {
        //重置手牌
        this.addModelListener(GJEvent.GAME_RESET_HAND_CARD, this.clear);
        //开始发牌
        this.addModelListener(GJEvent.GAME_START_FAPAI, this.clear);

        //重连
        this.addModelListener(GJEvent.NOTIFY_RECONNECT_SUCCESS, this.onSortCard);
        //发牌完成
        this.addModelListener(GJEvent.GAME_FINISH_FAPAI, this.onSortCard);
        //排序手牌
        this.addModelListener(GJEvent.GAME_SORT_HAND_CARD, this.onSortCard);

        //我出牌 整理手牌
        this.addModelListener(GJEvent.GAME_REFRESH_HAND_CARDS, this.onRefreshHandlerCard)

        //更新手牌是否可点击
        this.addModelListener(GJEvent.GAME_UPDATE_HAND_ISCLICK, this.updateHandCardClick);
        //刷新手牌为未选中状态
        this.addModelListener(GJEvent.GAME_UPDATE_HAND_NOT_CHOOSE, this.resetHanderCardPos);

        //扣王刷新手牌
        this.addModelListener(GJEvent.GAME_DO_PLACE_KING_MYSELF, this.onSortCard);

        //显示提示牌
        this.addModelListener(GJEvent.GAME_PLAY_TIPS, this.showTipsCards);

        this.addModelListener(GJEvent.GAME_HAND_CARD_SORT_CHANGE, this.handCardSortChange);
        // 显示首出牌
        this.addModelListener(GJEvent.GAME_SHOW_FIRST_OUT_CARD, this.onShowFirstOutCard);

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
        EventManager.dispatch(GJEvent.GAME_TOAST_HANDCARD_RECORD, chooseCardsMap);
    }

    //触摸回调
    protected onTouchtEventCallback(event: EventTouch) {
        // console.log("触摸回调", event, "坐标:", event.touch.getStartLocation());
        let touchWorldPos = event.touch.getUILocation();
        if (event.type == Node.EventType.TOUCH_START) {
            this._currStartTouchPos = Utils.node_PositionCanvasToWorldPos(touchWorldPos);
            this._currEndTouchPos = this._currStartTouchPos;
        } else {
            this._currEndTouchPos = Utils.node_PositionCanvasToWorldPos(touchWorldPos);
        }
        let isEnding = false;
        if (event.type == Node.EventType.TOUCH_END || event.type == Node.EventType.TOUCH_CANCEL) {
            isEnding = true;
        }
        this.countTouchPokerView(this._currStartTouchPos, this._currEndTouchPos, isEnding, event.target);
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
            cardCtr.setCardGray(true);
            if (isEnding == true) {
                this.touchPokerCickEnding(cardCtr, node);
            }
        }
        if (isEnding == true) {
            this.playClickMusic();
        }

    }
    /**poker点击结束的处理 */
    protected touchPokerCickEnding(cardCtr: cardPrefabCtr, pokerView: Node) {
        cardCtr.updateChoiceAni();
    }
    /**poker点击结束的音效处理 */
    protected playClickMusic() {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, GJRes.Audio_Card_Click);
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
        this.stopDealCardAnim();
        if (isFast == true) {
            let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌
            let handCardList = AiManager.getInstance().sortCards(handCardMap);
            this.setCardArray(handCardList);

        } else {
            let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌
            this.playDealCardAnim(handCardMap);
        }
    }
    /** 发牌完成 */
    onFinishCard(event = null, isSendFinishCmd: boolean = false) {
        this.stopDealCardAnim();
        this._recordLiangZhuCardMap = null;
        let handCardMap = PlayerMgr.getInstance().getMyhands();  //手牌
        this.updateHanderPokerByData(handCardMap);

        this.addSchedulerOnce(0.01, () => {
            this.onSortCard(true);
        });
        if (isSendFinishCmd == true) {
            //通知:发牌完成
            // EventManager.dispatch(GJEvent.NET_REQ_FAPAI_FINISH);
        }
    }
    /** 整理刷新牌 */
    onRefreshHandlerCard(event, needCleanCardsMap, recordPokerList) {
        needCleanCardsMap = Utils.nullToDefault(needCleanCardsMap, []);
        recordPokerList = Utils.nullToDefault(recordPokerList, []);
        for (let i = 0; i < needCleanCardsMap.length; i++) {
            let trueCardNode = null;
            for (let m = 0; m < recordPokerList.length; m++) {
                let sendCardNode = recordPokerList[m];
                if (sendCardNode.isValid == true) {
                    let cardcomp = sendCardNode.getComponent(cardPrefabCtr);
                    if (cardcomp.cardMap[0] == needCleanCardsMap[i][0] && 
                        cardcomp.cardMap[1] == needCleanCardsMap[i][1] && 
                        cardcomp.cardMap[2] == needCleanCardsMap[i][2]) {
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
                            if (cardcomp.cardMap[0] == needCleanCardsMap[i][0] && 
                                cardcomp.cardMap[1] == needCleanCardsMap[i][1] && 
                                cardcomp.cardMap[2] == needCleanCardsMap[i][2]){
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
        //重置手牌位置
        this.resetHanderCardPos(null, false);

        this.refreshHandCardList();

        this.updateCardPos(false);
    }
    /** 显示提示牌 */
    showTipsCards(event, cardsMap) {
        cardsMap = Utils.nullToDefault(cardsMap, []);
        if (cardsMap.length == 0 || cardsMap.length > this._pokerViewArray.length) {
            console.error("提示牌数据有误", cardsMap, this._pokerViewArray, cardsMap.length, this._pokerViewArray.length)
            return;
        }
        let resultNode = [];
        let clearNode = {};
        for (let i = 0; i < cardsMap.length; i++) {
            for (let m = 0; m < this._pokerViewArray.length; m++) {
                let cardNode = this._pokerViewArray[m];
                if (cardNode && cardNode.isValid == true) {
                    let cardcomp = cardNode.getComponent(cardPrefabCtr);
                    
                    if (cardcomp.cardMap[0] == cardsMap[i][0] && 
                        cardcomp.cardMap[1] == cardsMap[i][1] && 
                        cardcomp.cardMap[2] == cardsMap[i][2]) {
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
                cardCtr.initView();
            } else {
                needAddCardsMap.push(cardMap);
            }
        }
        if (needAddCardsMap.length > 0) {
            this.addCards(needAddCardsMap, false)
        } else {
            this.updateCardPos(false);
        }
        this.refreshHandCardList();
    }
    /** 同步牌节点 */
    protected refreshHandCardList() {
        let laiZiList = RoomMgr.getInstance().getLaiZiCardList();
        let yaoACard = RoomMgr.getInstance().getYaoACard();

        this._pokerViewArray = [];
        for (let index = 0; index < this.node.children.length; index++) {
            let pokerView = this.node.children[index];
            if (pokerView.isValid == true && pokerView.active == true) {
                this._pokerViewArray.push(pokerView);

                let cardCtr = pokerView.getComponent(cardPrefabCtr);
                let cardMap =  cardCtr.cardMap;
                let card = GJPokerhHelper.key2Server(cardMap[0], cardMap[1], cardMap[2]);

                let cardIconType = GJConstant.CardIconType.Null;
                if(laiZiList[card]) {
                    cardIconType = GJConstant.CardIconType.LaiZi;
                }
                else if(yaoACard == card) {
                    cardIconType = GJConstant.CardIconType.YaoCard;
                }
                cardCtr.setCardIconType(cardIconType);
            }
        }
    }
    /** 排序手牌 */
    protected onSortCard(event, newCardMap = null) {
        this.onDealCard(true);

        // 新牌插入动画
        newCardMap = Utils.nullToDefault(newCardMap, []);

        newCardMap.forEach(cardMap => {
            for(let index = 0; index < this._pokerViewArray.length; ++index) {
                let pokerNode = this._pokerViewArray[index];
                let comp = pokerNode.getComponent(cardPrefabCtr);
                if(comp.cardMap[0] == cardMap[0] &&
                    comp.cardMap[1] == cardMap[1] &&
                    comp.cardMap[2] == cardMap[2]
                ) {
                    let moveHeight = 60
                    pokerNode.position = pokerNode.position.add(v3(0, moveHeight, 0));
                    tween(pokerNode)
                    .by(1, {position: v3(0, -moveHeight, 0)})
                    .start()

                    break;
                }
            }
        })
    }
    /** 重置手牌位置 */
    protected resetHanderCardPos(event = null, isRunAni = true) {
        this.choiceCardList.clear();
        //通知:手牌记录有更新
        EventManager.dispatch(GJEvent.GAME_TOAST_HANDCARD_RECORD, []);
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
    updateHandCardClick(event, param) {
        if (Utils.isNull(param) == false) {
            this._isCanClick = param;
        }
    }

    /** 停止发牌定时器 */
    stopDealCardAnim() {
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

        this._handlerSchedulerFaPai = this.addScheduler(0.1, () => {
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
        }
    }
    /** 显示手牌中主牌 */
    showHandlerPokerMainColor() {
        this.refreshHandCardList();
        this._isCanShowRobMain = true;
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let cardCtr = this._pokerViewArray[i].getComponent(cardPrefabCtr);
        }
    }
    /** 插入牌队列(排序好的 手牌缩进) */
    setCardArray(cardsMap) {
        this.refresh(cardsMap);
        this.updateCardPos(false);
    }
    /** 添加牌 */
    addCards(cardsMap, isShowAni: boolean = false) {
        cardsMap = Utils.nullToDefault(cardsMap, [])

        //点击回调
        let onClickFunc = Utils.handler(this, this.onClickCallback);
        //选中回调
        let onChooseFunc = Utils.handler(this, this.onClickChooseCallback);
        //牌的缩放比例
        let rate = this._pokerHeight / this._defaultPokerHeight;
        let addPokerViews = [];

        for (let i = 0; i < cardsMap.length; i++) {
            let cardMap = GJPokerhHelper.key2Local(cardsMap[i]);
            if (cardMap && GJPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
                let pokerList = this.getOneCard();
                let pokerView = pokerList.Poker;
                //设置牌的缩放比例
                pokerView.setScale(new Vec3(rate, rate, 1));

                let cardCtr = pokerView.getComponent(cardPrefabCtr);
                cardCtr.initData();
                // cardCtr.setIsPokerChoice(isShowAni == true);
                cardCtr.cardMap = cardMap;
                //注册点击回调
                cardCtr.DelegateClickCallback = onClickFunc;
                //注册选中回调
                cardCtr.DelegateChooseCallback = onChooseFunc;

                this.node.addChild(pokerView);
                addPokerViews.push(pokerView);
            }
        }
        this.refreshHandCardList();

        let handCardMap = this.getHandCardsMap();
        handCardMap = GJPokerhHelper.SortCardsNew(handCardMap);


        let tempArray = [];
        for (let i = 0; i < handCardMap.length; i++) {
            let cardMap = handCardMap[i];
            if (cardMap && GJPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
                for (let key = 0; key < this._pokerViewArray.length; key++) {
                    let pokerView = this._pokerViewArray[key];
                    if (pokerView) {
                        let comp = pokerView.getComponent(cardPrefabCtr);
                        if (comp.cardMap && cardMap[0] == comp.cardMap[0] && cardMap[1] == comp.cardMap[1]) {
                            this._pokerViewArray.splice(key, 1);
                            tempArray.push(pokerView);
                            break;
                        }
                    }
                }
            }
        }
        this.refreshHandCardList();
        this.updateCardPos(isShowAni);

    }

    handCardSortChange(event) {
        let sortState = AiManager.getInstance().getSortState();
        if (sortState == SortStateType.SORT_STATE_DAN_PAI) {
            AiManager.getInstance().setSortState(SortStateType.SORT_STATE_COLOR_FIRST)
        } else if (sortState == SortStateType.SORT_STATE_COLOR_FIRST) {
            AiManager.getInstance().setSortState(SortStateType.SORT_STATE_DAN_PAI)
        }
        this.onDealCard(true)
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
        let pokerSize = cardsMap.length;

        for (let i = 0; i < pokerSize; i++) {
            let card = cardsMap[i];

            let pokerList = this.getOneCard();
            let pokerView = pokerList.Poker;

            pokerView.setScale(new Vec3(rate, rate, 1));
            pokerView.setSiblingIndex(i);
            pokerView.layer = Layers.Enum.UI_2D;

            let cardCtr = pokerView.getComponent(cardPrefabCtr);
            cardCtr.initData();
            //设置牌值
            let cardMap = GJPokerhHelper.key2Local(card);
            cardCtr.cardMap = cardMap;
            //注册点击回调
            cardCtr.DelegateClickCallback = onClickFunc;
            //注册选中回调
            cardCtr.DelegateChooseCallback = onChooseFunc;

            this.node.addChild(pokerView);
        }
        this.refreshHandCardList();

    }
    /** 更新牌的位置 */
    updateCardPos(isShowAni: boolean = false) {
        this.refreshHandCardList();
        let pokers = this._pokerViewArray;
        // for i,v in ipairs(self.m_pokers) do
        //     if not v:getDrag() then
        //         pokers[#pokers+1] = v;
        //     end
        // end

        if(pokers.length <= 0) {
            return;
        }

        let w = this.getComponent(UITransform).width;
        let h = this.getComponent(UITransform).height;
        let realSize = pokers[0].getComponent(cardPrefabCtr).getRealSize();
        let pw = realSize[0];
        let count = pokers.length;
        let spacing = this.getSpacingByPokers(pokers);
        let x = - (spacing*(count-1))/2;
        let y = 0;
        for (let i=0; i < count; ++i) {
            let poker = pokers[i];
            let isPopup = poker.getComponent(cardPrefabCtr).getIsPokerChoice();
            poker.setPosition(x + spacing*(i), isPopup ? (y + GJConstant.GJPopupOffset) : y);
        }
    }

    getSpacingByPokers(pokers) {
        if(!pokers || pokers.length == 0 ) {
            return this._maxCardDistance;
        }
        let width = this.getComponent(UITransform).width;
        let w = pokers[0].getComponent(cardPrefabCtr).getRealSize()[0];
        let count = pokers.length == 1 ? pokers.length : (pokers.length - 1);
        let spacing = (width - w)/count;
        return spacing > this._maxCardDistance ? this._maxCardDistance : spacing;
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

    getHandCardsByte() {
        let cardsMap = [];
        this.refreshHandCardList();
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let pokerView = this._pokerViewArray[i];
            if (pokerView && pokerView.active == true) {
                let comp = pokerView.getComponent(cardPrefabCtr);
                if (comp.cardMap) {
                    cardsMap.push(GJPokerhHelper.key2Server(comp.cardMap[0], comp.cardMap[1]));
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
        this.stopDealCardAnim();
        for (let i = 0; i < this._pokerViewArray.length; i++) {
            let poker = this._pokerViewArray[i];
            if (poker && poker.active == true) {
                poker.destroy();
            }
        }
        this._pokerViewArray = [];
        this.choiceCardList.clear();
    }

    /** 亮牌结果 */
    onShowFirstOutCard(event, param: Common.RengpaiData) {
        let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid);

        let toPokerNode = null;

        let cardMap = GJPokerhHelper.key2Local(param.opData[0]);
        // 寻找亮的牌
        if(seatId == 0) {
            this._pokerViewArray.forEach(pokerNode => {
                let comp = pokerNode.getComponent(cardPrefabCtr);
                if(comp.cardMap[0] == cardMap[0] &&
                    comp.cardMap[1] == cardMap[1] &&
                    comp.cardMap[2] == cardMap[2]
                ) {
                    toPokerNode = pokerNode;
                    toPokerNode.active = false;

                    // this.getPreLoaderRes(GJRes.Picture_First_OutCard.bundle, 
                    //     GJRes.Picture_First_OutCard.path, 
                    //     SpriteFrame, 
                    //     (res) => {
                    //         let overNode = new Node();
                    //         overNode.layer = Layers.Enum.UI_2D;
                    //         overNode.addComponent(Sprite).spriteFrame = res;
                    //         overNode.parent = toPokerNode;
                    //         overNode.scale = v3(1.5, 1.5, 1.5);
                    //         overNode.position = v3(25, 66, 0);
                    //     })
                }
            })
        }

            let node = new Node();
        let comp = node.addComponent(ShowFirstOutCardAnimCtr);
        let data = {
            cardMap: cardMap,
            seatId: seatId,
            toPos: toPokerNode ? toPokerNode.worldPosition : null,
            onComplete: (anim) => {
                if(toPokerNode) {
                    toPokerNode.active = true;
                }
            }
        }
        comp.data = data;

        node.parent = this.node.parent.parent;
    }
    start() {

    };

    //销毁
    onDestroy() {

    };

}

