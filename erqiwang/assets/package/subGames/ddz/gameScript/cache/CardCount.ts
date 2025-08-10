import { Utils } from "../../../../../utils/Utils";
import { BaseCache } from "../../../../base/framework/vc/BaseCache";
import { Card } from "../common/ai/Card";
import { inf_ReconnectCardNumData } from "../common/InterfaceDefines";

/** 记牌器配置的数据结构体 */
export interface inf_CardNum {
    /** 牌值 */
    key: number,
    /** 数量 */
    num?: number,
}

export class CardCount extends BaseCache {
    
    private static instance: CardCount | null = null;
    private m_valueCount = {}; // 记录每张牌值对应的数量
    private m_handlers = [];
    constructor(name = "") {
		super(name);
        this._initCardNums();
	};
    
    public static getInstance(): CardCount {
        if (!CardCount.instance) {
            CardCount.instance = new CardCount();
        }
        return CardCount.instance;
    }

    /**
     * 初始化牌值对应的数量
     */
    _initCardNums(){
        this.m_valueCount = {[16]: 1, [17]: 1};
        for(let i = 3; i< 16; i++){
            this.m_valueCount[i] = 4;
        }
    }

    /**
     * 重置牌值对应的数量
     */
    resetCardNums(){
        this.m_valueCount = {[16]: 0, [17]: 0};
        for(let i = 3; i< 16; i++){
            this.m_valueCount[i] = 0;
        }
    }

    /**
     * 重连刷新记牌器数据
     * @param respData 
     */
    receiveReconnectCardNum(respData:inf_ReconnectCardNumData){
        this.resetCardNums();
        if(respData.isUseProp == 1){
            if(!Utils.table_isEmpty(respData?.pokers)){
                Object.keys(respData.pokers).forEach((key)=>{
                    this._updateCardNum(key, respData.pokers[key], true)
                })
            }
        }
    }
    /**
     * 更新每张牌的数值
     * @param values 
     */
    _updateCardNums(values: inf_CardNum[]){
        this.resetCardNums();
        values.forEach((item)=>{
            this.m_valueCount[Utils.number_valueOf(item.key)] = item.num;
        })
    }

    /**
     * 绑定更新
     * @param tag 
     * @param handle 
     */
    bindUpdate(tag, handle){
        this.m_handlers.push({tag: tag, handle: handle})
    }

    /**
     * 解除更新绑定
     * @param tag 
     */
    unBindUpdate(tag){
        this.m_handlers = this.m_handlers.filter((value)=> value.tag != tag);
    }

    _pokerConvert(byte ){
        let value = byte % 0x10;
        if (value < 3) {
            value = value + 13;
        } else if (value > 13) {
            value = value + 2;
        }
        return value;
    }

    /**
     * 通过手牌更新记牌器数据
     * @param cards 
     */
    updateOutCardNumByCards(cards, init=false){
        console.log("牌值--更新记牌器数据", cards);
        if(init){
            this._initCardNums();
        }
        cards.forEach((item)=>{
            this._updateCardNum(this._pokerConvert(item), -1)
        })
    }

    /**
     * 更新牌值的数量
     * @param value 
     * @param num 
     */
    _updateCardNum(value,num, isReconnect = false){
        value = Utils.number_valueOf(value)
        if(this.m_valueCount[value] != null){
            let cur = this.m_valueCount[value]
            this.m_valueCount[value] += num;
            if(this.m_valueCount[value] < 0){
                this.m_valueCount[value] = 0
            }
            console.log("牌值：",Card.getValueMapValueByKey(value), "  剩余张数：", this.m_valueCount[value], "---cur=",cur)
            // 通知更新UI
            this.m_handlers.forEach((item)=>{
                if(item["handle"]){
                    item["handle"](value,this.m_valueCount[value], isReconnect)
                }
            })
        }
    }
    
    /**
     * 获取记牌器数据
     * @returns 
     */
    getCardNumData(){
        let result = false;
        Object.keys(this.m_valueCount).forEach(key=>{
            if(this.m_valueCount[key] > 0){
                result = true;
            }
        })
        return result ? this.m_valueCount : {};
    }

    //清理房间数据
	public clear(): void {
		this.m_valueCount = {};
	}
}