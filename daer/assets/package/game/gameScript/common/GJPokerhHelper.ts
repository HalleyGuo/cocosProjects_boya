/**
 * Name = GJPokerhHelper
 * URL = db://assets/package/game/common/GJPokerhHelper.ts
 * Time = Tue May 31 2022 12:23:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * POKER扩展帮助类
 */

import { Utils } from "../../../../utils/Utils";
import { GCache } from "../../../base/cache/GCache";
import { GConstants } from "../../../base/config/GameConstant";
import { Card } from "./ai/Card";
import { CardStack } from "./ai/CardStack";
import { GJConstant } from "./GJConstant";

export class GJPokerhHelper {
	static CardMap = {
		//方块
		[141]: [GJConstant.CardColor.RedBlock, 14],
		[151]: [GJConstant.CardColor.RedBlock, 15],
		[31]: [GJConstant.CardColor.RedBlock, 3],
		[41]: [GJConstant.CardColor.RedBlock, 4],
		[51]: [GJConstant.CardColor.RedBlock, 5],
		[61]: [GJConstant.CardColor.RedBlock, 6],
		[71]: [GJConstant.CardColor.RedBlock, 7],
		[81]: [GJConstant.CardColor.RedBlock, 8],
		[91]: [GJConstant.CardColor.RedBlock, 9],
		[101]: [GJConstant.CardColor.RedBlock, 10],
		[111]: [GJConstant.CardColor.RedBlock, 11],
		[121]: [GJConstant.CardColor.RedBlock, 12],
		[131]: [GJConstant.CardColor.RedBlock, 13],
		//梅花
		[142]: [GJConstant.CardColor.BlackFlower, 14],
		[152]: [GJConstant.CardColor.BlackFlower, 15],
		[32]: [GJConstant.CardColor.BlackFlower, 3],
		[42]: [GJConstant.CardColor.BlackFlower, 4],
		[52]: [GJConstant.CardColor.BlackFlower, 5],
		[62]: [GJConstant.CardColor.BlackFlower, 6],
		[72]: [GJConstant.CardColor.BlackFlower, 7],
		[82]: [GJConstant.CardColor.BlackFlower, 8],
		[92]: [GJConstant.CardColor.BlackFlower, 9],
		[102]: [GJConstant.CardColor.BlackFlower, 10],
		[112]: [GJConstant.CardColor.BlackFlower, 11],
		[122]: [GJConstant.CardColor.BlackFlower, 12],
		[132]: [GJConstant.CardColor.BlackFlower, 13],
		//红桃
		[143]: [GJConstant.CardColor.RedHeart, 14],
		[153]: [GJConstant.CardColor.RedHeart, 15],
		[33]: [GJConstant.CardColor.RedHeart, 3],
		[43]: [GJConstant.CardColor.RedHeart, 4],
		[53]: [GJConstant.CardColor.RedHeart, 5],
		[63]: [GJConstant.CardColor.RedHeart, 6],
		[73]: [GJConstant.CardColor.RedHeart, 7],
		[83]: [GJConstant.CardColor.RedHeart, 8],
		[93]: [GJConstant.CardColor.RedHeart, 9],
		[103]: [GJConstant.CardColor.RedHeart, 10],
		[113]: [GJConstant.CardColor.RedHeart, 11],
		[123]: [GJConstant.CardColor.RedHeart, 12],
		[133]: [GJConstant.CardColor.RedHeart, 13],

		//黑桃
		[144]: [GJConstant.CardColor.BlackHeart, 14],
		[154]: [GJConstant.CardColor.BlackHeart, 15],
		[34]: [GJConstant.CardColor.BlackHeart, 3],
		[44]: [GJConstant.CardColor.BlackHeart, 4],
		[54]: [GJConstant.CardColor.BlackHeart, 5],
		[64]: [GJConstant.CardColor.BlackHeart, 6],
		[74]: [GJConstant.CardColor.BlackHeart, 7],
		[84]: [GJConstant.CardColor.BlackHeart, 8],
		[94]: [GJConstant.CardColor.BlackHeart, 9],
		[104]: [GJConstant.CardColor.BlackHeart, 10],
		[114]: [GJConstant.CardColor.BlackHeart, 11],
		[124]: [GJConstant.CardColor.BlackHeart, 12],
		[134]: [GJConstant.CardColor.BlackHeart, 13],
		//王
		[161]: [GJConstant.CardColor.JokerKing, 16],//小
		[171]: [GJConstant.CardColor.JokerKing, 17],//大
	}

