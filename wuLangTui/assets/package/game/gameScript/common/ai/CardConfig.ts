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
        id: 1,
        comment: '任意1张单牌',
        name: '单牌',
        less: [5,6,7,8,9,10,12,13,14,15,16,17,18],
        larger: {},
        sortRule: [
            {
                args: [
                    '大王>小王>2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 1,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1566_1',
        },
    },

    {
        id: 2,
        comment: '2张点数相同的牌。例 JJ，KK',
        name: '对子',
        less: [5,6,7,8,9,10,12,13,14,15,16,17,18],
        larger: {},
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 2,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1567_1',
        },
    },

    {
        id: 3,
        comment: '3张及以上相连的单牌，2不能连到其中。',
        name: '单龙',
        less: [5,6,7,8,9,10,12,13,14,15,16,17,18],
        larger: {},
        sortRule: [
            {
                args: [
                    'A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 3,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1570_2',
        },
    },

    {
        id: 4,
        comment: '3张及以上相连的双牌，2不能连到其中。',
        name: '双龙',
        less: [11,12,13,14,15,16,17,18],
        larger: {},
        sortRule: [
            {
                args: [
                    'A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 4,
        enableLaiZi: 0,
        typeRule: {
            args: [
                3,
                '3-4-5-6-7-8-9-10-J-Q-K-A'
            ],
            id: 'paixing_1569_1',
        },
    },

    {
        id: 5,
        comment: '3张牌点相同的牌型',
        name: '三炸',
        less: [6,7,8,9,10,12,13,14,15,16,17,18],
        larger: {
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 5,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1568_1',
        },
    },

    {
        id: 6,
        comment: '4张牌点相同的的牌。',
        name: '四炸',
        less: [7,8,9,10,12,13,14,15,16,17,18],
        larger: {
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 6,
        enableLaiZi: 0,
        typeRule: {
            args: [
                4,
            ],
            id: 'paixing_1574_1',
        },
    },

    {
        id: 7,
        comment: '5张牌点相同的的牌。',
        name: '五炸',
        less: [8,9,10,12,13,14,15,16,17,18],
        larger: {
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 7,
        enableLaiZi: 0,
        typeRule: {
            args: [
                5,
            ],
            id: 'paixing_1574_1',
        },
    },
    {
        id: 8,
        comment: '6张牌点相同的的牌。',
        name: '六炸',
        less: [9,10,12,13,14,15,16,17,18],
        larger: {
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 8,
        enableLaiZi: 0,
        typeRule: {
            args: [
                6,
            ],
            id: 'paixing_1574_1',
        },
    },
    {
        id: 9,
        comment: '7张牌点相同的的牌。',
        name: '七炸',
        less: [10,12,13,14,15,16,17,18],
        larger: {
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 9,
        enableLaiZi: 0,
        typeRule: {
            args: [
                7,
            ],
            id: 'paixing_1574_1',
        },
    },

    {
        id: 10,
        comment: '8张牌点相同的的牌。',
        name: '八炸',
        less: [12,13,14,15,16,17,18],
        larger: {
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 10,
        enableLaiZi: 0,
        typeRule: {
            args: [
                8,
            ],
            id: 'paixing_1574_1',
        },
    },

    
    {
        id: 11,
        comment: '三炸~八炸 任意两个炸弹组合',
        name: '双炸',
        less: [12,13,14,15,16,17,18],
        larger: {
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 11,
        enableLaiZi: 0,
        typeRule: {
            args: [
            ],
            id: 'paixing_1575_1',
        },
    },

    {
        id: 12,
        comment: '5，10，k各一张',
        name: '510k假腿',
        less: [13,14,15,16,17,18],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 12,
        enableLaiZi: 0,
        typeRule: {
            args: [
                -1,
            ],
            id: 'paixing_1578_1',
        },
    },
    {
        id: 13,
        comment: '双小王',
        name: '双小王',
        less: [14,15,16,17,18],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 13,
        enableLaiZi: 0,
        typeRule: {
            args: [
                "小王",
                2
            ],
            id: 'paixing_1579_1',
        },
    },
    {
        id: 14,
        comment: '双大王',
        name: '双大王',
        less: [15,16,17,18],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 14,
        enableLaiZi: 0,
        typeRule: {
            args: [
                "大王",
                2
            ],
            id: 'paixing_1579_1',
        },
    },
    {
        id: 15,
        comment: '梅花5，10，k各一张',
        name: '梅花510k纯腿',
        less: [16,17,18],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 15,
        enableLaiZi: 0,
        typeRule: {
            args: [
                0,
            ],
            id: 'paixing_1578_1',
        },
    },
    {
        id: 16,
        comment: '黑桃5，10，k各一张',
        name: '黑桃510k纯腿',
        less: [17,18],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 16,
        enableLaiZi: 0,
        typeRule: {
            args: [
                1,
            ],
            id: 'paixing_1578_1',
        },
    },
    {
        id: 17,
        comment: '方块5，10，k各一张',
        name: '方块510k纯腿',
        less: [18],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 17,
        enableLaiZi: 0,
        typeRule: {
            args: [
                2,
            ],
            id: 'paixing_1578_1',
        },
    },
    {
        id: 18,
        comment: '红桃5，10，k各一张',
        name: '红桃510k纯腿',
        less: [],
        larger: {
            5: true,
            4: true,
            1: true,
            2: true,
            3: true,
        },
        sortRule: [],
        uniqueId: 18,
        enableLaiZi: 0,
        typeRule: {
            args: [
                3,
            ],
            id: 'paixing_1578_1',
        },
    },
];