/**
 * Name = PaiXingSameColor
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXingSameColor.ts
 * Time = Wed Jul 24 2024 09:32:33 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Utils } from "../../../../../../utils/Utils";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { PaiXing } from "./PaiXing";


interface LineMapInfo {
    curValue: string, 
    nextValue?: string
}
 
// sameCount=同牌的张数，
// minLength=相邻牌的最短数量,
// lineArgs=可连接的牌序列，多个序列用/分割，A-2-3-4-5-6-7-8/10-J-Q-K-A
export class PaiXingSameColor extends PaiXing {
    protected _minLength: number = 0;

    protected _minNum: number = 0;

    /** 实例化 */
    constructor(config: PaiXingConfig, _minNum: number) {
        super(config);
        this._minNum = _minNum;
    };


    check(data: GameAiCardCheckInfo) {
        this.sort(data);
        let outCardList = data.cardInfo.cardList;

        if(outCardList.length != this._minNum){ return false; }

        let cardColor;
        for(let card of outCardList) {
            if(cardColor && card.color != cardColor){
                return false;
            }
            cardColor = card.color;
        }
        let byteToSize = this.getByteToSize();
        data.cardInfo.byteToSize = byteToSize;
        data.cardInfo.cardByte = outCardList[0].byte;
        return true;
    }

    compare(data: GameAiCardCompareInfo) {
        let byteToSize = this.getByteToSize();
        let outCardList = data.cardInfo.cardList;
        let targetCardList = data.cardInfoTaget.cardList;

        if(outCardList.length != targetCardList.length){ return false; }

        return byteToSize[data.cardInfo.cardByte] > byteToSize[data.cardInfoTaget.cardByte];
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        let dataSort: GameAiCardCheckInfo = {
            cardInfo:{cardList: data.srcCardStack.getCardList()},
        }
        this.sort(dataSort);

        let handCardList = Utils.clone(dataSort.cardInfo.cardList)
        let cardListByColor = {
            [0]: [], //方块
            [1]: [], //梅花
            [2]: [], //红桃
            [3]: [], //黑桃
            [4]: [], //大小王
        };
        for(let card of handCardList) {
            cardListByColor[card.color].push(card);
        }

        let targetCardByte = data.targetCardInfo ? data.targetCardInfo.cardByte : 0;
        let [result, cards] = this.findFitCards(cardListByColor, targetCardByte);

        if(!result){ return null; } //没有符合条件的牌型，返回空

        return {cardList: cards, cardByte: cards[0].byte, cardType: this.config.uniqueId};
    }

    findFitCards(cardListByColor, targetCardByte): [boolean, GameAiCard[]] {
        let byteToSize = this.getByteToSize();
        let copyTbl = Utils.clone(cardListByColor);
        let fitCards = [];
        if(targetCardByte <= 0){
            for(let index in copyTbl) {
                let cardList = copyTbl[index];
                if(cardList.length >= this._minNum){
                    for(let i = 0; i < this._minNum; ++i) {
                        fitCards.push(cardList[i]);
                    }
                    break;
                }
            }
        } else {
            let startIdx;
            for(let index in copyTbl) {
                let cardList = copyTbl[index];
                cardList.sort(function(a, b) {
                    return byteToSize[a.byte] - byteToSize[b.byte];
                });
                for(let i = this._minNum - 1; i < cardList.length; ++i) {
                    if(cardList[i] && byteToSize[cardList[i].byte] > byteToSize[targetCardByte]){
                        startIdx = i;
                        break;
                    }
                }

                if(startIdx){
                    for(let i = startIdx; i > startIdx - this._minNum; --i) {
                        fitCards.push(cardList[i]);
                    }
                    break;
                }
            }
        }

        // Log.v("////>>>>iorinie fitCards", #fitCards); //test
        if(fitCards.length != this._minNum){ return [false, null]; }

        fitCards.sort(function(a, b) {
            return byteToSize[b.byte] - byteToSize[a.byte];
        });

        return [true, fitCards];
    }
}