	/**
	 * server key to 本地 key
	 * @param key 贡牌大于0x50
	 * @returns 数组 [0]=花色  [1]=值  [2]=是否是贡牌 
	 */
	static key2Local = function (key) {
		key = Utils.number_valueOf(key, null);
		if(key == null) {
			return 0;
		}
		let color = Math.floor(key / 16);
		let value = key % 16;
		return color * 10 + value;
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
	static key2Server = function (key): any | null {
		key = Utils.number_valueOf(key, null);
		
		let color = Math.floor((key - 1) / 10);
		let value = (key - 1) % 10 + 1;

		return color * 16 + value;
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
		for (let index = 0; index < cardsLocalMap.length; index++) {
			let localCard = cardsLocalMap[index];
			if(localCard) {
				let serverKey = GJPokerhHelper.key2Server(localCard)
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
	static SortCards = function (cardsMap, mainColor: number, levelCard: Number) {
		//大小王数量
		let jokerKingNum = {
			"Little": 0,
			"Big": 0
		};
		//单个花色的主牌数量
		let levelMainNum = {
			/** 黑桃 */
			[GJConstant.CardColor.BlackHeart]: 0,
			/** 红桃 */
			[GJConstant.CardColor.RedHeart]: 0,
			/** 梅花 */
			[GJConstant.CardColor.BlackFlower]: 0,
			/** 方块 */
			[GJConstant.CardColor.RedBlock]: 0,
		};
		if(cardsMap == null || cardsMap?.length == 0) {
			return { "SortCards": cardsMap, "JokerKingNum": jokerKingNum, "LevelMainNum": levelMainNum };
		}
		let cardByColorMap = {};
		let jokerMap = [];  //大小王集合
		let commonZhuMap = []; //通用主牌集合 （2）
		let levelZhuMap = [];  //级牌集合
		let colorZhuMap = [];  //主花色牌集合
		for (let index = 0; index < cardsMap.length; index++) {
			let card = cardsMap[index];
			if(card && card?.length == 2) {
				let color = card[0];
				let value = card[1];
				if(color == GJConstant.CardColor.JokerKing) {
					jokerMap.push(card)
					if(value == 1) {
						jokerKingNum.Little = jokerKingNum.Little + 1
					} else {
						jokerKingNum.Big = jokerKingNum.Big + 1
					}
				} else {
					if(value == 2) {
						commonZhuMap.push(card)
					} else if(value == levelCard) {
						levelZhuMap.push(card)
						levelMainNum[color] = levelMainNum[color] + 1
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
			if(color1 == GJConstant.CardColor.JokerKing && color1 == color2) {
				return value2 - value1

			} else if(color1 != GJConstant.CardColor.JokerKing && color2 == GJConstant.CardColor.JokerKing) {
				//不改变位置
				return -1
			} else if(color1 == GJConstant.CardColor.JokerKing && color2 != GJConstant.CardColor.JokerKing) {
				return 1
			}
			//有2出现
			if(value1 == 2 && value2 == 2) {
				if(color1 == mainColor && color2 != mainColor) {
					return -1
				} else if(color1 != mainColor && color2 == mainColor) {
					return 1
				}
				if(color1 > color2) {
					return -1
				} else {
					return 1
				}
			}
			//级牌出现
			if(value1 == levelCard && value2 == levelCard) {
				if(color1 == mainColor && color2 != mainColor) {
					return -1
				} else if(color1 != mainColor && color2 == mainColor) {
					return 1
				}
				if(color1 > color2) {
					return -1
				} else {
					return 1
				}
			}
			//有主花色牌出现
			if(color1 == mainColor && color2 == mainColor) {
				if(value1 == 1) {
					value1 = 14
				}
				if(value2 == 1) {
					value2 = 14
				}
				return value2 - value1

			} else if(color1 != mainColor && color2 == mainColor) {
				return -1
			} else if(color1 == mainColor && color2 != mainColor) {
				return 1
			}
			//副牌
			if(value1 == 1) {
				value1 = 14
			}
			if(value2 == 1) {
				value2 = 14
			}
			if(color1 == color2) {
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
			GJConstant.CardColor.BlackHeart,
			GJConstant.CardColor.RedHeart,
			GJConstant.CardColor.BlackFlower,
			GJConstant.CardColor.RedBlock,
		]
		if(mainColor != null && mainColor != undefined) {
			for (let index = 0; index < colorMaxToMinList.length; index++) {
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
			for (let index = 0; index < colorMaxToMinList.length; index++) {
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
		return { "SortCards": cardNewMap, "JokerKingNum": jokerKingNum, "LevelMainNum": levelMainNum };
	}


	/**
	 * 对牌进行排序
	 * @param cardsMap 要排序的牌
	*/
   static SortCardsNew = function (cardsMap) {
	   if(cardsMap == null || cardsMap?.length == 0) {
		   return cardsMap;
	   }

	   cardsMap.sort((card1, card2) => {
			return card2 - card1;
	   })

	   return cardsMap;
   }

   /**
	* 对牌进行排序
	* @param cardsMap 要排序的牌 demo：[[5,1],[5,2],...]
   */
  static SortCardsSmallAhead = function (cardsMap) {
	  if(cardsMap == null || cardsMap?.length == 0) {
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
		if(selfOutCards == null) {
			return false
		}
		if(firstCards == null || firstCards?.length == 0) {
			return GJPokerhHelper.isAllSame(selfOutCards)
		}
		if(selfOutCards.length != firstCards.length) {
			return false;
		}
		let firstCard = firstCards[0];
		//第一手出的是主牌
		if(GJPokerhHelper.isCommonZhu(firstCard) || firstCard[0] == mainColor || firstCard[1] == cardLevel) {
			// 第一手出的是主牌
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if(GJPokerhHelper.isCommonZhu(handCard) || handCard[0] == mainColor || handCard[1] == cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if(isStrong == true) { //死棒规则
				return GJPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return GJPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		} else {
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if(GJPokerhHelper.isCommonZhu(handCard) == false && handCard[0] == firstCard[0] && handCard[0] != mainColor && handCard[1] != cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if(isStrong == true) { //死棒规则
				return GJPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return GJPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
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
				return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards)
			}
			let toServerCards = {};
			for (let i = 0; i < handCards.length; i++) {
				let serverKey = GJPokerhHelper.key2Server(handCards[i][0]);
				if(Utils.isNull(toServerCards[serverKey])) {
					toServerCards[serverKey] = 0;
				}
				toServerCards[serverKey] = toServerCards[serverKey] + 1;
			}
			let legalCards = {};

			if(needOutCardCount == 3) {
				for (let serverKey in toServerCards) {
					if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
						if(toServerCards[serverKey] == needOutCardCount) {
							legalCards[serverKey] = toServerCards[serverKey];
						}
					}
				}
				if(Utils.table_isEmpty(legalCards)) {
					for (let serverKey in toServerCards) {
						if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
							if(toServerCards[serverKey] == needOutCardCount - 1) {
								legalCards[serverKey] = toServerCards[serverKey];
							}
						}
					}
					if(Utils.table_isEmpty(legalCards)) {
						return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards)
					}
					let isLegal = false;
					for (let serverKey in legalCards) {
						if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = GJPokerhHelper.key2Local(serverKey);
							let count = 0;
							for (let i = 0; i < outCards.length; i++) {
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
						return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				} else {
					let outCard = outCards[0] || [];
					let res = false
					for (const serverKey in legalCards) {
						if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = GJPokerhHelper.key2Local(serverKey);
							if(serverCardMap[0] == outCard[0] && serverCardMap[1] == outCard[1] && GJPokerhHelper.isAllSame(outCards)) {
								res = true;
							}
						}
					}
					return res;
				}
			} else if(needOutCardCount == 2) {
				for (let serverKey in toServerCards) {
					if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
						if(toServerCards[serverKey] == needOutCardCount) {
							legalCards[serverKey] = toServerCards[serverKey];
						}
					}
				}
				if(Utils.table_isEmpty(legalCards)) {
					return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				}
				let isLegal = false;
				for (let serverKey in legalCards) {
					if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
						let serverCardMap = GJPokerhHelper.key2Local(serverKey);
						let count = 0;
						for (let i = 0; i < outCards.length; i++) {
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
					return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				} else {
					legalCards = {};
					for (let serverKey in toServerCards) {
						if(Object.prototype.hasOwnProperty.call(toServerCards, serverKey)) {
							if(toServerCards[serverKey] == 3) {
								legalCards[serverKey] = toServerCards[serverKey];
							}
						}
					}
					for (let serverKey in legalCards) {
						if(Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = GJPokerhHelper.key2Local(serverKey);
							let count = 0;
							for (let i = 0; i < outCards.length; i++) {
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
						return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				}
			}
		} else {
			return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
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
			for (let i = 0; i < outCards.length; i++) {
				let sign = true;
				for (let m = 0; m < handCards.length; m++) {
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
			for (let i = 0; i < handCards.length; i++) { //只要出的牌中包含所有的主牌，其他牌就不关心了
				let sign = true;
				for (let m = 0; m < outCards.length; m++) {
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
		if(color == GJConstant.CardColor.JokerKing) {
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
		for (let i = 0; i < cardsMap.length - 1; i++) {
			let card_1 = cardsMap[i];
			let card_2 = cardsMap[i + 1];
			if(card_1 != card_2) {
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
	static tipsPoker(handerCardsMap, firstOutCardMap) {
		let promptMaps = GJPokerhHelper.getPromptValues(handerCardsMap, firstOutCardMap);
		return promptMaps;
	}
	/**
	 * 获取提示的牌值
	 * @param handCardMap 手牌
	 * @param preCards 首轮出的牌
	 * @returns 
	 */
	static getPromptValues(handCardMap, preCards): [] {
		console.log("************getPromptValues*************");

		// 线上handCardMap为空，崩溃修复
		if(handCardMap === null || handCardMap === undefined) {
			console.log(`手牌:${handCardMap} 为空 ,返回`);
			return [];
		}
		console.log(`手牌:${handCardMap.length} 张 `, handCardMap);
		console.log(`上人:${preCards.length} 张 `, preCards);

		let promptMaps: any = [];

		console.log("是否位空：", preCards, Utils.table_isEmpty(preCards));
		
		if(Utils.table_isEmpty(preCards)) {
			promptMaps = GJPokerhHelper.getSelfFirstOutCardMap(handCardMap);
		} else {
			let cardType = this.getCardType(preCards);
			promptMaps = this.getFollowOutCardMap(handCardMap, preCards, cardType);
		}
		console.log("**********************getPromptValues***************************");
		console.log("结果:", promptMaps);
		return promptMaps;
	}
	
	/**
	 * 获取自己第一手出的牌
	 * @param handCardMap 
	 * @param preCards 
	 * @returns 
	 */
	static getFollowOutCardMap = function (handCardMap, preCards, cardType) {
		// 过滤炸弹和拖拉机
		let handCardStack = Card.getCardStackFromBytes(handCardMap);
		let lastCardStack = Card.getCardStackFromBytes(preCards);
		
		let huojians = this.filter4a4(handCardStack)
		let hongqis = this.filterHongQi(handCardStack)
		let fourBombs = this.filter4Bombs(handCardStack)
		let threeBombs = this._get3zhangs(handCardStack)
		let canBeats = [];
		if( cardType == GJConstant.CARD_TYPE.DoubleWang) {
			
			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})
		} else if( cardType == GJConstant.CARD_TYPE.Hong) {
			fourBombs.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {

					canBeats.push(v.getOrigCardBytes());
				}
			});

			hongqis.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})
		}else if( cardType == GJConstant.CARD_TYPE.Zha) {
			threeBombs.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {

					canBeats.push(v.getOrigCardBytes());
				}
			});

			fourBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			hongqis.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

		} else if( cardType == GJConstant.CARD_TYPE.DoubleLong) {
			// 找能压的顺子
			// 这里考虑A23的情况
			let stack 
			if(lastCardStack.getMaxCardValue() == 15) {
				// 如果有A取1，否则取2
				let cardMap = lastCardStack.getValueMap();
				if(cardMap && cardMap[14] && cardMap[14].length > 1) {
					stack = this._getCanBeatShunZiPairCount(handCardStack,1,lastCardStack.getCardList().length,2)
				} else {
					stack = this._getCanBeatShunZiPairCount(handCardStack,2,lastCardStack.getCardList().length,2)
				}
			} else {
				stack = this._getCanBeatShunZiPairCount(handCardStack,lastCardStack.getMinCardValue(),lastCardStack.getMaxCardValue() - lastCardStack.getMinCardValue() + 1,2)
			}
			
			if(stack) {
				canBeats.push(stack.getOrigCardBytes());
			}

			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})
		} else if( cardType == GJConstant.CARD_TYPE.Long) {
			// 找能压的顺子
			// 这里考虑A23的情况
			let stack 
			if(lastCardStack.getMaxCardValue() == 15) {
				// 如果有A取1，否则取2
				let cardMap = lastCardStack.getValueMap();
				if(cardMap && cardMap[14] && cardMap[14].length > 0) {
					stack = this._getCanBeatShunZiPairCount(handCardStack,1,lastCardStack.getCardList().length,1)
				} else {
					stack = this._getCanBeatShunZiPairCount(handCardStack,2,lastCardStack.getCardList().length,1)
				}
			} else {
				stack = this._getCanBeatShunZiPairCount(handCardStack,lastCardStack.getMinCardValue(),lastCardStack.getMaxCardValue() - lastCardStack.getMinCardValue() + 1,1)
			}
			
			if(stack) {
				canBeats.push(stack.getOrigCardBytes());
			}

			threeBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			fourBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			hongqis.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})
		} else if( cardType == GJConstant.CARD_TYPE.DuiZi) {
			let tuolajiCards = this.filterTuoLajis(handCardStack)
			let shunzis = this._getShunZisPairCount(handCardStack,1,3,true);

			let shuangs = this._getShuangs(handCardStack);
			shuangs.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
			// 没有拆单顺
			shunzis.forEach(v => {
				handCardStack.addCards(v.getCardList())
			})
			shuangs = this._getShuangs(handCardStack);
			shuangs.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
			// 没有拆拖拉机
			tuolajiCards.forEach(v => {
				handCardStack.addCards(v.getCardList())
			})
			shuangs = this._getShuangs(handCardStack)
			shuangs.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
		
			threeBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			fourBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			hongqis.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

		} else if( cardType == GJConstant.CARD_TYPE.OneCard) {
			// 优先组合三张，姐妹对，单顺，对子
			let tuolajiCards = this.filterTuoLajis(handCardStack)
			let shunzis = this._getShunZisPairCount(handCardStack,1,3,true)
			let shuangs = this._getShuangs(handCardStack,true)

			let singles = this._getSingles(handCardStack)
			singles.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})

			// 没有拆对子
			shuangs.forEach(v => {
				handCardStack.addCards(v.getCardList())
			})
			singles = this._getSingles(handCardStack)
			singles.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
			// 没有拆单顺
			shunzis.forEach(v => {
				handCardStack.addCards(v.getCardList())
			})
			singles = this._getSingles(handCardStack)
			singles.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
			
			// 没有拆拖拉机
			tuolajiCards.forEach(v => {
				handCardStack.addCards(v.getCardList())
			})
			singles = this._getShuangs(handCardStack)
			singles.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
			singles = this._getSingles(handCardStack)
			singles.forEach(v => {
				if(v.getMinCardValue() > lastCardStack.getMinCardValue()) {
					canBeats.push(v.getOrigCardBytes());
				}
			})
		
			threeBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			fourBombs.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			hongqis.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})

			huojians.forEach(v => {
				canBeats.push(v.getOrigCardBytes());
			})
		}
		return canBeats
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
			// if(card[0] == GJConstant.CardColor.JokerKing) {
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
			// if(card[0] == GJConstant.CardColor.JokerKing) {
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
		console.log("GJPokerhHelper:getSelfFirstOutCardMap");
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
		return user.userId == GCache.Desk.dianUid;
	}

	static canUserPlay4(user) {
		// if(g_GameConfig.MEN_4) {
		// 	return g_DAO("GJGameData"):getPlayerByRank(1) or user.nDianStat == g_GameConst.DIANSTAT.SUCC;
		// }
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

		let serverKeyMap = GJPokerhHelper.dealHandCardMap(handCardMap);
		for (let serverKey in serverKeyMap) {
			if(Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				if(num == count) {
					let cardMap = GJPokerhHelper.key2Local(serverKey);
					if(GJPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
						if(cardMap[0] == 5) {
							jokerMap.push(serverKey);
						} else if(cardMap[0] >= 1 && cardMap[0] <= 4) {
							if(cardMap[1] == cardLevel) {
								levelZhuMap.push(serverKey);
							} else if(cardMap[1] == 2) {
								commonZhuMap.push(serverKey);
							} else if(cardMap[1] == zhuColor) {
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
			let a_map = GJPokerhHelper.key2Local(a);
			let b_map = GJPokerhHelper.key2Local(b);

			let color1 = a_map[0];
			let value1 = a_map[1];
			let color2 = b_map[0];
			let value2 = b_map[1];

			if(GJPokerhHelper.isLocalPokerLegal(color1, value1) && GJPokerhHelper.isLocalPokerLegal(color2, value2)) {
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

		for (let key in cardByColorMap) {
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

		for (let key in handCardMap) {
			if(Object.prototype.hasOwnProperty.call(handCardMap, key)) {
				let map = handCardMap[key];
				let isAddLegalMap = false;
				if(GJPokerhHelper.isCommonZhu(card) || card[0] == zhuColor || card[1] == cardLevel) {
					if(GJPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {
						legalHandCardMap.push(map);
						isAddLegalMap = true;
					}
				} else {
					if(GJPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {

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
			if(Object.prototype.hasOwnProperty.call(handCardMap, key)) {
				let cardMap = handCardMap[key];
				let serverKey = GJPokerhHelper.key2Server(cardMap);
				console.log("serverKey:", serverKey, "原值：", cardMap)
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
		if(colorKey >= 0 && colorKey <= 3 && pokerKey >= 1 && pokerKey <= 13) {
			isNormal = true;
		} else {
			isNormal = false;
		}
		let isJoker = false;
		if(colorKey == 4 && pokerKey >= 14 && pokerKey <= 15) {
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
	 * 计算玩家是否可以开点
	 * @param user 玩家
	 * @param calcCards 计算牌
	 */
	static canUserKaiDian = function (user) {
		// 已经结算，或者已经开点
		if(user.rank != 0 || user.dianstat != GConstants.DianState.DEFAULT) {
			return false;
		}

		// 是否进入4人乱战
		// if()

		return true;
	}

	/**
	 * 获取牌类型
	 * @param user 玩家
	 * @param calcCards 计算牌
	 */
	static getCardType = function(handCardMap) {
		let cardStack = Card.getCardStackFromBytes(handCardMap);
		let cardType = GJConstant.CARD_TYPE.NoType;
		if(cardStack == null || cardStack.getOrigCardBytes().length == 0) {
			return cardType;
		}
		
		if(this._isDan(cardStack)) {
			cardType = GJConstant.CARD_TYPE.OneCard
		}
		else if(this._isShuang(cardStack)) {
			cardType = GJConstant.CARD_TYPE.DuiZi
		}
		else if(this._is3ZHANG(cardStack)) {
			cardType = GJConstant.CARD_TYPE.Zha
		}
		else if(this._isShunzi(cardStack)) {
			cardType = GJConstant.CARD_TYPE.Long
		}
		else if(this._isTuolaJi(cardStack)) {
			cardType = GJConstant.CARD_TYPE.DoubleLong
		}
		else if(this._is4Bomb(cardStack)) {
			cardType = GJConstant.CARD_TYPE.Hong
		}
		else if(this._is3ZHANG(cardStack)) {
			cardType = GJConstant.CARD_TYPE.Hong
		}
		else if(this._isHongQi(cardStack)) {
			cardType = GJConstant.CARD_TYPE.DoubleWang
		}
		else if(this._isHuoJian(cardStack)) {
			cardType = GJConstant.CARD_TYPE.HuoJian
		}
		return cardType;

	}
	

	static _isDan(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length;
		return cardCount == 1
	}

	static _isShuang(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length;
		let cardMinValue = cardStack.getMinCardValue()
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount == 2 &&cardMinValue == cardMaxValue) {
			return true
		}
		return false
	}

	static _is3ZHANG(cardStack: CardStack) {
		let cardCount = cardStack.getCardList().length
		let cardMinValue = cardStack.getMinCardValue();
		let cardMaxValue = cardStack.getMaxCardValue()
		if(cardCount == 3 && cardMinValue == cardMaxValue){
			return true
		}
		return false
	}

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
	static getCardsByOptCode(card, optCode) {
		let cards = [];
		if(optCode == GJConstant.EqsOPType.OP_CANCEL) {

		} else if( optCode == GJConstant.EqsOPType.OP_DUI) {
			cards = [card, card, card];
		} else if( optCode == GJConstant.EqsOPType.OP_HU) {

		} else if( optCode == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME) {
			if(card > 10) {
				cards = [card, card-10, card-10];
			} else {
				cards = [card+10, card+10, card];
			}
		} else if( optCode == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX) {
			if(card > 10) {
				cards = [card, card, card-10];
			} else {
				cards = [card+10, card, card];
			}
		} else if( optCode == GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI) {
			cards = [card, card + 1, card + 2];
		} else if( optCode == GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI) {
			cards = [card-1, card, card + 1];
		} else if( optCode == GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI) {
			cards = [card-2, card-1, card];
		} else if( optCode == GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN) {
			if(card > 10) {
				cards = [12, 17, 20];
			} else {
				cards = [2, 7, 10];
			}
		} else if( optCode == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE) {
			if(card > 10) {
				cards = [11, 12, 13];
			} else {
				cards = [1, 2, 3];
			}
		} else if( optCode == GJConstant.EqsOPType.OP_KAI_SHUI) {
			cards = [card, card, card, card];
		} else if( optCode == GJConstant.EqsOPType.OP_KANZHANG) {
			cards = [card, card, card];
		} else if( optCode == GJConstant.EqsOPType.OP_ZHUANGZI) {
			cards = [card, card];
		} else if( optCode == GJConstant.EqsOPType.OP_LONG) {
			cards = [card, card, card, card];
	}
		return cards;
	} 

	static checkOptCode(optNumber) {
		let optList = [];
		let opt = GJConstant.EqsOPType.OP_HU;
		
		while(opt > 0) {
			if((optNumber & opt) > 0) {
				optList.push(opt);
			}

			opt = opt >> 1;
		}

		if(optList.length == 1 && optList[0] == GJConstant.EqsOPType.OP_DUI) {
			return [];
		}

		return optList;
	}
	
	static checkCardCanChi(cardArray, card) {
		let chiOpts = [
			GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI,
			GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI,
			GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI,
			GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME,
			GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX,
			GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN,
			GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE,
		];

		let has = false;
		chiOpts.forEach((v, k) => {
			let chiCards = this.getCardsByOptCode(card , v);
			let hasFound = false
			chiCards.forEach((v, k) => {
				if(v==card && !hasFound) {
					chiCards.splice(k, 1);
					hasFound = true;
				}
			})
			let flag = true;
			chiCards.forEach((v, k) => {
				let chiCount = 0;
				chiCards.forEach((b, a) => {
					if(v == b) {
						chiCount = chiCount + 1;
					}
				})

				let count = 0;
				cardArray.forEach((b, a) => {
					if(v == b) {
						count = count + 1;
					}
				})
				if(flag) {
					flag = count > 0 && count < 3 && count >= chiCount;
				}
			})

			if(!has) {
				has = flag;
			}
		});
		return has;
	}


	static getHuCountByOptCode(card, optCode) {
		let nums = 0;
		if(optCode == GJConstant.EqsOPType.OP_CANCEL) {
	
		} else if(optCode == GJConstant.EqsOPType.OP_DUI) {
			if(card <=10) {
				nums = 1;
				if(this.isRedCard(card)) {
					nums = 3;
				}
			} else {
				nums = 3;
				if(this.isRedCard(card)) {
					nums = 6;
				}
			}
		} else if(optCode == GJConstant.EqsOPType.OP_HU) {
	
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_SAME) {
			
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_DA_ZI_BY_MIX) {
			
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_LEFT_SHUN_ZI) {
			
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_MID_SHUN_ZI) {
			
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_RIGHT_SHUN_ZI) {
			
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_TWO_SEVEN_TEN) {
			if(card <=10) {
				nums = 6;
			} else {
				nums = 9;
			}
		} else if(optCode == GJConstant.EqsOPType.OP_KAI_SHUI) {
			nums = this.getHuCountByOptCode(card, GJConstant.EqsOPType.OP_KANZHANG) + 3;
		} else if(optCode == GJConstant.EqsOPType.OP_LONG) { 
			nums = this.getHuCountByOptCode(card, GJConstant.EqsOPType.OP_KAI_SHUI) + 3;
		} else if(optCode == GJConstant.EqsOPType.OP_KANZHANG) { 
			if(card <=10) {
				nums = 6;
				if(this.isRedCard(card)) {
					nums = 9;
				}
			} else {
				nums = 9;
				if(this.isRedCard(card)) {
					nums = 12;
				}
			}
		} else if(optCode == GJConstant.EqsOPType.OP_CHI_ONE_TWO_THREE) {
			if(card <=10) {
				nums = 3;
			} else {
				nums = 6;
			}
		}
		return nums;
	}


	//按照大小排序
	static sortBySize(cardArray) {
		// body
		if(!cardArray) {
			return ;
		}
		let tmpArray = Utils.clone(cardArray);
		let cardMap = [];//每列对应的key
	
		//排序
		tmpArray.sort(function(a, b) {
			// body
			return Number(a) < Number(b);
		});
	
		// 此处按照大小进行分组
		tmpArray.forEach((v, k) => {
			if(!Number(cardMap[v])) {
				cardMap[v] = 0;
			} 
			cardMap[v] = cardMap[v] + 1;
		})
	
		//将三个或者四个相同的放一起
		let tmpCardMap = [];
		cardMap.forEach((v, k) => {
			if(v == 4) {
				tmpCardMap.push([k, k, k, k]);
				cardMap[k] = 0;
			} else if( v == 3) { 
				tmpCardMap.push([k, k, k]);
				cardMap[k] = 0;
					}
				})
	
		//此处判断二七十
		let count2 = cardMap[2] || 0;
		let count7 = cardMap[7] || 0;
		let count10 = cardMap[10] || 0;
		let count12 = cardMap[12] || 0;
		let count17 = cardMap[17] || 0;
		let count20 = cardMap[20] || 0;
	
	
		if(count2 == 0 || count7 == 0 || count10 == 0) {
		} else {
			if(count2 == 1 && count7 == 1 && count10 == 1) {
				//0k 组成 2710
				tmpCardMap.push([2,7,10]);
				cardMap[2] = (cardMap[2] || 0) - 1;
				cardMap[7] = (cardMap[7] || 0) - 1;
				cardMap[10] = (cardMap[10] || 0) - 1;
			} else if( count2 == 2 && count7 == 2 && count10 == 2) {
				//ok 组成两个 2710
				tmpCardMap.push([2,7,10]);
				tmpCardMap.push([2,7,10]);
				cardMap[2] = (cardMap[2] || 0) - 2;
				cardMap[7] = (cardMap[7] || 0) - 2;
				cardMap[10] = (cardMap[10] || 0) - 2;
			} else {
				//0k 组成 2710, 还有剩余
				tmpCardMap.push([2,7,10]);
				cardMap[2] = (cardMap[2] || 0) - 1;
				cardMap[7] = (cardMap[7] || 0) - 1;
				cardMap[10] = (cardMap[10] || 0) - 1;
			}
					}
		if(count12 == 0 || count17 == 0 || count20 == 0) {
				} else {
			if(count12 == 1 && count17 == 1 && count20 == 1) {
				//0k 组成 2710
				tmpCardMap.push([12,17,20]);
				cardMap[12] = (cardMap[12] || 0) - 1;
				cardMap[17] = (cardMap[17] || 0) - 1;
				cardMap[20] = (cardMap[20] || 0) - 1;
			} else if( count12 == 2 && count17 == 2 && count20 == 2) {
				//ok 组成两个 2710
				tmpCardMap.push([12,17,20]);
				tmpCardMap.push([12,17,20]);
				cardMap[12] = (cardMap[12] || 0) - 2;
				cardMap[17] = (cardMap[17] || 0) - 2;
				cardMap[20] = (cardMap[20] || 0) - 2;
			} else {
				//0k 组成 2710, 还有剩余
				tmpCardMap.push([12,17,20]);
				cardMap[12] = (cardMap[12] || 0) - 1;
				cardMap[17] = (cardMap[17] || 0) - 1;
				cardMap[20] = (cardMap[20] || 0) - 1;
			}
				}
		//检测搭子
		cardMap.forEach((v, k) => {
			if(v == 2) {
				if(cardMap[k+10] == 1) {
					//组成搭子
					tmpCardMap.push([k, k, k+10]);
					cardMap[k+10] = (cardMap[k+10] || 0) - 1;
					cardMap[k] = (cardMap[k] || 0) - 2;
				} else if( cardMap[k-10] == 1) {
					//组成搭子
					tmpCardMap.push([k-10, k, k]);
					cardMap[k-10] = (cardMap[k-10] || 0) - 1;
					cardMap[k] = (cardMap[k] || 0) - 2;
				// } else {
				// 		tmpCardMap.push([k , k]);
				}
				// cardMap[k] = (cardMap[k] || 0) - 2;
			}
		});
		//检测三个连续的
		cardMap.forEach((v, k) => {
			let number1 = Number(cardMap[k]);
			let number2 = Number(cardMap[k-1]);
			let number3 = Number(cardMap[k+1]);
			if(number1 > 0 && number2 > 0 && number3 > 0) {
				tmpCardMap.push([k-1, k, k+1]);
				cardMap[k] = number1 - 1;
				cardMap[k-1] = number2 - 1;
				cardMap[k+1] = number3 - 1;
			}
		})
		//检测两个的
		cardMap.forEach((v, k) => {
			if(v == 2) {
				tmpCardMap.push([k , k]);
				cardMap[k] = (cardMap[k] || 0) - 2;
			}
		});
		//检测可以搭子，但只有两个的
		cardMap.forEach((v, k) => {
			let number1 = Number(cardMap[k]);
			let number2 = Number(cardMap[k-10]);
			let number3 = Number(cardMap[k+10]);
			if(number1 > 0 && number2 > 0) {
				tmpCardMap.push([k-10, k]);
				cardMap[k] = number1 - 1;
				cardMap[k-10] = number2 - 1;
			} else if( number1 > 0 && number3 > 0) {
				tmpCardMap.push([k, k+10]);
				cardMap[k] = number1 - 1;
				cardMap[k+10] = number3 - 1;
			}
		});
	
		let leftCount = 0;
		cardMap.forEach((v, k) => {
			if(Number(v) > 0) {
				leftCount = leftCount + Number(v);
			}
		});
	
		if(leftCount > 0) {
			let curSize = tmpCardMap.length;
			if(curSize >= 10) {
				//此时找空插入
				cardMap.forEach((v1, k1) => {
					if(Number(v1) > 0) {
						tmpCardMap.forEach((v2, k2) => {
							if(v2) {
								if(v2.length <= 2) {
									v2.push(k1);
									leftCount = leftCount - 1;
									return;
								// } else if( v2.length == 3 && !this.isAllSame(v2)) {
								// 	v2.push(k1);
								// 	leftCount = leftCount - 1;
								// 	return;
								}
							}	
						});
					}
				});
			} else {
				//此时组成新的插入
				let tmp = [];
						
				let maxKey = 0;
				cardMap.forEach((v, k) => {
					if(v && v > 0) {
						if(k > maxKey) {
							maxKey = k;
						}
					}
				});
				for(let k=1; k <=20; ++k) {
					if(Number(cardMap[k]) > 0) {
						tmp.push(k);
						cardMap[k] = Number(cardMap[k]) - 1;
						if(k != maxKey && tmp.length > 2) {
							tmpCardMap.push(Utils.clone(tmp));
							tmp = [];
						}
					}
					if(k == maxKey && tmp.length > 0) {
						tmpCardMap.push(Utils.clone(tmp));
						tmp = [];
					}
				}
			}
		}
		tmpCardMap.forEach((v, k) => {
			v.sort(function(v1,v2){
				// body
				return v2 - v1;
			})
		});
		tmpCardMap.sort(function(res1,res2) {
			// body
			let aM = res1[0]%10;
			let bM = res2[0]%10;
			if(aM == 0) {
				aM = 10;
			} 
			if(bM == 0) {
				bM = 10;
			}
			return aM - bM;
		} );
		return tmpCardMap;
	}

	static isRedCard(card) {
		let cardList = [2,7,10,12,17,20];
		return cardList.indexOf(card) != -1;
	}
}

