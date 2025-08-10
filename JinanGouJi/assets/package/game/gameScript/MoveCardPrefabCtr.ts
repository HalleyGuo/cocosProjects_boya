import { Node, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { MoveCardsAnimCtr } from './animationCtr/MoveCardsAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { Game } from './common/idl/Game';
const { ccclass, property, menu } = _decorator;

/**
 * Name = MoveCardsPrefabCtr
 * URL = db://assets/package/game/script/MoveCardsPrefabCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('MoveCardsPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/MoveCardsPrefabCtr')

export class MoveCardsPrefabCtr extends BaseComponent {
    _animCompList = [];

    protected onInitModuleEvent(): void {
        this.addModelListener(GJEvent.GAME_BUY_3_RESULT, this.onBuyCard);
        this.addModelListener(GJEvent.GAME_BUY_4_RESULT, this.onBuyCard);
        this.addModelListener(GJEvent.GAME_RTN_TRIBUTE_RESULT, this.onRtnCard);
        this.addModelListener(GJEvent.GAME_PAY_TRIBUTE_RESULT, this.onTributeCard);
        this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
    }

    //买3结果
    onBuyCard(event, resp:Game.BuyCardResult) {
        if(!resp) {
            return;
        }
        resp.buyCards.forEach(buyInfo => {
            let data = {
                fromSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.sellUid),
                toSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.buyUid),
                cards: [buyInfo.sellCard],
            };
            this.addMoveCards(data.fromSeat, data.toSeat, data.cards)
            if(buyInfo.moneyCard > 0) {
                this.addMoveCards(data.toSeat, data.fromSeat, [buyInfo.moneyCard]);
            }
        })
    }

    //返贡结果
    onRtnCard(event, resp:Game.RtnTributeInfo) {
        if(!resp) {
            return;
        }
        resp.rtnCards.forEach(buyInfo => {
            let data = {
                fromSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.fromUid),
                toSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.toUid),
                cards: buyInfo.cards,
            };
            this.addMoveCards(data.fromSeat, data.toSeat, data.cards);
        })
    }

    //进贡结果
    onTributeCard(event, resp:Game.PayTributeResult) {
        if(!resp) {
            return;
        }
        resp.payCards.forEach(buyInfo => {
            let data = {
                fromSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.fromUid),
                toSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.toUid),
                cards: buyInfo.cards,
            };
            this.addMoveCards(data.fromSeat, data.toSeat, data.cards);
        })
    }

    addMoveCards(fromSeat, toSeat, cards) {
        this.print("addMoveCards", fromSeat, toSeat, cards);
        if(fromSeat == 0) {
            let player = PlayerMgr.getInstance().getMyPlayerInfo();
            
            if(player) {
                // 将玩家手牌去掉
                // 贡牌，可能在手牌中没有变贡牌，特殊处理
                let unFoundGongCardList = [];
                let cardsList = [];
                cards.forEach(card => {
                    if(card >= 0x50) {
                        card -= 0x50;
                        cardsList.push(card);
                        if(player.leftCards.indexOf(card) == -1) {
                            unFoundGongCardList.push(card + 0x50);
                        }
                    }
                    else {
                        cardsList.push(card);
                    }
                })
                Utils.arrayDeleteItemInArray(player.leftCards, cardsList);
                Utils.arrayDeleteItemInArray(player.leftCards, unFoundGongCardList);
                
            }
            //整理刷新手牌
            EventManager.dispatch(GJEvent.GAME_FINISH_FAPAI);
        }

        let node = new Node();
        let comp = node.addComponent(MoveCardsAnimCtr);
        let data = {
            fromSeat,
            toSeat,
            cards: cards,
            onComplete: (anim) => {
                this._animCompList.forEach((animComp, index) => {
                    if(animComp == anim) {
                        this._animCompList.splice(index, 1);
                    }
                })

                // 是自己，播放插入牌动画
                if(anim.data && anim.data.toSeat == 0) {
                    let player = PlayerMgr.getInstance().getMyPlayerInfo();
                    player.leftCards = player.leftCards.concat(anim.data.cards);

                    EventManager.dispatch(GJEvent.GAME_FINISH_FAPAI, GJPokerhHelper.key2LocalList(anim.data.cards));
                }
            }
        }
        comp.data = data;

        node.parent = this.node;

        this.checkAnimIsMoving(data);
        this._animCompList.push(comp);
    }

    // 如果老的动画，收到的牌和新动画移走的牌一样，则停止动画
    checkAnimIsMoving(newData) {
        this._animCompList.forEach((animComp, index) => {
            let data = animComp.data;
            if(data && data.toSeat == newData.fromSeat) {
                let shouldStop = false;
                data.cards.forEach(card => {
                    newData.cards.forEach(newCard => {
                        if(newCard == card) {
                            shouldStop = true;
                        }
                    })
                })

                if(shouldStop) {
                    this._animCompList.splice(index, 1);
                    animComp.stop();
                }
            }
        })
    }

    onReconnect() {
        this._animCompList.forEach(anim => {
            anim.stop(false);
        })

        this._animCompList = [];
    }
}

