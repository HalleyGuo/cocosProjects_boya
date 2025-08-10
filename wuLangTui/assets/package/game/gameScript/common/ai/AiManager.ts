/**
 * Name = AiManager
 * URL = db://assets/package/game/gameScript/common/ai/AiManager.ts
 * Time = Thu Jul 18 2024 09:31:45 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 */

import { Logger } from "db://assets/utils/Logger";
import { Utils } from "../../../../../utils/Utils";
import { GCache } from "../../../../base/cache/GCache";
import { EventManager } from "../../../../base/framework/manager/EventManager";
import { inf_OutCardInfo } from "../../cache/GameInterfaceDefines";
import { PlayerMgr } from "../../cache/PlayerMgr";
import { GJConstant } from "../GJConstant";
import { GJEvent } from "../GJEvent";
import { Card } from "./Card";
import { CardConfig, GameAiCard, GameAiCardCheckInfo, GameAiCardCompareInfo, GameAiCardFindInfo, GameAiCardInfo, GameAiCardSortInfo, GameAiCardSortLogicInfo, PaiXingConfig } from "./CardConfig";
import { PaiDian } from "./paidian/PaiDian";
import { PaiDian_1579_1 } from "./paidian/PaiDian_1579_1";
import { PaiXing } from "./paixing/PaiXing";
import { PaiXing_1566_1 } from "./paixing/PaiXing_1566_1";
import { PaiXing_1567_1 } from "./paixing/PaiXing_1567_1";
import { PaiXing_1568_1 } from "./paixing/PaiXing_1568_1";
import { PaiXing_1569_1 } from "./paixing/PaiXing_1569_1";
import { PaiXing_1570_2 } from "./paixing/PaiXing_1570_2";
import { PaiXing_1574_1 } from "./paixing/PaiXing_1574_1";
import { PaiXing_1575_1 } from "./paixing/PaiXing_1575_1";
import { PaiXing_1578_1 } from "./paixing/PaiXing_1578_1";
import { PaiXing_1579_1 } from "./paixing/PaiXing_1579_1";

export enum SortStateType {
    SORT_STATE_NORMAL = 0, //平常排序
    SORT_STATE_510K = 1, //510K排序
}
 
export class AiManager {
    protected static _instance = null;
    public static getInstance(): AiManager {
        if (!this._instance || this._instance == null) {
            this._instance = new AiManager();
		}
		return this._instance;
	}

    public static releaseInstance() {
        if (this._instance) {
            this._instance = null;
		}
	}

    private _paixingRuleMap: {[key: string]: PaiXing} = {}; //牌型规则
    private _paixingRuleNameMap: {[key: string]: PaiXing} = {}; //牌型规则
    private _paixingRuleList: PaiXing[] = []; //牌型规则列表
    private _paixingSortRuleMap: {[key: string]: PaiDian} = {}; //牌型比牌规则

    private _lastTips: GameAiCardInfo = null; //上一次提示
    private _tipsList: GameAiCardInfo[] = null; //提示列表
    private _tipsListIndex: number = 0; //提示列表索引

    private _sortState: SortStateType = SortStateType.SORT_STATE_510K; //排序状态

    /** 实例化 */
    constructor() {
        this.init();
    };
    
    init() {
        this.reset();

        for (let i = 0; i < CardConfig.length; i++) {
            let config = CardConfig[i];
            let typeRule = config.typeRule;
            if (!Utils.table_isEmpty(typeRule)) {
                let obj = this.createPaiXing(config);
                if (obj) {
                    this._paixingRuleMap[config.uniqueId] = obj;
                    this._paixingRuleNameMap[config.name] = obj;
                    this._paixingRuleList.push(obj);
                }
            } else {
                this.print("init 缺少牌型配置", config);
            }

            if (!Utils.table_isEmpty(config.sortRule)) {
                let sortRule = config.sortRule[0];
                if (!Utils.table_isEmpty(sortRule)) {
                    let obj = this.createPaiDian(config);
                    if (obj) {
                        this._paixingSortRuleMap[sortRule.id] = obj;
                    }
                }
            }
        }

        this._paixingRuleList.sort((a, b) => {
            return b.config.uniqueId - a.config.uniqueId;
        })

        this.print("init 牌型规则", this._paixingRuleList);

    }

