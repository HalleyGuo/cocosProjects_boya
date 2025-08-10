/**
 * Name = DGZPokerhHelper
 * URL = db://assets/package/game/common/DGZPokerhHelper.ts
 * Time = Tue May 31 2022 12:18:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * POKER扩展帮助类
 */

import { Logger } from "db://assets/utils/Logger";
import { Utils } from "../../../../utils/Utils";
import { DGZConstant } from "./DGZConstant";

export class DGZPokerhHelper {
	static CardMap = {
		//方块
		[0x01]: [DGZConstant.CardColor.RedBlock, 14],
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
		[0x11]: [DGZConstant.CardColor.BlackFlower, 14],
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
		[0x21]: [DGZConstant.CardColor.RedHeart, 14],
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
		[0x31]: [DGZConstant.CardColor.BlackHeart, 14],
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
		[0x4e]: [DGZConstant.CardColor.JokerKing, 17],//小
		[0x4f]: [DGZConstant.CardColor.JokerKing, 18],//大
	}

	/**
	 * server key to 本地 key
	 * @param key 
	 * @returns 数组 [0]=花色  [1]=值
	 */
	static key2Local = function (key) {
		key = Utils.number_valueOf(key, null);
		if(key == null) {
			return [0, 0];
		}
		let map = DGZPokerhHelper.CardMap[key] || [0, 0];
		return Utils.clone(map);
	}

