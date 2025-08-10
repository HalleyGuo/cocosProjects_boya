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
        less: [4, 5],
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
        id: 18208,
        comment: '2张点数相同的牌。例 JJ，KK',
        name: '对子',
        less: [4, 5],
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
        id: 18209,
        comment: '3张及以上相连的单牌，2不能连到其中。',
        name: '单龙',
        less: [4, 5],
        larger: {},
        sortRule: [
            {
                args: [
                    'A>K>Q>J>10>9>8>7>6>5>4>3>2',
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
        id: 18212,
        comment: '3张牌点相同的牌型',
        name: '三炸',
        less: [5, 6],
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
        uniqueId: 4,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1568_1',
        },
    },
    {
        id: 18210,
        comment: '4张牌点相同的的牌。',
        name: '四炸',
        less: [6],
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
        uniqueId: 5,
        enableLaiZi: 0,
        typeRule: {
            args: [
                4,
            ],
            id: 'paixing_1574_1',
        },
    },
    {
        id: 18211,
        comment: '2张4',
        name: '铲牌',
        less: [],
        larger: {
            5: true,
            4: true,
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
                '两张4',
                4,
            ],
            id: 'paixing_1580_1',
        },
    },
];