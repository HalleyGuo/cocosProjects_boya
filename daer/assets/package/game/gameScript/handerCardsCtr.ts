
import { EventTouch, Node, Prefab, Tween, UITransform, Vec3, _decorator, instantiate, size, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { eqsCardPrefabCtr } from './eqsCardPrefabCtr';
const { ccclass, property } = _decorator;

/**
 * Name = handerCardsCtr
 * URL = db://assets/package/game/script/handerCardsCtr.ts
 * Time = Tue Jul 19 2022 14:18:26 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad// >onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

// 画面尺寸
const ViewSize = size(962, 389);

// 每一行的纵坐标位置,原则上是间隔95，部分数值针对实际情况进行了修正
const RowPosY = [0 + 68, 80 + 68, 160 + 68, 240 + 68]

// 每一行的横坐标位置，原则上是间隔95，部分数值针对实际情况进行了修正
const ColumnPosX = [0,95,190,286,381,477,573,668,764,860];

// 拖动手牌插入2列牌的中间时，检测区域大小
const insertSpace = 50;
const RowSize = 4;
const ColumnSize = 10;
const DoubleClickDeltaTime = 700;

@ccclass('handerCardsCtr')
export class handerCardsCtr extends BaseComponent {

    //手牌预制体
    @property({ tooltip: "手牌预制体", type: Prefab })
    cardPref: Prefab = null!;
    //手牌节点
    @property({ tooltip: "手牌节点", type: Node})
    handCardNode: Node = null!;
    //拖拽临时节点
    @property({ tooltip: "拖拽临时节点", type: Node})
    dragTmpCardNode: Node = null!;
    //拖拽节点
    @property({ tooltip: "拖拽节点", type: Node})
    dragCardNode: Node = null!;

    m_cardArray = [];
    m_cardPosArray = [];
    m_dealingCard = false;
    m_touchCard = null;
    m_tmpCards = [];
    m_outData = null;
    m_hasOutCard = false;

    m_isGameOver = false;

    // 上次点击位置，用于是否双击检测
    m_lastTouchCard = null;
    // 上次点击时间，用于是否双击检测
    m_lastClickTime = 0;
    // 上次点击时间，用于是否双击检测
    m_lastLastClickTime = 0;

    onLoad(): void {
        
        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchCancel, this);
    }

	/**模块事件定义 */
	protected onInitModuleEvent() {
		
        //发牌开始
        this.addModelListener(GJEvent.GAME_START_FAPAI, this.onDealCardStart);
        
        this.addModelListener(GJEvent.GAME_REFRESH_HAND_CARDS, this.onRefreshHandCard);
        //出牌
        this.addModelListener(GJEvent.GAME_PLAYER_OUT_CARD, this.onOutCard);
        //出牌错误
        this.addModelListener(GJEvent.GAME_OUT_CARD_ERROR, this.onOutCardError);
        //执行操作
        this.addModelListener(GJEvent.GAME_PLAYER_TAKE_OPERATION, this.onTakeOperation);
		//初始化牌桌
		this.addModelListener(GJEvent.GAME_INIT_DESK, this.clearAll);

    }

    /**点击开始 */
    onTouchStart(event: EventTouch) {
        // 游戏未开始不能进入
        // 发牌时不能进入 
        if(this.m_dealingCard || this.m_isGameOver) { 
            return;
        }

        this.m_lastLastClickTime = this.m_lastClickTime;
        this.m_lastClickTime = Utils.timeEx();
    
        let rX = this.node.worldPosition.x;
        let rY = this.node.worldPosition.y;

        let x = event.getUILocation().x;
        let y = event.getUILocation().y;
        
        // 改变card颜色
        // 找到选中的牌
        // kEffectPlayer:play(EqsEffects.AudioCardClick);
        let [i,j,card] = this.getCardAndIndex(x-rX,y-rY);

        if(!card) {
            return;
        }
        this.m_touchCard = {
            cards: [],
            i, j
        };
        
        let [isAllSame ,oldCardTmp] = this.is34AllSame(i,j);

        if(isAllSame) {
            this.m_touchCard.cards = oldCardTmp;
        } else {
            this.m_touchCard.cards = [card];
        }

        if(this.m_tmpCards.length > 0) {
            this.m_tmpCards.forEach((v) => {
                if(v) {
                    v.node.destroy();
                }
            })
        }

        this.m_tmpCards = [];

        this.m_touchCard.cards.forEach((v) => {
            if(v && v.view) {
                v.view.node.parent = this.dragCardNode;
                v.view.node.setSiblingIndex(0);
                v.view.setCardGray(true);

                let tmpCard = this.createCardItem(GJConstant.EqsCardShowType.HAND_CARD, v.key);
                this.dragTmpCardNode.addChild(tmpCard.node);
                tmpCard.node.setPosition(v.view.node.getPosition());
                this.m_tmpCards.push(tmpCard);
                tmpCard.setTransparency(0.3);
            }
        });

        // 记录点击位置，用于双击检测
        // this.m_lastTouchCard = this.m_touchCard;
    }
    /**移动手牌 */
    onTouchMove(event: EventTouch) {
        // 有移动就不认为是双击
        this.m_lastTouchCard = null;
        // 游戏未开始不能进入
        // 发牌时不能进入 
        if(this.m_dealingCard || this.m_isGameOver) { 
            return;
        }
    
        let rX = this.node.worldPosition.x;
        let rY = this.node.worldPosition.y;

        let x = event.getUILocation().x;
        let y = event.getUILocation().y;
        if(this.m_touchCard) { 
            this.onTouchToMoveCard(this.m_touchCard.cards, this.m_touchCard.i, this.m_touchCard.j, x-rX, y-rY);
        }
    }
    /**触摸结束 */
    onTouchEnd(event: EventTouch) {
        // 游戏未开始不能进入
        // 发牌时不能进入 
        if(this.m_dealingCard || this.m_isGameOver) { 
            return;
        }
    
        let rX = this.node.worldPosition.x;
        let rY = this.node.worldPosition.y;

        let x = event.getUILocation().x;
        let y = event.getUILocation().y;
        // 改变card颜色
        // 删除临时card
        if(this.m_tmpCards.length > 0) {
            this.m_tmpCards.forEach(v => {
                if(v) {
                    v.node.destroy();
                }
            })
        }
        this.m_tmpCards = [];
        // 改变层次
        if(this.m_touchCard && this.m_touchCard.cards) { 
            if(this.m_touchCard.cards.length > 0) {
                this.m_touchCard.cards.forEach(v => {
                    if(v && v.view) {
                        // v.view.setLevel(DRAW_LEVEL);
                        v.view.setCardGray(false);
                        v.view.node.parent = this.handCardNode;
                    }
                })
            }
            this.onMoveCardOver(this.m_touchCard.cards, this.m_touchCard.i, this.m_touchCard.j, x-rX, y-rY);	
        }

        // 检测是否双击
        let curTime = Utils.timeEx();
        if(curTime - this.m_lastLastClickTime <= DoubleClickDeltaTime) {
            if(this.m_lastTouchCard && this.m_touchCard && this.m_touchCard.cards &&
                this.m_touchCard.cards.length == 1 && 
                this.m_lastTouchCard.x == this.m_touchCard.x &&
            this.m_lastTouchCard.y == this.m_touchCard.y) {
                this.onDoubleClick(this.m_touchCard.i, this.m_touchCard.j, this.m_touchCard.cards[0]);
            }
        }

        this.m_lastTouchCard = this.m_touchCard;
        this.m_touchCard = null;
    }

    /**取消触摸 */
    onTouchCancel(event: EventTouch) {
        // 游戏未开始不能进入
        // 发牌时不能进入 
        this.onTouchEnd(event);
    }

    init() {
        this.m_cardArray = [];
        this.m_dealingCard = true; // 是否正在发牌，需要冻结手牌拖动
        this.getComponent(UITransform).contentSize =ViewSize;
        this.m_cardPosArray = new Array(ColumnSize, RowSize);
    }
    
    setCardArray(cardArray) {
        //  body
        this.m_cardArray = cardArray;
        this.sortCard();
    }
    
    
    sortCard() {
        //  body
        let cardArrayTmp = Utils.clone(this.m_cardArray);
        let cardArrayMap = GJPokerhHelper.sortBySize(cardArrayTmp); // 排好序的牌
    
        cardArrayMap.forEach((v1,x) => {
             v1.forEach((v2,y) => {
                let card = {
                    key: v2
                }
                this.insertCardPosArray(card,x,y);
            })
        })
    }

    insertCardPosArray(card,x,y) {
        if(!this.m_cardPosArray[x]) {
            this.m_cardPosArray[x] = [];
        }

        this.m_cardPosArray[x][y] = card;
    }

    getCardFromPosArray(x,y) {
        if(x === undefined || y === undefined) {
            return null;
        }
        if(!this.m_cardPosArray[x]) {
            return null;
        }

        return this.m_cardPosArray[x][y];
    }

    onDoubleClick(i,j,card) {
        if(this.isCanOutCard(card.key)) {
            this.checkOutCard(card, i, j);
        }
    }
    
    // 移动card
    onTouchToMoveCard(cards, i, j, x, y) {
        //  body
        if(cards && cards.length > 0) {
            let num = cards.length;
            let cardOne = cards[0];
            if(cardOne) {
                if(!cardOne.view) {
                    return;
                }
                let size = cardOne.view.node.getComponent(UITransform).contentSize;
                let w = size.width;
                let h = size.height;
                if(num == 1) {
                    cardOne.view.node.position = v3(x,y, 0);

                    if(y > 290 && this.isCanOutCard(cardOne.key)) {
                        // 将牌变成大号的
                        cardOne.view.changeShowType(GJConstant.EqsCardShowType.DRAG_CARD);
                    } else {
                        cardOne.view.changeShowType(GJConstant.EqsCardShowType.HAND_CARD);
                    }
                } else {
                    cards.forEach((v, k) => {
                        v.view.node.position = v3(x, y+(-j + k)*80, 0);
                    })
                }
            }
        }
    }
    
    onMoveCardOver(cards, oi, oj, x, y) {
        //  body
        // 先将移动之前的card从数组中移除,纵行
        // 判断是否全部超出绘制范围，超出则重绘
        if(cards.length == 0) {
            this.refreshUI();
            return;
        }
    
        let cardOne = cards[0];
        if(!cardOne || !cardOne.view) {
            this.refreshUI();
            return;
        }
    
        // 找出当前所指向的新的位置
        let [ni,nj] = this.getCardPos(x,y);
    
        let num = cards.length;
        if(num == 1) {
            // 只有一个
            // 检测是否可以出牌
            if(y > 290 && this.isCanOutCard(cardOne.key)) {
                this.checkOutCard(cardOne, oi, oj);
                return ;
            }
    
            if(ni == undefined || nj == undefined) {
                this.refreshUI(true);
                return ;
            }
    
            if(ni == oi && nj == oj) {
                // this.print("wanpg--EqsHandCardView.onMoveCardOver-- -新老位置相同");
                this.refreshUI(true);
                return;
            }
    
            // this.print("wanpg// getCardPos// -","ni:",ni,", nj:",nj);
    
            let tmpTable = [];
            // 如果是某列的，先判断此列是否可以移动，有三个连续的和四个连续的则不移动
            let [isTarAllSame,tarCardTmp] = this.is34AllSame(ni, nj);
            if(isTarAllSame) {
                // this.print("wanpg--EqsHandCardView.onMoveCardOver-- -目标位置不可插入");
                this.refreshUI(true);
                return;
            }
    
            // 在2列牌的中间插入，也就是新建一列
            if(nj == 0 && this.getRealRowNum() < ColumnSize) {
                let [flag ,pos] = this.isInsertIntoMiddle(x);
                if(flag) {
                    // 从原始位置删除自己
                    tmpTable = [];
                    for(let j=0; j < RowSize; ++j) {
                        let cardTmp = this.getCardFromPosArray(oi, j);
                        if(cardTmp && j!= oj) {
                            tmpTable.push(cardTmp);
                        }
                    }
                    this.m_cardPosArray[oi] = tmpTable;
                    this.m_cardPosArray.splice(pos, 0, [cardOne]);
                    this.refreshUI(true);
                    return;
                }
            }
    
            // 同一列仍然可以调换，不同列不能插入
            if(ni != oi && tarCardTmp.length>=RowSize - 1) {	
                this.refreshUI(true);
                return;
            }
    
            // 超出手牌区，而且第十行有牌时，回到原位
            if(x > ViewSize.width && this.getCardFromPosArray(9, 0) != null) {
                this.refreshUI(true);
                return;
            }
    
            if(ni<0) {
                let sizeX,_ = this.getRealRowNum();
                if(sizeX<10) {
                    // 直接插入第一行
                    ni = 0;
                } else {
                    // 当前已经是10行的时候回到原位
                    this.refreshUI(true);
                    return;
                }
            }
    
            // 从原始位置删除自己
            for(let j= 0; j < RowSize; ++j) {
                let cardTmp = this.getCardFromPosArray(oi, j);
                if(cardTmp && j!= oj) {
                    tmpTable.push(cardTmp);
                }
            }
            // if(tmpTable.length > 0) {
                this.m_cardPosArray[oi] = tmpTable;
            // }
            // else {
            //     this.m_cardPosArray.splice(oi, 1);
            // }
    
            if(ni < 0) {
                this.m_cardPosArray.splice(0, 0, [cardOne]);
                this.refreshUI(true);
                return;
            }
    
            // 然后再找到当前需要进入的行
            tmpTable = [];
            for(let j=0; j < RowSize; ++j) {
                let cardTmp = this.getCardFromPosArray(ni, j);
                if(cardTmp) {
                    tmpTable.push(cardTmp);
                }
            }
    
            let tarSize = tmpTable.length;
            if(tarSize>=RowSize - 1) {
                // 此逻辑先不走
            } else {
                // 直接插入到需要的位置
                if(nj > tarSize) {
                    tmpTable.push(cardOne)
                } else {
                    tmpTable.splice(nj, 0, cardOne);
                }
                if(ni < 0) {
                    ni = 0;
                } 
                this.m_cardPosArray[ni] = tmpTable;
            }
        } else {
            // 大于三
            this.print("wanpg--EqsHandCardView.onMoveCardOver-- -原始位置是三个或四个连续");
            if(ni == oi) {
                this.print("wanpg--EqsHandCardView.onMoveCardOver-- -原始位置是三个或四个连续，且位置为老位置");
            } else {
                this.print("wanpg--EqsHandCardView.onMoveCardOver-- -原始位置是三个或四个连续，且位置为新位置");
                this.m_cardPosArray[oi] = [];
                if(!ni || ni < 0) {
                    ni = 0;
                }
                this.m_cardPosArray.splice(ni, 0, cards);
            }
        }
        this.refreshUI(true);
        
    }
    
    onStopMoveCard() {
        //  body
        // 改变card颜色
        // 删除临时card
        if(this.m_tmpCards.length > 0) {
            this.m_tmpCards.forEach(v => {
                if(v) {
                    v.node.destroy();
                }
            })
        }
        this.m_tmpCards = [];
        // 改变层次
        if(this.m_touchCard && this.m_touchCard.cards) {
            if(this.m_touchCard.cards.length > 0) {
                // this.m_touchCard.cards(v => {
                //     if(v && v.view) {
                //         // v.view.setLevel(DRAW_LEVEL);
                //         // v.view.setCardGray(false);
                //     }
                // });
            }
            this.onMoveCardOver(this.m_touchCard.cards, this.m_touchCard.i, this.m_touchCard.j, 0, 0);	
        }
        this.m_touchCard = {};
    }
    
    refreshUI(isNeedAnim = false) {
        this.checkCardPosArr();
        let size = this.getRealRowNum();
        let offset = (1-size)/2 ;
        for(let i=0; i < ColumnSize; ++i) { 
            let cardList = [];
            for(let j=0; j < RowSize; ++j) { 
                let card = this.getCardFromPosArray(i,j);
                if(card) {
                    cardList.push(card);
                    if(card.key) {	
                        if(!card.view || !card.view.node) {	
                            card.view = this.createCardItem(GJConstant.EqsCardShowType.HAND_CARD, card.key);
                            this.handCardNode.addChild(card.view.node);
                        }		
                        card.view.changeShowType(GJConstant.EqsCardShowType.HAND_CARD);		
                        card.view.node.setSiblingIndex(0);
                        card.view.setCardGray(false);
    
                        let [isSame, arr] = this.is34AllSame(i,j)
                        let isJiaoBaoOutCard = PlayerMgr.getInstance().getMyPlayerInfo().isJiaoBao;
                        let isGray = isSame;
                        if(isJiaoBaoOutCard) {
                            let jiaoBaoCanOutCard = RoomMgr.getInstance().jiaoBaoCanOutCard;
                            if(jiaoBaoCanOutCard.indexOf(card.key) == -1) {
                                isGray = true;
                            }
                        }
                        card.view.setCardGray(isGray);
    
                        Tween.stopAllByTarget(card.view.node);
                        if(isNeedAnim) {
                            let sX = card.view.node.position.x ,sY = card.view.node.position.y;
                            let eX=ColumnPosX[i] + 95 * offset, eY = RowPosY[j];
                            
                            if(sX == eX && sY == eY) {
                            } else {
                                this.print("wanpg// refreshUI// 开始X",sX,",开始Y:",sY,"	结束X:",eX,",结束Y:",eY);
                                this.startAnim(sX,sY,eX,eY, card.view.node);
                            }
                        } else {
                            card.view.node.setPosition(v3(ColumnPosX[i] + 95 * offset,RowPosY[j]));
                        }
                    } else {
                        if(card.view) {
                            card.view.node.destroy();
                            card = {};
                        }
                    }
                }
            }

            // 调整节点层级
            cardList.forEach((card, index) => {
                if(card.view && card.view.node) {	
                    card.view.node.setSiblingIndex(0);
                }
            })
        }
    }
    
    showCardFront(showWinCard = false) {
        //  body
        this.checkCardPosArr();
        this.handCardNode.removeAllChildren();
        let size = this.getRealRowNum();
        let offset = (1-size)/2 ;

        let winCard = RoomMgr.getInstance().lastShowCard;
        for(let i=0; i < ColumnSize; ++i) {
            for(let j= RowSize - 1; j >= 0; --j) { 
                let card = this.getCardFromPosArray(i,j);
                if(card) {
                    if(card.key) {
                        if(card.view) {
                            card.view.node.destroy();
                        }
                        card.view = this.createCardItem(GJConstant.EqsCardShowType.HAND_CARD, card.key, showWinCard && winCard == card.key); 
                        this.handCardNode.addChild(card.view.node);
                        card.view.node.setPosition(v3(ColumnPosX[i] + 95 * offset,RowPosY[j]));
                        // card.view.node.setSiblingIndex(0);
                        
                        let [isSame, arr] = this.is34AllSame(i,j)
                        let isJiaoBaoOutCard = PlayerMgr.getInstance().getMyPlayerInfo().isJiaoBao;
                        let isGray = isSame;
                        if(isJiaoBaoOutCard) {
                            let jiaoBaoCanOutCard = RoomMgr.getInstance().jiaoBaoCanOutCard;
                            if(jiaoBaoCanOutCard.indexOf(card.key) == -1) {
                                isGray = true;
                            }
                        }
                        card.view.setCardGray(isGray);

                        if(showWinCard) {
                            if(winCard == card.key) {
                                showWinCard = false;
                            }
                        }
                    }
                }
            }
        }
    }
    
    // 获取手牌的位置
    getHandCardPos() {
        //  body
        let tab = [];
        let pos = this.node.worldPosition;
        let rx = pos.x,ry = pos.y;
        let size = this.getRealRowNum();
        let offset = (1-size)/2;
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
                let cardTmp = this.getCardFromPosArray(i, j);
                if(cardTmp && cardTmp.key) {
                    let tmp = {
                        x: 0,
                        y: 0,
                        key: 0
                    };
                    tmp.x , tmp.y = rx + ColumnPosX[i] + 95 * offset, ry + RowPosY[j];
                    tmp.key = cardTmp.key;
                    tab.push(tmp);
                }
            }
        }
        return tab;
    }
    
    getCardPos(x, y) {
        //  body
        let size = this.getRealRowNum();
        let offset = (-size)/2;
        x = x - offset * 95;
        let ni,nj;
        for(let i=0; i < RowSize; ++i) { 
            if(y > RowPosY[i] - 58 && y <= RowPosY[i] + 58) {
                nj = i;
                break;
            }
            if(nj == undefined && y > 0 && y < RowPosY[0] + 58) {
                nj = 0;
            }
        }
        for(let j=ColumnSize - 1; j >= 0; --j) { 
            if(x > ColumnPosX[j]) {
                ni = j;
                if(ni > size) {
                    ni = size;
                }
                break;
            }
        }	
        if(ni == undefined) {
            ni = -1;
        }
        return [ni,nj];
    }
    
    // 是否要插入到某两列牌的中间
    isInsertIntoMiddle(x): [boolean, number] {
        let size = this.getRealRowNum();
        let offset = (-size)/2;
        x = x - offset * 95;
        for(let j=ColumnPosX.length-3;j >=0; --j) { 
            if(x >= ( ColumnPosX[j] - insertSpace/2) 
                && x <= ( ColumnPosX[j] + insertSpace/2) ) {
                return [true,j];
            }
        }
        return [false, 0];	
    }
    
    getCardByKey(cardKey) {
        //  body
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
            
                let cardTmp = this.getCardFromPosArray(i, j);
                if(cardTmp && cardTmp.key == cardKey) {
                    return [cardTmp, i, j];
                }
            }
        }

        return [];
    }
    
    
    // 是否有三个或者四个一样的
    is34AllSame(i, j): [boolean, number[]] {
        //  body
        let oldCardTmp = [];
        for(let k=0; k <RowSize; ++k) {
            let cardTmp = this.getCardFromPosArray(i, k);
            if(cardTmp) {
                oldCardTmp.push(cardTmp);
            }
        }
    
        let isSame = false;
        if(oldCardTmp.length == 3 || oldCardTmp.length == 4) {
            isSame = true;
            let value = oldCardTmp[0].key;
            oldCardTmp.forEach(v => {
                if (v.key!= value) {
                    isSame = false;
                }
            })
        }
        return [isSame, oldCardTmp];
    }
    
    isCanOutCard(cardValue) {
        //  body
        let canNotOut = !RoomMgr.getInstance().isMyOutCardTurn;
    
        let isJiaoBaoOutCard = PlayerMgr.getInstance().getMyPlayerInfo().isJiaoBao;
        if(isJiaoBaoOutCard) {
            let jiaoBaoCanOutCard = RoomMgr.getInstance().jiaoBaoCanOutCard;
            if(jiaoBaoCanOutCard.indexOf(cardValue) == -1) {
                canNotOut = true;
            }
        }
    
        return !canNotOut;
    }
    
    
    getCardAndIndex(x, y) {
        //  body
        let [xp,yp] = this.getCardPos(x,y);
        let card = this.getCardFromPosArray(xp, yp);
        // if(card) {
            return [xp,yp,card];
        // }
    }
    
    // 开始移动的动画
    startAnim(sX, sY, eX, eY, node, isTransparency = false, delay = 0, duration = 0.2) {
        if(!node) {
            return ;
        }
        node.active = true;
        Tween.stopAllByTarget(node);
        node.position = v3(sX, sY, 0);

        let nodeComp = node.getComponent(eqsCardPrefabCtr);
        if(nodeComp && isTransparency) {
            nodeComp.setTransparency(0);
        }

        tween(node)
        .delay(delay)
        .to(duration, {position: v3(eX, eY, 0)}, {
            onUpdate: (target: Vec3, ratio: number) => {        // onUpdate 接受当前缓动的进度
                if(nodeComp && isTransparency) {
                    nodeComp.setTransparency(ratio);
                }
            },
    
        })
        .start()
    }
    // addCard(card)
    //     let cardTmp, i, j = this.getCardByKey(card);
    // }
    removeCardByKey(info)  {
        let cardArray = info.delHandCards
        if(!cardArray || cardArray.length == 0) {
             cardArray = []
             cardArray.push(info.card)
        }
    
        // 此处如果在移动中，停止移动手牌
        this.onStopMoveCard();
    
        this.print("wanpg// removeCardByKey:" , cardArray);
        let x,y ;
        cardArray.forEach((v, k) => {
            let [card, i, j] = this.getCardByKey(v);
            let tTmp = [];
            for(let n=0; n < RowSize; ++n) {
                let cardTmp = this.getCardFromPosArray(i,n);
                if(cardTmp) {
                    if(n != j) {
                        tTmp.push(cardTmp);
                    }
                }
            }
            
            this.m_cardPosArray[i] = tTmp;
            if(card && card.view) {
                // [x,y] = card.view.node.worldPosition();
                card.view.node.destroy();
            }
        });
    
        cardArray.forEach((v, k) => {
            if(v) {
                let hasFound = false;
                this.m_cardArray.forEach((v1, k1) => {
                    if(v1 == v && !hasFound) {
                        this.m_cardArray[k1] = null;
                        this.m_cardArray.splice(k1, 1);
                        hasFound = true;
                    }
                })
            }
        });
        this.refreshUI(true) 
         
        // this.fixCards(info)
     
    // 	if(!isOutCard) {
    // 		cardArray.forEach((v, k) => {
    // 			if(v) {
    // 				this.m_cardArray.forEach((v1, k1) =>  {
    // 					if(v1 == v) {
    // 						table.remove(this.m_cardArray, k1);
    // 						break;
    // 					}
    // 				}
    // 			}
    // 		}
    // 		if(#table.verify(this.m_cardArray) != this.getHandCardNum()) {
    // 			this.m_cardPosArray = new(Array, ColumnSize, RowSize);
    // 			this.sortCard();
    // 			this.showCardFront();
    // 		}
    
    // 		let handCardStr = "";
    // 		for(k,v in pairs(table.verify(this.m_cardArray)) {
    // 			if(v) {
    // 				handCardStr = handCardStr .. v .. ",  ";
    // 			}
    // 		}
    // 		this.print("wanpg// removeCardByKey// // 当前手牌", handCardStr);
    // 	}
        return [x,y];
    
    }
    fixCards(info) {
        if(info.leftHandCards.length) {
            return
        }
        let totalCards = this.getCardArray();
        totalCards.sort();
        info.leftHandCards.sort();
        let flag = true //  手牌是否一致
        for(let k=0; k < totalCards.length; ++k) {
            if(totalCards[k]!=info.leftHandCards[k]) {
                flag = false
                break
            }
        } 
        if(totalCards.length != info.leftHandCards.length || (!flag)) { 
            //  只要手牌数量不一致或者其中一张牌不一样，则刷新手牌
            this.clearAll()
            this.setCardArray(info.leftHandCards);
            this.showCardFront(); 
        }
    }
    // 出牌
    outCard(cardKey) {
        let x,y;
        if((this.m_outData) && this.m_outData.key == cardKey && this.m_outData.view) {

            let pos = this.m_outData.view.node.worldPosition;	
            x = pos.x;
            y = pos.y;	
            let tmpTab = [];
            for(let z=0; z < RowSize; ++z) {
                let card = this.getCardFromPosArray(this.m_outData.i,z);
                if(card) {
                    tmpTab.push(card);
                }
            }
            let outData_j = this.m_outData.j;
            let [delCard] = tmpTab.splice(outData_j, 1);
            if(delCard && delCard.view) {
                delCard.view.node.destroy();
            }
            delCard = null;
            this.m_cardPosArray[this.m_outData.i] = tmpTab;
    
            let hasFound = false;
            this.m_cardArray.forEach((v1, k1) =>  {
                if(v1 == cardKey && !hasFound) {
                    this.m_cardArray.splice(k1, 1);
                    hasFound = true;
                }
            });
    
            this.refreshUI(true);
            this.m_outData.view = null;
        }
        
        return [x,y];
    }
    
    // 出牌成功
    outCardSuccess(cardkey) {
        //  body
        if(cardkey) {
            let hasFound = false;
            this.m_cardArray.forEach((v,k) => {
                if(v == cardkey && !hasFound) {
                    this.m_cardArray.splice(k, 1);
                   hasFound = true;
                }
            })
        }
        if(this.m_cardArray.length != this.getHandCardNum()) {
            this.m_cardPosArray = [];
            this.sortCard();
            this.showCardFront();
        }
        let handCardStr = "";
        this.m_cardArray.forEach((v, k) => {
            if(v) {
                handCardStr = handCardStr + v + ",  ";
            }
        })
        this.print("wanpg outCardSuccess当前手牌", handCardStr);
        this.m_outData = null;
    }
    
    getHandCardNum() {
        //  body
        let num = 0;
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
                let cardTmp = this.getCardFromPosArray(i, j);
                if(cardTmp && cardTmp.key) {
                    num = num + 1;
                }
            }
        }
        return num;
    }
    
    // 出牌错误，此时回滚上一次出的牌
    outCardError() {
        //  body
        // 如果有拖动中的牌
        // 删除临时card
        if(!this.m_tmpCards) {
            this.m_tmpCards.forEach(v=> {
                if(v) {
                    v.node.destroy();
                }
            })
        }
        this.m_tmpCards = [];
    
    
        if(this.m_outData) {
            let tmpTab = [];
            for(let z=0; z < RowSize; ++z) {
                let card = this.getCardFromPosArray(this.m_outData.i,z);
                if(card) {
                    tmpTab.push(card);
                }
            }
    
            let card = {
                key: this.m_outData.key
            }
            let outData_j = this.m_outData.j ? this.m_outData.j : -1;
            if(tmpTab.length < outData_j) {
                //  card.view = this.m_outData.view;
                tmpTab.push(card)
            } else {
                tmpTab.splice(outData_j, 0, card);
            }
    
            this.m_cardPosArray[this.m_outData.i] = tmpTab;
            this.refreshUI();
        }

        this.m_outData = null;
        RoomMgr.getInstance().outCardPos = null;
    }
    
    getCardArray() {
        //  body
        let tab = [];
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
                let card = this.getCardFromPosArray(i,j);
                if(card && card.key) {
                    tab.push(card.key);
                }
            }
        }
        return tab;
    }
    
    startDealCardAnim() {
        this.showCardFront();
        this.m_dealingCard = true;
        let count = 0;
        let size = this.getRealRowNum();
        let offset = (1-size)/2 ;
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
                let card = this.getCardFromPosArray(i, j);
                if(card && card.view) {
                    let eX=ColumnPosX[i] + 95 * offset, eY = RowPosY[j];
                    let sX = eX ,sY = eY - 100;
                    
                    if(sX == eX && sY == eY) {

                    } else {
                        // this.print("wanpg// refreshUI// 开始X",sX,",开始Y:",sY,"	结束X:",eX,",结束Y:",eY);
                        this.startAnim(sX,sY,eX,eY, card.view.node, true, count * 0.07 + 0.15, 0.15);
                    }
                    count = count + 1;
                }
            }
        }

        tween(this.node)
        .delay(count * 0.1)
        .call(() => {
            this.m_dealingCard = false;
        })
        .start();
    }
    
    
    // // // // // // // // // // // // // // // // // // // // // state function// // // // // // // // // // // // // // // // // // -
    
    onDealCardStart(event,isFast = true, showWinCard = false) {
        this.clearAll();

        let pokers = PlayerMgr.getInstance().getMyhands();
        this.setCardArray(pokers);
        if(isFast) {
            this.showCardFront(showWinCard);
        } else {
            this.startDealCardAnim();
        }
    }
    
    onDealCardEnd(seat, uid, info, isFast) {
        this.m_dealingCard = false;
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
                let card = this.getCardFromPosArray(i, j);
                if(card && card.view) {
                    // card.view.removeProp(1);
                    // card.view.removeProp(2);
                }
            }
        }
    }
    
    // // // // // // // // // // // // // // // // // // // // // action function// // // // // // // // // // // // // // // // // // -
    onOutCard(event, info, isFast = false) {
        if(info.seatId == 0 && !isFast) {
            let cardKey =info.card
            let x,y;
            if((this.m_outData) && this.m_outData.key == cardKey) {
                this.outCard(cardKey);
            } else {
                this.removeCardByKey(info);
            }
            
            this.m_outData = null;
            RoomMgr.getInstance().outCardPos = null;
        }
    }
    
    onTakeOperation(event, info, isFast) {
        if(isFast || info.seatId != 0) {
            return;
        }
        // if(!info || !info.delHandCards) {
        //     return;
        // }
        //  if(!info || !info.leftHandCards) {
        //     return;
        // }
        
        this.removeCardByKey(info);
    } 
    
    clearAll() {
        //  body
        this.m_cardArray = [];
        this.handCardNode.removeAllChildren();
        this.dragCardNode.removeAllChildren();
        this.dragTmpCardNode.removeAllChildren();
        this.m_cardPosArray = []
    }
    
    onOutCardError() {
        this.outCardError();
    }
    onSwitchCard() {
        for(let i=0; i < ColumnSize; ++i) { 
            for(let j=0; j < RowSize; ++j) { 
                let card = this.getCardFromPosArray(i, j);
                if(card && card.view) { 
                    card.view.changeShowType(GJConstant.EqsCardShowType.HAND_CARD);
                }
            }
        } 
    }
    
    onEmpty() {
    
    }

    getRealRowNum() {
        let num = 0;
        this.m_cardPosArray.forEach(v => {
            let hasItem = false;
            v.forEach(v2 => {
                if(v2) {
                    hasItem = true;
                    return;
                }
            });

            if(hasItem) {
                ++num;
            }
        });

        return num;
    }

    createCardItem(cardShowType: GJConstant.EqsCardShowType, value: number, showWinCard = false) {
        let cardNode = instantiate(this.cardPref);
        let comp = cardNode.getComponent(eqsCardPrefabCtr);
        comp.init(value, cardShowType);
        if(showWinCard) {
            comp.showHuTip();
            comp.setCardGray(true);
        }

        return comp;
    }

    checkOutCard(card, oi, oj) {
        
        if(card && this.isCanOutCard(card.key)) {
            this.m_outData = {

            };
            this.m_outData.i = oi;
            this.m_outData.j = oj;
            this.m_outData.key = card.key;
            this.m_outData.view = card.view;

            let param = {
                outCard: card.key
            };
            
            // 发送消息
            EventManager.dispatch(GJEvent.NET_REQ_PLAY_CARD, param)
            
            RoomMgr.getInstance().outCardPos = card.view.node.worldPosition;
            this.outCard(card.key);
            // let action = GJEvent.GAME_PLAYER_OUT_CARD;
            // let param1 = {
            //     seat: 0,
            //     card: card.key,
            // };
            // EventManager.dispatch(action,param1);
            this.m_tmpCards.forEach(v => {
                if(v) {
                    v.node.destroy();
                }
            })
            this.m_tmpCards = [];
        } 
        else {
            // if(EqsGameManager.getInstance().isMyOutCardTurn()) {

                EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: "吃上吐下/吃下吐上，不符合出牌规则"});
            // }
        }
    }

    checkCardPosArr() {
        for(let i = ColumnSize - 1; i >= 0; --i) {
            if(this.m_cardPosArray[i] && this.m_cardPosArray[i].length == 0) {
                this.m_cardPosArray.splice(i, 1);
            }
        }
    }

    onRefreshHandCard() {
        for(let i=0; i < ColumnSize; ++i) { 
            let cardList = [];
            for(let j=0; j < RowSize; ++j) { 
                let card = this.getCardFromPosArray(i,j);
                if(card && card.view) {
                    let [isSame, arr] = this.is34AllSame(i,j);
                    let isJiaoBaoOutCard = PlayerMgr.getInstance().getMyPlayerInfo().isJiaoBao;
                    let isGray = isSame;
                    if(isJiaoBaoOutCard) {
                        let jiaoBaoCanOutCard = RoomMgr.getInstance().jiaoBaoCanOutCard;
                        if(jiaoBaoCanOutCard.indexOf(card.key) == -1) {
                            isGray = true;
                        }
                    }
                    card.view.setCardGray(isGray);
                }
            }
        }
    }
}

