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

export const CardConfig: PaiXingConfig[]= [
    {
        id: 1,
        comment: '任意1张单牌',
        name: '单牌',
        less: [9],
        larger: {},
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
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
        less: [9],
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
        comment: '3张牌点相同的牌型',
        name: '三条',
        less: [9],
        larger: {},
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 3,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1568_1',
        },
    },
    {
        id: 4,
        comment: '3张牌点相同的牌+任意1张其它牌',
        name: '三带1',
        less: [9],
        larger: {},
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 4,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1571_1',
        },
    },
    {
        id: 5,
        comment: '3张牌点相同的牌+任意2张其它牌',
        name: '三带2',
        less: [9],
        larger: {},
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
            id: 'paixing_1571_2',
        },
    },
    {
        id: 6,
        comment: '2个及以上相连的对子，连牌顺序【3-4-5-6-7-8-9-10-J-Q-K-A】不区分花色',
        name: '连对',
        less: [9],
        larger: {},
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
                2,
                '3-4-5-6-7-8-9-10-J-Q-K-A'
            ],
            id: 'paixing_1569_6',
        },
    },
    {
        id: 7,
        comment: '5张及以上相连的单牌，2不能连到其中。例: 8910JQ',
        name: '顺子',
        less: [9],
        larger: {},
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
            args: [],
            id: 'paixing_1570_1',
        },
    },
    {
        id: 8,
        comment: '二个及以上点数相邻的三张牌，2和王不可以连',
        name: '飞机',
        less: [9],
        larger: {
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
            args: [],
            id: 'paixing_1572_1',
        },
    },
    {
        id: 9,
        comment: '4张牌点相同的的牌。',
        name: '炸弹',
        less: [],
        larger: {
            [8]: true,
            [7]: true,
            [6]: true,
            [2]: true,
            [3]: true,
            [4]: true,
            [5]: true,
            [1]: true,
            [11]: true,
            [10]: true,
            [12]: true,
            [13]: true,
            [14]: true,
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
            args: [4],
            id: 'paixing_1574_1',
        },
    },
    {
        id: 10,
        comment: '3张牌点相同的牌算一组牌，2组牌起连,连牌顺序【3-4-5-6-7-8-9-10-J-Q-K-A】不区分花色,每组牌可带 2 张单牌',
        name: '飞机带翅膀2',
        less: [9],
        larger: {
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
                2,
                '3-4-5-6-7-8-9-10-J-Q-K-A',
                2
            ],
            id: 'paixing_1573_2',
        },
    },
    {
        id: 11,
        comment: '3张牌点相同的牌算一组牌，2组牌起连，连牌顺序【3-4-5-6-7-8-9-10-J-Q-K-A】不区分花色，每组牌可带 1 张单牌',
        name: '飞机带翅膀1',
        less: [9],
        larger: {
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
                2,
                '3-4-5-6-7-8-9-10-J-Q-K-A',
                1
            ],
            id: 'paixing_1573_2',
        },
    },
    {
        id: 12,
        comment: '4张牌点相同的的牌+任意3张其它牌',
        name: '四带3',
        less: [9],
        larger: {
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 12,
        enableLaiZi: 0,
        typeRule: {
            args: [
                3
            ],
            id: 'paixing_1575_3',
        },
    },
    {
        id: 13,
        comment: '4张牌点相同的的牌+任意1张其它牌',
        name: '四带1',
        less: [9],
        larger: {
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 13,
        enableLaiZi: 0,
        typeRule: {
            args: [
                1
            ],
            id: 'paixing_1575_3',
        },
    },
    {
        id: 14,
        comment: '4张牌点相同的的牌+任意2张其它牌',
        name: '四带2',
        less: [9],
        larger: {
        },
        sortRule: [
            {
                args: [
                    '2>A>K>Q>J>10>9>8>7>6>5>4>3',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 14,
        enableLaiZi: 0,
        typeRule: {
            args: [
                2
            ],
            id: 'paixing_1575_3',
        },
    }
];