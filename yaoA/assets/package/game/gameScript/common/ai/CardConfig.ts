import { CardStack } from "./CardStack";

export interface PaiXingArgs {
    args: string[];
    id: string;
}

export interface PaiXingTypeArgs {
    args: any[];
    id: string;
}

export interface PaiXingConfig {
    id: number;
    comment: string;
    name: string;
    less: number[];
    larger: { [key: number]: boolean };
    sortRule: PaiXingArgs[];
    uniqueId: number;
    enableLaiZi: number;
    typeRule: PaiXingTypeArgs;
}

/** 游戏玩牌信息 */
export interface GameAiCard {
    byte: number,
    color: number,
    flag: number,
    value: number,
}

export interface GameAiCardInfo {
    opData?: any[],
    cardList: GameAiCard[],
    cardType?: number,
    cardByte?: number,

    // 以下字段比牌逻辑用到
    byteToSize?: { [key: number]: number },
    args?: string[],
    groupLenght?: number
}

export interface GameAiCardCheckInfo {
    cardInfo: GameAiCardInfo,
    ruleDao?: any, // APP字段, 用途不明
}

export interface GameAiCardCompareInfo {
    cardInfo: GameAiCardInfo,
    cardInfoTaget: GameAiCardInfo,
    ruleDao?: any, // APP字段, 用途不明
}

export interface GameAiCardSortInfo {
    args: string[],
    ruleDao?: any, // APP字段, 用途不明
}

export interface GameAiCardSortLogicInfo {
    rule: PaiXingArgs[],
    ruleDao?: any, // APP字段, 用途不明 
}

export interface GameAiCardFindInfo {
    srcCardStack: CardStack,
    targetCardInfo?: GameAiCardInfo,
    queue?: number;
    reserveCards?: {[key: number]: GameAiCardInfo[]},
    maxCards?: GameAiCardInfo,
}

export const CardConfig: PaiXingConfig[] = [
    {
        id: 18207,
        comment: '任意1张单牌',
        name: '单牌',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '红桃3>黑桃3/方块3/梅花3>A>10>9>8>7>6>5>4>2',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 1,
        enableLaiZi: 1,
        typeRule: {
            args: [],
            id: 'paixing_1566_1',
        },
    },
    {
        id: 18208,
        comment: '2张点数相同的牌。例 JJ，KK（不能用全是癞子的此牌型）',
        name: '对子',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 2,
        enableLaiZi: 1,
        typeRule: {
            args: [2, 2, 1],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18209,
        comment: '含3-3张牌点相同的牌型，至少要有1张牌点相同的牌（不能用全是癞子的此牌型）',
        name: '三张',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 3,
        enableLaiZi: 1,
        typeRule: {
            args: [3, 3, 1],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18212,
        comment: '含4-4张牌点相同的牌型，至少要有1张牌点相同的牌=（不能用全是癞子的此牌型）',
        name: '四张',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 4,
        enableLaiZi: 1,
        typeRule: {
            args: [4, 4, 1],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18213,
        comment: '含5-5张牌点相同的牌型，至少要有1张牌点相同的牌（不能用全是癞子的此牌型）',
        name: '五张',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 5,
        enableLaiZi: 1,
        typeRule: {
            args: [5, 5, 1],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18214,
        comment: '含6-6张牌点相同的牌型，至少要有2张牌点相同的牌（不能用全是癞子的此牌型）]',
        name: '六张',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 6,
        enableLaiZi: 1,
        typeRule: {
            args: [6, 6, 2],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18215,
        comment: '含7-7张牌点相同的牌型，至少要有3张牌点相同的牌（不能用全是癞子的此牌型）',
        name: '七张',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 7,
        enableLaiZi: 1,
        typeRule: {
            args: [7, 7, 3],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18216,
        comment: '含8-8张牌点相同的牌型，至少要有4张牌点相同的牌（不能用全是癞子的此牌型）',
        name: '八张',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>A>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 8,
        enableLaiZi: 1,
        typeRule: {
            args: [8, 8, 4],
            id: 'paixing_1574_7',
        },
    }
];