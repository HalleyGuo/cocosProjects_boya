/**
 * Name = PokerHelper
 * URL = db://assets/package/subGame/ddz/gameScripts/common/PokerHelper.ts
 * Time = Tue May 31 2022 12:23:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * POKER扩展帮助类
 */

import { Utils } from "../../../../../utils/Utils";
import { Card } from "./ai/Card";
import { CardStack } from "./ai/CardStack";
import { DDZConstant } from "./DDZConstant";

export class PokerHelper {
	static CardMap = {
		//方块
		[0x01]: [DDZConstant.CardColor.RedBlock, 14],
		[0x02]: [DDZConstant.CardColor.RedBlock, 15],
		[0x03]: [DDZConstant.CardColor.RedBlock, 3],
		[0x04]: [DDZConstant.CardColor.RedBlock, 4],
		[0x05]: [DDZConstant.CardColor.RedBlock, 5],
		[0x06]: [DDZConstant.CardColor.RedBlock, 6],
		[0x07]: [DDZConstant.CardColor.RedBlock, 7],
		[0x08]: [DDZConstant.CardColor.RedBlock, 8],
		[0x09]: [DDZConstant.CardColor.RedBlock, 9],
		[0x0a]: [DDZConstant.CardColor.RedBlock, 10],
		[0x0b]: [DDZConstant.CardColor.RedBlock, 11],
		[0x0c]: [DDZConstant.CardColor.RedBlock, 12],
		[0x0d]: [DDZConstant.CardColor.RedBlock, 13],
		//梅花
		[0x11]: [DDZConstant.CardColor.BlackFlower, 14],
		[0x12]: [DDZConstant.CardColor.BlackFlower, 15],
		[0x13]: [DDZConstant.CardColor.BlackFlower, 3],
		[0x14]: [DDZConstant.CardColor.BlackFlower, 4],
		[0x15]: [DDZConstant.CardColor.BlackFlower, 5],
		[0x16]: [DDZConstant.CardColor.BlackFlower, 6],
		[0x17]: [DDZConstant.CardColor.BlackFlower, 7],
		[0x18]: [DDZConstant.CardColor.BlackFlower, 8],
		[0x19]: [DDZConstant.CardColor.BlackFlower, 9],
		[0x1a]: [DDZConstant.CardColor.BlackFlower, 10],
		[0x1b]: [DDZConstant.CardColor.BlackFlower, 11],
		[0x1c]: [DDZConstant.CardColor.BlackFlower, 12],
		[0x1d]: [DDZConstant.CardColor.BlackFlower, 13],
		//红桃
		[0x21]: [DDZConstant.CardColor.RedHeart, 14],
		[0x22]: [DDZConstant.CardColor.RedHeart, 15],
		[0x23]: [DDZConstant.CardColor.RedHeart, 3],
		[0x24]: [DDZConstant.CardColor.RedHeart, 4],
		[0x25]: [DDZConstant.CardColor.RedHeart, 5],
		[0x26]: [DDZConstant.CardColor.RedHeart, 6],
		[0x27]: [DDZConstant.CardColor.RedHeart, 7],
		[0x28]: [DDZConstant.CardColor.RedHeart, 8],
		[0x29]: [DDZConstant.CardColor.RedHeart, 9],
		[0x2a]: [DDZConstant.CardColor.RedHeart, 10],
		[0x2b]: [DDZConstant.CardColor.RedHeart, 11],
		[0x2c]: [DDZConstant.CardColor.RedHeart, 12],
		[0x2d]: [DDZConstant.CardColor.RedHeart, 13],

		//黑桃
		[0x31]: [DDZConstant.CardColor.BlackHeart, 14],
		[0x32]: [DDZConstant.CardColor.BlackHeart, 15],
		[0x33]: [DDZConstant.CardColor.BlackHeart, 3],
		[0x34]: [DDZConstant.CardColor.BlackHeart, 4],
		[0x35]: [DDZConstant.CardColor.BlackHeart, 5],
		[0x36]: [DDZConstant.CardColor.BlackHeart, 6],
		[0x37]: [DDZConstant.CardColor.BlackHeart, 7],
		[0x38]: [DDZConstant.CardColor.BlackHeart, 8],
		[0x39]: [DDZConstant.CardColor.BlackHeart, 9],
		[0x3a]: [DDZConstant.CardColor.BlackHeart, 10],
		[0x3b]: [DDZConstant.CardColor.BlackHeart, 11],
		[0x3c]: [DDZConstant.CardColor.BlackHeart, 12],
		[0x3d]: [DDZConstant.CardColor.BlackHeart, 13],
		//王
		[0x4E]: [DDZConstant.CardColor.JokerKing, 16],//小
		[0x4F]: [DDZConstant.CardColor.JokerKing, 17],//大
	}

