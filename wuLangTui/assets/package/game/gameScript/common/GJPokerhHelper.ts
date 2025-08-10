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
import { PlayerMgr } from "../cache/PlayerMgr";
import { GJConstant } from "./GJConstant";

export class GJPokerhHelper {
	static CardMap = {
		//方块
		[0x01]: [GJConstant.CardColor.RedBlock, 14],
		[0x02]: [GJConstant.CardColor.RedBlock, 15],
		[0x03]: [GJConstant.CardColor.RedBlock, 3],
		[0x04]: [GJConstant.CardColor.RedBlock, 4],
		[0x05]: [GJConstant.CardColor.RedBlock, 5],
		[0x06]: [GJConstant.CardColor.RedBlock, 6],
		[0x07]: [GJConstant.CardColor.RedBlock, 7],
		[0x08]: [GJConstant.CardColor.RedBlock, 8],
		[0x09]: [GJConstant.CardColor.RedBlock, 9],
		[0x0a]: [GJConstant.CardColor.RedBlock, 10],
		[0x0b]: [GJConstant.CardColor.RedBlock, 11],
		[0x0c]: [GJConstant.CardColor.RedBlock, 12],
		[0x0d]: [GJConstant.CardColor.RedBlock, 13],
		//梅花
		[0x11]: [GJConstant.CardColor.BlackFlower, 14],
		[0x12]: [GJConstant.CardColor.BlackFlower, 15],
		[0x13]: [GJConstant.CardColor.BlackFlower, 3],
		[0x14]: [GJConstant.CardColor.BlackFlower, 4],
		[0x15]: [GJConstant.CardColor.BlackFlower, 5],
		[0x16]: [GJConstant.CardColor.BlackFlower, 6],
		[0x17]: [GJConstant.CardColor.BlackFlower, 7],
		[0x18]: [GJConstant.CardColor.BlackFlower, 8],
		[0x19]: [GJConstant.CardColor.BlackFlower, 9],
		[0x1a]: [GJConstant.CardColor.BlackFlower, 10],
		[0x1b]: [GJConstant.CardColor.BlackFlower, 11],
		[0x1c]: [GJConstant.CardColor.BlackFlower, 12],
		[0x1d]: [GJConstant.CardColor.BlackFlower, 13],
		//红桃
		[0x21]: [GJConstant.CardColor.RedHeart, 14],
		[0x22]: [GJConstant.CardColor.RedHeart, 15],
		[0x23]: [GJConstant.CardColor.RedHeart, 3],
		[0x24]: [GJConstant.CardColor.RedHeart, 4],
		[0x25]: [GJConstant.CardColor.RedHeart, 5],
		[0x26]: [GJConstant.CardColor.RedHeart, 6],
		[0x27]: [GJConstant.CardColor.RedHeart, 7],
		[0x28]: [GJConstant.CardColor.RedHeart, 8],
		[0x29]: [GJConstant.CardColor.RedHeart, 9],
		[0x2a]: [GJConstant.CardColor.RedHeart, 10],
		[0x2b]: [GJConstant.CardColor.RedHeart, 11],
		[0x2c]: [GJConstant.CardColor.RedHeart, 12],
		[0x2d]: [GJConstant.CardColor.RedHeart, 13],

		//黑桃
		[0x31]: [GJConstant.CardColor.BlackHeart, 14],
		[0x32]: [GJConstant.CardColor.BlackHeart, 15],
		[0x33]: [GJConstant.CardColor.BlackHeart, 3],
		[0x34]: [GJConstant.CardColor.BlackHeart, 4],
		[0x35]: [GJConstant.CardColor.BlackHeart, 5],
		[0x36]: [GJConstant.CardColor.BlackHeart, 6],
		[0x37]: [GJConstant.CardColor.BlackHeart, 7],
		[0x38]: [GJConstant.CardColor.BlackHeart, 8],
		[0x39]: [GJConstant.CardColor.BlackHeart, 9],
		[0x3a]: [GJConstant.CardColor.BlackHeart, 10],
		[0x3b]: [GJConstant.CardColor.BlackHeart, 11],
		[0x3c]: [GJConstant.CardColor.BlackHeart, 12],
		[0x3d]: [GJConstant.CardColor.BlackHeart, 13],
		//王
		[0x41]: [GJConstant.CardColor.JokerKing, 17],//小
		[0x42]: [GJConstant.CardColor.JokerKing, 18],//大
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

		let isGong = false;
		if(key > 0x50) {
			key -= 0x50;
			isGong = true;
		}
		let ret = GJPokerhHelper.CardMap[key] || [0, 0];
		if(isGong) {
			return [ret[0], ret[1], 1];
		}
		return ret;

	}
	

