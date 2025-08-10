/**
 * Name = PaiXingTongZhangNotAllLaiZi
 * URL = db://assets/package/game/gameScript/common/ai/paixing/PaiXingTongZhangNotAllLaiZi.ts
 * Time = Tue Jul 23 2024 17:41:15 GMT+0800 (中国标准时间)
 * Author = harvyson
 * 功能描述说明：
	寻找手牌中的同张，参数有三个，分别为：
	this.args = {[1]=最短数量，[2]=最长数量, [3]=最少原生牌数量}
	继承CardBase,有三个函数，分别为：检验函数，比较函数，寻找函数

    具体执行的操作说明：

    读取数据说明：
        
    写入数据说明：
        
    推送消息说明：
 *
 */

import { Utils } from "../../../../../../utils/Utils";
import { AiManager } from "../AiManager";
import { Card } from "../Card";
import { GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, PaiXingConfig } from "../CardConfig";
import { CardStack } from "../CardStack";
import { PaiXing } from "./PaiXing";

// 寻找手牌中的同张
export class PaiXingTongZhangNotAllLaiZi extends PaiXing {
    protected _args: number[] = []; // 可配参数 

    constructor(config: PaiXingConfig, args: number[]) {
        super(config);
        this._args[0] = args[0] ? args[0] : 2;
        this._args[1] = args[1] ? args[1] : 2;
        this._args[2] = args[2] ? args[2] : 1;
    }

    check(data: GameAiCardCheckInfo): boolean {
        this.print("牌型校验 同张牌型",this._args, data)
        let args = this._args
        let [outCardList,invalidCardList] = this.getValidCard(data.cardInfo.cardList)
        let totalList =  data.cardInfo.cardList
        
        if(!this.enableLaiZi &&  outCardList.length != data.cardInfo.cardList.length) {
            return false
        }

        if(this.enableLaiZi && (outCardList.length + invalidCardList.length)!= data.cardInfo.cardList.length || outCardList.length == 0) { 
            return false
        }

        let cardByte = 0
        let count = 0
        if(!this.enableLaiZi) {
            let value = outCardList[0].value
            if(outCardList.length < this._args[0] || outCardList.length > this._args[1]) { 
                return false 
            }
            for(let v of outCardList){ 
                if(v.value != value) {
                    return false 
                }
            }
            cardByte = outCardList[0].byte
        } else {
            for(let card of invalidCardList){ 
                if(!AiManager.getInstance().isLaiZi(card)) {
                    return false;
                } 
            }
            if(outCardList.length + invalidCardList.length < this._args[0] || 
                outCardList.length + invalidCardList.length > this._args[1]) { 
                return false 
            }

            // 先对outCardList进行牌值降序排序
            outCardList.sort(function(a,b) {
                return a.value-b.value
            })

            // 首先找到outCardList中的第一张非癞子牌做为原生牌
            let value = null
            let targetCard = null 
            for(let card of outCardList){ 
                if(!AiManager.getInstance().isLaiZi(card)) { 
                    value = card.value
                    cardByte = card.byte
                    targetCard = card
                    break
                }
            }
            // 如果都是癞子牌，则取牌点最大的牌做为原生牌
            if(!value) {
                return false
            }

            for(let card of totalList){
                if(AiManager.getInstance().isLaiZi(card)) { 
                    if(!AiManager.getInstance().isTargetLaizi(card,targetCard)) {
                        return false
                    }
                } else {
                    if(card.value != value) {
                        return false 
                    } else {
                        count = count + 1
                    }
                } 
            }
        } 

        if(count < args[2]) {
            return false
        }

        // data.cardInfo.size = this.sortRule.args
        data.cardInfo.byteToSize = this.getByteToSize();
        data.cardInfo.cardByte = cardByte;
        return true;
    }

    compare(data: GameAiCardCompareInfo): boolean {
        this.print("牌型比较 同张牌型",this._args, data);
        this.sort({cardInfo: data.cardInfo, ruleDao: data.ruleDao})
        this.sort({cardInfo: data.cardInfoTaget, ruleDao: data.ruleDao})
        let outCardList = data.cardInfo.cardList
        let targetCardList = data.cardInfoTaget.cardList
        let byteToSize = this.getByteToSize();
        if(outCardList.length == targetCardList.length) { 
            return byteToSize[data.cardInfo.cardByte] > byteToSize[data.cardInfoTaget.cardByte]
        } else if( outCardList.length > targetCardList.length) {
            return true
        }
        return false
    }

