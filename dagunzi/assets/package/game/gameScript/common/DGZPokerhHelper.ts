/**
 * Name = DGZPokerhHelper
 * URL = db://assets/package/game/common/DGZPokerhHelper.ts
 * Time = Tue May 31 2022 12:23:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * POKER扩展帮助类
 */

import { Utils } from "../../../../utils/Utils";
import { DGZConstant } from "./DGZConstant";

export class DGZPokerhHelper {
	static CardMap = {
		//方块
		[0x01]: [DGZConstant.CardColor.RedBlock, 1],
		[0x02]: [DGZConstant.CardColor.RedBlock, 2],
		[0x03]: [DGZConstant.CardColor.RedBlock, 3],
		[0x04]: [DGZConstant.CardColor.RedBlock, 4],
		[0x05]: [DGZConstant.CardColor.RedBlock, 5],
		[0x06]: [DGZConstant.CardColor.RedBlock, 6],
		[0x07]: [DGZConstant.CardColor.RedBlock, 7],
		[0x08]: [DGZConstant.CardColor.RedBlock, 8],
		[0x09]: [DGZConstant.CardColor.RedBlock, 9],
		[0x0a]: [DGZConstant.CardColor.RedBlock, 10],
		[0x0b]: [DGZConstant.CardColor.RedBlock, 11],
		[0x0c]: [DGZConstant.CardColor.RedBlock, 12],
		[0x0d]: [DGZConstant.CardColor.RedBlock, 13],
		//梅花
		[0x11]: [DGZConstant.CardColor.BlackFlower, 1],
		[0x12]: [DGZConstant.CardColor.BlackFlower, 2],
		[0x13]: [DGZConstant.CardColor.BlackFlower, 3],
		[0x14]: [DGZConstant.CardColor.BlackFlower, 4],
		[0x15]: [DGZConstant.CardColor.BlackFlower, 5],
		[0x16]: [DGZConstant.CardColor.BlackFlower, 6],
		[0x17]: [DGZConstant.CardColor.BlackFlower, 7],
		[0x18]: [DGZConstant.CardColor.BlackFlower, 8],
		[0x19]: [DGZConstant.CardColor.BlackFlower, 9],
		[0x1a]: [DGZConstant.CardColor.BlackFlower, 10],
		[0x1b]: [DGZConstant.CardColor.BlackFlower, 11],
		[0x1c]: [DGZConstant.CardColor.BlackFlower, 12],
		[0x1d]: [DGZConstant.CardColor.BlackFlower, 13],
		//红桃
		[0x21]: [DGZConstant.CardColor.RedHeart, 1],
		[0x22]: [DGZConstant.CardColor.RedHeart, 2],
		[0x23]: [DGZConstant.CardColor.RedHeart, 3],
		[0x24]: [DGZConstant.CardColor.RedHeart, 4],
		[0x25]: [DGZConstant.CardColor.RedHeart, 5],
		[0x26]: [DGZConstant.CardColor.RedHeart, 6],
		[0x27]: [DGZConstant.CardColor.RedHeart, 7],
		[0x28]: [DGZConstant.CardColor.RedHeart, 8],
		[0x29]: [DGZConstant.CardColor.RedHeart, 9],
		[0x2a]: [DGZConstant.CardColor.RedHeart, 10],
		[0x2b]: [DGZConstant.CardColor.RedHeart, 11],
		[0x2c]: [DGZConstant.CardColor.RedHeart, 12],
		[0x2d]: [DGZConstant.CardColor.RedHeart, 13],

		//黑桃
		[0x31]: [DGZConstant.CardColor.BlackHeart, 1],
		[0x32]: [DGZConstant.CardColor.BlackHeart, 2],
		[0x33]: [DGZConstant.CardColor.BlackHeart, 3],
		[0x34]: [DGZConstant.CardColor.BlackHeart, 4],
		[0x35]: [DGZConstant.CardColor.BlackHeart, 5],
		[0x36]: [DGZConstant.CardColor.BlackHeart, 6],
		[0x37]: [DGZConstant.CardColor.BlackHeart, 7],
		[0x38]: [DGZConstant.CardColor.BlackHeart, 8],
		[0x39]: [DGZConstant.CardColor.BlackHeart, 9],
		[0x3a]: [DGZConstant.CardColor.BlackHeart, 10],
		[0x3b]: [DGZConstant.CardColor.BlackHeart, 11],
		[0x3c]: [DGZConstant.CardColor.BlackHeart, 12],
		[0x3d]: [DGZConstant.CardColor.BlackHeart, 13],
		//王
		[0x41]: [DGZConstant.CardColor.JokerKing, 1],//小
		[0x42]: [DGZConstant.CardColor.JokerKing, 2],//大
	}