	/**
	 * server key to 本地 key
	 * @param key 贡牌大于0x50
	 * @returns 数组 [0]=花色  [1]=值  [2]=是否是贡牌 
	 */
	static key2LocalFromNet = function (key) {
		let color = key % 10 - 1;
		let value = Math.floor(key / 10);
		if(value > 13) {
			value -= 13;
			if(value > 2) {
				color = GJConstant.CardColor.JokerKing;
				value -= 2;
			}
		}
		return color * 0x10 + value;
	}

	/**
	 * server key to 本地 key
	 * @param key 贡牌大于0x50
	 * @returns 数组 [0]=花色  [1]=值  [2]=是否是贡牌 
	 */
	static key2ServerToNet = function (key) {
		let value = key % 0x10;
		let color = Math.floor(key / 0x10) + 1;
		if(value < 3) {
			value += 13;
			if(color == GJConstant.CardColor.JokerKing + 1) {
				value += 2;
				color = 1;
			}
		}

		return value * 10 + color;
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
			
			let isGong = false;
			if(key > 0x50) {
				key -= 0x50;
				isGong = true;
			}
			let ret = GJPokerhHelper.CardMap[key] || [0, 0];
			if(isGong) {
				ret = [ret[0], ret[1], 1];
			}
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
			// cardKey -= 2;
			if(colorKey == GJConstant.CardColor.JokerKing){
				cardKey -= 16;
			}else{
				cardKey = 5;
			}
		} else if(cardKey >= 14) {
			cardKey -= 13;
		}
		let base = 0;
		if (colorKey != null && cardKey != null) {
			switch (colorKey) {
				case GJConstant.CardColor.RedBlock:   //方块 红 
					base = 0x00;
					break;
				case GJConstant.CardColor.BlackFlower:   //梅花 黑
					base = 0x10;
					break;
				case GJConstant.CardColor.RedHeart:   //红桃 红
					base = 0x20;
					break;
				case GJConstant.CardColor.BlackHeart:   //黑桃 黑
					base = 0x30;
					break;
				case GJConstant.CardColor.JokerKing:   //大小王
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
			if(gongType) {
				base += 0x50;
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
			if (localCard) {
				let serverKey = GJPokerhHelper.key2Server(localCard[0], localCard[1], localCard[2])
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
			[GJConstant.CardColor.BlackHeart]: 0,
			/** 红桃 */
			[GJConstant.CardColor.RedHeart]: 0,
			/** 梅花 */
			[GJConstant.CardColor.BlackFlower]: 0,
			/** 方块 */
			[GJConstant.CardColor.RedBlock]: 0,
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
				if (color == GJConstant.CardColor.JokerKing) {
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
			if (color1 == GJConstant.CardColor.JokerKing && color1 == color2) {
				return value2 - value1

			} else if (color1 != GJConstant.CardColor.JokerKing && color2 == GJConstant.CardColor.JokerKing) {
				//不改变位置
				return -1
			} else if (color1 == GJConstant.CardColor.JokerKing && color2 != GJConstant.CardColor.JokerKing) {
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
			GJConstant.CardColor.BlackHeart,
			GJConstant.CardColor.RedHeart,
			GJConstant.CardColor.BlackFlower,
			GJConstant.CardColor.RedBlock,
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
	 * @param cardsMap 要排序的牌 demo：[[0,1],[0,2],...]
	*/
    static SortCardsNew = function (cardsMap) {
		if (cardsMap == null || cardsMap?.length == 0) {
			return cardsMap;
		}

		cardsMap.sort((card1, card2) => {
			let local1 = this.key2Local(card1);
			let local2 = this.key2Local(card2);

			if(local1[1] == local2[1]) {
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
			return GJPokerhHelper.isAllSame(selfOutCards)
		}
		if (selfOutCards.length != firstCards.length) {
			return false;
		}
		let firstCard = firstCards[0];
		//第一手出的是主牌
		if (GJPokerhHelper.isCommonZhu(firstCard) || firstCard[0] == mainColor || firstCard[1] == cardLevel) {
			// 第一手出的是主牌
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (GJPokerhHelper.isCommonZhu(handCard) || handCard[0] == mainColor || handCard[1] == cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return GJPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return GJPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		} else {
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (GJPokerhHelper.isCommonZhu(handCard) == false && handCard[0] == firstCard[0] && handCard[0] != mainColor && handCard[1] != cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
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

		if (handCards.length >= outCards.length) {
			let needOutCardCount = outCards.length;
			if (needOutCardCount == 1) {
				return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards)
			}
			let toServerCards = {};
			for (let i = 0; i < handCards.length; i++) {
				let serverKey = GJPokerhHelper.key2Server(handCards[i][0], handCards[i][1]);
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
						return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards)
					}
					let isLegal = false;
					for (let serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = GJPokerhHelper.key2Local(serverKey);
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
						return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				} else {
					let outCard = outCards[0] || [];
					let res = false
					for (const serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = GJPokerhHelper.key2Local(serverKey);
							if (serverCardMap[0] == outCard[0] && serverCardMap[1] == outCard[1] && GJPokerhHelper.isAllSame(outCards)) {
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
					return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				}
				let isLegal = false;
				for (let serverKey in legalCards) {
					if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
						let serverCardMap = GJPokerhHelper.key2Local(serverKey);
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
					return GJPokerhHelper.isCardLegalOfNormal(outCards, handCards);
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
							let serverCardMap = GJPokerhHelper.key2Local(serverKey);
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
		if (color == GJConstant.CardColor.JokerKing) {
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
		console.log(`手牌:${handCardMap.length} 张 `, handCardMap);
		console.log(`上人:${preCards.length} 张 `, preCards);

		let promptMaps: any = [];

		console.log("是否位空：", preCards, Utils.table_isEmpty(preCards));
		let myUser = PlayerMgr.getInstance().getMyPlayerInfo();
		if (Utils.table_isEmpty(preCards)) {
			promptMaps = GJPokerhHelper.getSelfFirstOutCardMap(handCardMap, myUser);
		} else {
			promptMaps = this.getFollowOutCardMap(handCardMap, preCards, myUser);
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
	static getFollowOutCardMap = function (handCardMap, preCards, user) {
		// 数量不够，返回
		if(handCardMap.length < preCards.length) {
			return [];
		}
		let promptMaps: any = [];

		this.SortCardsSmallAhead(preCards);

		let preValueMap = this.getCardValueNumMap(preCards);
		let preCardCount = preCards.length;

		let t = [];
		let handValueMap = this.getCardValueNumMap(handCardMap);

		// 正在烧牌，必须要加入大小王
		if(user.shaoStat == GJConstant.PlayShaoCardOPCode.Shao_YES) {
			preCardCount = preCardCount - preValueMap[15] - preValueMap[16] - preValueMap[17];

			// 起始牌点数
			let startValue = preCards[0][1] + 1;

			// 玩家还能开点，不能出4
			if(startValue == 4 && this.canUserKaiDian(user)) {
				startValue = 5;
			}
			if(startValue > 17) {
				startValue = 17;
			}

			let maxDiffCount = 0;
			for(let value = startValue; value <= 17; ++value) {
				if(handValueMap[value] > 0) {
					// 大于15，可以挂牌
					if(value >= 15) {
						t[preCardCount] = Utils.nullToDefault(t[preCardCount], []);
						t[preCardCount].push(value);
					}
					else {
						let diffCount = preCardCount - handValueMap[value];
						if(diffCount > 0) {
							t[-1] = Utils.nullToDefault(t[-1], []);

							t[-1].push(value);
						}
						else if(diffCount == 0) {
							t[0] = Utils.nullToDefault(t[0], []);

							t[0].push(value);
						}
						else if(diffCount < 0) {
							
							t[-diffCount] = Utils.nullToDefault(t[-diffCount], []);
							t[-diffCount].push(value);
							if(-diffCount > maxDiffCount) {
								maxDiffCount = -diffCount;
							}
						}
					}
				}
			}
			if(maxDiffCount > preCardCount) {
				preCardCount = maxDiffCount;
			}
		}
		else {
			preCardCount = preCardCount - preValueMap[16] - preValueMap[17];

			// 起始牌点数
			let startValue = preCards[0][1] + 1;

			// 玩家还能开点，不能出4
			if(startValue == 4 && this.canUserKaiDian(user)) {
				startValue = 5;
			}
			if(startValue > 17) {
				startValue = 17;
			}

			for(let value = startValue; value <= 17; ++value) {
				if(handValueMap[value] > 0) {
					// 大于15，可以挂牌
					if(value >= 15) {
						t[preCardCount] = Utils.nullToDefault(t[preCardCount], []);
						t[preCardCount].push(value);
					}
					else {
						let diffCount = preCardCount - handValueMap[value];
						if(diffCount == 0) {
							t[-1] = Utils.nullToDefault(t[-1], []);

							t[-1].push(value);
						}
						else if(diffCount < 0) {
							t[0] = Utils.nullToDefault(t[0], []);

							t[0].push(value);
						}
						else if(diffCount > 0) {
							t[diffCount] = Utils.nullToDefault(t[diffCount], []);
							t[diffCount].push(value);
						}
					}
				}
			}
		}

		for(let index = -1; index <= preCardCount; ++index) {
			if(t[index] && t[index].length) {
				t[index].forEach(value => {
					let values = this.getFollowPlayCardsByValue(handCardMap, preCards, value);
					if(values) {
						let cards = this.selectCardsWithValues(handCardMap, values);
						if(cards) {
							// if(user.shaoStat == GConstants.SHAOSTAT.YES) {
							// 	if()
							// }
							if(this.checkAIPlayCards(user, handCardMap)) {
								promptMaps.push(cards);
							}
						}
					}
				})
			}
		}

		return promptMaps;
	}
	
	/**
	 * 根据出牌点数，获取跟牌列表
	 * @param cardMap 
	 * @returns []
	 */
	static getFollowPlayCardsByValue = function (srcCardMap, preCards, value) {
		let srcCardCount = this.getCardValueNumMap(srcCardMap);
		if(!value) {
			this.SortCardsSmallAhead(preCards);
			let minValue = preCards[0][1];
			for(let index = minValue; index <= 17; ++index) {
				if(srcCardCount[index] > 0) {
					value = index;
					break;
				}
			}
			if(!value) {
				value = 17;
			}
		}

		let iterateCards = [value];
		if(value > 4) {
			for(let index = 15; index <= 17; ++index) {
				if(value < index) {
					iterateCards.push(index);
				}
			}
		}

		// 检查个数是否足够
		let count = 0;
		iterateCards.forEach(value => {
			count += srcCardCount[value];
		})
		if(count < preCards.length) {
			return;
		}

		let playCards = [];
		let curPreIndex = preCards.length - 1;
		function add_to_play_cards(value, cardNum) {
			cardNum = Utils.nullToDefault(cardNum, 1);
			if(srcCardCount[value] < cardNum) {
				return false;
			}

			srcCardCount[value] = srcCardCount[value] - cardNum;
			for(let i = 0; i < cardNum; ++i) {
				playCards.push(value);
			}

			return true;
		}

		function remove_from_play_cards(cardNum) {
			cardNum = Utils.nullToDefault(cardNum, 1);
			for(let i = 0; i < cardNum; ++i) {
				let value = playCards.splice(-1, 1)[0];
				srcCardCount[value] = srcCardCount[value] + 1;
			}
		}

		// 返回为true，表示已找到
		function traverse_card() {
			if (curPreIndex < 0) {
				return true;
			}

			let curValue = preCards[curPreIndex][1];
			//当2作为挂牌时，2当癞子处理
			if(curValue == 15) {
				curValue = preCards[0][1];
			}

			// 当是大王时，需要两张大王
			if(curValue == 17) {
				if(add_to_play_cards(curValue, 2)) {
					curPreIndex -= 1;
					if(traverse_card()) {
						return true;
					}
					curPreIndex += 1;
					remove_from_play_cards(2);
				}

				return false;
			}

			//普通牌
			for(let index = 0; index < iterateCards.length; ++index) {
				let v = iterateCards[index];
				if(v > curValue && srcCardCount[v] > 0) {
					let num = 1;
					while (num < curPreIndex && 
						num < srcCardCount[v] && 
						preCards[curPreIndex - num][1] == curValue) {
							num += 1;
						}
						if(add_to_play_cards(v, num)) {
							curPreIndex -= num;
							if(traverse_card()) {
								return true;
							}
							curPreIndex += num;
							remove_from_play_cards(num);
						}
				}
			}

			return false;
		}

		if(traverse_card()) {
			return playCards;
		}

		return null;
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
		for(let value = 3; value <= 19; ++value) {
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
		for(let value = 3; value <= 19; ++value) {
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
	static getCardValueMap = function (srcCardMap) {
		if(!srcCardMap || srcCardMap.length == 0) {
			return [];
		}
		let cardsMap = [];
		srcCardMap.forEach(card => {
			cardsMap.push(this.key2Local(card))
		})
		console.log("GJPokerhHelper:getCardValueMap", srcCardMap, cardsMap);
		let valueMap = [];
		for(let value = 3; value <= 19; ++value) {
			valueMap[value] = [];
		}

		cardsMap.forEach(card => {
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
	static getSelfFirstOutCardMap = function (cardsMap, user) {
		console.log("GJPokerhHelper:getSelfFirstOutCardMap");
		// let srcCards = user.leftCards;
		let retCardList = [];
		let cardValueMap = this.getCardValueMap(cardsMap);
		// 只剩3，打出
		if(cardValueMap[3].length == cardsMap.length) {
			return [cardValueMap[3]];
		}

		// 如果革命成功，去开点
		if(user.revoStat == GConstants.RevoStat.YES) {
			Object.keys(GJConstant.KaiDianCardsNum).forEach(value => {
				if(cardValueMap[value].length >= GJConstant.KaiDianCardsNum[value]){
					retCardList.push(cardValueMap[value]);
				}
			})

			return retCardList;
		}

		// 开点之后，只推荐出4
		if(this.isUserKaiDian(user) && cardValueMap[4] && cardValueMap[4].length > 0) {
			return [cardValueMap[4]];
		}

		let isShao = user.shaoStat == GConstants.SHAOSTAT.SUCC;
		let startPos = 4;
		if(!this.canUserPlay4(user) || this.canUserKaiDian(user)) {
			startPos = 5;
		}

		for(let value = startPos; value <= 17; ++value) {
			if(cardValueMap[value].length > 0) {
				let cards = cardValueMap[value];

				// 4不能挂牌
				if(value == 4) {
					retCardList.push(cards);
				}
				else {
					// 除了3都可以挂牌打出
					let count = 0;
					for(let j = 15; j <= 17; ++j) {
						if(j > value && GJConstant.GUACARDS[j]) {
							count += cardValueMap[j].length;
						}
					}
					if(count !=0 && (count + cardValueMap[value].length == cardsMap.length - cardValueMap[3].length)) {
						for(let j = 15; j <= 17; ++j) {
							if(j > value && GJConstant.GUACARDS[j]) {
								cards = cards.concat(cardValueMap[j]);
							}
						}
					}

					// 烧牌
					if(isShao && cards[cards.length -1] < 16) {
						for(let j = 16; j <= 17; ++j) {
							if(cardValueMap[j] > 0) {
								cards.push(cardValueMap[j][0]);
								break;
							}
						}

						// 烧牌，没有挂王，无法出牌
						if(cards[cards.length -1] < 16) {
							return;
						}
					}

					retCardList.push(cards);

					// 烧牌，只取一次
					if(isShao) {
						break;
					}

					if(cards.length >= (cardsMap.length - 1)) {
						break;
					}
				}
			}
		}

		return retCardList;
	}

	static isUserKaiDian(user) {
		return user.userId == GCache.Desk.dianUid;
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

		let serverKeyMap = GJPokerhHelper.dealHandCardMap(handCardMap);
		for (let serverKey in serverKeyMap) {
			if (Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				if (num == count) {
					let cardMap = GJPokerhHelper.key2Local(serverKey);
					if (GJPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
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
			let a_map = GJPokerhHelper.key2Local(a);
			let b_map = GJPokerhHelper.key2Local(b);

			let color1 = a_map[0];
			let value1 = a_map[1];
			let color2 = b_map[0];
			let value2 = b_map[1];

			if (GJPokerhHelper.isLocalPokerLegal(color1, value1) && GJPokerhHelper.isLocalPokerLegal(color2, value2)) {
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
				if (GJPokerhHelper.isCommonZhu(card) || card[0] == zhuColor || card[1] == cardLevel) {
					if (GJPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {
						legalHandCardMap.push(map);
						isAddLegalMap = true;
					}
				} else {
					if (GJPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {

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
				let serverKey = GJPokerhHelper.key2Server(cardMap[0], cardMap[1]);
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
	 * 计算玩家出牌属于哪种类型
	 * @param cards 牌
	 * @param cardsNum 牌数量
	 */
	static getCardTypeByCards = function (cards, cardsNum) {
		if (cardsNum <= 0) {
		    return;
		}
		
		return true;
	}
}