    createPaiXing(config: PaiXingConfig): PaiXing {
        let id = config.typeRule.id;
        this.print("牌型对象创建", id);
        switch (id) {
            case "paixing_1566_1":
                return new PaiXing_1566_1(config);
            case "paixing_1567_1":
                return new PaiXing_1567_1(config);
            case "paixing_1570_2":
                return new PaiXing_1570_2(config);
            case "paixing_1568_1":
                return new PaiXing_1568_1(config);
            case "paixing_1569_1":
                return new PaiXing_1569_1(config);
            case "paixing_1574_1":
                return new PaiXing_1574_1(config);
            case "paixing_1575_1":
                return new PaiXing_1575_1(config);
            case "paixing_1578_1":
                return new PaiXing_1578_1(config);
            case "paixing_1579_1":
                return new PaiXing_1579_1(config);
            default:
                this.print("牌型对象创建失败", config);
                return new PaiXing_1578_1(config);
        }
    }

    createPaiDian(config: PaiXingConfig): PaiDian {
        let id = config.sortRule[0].id;
        this.print("牌点对象创建", id);
        switch (id) {
            case "PDK_paidiandaxiao_1579_1":
                return new PaiDian_1579_1(config);
            default:
                this.print("牌点对象创建失败", config);
                break;
        }
    }

    reset() {
        this.print("reset");
        this.resetTips();
        this._paixingRuleMap = {};
        this._paixingRuleNameMap = {};
        this._paixingRuleList = [];
        this._paixingSortRuleMap = {};
    }

    resetTips() {
        this.print("resetTips");
        this._lastTips = null;
        this._tipsList = null;
    }

    getTips(): GameAiCardInfo {
        if (this._tipsList) {
            this._tipsListIndex = (this._tipsListIndex + 1) % this._tipsList.length;
            return this._tipsList[this._tipsListIndex];
        } else {
            this._tipsListIndex = 0;
            this._tipsList = this.getCardTipsList();
            return this._tipsList[this._tipsListIndex];
        }  
    }

    getCardTipsList(): GameAiCardInfo[] {
        let tipsList: GameAiCardInfo[] = [];
        let lastOutCardInfo = GCache.Desk.getLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);
        
        // @test
        // lastOutCardInfo = null;
        let cards = PlayerMgr.getInstance().getMyPlayerInfo().cards;
        