	/**
	 * server key to 本地 key
	 * @param key 贡牌大于0x50
	 * @returns 数组 [0]=花色  [1]=值  [2]=是否是贡牌 
	 */
	static key2LocalList = function (keyList) {
		let retList = [];
		if(!keyList || keyList.length == 0) {
			return retList;
		}
		keyList.forEach(key => {
			key = Utils.number_valueOf(key, null);
			
			let ret = this.key2Local(key);
			retList.push(ret);
		})

		return retList;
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
		if(colorKey != null && cardKey != null) {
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
					cardKey -= 3
					break;
				default:
					break;
			}
			if(cardKey == 14 && colorKey != DGZConstant.CardColor.JokerKing) {
				cardKey = 1;
			}
			// switch (cardKey) {
			// 	case 10:
			// 		base = base + 0x0a;
			// 		break;
			// 	case 11:
			// 		base = base + 0x0b;
			// 		break;
			// 	case 12:
			// 		base = base + 0x0c;
			// 		break;
			// 	case 13:
			// 		base = base + 0x0d;
			// 		break;
			// 	default:
					base = base + cardKey;
			// 		break;
			// }
			return base
		}
		return null
	}
	/**
	 * 本地牌集合转换成二进制牌集合
	 * @param cardsLocalMap 
	 */
	static keyLocalMap2ServerMap = function (cardsLocalMap = null) {
		if(cardsLocalMap == null || cardsLocalMap == undefined) {
			return null
		}
		let serverKeyMap = []
		for(let index = 0; index < cardsLocalMap.length; index++) {
			let localCard = cardsLocalMap[index];
			if(localCard && localCard?.length == 2) {
				let serverKey = DGZPokerhHelper.key2Server(localCard[0], localCard[1])
				if(serverKey != null) {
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
	static SortCards = function (cardsMap, mainColor: number) {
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
		if(cardsMap == null || cardsMap?.length == 0) {
			return cardsMap;
		}
		let cardByColorMap = {};
		let jokerMap = [];  //大小王集合
		let commonZhuMap2 = []; //通用主牌集合 （2）
		let commonZhuMap7 = []; //通用主牌集合 （2）
		let colorZhuMap = [];  //主花色牌集合
		for(let index = 0; index < cardsMap.length; index++) {
			let card = cardsMap[index];
			if(card && card?.length == 2) {
				let color = card[0];
				let value = card[1];
				if(color == DGZConstant.CardColor.JokerKing) {
					jokerMap.push(card)
					if(value == 1) {
						jokerKingNum.Little = jokerKingNum.Little + 1
					} else {
						jokerKingNum.Big = jokerKingNum.Big + 1
					}
				} else {
					if(value == 2) {
						commonZhuMap2.push(card)
					} else if(value == 7) {
						commonZhuMap7.push(card)
					} else if(color == mainColor) {
						colorZhuMap.push(card)
					} else {
						if(cardByColorMap[color] == null || cardByColorMap[color] == undefined) {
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
			if(color1 == DGZConstant.CardColor.JokerKing && color1 == color2) {
				return value2 - value1

			} else if(color1 != DGZConstant.CardColor.JokerKing && color2 == DGZConstant.CardColor.JokerKing) {
				//不改变位置
				return -100
			} else if(color1 == DGZConstant.CardColor.JokerKing && color2 != DGZConstant.CardColor.JokerKing) {
				return 100
			}
			//有2出现
			if(value1 == 2 && value2 == 2) {
				if(color1 == mainColor && color2 != mainColor) {
					return -10
				} else if(color1 != mainColor && color2 == mainColor) {
					return 10
				}
				if(color1 > color2) {
					return -1
				} else {
					return 1
				}
			}
			//有7出现
			if(value1 == 7 && value2 == 7) {
				if(color1 == mainColor && color2 != mainColor) {
					return -10
				} else if(color1 != mainColor && color2 == mainColor) {
					return 10
				}
				if(color1 > color2) {
					return -1
				} else {
					return 1
				}
			}
			//有主花色牌出现
			if(color1 == mainColor && color2 == mainColor) {
				// if(value1 == 1) {
				// 	value1 = 14
				// }
				// if(value2 == 1) {
				// 	value2 = 14
				// }
				return value2 - value1

			} else if(color1 != mainColor && color2 == mainColor) {
				return -10
			} else if(color1 == mainColor && color2 != mainColor) {
				return 10
			}
			//副牌
			// if(value1 == 1) {
			// 	value1 = 14
			// }
			// if(value2 == 1) {
			// 	value2 = 14
			// }
			if(color1 == color2) {
				return value2 - value1
			} else {
				return color2 - color1
			}

		}

		jokerMap.sort(sortMaxToMinFunc);
		commonZhuMap2.sort(sortMaxToMinFunc);
		commonZhuMap7.sort(sortMaxToMinFunc);
		colorZhuMap.sort(sortMaxToMinFunc);

		for(let color in cardByColorMap) {
			if(Object.prototype.hasOwnProperty.call(cardByColorMap, color)) {
				let colorCards = cardByColorMap[color];
				colorCards.sort(sortMaxToMinFunc);
			}
		}

		let cardNewMap = [];
		//大小王
		jokerMap.forEach((card, index) => {
			cardNewMap.push(card)
		})
		//7
		commonZhuMap7.forEach((card, index) => {
			cardNewMap.push(card)
		})
		//2
		commonZhuMap2.forEach((card, index) => {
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
		if(mainColor != null && mainColor != undefined) {
			for(let index = 0; index < colorMaxToMinList.length; index++) {
				let color = colorMaxToMinList[index];
				color = mainColor + color;
				color = (color > colorMaxToMinList[0] ? color - colorMaxToMinList[0] : color);

				if(cardByColorMap[color] != null && cardByColorMap[color] != undefined) {
					cardByColorMap[color].forEach((card, index) => {
						cardNewMap.push(card)
					})
				}
			}
		} else {
			for(let index = 0; index < colorMaxToMinList.length; index++) {
				let color = colorMaxToMinList[index];
				if(cardByColorMap[color] != null && cardByColorMap[color] != undefined) {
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
		return cardNewMap;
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
		if(selfOutCards == null) {
			return false
		}
		if(firstCards == null || firstCards?.length == 0) {
			return DGZPokerhHelper.isAllSame(selfOutCards)
		}
		if(selfOutCards.length != firstCards.length) {
			return false;
		}
		let firstCard = firstCards[0];
		//第一手出的是主牌
		if(DGZPokerhHelper.isCommonZhu(firstCard) || firstCard[0] == mainColor || firstCard[1] == cardLevel) {
			// 第一手出的是主牌
			let handCards = [];
			for(let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if(DGZPokerhHelper.isCommonZhu(handCard) || handCard[0] == mainColor || handCard[1] == cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if(isStrong == true) { //死棒规则
				return DGZPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return DGZPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		} else {
			let handCards = [];
			for(let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if(DGZPokerhHelper.isCommonZhu(handCard) == false && handCard[0] == firstCard[0] && handCard[0] != mainColor && handCard[1] != cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if(isStrong == true) { //死棒规则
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

		if(handCards.length >= outCards.length) {
			let needOutCardCount = outCards.length;
			if(needOutCardCount == 1) {
				return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards)
			}
			let toServerCards = {};
			for(let i = 0; i < handCards.length; i++) {
				let serverKey = DGZPokerhHelper.key2Server(handCards[i][0], handCards[i][1]);
				if(Utils.isNull(toServerCards[serverKey])) {
					toServerCards[serverKey] = 0;
				}
				toServerCards[serverKey] = toServerCards[serverKey] + 1;
			}
			let legalCards = {};

			if(needOutCardCount == 3) {
				for(let serverKey in toServerCards) {
					if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
						if(toServerCards[serverKey] == needOutCardCount) {
							legalCards[serverKey] = toServerCards[serverKey];
						}
					}
				}
				if(Utils.table_isEmpty(legalCards)) {
					for(let serverKey in toServerCards) {
						if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
							if(toServerCards[serverKey] == needOutCardCount - 1) {
								legalCards[serverKey] = toServerCards[serverKey];
							}
						}
					}
					if(Utils.table_isEmpty(legalCards)) {
						return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards)
					}
					let isLegal = false;
					for(let serverKey in legalCards) {
						if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
							let count = 0;
							for(let i = 0; i < outCards.length; i++) {
								if(outCards[i][0] == serverCardMap[0] && outCards[i][1] == serverCardMap[1]) {
									count = count + 1
									if(count >= 2) {
										isLegal = true;
										break;
									}
								}
							}
						}
					}
					if(isLegal == true) {
						return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				} else {
					let outCard = outCards[0] || [];
					let res = false
					for(const serverKey in legalCards) {
						if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
							if(serverCardMap[0] == outCard[0] && serverCardMap[1] == outCard[1] && DGZPokerhHelper.isAllSame(outCards)) {
								res = true;
							}
						}
					}
					return res;
				}
			} else if(needOutCardCount == 2) {
				for(let serverKey in toServerCards) {
					if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
						if(toServerCards[serverKey] == needOutCardCount) {
							legalCards[serverKey] = toServerCards[serverKey];
						}
					}
				}
				if(Utils.table_isEmpty(legalCards)) {
					return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				}
				let isLegal = false;
				for(let serverKey in legalCards) {
					if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
						let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
						let count = 0;
						for(let i = 0; i < outCards.length; i++) {
							if(outCards[i][0] == serverCardMap[0] && outCards[i][1] == serverCardMap[1]) {
								count = count + 1
								if(count >= 2) {
									isLegal = true;
									break;
								}
							}
						}
					}
				}
				if(isLegal == true) {
					return DGZPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				} else {
					legalCards = {};
					for(let serverKey in toServerCards) {
						if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
							if(toServerCards[serverKey] == 3) {
								legalCards[serverKey] = toServerCards[serverKey];
							}
						}
					}
					for(let serverKey in legalCards) {
						if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = DGZPokerhHelper.key2Local(serverKey);
							let count = 0;
							for(let i = 0; i < outCards.length; i++) {
								if(outCards[i][0] == serverCardMap[0] && outCards[i][1] == serverCardMap[1]) {
									count = count + 1
									if(count >= 2) {
										isLegal = true;
										break;
									}
								}
							}
						}
					}
					if(isLegal == true) {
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
		if(handCards.length >= outCards.length) {
			let sign_table = {};
			for(let i = 0; i < outCards.length; i++) {
				let sign = true;
				for(let m = 0; m < handCards.length; m++) {
					if(handCards[m][0] == outCards[i][0] && handCards[m][1] == outCards[i][1]) {
						if(sign_table[m] != true) {
							sign_table[m] = true;
							sign = false;
							break;
						}
					}
				}
				if(sign) {
					return false;
				}
			}
		} else {
			let sign_table = {};
			for(let i = 0; i < handCards.length; i++) { //只要出的牌中包含所有的主牌，其他牌就不关心了
				let sign = true;
				for(let m = 0; m < outCards.length; m++) {
					if(handCards[i][0] == outCards[m][0] && handCards[i][1] == outCards[m][1]) {
						if(sign_table[m] != true) {
							sign_table[m] = true;
							sign = false;
							break;
						}
					}
				}
				if(sign) {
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
		if(cardsMap.length == 0) {
			return false
		}
		let color = cardsMap[0];
		let key = cardsMap[1];
		if(color == DGZConstant.CardColor.JokerKing) {
			return true;
		}
		if(key == 7) {
			return true;
		}
		if(key == 2) {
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
		if(cardsMap.length == 0) {
			return true
		}
		for(let i = 0; i < cardsMap.length - 1; i++) {
			let card_1 = cardsMap[i];
			let card_2 = cardsMap[i + 1];
			if(this.key2Server(card_1[0], card_1[1]) != this.key2Server(card_2[0], card_2[1])) {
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
		if(Utils.table_isEmpty(firstCards)) {
			promptMaps = DGZPokerhHelper.getSelfFirstOutCardMap(handCardMap, 3, zhuColor, cardLevel);
			if(Utils.table_isEmpty(promptMaps)) {
				console.log("没有滚子 出对子")
				promptMaps = DGZPokerhHelper.getSelfFirstOutCardMap(handCardMap, 2, zhuColor, cardLevel);
				if(Utils.table_isEmpty(promptMaps)) {
					console.log("没有2 出单张")
					promptMaps = DGZPokerhHelper.getSelfFirstOutCardMap(handCardMap, 1, zhuColor, cardLevel);
				}
			}
		} else {
			let card = firstCards[0];
			if(Utils.table_isEmpty(card) || DGZPokerhHelper.isLocalPokerLegal(card[0], card[1]) == false) {
				return promptMaps;
			}
			let [legalHandCardMap, residueHandCardMap] = DGZPokerhHelper.handCardMapClassify(handCardMap, card, zhuColor, cardLevel);

			let count = firstCards.length;
			if(count > legalHandCardMap.length) {
				if(legalHandCardMap.length == 0) {
					promptMaps = DGZPokerhHelper.getZhuCardMapByCount(handCardMap, count, zhuColor, cardLevel);

					if(Utils.table_isEmpty(promptMaps)) {
						let temp = [];
						for (let index = residueHandCardMap.length - 1; index >= 0; index--) {
							let cardMap = residueHandCardMap[index];
							if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
								temp.push(cardMap);
								if(temp.length == count) {
									break;
								}
							}
						}
						promptMaps.push(temp);
					}
				} else {
					let temp = [];
					for (let key in legalHandCardMap) {
						if(Object.prototype.hasOwnProperty.call(legalHandCardMap, key)) {
							temp.push(legalHandCardMap[key]);
						}
					}
					if(temp.length < count) {
						for (let index = residueHandCardMap.length - 1; index >= 0; index--) {
							let cardMap = residueHandCardMap[index];
							if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
								temp.push(cardMap);
								if(temp.length == count) {
									break;
								}
							}
						}
						promptMaps.push(temp);
					}
				}
			} else {
				promptMaps = DGZPokerhHelper.getFollowOutCardMap(legalHandCardMap, count, zhuColor, cardLevel);
				if(Utils.table_isEmpty(promptMaps)) {
					if(count == 3) {
						let temps2Card = DGZPokerhHelper.getFollowOutCardMap(legalHandCardMap, 2, zhuColor, cardLevel);
						if(Utils.table_isEmpty(temps2Card)) {
							let temp = [];
							for (let i = legalHandCardMap.length - 1; i >= 0; i--) {
								let cardMap = legalHandCardMap[i];
								if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
									temp.push(cardMap);
									if(temp.length == count) {
										break;
									}
								}
							}
							promptMaps.push(temp);
						} else {
							let temp = temps2Card[temps2Card.length - 1];
							let temps1Card = DGZPokerhHelper.getFollowOutCardMap(legalHandCardMap, 1, zhuColor, cardLevel);
							if(Utils.table_isEmpty(temps1Card)) {
								for (let i = legalHandCardMap.length - 1; i >= 0; i--) {
									let cardMap = legalHandCardMap[i];
									if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
										let canAdd = true;
										for(let m = 0; m < temp.length; m++) {
											let v = temp[m];
											if(v[0] == cardMap[0] && v[1] == cardMap[1]) {
												canAdd = true;
												break;
											};
										};
										if(canAdd) {
											temp.push(cardMap);
											break;
										};
									}
								}
							} else {
								let __temp = temps1Card[temps1Card.length - 1];
								for(const key in __temp) {
									if(Object.prototype.hasOwnProperty.call(__temp, key)) {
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
							if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
								temp.push(cardMap);
								if(temp.length == count) {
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
			for(let i = 0; i < _count; i++) {
				let newTab = [].concat(cloneMap);
				tb.push(newTab);
			}
			return tb;
		}

		let colorCardMap = [];
		for(let color in cardByColorMap) {
			if(Object.prototype.hasOwnProperty.call(cardByColorMap, color)) {
				for(let index in cardByColorMap[color]) {
					if(Object.prototype.hasOwnProperty.call(cardByColorMap[color], index)) {
						colorCardMap.push(cardByColorMap[color][index]);//serverkey
					}
				}
			}
		}
		colorCardMap.sort((a, b) => {
			let a_map = DGZPokerhHelper.key2Local(a);
			let b_map = DGZPokerhHelper.key2Local(b);
			if(DGZPokerhHelper.isLocalPokerLegal(a_map[0], a_map[1]) && DGZPokerhHelper.isLocalPokerLegal(b_map[0], b_map[1])) {
				if(a_map[1] == 1 && b_map[1] == 1) {
					return b_map[0] - a_map[0];
				} else if(a_map[1] != 1 && b_map[1] == 1) {
					return -1;
				} else if(a_map[1] == 1 && b_map[1] != 1) {
					return 1;
				}
				if(a_map[1] == b_map[1]) {
					return b_map[0] - a_map[0];
				}
				return b_map[1] - a_map[1];;
			}
		})
		let cardMap = [];
		for(let index = 0; index < colorCardMap.length; index++) {
			let key = colorCardMap[index];
			let map = DGZPokerhHelper.key2Local(key);
			if(DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
				let temp = [];
				temp = addElement(temp, map, count);
				cardMap.push(temp);
			}
		}
		let traverse = { colorZhuMap, commonZhuMap, levelZhuMap, jokerMap };

		for(let key in traverse) {
			if(Object.prototype.hasOwnProperty.call(traverse, key)) {
				let tab = traverse[key];
				for (let i = tab.length - 1; i >= 0; i--) {
					let key = tab[i]; i
					let map = DGZPokerhHelper.key2Local(key);
					if(DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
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
		for(let serverKey in serverKeyMap) {
			if(Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				if(num == count) {
					let cardMap = DGZPokerhHelper.key2Local(serverKey);
					if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
						if(cardMap[0] == 5) {
							jokerMap.push(serverKey);
						} else if(cardMap[0] >= 1 && cardMap[0] <= 4) {
							if(cardMap[1] == cardLevel) {
								levelZhuMap.push(serverKey);
							} else if(cardMap[1] == 2) {
								commonZhuMap.push(serverKey);
							} else if(cardMap[0] == zhuColor) {
								colorZhuMap.push(serverKey);
							} else {
								if(Utils.table_isEmpty(cardByColorMap[cardMap[0]])) {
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

			if(DGZPokerhHelper.isLocalPokerLegal(color1, value1) && DGZPokerhHelper.isLocalPokerLegal(color2, value2)) {
				if(color1 == 5 && color2 == 5) {
					return value2 - value1;   //从大到小
				} else if(color1 != 5 && color2 == 5) {
					return 1;
				} else if(color1 == 5 && color2 != 5) {
					return -1;
				}
				//级牌
				if(value1 == cardLevel && value2 == cardLevel) {
					if(color1 != zhuColor && color2 != zhuColor) {//普通级牌 从小到大
						return value1 - value2;
					} else {
						if(color2 == zhuColor) {
							return 1;
						} else {
							return -1;
						}
					}
				} else if(value1 != cardLevel && value2 == cardLevel) {
					return -1;
				} else if(value1 == cardLevel && value2 != cardLevel) {
					return 1;
				}

				if(value1 == 2 && value2 == 2) {
					if(color1 != zhuColor && color2 != zhuColor) {
						return color2 - color1;
					} else {
						if(color2 == zhuColor) {
							return 1;
						} else {
							return -1;
						}
					}
				} else if(value1 != 2 && value2 == 2) {
					return -1;
				} else if(value1 == 2 && value2 != 2) {
					return 1;
				};
				if(value1 == 1 && value2 == 1) {
					if(color1 != zhuColor && color2 != zhuColor) {
						return color2 - color1;
					} else {
						if(color2 == zhuColor) {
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

		for(let key in cardByColorMap) {
			if(Object.prototype.hasOwnProperty.call(cardByColorMap, key)) {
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

		for(let key in handCardMap) {
			if(Object.prototype.hasOwnProperty.call(handCardMap, key)) {
				let map = handCardMap[key];
				let isAddLegalMap = false;
				if(DGZPokerhHelper.isCommonZhu(card) || card[0] == zhuColor || card[1] == cardLevel) {
					if(DGZPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {
						legalHandCardMap.push(map);
						isAddLegalMap = true;
					}
				} else {
					if(DGZPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {

					} else {
						if(map[0] == card[0]) {
							legalHandCardMap.push(map);
							isAddLegalMap = true;
						}
					}
				}
				if(isAddLegalMap == false) {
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
			for(let i = 0; i < _count; i++) {
				let newTab = [].concat(cloneMap);
				tb.push(newTab);
			}
			return tb;
		}

		let cardMap = [];
		let traverse = { colorZhuMap, commonZhuMap, levelZhuMap, jokerMap };

		for(let key in traverse) {
			if(Object.prototype.hasOwnProperty.call(traverse, key)) {
				let tab = traverse[key];
				for (let i = tab.length - 1; i >= 0; i--) {
					let key = tab[i];
					let map = DGZPokerhHelper.key2Local(key);
					if(DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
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
			for(let i = 0; i < _count; i++) {
				let newTab = [].concat(cloneMap);
				tb.push(newTab);
			}
			return tb;
		}
		let cardMap = [];
		for (let i = 4; i > 0; i--) {
			//每种花色对应的牌数组
			let colorMap = cardByColorMap[i];
			if(Utils.table_isEmpty(colorMap) == false) {
				for(let key in colorMap) {
					if(Object.prototype.hasOwnProperty.call(colorMap, key)) {
						let map = DGZPokerhHelper.key2Local(colorMap[key]);
						if(DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
							let temp = [];
							temp = addElement(temp, map, count);
							cardMap.push(temp);
						}
					}
				}
			}
		}
		let traverse = { jokerMap, levelZhuMap, commonZhuMap, colorZhuMap };

		for(let key in traverse) {
			if(Object.prototype.hasOwnProperty.call(traverse, key)) {
				let tab = traverse[key];
				for (let i = tab.length - 1; i >= 0; i--) {
					let key = tab[i];
					let map = DGZPokerhHelper.key2Local(key);
					if(DGZPokerhHelper.isLocalPokerLegal(map[0], map[1])) {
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
		// console.log("handCardMap===>", handCardMap)
		for(let key in handCardMap) {
			// console.log("key:", key)
			if(Object.prototype.hasOwnProperty.call(handCardMap, key)) {
				let cardMap = handCardMap[key];
				let serverKey = DGZPokerhHelper.key2Server(cardMap[0], cardMap[1]);
				// console.log("serverKey:", serverKey, "原值：", cardMap)
				if(Utils.isNull(serverKeyMap[serverKey])) {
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
		if(Utils.isNotNull(colorKey, colorKey) == false) {
			return false;
		}
		let isNormal = true;
		if(colorKey >= 1 && colorKey <= 4 && pokerKey >= 1 && pokerKey <= 14) {
			isNormal = true;
		} else {
			isNormal = false;
		}
		let isJoker = false;
		if(colorKey == 5 && pokerKey >= 17 && pokerKey <= 18) {
			isJoker = true;
		}
		if(isNormal) {
			return true;
		}
		if(isJoker) {
			return true;
		}
		return false;
	}

	/**
	 * gj根据数量获取主牌
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getZhuCardNum = function (handCardMap, zhuColor: number) {
		let zhuNum = 0;
		let serverKeyMap = DGZPokerhHelper.dealHandCardMap(handCardMap);
		for(let serverKey in serverKeyMap) {
			if(Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				
				let cardMap = DGZPokerhHelper.key2Local(serverKey);
				if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
					if(cardMap[0] == 5) {
						zhuNum += num;
					} else if(cardMap[0] >= 1 && cardMap[0] <= 4) {
						if(cardMap[1] == 7) {
							zhuNum += num;
						} else if(cardMap[1] == 2) {
							zhuNum += num;
						} else if(cardMap[0] == zhuColor) {
							zhuNum += num;
						} else {
						}
					}
				}
			}
		}

		return zhuNum;
	}

	/**
	 * 获取普通颜色牌数量
	 * @param handCardMap 
	 * @param count 
	 * @param zhuColor 
	 * @param cardLevel 
	 * @returns 
	 */
	static getCommonCardNum = function (handCardMap) {
		let commonNumList = [];
		let serverKeyMap = DGZPokerhHelper.dealHandCardMap(handCardMap);
		for(let serverKey in serverKeyMap) {
			if(Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				
				let cardMap = DGZPokerhHelper.key2Local(serverKey);
				if(cardMap[1] != 2 && cardMap[1] != 7) {
					if(DGZPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
						if(!commonNumList[cardMap[0]]) {
							commonNumList[cardMap[0]] = 0;
						}
						commonNumList[cardMap[0]] += num;
					}
				}
			}
		}

		return commonNumList;
	}

	

	/**
	* @brief: 牌值是否更大
	* @param: curCards:此次出牌、lastCards：上次比较大的牌
	*/
	static isBigger(curCards, lastCards, mainColor) {
		if(!curCards || !lastCards) {
			return false;
		}
		let curInfo = this.getCardType(curCards, mainColor);
		let lastInfo = this.getCardType(lastCards, mainColor);
	
		// 甩牌不用判断
		if(lastInfo.cardType == DGZConstant.Card_Type.Line) {
			return false;
		// 牌型必须一致
		} else if(lastInfo.cardType == curInfo.cardType && lastInfo.cardType != DGZConstant.Card_Type.Error) {
			//- 牌数量一致
			if(lastInfo.cardValue.sumCount == curInfo.cardValue.sumCount) {
				// 牌色一致，且最小值判断
				// 主牌大于副牌
				if(lastInfo.cardValue.cardTipType != mainColor && curInfo.cardValue.cardTipType == mainColor) {
					return true;
				} else {
					if(lastInfo.cardValue.cardTipType == curInfo.cardValue.cardTipType && curInfo.cardValue.cardTipValue > lastInfo.cardValue.cardTipValue) {
						// 判断是不是副2
						if(curInfo.cardValue.cardTipValue >= 15 && curInfo.cardValue.cardTipValue <= 18 
							&& lastInfo.cardValue.cardTipValue >= 15 && lastInfo.cardValue.cardTipValue <= 18) {
							return false;
						// 副7
						} else if(curInfo.cardValue.cardTipValue >= 20 && curInfo.cardValue.cardTipValue <= 23 
							&& lastInfo.cardValue.cardTipValue >= 20 && lastInfo.cardValue.cardTipValue <= 23) {
							return false;
						
				} else {
							return true;
						}
					
				} else {
						return false;
					}
				}
			
			} else {
				return false;
			}
		
		} else {
			return false;
		}
	}

	
	/**
	* @brief: 判断是否是甩牌
	* @param[out]: bool:是否是甩牌，ret.sumCount:牌总数量,ret.cardType：牌色（这里比为主色）
	*/
	static isLine(cardsMap, mainColor) {
		cardsMap = Utils.clone(cardsMap);

		//// 判断是否所有牌色一致，且色主牌
		let allTypeZhu = true;
		cardsMap.forEach((v, i) => {
			//- 不是主牌，再判断是否是 2， 7， 王
			if(!this.isCardZhu(v, mainColor)){
					allTypeZhu = false;
			}
		});
	
		if(!allTypeZhu){
			return {isTrue: false};
		}
		let cardCount = cardsMap.length;
		//- 甩牌，牌数必然大于1张
		if(cardCount < 2){
			return {isTrue: false};
		}
		
		//- 牌值转换下
		//- 15, 16, 17, 18 19 //- 2
		//- 20 21, 17, 18 24 // 7
		//- 25, 26 小王， 大王
		for(let i = 0; i < cardsMap.length; ++i) {
			if(cardsMap[i][1] == 2) {
				cardsMap[i][1] = (cardsMap[i][0] == mainColor) && 19 || (19 - cardsMap[i][1]);
			} else if(cardsMap[i][1] == 7) {
				cardsMap[i][1] = (cardsMap[i][1] == mainColor) && 24 || (24 - cardsMap[i][1]);
			} else if(cardsMap[i][0] == DGZConstant.CardColor.JokerKing) {
				cardsMap[i][1] = cardsMap[i][1] + 8;
			}
		}

		//- 牌信息
		let countValueMap = [];
		countValueMap[0] = [];
		countValueMap[1] = [];
		cardsMap.forEach((v, i) => {
			//- 判断1个是否存在
			if(countValueMap[0][v[1]]){
				countValueMap[0][v[1]] = null;
				countValueMap[1][v[1]] = true; 
			} else {
				countValueMap[0][v[1]] = true;
			}
		})
	
		//- 判断有几个拖拉机
		let lastI = -1;
		let minI = -1;
		let maxI = -1;
		let tljInfo = [];
		//- 从对子中找
		let doubleNum = 0;
		let mm = countValueMap[1];
		mm.forEach((v, i) => {
			if(v){
				doubleNum = doubleNum + 1;
				if(lastI == -1){
					lastI=minI=maxI=i;
				//- 注意判断 2,7特殊情况
				}else{
					let canContinue = false;
					if((i - lastI == 1) || ( i - lastI == 2 && i == 8)) {
						canContinue = true;
					//- 副2情况
					} else if(i - lastI >= 1 && i - lastI <= 4 && i >= 15 && i <= 18){
						canContinue = true;
					//- 主2 情况
					} else if(i - lastI >= 1 && i - lastI <= 4 && i == 19){
						canContinue = true;
					//- 副7情况
					} else if(i - lastI >= 1 && i - lastI <= 4 && i >= 20 && i <= 23){
						canContinue = true;
					//- 主7 情况
					} else if(i - lastI >= 1 && i - lastI <= 4 && i == 24){
						canContinue = true;
					}
					if(canContinue){
						lastI=maxI=i;
					//- 不连续了，则判断之前是否构成连续了
					} else {
						//- 将2到王收缩，计算长度
						let gapNum = [minI, maxI];
						for(let i = 0; i <gapNum.length; ++i) {
							if(gapNum[i] >= 15 && gapNum[i] <= 18){
								gapNum[i] = 15;
							} else if(gapNum[i] == 19){
								gapNum[i] = 16;
							} else if(gapNum[i] >= 20 && gapNum[i] <= 23){
								gapNum[i] = 17;
							} else if(gapNum[i] >= 24){
								gapNum[i] = 17 + gapNum[i] - 23;
							}
						}
						if(gapNum[1] - gapNum[0] >= 1){
							let gap = gapNum[1] - gapNum[0];
							if(gapNum[0] == 6){
								gap = gap - 1;
							}
							tljInfo.push(gap);
							doubleNum = doubleNum - gap*2;
						}
						lastI=minI=maxI = i;
					}
				}
			}
		});
	
		//- 判断到结尾了是否构成拖拉机
		let gapNum = [minI, maxI];
		for(let i = 0; i <gapNum.length; ++i) {
			if(gapNum[i] >= 15 && gapNum[i] <= 18){
				gapNum[i] = 15;
			} else if(gapNum[i] == 19){
				gapNum[i] = 16;
			} else if(gapNum[i] >= 20 && gapNum[i] <= 18){
				gapNum[i] = 17;
			} else if(gapNum[i] >= 24){
				gapNum[i] = 17 + gapNum[i] - 18;
			}
		}
		if(gapNum[1] - gapNum[0] >= 1){
			let gap = gapNum[2] - gapNum[0];
			if(gapNum[0] == 6){
				gap = gap - 1;
			}
			tljInfo.push(gap);
			doubleNum = doubleNum - gap*2;
		}
		//- 单牌数量
		let singleNum = 0;
		mm = countValueMap[0];
		mm.forEach((v, i) => {
			if(v){
				singleNum = singleNum + 1;
			}
		})
		let ret = {
			sumCount: cardCount,
			singleNum: singleNum,
			tljInfo: tljInfo,
			doubleNum: doubleNum,
			cardType: mainColor,
			minValue: 0,
			maxValue: 0,
			cardTipType: mainColor, //- 牌代表的类型，像2就代表常主
			cardTipValue: 0,
			allCardType: cardsMap
		}
		
		for(let i = 0; i <cardsMap.length; ++i) {
			//- 注意这里用15，因此值转换了
			if(cardsMap[i][1] == 2 || cardsMap[i][1] == 7 || cardsMap[i][1] >= 15){
				cardsMap[i][0] = mainColor;
			}
		}
		return {isTrue:true, ret:ret};
	}
	
	/**
	* @param ；是否是拖拉机
	* @param[out]: bool: 是否是拖拉机;ret.sumCount:牌总数量,ret.cardType：牌色（这里比为主色）
	* @parma[out]：ret.minValue, 最小值，ret.maxValue, 最大值
	*/
	static isTuolaji(cardsMap, mainColor) {
		cardsMap = Utils.clone(cardsMap);

		let cardsValue1 = this.cardValueChange(cardsMap, mainColor);
		//- 牌值数量转化
		let cardValueArr = [];
		cardsValue1.forEach(v =>{
			cardValueArr[v] = cardValueArr[v] ? cardValueArr[v] + 1 : 1;
		})
	
		//- 拖拉机 ，牌数必然大于3张
		let cardCount = cardsMap.length;
		if(cardCount < 4){
			return {isTrue: false};
		}
	
		//- 条件1：判断牌是否成对出现
		for(let i = 0; i < cardValueArr.length; ++i) {
			let v = cardValueArr[i];
			if(v && v != 2){
				return {isTrue: false};
			}
		}
	
		//- 条件2：判断所有牌色是否一致
		let tljType = DGZConstant.CardColor.Error;
		let haveZhu = false;
		for(let i = 0; i < cardsMap.length; ++i) {
			let v = cardsMap[i];
			//- 出2，7， 王外，第一个牌
			if(v[1] != 2 && v[1] != 7 && v[1] != 17 && v[1] != 18){
				if(tljType == DGZConstant.CardColor.Error){
					tljType = v[0];
				} else if(tljType != v[0]){
					return {isTrue: false};
				}
			}else{
				haveZhu = true;
			}
		}
		//- 全部均是常主
		if(tljType == DGZConstant.CardColor.Error){
			tljType = mainColor;
		//- 存在常主和非常主
		} else if(haveZhu){
			if(tljType != mainColor){
				return {isTrue: false};
			}
		}
	
		//- 条件3：判断牌值是否连续
		let cardTmp = [];
		//- 15, 16, 17, 18 19 //- 2
		//- 20 21, 17, 18 24 // 7
		//- 25, 26 小王， 大王
		for(let i = 0; i < cardsMap.length; i += 2) {
			if(cardsMap[i][1] == 2){
				if(cardsMap[i][0] == mainColor){
					cardTmp.push(19);
				} else {
					cardTmp.push(19 - cardsMap[i][0]);
				}
			} else if(cardsMap[i][1] == 7){
				if(cardsMap[i][0] == mainColor){
					cardTmp.push(24);
				}else {
					cardTmp.push(24 - cardsMap[i][0]);
				}
			} else if(cardsMap[i][1] == 17){
				cardTmp.push(25);
			} else if(cardsMap[i][1] == 18){
				cardTmp.push(26);
			}else{
				cardTmp.push(cardsMap[i][1]);
			}
		} 
		cardTmp.sort((a, b) => {
			return a - b;
		}); //- 先由小到大排序
		let lastCardsValue = -1;
		let minValue, maxValue = -1;
		for(let i = 0; i < cardTmp.length; ++i) {
			let v = cardTmp[i];
			maxValue = v;
			if(lastCardsValue == -1){
				lastCardsValue = v;
				minValue = lastCardsValue;
				maxValue = lastCardsValue;
			//- 判断从3到A是否连续
			} else if(lastCardsValue < 14){
				if(v - lastCardsValue == 1 || (v - lastCardsValue == 2 && v == 8)){
					lastCardsValue = v;
				}else {
					return {isTrue: false};
				}
			//- 判断是否存在从A到副2
			} else if(lastCardsValue == 14){
				if(v <= 18 && v - lastCardsValue <= 4){
					lastCardsValue = v;
				}else{
					return {isTrue: false};
				}
			//- 判断是否存在从副2到主2
			} else if(lastCardsValue >= 15 && lastCardsValue <= 18){
				if(v == 19){
					lastCardsValue = v;
				}else{
					return {isTrue: false};
				}
			//- 判断是否存在从主2到副7
			} else if(lastCardsValue == 19){
				if(v <= 23 && v - lastCardsValue <= 4){
					lastCardsValue = v;
				}else{
					return {isTrue: false};
				}			
			//- 判断是否存在从副7到主7
			} else if(lastCardsValue >= 20 && lastCardsValue <= 23){
				if(v == 24){
					lastCardsValue = v;
				}else{
					return {isTrue: false};
				}
			//- 判断从主7到大小王是否连续
			} else if(lastCardsValue >= 24){	
				if(v - lastCardsValue == 1){
					lastCardsValue = v;
				}else{
					return {isTrue: false};
				}		
			}
		}
		let ret= {
			sumCount: cardCount,
			cardType: tljType,
			minValue: minValue,
			maxValue: maxValue,
			cardTipType: cardsMap[0][0], //- 牌代表的类型，像2就代表常主
			cardTipValue: cardsMap[0][1], //- 牌值，主2//- 19
			allCardType: cardsMap
		}
		for(let i = 0; i < cardsMap.length; ++i) {
			if(cardsMap[i][1] == 2 || cardsMap[i][1] == 7 || cardsMap[i][0] == DGZConstant.CardColor.JokerKing){
				cardsMap[i][0] = mainColor;
			}
		}
		
		if(cardsMap[0][1] == 2 ){ 
			ret.cardTipType = mainColor;
			ret.cardTipValue = (ret.cardType == mainColor) ? 19 : (19 - ret.cardType);
		} else if(cardsMap[0][1] == 7){
			ret.cardTipType = mainColor;
			ret.cardTipValue = (ret.cardType == mainColor) ? 24 : (24 - ret.cardType);
		} else if(cardsMap[0][1] == 17 || cardsMap[0][1] == 18){
			ret.cardTipType = mainColor;
			ret.cardTipValue = cardsMap[0][1] + 8;
		}
		return {isTrue:true, ret:ret};
	}
	
	/**
	* @brief：判断是否是对子
	* @param[out]: bool: 是否是对子; ret.sumCount:牌总数量,ret.cardType：牌色（这里比为主色）
	* @parma[out]：ret.minValue, 牌值
	*/
	static isDouble(cardsMap, mainColor) {
		cardsMap = Utils.clone(cardsMap);
	
		//- 条件1 ：对子 ，牌数必然为2张
		let cardCount = cardsMap.length;
		if(cardCount != 2){
			return {isTrue: false};
		}
	
		//- 条件2 ：牌值一致
		if(cardsMap[0][1] != cardsMap[1][1]){
			return {isTrue: false};
		}
	
		//- 条件3 : 牌色一致
		if(cardsMap[0][0] != cardsMap[1][0]){
			return {isTrue: false};
		}
	
		let ret= {
			sumCount: cardCount,
			cardType: cardsMap[0][0],
			minValue: cardsMap[0][1],
			cardTipType: cardsMap[0][0], //- 牌代表的类型，像2就代表常主
			cardTipValue: cardsMap[0][1], //- 牌值，主2//- 19
			allCardType: cardsMap
		}
		for(let i = 0; i < cardsMap.length; ++i) {
			if(cardsMap[i][1] == 2 || cardsMap[i][1] == 7 || cardsMap[i][0] == DGZConstant.CardColor.JokerKing){
				cardsMap[i][0] = mainColor;
			}
		}
		
		//- 是否是常主
		if(cardsMap[0][1] == 2 ){ 
			ret.cardTipType = mainColor;
			ret.cardTipValue = (ret.cardType == mainColor) ? 19 : (19 - ret.cardType);
		} else if(cardsMap[0][1] == 7){
			ret.cardTipType = mainColor;
			ret.cardTipValue = (ret.cardType == mainColor) ? 24 : (24 - ret.cardType);
		} else if(cardsMap[0][1] == 17 || cardsMap[0][1] == 18){
			ret.cardTipType = mainColor;
			ret.cardTipValue = cardsMap[0][1] + 8;
		}
		return {isTrue:true, ret:ret};
	}
	
	/**
	* @brief：判断是否是单牌
	* @param[out]: bool: 是否是单牌; ret.sumCount:牌总数量,ret.cardType：牌色（这里比为主色）
	* @parma[out]：ret.minValue, 牌值
	*/
	static isSingle(cardsMap, mainColor) {
		cardsMap = Utils.clone(cardsMap);

		//- 条件1 ：单牌 ，牌数必然为1张
		let cardCount = cardsMap.length;
		if(cardCount != 1){
			return {isTrue: false};
		}
	
		let ret= {
			sumCount: cardCount,
			cardType: cardsMap[0][0],
			minValue: cardsMap[0][1],
			cardTipType: cardsMap[0][0], //- 牌代表的类型，像2就代表常主
			cardTipValue: cardsMap[0][1], //- 牌值，主2//- 19
			allCardType: cardsMap
		}
		for(let i = 0; i < cardsMap.length; ++i) {
			if(cardsMap[i][1] == 2 || cardsMap[i][1] == 7 || cardsMap[i][0] == DGZConstant.CardColor.JokerKing){
				cardsMap[i][0] = mainColor;
			}
		}
		//- 是否是常主
		if(cardsMap[0][1] == 2 ){ 
			ret.cardTipType = mainColor;
			ret.cardTipValue = (ret.cardType == mainColor) ? 19 : (19 - ret.cardType);
		} else if(cardsMap[0][1] == 7){
			ret.cardTipType = mainColor;
			ret.cardTipValue = (ret.cardType == mainColor) ? 24 : (24 - ret.cardType);
		} else if(cardsMap[0][1] == 17 || cardsMap[0][1] == 18){
			ret.cardTipType = mainColor;
			ret.cardTipValue = cardsMap[0][1] + 8;
		}
		return {isTrue:true, ret:ret};
	}
	
	static isError(cardsMap, mainColor) {
		cardsMap = Utils.clone(cardsMap);

		for(let i = 0; i < cardsMap.length; ++i) {
			if(cardsMap[i][1] == 2 || cardsMap[i][1] == 7 || cardsMap[i][0] == DGZConstant.CardColor.JokerKing){
				cardsMap[i][0] = mainColor;
			}
		}
		let ret = {
			allCardType: cardsMap
		}
		return {isTrue:true, ret:ret};
	}
	
	/**
	//- 2, 7, 王， 牌值转换
	*/
	static cardValueChange(cardsMap, mainColor) {
		let cardsValue1 = [];
		for(let i = 0; i < cardsMap.length; ++i) {
			if(cardsMap[i][1] == 2){
				cardsValue1[i] = (cardsMap[i][0] == mainColor) && 19 || (19 - cardsMap[i][0]);
			} else if(cardsMap[i][1] == 7){
				cardsValue1[i] = (cardsMap[i][0] == mainColor) && 24 || (24 - cardsMap[i][0]);
			} else if(cardsMap[i][0] == DGZConstant.CardColor.JokerKing) {
				cardsValue1[i] = cardsMap[i][1] + 24;
			} else {
				cardsValue1[i] = cardsMap[i][1];
			}
		}
		return cardsValue1;
	}

	static isCardZhu(cardMap, mainColor) {
		if(cardMap[0] != mainColor) {
			if(cardMap[1] != 2 && cardMap[1] != 7 && cardMap[0] != 5) {
				return false;
			}
		}

		return true;
	}

	static getCardType(cardsMap, mainColor) {
		let cardsNewMap = this.SortCards(cardsMap, mainColor);

		let cardTypeMap = [
			DGZConstant.Card_Type.TuoLaJi,
			DGZConstant.Card_Type.Double,
			DGZConstant.Card_Type.Single,
			DGZConstant.Card_Type.Line,
			DGZConstant.Card_Type.Error,
		];

		let cardTypeFuncMap = [
			this.isTuolaji.bind(this),
			this.isDouble.bind(this),
			this.isSingle.bind(this),
			this.isLine.bind(this),
			this.isError.bind(this)
		]

		let cardType = DGZConstant.Card_Type.Error;
		let cardValue = null;

		for(let index = 0; index < cardTypeMap.length; ++index) {
			let cardType = cardTypeMap[index];
			let func = cardTypeFuncMap[index];
			
			let ret = func(cardsNewMap, mainColor);
			if(ret.isTrue) {
				cardType = cardType;
				cardValue = ret.ret;

				return {
					cardType,
					cardValue
				}
			}
		}

		return {
			cardType,
			cardValue
		}
	}

	
    static getCardInfoByCardsMap(cardsMap) {
		this.print("getCardInfoByCardsMap, called:", cardsMap);
        let cardsInfo = [];
        for(let i = 1; i <= 5; ++i) {
            let cardInfo = {
                valueCountMap: [],
                countValueMap: []
            }
            cardsInfo[i] = cardInfo;
        }
        cardsMap.forEach(cardMap => {
            let cardInfo = cardsInfo[cardMap[0]];
            // 这里要加1的原因是牌型从0开始
            let arrv = cardInfo.valueCountMap;
            let arrn = cardInfo.countValueMap;
        
            // 将牌值对应数量+1
            let n = arrv[cardMap[1]] || 0;
            arrv[cardMap[1]] = n+1;

            // n数量对应的v牌值，置空
            if(arrn[n] && arrn[n][cardMap[1]]) {
                arrn[n][cardMap[1]] = null;
            }
            
            arrn[n+1] = arrn[n+1] || [];
            arrn[n+1][cardMap[1]] = true; 	
        })

		this.print("getCardInfoByCardsMap, result:", cardsInfo);
        return cardsInfo;
    }
    /**
    * @brief: 获取某花色牌数量
    */
    static getHandCardTypeCount(cardsInfo, mainColor, cardType) {
        let count = 0;
        if(cardType < 1 || cardType > 5) {
            return 0;
        }
        for(let i = 0; i < cardsInfo[cardType].valueCountMap.length; ++i) {
            // 注意除掉2,7
            if(cardsInfo[cardType].valueCountMap[i] && i != 2 && i!= 7 && i != 17 && i!= 18) { 
                count = count + cardsInfo[cardType].valueCountMap[i];
            }
        }
    
        // 主色还要算上2和7和王
        if(cardType == mainColor) {
            for(let j = 1; j <= 5; ++j) {
                for(let i = 0; i < cardsInfo[j].valueCountMap.length; ++i ) {
                    if(cardsInfo[j].valueCountMap[i] && (i == 2 || i == 7 || i == 17 || i == 18)) { 
                        count = count + cardsInfo[j].valueCountMap[i];
                    }
                }
            }
        }
    
        return count;
    }
    
    /**
    * @brief: 获取常主数量
    */
    static getNormalZhuCount(cardsInfo) {
        let count = 0;
    
        // 主色还要算上2和7和王
        for(let j = 1; j <= 5; ++j) {
            for(let i = 0; i<  cardsInfo[j].valueCountMap.length; ++i) {
                if(cardsInfo[j].valueCountMap[i] && (i == 2 || i == 7 || i == 17 || i == 18)) { 
                    count = count + cardsInfo[j].valueCountMap[i];
                }
            }
        }
    
        return count;
    }
    
    /**
    * @brief: 获取某花色所有牌
    */
    static getAllCardType(cardsInfo, mainColor, cardType) {
		this.print("getAllCardType, called:", cardsInfo, mainColor, cardType);
        let cardTipValue = [];
        if(cardType < 1 || cardType > 5) {
            return cardTipValue;
        }
    
        // 先抽单张
        let singleCards = this.getSingleType(cardsInfo, mainColor, false, cardType);
        for(let i = 0; i < singleCards.length; ++i) {
            cardTipValue.push(singleCards[i][0]);
        }
        let doubleCards = this.getDoubleType(cardsInfo, mainColor, false, cardType);
        for(let i = 0; i < doubleCards.length; ++i) {
            cardTipValue.push(doubleCards[i][1]);
            cardTipValue.push(doubleCards[i][1]);
        }
		this.print("getAllCardType, result:", cardTipValue);
        return cardTipValue;
    }
    
    /**
    * @brief: 获取某花色所有牌，对子只提起一次
    */
    static getAllCardTypeSingle(cardsInfo, mainColor, cardType) {
		this.print("getAllCardTypeSingle, called:", cardsInfo, mainColor, cardType);
        let cardTipValue = [];
        if(cardType < 1 || cardType > 5) {
            return cardTipValue;
        }
        // 先抽单张
        let singleCards = this.getSingleType(cardsInfo, mainColor, false, cardType);
        let doubleCards = this.getDoubleType(cardsInfo, mainColor, false, cardType);
        let tljCards = this.getTuolajiType(cardsInfo, mainColor, false, cardType);
        // 将对子整合成一维
        let tmpDouble = [];
        for(let i = 0; i < doubleCards.length; ++i) {
            tmpDouble.push(doubleCards[i][1]);
        }
        // 将拖拉机整合成一维
        let tmpTlj = [];
        for(let i = 0; i < tljCards.length; ++i) {
            for(let j = 0; j < tljCards[i].length; j += 2) {
                tmpTlj.push(tljCards[i][j]);
            }
        }
        // 扣除对子中的拖拉机
        for(let i = 0; i < tmpTlj.length; ++i) {
            for(let j = 0; j < tmpDouble.length; ++j) {
                if(tmpTlj[i] == tmpDouble[j]) {
                    tmpDouble.splice(j, 1);
                    break;
                }
            }
        }
    
        for(let i = 0; i < singleCards.length; ++i) {
            cardTipValue.push(singleCards[i][0]);
        }
        for(let i = 0; i < tmpDouble.length; ++i) {
            cardTipValue.push(tmpDouble[i]);
        }
        for(let i = 0; i < tmpTlj.length; ++i) {
            cardTipValue.push(tmpTlj[i]);
        }

		this.print("getAllCardTypeSingle, result:", cardTipValue);
        return cardTipValue;
    }
    
    /**
    * @brief: 判断需要某花色n张牌，是否有足够的单牌
    */
    static isNeedSingleCardOk(cardsInfo, mainColor, cardType, needCard) {
        let cardTipValue = [];
        if(cardType < 1 || cardType > 5) {
            return cardTipValue;
        }
        // 先抽单张
        let singleCards = this.getSingleType(cardsInfo, mainColor, false,cardType);
        // 单牌数量足够
        if(singleCards.length >= needCard) {
            return true;
        } else {
            return false;
        }
    }
    
    /**
    * @brief: 获取其他花色的牌
    */
    static getOtherCards(cardsInfo, mainColor, cardType, needCard) {
		this.print("DGZPokerhHelper.getOtherCards, called:", cardsInfo, mainColor, cardType, needCard);
        let otherCardTip = [];
        // 抽副牌
        for(let i = 1; i <= 5; ++i) {
            if(i != mainColor && i != cardType) {
                let tmp1 = [];
                if(this.isNeedSingleCardOk(cardsInfo, mainColor, i, needCard)) {
                    tmp1 = this.getAllCardTypeSingle(cardsInfo, mainColor, i);
                } else {
                    tmp1 = this.getAllCardType(cardsInfo, mainColor, i);
                }
                for(let j = 0; j < tmp1.length; ++j) {
                    otherCardTip.push(tmp1[j]);
                }
            }
        }
        // 抽主牌，如果本身花色是主牌，无需再次挑取主牌
        if(cardType == mainColor) {
            return otherCardTip;
        }
        let tmp1 = [];
        if(this.isNeedSingleCardOk(cardsInfo, mainColor, mainColor, needCard)) {
            tmp1 = this.getAllCardTypeSingle(cardsInfo, mainColor, mainColor);
        } else {
            tmp1 = this.getAllCardType(cardsInfo, mainColor, mainColor);
        }
        for(let j = 0; j < tmp1.length; ++j) {
            otherCardTip.push(tmp1[j]);
        }

		this.print("getOtherCards, result:", otherCardTip);
        return otherCardTip;
    }
    
    /**
    * @brief: 获得单牌
    * @param[in]: keyCardInfo // 牌的信息
    */
    static getSingle(cardsInfo, mainColor, isFirstOut, keyCardInfo) {
		this.print("getSingle, called:", cardsInfo, mainColor, isFirstOut, keyCardInfo);

        let cardTipValue = [];
        let canSelectAll = true;
        let canSelectTypeAll = 0; // 0 全部可选
        let canSelectCards = [];
        let mustOutCards = [];
    
        // 第一个出牌，按照 1. 副牌>主牌的顺序出牌。2. 副牌花色按照黑桃>红心>梅花>方块的顺序。
        if(isFirstOut) {
            // 副牌, 注意从大到小
        	for(let j = 1; j <= 5; ++j) {
                if(j != mainColor) {
                    let tipCard = this.getDoubleType(cardsInfo, mainColor, true, j);
                    for(let i = tipCard.length - 1; i >= 0; --i) {
                        cardTipValue.push(tipCard[i]);
                    }
                }
            }
            // 主牌
            let tipCard = this.getDoubleType(cardsInfo, mainColor, true, mainColor);
            for(let i = tipCard.length - 1; i >= 0; --i) {
                cardTipValue.push(tipCard[i]);
            }
            canSelectAll = true;
        } else {
            // 出牌, 注意从小到大
            // 先判断是否该花色还有单牌
            let count = this.getHandCardTypeCount(cardsInfo, mainColor, keyCardInfo.cardType);
            if(count >= 1) {
                // 先从单牌中抽
                let tipCard = this.getSingleType(cardsInfo, mainColor, false,keyCardInfo.cardType);
                for(let i = 0; i < tipCard.length; ++i) {
                    cardTipValue.push(tipCard[i]);
                }  
                // 对牌，注意已包含拖拉机情况
                let tipCard1 = this.getDoubleType(cardsInfo, mainColor, false, keyCardInfo.cardType);
                for(let i = 0; i < tipCard1.length; ++i) {
                    cardTipValue.push([tipCard1[i][0]]);
                }  
                // 选出可以选择的牌，注意可选择的牌与提示的牌，不大一致
                for(let i = 0; i < tipCard.length; ++i) {
                    canSelectCards.push(tipCard[i][0]);
                } 
                for(let i = 0; i < tipCard1.length; ++i) {
                    canSelectCards.push(tipCard1[i][0]);
                    canSelectCards.push(tipCard1[i][0]);
                }  
                canSelectCards.sort();            
                canSelectAll = false; 
                canSelectTypeAll = 1; // 该花色所有牌可选 
                // 该张牌必出
                if(count == 1) {
                    mustOutCards = canSelectCards[0];
                }
            } else {
                // 没有该类型牌
                canSelectAll = true;                
                canSelectTypeAll = 0; // 所有牌全部可选 
                
                // 先从主牌抽
                let tipCard = this.getSingleType(cardsInfo, mainColor, false,mainColor);
                for(let i = 0; i < tipCard.length; ++i) {
                    cardTipValue.push(tipCard[i]);
                }  
                let tipCard1 = this.getDoubleType(cardsInfo, mainColor, false, mainColor);
                for(let i = 0; i < tipCard1.length; ++i) {
                    cardTipValue.push([tipCard1[i][0]]);
                }
    
                // 抽副牌
                for(let j = 1; j <= 5; ++j ) {
                    if(j != mainColor && j != keyCardInfo.cardType) {
                        let tipCard = this.getSingleType(cardsInfo, mainColor, false,j);
                        for(let i = 0; i < tipCard.length; ++i) {
                            cardTipValue.push(tipCard[i]);
                        }  
                        let tipCard1 = this.getDoubleType(cardsInfo, mainColor, false, j);
                        for(let i = 0; i < tipCard1.length; ++i) {
                            cardTipValue.push([tipCard1[i][0]]);
                        }
                    }
                }
            }
        }

		this.print("getSingle, result:", cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, mustOutCards);
        return {cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, mustOutCards};
    }
    
    /**
    * @brief: 获得某花色单牌
    * @param[in]: cardType: 牌型， isFirstOut // 是否是本轮第一个出牌
    */
    static getSingleType(cardsInfo, mainColor, isFirstOut, cardType) {
		this.print("getSingleType, called:", cardsInfo, mainColor, isFirstOut, cardType);
        let cardTipValue = [];
        if(cardType < 1 || cardType > 5) {
            return cardTipValue;
        }
        // 3 到 A
        let lastCardValue = 0;
        for(let i = 0; i < cardsInfo[cardType].valueCountMap.length; ++i) {
            if(cardsInfo[cardType].valueCountMap[i] && 1 == cardsInfo[cardType].valueCountMap[i] 
                && i <= 14 && i > lastCardValue && i != 2 && i != 7) {
                let byte = this.valueConvert(i, cardType - 1); 
                cardTipValue.push([byte]);
            }
        } 
        // 如果该牌是主牌，要提取2,7，王
        if(cardType == mainColor) {
            let specCard = [2, 7, 17, 18];
            for(let i = 0; i < specCard.length; ++i) {
                for(let j = 1; j <= 5; ++j) {
                    if(cardsInfo[j].valueCountMap[specCard[i]] && 1 == cardsInfo[j].valueCountMap[specCard[i]]) {
						let byte = this.valueConvert(specCard[i], j - 1); 
                        cardTipValue.push([byte]);
                    }
                }
            }
        }
            
        //排序，有大到小
    //	table.sort(cardTipValue,function(a,b)
    //		return a>b;
    //	});
    
		this.print("getSingleType, result:", cardTipValue);
        return cardTipValue;
    }
    
    /**
    * @brief: 获得对牌
    */
    static getDouble(cardsInfo, mainColor, isFirstOut, keyCardInfo) {    
		this.print("getDouble, called:", cardsInfo, mainColor, isFirstOut, keyCardInfo);

        let cardTipValue = [];
        let canSelectAll = true;
        let canSelectTypeAll = 0;
        let canSelectCards = [];
        let mustOutCards = [];
    
        // 第一个出牌，按照 1. 副牌>主牌的顺序出牌。2. 副牌花色按照黑桃>红心>梅花>方块的顺序。
        if(isFirstOut) {
            // 副牌
            for(let j = 1; j <= 5; ++j) {
                if(j != mainColor) {
                    let tipCard = this.getDoubleType(cardsInfo, mainColor, true, j);
                    for(let i = tipCard.length - 1; i >= 0; --i) {
                        cardTipValue.push(tipCard[i]);
                    }
                }
            }
            // 主牌
            let tipCard = this.getDoubleType(cardsInfo, mainColor, true, mainColor);
            for(let i = tipCard.length - 1; i >= 0; --i) {
                cardTipValue.push(tipCard[i]);
            }
            canSelectAll = true;
        } else {
            // 出牌, 注意从小到大
            // 先判断是否该花色还有对牌
            let count = this.getHandCardTypeCount(cardsInfo, mainColor, keyCardInfo.cardType);
            if(count >= 2) {
                // 对牌，注意已包含拖拉机情况
                let tipCard1 = this.getDoubleType(cardsInfo, mainColor, false, keyCardInfo.cardType);
                canSelectAll = false;  
                // 只存在单牌  
                if(tipCard1.length == 0) {
                    canSelectTypeAll = 1;    // 该花色全部可选
                    let tipCard = this.getSingleType(cardsInfo, mainColor, false,keyCardInfo.cardType);
                    for(let i = 0; i < tipCard.length; ++i) {
                        canSelectCards.push(tipCard[i][0]);
                    } 
                    // 从这些单牌中，排列组合2组
                    // 将tipCard排序成一维数组
                    let tmp = [];
                    for(let i = 0; i < tipCard.length; ++i) {
                        tmp.push(tipCard[i][0]);
                    }
                    tipCard = this.combinationSingle(tmp, 2);
                    for(let i = 0; i < tipCard.length; ++i) {
                        cardTipValue.push(tipCard[i]);
                    }  
                    if(count == 2) {
                        mustOutCards = canSelectCards[0];
                    }   
                } else {
                    canSelectTypeAll = 2;    // 只能选择该花色对子
                    for(let i = 0; i < tipCard1.length; ++i) {
                        cardTipValue.push(tipCard1[i]);
                    }  
                    // 选出可以选择的牌，注意可选择的牌与提示的牌，不大一致
                    for(let i = 0; i < tipCard1.length; ++i) {
                        canSelectCards.push(tipCard1[i][0]);
                        canSelectCards.push(tipCard1[i][0]);
                    }                               
                    canSelectCards.sort();   
                    if(count == 2) {
                        mustOutCards = canSelectCards[0];
                    }         
                }
            } else if( 1 == count) {
                // 该类型牌数量不够
                canSelectAll = true; 
                canSelectTypeAll = 4; // 该花色牌必选
                // 还需要几张其他牌
                let otherNeed = keyCardInfo.sumCount - count;
                // 将该花色唯一一张牌抽出来
                let onlyCard = this.getSingleType(cardsInfo, mainColor, false,keyCardInfo.cardType);        
                // 获取其他牌所有牌
                let otherCardTip = this.getOtherCards(cardsInfo, mainColor, keyCardInfo.cardType, otherNeed);
                let tipCard = this.combinationSingle(otherCardTip, 1);
                // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...}
                // 插入cardTipType
                for(let i = 0; i < tipCard.length; ++i) {
					if(onlyCard[0]) {
						tipCard[i].push(onlyCard[0][0]);
					}
                }   
                for(let i = 0; i < tipCard.length; ++i) {
                    cardTipValue.push(tipCard[i]);
                }
                mustOutCards = onlyCard[0];
            // 没有改类型牌
            } else if( 0 == count) {
                canSelectAll = true;   
                canSelectTypeAll = 0; // 所有牌可选
                // 还需要几张其他牌
                let otherNeed = keyCardInfo.sumCount - count;
                // 优先出可出类型，及主牌对
                let tipCard1 = this.getDoubleType(cardsInfo, mainColor, false, mainColor);
                for(let i = 0; i < tipCard1.length; ++i) {
                    cardTipValue.push(tipCard1[i]);
                } 
                // 获取其他牌所有牌
                let otherCardTip = this.getOtherCards(cardsInfo, mainColor, keyCardInfo.cardType, otherNeed);
                let tipCard = this.combinationSingle(otherCardTip, otherNeed);
                // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...} 
                for(let i = 0; i < tipCard.length; ++i) {
                    cardTipValue.push(tipCard[i]);
                }            
            }
        }
    
		this.print("getDouble, result:", cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, mustOutCards);
        return {cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, mustOutCards};
    }
    
    /**
    * @brief: 获得某花色对牌
    * @param[in]: cardType: 牌型， isFirstOut // 是否是本轮第一个出牌
    */
    static getDoubleType(cardsInfo, mainColor, isFirstOut, cardType) {
		this.print("getDoubleType, called:", cardsInfo, mainColor, isFirstOut, cardType);
        let cardTipValue = [];
        if(cardType < 1 || cardType > 5) {
            return cardTipValue;
        }
        // 第一个出牌，不拆牌
        let lastCardValue = 0;
        for(let i = 0; i < cardsInfo[cardType].valueCountMap.length; ++i) {
            if(cardsInfo[cardType].valueCountMap[i] && 2 == cardsInfo[cardType].valueCountMap[i] 
                && i <= 14 && i > lastCardValue && i != 2 && i != 7) { 
                let byte = this.valueConvert(i, cardType - 1); 
                cardTipValue.push([byte, byte]);
            }
        } 
        // 如果该牌是主牌，要提取2,7，王
        if(cardType == mainColor) {
            let specCard = [2, 7, 17, 18];
            for(let i = 0; i<specCard.length; ++i) {
                for(let j = 1; j <= 5; ++j) {
                    if(cardsInfo[j].valueCountMap[specCard[i]] && 2 == cardsInfo[j].valueCountMap[specCard[i]]) { 
                        let byte = this.valueConvert(specCard[i], j - 1); 
                        cardTipValue.push([byte, byte]);
                    }
                }
            }	
        }
    
        //排序，有大到小
    //	table.sort(cardTipValue,function(a,b)
    //		return a[a]>b[b];
    //	});
    
		this.print("getDoubleType, result:", cardTipValue);
        return cardTipValue;
    }
    
    /**
    * @brief: 获得拖拉机
    */
    static getTuolaji(cardsInfo, mainColor, isFirstOut, keyCardInfo) {
		this.print("getTuolaji, called:", cardsInfo, mainColor, isFirstOut, keyCardInfo);
        let cardTipValue = [];
        let canSelectAll = true;
        let canSelectTypeAll = 1;
        let doubleNeedNum = 0;
        let canSelectCards = [];
        let mustOutCards = []; 
    
        // 第一个出牌，按照 1. 副牌>主牌的顺序出牌。2. 副牌花色按照黑桃>红心>梅花>方块的顺序。
        if(isFirstOut) {
            // 副牌
            for(let j = 1; j <= 5; ++j) {
                if(j != mainColor) {
                    let tipCard = this.getTuolajiType(cardsInfo, mainColor, true, j);
                    for(let i = tipCard.length - 1; i >= 0; --i) {
                        cardTipValue.push(tipCard[i]);
                    }
                }
            }
            // 主牌
            let tipCard = this.getTuolajiType(cardsInfo, mainColor, true, mainColor);
            for(let i = tipCard.length - 1; i >= 0; --i) {
                cardTipValue.push(tipCard[i]);
            }
            canSelectAll = true;
        } else {
            // 出牌, 注意从小到大
            // 先判断是否该花色还有对牌
            let count = this.getHandCardTypeCount(cardsInfo, mainColor, keyCardInfo.cardType);
            if(count >= keyCardInfo.sumCount) {
                let tipCardTuolaji = this.getTuolajiType(cardsInfo, mainColor, false, keyCardInfo.cardType);
                canSelectAll = false; 
                let haveTuolaji = false; 
                if(tipCardTuolaji.length != 0) {
                    for(let i = 0; i < tipCardTuolaji.length; ++i) {
                        if(tipCardTuolaji[i].length >= keyCardInfo.sumCount) {
                            haveTuolaji = true;
                            canSelectTypeAll = 3; // 该花色只能选择拖拉机
    
                            for(let j = 0; j <Math.floor((tipCardTuolaji[i].length - keyCardInfo.sumCount) / 2 + 1); ++j) {
                                let tmp1 = [];
                                for(let m = j * 2 - 2; m < j*2-2 +  keyCardInfo.sumCount; ++m) {
                                    tmp1.push(tipCardTuolaji[i][m]);
                                }
                                cardTipValue.push(tmp1);
                            }
                            // 选出可以选择的牌
                            for(let j = 0; j < tipCardTuolaji[i].length; ++j) {
                                canSelectCards.push(tipCardTuolaji[i][j]);
                            } 
                        }
                    }  
                }
    
                //- 是否有合理拖拉机了
                if(cardTipValue.length == 1) {
                    mustOutCards = cardTipValue;
                }
    
                // 不存在合理拖拉机
                if(!haveTuolaji) {
                    // 判断是否存在对子
                    let tipCardDouble = this.getDoubleType(cardsInfo, mainColor, false, keyCardInfo.cardType); 
                    let tipCardSingle = this.getSingleType(cardsInfo, mainColor, false,keyCardInfo.cardType);
                    // 对子有些均可选
                    for(let i = 0; i <tipCardDouble.length; ++i) {
                        canSelectCards.push(tipCardDouble[i][0]);
                        canSelectCards.push(tipCardDouble[i][0]);
                    }
                    // 对子足够
                    if(tipCardDouble.length >= keyCardInfo.sumCount / 2) {
                        canSelectTypeAll = 5; // 对子必选
                        doubleNeedNum = Math.floor(keyCardInfo.sumCount / 2);
                        // 从这些对牌中，排列组合keyCardInfo.sumCount组
                        let tmp = [];
                        for(let i = 0; i < tipCardDouble.length; ++i) {
                            tmp.push(tipCardDouble[i]);
                        }
                        let tipCard = this.combinationSingle(tmp, Math.floor(keyCardInfo.sumCount / 2));
                        // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...}
                        for(let i = 0; i < tipCard.length; ++i) {
                            let tmp1 = [];
                            for(let j = 0; j < tipCard[i].length; ++j) {
                                tmp1.push(tipCard[i][j][0]);
                                tmp1.push(tipCard[i][j][0]);
                            }
                            cardTipValue.push(tmp1);
                        } 
                        //- 是否有合理对子了
                        if(cardTipValue.length == 1) {
                            mustOutCards = cardTipValue;
                        }
                    // 对子不足够
                    } else {
                        canSelectTypeAll = 5; // 对子必选
                        doubleNeedNum = Math.floor(keyCardInfo.sumCount / 2);
                        // 单牌均可选
                        for(let i = 0; i <tipCardSingle.length; ++i) {
                            canSelectCards.push(tipCardSingle[i][0]);
                        }
                        // 还需要多少张单牌
                        let singleNeed = keyCardInfo.sumCount - tipCardDouble.length * 2;
                        let tmp1 = [];
                        for(let i = 0; i <tipCardSingle.length; ++i) {
                            tmp1.push(tipCardSingle[i][0]);
                        }
                        let tipCard = this.combinationSingle(tmp1, singleNeed);
                        // tipCard 格式： {[1] = {5, 6}, [2] = {8, 9} ... }
                        //- 将所有对子放在一起：例如 tipCardDouble = {[1] = {10, 10}, [2] = {11, 11} } //> {10, 10, 11, 11}
                        let doubleTmp = [];
                        for(let i = 0; i <tipCardDouble.length; ++i) {
                            doubleTmp.push(tipCardDouble[i][0]);
                            doubleTmp.push(tipCardDouble[i][0]);
                        }
                        // 插入dobleTmp
                        for(let i = 0; i < tipCard.length; ++i) {
                            for(let j = 0; j < doubleTmp.length; ++j) {
                                tipCard[i].push(doubleTmp[j]);
                            }
                        }  
                        for(let i = 0; i < tipCard.length; ++i) {
                            cardTipValue.push(tipCard[i]);
                        }
                        //- 是否只有一种提示
                        if(cardTipValue.length == 1) {
                            mustOutCards = cardTipValue;
                        } else {
                            mustOutCards = doubleTmp;
                        }
                    }
                }
            // 牌不够，因此没有可出牌型
            } else if( count < keyCardInfo.sumCount && count >= 1) {
                // 该类型牌数量不够
                canSelectAll = true; 
                canSelectTypeAll = 4; // 该花色牌必选
                let otherNeed = keyCardInfo.sumCount - count;
                // 将该花色所有牌抽出来
                let cardTipType = this.getAllCardType(cardsInfo, mainColor, keyCardInfo.cardType);
                
                // 获取其他牌所有牌
                let otherCardTip = this.getOtherCards(cardsInfo, mainColor, keyCardInfo.cardType, otherNeed);
                // 还需要几张其他牌
                let tipCard = this.combinationSingle(otherCardTip, otherNeed);
                // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...}
                // 插入cardTipType
                for(let i = 0; i < tipCard.length; ++i) {
                    for(let j = 0; j < cardTipType.length; ++j) {
                        tipCard[i].push(cardTipType[j]);
                    }
                }   
                for(let i = 0; i < tipCard.length; ++i) {
                    cardTipValue.push(tipCard[i]);
                }
                mustOutCards = cardTipType;
            // 没有改该类型牌
            } else if( 0 == count) {
                canSelectAll = true; 
                canSelectTypeAll = 0; // 所有牌可选
                // 还需要几张其他牌
                let otherNeed = keyCardInfo.sumCount - count;
                // 需要判断是否存在可出牌型，即主牌是否存在拖拉机
                let tipCardTuolaji = this.getTuolajiType(cardsInfo, mainColor, false, mainColor);
                let haveTuolaji = false; 
                if(tipCardTuolaji.length != 0) {
                    for(let i = 0; i < tipCardTuolaji.length; ++i) {
                        if(tipCardTuolaji[i].length >= keyCardInfo.sumCount) {
                            haveTuolaji = true;
                            for(let j = 0; j < Math.floor((tipCardTuolaji[i].length - keyCardInfo.sumCount) / 2 + 1); ++j) {
                                let tmp1 = [];
                                for(let m = j * 2 - 2; m < j*2-2 +  keyCardInfo.sumCount; ++j) {
                                   tmp1.push(tipCardTuolaji[i][m]);
                                }
                                cardTipValue.push(tmp1);
                            }
                            // 选出可以选择的牌
                            for(let j = 0; j <tipCardTuolaji[i].length; ++j) {
                                canSelectCards.push(tipCardTuolaji[i][j]);
                            } 
                        }
                    }  
                }   
    //            // 不存在合理主牌拖拉机
    //            if(!haveTuolaji) {
                    // 获取其他牌所有牌
                    let otherCardTip = this.getOtherCards(cardsInfo, mainColor, keyCardInfo.cardType, otherNeed);
                    let tipCard = this.combinationSingle(otherCardTip, otherNeed);
                    // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...} 
                    for(let i = 0; i < tipCard.length; ++i) {
                        cardTipValue.push(tipCard[i]);
                    }            
    //            }           
            }
        }

		this.print("getTuolaji, result:", cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, doubleNeedNum, mustOutCards);
        return {cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, doubleNeedNum, mustOutCards};
    }
    
    /**
    * @brief: 获得拖拉机, 这里代码写的很冗余，先实现功能，稍候优化
    */
    static getTuolajiType(cardsInfo, mainColor, isFirstOut, cardType) {
		this.print("getTuolajiType, called:", cardsInfo, mainColor, isFirstOut, cardType);
        let cardTipValue = [];
        if(cardType < 1 || cardType >5) {
            return cardTipValue;
        }
        // 第一个出牌，不拆牌
        // 不是主牌，不用考虑2 7 王
        let lastTipValue = -1;
        let minCardValue = -1;
        let maxCardValue = -1;
        let lastCardValue = 0;
        for(let i = 0; i < cardsInfo[cardType].valueCountMap.length; ++i) {
            if(cardsInfo[cardType].valueCountMap[i] && 2 == cardsInfo[cardType].valueCountMap[i] 
                && i <= 14 && i > lastCardValue && i != 2 && i != 7) { 
                if(lastTipValue == -1) {
                    lastTipValue = i;
                    minCardValue = i;
                    maxCardValue = i;
                // 特殊考虑66 88   情况
                } else if( i - lastTipValue == 1 || ( i - lastTipValue == 2 && i == 8)) {
                    maxCardValue = i;
                    lastTipValue = i;
                //- 中间不连续了
                } else {
                    //判断之前是否构成了拖拉机
                    if(maxCardValue - minCardValue >= 1) {
                        let tmp = [];
                        for(let j = minCardValue; j <= maxCardValue; ++j) {
                            if(j != 7) {
                                let byte = this.valueConvert(j, cardType - 1); 
                                tmp.push(byte);
                                tmp.push(byte);
                            }
                        }
                        cardTipValue.push(tmp);
                    }
                    lastTipValue = i;
                    minCardValue = i;
                    maxCardValue = i;
                }
            }
        }
        //判断之前是否构成了拖拉机
        let tmp = [];
        if(cardType != mainColor) {
            if(maxCardValue - minCardValue >= 1) {
                for(let i = minCardValue; i <= maxCardValue; ++i) {
                    if(i != 7) {
                        let byte = this.valueConvert(i, cardType - 1); 
                        tmp.push(byte);
                        tmp.push(byte);
                    }
    
                }
                cardTipValue.push(tmp);
            }
        //- 主牌情况, 继续探讨 2 7 王 的情况
        } else {
            //- 注意是0，只要存在AA即可
            let AFinish = false;  // 是否已A结尾
            if(maxCardValue - minCardValue >= 0 && maxCardValue > 0) {
                for(let i = minCardValue; i <= maxCardValue; ++i) {
                    if(i != 7) {
                        let byte = this.valueConvert(i, cardType - 1); 
                        tmp.push(byte);
                        tmp.push(byte);
                        if(i == 14) {
                            AFinish = true;
                        }
                    }
                }
            }
    
            // 是否存在副2 和 副7
            let fu2 = [];
            let fu7 = [];
            for(let j = 1; j <= 5; ++j) {
                if(j != mainColor) {
                    let specCard = [2, 7];
                    for(let i = 0; i <specCard.length; ++i) {
                        if(cardsInfo[j].valueCountMap[specCard[i]] && 
                            2 == cardsInfo[j].valueCountMap[specCard[i]] ) {
                            if(i == 1) {
                                if(fu2.length < 1) {
                                    let byte = this.valueConvert(specCard[i], j - 1); 
                                    fu2.push([byte, byte]);
                                }
                            } else {
                                if(fu7.length < 1) {
                                    let byte = this.valueConvert(specCard[i], j - 1); 
                                    fu7.push([byte, byte]);
                                }
                            } 
                        }
                    }
                }
            }
            // 存在主2
            let zhu2Tmp = [];
            if(cardsInfo[mainColor].valueCountMap[2] && 2 == cardsInfo[mainColor].valueCountMap[2] ) {
                let byte = this.valueConvert(2, mainColor - 1); 
                zhu2Tmp.push(byte);
                zhu2Tmp.push(byte);
            }
            let zhu7Tmp = [];
            if(cardsInfo[mainColor].valueCountMap[7] && 2 == cardsInfo[mainColor].valueCountMap[7] ) {
                let byte = this.valueConvert(7, mainColor - 1); 
                zhu7Tmp.push(byte);
                zhu7Tmp.push(byte);
            }		
            let xiaoWangTmp = [];
            if(cardsInfo[5].valueCountMap[17] && 2 == cardsInfo[5].valueCountMap[17] ) {
                let byte = this.valueConvert(17, mainColor - 1); 
                xiaoWangTmp.push(byte);
                xiaoWangTmp.push(byte);
            }	
            let daWangTmp = [];
            if(cardsInfo[5].valueCountMap[18] && 2 == cardsInfo[5].valueCountMap[18] ) {
                let byte = this.valueConvert(18, mainColor - 1); 
                daWangTmp.push(byte);
                daWangTmp.push(byte);
            }			
            //- 判断到副2是否存在拖拉机
            let tofu2 = [];
            if(tmp.length != 0 && fu2.length != 0 && AFinish) {
                //插入fu2，注意fu2是多维
                for(let j = 0; j < fu2.length; ++j) {
                    //插入tmp
                    let tmp1 = [];
                    for(let i = 0; i < tmp.length; ++i) {
                        tmp1.push(tmp[i]);
                    }
                    for(let i = 0; i < fu2[j].length; ++i) {
                        tmp1.push(fu2[j][i]);
                    }
                    tofu2.push(tmp1); 
                }
            }
            // 存在tozhu2, 就不存在 tofu2
            if(tofu2.length != 0) {
                tmp = [];
            }
            // 判断到主2是否连续
            let tozhu2 = [];
            if(zhu2Tmp.length != 0) {
                if(tofu2.length != 0) {
                    for(let i = 0; i < tofu2.length; ++i) {
                        for(let j = 0; j < zhu2Tmp.length; ++j) {
                            tofu2[i].push(zhu2Tmp[j]);
                        }
                    }
                    tozhu2 = tofu2;
                } else if( fu2.length != 0) {
                    //插入fu2，注意fu2是多维
                    for(let j = 0; j < fu2.length; ++j) {
                        //插入tmp
                        let tmp1 = [];
                        for(let i = 0; i < fu2[j].length; ++i) {
                            tmp1.push(fu2[j][i]);
                        }
                        for(let i = 0; i < zhu2Tmp.length; ++i) {
                            tmp1.push(zhu2Tmp[i]);
                        }
                        tozhu2.push(tmp1); 
                    }   
                }
            }
            // 存在tozhu2, 就不存在 tofu2
            if(tozhu2.length != 0) {
                tofu2 = [];
            }
            // 判断到副7是否连续
            let tofu7 = [];
            if(fu7.length != 0) {
                if(tozhu2.length != 0) {
                    for(let i = 0; i < tozhu2.length; ++i) {
                        for(let j = 0; j < fu7.length; ++j) {
                            for(let m  = 0; m < fu7[j].length; ++m) {
                                tozhu2[i].push(fu7[j][m]);
                            }
                        }
                    }
                    tofu7 = tozhu2;
                } else if( zhu2Tmp.length != 0) {
                    //插入fu2，注意fu2是多维
                    for(let j = 0; j < fu7.length; ++j) {
                        //插入tmp
                        let tmp1 = [];
                        for(let i = 0; i < zhu2Tmp.length; ++i) {
                            tmp1.push(zhu2Tmp[i]);
                        }
                        for(let i = 0; i < fu7[j].length; ++i) {
                            tmp1.push(fu7[j][i]);
                        }
                        tofu7.push(tmp1); 
                    }   
                }
            }  
            // 存在tofu7, 就不存在 tozhu2
            if(tofu7.length != 0) {
                tozhu2 = [];
            }   
            // 判断到主7是否连续
            let tozhu7 = [];
            if(zhu7Tmp.length != 0) {
                if(tofu7.length != 0) {
                    for(let i = 0; i < tofu7.length; ++i) {
                        for(let j = 0; j < zhu7Tmp.length; ++j) {
                            tofu7[i].push(zhu7Tmp[j]);
                        }
                    }
                    tozhu7 = tofu7;
                } else if( fu7.length != 0) {
                    //插入fu7，注意fu7是多维
                    for(let j = 0; j < fu7.length; ++j) {
                        //插入tmp
                        let tmp1 = [];
                        for(let i = 0; i < fu7.length[j]; ++i) {
                            tmp1.push(fu7[j][i]);
                        }
                        for(let i = 0; i < zhu7Tmp.length; ++i) {
                            tmp1.push(zhu7Tmp[i]);
                        }
                        tozhu7.push(tmp1); 
                    }   
                }
            }  
            // 存在tozhu7, 就不存在 tofu7
            if(tozhu7.length != 0) {
                tofu7 = [];
            } 
            // 判断到小王是否连续
            let toxiaowang = [];
            if(xiaoWangTmp.length != 0) {
                if(tozhu7.length != 0) {
                    for(let i = 0; i < tozhu7.length; ++i) {
                        for(let j = 0; j < xiaoWangTmp.length; ++j) {
                            tozhu7[i].push(xiaoWangTmp[j]);
                        }
                    }
                    toxiaowang = tozhu7;
                } else if( zhu7Tmp.length != 0) {
                    let tmp1 = [];
                    for(let i = 0; i < zhu7Tmp.length; ++i) {
                        tmp1.push(zhu7Tmp[i]);
                    }
                    for(let i = 0; i < xiaoWangTmp.length; ++i) {
                        tmp1.push(xiaoWangTmp[i]);
                    }
                    toxiaowang.push(tmp1); 
                }
            }  
            // 存在toxiaowang, 就不存在 tozhu7
            if(toxiaowang.length != 0) {
                tozhu7 = [];
            } 
            // 判断到大王是否连续
            let todawang = [];
            if(daWangTmp.length != 0) {
                if(toxiaowang.length != 0) {
                    for(let i = 0; i < toxiaowang.length; ++i) {
                        for(let j = 0; j < daWangTmp.length; ++j) {
                            toxiaowang[i].push(daWangTmp[j].length);
                        }
                    }
                    todawang = toxiaowang;
                } else if( xiaoWangTmp.length != 0) {
                    let tmp1 = [];
                    for(let i = 0; i < xiaoWangTmp.length; ++i) {
                        tmp1.push(xiaoWangTmp[i]);
                    }
                    for(let i = 0; i < daWangTmp.length; ++i) {
                        tmp1.push(daWangTmp[i]);
                    }
                    todawang.push(tmp1); 
                }
            }  
            // 存在todawang, 就不存在 toxiaowang
            if(todawang.length != 0) {
                toxiaowang = [];
            }   
            // 插入   cardTipValue
            if(tmp.length >= 4) {
                cardTipValue.push(tmp);
            } 
            if(tofu2.length != 0) {
                for(let i = 0; i < tofu2.length; ++i) {
                    cardTipValue.push(tofu2[i]);
                }
            } 
            if(tozhu2.length != 0) {
                for(let i = 0; i < tozhu2.length; ++i) {
                    cardTipValue.push(tozhu2[i]);
                }
            }   
            if(tofu7.length != 0) {
                for(let i = 0; i < tofu7.length; ++i) {
                    cardTipValue.push(tofu7[i]);
                }
            }
            if(tozhu7.length != 0) {
                for(let i = 0; i < tozhu7.length; ++i) {
                    cardTipValue.push(tozhu7[i]);
                }
            }  
            if(toxiaowang.length != 0) {
                for(let i = 0; i < toxiaowang.length; ++i) {
                    cardTipValue.push(toxiaowang[i]);
                }
            }  
            if(todawang.length != 0) {
                for(let i = 0; i < todawang.length; ++i) {
                    cardTipValue.push(todawang[i]);
                }
            }                                                                                                 
    
        }
    //	//排序，有大到小
    //	table.sort(cardTipValue,function(a,b)
    //		return a[a]>b[b];
    //	});
    
		this.print("getTuolajiType, result:", cardTipValue);
        return cardTipValue;
    }
    
    /**
    * @brief: 获得甩牌
    */
    static getLine(cardsInfo, mainColor, isFirstOut, keyCardInfo) {
		this.print("getLine, called:", cardsInfo, mainColor, isFirstOut, keyCardInfo);
        let cardTipValue = [];
        let canSelectAll = true;
        let canSelectTypeAll = 0;
        let canSelectCards = [];
        let mustOutCards = [];
    
        // 出牌, 注意从小到大
        let count = this.getHandCardTypeCount(cardsInfo, mainColor, keyCardInfo.cardType);
        if(count >= keyCardInfo.sumCount) {
            canSelectAll = false; 
            canSelectTypeAll = 1;
            // 对牌，注意已包含拖拉机情况
            let tipCardSingle = this.getSingleType(cardsInfo, mainColor, false,keyCardInfo.cardType);
            let tipCardTlj    = this.getTuolajiType(cardsInfo, mainColor, false, keyCardInfo.cardType);
            let tipCardDouble = this.getDoubleType(cardsInfo, mainColor, false, keyCardInfo.cardType);
            let doubleNum = tipCardDouble.length; // 拥有的对子数量
            // 将对子中的拖拉机去掉
            for(let i = 0; i < tipCardTlj.length; ++i) {
                for(let j = 0; j < tipCardTlj[i].length; j += 2) {
                    for(let m  = 0; m < tipCardDouble.length; ++m) {
                        if(tipCardDouble[m][0] ==  tipCardTlj[i][j]) {
                            tipCardDouble.splice(j, 1);
                            break;
                        }  
                    }
                }
            }        
    
            let allTypeCard = [];
            let needDoubleNum = 0; // 需要对子，拖拉机也算计入对子中
            // 1. 分析计算拖拉机情况
            let tljNeed = 0; // 用于计算拖拉机需要多少对子凑
            for(let i = 0; i < keyCardInfo.tljInfo.length; ++i) {
                needDoubleNum = needDoubleNum + keyCardInfo.tljInfo[i] + 1;
                for(let m  = 0; m < tipCardTlj.length; ++m) {
                    if(tipCardTlj[m].length >= (keyCardInfo.tljInfo[i]+1)) {
                        for(let n = 0; n < tipCardTlj[m].length; ++n) {
                            allTypeCard.push(tipCardTlj[m][n]);
                        }
                        tipCardTlj.splice(m, 1);
                        break;
                    }
                }
            }
            // 将剩余拖拉机全部并入对子中
            for(let m  = 0; m < tipCardTlj.length; ++m) {
                for(let j = 0; j < tipCardTlj[m].length; j += 2) {
                    let mm = [];
                    mm.push(tipCardTlj[m][j]);
                    mm.push(tipCardTlj[m][j+1]);
                    tipCardDouble.push(mm);
                }
            }
            tipCardTlj = [];
            // 对子
            needDoubleNum = needDoubleNum + keyCardInfo.doubleNum;
            for(let i = 0; i < keyCardInfo.doubleNum; ++i) {
                for(let j = 0; j < tipCardDouble.length; ++j) {
                    allTypeCard.push(tipCardDouble[j][0]);
                    allTypeCard.push(tipCardDouble[j][1]);
                    tipCardDouble.splice(j, 1);
                    break;
                }
            }
            // 单牌
            for(let i = 0; i < keyCardInfo.singleNum; ++i) {
                for(let j = 0; j < tipCardSingle.length; ++j) {
                    allTypeCard.push(tipCardSingle[j][0]);
                    tipCardSingle.splice(j, 1);
                    break;
                }
            }
            
            // 插入剩余牌
            for(let j = 0; j < tipCardTlj.length; ++j) {
                for(let n = 0; n < tipCardTlj[j]; ++n) {
                    allTypeCard.push(tipCardTlj[j][n]);
                }
            } 
            for(let j = 0; j < tipCardDouble.length; ++j) {
                allTypeCard.push(tipCardDouble[j][0]);
                allTypeCard.push(tipCardDouble[j][1]);
            }
            // 单牌
            for(let j = 0; j < tipCardSingle.length; ++j) {
                allTypeCard.push(tipCardSingle[j][0]);
            }
             
            let tipCard = this.combinationSingle(allTypeCard, keyCardInfo.sumCount);
            for(let i = 0; i < tipCard.length; ++i) {
                // 判断对子数是否足够
                let cardValueArr = [];
                tipCard[i].forEach(v => {
                    cardValueArr[v] = cardValueArr[v] && cardValueArr[v] + 1 || 1;
                })
                let tipCardDobleNum = 0;
                cardValueArr.forEach(v => {
                    if(v == 2) {
                        tipCardDobleNum = tipCardDobleNum + 1;
                    }
                })
                // 是否拥有的对子数量足够
                if(doubleNum >= needDoubleNum) {
                    if(tipCardDobleNum >= needDoubleNum) {
                        cardTipValue.push(tipCard[i]);
                    }
                } else {
                    // 不够，全部提起
                    if(tipCardDobleNum == doubleNum) {
                        cardTipValue.push(tipCard[i]);
                    }
                }
    
            }  
            canSelectCards = allTypeCard; 
    
            if(cardTipValue.length == 1) {
                mustOutCards = cardTipValue[0];
            } else {
                // 这里给必出对子
                let tipCardDouble = this.getDoubleType(cardsInfo, mainColor, false, keyCardInfo.cardType);
                let doubleNum = tipCardDouble.length; // 拥有的对子数量
                if(doubleNum <= needDoubleNum) {
                    for(let j = 0; j < tipCardDouble.length; ++j) {
                        mustOutCards.push(tipCardDouble[j][0]);
                        mustOutCards.push(tipCardDouble[j][1]);
                    }       
                }   
            }
        } else if( count < keyCardInfo.sumCount && count >= 1) {
            // 该类型牌数量不够
            canSelectAll = true; 
            canSelectTypeAll = 4; // 改花色牌必选
            // 还需要几张其他牌
            let otherNeed = keyCardInfo.sumCount - count;
      
            let allTypeCard = this.getAllCardType(cardsInfo, mainColor, keyCardInfo.cardType); 
                
            // 获取其他牌所有牌
            let otherCardTip = this.getOtherCards(cardsInfo, mainColor, keyCardInfo.cardType, otherNeed);
            let tipCard = this.combinationSingle(otherCardTip, otherNeed);
            // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...}
            // 插入cardTipType
            for(let i = 0; i < tipCard.length; ++i) {
                for(let j = 0; j < allTypeCard.length; ++j) {
                    tipCard[i].push(allTypeCard[j]);
                }
            }   
            for(let i = 0; i < tipCard.length; ++i) {
                cardTipValue.push(tipCard[i]);
            }
            mustOutCards = allTypeCard;
        // 没有该花色牌
        } else if( 0 == count) {
            canSelectAll = true;   
            canSelectTypeAll = 0; // 所有牌可选
            // 还需要几张其他牌
            let otherNeed = keyCardInfo.sumCount - count;
            // 获取其他牌所有牌
            let otherCardTip = this.getOtherCards(cardsInfo, mainColor, keyCardInfo.cardType, otherNeed);
            let tipCard = this.combinationSingle(otherCardTip, otherNeed);
            // tipCard 格式： {[1] = {[1] = {9, 9}, [2] = {10, 10}}, [2] = ...} 
            for(let i = 0; i < tipCard.length; ++i) {
                cardTipValue.push(tipCard[i]);
            }            
        }
    
		this.print("getLine, result:", cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, mustOutCards);
        return {cardTipValue, canSelectAll, canSelectCards, canSelectTypeAll, mustOutCards};    
    }
    
    /**
    //@brief: 从tmp中，排列组合长度为lenght的数组
    // 参考：http://dongxicheng.org/structure/permutation-combination/
    */
   static combinationSingle(tmp,  lenght) {
	this.print("combinationSingle, called:", tmp,  lenght);
        if(lenght > tmp.length) { return []; };
        // 采用 01转换法 
        let combinateTmp = [];
        let tmpLenght = tmp.length;
        // 第一个数组
        let indexTmp = [];
        for(let i = 0; i < tmpLenght; ++i) {
            if(i < lenght) {
                indexTmp.push(1);
            } else {
                indexTmp.push(0);
            }
        }
        combinateTmp.push(indexTmp);
        let index = 1;
        while(true) {
            let indexTmp = [];
            let haveChange = false;
            let mm = 0;
            let oneNum = 0;
            for(let i = 0; i < tmpLenght - 1; ++i) {
                // 是否找到10
                if(combinateTmp[index - 1][i] == 1 && combinateTmp[index - 1][i + 1] == 0) {
                    indexTmp.push(0);
                    indexTmp.push(1);
                    haveChange = true;
                    mm = i + 2;
                    // 将左边的1移到最左边
                    for(let j = 0; j <= i - 1; ++j) {
                        if(j < oneNum) {
                            indexTmp[j] = 1;
                        } else {
                            indexTmp[j] = 0;
                        }
                    }
                    break;
                } else {
                    indexTmp.push(combinateTmp[index - 1][i]);
                    if(combinateTmp[index - 1][i] == 1) {
                        oneNum = oneNum + 1;
                    }
                }
                mm = i + 1;
            }  
            for(let i = mm; i < tmpLenght; ++i) {
                indexTmp.push(combinateTmp[index - 1][i]);
            } 
            if(!haveChange) {
                break;
            }   
            combinateTmp.push(indexTmp);
            index = index + 1;
            // 不需要太多提示，这里用于优化时间
            if(index > 100) {
                break;
            }
        }
    
        // 对combinateTmp排序
        let getComValue = function(tmp) {
            let weight = 1;
            let value = 0;
            for(let i = tmp.length -1; i >= 0; --i) {
                value = value + tmp[i] * weight;
                weight = weight * 2;
            }
            return value;
        }
    
        // 采用冒泡排序法
        for(let i = 0; i < combinateTmp.length; ++i) { 
            let tmp1 = combinateTmp[i];
            let index = 0;
            for(let j = i-1; j >= 0; --j) {
                if(getComValue(tmp1) > getComValue(combinateTmp[j])) {
                    combinateTmp[j+1] = combinateTmp[j];
                } else {
                    index = j+1;
                    break;
                }
            }
            combinateTmp[index] = tmp1;
        }
    
        let tipCard = [];
        let lastInsertTip = []; // 上次插入的值
        for(let i = 0; i < combinateTmp.length; ++i) {
            let tips = [];
            for(let j = 0; j < combinateTmp[i].length; ++j) {
                // 1 有数， 0// 没有
                if(combinateTmp[i][j] == 1) {
                    tips.push(tmp[j]);
                }
            }
            //table.sort(tips);
            // 判断是否已经插入过了
            if(lastInsertTip.length != 0) {
                let isSame = true;
                for(let j = 0; j < lastInsertTip.length; ++j) {
                    if(lastInsertTip[j] != tips[j]) {
                        isSame = false;
                    }
                }
                if(!isSame) {
                    tipCard.push(tips);
                    lastInsertTip = tips;
                }
            } else {
                tipCard.push(tips);
                lastInsertTip = tips;
            }
        }

		this.print("combinationSingle, result:", tmp,  tipCard);
        return tipCard;
    }
    
    /**
    * @brief: 获取牌提示内容；
    * @param[in]: orginalCards//上家出的牌（当本轮本家第一个出牌，为nil； 否则为上家出的牌）;lastCards//上次提示牌，
                cardType//最先出的牌的牌值；
    */
   	static getTipsLoop(cardsMap, orginalCards, mainColor, isFirst) {
		this.print("getTipsLoop, called:", cardsMap, orginalCards, mainColor, isFirst);

        // 玩家手上没有牌
        let tipTab = [];
        let canSelectCards = [];
        let canSelectAll = false;
        let doubleNeedNum = 0;
        // 0 所有牌可选， 1//该花色所有牌可选 2 // 只能选择该花色对子 3 // 只能选择该花色拖拉机， 4// 该花色所有牌必选
        // 5 该花色对子必选
        let canSelectTypeAll =  0;
        let mustOutCards = []; // 必出牌型

        let NumFuncMapCardType =
        [
            this.getTuolajiType.bind(this),    // 拖拉机
            this.getDoubleType.bind(this),	    // 对牌
            this.getSingleType.bind(this),    // 单牌
        ];

        let cardsInfo = this.getCardInfoByCardsMap(cardsMap);
		
		let originalCardsInfo = this.getCardType(orginalCards, mainColor);
    
        // 如果是首出
        if(isFirst) {
            // 每个单色提示一遍,从大到小
            for(let i = 1; i < 6; ++i) {
                if(i != mainColor) {
                    let tab1 =NumFuncMapCardType[0](cardsInfo, mainColor, isFirst, i);  // 
                    let tab2 =NumFuncMapCardType[1](cardsInfo, mainColor, isFirst, i);
                    let tab3 =NumFuncMapCardType[2](cardsInfo, mainColor, isFirst, i);
                    // 先提示拖拉机
                    for(let m = tab1.length - 1; m >= 0; --m) {
                        tipTab.push(tab1[m]);
                    }
                    // 单牌A
                    let cardTypeSingle= 0;
                    let cardValueSingle = 0;
                    let haveA = false;
                    if(tab3 && tab3.length != 0) {
                        let cardMap = this.key2Local(tab3[tab3.length - 1][0]);
                        cardTypeSingle = cardMap[0];
                        cardValueSingle = cardMap[1];
                        if(cardValueSingle == 14) {
                            tipTab.push(tab3[tab3.length - 1]);
                            haveA = true;
                        }
                    }
    
    
                    // 对牌
                    for(let m = tab2.length - 1; m >= 0; --m) {
                        tipTab.push(tab2[m]);
                    }
                    let mm = haveA && tab3.length-1 || tab3.length;
                    // 单牌
                    for(let m = mm - 1; m >= 0; --m) {
                        tipTab.push(tab3[m]);
                    }
                }
            }
            // 主牌
            let tab1 =NumFuncMapCardType[0](cardsInfo, mainColor, isFirst, mainColor);  // 
            let tab2 =NumFuncMapCardType[1](cardsInfo, mainColor, isFirst, mainColor);
            let tab3 =NumFuncMapCardType[2](cardsInfo, mainColor, isFirst, mainColor);
            // 先提示拖拉机
            for(let m = tab1.length - 1; m >= 0; --m) {
                tipTab.push(tab1[m]);
            }
            // 单牌A
            let cardTypeSingle= 0;
            let cardValueSingle = 0;
            let haveA = false;
            if(tab3 && tab3.length != 0) {
                let cardMap = this.key2Local(tab3[tab3.length - 1][0]);
                cardTypeSingle = cardMap[0];
                cardValueSingle = cardMap[1];
                if(cardValueSingle == 14) {
                    tipTab.push(tab3[tab3.length - 1]);
                    haveA = true;
                }
            }
            // 对牌
            for(let m = tab2.length - 1; m >= 0; --m) {
                tipTab.push(tab2[m]);
            }
            let mm = haveA && tab3.length-1 || tab3.length;
            // 单牌
            for(let m = mm - 1; m >= 0; --m) {
                tipTab.push(tab3[m]);
            }
            canSelectAll = true;
        } else {
            if(originalCardsInfo) {
                let tipInfo;
                // 改成实际提示类型
                originalCardsInfo.cardValue.cardType = originalCardsInfo.cardValue.cardTipType;
                originalCardsInfo.cardValue.cardValue = originalCardsInfo.cardValue.cardTipValue;
                if(originalCardsInfo.cardType == DGZConstant.Card_Type.Single) {
                    tipInfo = this.getSingle(cardsInfo, mainColor, isFirst, originalCardsInfo.cardValue);
                } else if( originalCardsInfo.cardType == DGZConstant.Card_Type.Double) {
                    tipInfo = this.getDouble(cardsInfo, mainColor, isFirst, originalCardsInfo.cardValue);
                } else if( originalCardsInfo.cardType == DGZConstant.Card_Type.TuoLaJi) {
                    tipInfo = this.getTuolaji(cardsInfo, mainColor, isFirst, originalCardsInfo.cardValue);
                } else if( originalCardsInfo.cardType == DGZConstant.Card_Type.Line) {
                    tipInfo = this.getLine(cardsInfo, mainColor, isFirst, originalCardsInfo.cardValue);
                }

                if(tipInfo) {
                    tipTab = tipInfo.cardTipValue;
                    canSelectAll = tipInfo.canSelectAll;
                    canSelectCards = tipInfo.canSelectCards;
                    canSelectTypeAll = tipInfo.canSelectTypeAll;
                    mustOutCards = tipInfo.mustOutCards;
                }
            }
    
        }
    
        let tipCardsNum = tipTab.length;

		this.print("getTipsLoop, result:", tipTab, tipCardsNum, canSelectAll, canSelectCards, canSelectTypeAll, doubleNeedNum, mustOutCards);
        return {tipTab, tipCardsNum, canSelectAll, canSelectCards, canSelectTypeAll, doubleNeedNum, mustOutCards};
    }

    static valueConvert(value, color) {
        let byte = 0;
        // 大小王
        if(value == 17) {
            byte = 78;
        } else if(value == 18) {
            byte = 79;
        }else {
            if(value == 14) {
                value = 1;
            }
            byte = value + color * 16;
        }
        return byte;
    }


	//当前类日志输出
	static print(...args: any[]) {
		Logger.logModel(5, ...args);
	}

}