	/**
	 * server key to 本地 key
	 * @param key 
	 * @returns 数组 [0]=花色  [1]=值
	 */
	static key2Local = function (key) {
		key = Utils.number_valueOf(key, null);
		if (key == null) {
			return [0, 0];
		}
		return DGZPokerhHelper.CardMap[key] || [0, 0];

	}
	/**
	 * 本地key to server key
	 * @param colorKey  花色
	 * @param cardKey 牌值
	 * @returns 二进制值
	 */
	static key2Server = function (colorKey, cardKey): any | null {
		colorKey = Utils.number_valueOf(colorKey, null)
		cardKey = Utils.number_valueOf(cardKey, null)
		let base = 0;
		if (colorKey != null && cardKey != null) {
			switch (colorKey) {
				case DGZConstant.CardColor.RedBlock:   //方块 红 
					base = 0x00;
					break;
				case DGZConstant.CardColor.BlackFlower:   //梅花 黑
					base = 0x10;
					break;
				case DGZConstant.CardColor.RedHeart:   //红桃 红
					base = 0x20;
					break;
				case DGZConstant.CardColor.BlackHeart:   //黑桃 黑
					base = 0x30;
					break;
				case DGZConstant.CardColor.JokerKing:   //大小王
					base = 0x40;
					break;
				default:
					break;
			}
			switch (cardKey) {
				case 10:
					base = base + 0x0a;
					break;
				case 11:
					base = base + 0x0b;
					break;
				case 12:
					base = base + 0x0c;
					break;
				case 13:
					base = base + 0x0d;
					break;
				default:
					base = base + cardKey;
					break;
			}
			return base
		}
		return null
	}
	/**
	 * 本地牌集合转换成二进制牌集合
	 * @param cardsLocalMap 
	 */
	static keyLocalMap2ServerMap = function (cardsLocalMap = null) {
		if (cardsLocalMap == null || cardsLocalMap == undefined) {
			return null
		}
		let serverKeyMap = []
		for (let index = 0; index < cardsLocalMap.length; index++) {
			let localCard = cardsLocalMap[index];
			if (localCard && localCard?.length == 2) {
				let serverKey = DGZPokerhHelper.key2Server(localCard[0], localCard[1])
				if (serverKey != null) {
					serverKeyMap.push(serverKey)
				}
			}

		}
		return serverKeyMap
	}
	/**
	 * 对牌进行排序
	 * @param cardsMap 要排序的牌 demo：[[5,1],[5,2],...]
	 * @param mainColor 主花色 1:方块 2:梅花 3:红桃 4:黑桃 详见 CardColor 定义
	 * @param levelCard 级别
	 * @returns {
	 * 		"SortCards": [] 排序后的牌 按照主牌（JOKER->级牌(主花色->普通级)->2->主花色）->副牌(从大到小 花色按照黑红梅方) ,    
	 * 		"JokerKingNum": jokerKingNum, 大小王数量
	 *      "LevelMainNum": levelMainNum 级牌中各花色的牌队列
	 * 		}
	 * }
	 */
	static SortCards = function (cardsMap, mainColor: number, levelCard: Number) {
		//大小王数量
		let jokerKingNum = {
			"Little": 0,
			"Big": 0
		};
		//单个花色的主牌数量
		let levelMainNum = {
			/** 黑桃 */
			[DGZConstant.CardColor.BlackHeart]: 0,
			/** 红桃 */
			[DGZConstant.CardColor.RedHeart]: 0,
			/** 梅花 */
			[DGZConstant.CardColor.BlackFlower]: 0,
			/** 方块 */
			[DGZConstant.CardColor.RedBlock]: 0,
		};
		if (cardsMap == null || cardsMap?.length == 0) {
			return { "SortCards": cardsMap, "JokerKingNum": jokerKingNum, "LevelMainNum": levelMainNum };
		}
		let cardByColorMap = {};
		let jokerMap = [];  //大小王集合
		let commonZhuMap = []; //通用主牌集合 （2）
		let levelZhuMap = [];  //级牌集合
		let colorZhuMap = [];  //主花色牌集合
		for (let index = 0; index < cardsMap.length; index++) {
			let card = cardsMap[index];
			if (card && card?.length == 2) {
				let color = card[0];
				let value = card[1];
				if (color == DGZConstant.CardColor.JokerKing) {
					jokerMap.push(card)
					if (value == 1) {
						jokerKingNum.Little = jokerKingNum.Little + 1
					} else {
						jokerKingNum.Big = jokerKingNum.Big + 1
					}
				} else {
					if (value == 2) {
						commonZhuMap.push(card)
					} else if (value == levelCard) {
						levelZhuMap.push(card)
						levelMainNum[color] = levelMainNum[color] + 1
					} else if (color == mainColor) {
						colorZhuMap.push(card)
					} else {
						if (cardByColorMap[color] == null || cardByColorMap[color] == undefined) {
							cardByColorMap[color] = []
						}
						cardByColorMap[color].push(card)
					}

				}
			}

		}
		//从大到小排序 1：(false)不用换位置 -1:(true)要交换位置
		let sortMaxToMinFunc = (a, b) => {
			let color1 = a[0];
			let value1 = a[1];
			let color2 = b[0];
			let value2 = b[1];
			//有王出现
			if (color1 == DGZConstant.CardColor.JokerKing && color1 == color2) {
				return value2 - value1

			} else if (color1 != DGZConstant.CardColor.JokerKing && color2 == DGZConstant.CardColor.JokerKing) {
				//不改变位置
				return -1
			} else if (color1 == DGZConstant.CardColor.JokerKing && color2 != DGZConstant.CardColor.JokerKing) {
				return 1
			}
			//有2出现
			if (value1 == 2 && value2 == 2) {
				if (color1 == mainColor && color2 != mainColor) {
					return -1
				} else if (color1 != mainColor && color2 == mainColor) {
					return 1
				}
				if (color1 > color2) {
					return -1
				} else {
					return 1
				}
			}
			//级牌出现
			if (value1 == levelCard && value2 == levelCard) {
				if (color1 == mainColor && color2 != mainColor) {
					return -1
				} else if (color1 != mainColor && color2 == mainColor) {
					return 1
				}
				if (color1 > color2) {
					return -1
				} else {
					return 1
				}
			}
			//有主花色牌出现
			if (color1 == mainColor && color2 == mainColor) {
				if (value1 == 1) {
					value1 = 14
				}
				if (value2 == 1) {
					value2 = 14
				}
				return value2 - value1

			} else if (color1 != mainColor && color2 == mainColor) {
				return -1
			} else if (color1 == mainColor && color2 != mainColor) {
				return 1
			}
			//副牌
			if (value1 == 1) {
				value1 = 14
			}
			if (value2 == 1) {
				value2 = 14
			}
			if (color1 == color2) {
				return value2 - value1
			} else {
				return color2 - color1
			}

		}

		jokerMap.sort(sortMaxToMinFunc);
		commonZhuMap.sort(sortMaxToMinFunc);
		levelZhuMap.sort(sortMaxToMinFunc);
		colorZhuMap.sort(sortMaxToMinFunc);

		for (let color in cardByColorMap) {
			if (Object.prototype.hasOwnProperty.call(cardByColorMap, color)) {
				let colorCards = cardByColorMap[color];
				colorCards.sort(sortMaxToMinFunc);
			}
		}

		let cardNewMap = [];
		//大小王
		jokerMap.forEach((card, index) => {
			cardNewMap.push(card)
		})
		//主级牌
		levelZhuMap.forEach((card, index) => {
			cardNewMap.push(card)
		})
		//2
		commonZhuMap.forEach((card, index) => {
			cardNewMap.push(card)
		})
		//主花色
		colorZhuMap.forEach((card, index) => {
			cardNewMap.push(card)
		})
		//副牌
		//花色从到小的排列
		let colorMaxToMinList = [
			DGZConstant.CardColor.BlackHeart,
			DGZConstant.CardColor.RedHeart,
			DGZConstant.CardColor.BlackFlower,
			DGZConstant.CardColor.RedBlock,
		]
		if (mainColor != null && mainColor != undefined) {
			for (let index = 0; index < colorMaxToMinList.length; index++) {
				let color = colorMaxToMinList[index];
				color = mainColor + color;
				color = (color > colorMaxToMinList[0] ? color - colorMaxToMinList[0] : color);

				if (cardByColorMap[color] != null && cardByColorMap[color] != undefined) {
					cardByColorMap[color].forEach((card, index) => {
						cardNewMap.push(card)
					})
				}
			}
		} else {
			for (let index = 0; index < colorMaxToMinList.length; index++) {
				let color = colorMaxToMinList[index];
				if (cardByColorMap[color] != null && cardByColorMap[color] != undefined) {
					cardByColorMap[color].forEach((card, index) => {
						cardNewMap.push(card)
					})
				}
			}
		}
		// console.log("***********大小王****************")
		// Utils.dump(jokerMap)
		// console.log("***********主级牌****************")
		// Utils.dump(levelZhuMap)
		// console.log("***********2****************")
		// Utils.dump(commonZhuMap)
		// console.log("***********主花色****************")
		// Utils.dump(colorZhuMap)

		// console.log("***********结果****************")
		// Utils.dump(cardNewMap)
		return { "SortCards": cardNewMap, "JokerKingNum": jokerKingNum, "LevelMainNum": levelMainNum };
	}
	/**
	 * 检查要出的牌是否合规
	 * @param selfOutCards 即将要出的牌[[花色，牌值],...]
	 * @param handCardArray 手牌数组[[花色，牌值],...]
	 * @param firstCards 首家出的牌[[花色，牌值],...]
	 * @param mainColor 主花色 number
	 * @param cardLevel 当前牌级 number
	 * @param isStrong 是否是死棒规则
	 * @returns boolean true:合规 false:不合规
	 */
	static CheckOutCard = function (selfOutCards, handCardArray, firstCards, mainColor, cardLevel, isStrong = false): boolean {
		firstCards = Utils.nullToDefault(firstCards, null)
		selfOutCards = Utils.nullToDefault(selfOutCards, null)
		if (selfOutCards == null) {
			return false
		}
		if (firstCards == null || firstCards?.length == 0) {
			return DGZPokerhHelper.isAllSame(selfOutCards)
		}
		if (selfOutCards.length != firstCards.length) {
			return false;
		}
		let firstCard = firstCards[0];
		//第一手出的是主牌
		if (DGZPokerhHelper.isCommonZhu(firstCard) || firstCard[0] == mainColor || firstCard[1] == cardLevel) {
			// 第一手出的是主牌
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (DGZPokerhHelper.isCommonZhu(handCard) || handCard[0] == mainColor || handCard[1] == cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return DGZPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return DGZPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		} else {
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (DGZPokerhHelper.isCommonZhu(handCard) == false && handCard[0] == firstCard[0] && handCard[0] != mainColor && handCard[1] != cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return DGZPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return DGZPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		}
		return true;

	}
	/**
	 * 是否是特殊的合法牌
	 * @param outCards 要出的牌
	 * @param handCards 手牌
	 */
	static isCardLegalOfSpecial(outCards, handCards): boolean {
		outCards = Utils.nullToDefault(outCards, [])
		handCards = Utils.nullToDefault(handCards, [])

		if (handCards.length >= outCards.length) {
			let needOutCardCount = outCards.length;
			if (needOutCardCount == 1) {
				return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards)
			}
			let toServerCards = {};
			for (let i = 0; i < handCards.length; i++) {
				let serverKey = DGZPokerhHelper.key2Server(handCards[i][0], handCards[i][1]);
				if (Utils.isNull(toServerCards[serverKey])) {
					toServerCards[serverKey] = 0;
				}
				toServerCards[serverKey] = toServerCards[serverKey] + 1;
			}
			let legalCards = {};

			if (needOutCardCount == 3) {
				for (let serverKey in toServerCards) {
					if (Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
						if (toServerCards[serverKey] == needOutCardCount) {
							legalCards[serverKey] = toServerCards[serverKey];
						}
					}
				}
				if (Utils.table_isEmpty(legalCards)) {
					for (let serverKey in toServerCards) {
						if (Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
							if (toServerCards[serverKey] == needOutCardCount - 1) {
								legalCards[serverKey] = toServerCards[serverKey];
							}
						}
					}
					if (Utils.table_isEmpty(legalCards)) {
						return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards)
					}
					let isLegal = false;
					for (let serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
							let count = 0;
							for (let i = 0; i < outCards.length; i++) {
								if (outCards[i][0] == serverCardMap[0] && outCards[i][1] == serverCardMap[1]) {
									count = count + 1
									if (count >= 2) {
										isLegal = true;
										break;
									}
								}
							}
						}
					}
					if (isLegal == true) {
						return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				} else {
					let outCard = outCards[0] || [];
					let res = false
					for (const serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
							if (serverCardMap[0] == outCard[0] && serverCardMap[1] == outCard[1] && DGZPokerhHelper.isAllSame(outCards)) {
								res = true;
							}
						}
					}
					return res;
				}
			} else if (needOutCardCount == 2) {
				for (let serverKey in toServerCards) {
					if (Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
						if (toServerCards[serverKey] == needOutCardCount) {
							legalCards[serverKey] = toServerCards[serverKey];
						}
					}
				}
				if (Utils.table_isEmpty(legalCards)) {
					return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				}
				let isLegal = false;
				for (let serverKey in legalCards) {
					if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
						let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
						let count = 0;
						for (let i = 0; i < outCards.length; i++) {
							if (outCards[i][0] == serverCardMap[0] && outCards[i][1] == serverCardMap[1]) {
								count = count + 1
								if (count >= 2) {
									isLegal = true;
									break;
								}
							}
						}
					}
				}
				if (isLegal == true) {
					return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				} else {
					legalCards = {};
					for (let serverKey in toServerCards) {
						if (Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
							if (toServerCards[serverKey] == 3) {
								legalCards[serverKey] = toServerCards[serverKey];
							}
						}
					}
					for (let serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
							let count = 0;
							for (let i = 0; i < outCards.length; i++) {
								if (outCards[i][0] == serverCardMap[0] && outCards[i][1] == serverCardMap[1]) {
									count = count + 1
									if (count >= 2) {
										isLegal = true;
										break;
									}
								}
							}
						}
					}
					if (isLegal == true) {
						return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				}
			}
		} else {
			return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
		}
		return true;
	}
	/**
	 * 是否是普通的合法牌
	 * @param outCards 要出的牌
	 * @param handCards 手牌
	 */
	static isCardLegalOfNormal(outCards, handCards): boolean {
		outCards = Utils.nullToDefault(outCards, [])
		handCards = Utils.nullToDefault(outCards, [])
		if (handCards.length >= outCards.length) {
			let sign_table = {};
			for (let i = 0; i < outCards.length; i++) {
				let sign = true;
				for (let m = 0; m < handCards.length; m++) {
					if (handCards[m][0] == outCards[i][0] && handCards[m][1] == outCards[i][1]) {
						if (sign_table[m] != true) {
							sign_table[m] = true;
							sign = false;
							break;
						}
					}
				}
				if (sign) {
					return false;
				}
			}
		} else {
			let sign_table = {};
			for (let i = 0; i < handCards.length; i++) { //只要出的牌中包含所有的主牌，其他牌就不关心了
				let sign = true;
				for (let m = 0; m < outCards.length; m++) {
					if (handCards[i][0] == outCards[m][0] && handCards[i][1] == outCards[m][1]) {
						if (sign_table[m] != true) {
							sign_table[m] = true;
							sign = false;
							break;
						}
					}
				}
				if (sign) {
					return false;
				}
			}
		}
		return true;
	}

	/**
	 * 是否是通用主牌(大小王、2)
	 * @param cardsMap 要判断的牌 [[花色，牌值],...]
	 * @returns boolean
	 */
	static isCommonZhu(cardsMap): boolean {
		cardsMap = Utils.nullToDefault(cardsMap, [])
		if (cardsMap.length == 0) {
			return false
		}
		let color = cardsMap[0];
		let key = cardsMap[1];
		if (color == DGZConstant.CardColor.JokerKing) {
			return true;
		}
		if (key == 2) {
			return true;
		}
		return false;
	}
	/**
	 * 是否是一样的牌(牌值和花色都一样)
	 * @param cardsMap 要判断的牌 [[花色，牌值],...]
	 * @returns boolean
	 */
	static isAllSame(cardsMap): boolean {
		cardsMap = Utils.nullToDefault(cardsMap, [])
		if (cardsMap.length == 0) {
			return true
		}
		for (let i = 0; i < cardsMap.length - 1; i++) {
			let card_1 = cardsMap[i];
			let card_2 = cardsMap[i + 1];
			if (this.key2Server(card_1[0], card_1[1]) != this.key2Server(card_2[0], card_2[1])) {
				return false;
			}
		}
		return true;
	}

	/**
	 * 提示出牌
	 * @param handerCardsMap 手牌
	 * @param firstOutCardMap 首轮出的牌
	 * @param mainColor 主花色
	 * @param levelCard 级牌
	 */
	static tipsPoker(handerCardsMap, firstOutCardMap, mainColor: number, levelCard: number) {
		let promptMaps = DGZPokerhHelper.getPromptValues(handerCardsMap, firstOutCardMap, mainColor, levelCard);
		return promptMaps;
	}
	/**
	 * 获取提示的牌值
	 * @param handCardMap 手牌
	 * @param firstCards 首轮出的牌
	 * @param zhuColor 主花色
	 * @param cardLevel 级牌
	 * @returns 
	 */
	static getPromptValues(handCardMap, firstCards, zhuColor: number, cardLevel: number): [] {
		console.log("************getPromptValues*************");
		console.log(`手牌:${handCardMap.length} 张 `, handCardMap);
		console.log(`首轮出牌:${firstCards.length} 张 `, firstCards);
		console.log(`主花色:${zhuColor} `);
		console.log(`级牌:${cardLevel} `);

		let promptMaps: any = [];

		console.log("是否位空：", firstCards, Utils.table_isEmpty(firstCards));
		if (Utils.table_isEmpty(firstCards)) {
			promptMaps = DGZPokerhHelper.getSelfFirstOutCardMap(handCardMap, 3, zhuColor, cardLevel);
			if (Utils.table_isEmpty(promptMaps)) {
				console.log("没有滚子 出对子")
				promptMaps = DGZPokerhHelper.getSelfFirstOutCardMap(handCardMap, 2, zhuColor, cardLevel);
				if (Utils.table_isEmpty(promptMaps)) {
					console.log("没有2 出单张")
					promptMaps = DGZPokerhHelper.getSelfFirstOutCardMap(handCardMap, 1, zhuColor, cardLevel);
				}
			}
		} else {
			let card = firstCards[0];
			if (Utils.table_isEmpty(card) || DGZPokerhHelper.isLocalPokerLegal(card[0], card[1]) == false) {
				return promptMaps;
			}
			let [legalHandCardMap, residueHandCardMap] = DGZPokerhHelper.handCardMapClassify(handCardMap, card, zhuColor, cardLevel);

			let count = firstCards.length;
			if (count > legalHandCardMap.length) {
				if (legalHandCardMap.length == 0) {
					promptMaps = DGZPokerhHelper.getZhuCardMapByCount(handCardMap, count, zhuColor, cardLevel);

					if (Utils.table_isEmpty(promptMaps)) {
						let temp = [];
						for (let index = residueHandCardMap.length - 1; index >= 0; index--) {
							let cardMap = residueHandCardMap[index];
							if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
								temp.push(cardMap);
								if (temp.length == count) {
									break;
								}
							}
						}
						promptMaps.push(temp);
					}
				} else {
					let temp = [];
					for (let key in legalHandCardMap) {
						if (Object.prototype.hasOwnProperty.call(legalHandCardMap, key)) {
							temp.push(legalHandCardMap[key]);
						}
					}
					if (temp.length < count) {
						for (let index = residueHandCardMap.length - 1; index >= 0; index--) {
							let cardMap = residueHandCardMap[index];
							if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
								temp.push(cardMap);
								if (temp.length == count) {
									break;
								}
							}
						}
						promptMaps.push(temp);
					}
				}
			} else {
				promptMaps = DGZPokerhHelper.getFollowOutCardMap(legalHandCardMap, count, zhuColor, cardLevel);
				if (Utils.table_isEmpty(promptMaps)) {
					if (count == 3) {
						let temps2Card = DGZPokerhHelper.getFollowOutCardMap(legalHandCardMap, 2, zhuColor, cardLevel);
						if (Utils.table_isEmpty(temps2Card)) {
							let temp = [];
							for (let i = legalHandCardMap.length - 1; i >= 0; i--) {
								let cardMap = legalHandCardMap[i];
								if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
									temp.push(cardMap);
									if (temp.length == count) {
										break;
									}
								}
							}
							promptMaps.push(temp);
						} else {
							let temp = temps2Card[temps2Card.length - 1];
							let temps1Card = DGZPokerhHelper.getFollowOutCardMap(legalHandCardMap, 1, zhuColor, cardLevel);
							if (Utils.table_isEmpty(temps1Card)) {
								for (let i = legalHandCardMap.length - 1; i >= 0; i--) {
									let cardMap = legalHandCardMap[i];
									if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
										let canAdd = true;
										for (let m = 0; m < temp.length; m++) {
											let v = temp[m];
											if (v[0] == cardMap[0] && v[1] == cardMap[1]) {
												canAdd = true;
												break;
											};
										};
										if (canAdd) {
											temp.push(cardMap);
											break;
										};
									}
								}
							} else {
								let __temp = temps1Card[temps1Card.length - 1];
								for (const key in __temp) {
									if (Object.prototype.hasOwnProperty.call(__temp, key)) {
										temp.push(__temp[key]);
									}
								}
							}
							promptMaps.push(temp);
						}
					} else {//不为滚子
						let temp = [];
						for (let i = legalHandCardMap.length - 1; i >= 0; i--) {
							let cardMap = legalHandCardMap[i];
							if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
								temp.push(cardMap);
								if (temp.length == count) {
									break;
								}
							}
						}
						promptMaps.push(temp);
					};
				}
			}
		}
		console.log("**********************getPromptValues***************************");
		console.log("结果:", promptMaps);
		return promptMaps;
	}
	/**
	 * 获取自己第一手出的牌
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getSelfFirstOutCardMap = function (handCardMap, count: number, zhuColor: number, cardLevel: number) {
		let countHandsData = DGZPokerhHelper.getHandCardMapByCount(handCardMap, count, zhuColor, cardLevel);

		let jokerMap = countHandsData["jokerMap"];
		let commonZhuMap = countHandsData["commonZhuMap"];
		let levelZhuMap = countHandsData["levelZhuMap"];
		let colorZhuMap = countHandsData["colorZhuMap"];
		let cardByColorMap = countHandsData["cardByColorMap"];

		let addElement = function (tb, cloneMap, _count) {
			tb = Utils.nullToDefault(tb, [])
			for (let i = 0; i < _count; i++) {
				let newTab = [].concat(cloneMap);
				tb.push(newTab);
			}
			return tb;
		}

		let colorCardMap = [];
		for (let color in cardByColorMap) {
			if (Object.prototype.hasOwnProperty.call(cardByColorMap, color)) {
				for (let index in cardByColorMap[color]) {
					if (Object.prototype.hasOwnProperty.call(cardByColorMap[color], index)) {
						colorCardMap.push(cardByColorMap[color][index]);//serverkey
					}
				}
			}
		}
		colorCardMap.sort((a, b) => {
			let a_map = DGZPokerhHelper.key2Local(a);
			let b_map = DGZPokerhHelper.key2Local(b);
			if (DGZPokerhHelper.isLocalPokerLegal(a_map[0], a_map[1]) && DGZPokerhHelper.isLocalPokerLegal(b_map[0], b_map[1])) {
				if (a_map[1] == 1 && b_map[1] == 1) {
					return b_map[0] - a_map[0];
				} else if (a_map[1] != 1 && b_map[1] == 1) {
					return -1;
				} else if (a_map[1] == 1 && b_map[1] != 1) {
					return 1;
				}
				if (a_map[1] == b_map[1]) {
					return b_map[0] - a_map[0];
				}
				return b_map[1] - a_map[1];;
			}
		})
		let cardMap = [];
		for (let index = 0; index < colorCardMap.length; index++) {
			let key = colorCardMap[index];
			let map = DGZPokerhHelper.key2Local(key);
			if (DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
				let temp = [];
				temp = addElement(temp, map, count);
				cardMap.push(temp);
			}
		}
		let traverse = { colorZhuMap, commonZhuMap, levelZhuMap, jokerMap };

		for (let key in traverse) {
			if (Object.prototype.hasOwnProperty.call(traverse, key)) {
				let tab = traverse[key];
				for (let i = tab.length - 1; i >= 0; i--) {
					let key = tab[i]; i
					let map = DGZPokerhHelper.key2Local(key);
					if (DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
						let temp = [];
						temp = addElement(temp, map, count);
						cardMap.push(temp);
					}
				}

			}
		}
		console.log("***************getSelfFirstOutCardMap*****************");
		console.log(cardMap);

		return cardMap;
	}
	/**
	 * 根据数据获取牌
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getHandCardMapByCount = function (handCardMap, count: number, zhuColor: number, cardLevel: number) {
		let jokerMap = [];
		let commonZhuMap = [];
		let levelZhuMap = [];
		let colorZhuMap = [];
		let cardByColorMap = {};  //四种花色对应的牌 serverKey {[],[],[]}

		let serverKeyMap = DGZPokerhHelper.dealHandCardMap(handCardMap);
		for (let serverKey in serverKeyMap) {
			if (Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				if (num == count) {
					let cardMap = DGZPokerhHelper.key2Local(serverKey);
					if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
						if (cardMap[0] == 5) {
							jokerMap.push(serverKey);
						} else if (cardMap[0] >= 1 && cardMap[0] <= 4) {
							if (cardMap[1] == cardLevel) {
								levelZhuMap.push(serverKey);
							} else if (cardMap[1] == 2) {
								commonZhuMap.push(serverKey);
							} else if (cardMap[0] == zhuColor) {
								colorZhuMap.push(serverKey);
							} else {
								if (Utils.table_isEmpty(cardByColorMap[cardMap[0]])) {
									cardByColorMap[cardMap[0]] = [];
								}
								cardByColorMap[cardMap[0]].push(serverKey);
							}
						}
					}
				}
			}
		}
		console.log("排序之前：======================>", count, serverKeyMap)
		console.log("***********大小王****************")
		console.log(jokerMap)
		console.log("***********主级牌****************")
		console.log(levelZhuMap)
		console.log("***********2****************")
		console.log(commonZhuMap)
		console.log("***********主花色****************")
		console.log(colorZhuMap)

		console.log("***********getHandCardMapByCount结果****************")

		/** 对二进制牌值进行排序（从大到小）//1不交换位置 -1:(true)要交换位置 */
		let sortFuncOfServerKey = (a, b) => {
			let a_map = DGZPokerhHelper.key2Local(a);
			let b_map = DGZPokerhHelper.key2Local(b);

			let color1 = a_map[0];
			let value1 = a_map[1];
			let color2 = b_map[0];
			let value2 = b_map[1];

			if (DGZPokerhHelper.isLocalPokerLegal(color1, value1) && DGZPokerhHelper.isLocalPokerLegal(color2, value2)) {
				if (color1 == 5 && color2 == 5) {
					return value2 - value1;   //从大到小
				} else if (color1 != 5 && color2 == 5) {
					return 1;
				} else if (color1 == 5 && color2 != 5) {
					return -1;
				}
				//级牌
				if (value1 == cardLevel && value2 == cardLevel) {
					if (color1 != zhuColor && color2 != zhuColor) {//普通级牌 从小到大
						return value1 - value2;
					} else {
						if (color2 == zhuColor) {
							return 1;
						} else {
							return -1;
						}
					}
				} else if (value1 != cardLevel && value2 == cardLevel) {
					return -1;
				} else if (value1 == cardLevel && value2 != cardLevel) {
					return 1;
				}

				if (value1 == 2 && value2 == 2) {
					if (color1 != zhuColor && color2 != zhuColor) {
						return color2 - color1;
					} else {
						if (color2 == zhuColor) {
							return 1;
						} else {
							return -1;
						}
					}
				} else if (value1 != 2 && value2 == 2) {
					return -1;
				} else if (value1 == 2 && value2 != 2) {
					return 1;
				};
				if (value1 == 1 && value2 == 1) {
					if (color1 != zhuColor && color2 != zhuColor) {
						return color2 - color1;
					} else {
						if (color2 == zhuColor) {
							return 1;
						} else {
							return -1;
						}
					}
				};
				return value2 - value1;
			}
			return 1;
		}
		jokerMap.sort(sortFuncOfServerKey);
		commonZhuMap.sort(sortFuncOfServerKey);
		levelZhuMap.sort(sortFuncOfServerKey);
		colorZhuMap.sort(sortFuncOfServerKey);

		for (let key in cardByColorMap) {
			if (Object.prototype.hasOwnProperty.call(cardByColorMap, key)) {
				cardByColorMap[key].sort(sortFuncOfServerKey);
			}
		}
		let data = {
			"jokerMap": jokerMap,
			"commonZhuMap": commonZhuMap,
			"levelZhuMap": levelZhuMap,
			"colorZhuMap": colorZhuMap,
			"cardByColorMap": cardByColorMap,

		}
		console.log("***********大小王****************")
		console.log(jokerMap)
		console.log("***********主级牌****************")
		console.log(levelZhuMap)
		console.log("***********2****************")
		console.log(commonZhuMap)
		console.log("***********主花色****************")
		console.log(colorZhuMap)

		console.log("***********getHandCardMapByCount结果 End****************")
		console.log(data)
		return data;
	}

	static handCardMapClassify = function (handCardMap, card, zhuColor: number, cardLevel: number) {
		let legalHandCardMap = [];
		let residueHandCardMap = [];
		handCardMap = Utils.table_verify(handCardMap);

		for (let key in handCardMap) {
			if (Object.prototype.hasOwnProperty.call(handCardMap, key)) {
				let map = handCardMap[key];
				let isAddLegalMap = false;
				if (DGZPokerhHelper.isCommonZhu(card) || card[0] == zhuColor || card[1] == cardLevel) {
					if (DGZPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {
						legalHandCardMap.push(map);
						isAddLegalMap = true;
					}
				} else {
					if (DGZPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {

					} else {
						if (map[0] == card[0]) {
							legalHandCardMap.push(map);
							isAddLegalMap = true;
						}
					}
				}
				if (isAddLegalMap == false) {
					residueHandCardMap.push(map);
				};
			}
		};
		return [legalHandCardMap, residueHandCardMap];
	}
	/**
	 * gj根据数量获取主牌
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getZhuCardMapByCount = function (handCardMap, count: number, zhuColor: number, cardLevel: number) {
		let countHandsData = DGZPokerhHelper.getHandCardMapByCount(handCardMap, count, zhuColor, cardLevel);

		let jokerMap = countHandsData["jokerMap"];
		let commonZhuMap = countHandsData["commonZhuMap"];
		let levelZhuMap = countHandsData["levelZhuMap"];
		let colorZhuMap = countHandsData["colorZhuMap"];
		let cardByColorMap = countHandsData["cardByColorMap"];

		let addElement = function (tb, cloneMap, _count) {
			tb = Utils.nullToDefault(tb, [])
			for (let i = 0; i < _count; i++) {
				let newTab = [].concat(cloneMap);
				tb.push(newTab);
			}
			return tb;
		}

		let cardMap = [];
		let traverse = { colorZhuMap, commonZhuMap, levelZhuMap, jokerMap };

		for (let key in traverse) {
			if (Object.prototype.hasOwnProperty.call(traverse, key)) {
				let tab = traverse[key];
				for (let i = tab.length - 1; i >= 0; i--) {
					let key = tab[i];
					let map = DGZPokerhHelper.key2Local(key);
					if (DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
						let temp = [];
						temp = addElement(temp, map, count);
						cardMap.push(temp);
					}
				}

			}
		}
		console.log("***************getZhuCardMapByCount*****************");
		console.log(cardMap);

		return cardMap;
	}
	/**
	 * 获取跟着出的牌对列
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getFollowOutCardMap = function (handCardMap, count: number, zhuColor: number, cardLevel: number) {
		let countHandsData = DGZPokerhHelper.getHandCardMapByCount(handCardMap, count, zhuColor, cardLevel);

		let jokerMap = countHandsData["jokerMap"];
		let commonZhuMap = countHandsData["commonZhuMap"];
		let levelZhuMap = countHandsData["levelZhuMap"];
		let colorZhuMap = countHandsData["colorZhuMap"];
		let cardByColorMap = countHandsData["cardByColorMap"];

		console.log("getFollowOutCardMap==========>")
		console.log(`jokerMap: ${jokerMap}`);
		console.log(`commonZhuMap: ${commonZhuMap}`);
		console.log(`levelZhuMap: ${levelZhuMap}`);
		console.log(`colorZhuMap: ${colorZhuMap}`);
		console.log(`cardByColorMap: ${cardByColorMap}`);

		let addElement = function (tb, cloneMap, _count) {
			tb = Utils.nullToDefault(tb, [])
			for (let i = 0; i < _count; i++) {
				let newTab = [].concat(cloneMap);
				tb.push(newTab);
			}
			return tb;
		}
		let cardMap = [];
		for (let i = 4; i > 0; i--) {
			//每种花色对应的牌数组
			let colorMap = cardByColorMap[i];
			if (Utils.table_isEmpty(colorMap) == false) {
				for (let key in colorMap) {
					if (Object.prototype.hasOwnProperty.call(colorMap, key)) {
						let map = DGZPokerhHelper.key2Local(colorMap[key]);
						if (DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
							let temp = [];
							temp = addElement(temp, map, count);
							cardMap.push(temp);
						}
					}
				}
			}
		}
		let traverse = { jokerMap, levelZhuMap, commonZhuMap, colorZhuMap };

		for (let key in traverse) {
			if (Object.prototype.hasOwnProperty.call(traverse, key)) {
				let tab = traverse[key];
				for (let i = tab.length - 1; i >= 0; i--) {
					let key = tab[i];
					let map = DGZPokerhHelper.key2Local(key);
					if (DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
						let temp = [];
						temp = addElement(temp, map, count);
						cardMap.push(temp);
					}
				}
			}
		}
		console.log("***************getFollowOutCardMap*****************");
		console.log(cardMap);

		return cardMap;
	}

	/**
	 * 将本地牌{花色，牌值}转换成服务端二进制值
	 * @param handCardMap 要转换的手牌（已经经过 key2Local转换过的）
	 * @returns {serverkey:num} key:张数
	 */
	static dealHandCardMap = function (handCardMap) {
		handCardMap = Utils.table_verify(handCardMap);
		let serverKeyMap = {};
		console.log("handCardMap===>", handCardMap)
		for (let key in handCardMap) {
			console.log("key:", key)
			if (Object.prototype.hasOwnProperty.call(handCardMap, key)) {
				let cardMap = handCardMap[key];
				let serverKey = DGZPokerhHelper.key2Server(cardMap[0], cardMap[1]);
				console.log("serverKey:", serverKey, "原值：", cardMap)
				if (Utils.isNull(serverKeyMap[serverKey])) {
					serverKeyMap[serverKey] = 0;
				};
				serverKeyMap[serverKey] = serverKeyMap[serverKey] + 1;
			}
		}
		return serverKeyMap;
	}

	/**
	 * 本地牌是否有效
	 * @param colorKey 花色
	 * @param pokerKey 牌值
	 */
	static isLocalPokerLegal = function (colorKey, pokerKey): boolean {
		colorKey = Utils.number_valueOf(colorKey, null);
		pokerKey = Utils.number_valueOf(pokerKey, null);
		if (Utils.isNotNull(colorKey, colorKey) == false) {
			return false;
		}
		let isNormal = true;
		if (colorKey >= 1 && colorKey <= 4 && pokerKey >= 1 && pokerKey <= 13) {
			isNormal = true;
		} else {
			isNormal = false;
		}
		let isJoker = false;
		if (colorKey == 5 && pokerKey >= 1 && pokerKey <= 2) {
			isJoker = true;
		}
		if (isNormal) {
			return true;
		}
		if (isJoker) {
			return true;
		}
		return false;
	}


	/**
	 * 将本地牌{花色，牌值}转换成服务端二进制值
	 * @param handCardMap 要转换的手牌（已经经过 key2Local转换过的）
	 * @returns {serverkey:num} key:张数
	 */
	static isCardBiggerThanList(cardList, preCardList, mainColor: number, cardLevel: number) {
		if(cardList.length == 0) {
			return false;
		}

		// 2个以上，如果点数不相同，则不大
		if(cardList.length > 1) {
			let isSame = true;
			let card = cardList[0];
			cardList.forEach(item => {
				if(card[1] != item[1] || card[0] != item[0]) {
					isSame = false;
				} 
			})

			if(!isSame) {
				return false;
			}
		}

		let card = cardList[0];
		let preCard = preCardList[0];
		
		//从大到小排序 1：(false)不用换位置 -1:(true)要交换位置
		let sortMaxToMinFunc = (a, b) => {
			let color1 = a[0];
			let value1 = a[1];
			let color2 = b[0];
			let value2 = b[1];
			//有王出现
			if (color1 == DGZConstant.CardColor.JokerKing && color1 == color2) {
				return value2 - value1

			} else if (color1 != DGZConstant.CardColor.JokerKing && color2 == DGZConstant.CardColor.JokerKing) {
				//不改变位置
				return 1
			} else if (color1 == DGZConstant.CardColor.JokerKing && color2 != DGZConstant.CardColor.JokerKing) {
				return -1
			}
			//级牌出现
			if (value1 == cardLevel && value2 == cardLevel) {
				if (color1 == mainColor && color2 != mainColor) {
					return -1
				} else if (color1 != mainColor && color2 == mainColor) {
					return 1
				}
				// if (color1 > color2) {
					return 1
				// } else {
				// 	return 1
				// }
			}
			else if (value1 == cardLevel && value2 != cardLevel) {
				return -1;
			}
			else if (value1 != cardLevel && value2 == cardLevel) {
				return 1;
			}
			//有2出现
			if (value1 == 2 && value2 == 2) {
				if (color1 == mainColor && color2 != mainColor) {
					return -1
				} else if (color1 != mainColor && color2 == mainColor) {
					return 1
				}
				// if (color1 > color2) {
					// 都是主色或者都不是主色，不翻转
					return 1;
				// } else {
				// 	return 1
				// }
			}
			else if (value1 == 2 && value2 != 2) {
				return -1;
			}
			else if (value1 != 2 && value2 == 2) {
				return 1;
			}
			//有主花色牌出现
			if (color1 == mainColor && color2 == mainColor) {
				if (value1 == 1) {
					value1 = 14
				}
				if (value2 == 1) {
					value2 = 14
				}
				return value2 - value1

			} else if (color1 != mainColor && color2 == mainColor) {
				return 1
			} else if (color1 == mainColor && color2 != mainColor) {
				return -1
			}
			//副牌
			if (value1 == 1) {
				value1 = 14
			}
			if (value2 == 1) {
				value2 = 14
			}
			if (color1 == color2) {
				return value2 - value1
			} else {
				// return color2 - color1
				// 副牌不同花色，不用翻转
				return 1;
			}

		}

		let cardMap = [preCard, card];
		cardMap.sort(sortMaxToMinFunc);

		if(preCard[0] == cardMap[0][0] && preCard[1] == cardMap[0][1]) {
			return false;
		}

		return true;
	}

	/**
	 * gj根据数量获取主牌
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getZhuCardNum = function (handCardMap, zhuColor: number, cardLevel: number) {
		let zhuNum = 0;
		let serverKeyMap = DGZPokerhHelper.dealHandCardMap(handCardMap);
		for (let serverKey in serverKeyMap) {
			if (Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				
				let cardMap = DGZPokerhHelper.key2Local(serverKey);
				if (DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
					if (cardMap[0] == 5) {
						zhuNum += num;
					} else if (cardMap[0] >= 1 && cardMap[0] <= 4) {
						if (cardMap[1] == cardLevel) {
							zhuNum += num;
						} else if (cardMap[1] == 2) {
							zhuNum += num;
						} else if (cardMap[0] == zhuColor) {
							zhuNum += num;
						} else {
						}
					}
				}
			}
		}

		return zhuNum;
	}
}

