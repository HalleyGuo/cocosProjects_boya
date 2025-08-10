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
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                    '黑桃>红桃>梅花>方块'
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
        comment: '2张点数相同的牌。例 JJ，KK（不能用全是癞子的此牌型）',
        name: '对子',
        less: [],
        larger: {},
        sortRule: [
            {
                args: [
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                    '黑桃>红桃>梅花>方块'
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 2,
        enableLaiZi: 0,
        typeRule: {
            args: [2],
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
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 3,
        enableLaiZi: 0,
        typeRule: {
            args: [3],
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
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 4,
        enableLaiZi: 0,
        typeRule: {
            args: [4],
            id: 'paixing_1574_7',
        },
    },
    {
        id: 18213,
        comment: '5张相连的单牌连牌顺序【3-4-5-6-7-8-9-10-J-Q-K-A】不区分花色，，只能单向连牌，不能循环连牌，同牌点的牌不能用2次',
        name: '顺子',
        less: [6,7,8,9],
        larger: {},
        sortRule: [
            {
                args: [
                    'A>K>Q>J>10>9>8>7>6>5>4>3',,
                    '黑桃>红桃>梅花>方块'
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 5,
        enableLaiZi: 0,
        typeRule: {
            args: [5,
                '3-4-5-6-7-8-9-10-J-Q-K-A'],
            id: 'paixing_1570_2',
        },
    },
    {
        id: 18214,
        comment: '5张花色相同的牌型',
        name: '同花',
        less: [7,8,9],
        larger: {
            [5]: true,
        },
        sortRule: [
            {
                args: [
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                    '黑桃>红桃>梅花>方块'
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 6,
        enableLaiZi: 0,
        typeRule: {
            args: [5],
            id: 'paixing_1575_1',
        },
    },
    {
        id: 18215,
        comment: '3张牌点相同的牌+任意1个对子',
        name: '三带二',
        less: [8,9],
        larger: {
            [6]: true,
            [5]: true,},
        sortRule: [
            {
                args: [
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 7,
        enableLaiZi: 0,
        typeRule: {
            args: [],
            id: 'paixing_1571_2',
        },
    },
    {
        id: 18216,
        comment: '4张牌点相同的的牌+任意1张其它牌',
        name: '四带一',
        less: [9],
        larger: {
            [7]: true,
            [6]: true,
            [5]: true,},
        sortRule: [
            {
                args: [
                    '3>2>A>K>Q>J>10>9>8>7>6>5>4',
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 8,
        enableLaiZi: 0,
        typeRule: {
            args: [1],
            id: 'paixing_1572_1',
        },
    },
    {
        id: 18217,
        comment: '5张牌点相连且花色相同的单牌连牌顺序【3-4-5-6-7-8-9-10-J-Q-K-A】只能单向连牌，不能循环连牌，同牌点的牌不能用2次',
        name: '同花顺',
        less: [9],
        larger: {
            [8]: true,
            [7]: true,
            [6]: true,
            [5]: true,},
        sortRule: [
            {
                args: [
                    'A>K>Q>J>10>9>8>7>6>5>4>3',
                    '黑桃>红桃>梅花>方块'
                ],
                id: 'PDK_paidiandaxiao_1579_1',
            },
        ],
        uniqueId: 9,
        enableLaiZi: 0,
        typeRule: {
            args: [5,
                '3-4-5-6-7-8-9-10-J-Q-K-A'],
            id: 'paixing_1570_9',
        },
    }
];