        // @test
        // lastOutCardInfo.cards = [4,3,5, 20,19,21];
        // lastOutCardInfo.cardType = GJConstant.CARD_TYPE.DOUBLE_LINE;
        // cards = [36,36,52,52,34,34,50,66, 38];
        this.print("getCardTipsList cards", cards);
        let cardStack = Card.getCardStackFromBytes(cards);
        this.print("getCardTipsList cardList", cardStack);
        if (lastOutCardInfo) {

            this.print("getCardTipsList 从同牌型查找", cards);
            let targetCardInfo = {
                cardList: Card.getCardsFromBytes(lastOutCardInfo.cards),
            }
            let cardTypeObj = this.getCardRuleById(lastOutCardInfo.cardType);
            let checkData: GameAiCardCheckInfo = {
                cardInfo: targetCardInfo
            }
            cardTypeObj.check(checkData);
            let findData: GameAiCardFindInfo = {
                srcCardStack: cardStack,
                targetCardInfo: targetCardInfo,
                queue: 0,
            }

            // 将大组合的牌型先过滤掉
            let firstOutTypes = [18,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1];
            let tipsListReserve: GameAiCardInfo[] = [];
            let cardStackReserve = Card.getCardStackFromBytes(cards);
            let findDataReserve: GameAiCardFindInfo = {
                srcCardStack: cardStackReserve,
                targetCardInfo: targetCardInfo,
                queue: 0,
            }
            for (let i = 0; i < firstOutTypes.length; i++) {
                let cardType = firstOutTypes[i];
                let cardTypeObj2 = this.getCardRuleById(cardType);

                while (true) {
                    if (findDataReserve.srcCardStack.getCardList().length == 0) {
                        break;
                    }

                    // 双炸特殊处理
                    if(cardType == GJConstant.CARD_TYPE.DOUBLE_BOMB) {
                        // 匹配牌型不是双炸，并且大于牌型没有双炸，不进行查找
                        if(cardType != lastOutCardInfo.cardType && cardTypeObj.config.less.indexOf(cardType) == -1) {
                            break;
                        }
                    }

                    // 顺子特殊处理
                    if(cardType == GJConstant.CARD_TYPE.ONE_LINE) {
                        if(cardType != lastOutCardInfo.cardTyp) {
                            break;
                        }
                    }

                    if(cardType != lastOutCardInfo.cardType) {
                        findDataReserve.targetCardInfo = undefined;
                    }
                    else {
                        findDataReserve.targetCardInfo = targetCardInfo;
                    }
                    let findResult = cardTypeObj2.find(findDataReserve) //已经修改
                    if (findResult) {
                        // this.print("getCardsFirstTips 找到出的牌型", findResult);
                        if(lastOutCardInfo.cardType == cardType) {
                            tipsListReserve.push(findResult);
                        }
                        else {
                            let less = cardTypeObj.config.less;
                            if(less.indexOf(cardType) != -1) {
                                tipsListReserve.push(findResult);
                            }
                        }
                        let carsList = this.sortCardsNormalByInfo(findResult.cardList);
                        findDataReserve.srcCardStack.removeCards(carsList);
                    } else {
                        break;
                    }
                }

                if(cardType == lastOutCardInfo.cardType) {
                    break;
                }
            }

            this.sortTipList(tipsListReserve);

            // while (true) {
            //     if (findData.srcCardStack.getCardList().length == 0) {
            //         break;
            //     }
            //     // 从同牌型中去找
            //     let findResult = cardTypeObj.find(findData);
            //     if (findResult) {
            //         this.print("getCardTipsList 找到同牌型", findResult);
            //         tipsList.push(findResult);
            //         let carsList = this.sortCardsNormalByInfo(findResult.cardList);
            //         findData.srcCardStack.removeCards(carsList);
            //     } else {
            //         break;
            //     }
            // }

            // this.print("getCardTipsList 从能压的牌型查找", cards);

            // 从能压的牌中去找
            // let less = cardTypeObj.config.less;
            // for (let i = 0; i < less.length; i++) {
            //     let lessTypeObj = this.getCardRuleById(less[i]);
            //     let cardStack = Card.getCardStackFromBytes(cards);
            //     let findData: GameAiCardFindInfo = {
            //         srcCardStack: cardStack,
            //     }

            // 没有找到，可能是只有对和顺，找单张等情况 || 原类型为双炸
            if(tipsListReserve.length == 0 || lastOutCardInfo.cardType == GJConstant.CARD_TYPE.DOUBLE_BOMB) {
                while (true) {
                    if (findData.srcCardStack.getCardList().length == 0) {
                        break;
                    }
                    // 从同牌型中去找
                    let findResult = cardTypeObj.find(findData);
                    if (findResult) {
                        this.print("getCardTipsList 找到同牌型", findResult);
                        tipsList.push(findResult);
                        let carsList = this.sortCardsNormalByInfo(findResult.cardList);
                        findData.srcCardStack.removeCards(carsList);
                    } else {
                        break;
                    }
                }
                this.sortTipList(tipsList);
            }

            // 
            // }

            // 可压牌型包括双炸，单独查找
            let less = cardTypeObj.config.less;
            if(less.indexOf(GJConstant.CARD_TYPE.DOUBLE_BOMB) != -1) {
                let cardType = GJConstant.CARD_TYPE.DOUBLE_BOMB;
                let cardTypeObj = this.getCardRuleById(cardType);

                while (true) {
                    if (findData.srcCardStack.getCardList().length == 0) {
                        break;
                    }
                    let findResult = cardTypeObj.find(findData) //已经修改
                    if (findResult) {
                        this.print("getCardsFirstTips 找到出的牌型", findResult);
                        tipsList.push(findResult)
                        let carsList = this.sortCardsNormalByInfo(findResult.cardList);
                        findData.srcCardStack.removeCards(carsList);
                    } else {
                        break;
                    }
                }
            }

            tipsList = tipsListReserve.concat(tipsList);
        } else {
            let findData: GameAiCardFindInfo = {
                srcCardStack: cardStack,
            }
            
            for (let i = 18; i >= 1; --i) {
                let cardType = i;
                // 双炸不查找,顺子也不查找
                if(cardType == GJConstant.CARD_TYPE.DOUBLE_BOMB ||
                    cardType == GJConstant.CARD_TYPE.ONE_LINE) {
                    continue;
                }
                let cardTypeObj = this.getCardRuleById(cardType);

                while (true) {
                    if (findData.srcCardStack.getCardList().length == 0) {
                        break;
                    }
                    let findResult = cardTypeObj.find(findData) //已经修改
                    if (findResult) {
                        this.print("getCardsFirstTips 找到出的牌型", findResult);
                        tipsList.push(findResult)
                        let carsList = this.sortCardsNormalByInfo(findResult.cardList);
                        findData.srcCardStack.removeCards(carsList);
                    } else {
                        break;
                    }
                }
            }

            this.sortTipList(tipsList);
        }