    find(data: GameAiCardFindInfo): GameAiCardInfo {
        this.print("牌型查找 同张牌型",this._args, data);
        // 查找原牌
        let args = this._args
        let [outCardList,invalidCardList] = this.getValidCard(data.srcCardStack.getCardList())
        let queue = data.queue && data.queue || 0
        let length = data.targetCardInfo && data.targetCardInfo.cardList && data.targetCardInfo.cardList.length || null
        let cardByte = data.targetCardInfo && data.targetCardInfo.cardByte
        let outCardStack = new CardStack({cards : outCardList})
        let targetLength = length || args[0]
        let returnList = []
        let map = outCardStack.getValueMap()
        // 对map中的元素排序，优先使用非癞子牌
        if(this.enableLaiZi) { 
            for(let index in map){ 
                let item = map[index];
                // for(let card of item){ 
                    item.sort(function (a,b) {
                        return b.flag - a.flag
                    })
                // }
            }
        }
        let laiziList = AiManager.getInstance().getLaiZiList(invalidCardList) // 只可做癞子牌的癞子
        let exLaiZiList = AiManager.getInstance().getLaiZiList(outCardList) 	// 可以做原生牌或者癞子牌的癞子

        if(!this.enableLaiZi) { 
            if(length) {
                if(length < args[0] || length > args[1]) {
                    // Log.v("TongZhang args[0]", args[0], "args[1]", args[1], "length", length)
                    return
                } 
            }

            if(length && outCardList.length < length) {
                return 
            }

            if(outCardList.length < args[0]) {
                return 
            }
        }

        let max = -1
        for(let i in map){ 
            let index = Number(i)
            if(index>=max) { 
                max = index
            }
        }

        // 先进行一次遍历，优先去找不补癞子的牌型
        let byteToSize = this.getByteToSize();
        if (queue == 0) {
            for (let i = max; i >= 1; i--) {
                if (map[i] && map[i].length != 0) {
                    let isBigger = true;
                    if (cardByte && byteToSize[cardByte] >= byteToSize[map[i][0].byte]) {
                        isBigger = false;
                    }

                    if (map[i].length >= targetLength && isBigger && map[i].length >= args[2] && !AiManager.getInstance().isLaiZi(map[i][0])) {
                        for (let j = 1; j <= targetLength; j++) {
                            returnList.push(map[i][j-1]);
                        }
                        break;
                    }
                }
            }
        } else {
            for (let i = 1; i <= max; i++) {
                if (map[i] && map[i].length != 0) {
                    let isBigger = true;
                    if (cardByte && byteToSize[cardByte] >= byteToSize[map[i][0].byte]) {
                        isBigger = false;
                    }

                    if (map[i].length >= targetLength && isBigger && map[i].length >= args[2] && !AiManager.getInstance().isLaiZi(map[i][0])) {
                        for (let j = 1; j <= targetLength; j++) {
                            returnList.push(map[i][j-1]);
                        }
                        break;
                    }
                }
            }
        }

        // 再去找补癞子的牌型
        if(returnList.length == 0 && this.enableLaiZi) {
            if (queue == 0) {
                for (let i = max; i >= 0; i--) {
                    if(map[i] && map[i].length!=0 && map[i].length >= args[2] && !AiManager.getInstance().isLaiZi(map[i][0])) {
                        let isBigger = true
                        if(cardByte && byteToSize[cardByte] >= byteToSize[map[i][0].byte]) {
                            isBigger = false
                        }
                        if(map[i].length + laiziList.length >= targetLength && isBigger ) {
                            if(AiManager.getInstance().isTargetLaizi(laiziList[0],map[i][0])) { 
                                let dValue = targetLength - map[i].length
                                for(let j = 0; j < map[i].length; ++j){ 
                                    returnList.push(map[i][j])
                                }
                                for(let j = 0; j < dValue; ++j){ 
                                    returnList.push(AiManager.getInstance().getLaiziCard(laiziList[j],map[i][0]))
                                }
                                break
                            }
                        } else if( (map[i].length + laiziList.length + exLaiZiList.length)>= targetLength && isBigger) {
                            if((exLaiZiList.indexOf(map[i][0])) != -1 || exLaiZiList.length != map[i].length ) {  // -确保该组的癞子牌没有重复使用
                                let tmpExLaiZiList = [].concat(exLaiZiList);
                                for(let j = tmpExLaiZiList.length - 1;j >= 0; --j){ 
                                    if(tmpExLaiZiList[j] == map[i][0]) { 
                                        tmpExLaiZiList.splice(j, 1)
                                    }
                                }
                                let isCanInstead = false
                                if(laiziList[0]) { 
                                    isCanInstead = AiManager.getInstance().isTargetLaizi(laiziList[0],map[i][0]) 
                                }
                                if(tmpExLaiZiList[0]) { 
                                    isCanInstead = AiManager.getInstance().isTargetLaizi(tmpExLaiZiList[0],map[i][0]) 
                                }
                                if(isCanInstead) { 
                                    let dValue = targetLength - map[i].length -laiziList.length
                                    // 插入原生组的牌
                                    for(let j = 0; j < map[i].length; ++j){ 
                                        returnList.push(map[i][j]);
                                    }
                                    // 插入只能当癞子组的牌
                                    for(let card in laiziList){ 
                                        returnList.push(AiManager.getInstance().getLaiziCard(card,map[i][0]))
                                    }

                                    // 插入即可当癞子也可当原生牌的牌
                                    for(let j = 0; j < dValue; ++j){
                                        returnList.push(AiManager.getInstance().getLaiziCard(tmpExLaiZiList[j],map[i][0]))
                                    }
                                    break
                                }
                            }
                        }
                    }
                }
            }
        }
        
        if(returnList.length != 0 && returnList.length >= args[0] && returnList.length <= args[1]) {  // 表示找到了结果
            let cardInfo: GameAiCardInfo = 
            {	cardList: returnList,
                cardByte: returnList[0].byte,
                cardType: this.config.uniqueId,
            };
            this.print("牌型查找 同张牌型 找到成功", cardInfo);
            return cardInfo;
        }
    }
}