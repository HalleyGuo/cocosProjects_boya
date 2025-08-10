/**
 * Name = BHPokerhHelper
 * URL = db://assets/package/game/common/BHPokerhHelper.ts
 * Time = Tue May 31 2022 12:23:13 GMT+0800 (中国标准时间)
 * Author = xueya
 * POKER扩展帮助类
 */

import { Utils } from "../../../../utils/Utils";
import { GConstants } from "../../../base/config/GameConstant";
import { PlayerMgr } from "../cache/PlayerMgr";
import { BHConstant } from "./BHConstant";

export class BHPokerhHelper {
	static CardMap = {
		//方块
		[0x01]: [BHConstant.CardColor.RedBlock, 14],
		[0x02]: [BHConstant.CardColor.RedBlock, 15],
		[0x03]: [BHConstant.CardColor.RedBlock, 3],
		[0x04]: [BHConstant.CardColor.RedBlock, 4],
		[0x05]: [BHConstant.CardColor.RedBlock, 5],
		[0x06]: [BHConstant.CardColor.RedBlock, 6],
		[0x07]: [BHConstant.CardColor.RedBlock, 7],
		[0x08]: [BHConstant.CardColor.RedBlock, 8],
		[0x09]: [BHConstant.CardColor.RedBlock, 9],
		[0x0a]: [BHConstant.CardColor.RedBlock, 10],
		[0x0b]: [BHConstant.CardColor.RedBlock, 11],
		[0x0c]: [BHConstant.CardColor.RedBlock, 12],
		[0x0d]: [BHConstant.CardColor.RedBlock, 13],
		//梅花
		[0x11]: [BHConstant.CardColor.BlackFlower, 14],
		[0x12]: [BHConstant.CardColor.BlackFlower, 15],
		[0x13]: [BHConstant.CardColor.BlackFlower, 3],
		[0x14]: [BHConstant.CardColor.BlackFlower, 4],
		[0x15]: [BHConstant.CardColor.BlackFlower, 5],
		[0x16]: [BHConstant.CardColor.BlackFlower, 6],
		[0x17]: [BHConstant.CardColor.BlackFlower, 7],
		[0x18]: [BHConstant.CardColor.BlackFlower, 8],
		[0x19]: [BHConstant.CardColor.BlackFlower, 9],
		[0x1a]: [BHConstant.CardColor.BlackFlower, 10],
		[0x1b]: [BHConstant.CardColor.BlackFlower, 11],
		[0x1c]: [BHConstant.CardColor.BlackFlower, 12],
		[0x1d]: [BHConstant.CardColor.BlackFlower, 13],
		//红桃
		[0x21]: [BHConstant.CardColor.RedHeart, 14],
		[0x22]: [BHConstant.CardColor.RedHeart, 15],
		[0x23]: [BHConstant.CardColor.RedHeart, 3],
		[0x24]: [BHConstant.CardColor.RedHeart, 4],
		[0x25]: [BHConstant.CardColor.RedHeart, 5],
		[0x26]: [BHConstant.CardColor.RedHeart, 6],
		[0x27]: [BHConstant.CardColor.RedHeart, 7],
		[0x28]: [BHConstant.CardColor.RedHeart, 8],
		[0x29]: [BHConstant.CardColor.RedHeart, 9],
		[0x2a]: [BHConstant.CardColor.RedHeart, 10],
		[0x2b]: [BHConstant.CardColor.RedHeart, 11],
		[0x2c]: [BHConstant.CardColor.RedHeart, 12],
		[0x2d]: [BHConstant.CardColor.RedHeart, 13],

		//黑桃
		[0x31]: [BHConstant.CardColor.BlackHeart, 14],
		[0x32]: [BHConstant.CardColor.BlackHeart, 15],
		[0x33]: [BHConstant.CardColor.BlackHeart, 3],
		[0x34]: [BHConstant.CardColor.BlackHeart, 4],
		[0x35]: [BHConstant.CardColor.BlackHeart, 5],
		[0x36]: [BHConstant.CardColor.BlackHeart, 6],
		[0x37]: [BHConstant.CardColor.BlackHeart, 7],
		[0x38]: [BHConstant.CardColor.BlackHeart, 8],
		[0x39]: [BHConstant.CardColor.BlackHeart, 9],
		[0x3a]: [BHConstant.CardColor.BlackHeart, 10],
		[0x3b]: [BHConstant.CardColor.BlackHeart, 11],
		[0x3c]: [BHConstant.CardColor.BlackHeart, 12],
		[0x3d]: [BHConstant.CardColor.BlackHeart, 13],
		//王
		[0x4E]: [BHConstant.CardColor.JokerKing, 16],//小
		[0x4F]: [BHConstant.CardColor.JokerKing, 17],//大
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

		let mainType = BHConstant.BHCardMainType.Normal;
		if(key > 0x50 && key < 0xa0) {
			key -= 0x50;
			mainType = BHConstant.BHCardMainType.Gong;
		}
		else if(key > 0xa0 && key < 0xf0) {
			key -= 0xa0;
			mainType = BHConstant.BHCardMainType.Guard;
		}
		else if(key == 0xff) {
			key -= 0xb0;
			mainType = BHConstant.BHCardMainType.Empire;
		}
		let ret = BHPokerhHelper.CardMap[key] || [0, 0];
		// if(isGong) {
			return [ret[0], ret[1], mainType];
		// }
		// return ret;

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
			
			retList.push(this.key2Local(key));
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
				case BHConstant.CardColor.RedBlock:   //方块 红 
					base = 0x00;
					break;
				case BHConstant.CardColor.BlackFlower:   //梅花 黑
					base = 0x10;
					break;
				case BHConstant.CardColor.RedHeart:   //红桃 红
					base = 0x20;
					break;
				case BHConstant.CardColor.BlackHeart:   //黑桃 黑
					base = 0x30;
					break;
				case BHConstant.CardColor.JokerKing:   //大小王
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
			if(gongType == BHConstant.BHCardMainType.Gong) {
				base += 0x50;
			}
			else if(gongType == BHConstant.BHCardMainType.Guard) {
				base += 0xa0;
			}
			else if(gongType == BHConstant.BHCardMainType.Empire) {
				base = 0xff;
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
				let serverKey = BHPokerhHelper.key2Server(localCard[0], localCard[1], localCard[2])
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
	*/
   static SortCardsNew = function (cardsMap) {
	   if (cardsMap == null || cardsMap?.length == 0) {
		   return cardsMap;
	   }

	   cardsMap.sort((card1, card2) => {
			let local1 = this.key2Local(card1);
			let local2 = this.key2Local(card2);

			if(local1[2] >= BHConstant.BHCardMainType.Empire) {
				return -0x99;
			}
			
			if(local2[2] >= BHConstant.BHCardMainType.Empire) {
				return 0x99;
			}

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
  static SortCardsMap = function (cardsMap) {
	  if (cardsMap == null || cardsMap?.length == 0) {
		  return cardsMap;
	  }

	  cardsMap.sort((card1, card2) => {
		   if(card1[2] >= BHConstant.BHCardMainType.Empire) {
			   return -0x99;
		   }
		   
		   if(card2[2] >= BHConstant.BHCardMainType.Empire) {
			   return 0x99;
		   }

		   if(card1[1] == card2[1]) {
			if(card2[2] != card1[2]) {
				return card2[2] - card1[2];
			}
			   return card2[0] - card1[0];
		   }

		   let value1 = card1[1];
		   let value2 = card2[1];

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
		if(card1[2] >= BHConstant.BHCardMainType.Empire &&
			card2[2] >= BHConstant.BHCardMainType.Empire
		) {
			return card1[2] - card2[2];
		}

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
			return BHPokerhHelper.isAllSame(selfOutCards)
		}
		if (selfOutCards.length != firstCards.length) {
			return false;
		}
		let firstCard = firstCards[0];
		//第一手出的是主牌
		if (BHPokerhHelper.isCommonZhu(firstCard) || firstCard[0] == mainColor || firstCard[1] == cardLevel) {
			// 第一手出的是主牌
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (BHPokerhHelper.isCommonZhu(handCard) || handCard[0] == mainColor || handCard[1] == cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return BHPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return BHPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
			}
		} else {
			let handCards = [];
			for (let i = 0; i < handCardArray.length; i++) {
				let handCard = handCardArray[i]
				if (BHPokerhHelper.isCommonZhu(handCard) == false && handCard[0] == firstCard[0] && handCard[0] != mainColor && handCard[1] != cardLevel) {
					handCards.push([].concat(handCard))
				}
			}
			if (isStrong == true) { //死棒规则
				return BHPokerhHelper.isCardLegalOfSpecial(selfOutCards, handCards);
			} else {
				return BHPokerhHelper.isCardLegalOfNormal(selfOutCards, handCards);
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
				return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards)
			}
			let toServerCards = {};
			for (let i = 0; i < handCards.length; i++) {
				let serverKey = BHPokerhHelper.key2Server(handCards[i][0], handCards[i][1]);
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
						return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards)
					}
					let isLegal = false;
					for (let serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = BHPokerhHelper.key2Local(serverKey);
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
						return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				} else {
					let outCard = outCards[0] || [];
					let res = false
					for (const serverKey in legalCards) {
						if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
							let serverCardMap = BHPokerhHelper.key2Local(serverKey);
							if (serverCardMap[0] == outCard[0] && serverCardMap[1] == outCard[1] && BHPokerhHelper.isAllSame(outCards)) {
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
					return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards);
				}
				let isLegal = false;
				for (let serverKey in legalCards) {
					if (Object.prototype.hasOwnProperty.call(legalCards, serverKey)) {
						let serverCardMap = BHPokerhHelper.key2Local(serverKey);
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
					return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards);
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
							let serverCardMap = BHPokerhHelper.key2Local(serverKey);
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
						return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards);
					} else {
						return false;
					}
				}
			}
		} else {
			return BHPokerhHelper.isCardLegalOfNormal(outCards, handCards);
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
		if (color == BHConstant.CardColor.JokerKing) {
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
		let promptMaps = BHPokerhHelper.getPromptValues(handerCardsMap, firstOutCardMap);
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
			promptMaps = BHPokerhHelper.getSelfFirstOutCardMap(handCardMap);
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
		this.SortCardsMap(handCardMap);

		// handCardMap = [[4,16],[1,14],[0,14],[1,13],[0,13],[0,13],[3,12],[0,12],[3,11],[2,11],[0,11],[0,11],
		// [3,10],[2,10],[1,10],[2,7],[1,7],[1,7],[0,7],[3,6],[2,6],[2,6],[1,5],[1,5],[0,5],[1,4],[1,4],[1,4],[1,4],
		// [1,3]
		// ];

		// preCards = [[2,14],[2,14],[1,14],[0,14]];

		// 数量不够，返回
		if(handCardMap.length < preCards.length) {
			return [];
		}

		if(this.checkIsBomb(preCards)) {
			return this.getFollowBombOutCardMap(handCardMap, preCards);
		}

		let promptMaps: any = [];

		this.SortCardsSmallAhead(preCards);

		let preValueMap = this.getCardValueNumMap(preCards);
		let preCardCount = preCards.length;

		let t = [];
		let handValueMap = this.getCardValueNumMap(handCardMap);
		let bombList = this.getBombList(handCardMap);
		bombList.forEach((bomb, value) => {
			handValueMap[value] -= bomb.length * 4;
		})
		preCardCount = preCardCount - preValueMap[16] - preValueMap[17] - preValueMap[18];

		// 起始牌点数
		let startValue = preCards[0][1] + 1;
		if(preCards[0][2] == BHConstant.BHCardMainType.Guard) {
			startValue = 17;
		}
		if(startValue > 17) {
			startValue = 17;
		}

		for(let value = startValue; value <= 17; ++value) {

			if(handValueMap[value] > 0) {
				// 大于15，可以挂牌
				if(value >= 16) {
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

		for(let index = -1; index <= preCardCount; ++index) {
			if(t[index] && t[index].length) {
				t[index].forEach(value => {
					let values = this.getFollowPlayCardsByValue(handCardMap, preCards, value);
					if(values) {
						let cards = this.selectCardsWithValues(handCardMap, values);
						if(cards) {
							if(this.checkAIPlayCards(user, handCardMap)) {
								promptMaps.push(cards);
							}
						}
					}
				})
			}
		}

		// 没有常规出牌，出炸弹
		if(promptMaps.length == 0) {
			let bombList = this.getBombList(handCardMap);
			bombList.forEach((bomb, value) => {
				promptMaps = promptMaps.concat(bomb);
			})
		}

		return promptMaps;
	}
	
	
	/**
	 * 获取自己第一手出的牌
	 * @param handCardMap 
	 * @param preCards 
	 * @returns 
	 */
	static getFollowBombOutCardMap = function (handCardMap, preCards) {
		if(this.checkIsBomb(preCards)) {
			return [];
		}

		let bombList = this.getBombList(handCardMap);
		let preValue = preCards[0][1];
		let retList = [];
		bombList.forEach((bomb, value) => {
			if(value > preValue) {
				retList = retList.concat(bomb);
			}
		});

		return retList;
	}

	
	
	/**
	 * 获取自己第一手出的牌
	 * @param handCardMap 
	 * @param preCards 
	 * @returns 
	 */
	static getBombList = function (cardsMap) {
		let bombList = [];
		let lastMap = [];
		let cardNum = 0;
		cardsMap.forEach(cardMap => {
			if(cardMap[1] >= 4 && cardMap[1] <= 15) {
				if(!cardMap[2] || cardMap[2]  == BHConstant.BHCardMainType.Normal) {
					if(lastMap[0] == cardMap[0] &&
						lastMap[1] == cardMap[1] &&
						lastMap[2] == cardMap[2]
					)
					{
						cardNum += 1;
						if(cardNum == 4) {
							let bomb = [lastMap, lastMap, lastMap, lastMap];
							
							bombList[lastMap[1]] = Utils.nullToDefault(bombList[lastMap[1]], []);
							bombList[lastMap[1]].push(bomb);
						}
					}
					else {
						cardNum = 1;
						lastMap = cardMap;
					}
				}
			}
		});

		return bombList;
	}

	
	/**
	 * 获取自己第一手出的牌
	 * @param handCardMap 
	 * @param preCards 
	 * @returns 
	 */
	static checkIsBomb = function (cardsMap) {
		if(cardsMap.length != 4) {
			return false;
		}
		let isBomb = true;
		let cardMap = cardsMap[0];
		cardsMap.forEach(map => {
			if(map[1] <= 4 || map[1] >= 15) {
				isBomb = false;
			}

			if(map[2] >= BHConstant.BHCardMainType.Gong) {
				isBomb = false;
			}

			if(map[0] != cardMap[0] || map[1] != cardMap[1]) {
				isBomb = false;
			}
		})

		return isBomb;
	}
	
	/**
	 * 根据出牌点数，获取跟牌列表
	 * @param cardMap 
	 * @returns []
	 */
	static getFollowPlayCardsByValue = function (srcCardMap, preCards, value) {
		let srcCardCount = this.getCardValueNumMap(srcCardMap);
		let bombList = this.getBombList(srcCardMap);
		bombList.forEach((bomb, value) => {
			srcCardCount[value] -= bomb.length * 4;
		})

		if(!value) {
			this.SortCardsSmallAhead(preCards);
			let minValue = preCards[0][1];
			for(let index = minValue; index <= 18; ++index) {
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
			for(let index = 16; index <= 18; ++index) {
				if(value < index) {
					iterateCards.push(index);
				}
			}
		}

		// 检查个数是否足够
		let count = 0;
		iterateCards.forEach(value => {
			// bombList[value] = Utils.nullToDefault(bombList[value], []);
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
			if(preCards[curPreIndex][2] == BHConstant.BHCardMainType.Guard) {
				curValue = 18;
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

			// 当是大王时，需要两张大王,或者一张保子牌
			if(curValue == 17 || curValue == 18) {
				if(add_to_play_cards(17, 2)) {
					curPreIndex -= 1;
					if(traverse_card()) {
						return true;
					}
					curPreIndex += 1;
					remove_from_play_cards(2);
				}

				return false;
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

		let bombList = this.getBombList(cardMap);
		let cards = [];
		for(let value = 3; value <= 18; ++value) {
			if(valueMap[value] && valueMap[value].length > 0) {
				if(!countMap[value] || countMap[value] == 0) {
					continue;
				}
				this.SortCardsMap(valueMap[value]);
				for(let index = 0; index < valueMap[value].length; ++index) {
					let card = valueMap[value][index];
					if(bombList[value]) {
						let bomb = bombList[value];
						let isBomb = false;
						bomb.forEach(cardList => {
							// 花色相同，就表示相同
							if(cardList[0][0] == card[0]) {
								isBomb = true;
							}
						});

						if(isBomb) {
							continue;
						}
					}
					cards.push(card);
					countMap[value] -= 1;
					if(countMap[value] == 0) {
						break;
					}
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
		for(let value = 3; value <= 18; ++value) {
			valueMap[value] = 0;
		}

		cardMap.forEach(card => {
			let value = card[1];
			// if(card[1] < 3) {
			// 	value += 13;
			// }
			// if(card[0] == BHConstant.CardColor.JokerKing) {
			// 	value += 2;
			// }
			if(card[2] == BHConstant.BHCardMainType.Guard) {
				valueMap[18] = valueMap[18] + 1;
			}
			else {
				valueMap[value] = valueMap[value] + 1;
			}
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
		for(let value = 3; value <= 18; ++value) {
			valueMap[value] = [];
		}

		cardMap.forEach(card => {
			let value = card[1];
			if(card[2] == BHConstant.BHCardMainType.Guard) {
				value = 18;
			}
			// if(card[1] < 3) {
			// 	value += 13;
			// }
			// if(card[0] == BHConstant.CardColor.JokerKing) {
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
		console.log("BHPokerhHelper:getSelfFirstOutCardMap");

		let retCardList = [];
		let cardValueMap = this.getCardValueMap(cardsMap);
		// 只剩3，打出
		if(cardValueMap[3].length == cardsMap.length) {
			return [cardValueMap[3]];
		}

		let startPos = 4;
		let bombList = this.getBombList(cardsMap);
		for(let value = startPos; value <= 18; ++value) {
			if(cardValueMap[value].length > 0) {
				let cards = cardValueMap[value];

				// 4不能挂牌
				if(value == 4) {
					retCardList.push(cards);
				}
				else {
					// 除了3都可以挂牌打出
					let newCards = [];
					cards.forEach(card => {
						if(bombList[value]) {
							let bomb = bombList[value];
							let isBomb = false;
							bomb.forEach(cardList => {
								// 花色相同，就表示相同
								if(cardList[0][0] == card[0]) {
									isBomb = true;
								}
							});
	
							if(!isBomb) {
								newCards.push(card);
							}
						}
						else {
							newCards.push(card);
						}
					})

					let count = 0;
					for(let j = 16; j <= 18; ++j) {
						// if(j > value && BHConstant.GUACARDS[j]) {
							count += cardValueMap[j].length;
						// }
					}
					if(count !=0 && (count + newCards.length == cardsMap.length - cardValueMap[3].length)) {
						for(let j = 16; j <= 18; ++j) {
							// if(j > value && BHConstant.GUACARDS[j]) {
								newCards = newCards.concat(cardValueMap[j]);
							// }
						}
					}
					if(newCards.length > 0) {
						retCardList.push(newCards);
					}
				}
			}
		}

		bombList.forEach((bomb, value) => {
			retCardList = retCardList.concat(bomb);
		});
		return retCardList;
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

		let serverKeyMap = BHPokerhHelper.dealHandCardMap(handCardMap);
		for (let serverKey in serverKeyMap) {
			if (Object.prototype.hasOwnProperty.call(serverKeyMap, serverKey)) {
				let num = serverKeyMap[serverKey];
				if (num == count) {
					let cardMap = BHPokerhHelper.key2Local(serverKey);
					if (BHPokerhHelper.isLocalPokerLegal(cardMap[0], cardMap[1])) {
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
			let a_map = BHPokerhHelper.key2Local(a);
			let b_map = BHPokerhHelper.key2Local(b);

			let color1 = a_map[0];
			let value1 = a_map[1];
			let color2 = b_map[0];
			let value2 = b_map[1];

			if (BHPokerhHelper.isLocalPokerLegal(color1, value1) && BHPokerhHelper.isLocalPokerLegal(color2, value2)) {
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
				if (BHPokerhHelper.isCommonZhu(card) || card[0] == zhuColor || card[1] == cardLevel) {
					if (BHPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {
						legalHandCardMap.push(map);
						isAddLegalMap = true;
					}
				} else {
					if (BHPokerhHelper.isCommonZhu(map) || map[0] == zhuColor || map[1] == cardLevel) {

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
				let serverKey = BHPokerhHelper.key2Server(cardMap[0], cardMap[1]);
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

}

