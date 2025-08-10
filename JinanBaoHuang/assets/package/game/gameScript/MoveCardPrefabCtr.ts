import { Node, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { MoveCardsAnimCtr } from './animationCtr/MoveCardsAnimCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';
import { BHPokerhHelper } from './common/BHPokerhHelper';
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
        this.addModelListener(BHEvent.GAME_ASCEND_RESULT, this.onAscendResult);
        this.addModelListener(BHEvent.GAME_BUY_CARD_RESULT, this.onBuyCard);
        this.addModelListener(BHEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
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
            this.addMoveCards(data.fromSeat, data.toSeat, data.cards, false, false)
            if(buyInfo.moneyCard > 0) {
                this.addMoveCards(data.toSeat, data.fromSeat, [buyInfo.moneyCard], true, false);
            }
        })
    }

    onAscendResult(event, resp:Game.AscendInfo) {
        if(resp.errCode && resp.errCode > 0)  {
            return;
        }

        if(resp.opcode == BHConstant.PlayAscendOPCode.ASCEND_OP_PAY ||
            resp.opcode == BHConstant.PlayAscendOPCode.ASCEND_OP_NO
        ) {
            let data = {
                fromSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(resp.uid),
                toSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(resp.next),
            };
            // let cardList = [];
            // resp.opdata.forEach(card => {
            //     if(card < 0x50) {
            //         card += 0x50;
            //     }
            //     cardList.push(card)
            // })
            this.addMoveCards(data.fromSeat, data.toSeat, resp.opdata, false, true);
        }
    }

    addMoveCards(fromSeat, toSeat, cards, hasMoneyCard: boolean = false, hasAscend: boolean = false) {
        this.print("addMoveCards", fromSeat, toSeat, cards, hasMoneyCard, hasAscend);
        if(fromSeat == 0) {
            let player = PlayerMgr.getInstance().getMyPlayerInfo();
            if(player) {
                if (hasMoneyCard) {
                    let cardList = [];
                    cards.forEach(card => {
                        if(card > 0x50) {
                            card -= 0x50;
                        }
                        cardList.push(card)
                    })
                    Utils.arrayDeleteItemInArray(player.cards, cardList);
                } else {
                    Utils.arrayDeleteItemInArray(player.cards, cards);
                }
                //整理刷新手牌
                EventManager.dispatch(BHEvent.GAME_FINISH_FAPAI);
            }
        } else if(toSeat == 0) {
            let player = PlayerMgr.getInstance().getMyPlayerInfo();
            if(player) {
                if (hasAscend) {
                    let cardList = [];
                    cards.forEach(card => {
                        if(card < 0x50) {
                            card += 0x50;
                        }
                        cardList.push(card)
                    })
                    player.cards = player.cards.concat(cardList);
                } else {
                    player.cards = player.cards.concat(cards);
                }
            }
        }

        let node = new Node();
        let comp = node.addComponent(MoveCardsAnimCtr);
        let data = {
            fromSeat,
            toSeat,
            cardsServer: cards,
            cards: BHPokerhHelper.key2LocalList(cards),
            onComplete: (anim) => {
                this.print("onComplete", anim);
                this._animCompList.forEach((animComp, index) => {
                    if(animComp == anim) {
                        this._animCompList.splice(index, 1);
                    }
                })

                // 是自己，播放插入牌动画
                if(anim.data && anim.data.toSeat == 0) {
                    EventManager.dispatch(BHEvent.GAME_FINISH_FAPAI);
                }
            }
        }
        comp.data = data;

        node.parent = this.node;

        // this.checkAnimIsMoving(data);
        this._animCompList.push(comp);
    }

    // 如果老的动画，收到的牌和新动画移走的牌一样，则停止动画
    checkAnimIsMoving(newData) {
        this._animCompList.forEach((animComp, index) => {
            let data = animComp.data;
            if(data.toSeat == newData.fromSeat) {
                let shouldStop = false;
                data.cards.forEach(card => {
                    newData.cards.forEach(newCard => {
                        if(newCard[0] == card[0] && 
                            newCard[1] == card[1] &&
                            newCard[2] == card[2]
                        ) {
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

