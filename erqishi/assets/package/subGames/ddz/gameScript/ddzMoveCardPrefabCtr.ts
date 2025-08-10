import { _decorator } from 'cc';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

/**
 * Name = ddzMoveCardPrefabCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzMoveCardPrefabCtr.ts
 * Time = Fri Jun 17 2022 15:41:55 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzMoveCardPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/ddz/ddzMoveCardPrefabCtr')

export class ddzMoveCardPrefabCtr extends BaseComponent {
    _animCompList = [];

    protected onInitModuleEvent(): void {
        // this.addModelListener(DDZEvent.GAME_BUY_3_RESULT, this.onBuyCard);
        // this.addModelListener(DDZEvent.GAME_BUY_4_RESULT, this.onBuyCard);
    }

    // //买3结果
    // onBuyCard(event, resp:Game.BuyCardResult) {
    //     if(!resp) {
    //         return;
    //     }
    //     resp.buyCards.forEach(buyInfo => {
    //         let data = {
    //             fromSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.sellUid),
    //             toSeat: PlayerMgr.getInstance().getLocalSeatIdByUid(buyInfo.buyUid),
    //             cards: [PokerHelper.key2Local(buyInfo.sellCard)],
    //         };
    //         this.addMoveCards(data.fromSeat, data.toSeat, data.cards)
    //         if(buyInfo.moneyCard > 0) {
    //             let card = PokerHelper.key2Local(buyInfo.moneyCard);
    //             this.addMoveCards(data.toSeat, data.fromSeat, [card]);
    //         }
    //     })
    // }

    // addMoveCards(fromSeat, toSeat, cards) {
    //     this.print("addMoveCards", fromSeat, toSeat, cards);
    //     if(fromSeat == 0) {
    //         let cardsList = [];
    //         cards.forEach(card => {
    //             cardsList.push(PokerHelper.key2Server(card[0], card[1], card[2]))
    //         })
    //         let player = PlayerMgr.getInstance().getMyPlayerInfo();
            
    //         if(player) {
    //             // 将玩家手牌去掉
    //             // 贡牌，可能在手牌中没有变贡牌，特殊处理
    //             let unFoundGongCardList = [];
    //             cardsList.forEach(card => {
    //                 if(card >= 0x50) {
    //                     if(player.leftCards.indexOf(card) == -1) {
    //                         unFoundGongCardList.push(card - 0x50);
    //                     }
    //                 }
    //             })
    //             Utils.arrayDeleteItemInArray(player.leftCards, cardsList);
    //             Utils.arrayDeleteItemInArray(player.leftCards, unFoundGongCardList);
                
    //         }
    //         //整理刷新手牌
    //         EventManager.dispatch(DDZEvent.GAME_REFRESH_HAND_CARDS, cards, []);
    //     }

    //     let node = new Node();
    //     let comp = node.addComponent(MoveCardsAnimCtr);
    //     let data = {
    //         fromSeat,
    //         toSeat,
    //         cards,
    //         onComplete: (anim) => {
    //             this._animCompList.forEach((animComp, index) => {
    //                 if(animComp == anim) {
    //                     this._animCompList.splice(index, 1);
    //                 }
    //             })

    //             // 是自己，播放插入牌动画
    //             if(anim.data && anim.data.toSeat == 0) {
    //                 let player = PlayerMgr.getInstance().getMyPlayerInfo();
    //                 player.leftCards = player.leftCards.concat(PokerHelper.keyLocalMap2ServerMap(anim.data.cards));

    //                 EventManager.dispatch(DDZEvent.GAME_FINISH_FAPAI, anim.data.cards);
    //             }
    //         }
    //     }
    //     comp.data = data;

    //     node.parent = this.node;

    //     this.checkAnimIsMoving(data);
    //     this._animCompList.push(comp);
    // }

    // // 如果老的动画，收到的牌和新动画移走的牌一样，则停止动画
    // checkAnimIsMoving(newData) {
    //     this._animCompList.forEach((animComp, index) => {
    //         let data = animComp.data;
    //         if(data.toSeat == newData.fromSeat) {
    //             let shouldStop = false;
    //             data.cards.forEach(card => {
    //                 newData.cards.forEach(newCard => {
    //                     if(newCard[0] == card[0] && 
    //                         newCard[1] == card[1] &&
    //                         newCard[2] == card[2]
    //                     ) {
    //                         shouldStop = true;
    //                     }
    //                 })
    //             })

    //             if(shouldStop) {
    //                 this._animCompList.splice(index, 1);
    //                 animComp.stop();
    //             }
    //         }
    //     })
    // }
}