        this.print("getCardTipsList tipsList", tipsList);

        return tipsList;
    }
    sortTipList(tipsList) {

        let obj = AiManager.getInstance().getCardRuleById(1);
        let byteToSize = obj.getByteToSize();
        
        tipsList.sort((a, b) => {
            if (a.cardType == b.cardType) {
                if (a.cardList.length == b.cardList.length) {
                    if (byteToSize[a.cardList[0].byte] == byteToSize[b.cardList[0].byte]) {
                        return a.cardList[0].color - b.cardList[0].color; // 花色小的放前面
                    } else {
                        return byteToSize[a.cardList[0].byte] - byteToSize[b.cardList[0].byte]; // 牌面小的放前面
                    }
                } else {
                    return a.cardList.length - b.cardList.length; // 牌数小的放前面
                }
            } else {
                return a.cardType - b.cardType; // 牌型小的放前面
            }
        })
        return tipsList;
    }

    getAllCardTypes(): PaiXing[] {
        return this._paixingRuleList;
    }

    getOutCardFlag(): boolean {
        this.print("getOutCardFlag");
        let lastOutCardInfo = GCache.Desk.getLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);
        if (lastOutCardInfo) {
            let cards = PlayerMgr.getInstance().getMyPlayerInfo().cards;
            let cardStack = Card.getCardStackFromBytes(cards);
            this.print("getOutCardFlag cardList", cardStack);

            let targetCardInfo = {
                cardList: Card.getCardsFromBytes(lastOutCardInfo.cards),
            }
            let cardTypeObj = this.getCardRuleById(lastOutCardInfo.cardType);
            let checkData: GameAiCardCheckInfo = {
                cardInfo: targetCardInfo
            }
            cardTypeObj.check(checkData);
            let findData: GameAiCardFindInfo = {
                srcCardStack: cardStack,
                targetCardInfo: targetCardInfo,
                queue: 0,
            }
            // 从同牌型中去找
            let findInfo = cardTypeObj.find(findData);
            if (findInfo && this.checkOutCard(findInfo)) {
                this.print("getOutCardFlag 找到同牌型", findInfo);
                return true;
            }

            // 从能压的牌中去找
            let less = cardTypeObj.config.less;
            for (let i = 0; i < less.length; i++) {
                let lessTypeObj = this.getCardRuleById(less[i]);
                let cardStack = Card.getCardStackFromBytes(cards);
                let findData: GameAiCardFindInfo = {
                    srcCardStack: cardStack,
                }
                let findInfo = lessTypeObj.find(findData) //已经修改
                if (findInfo && this.checkOutCard(findInfo)) {
                    this.print("getOutCardFlag 找到能压的牌型", findInfo);
                    return true;
                }
            }
        } else {
            this.print("getOutCardFlag 首次出牌")
            return true;
        }
        
        return false;
    }

    checkOutCard(cardInfo: GameAiCardInfo): [boolean, GameAiCardInfo] {
        this.print("出牌牌型校验", cardInfo);
        let outCardInfo: GameAiCardInfo = {
            opData: [],
            cardList: cardInfo.cardList,
            cardType: cardInfo.cardType,
        }
        outCardInfo.cardList.forEach((value, index, array) => {
            outCardInfo.opData.push(value.byte)
        })

        let data: GameAiCardCheckInfo = {
            cardInfo: outCardInfo
        }
        
        if (cardInfo.cardType) { // 跟牌
            this.print("出牌牌型校验 跟牌", cardInfo.cardType);
            let cardRule = this.getCardRuleById(cardInfo.cardType);
            if (cardRule) {
                if (!cardRule.check(data)) {
                    return [false, null];
                }
            } else {
                this.print("出牌牌型校验 缺少牌型配置", cardInfo.cardType);
            }
        } else if (!this.checkCardInfo(data)) { // 优先出牌
            return [false, null];
        }

        // checkCardInfo 里面会新增字段 cardType  cardByte
        if (!outCardInfo.cardType) {
            this.print("出牌牌型校验 匹配不到牌型");
            return [false, null];
        }

        this.print("出牌牌型校验 匹配牌型", outCardInfo.cardType);

        let lastOutCardInfo = GCache.Desk.getLastOpData(GJConstant.PlayCardOPCode.PLAY_OP_CALL);

        this.print("出牌牌型校验 lastOutCardInfo", lastOutCardInfo);
        if (lastOutCardInfo) {
            if (outCardInfo.cardType == lastOutCardInfo.cardType) {
                // if (lastOutCardInfo.cardByte == 0) {
                //     this.print("出牌牌型校验 1 匹配牌型", outCardInfo.cardType);
                //     return [true, outCardInfo];
                // }
                
                let compareData: GameAiCardCompareInfo = {
                    cardInfo: {
                        cardList: outCardInfo.cardList,
                        cardByte: outCardInfo.cardByte,
                    },
                    cardInfoTaget: {
                        cardList: Card.getCardsFromBytes(lastOutCardInfo.cards),
                        cardByte: lastOutCardInfo.cardByte,
                    }
                }
                let typeObj = this.getCardRuleById(lastOutCardInfo.cardType);
                if (typeObj.compare(compareData)) {
                    this.print("出牌牌型校验 2 匹配牌型", outCardInfo.cardType);
                    return [true, outCardInfo]
                } else {
                    return [false, null]
                }
            } else {
                let typeObjOut = this.getCardRuleById(lastOutCardInfo.cardType);
                if (typeObjOut.config.less.indexOf(outCardInfo.cardType) != -1) {
                    this.print("出牌牌型校验 3 匹配牌型", outCardInfo.cardType);
                    return [true, outCardInfo];
                }
            }
        } else {
            if (outCardInfo.cardType) {
                this.print("出牌牌型校验 4 匹配牌型", outCardInfo.cardType);
                return [true, outCardInfo];
            }
        }
        return [false, null];
    }

    checkCardInfo(data: GameAiCardCheckInfo): boolean {
        let cardInfo = data.cardInfo;
        if (cardInfo.cardType) { // 跟牌
            let cardRule = this.getCardRuleById(cardInfo.cardType);
            if (cardRule) {
                return cardRule.check(data)
            } else {
                return false;
            }
        }

        this.print("出牌牌型校验 判断所有牌型");
        for (let i = 0; i < this._paixingRuleList.length; i++) {
            let value = this._paixingRuleList[i];
            if (value.check(data)) {
                data.cardInfo.cardType = value.config.uniqueId;
                return true;
            }
        }
        return false;
    }

    /////////////////////////// 规则接口 //////////////////////////////////
    getCardRuleById(id: number): PaiXing {
        return this._paixingRuleMap[id];
    }

    getCardRuleByName(name: string): PaiXing {
        return this._paixingRuleNameMap[name];
    }

    getCardSortRuleById(id: string): PaiDian {
        if (this._paixingSortRuleMap[id]) {
            return this._paixingSortRuleMap[id];
        }
    }

    getLogicValue(data: GameAiCardSortLogicInfo): {[key: string]: number} {
        let sortRule = data.rule;
        if (!Utils.table_isEmpty(sortRule)) {
            for (let i = 0; i < sortRule.length; i++) {
                let cardSortRule = this.getCardSortRuleById(sortRule[i]?.id);
                if (cardSortRule) {
                    let info: GameAiCardSortInfo = {
                        args: sortRule[i]?.args,
                    }
                    return cardSortRule.main(info);
                } else {
                    this.print("getLogicValue 缺少牌型配置", sortRule[i]);
                    EventManager.dispatch(GJEvent.SYS_TOAST_TIP, { content: `缺少牌型配置` });
                }
            }
        }
        return null;
    }

    // 是否是癞子
    isLaizi(card: GameAiCard): boolean {
        return false; // 这里暂时不做癞子判断
    }

    // 牌组里是否有癞子
    hasLaizi(cards: GameAiCard[]): boolean {
        for (let i = 0; i < cards.length; i++) {
            if (this.isLaizi(cards[i])) {
                return true;
            }
        }
        return false;
    }

    // 是否是指定牌的癞子
    isTargetLaizi(card: GameAiCard, targetCard: GameAiCard): boolean {
        return false;
    }

    getLaiziOriginalCard(card: GameAiCard) {
        if (!this.isLaizi(card)) {
            return card;
        } else if (card.flag > 0 && card.flag < 0x4f) {
            let [v, c, f] = Card.getCardAttrFromByte(card.flag);
            let item: GameAiCard = {
                byte: card.flag,
                value: v,
                color: c,
                flag: f,
            }
            return item;
        } else {
            return card;
        }
    }

    getLaiZiList(cards: GameAiCard[]): GameAiCard[] {
        let laiZiList = [];
        cards.forEach((value, index, array) => {
            if (this.isLaizi(value)) {
                laiZiList.push(value);
            }
        });
        return laiZiList;
    }
    
    // 解析 对子>单牌 这种参数
    // return {cardRule1, cardRule2}  顺序和 >(分隔符) 无关
    getCardRuleByNameSplit(str: string, sep: string): PaiXing[] {
        let allName = str.split(sep);
        let allCardRule = [];
        allName.forEach((value, index, array) => {
            let cardRule = this.getCardRuleByName(value);
            allCardRule.push(cardRule);
        });
        return allCardRule;
    }

    ////////////////////////// 排序接口 ///////////////////////////
    setSortState(value: SortStateType) {
        this._sortState = value;
    }

    getSortState(): SortStateType {
        return this._sortState
    }

    sortCards(handCardByte: number[]): [number[], number] {
        if (this._sortState == SortStateType.SORT_STATE_510K) {
            return this.sortCards_510k(handCardByte)
        } else {
            return [this.sortCardsNormal(handCardByte), 0];
        }
    }

    sortCardsNormal(handCardByte: number[]): number[] {
        if (Utils.table_isEmpty(handCardByte)) {
            return handCardByte;
        }
        
        let obj = AiManager.getInstance().getCardRuleById(1);
        let byteToSize = obj.getByteToSize();
        handCardByte.sort(function (a, b) {
            let cardA = Card.getCardsFromByte(a);
			let cardB = Card.getCardsFromByte(b);
            if (byteToSize[cardA.byte] == byteToSize[cardB.byte]) {
                return cardB.color - cardA.color;
            } else {
                return byteToSize[cardB.byte] - byteToSize[cardA.byte];
            }
        });
        return handCardByte;
    }
    
    sortCardsNormalByInfo(handCard: GameAiCard[]): GameAiCard[] {
        if (handCard == null || handCard?.length == 0) {
            return handCard;
        }

        let obj = AiManager.getInstance().getCardRuleById(1);
        let byteToSize = obj.getByteToSize();
        handCard.sort(function (a, b) {
            if (byteToSize[a.byte] == byteToSize[b.byte]) {
                return b.color - a.color;
            } else {
                return byteToSize[b.byte] - byteToSize[a.byte];
            }
        });
        return handCard;
    }

    sortCards_510k(handCardByte: number[]): [number[], number] {
        if (handCardByte == null || handCardByte?.length == 0) {
            return [handCardByte, 0];
        }

        let handCardStack = Card.getCardStackFromBytes(handCardByte);
        let cardTypes510K = [18, 17, 16, 15, 12];

        let num510k = 0;
        
        let findData: GameAiCardFindInfo = {
            srcCardStack: handCardStack
        }
        let cardList510K: number[] = [];

        let findCardType = function(cardType: number, findData: GameAiCardFindInfo) {
            let cardTypeObj = AiManager.getInstance().getCardRuleById(cardType);
            while (true) {
                if (findData.srcCardStack.getCardList().length == 0) {
                    break;
                }
                let resultData = cardTypeObj.find(findData);
                if (resultData) {
                    num510k += 1;
                    findData.srcCardStack.removeCards(resultData.cardList);
                    resultData.cardList.forEach(card => {
                        cardList510K.push(card.byte);
                    })
                } else {
                    break;
                }
            }
        }

        for (let i = 0; i < cardTypes510K.length; i++) {
            let type = cardTypes510K[i];
            let typeObj = AiManager.getInstance().getCardRuleById(type);
            findCardType(typeObj.config.uniqueId, findData)
        }

        this.print("牌型查找 cardList510K", cardList510K);

        let leftCardList = findData.srcCardStack.getOrigCardBytes();
        
        leftCardList = this.sortCardsNormal(leftCardList);

        leftCardList = cardList510K.concat(leftCardList);

        return [leftCardList, num510k];
    }

    print(...args: any[]) {
		Logger.logView(5, args);
	}

    getCardByteByOutCardInfo(outCardInfo: inf_OutCardInfo) {
        let info: GameAiCardInfo = {
            opData: outCardInfo.cards,
            cardList: Card.getCardsFromBytes(outCardInfo.cards),
            cardType: outCardInfo.cardType,
        }

        let data: GameAiCardCheckInfo = {
            cardInfo: info
        }
        let cardRule = this.getCardRuleById(outCardInfo.cardType);
        if (cardRule) {
            cardRule.check(data);
            outCardInfo.cardByte = data.cardInfo.cardByte;
        }
    }
}