	/**
	 * server key to 本地 key
	 * @param key 贡牌大于0x50
	 * @returns 数组 [0]=花色  [1]=值  [2]=是否是贡牌 
	 */
	static key2Local = function (key) {
		key = Utils.number_valueOf(key, null);
		if (key == null) {
			return [0, 0];
		}
		let ret = PokerHelper.CardMap[key] || [0, 0];
		return [ret[0], ret[1], 0];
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
	static key2Server = function (colorKey, cardKey, gongType = null): any | null {
		colorKey = Utils.number_valueOf(colorKey, null)
		cardKey = Utils.number_valueOf(cardKey, null)
		if(cardKey >= 16) {
			cardKey -= 2;
		}
		else if(cardKey >= 14) {
			cardKey -= 13;
		}
		let base = 0;
		if (colorKey != null && cardKey != null) {
			switch (colorKey) {
				case DDZConstant.CardColor.RedBlock:   //方块 红 
					base = 0x00;
					break;
				case DDZConstant.CardColor.BlackFlower:   //梅花 黑
					base = 0x10;
					break;
				case DDZConstant.CardColor.RedHeart:   //红桃 红
					base = 0x20;
					break;
				case DDZConstant.CardColor.BlackHeart:   //黑桃 黑
					base = 0x30;
					break;
				case DDZConstant.CardColor.JokerKing:   //大小王
					base = 0x40;
					break;
				default:
					break;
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
			// 		base = base + cardKey;
			// 		break;
			// }
			base = base + cardKey;
			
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
			if (localCard) {
				let serverKey = PokerHelper.key2Server(localCard[0], localCard[1], localCard[2])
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
			[DDZConstant.CardColor.BlackHeart]: 0,
			/** 红桃 */
			[DDZConstant.CardColor.RedHeart]: 0,
			/** 梅花 */
			[DDZConstant.CardColor.BlackFlower]: 0,
			/** 方块 */
			[DDZConstant.CardColor.RedBlock]: 0,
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
				if (color == DDZConstant.CardColor.JokerKing) {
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
			if (color1 == DDZConstant.CardColor.JokerKing && color1 == color2) {
				return value2 - value1

			} else if (color1 != DDZConstant.CardColor.JokerKing && color2 == DDZConstant.CardColor.JokerKing) {
				//不改变位置
				return -1
			} else if (color1 == DDZConstant.CardColor.JokerKing && color2 != DDZConstant.CardColor.JokerKing) {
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
			DDZConstant.CardColor.BlackHeart,
			DDZConstant.CardColor.RedHeart,
			DDZConstant.CardColor.BlackFlower,
			DDZConstant.CardColor.RedBlock,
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
	 * 对牌进行排序
	 * @param cardsMap 要排序的牌 demo：[[5,1],[5,2],...]
	*/
   static SortCardsNew = function (cardsMap) {
	   if (cardsMap == null || cardsMap?.length == 0) {
		   return cardsMap;
	   }

	   cardsMap.sort((card1, card2) => {
			let local1 = this.key2Local(card1);
			let local2 = this.key2Local(card2);

			if(local1[1] == local2[1]) {
				if(local1[2] != local2[2]) {
					return local2[2] - local1[2];
				}
				return local2[0] - local1[0];
			}

			let value1 = local1[1];
			let value2 = local2[1];

			return value2 - value1;
	   })

	   return cardsMap;
   }
   /**
	* 对牌进行排序
	* @param cardsMap 要排序的牌 demo：[[5,1],[5,2],...]
   */
  static SortCardsSmallAhead = function (cardsMap) {
	  if (cardsMap == null || cardsMap?.length == 0) {
		  return cardsMap;
	  }

	  cardsMap.sort((card1, card2) => {
		//    let local1 = this.key2Local(card1);
		//    let local2 = this.key2Local(card2);

		   if(card1[1] == card2[1]) {
			   return card1[0] - card2[0];
		   }

		   let value1 = card1[1];
		   let value2 = card2[1];

		   return value1 - value2;
	  })

	  return cardsMap;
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
			return PokerHelper.isAllSame(selfOutCards)
		}
		if (selfOutCards.length != firstCards.length) {
			return false;
		}
		let firstCard = firstCards[0];
		//第一手出的是主牌
		if (PokerHelper.isCommonZhu(firstCard) || firstCard[0] == mainColor || firstCard[1] == cardLevel) {
			// 第一手出的是主牌
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (PokerHelper.isCommonZhu(handCard) || handCard[0] == mainColor || handCard[1] == cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return PokerHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return PokerHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		} else {
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (PokerHelper.isCommonZhu(handCard) == false && handCard[0] == firstCard[0] && handCard[0] != mainColor && handCard[1] != cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return PokerHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return PokerHelper.isCardLegalOfNormal(selfOutCards, handCards);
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
				return PokerHelper.isCardLegalOfNormal(outCards, handCards)
			}
			let toServerCards = {};
			for (let i = 0; i < handCards.length; i++) {
				let serverKey = PokerHelper.key2Server(handCards[i][0], handCards[i][1]);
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
						return PokerHelper.isCardLegalOfNormal(outCards, handCards)
					}
					let isLegal = false;
					for (let serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = PokerHelper.key2Local(serverKey);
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
						return PokerHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				} else {
					let outCard = outCards[0] || [];
					let res = false
					for (const serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = PokerHelper.key2Local(serverKey);
							if (serverCardMap[0] == outCard[0] && serverCardMap[1] == outCard[1] && PokerHelper.isAllSame(outCards)) {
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
					return PokerHelper.isCardLegalOfNormal(outCards, handCards);
				}
				let isLegal = false;
				for (let serverKey in legalCards) {
					if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
						let serverCardMap = PokerHelper.key2Local(serverKey);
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
					return PokerHelper.isCardLegalOfNormal(outCards, handCards);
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
							let serverCardMap = PokerHelper.key2Local(serverKey);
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
						return PokerHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				}
			}
		} else {
			return PokerHelper.isCardLegalOfNormal(outCards, handCards);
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
		if (color == DDZConstant.CardColor.JokerKing) {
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
	 * 根据出牌点数，获取跟牌列表
	 * @param cardMap 
	 * @returns []
	 */
	static selectCardsWithValues(cardMap, values) {
		if(!values || values.length == 0) {
			console.log("PlayHelp.selectCardsWithValues, no values")
			return;
		}

		let valueMap = this.getCardValueMap(cardMap);
		let countMap = [];
		values.forEach(value => {
			countMap[value] = Utils.nullToDefault(countMap[value], 0);
			countMap[value] += 1;
		});

		let cards = [];
		for(let value = 3; value <= 17; ++value) {
			if(valueMap[value] && valueMap[value].length > 0) {
				this.SortCardsSmallAhead(valueMap[value]);
				for(let index = 0; index < countMap[value]; ++index) {
					cards.push(valueMap[value][index]);
				}
			}
		}

		return cards;
	}
	
	/**
	 * 获取牌图表点数个数图表
	 * @param cardMap 
	 * @returns []
	 */
	static getCardValueNumMap = function (cardMap) {
		if(!cardMap || cardMap.length == 0) {
			return [];
		}

		let valueMap = [];
		for(let value = 3; value <= 17; ++value) {
			valueMap[value] = 0;
		}

		cardMap.forEach(card => {
			let value = card[1];
			// if(card[1] < 3) {
			// 	value += 13;
			// }
			// if(card[0] == DDZConstant.CardColor.JokerKing) {
			// 	value += 2;
			// }
			valueMap[value] = valueMap[value] + 1;
		});

		return valueMap;
	}
	
	/**
	 * 获取牌图表点数图表
	 * @param cardMap 
	 * @returns []
	 */
	static getCardValueMap = function (cardMap) {
		if(!cardMap || cardMap.length == 0) {
			return [];
		}

		let valueMap = [];
		for(let value = 3; value <= 17; ++value) {
			valueMap[value] = [];
		}

		cardMap.forEach(card => {
			let value = card[1];
			// if(card[1] < 3) {
			// 	value += 13;
			// }
			// if(card[0] == DDZConstant.CardColor.JokerKing) {
			// 	value += 2;
			// }
			valueMap[value].push(card);
		});

		return valueMap;
	}
	
	/**
	 * 获取牌图表点数图表
	 * @param cardMap 
	 * @returns []
	 */
	static checkAIPlayCards(user, curCardStack) {
		return true;
	}


	/**
	 * 获取自己第一手出的牌
	 * @param user
	 * @returns 
	 */
	static getSelfFirstOutCardMap = function (cardsMap) {
		console.log("PokerHelper:getSelfFirstOutCardMap");
		let handCardStack = Card.getCardStackFromBytes(cardsMap);
		let typeGroup = []
		
		let huojians = this.filter4a4(handCardStack)
		let hongqis = this.filterHongQi(handCardStack)
		let fourBombs = this.filter4Bombs(handCardStack)
		let threeBombs = this._get3zhangs(handCardStack)
		let tuolajis = this.filterTuoLajis(handCardStack)
		// 获取能出最多数量的牌型
		let shunzis = this._getShunZisPairCount(handCardStack,1,3,true)
		// 过滤三张和对子，否则三张会拆成对子和单张，对子会拆成单张
		let shuangs = this._getShuangs(handCardStack)
		let singles = this._getSingles(handCardStack)
		typeGroup.push(singles);
		typeGroup.push(shuangs);
		typeGroup.push(shunzis);
		typeGroup.push(tuolajis);
		typeGroup.push(threeBombs);
		typeGroup.push(fourBombs);
		typeGroup.push(hongqis);
		typeGroup.push(huojians);

		let allStack = [];
		typeGroup.forEach(type => {
			type.forEach(stack => {
				allStack.push(stack)
			})
		});

		let mapList = [];
		allStack.forEach(v => {
			mapList.push(v.getOrigCardBytes());
		})
		return mapList;
	}

	static isUserKaiDian(user) {
		// return user.userId == GCache.Desk.dianUid;
	}

	static canUserPlay4(user) {
		// if g_GameConfig.MEN_4 then
		// 	return g_DAO("GJGameData"):getPlayerByRank(1) or user.nDianStat == g_GameConst.DIANSTAT.SUCC;
		// end
		return false;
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

		let serverKeyMap = PokerHelper.dealHandCardMap(handCardMap);
		for (let serverKey in serverKeyMap) {
			if (Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				if (num == count) {
					let cardMap = PokerHelper.key2Local(serverKey);
					if (PokerHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
						if (cardMap[0] == 5) {
							jokerMap.push(serverKey);
						} else if (cardMap[0] >= 1 && cardMap[0] <= 4) {
							if (cardMap[1] == cardLevel) {
								levelZhuMap.push(serverKey);
							} else if (cardMap[1] == 2) {
								commonZhuMap.push(serverKey);
							} else if (cardMap[1] == zhuColor) {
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
			let a_map = PokerHelper.key2Local(a);
			let b_map = PokerHelper.key2Local(b);

			let color1 = a_map[0];
			let value1 = a_map[1];
			let color2 = b_map[0];
			let value2 = b_map[1];

			if (PokerHelper.isLocalPokerLegal(color1, value1) && PokerHelper.isLocalPokerLegal(color2, value2)) {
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
				if (PokerHelper.isCommonZhu(card) || card[0] == zhuColor || card[1] == cardLevel) {
					if (PokerHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {
						legalHandCardMap.push(map);
						isAddLegalMap = true;
					}
				} else {
					if (PokerHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {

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
				let serverKey = PokerHelper.key2Server(cardMap[0], cardMap[1]);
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
		if (colorKey >= 0 && colorKey <= 3 && pokerKey >= 1 && pokerKey <= 13) {
			isNormal = true;
		} else {
			isNormal = false;
		}
		let isJoker = false;
		if (colorKey == 4 && pokerKey >= 14 && pokerKey <= 15) {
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
	 * 是否为单张
	 * @param cardStack 
	 * @returns 
	 */
	static _isDan(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length;
		return cardCount == 1
	}

	/**
	 * 是否为对子
	 * @param cardStack 
	 * @returns 
	 */
	static _isShuang(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length;
		let cardMinValue = cardStack.getMinCardValue()
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount == 2 &&cardMinValue == cardMaxValue) {
			return true
		}
		return false
	}

	/**
	 * 是否为3张相同的牌
	 * @param cardStack 
	 * @returns 
	 */
	static _is3ZHANG(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length
		let cardMinValue = cardStack.getMinCardValue();
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount == 3 && cardMinValue == cardMaxValue){
			return true
		}
		return false
	}

	/**
	 * 是否为顺子
	 * @param cardStack 
	 * @returns 
	 */
	static _isShunzi(cardStack: CardStack) {
	let cardMap = cardStack.getValueMap();
	let cardCount = cardStack.getCardList().length
	let cardMinValue = cardStack.getMinCardValue()
	let cardMaxValue = cardStack.getMaxCardValue()
	if(cardCount >= 3){
		// 没有2的情况
		let flag1 = true
		if(cardMaxValue < 15){
			for(let i=cardMinValue; i <= cardMaxValue; ++i){
				if(cardMap[i]  && cardMap[i].length == 1){
				}
				else {
					flag1 = false
					break;
				}
			}
		}
		else {
			flag1 = false
		}
		let flag2 = false

		// 有A 2的情况
		if(flag1 == false && cardMaxValue > 13){
			flag2 = true;
			let max = 1;
			for(let index = 13; index >= 3; --index) {
				if(cardMap[index] && cardMap[index].length > 0) {
					max = index;
				}
			}

			let min = 1
			if(cardMap[14] && cardMap[14].length > 0){
				min = 1
			} else {
				min = 2
			}

			if(max <= min) {
				flag2 = false;
			}
			
			for(let curValue = min; curValue <= max; ++curValue) {
				let value = curValue;
				if(value < 3) {
					value += 13;
				}
				if(cardMap[value]  && cardMap[value].length == 1){
				}
				else {
					flag2 = false
					break;
				}
			}
		}
		
		return flag1 || flag2
	}
	return false
	}

	/**
	 * 是否为连队
	 * @param cardStack 
	 * @returns 
	 */
	static _isJiemeiDui(cardStack: CardStack) {
		let cardMap = cardStack.getValueMap();
		let cardCount = cardStack.getCardList().length
		let cardMinValue = cardStack.getMinCardValue()
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount == 4){
			let flag1 = true
			if(cardMaxValue < 15){
				for(let i=cardMinValue; i <=cardMaxValue; ++i){
					if(cardMap[i] && cardMap[i].length == 2){

					}else {
						flag1 = false
						break
					}
				}
			}else {
				flag1 = false
			}
			let flag2 = false

			// 有A 2的情况
			if(flag1 == false && cardMaxValue > 13){
				flag2 = true;
				let max = 2;
				for(let index = 13; index >= 3; --index) {
					if(cardMap[index] && cardMap[index].length > 0) {
						max = index;
					}
				}

				let min = 1
				if(cardMap[14] && cardMap[14].length > 0){
					min = 1
				} else {
					min = 2
				}

				if(max <= min) {
					flag2 = false;
				}
				
				for(let curValue = min; curValue <= max; ++curValue) {
					let value = curValue;
					if(value < 3) {
						value += 13;
					}
					if(cardMap[value]  && cardMap[value].length == 2){
					}
					else {
						flag2 = false
						break;
					}
				}
			}
			console.log("_isJiemeiDui",flag1,flag2)
			return flag1 || flag2
		}
		return false
	}

	/**
	 * 是否为拖拉机3带2
	 * @param cardStack 
	 * @returns 
	 */
	static _isTuolaJi(cardStack: CardStack) {
		let cardMap = cardStack.getValueMap();
		let cardCount = cardStack.getCardList().length
		let cardMinValue = cardStack.getMinCardValue()
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount >= 6){
			let flag1 = true
			if(cardMaxValue < 15){
				for(let i=cardMinValue; i <=cardMaxValue; ++i){
					if(cardMap[i] && cardMap[i].length == 2){

					} else {
						flag1 = false
						break
					}
				}
			} else {
				flag1 = false
			}
			
			return flag1
		}
		return false
	}
	
	/**
	 * 是否为炸弹(4张相同的牌)
	 * @param cardStack 
	 * @returns 
	 */
	static _is4Bomb(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length
		let cardMinValue = cardStack.getMinCardValue()
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount == 4 && cardMinValue == cardMaxValue){
			return true
		}
		return false
	}

	static _isHongQi(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length
		let cardMinValue = cardStack.getMinCardValue()
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardMinValue == 16 && cardMaxValue == 17 && cardCount == 2){
			return true
		}
		return false
	}

	/**
	 * 是否为火箭
	 * @param cardStack 
	 * @returns 
	 */
	static _isHuoJian(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length
		if((cardStack.getValueMap()[4] && cardStack.getValueMap()[4].length == 2) && 
			(cardStack.getValueMap()[14] && cardStack.getValueMap()[14].length == 1) && 
		cardCount == 3){
			return true
		}
		return false
	}

	static _getCanBeatShunZiPairCount(stack: CardStack,valueStart,length,pairCount) {
		//整理顺子
		let shunlength = 0
		let orignStart = valueStart
		let targetShunziStack = null
		if(stack == null || stack.getMinCardValue() == null) {
			return targetShunziStack
		}

		for(let value = 1; value <= 15; ++value) {
			let valueCount = Utils.nullToDefault(stack.getValueMap()[value], []).length;
			if(value == 1 || value == 2) {
				valueCount = Utils.nullToDefault(stack.getValueMap()[value + 13], []).length;
			}
			//顺子只到14，2和大小王不计
			if(valueCount >= pairCount) { 
				if(shunlength == 0) {
					valueStart = value
				}
				if(value > orignStart && value <= 14) {
					shunlength = shunlength + 1
				}
			} else {
				shunlength = 0
			}
			if(shunlength >= length) {
				// 直到后面不再能连上或者全部连完
				if(value <= 14) {
					let cards = this._getShunZis(stack,valueStart,valueStart+shunlength-1,pairCount)
					targetShunziStack = Card.getCardStackFromCards(cards)
					break
				}
			}
		}
		return targetShunziStack
	}

	static filter4a4(cardStack: CardStack) {
		let huojians = [];
		if(cardStack == null || cardStack.getMinCardValue() == null) {
			return huojians;
		}
		let num = 0;
		if(cardStack.getValueMap()[4] && cardStack.getValueMap()[4].length >= 2) {
			num = Math.floor(cardStack.getValueMap()[4].length / 2);
		}
		let aNum = 0;
		if(cardStack.getValueMap()[14] && cardStack.getValueMap()[14].length >= 1) {
			aNum = cardStack.getValueMap()[14].length
		}
		num = Math.min(aNum, num);
		
		for (let i= 0; i < num; ++i) {
			let cards = this._getCardsByValueLimitedCount(cardStack,4,2)
			cardStack.removeCards(cards);
			let aCards = this._getCardsByValueLimitedCount(cardStack,14,1)
			cardStack.removeCards(aCards);

			cards = cards.concat(aCards);
			let stack = Card.getCardStackFromCards(cards)
			huojians.push(stack);
		}
		return huojians
	}

	static filterHongQi(cardStack: CardStack) {
		let huojians = [];
		if(cardStack == null || cardStack.getMinCardValue() == null) {
			return huojians;
		}
		let num = 0;
		if(cardStack.getValueMap()[16] && cardStack.getValueMap()[16].length >= 1) {
			num = cardStack.getValueMap()[16].length;
		}
		let aNum = 0;
		if(cardStack.getValueMap()[17] && cardStack.getValueMap()[17].length >= 1) {
			aNum = cardStack.getValueMap()[17].length
		}
		num = Math.min(aNum, num);
		for (let i= 0; i < num; ++i) {
			let cards = this._getCardsByValueLimitedCount(cardStack,16,1)
			cardStack.removeCards(cards);
			let aCards = this._getCardsByValueLimitedCount(cardStack,17,1)
			cardStack.removeCards(aCards);
			
			cards = cards.concat(aCards);
			let stack = Card.getCardStackFromCards(cards)
			huojians.push(stack);
		}
		return huojians
	}

	static filter4Bombs(cardStack: CardStack) {
		let fourBombs = [];
		if(cardStack == null || cardStack.getMinCardValue() == null) {
			return fourBombs
		}
		for (let i= cardStack.getMinCardValue(); i <= cardStack.getMaxCardValue(); ++i) {
			if(cardStack.getValueMap()[i] && cardStack.getValueMap()[i].length == 4) {
				let stack = Card.getCardStackFromCards(cardStack.getValueMap()[i])
				fourBombs.push(stack);
				cardStack.removeCards(cardStack.getValueMap()[i])
			}
		}
		return fourBombs
	}
	

	static filterTuoLajis(cardStack: CardStack) {
		return this._getShunZisPairCount(cardStack,2,3,true)
	}



	static _getShunZisPairCount(stack: CardStack,pairCount,len,shouldDelete) {
		let shunlength = 0
		let valueStart
		//整理顺子
		let shunzis = []
		if(stack == null || stack.getMinCardValue() == null) {
			return shunzis
		}

		// 要把A23这样的也考虑进去，以上写法不考虑A23这样的情况
		for (let value = 3; value <= 15; ++value) {
			let valueCount = Utils.nullToDefault(stack.getValueMap()[value], []).length
			if(value == 1 || value == 2) {
				valueCount = Utils.nullToDefault(stack.getValueMap()[value + 13], []).length
			}
			//顺子只到14，2和大小王不计
			if(valueCount >= pairCount) { 
				if(shunlength == 0) {
					valueStart = value
				}
				if(value <= 14) {
					shunlength = shunlength + 1
				}
			} else {
				shunlength = 0
			}
			if(shunlength >= len) {
				// 直到后面不再能连上或者全部连完
				if(value > 14) {
					let shunziCards = this._getShunZis(stack,valueStart,valueStart+shunlength-1,pairCount,shouldDelete)
					let t  = Card.getCardStackFromCards(shunziCards)
					shunzis.push(t);
					break;
				}
				let nextValueCount = Utils.nullToDefault(stack.getValueMap()[value + 1], []).length
				if(nextValueCount < pairCount) {
					let shunziCards = this._getShunZis(stack,valueStart,valueStart+shunlength-1,pairCount,shouldDelete)
					let t  = Card.getCardStackFromCards(shunziCards)
					shunzis.push(t);
					shunlength = 0
				}
			}
		}
		return shunzis
	}	

	static _get3zhangs(cardStack: CardStack,shouldDelete = true) {
		let sanZhangs = []
		if(cardStack == null || cardStack.getMinCardValue() == null) {
			return sanZhangs
		}
		for(let i = cardStack.getMinCardValue(); i <= cardStack.getMaxCardValue(); ++i) {
			if(cardStack.getValueMap()[i] && cardStack.getValueMap()[i].length >= 3) {
				let cards = this._getCardsByValueLimitedCount(cardStack,i,3)
				let stack = Card.getCardStackFromCards(cards)
				sanZhangs.push(stack);
				if(shouldDelete) {
					cardStack.removeCards(cardStack.getValueMap()[i])
				}
			}
		}
		return sanZhangs
	}



	static _getSingles(cardStack: CardStack) {
		let singles = []
		if(cardStack == null || cardStack.getMinCardValue() == null) {
			return singles
		}
		for(let i = cardStack.getMinCardValue(); i <= cardStack.getMaxCardValue(); ++i) {
			// for j=1,cardStack.getValueMap()[i]) {
				if(cardStack.getValueMap()[i] && cardStack.getValueMap()[i].length >= 1) {
					let cards = this._getCardsByValueLimitedCount(cardStack,i,1)
					let s = Card.getCardStackFromCards(cards)
					singles.push(s);
					cardStack.removeCards(cardStack.getValueMap()[i])
				}
			// }
			
		}
		return singles
	}

	static _getShuangs(cardStack: CardStack,shouldDelete = true) {
		let shuangs = []
		if(cardStack == null || cardStack.getMinCardValue() == null) {
			return shuangs
		}
		for(let i = cardStack.getMinCardValue(); i <= cardStack.getMaxCardValue(); ++i) {
			if(cardStack.getValueMap()[i] && cardStack.getValueMap()[i].length >= 2) {
				let cards = this._getCardsByValueLimitedCount(cardStack,i,2)
				let stack = Card.getCardStackFromCards(cards)
				shuangs.push(stack);
				if(shouldDelete) {
					cardStack.removeCards(cardStack.getValueMap()[i])
				}
			}
		}
		return shuangs
	}


	static _getShunZis(stack: CardStack,valueStart,valueEnd,pairCount,shouldDelete = false) {
		let shunziCards = []
		for(let i = valueStart; i <= valueEnd; ++i) {
			let pairCards = null;
			// A23
			if(i == 1 || i == 2){
				pairCards = this._getCardsByValueLimitedCount(stack,i + 13,pairCount)
			}else {
				pairCards = this._getCardsByValueLimitedCount(stack,i,pairCount)
			}
			
			pairCards.forEach(v => {
				shunziCards.push(v);
			});
			if(shouldDelete && pairCards && pairCards.length > 0 ) {
				stack.removeCards(pairCards)
			}
		}
		return shunziCards
	}

	

	static _getCardsByValueLimitedCount(stack: CardStack,value,maxCount) {
		let cards = [];
		if(stack.getValueMap()[value] && stack.getValueMap()[value].length >= maxCount ) {
			for(let i=0; i < maxCount; ++i) {
				if(cards.length >= maxCount ) {
					break;
				} 
				cards.push(stack.getValueMap()[value][i]);
			}
		}
		return cards
	}

}

