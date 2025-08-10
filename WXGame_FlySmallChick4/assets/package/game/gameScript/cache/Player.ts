/**
 * Name = Player
 * URL = db://assets/package/game/cache/Player.ts
 * Time = Sat May 28 2022 16:55:03 GMT+0800 (中国标准时间)
 * Author = xueya
 * 单个玩家
 */

import { Logger } from "../../../../utils/Logger";


export class Player {
	//用户uid
	private _mid: number = -1;
	//玩家座位号(客户端)
	private _seatID: number = -1;

	//玩家座位号(服务端)
	private _serverSeatID: number = -1;

	//昵称
	private _nickname: string = "";
	//性别 0 - 保密，1 - 男 ,2 - 女（默认显示男头像）
	private _sex: number = 0;
	//头像
	private _head: string = "";
	//现金银币
	private _money: number = 0;
	//用户hp
	private _hp: number = 0;
	//用户exp
	private _exp: number = 0;
	//记录:输
	private _loseCount: number = 0;
	//记录:赢
	private _winCount: number = 0;
	//记录:平
	private _drawCount: number = 0;
	//记录:天梯分
	private _ladderScore: number = 0;
	//是否是托管
	private _isAI: boolean = false;

	//是否准备 0未准备 1已准备
	private _isReady: number = 0

	//是否是我自己
	private _isMySelf = false;

	//用户进入游戏时公开的信息
	private _publicInfo = null;



	//实例化
	constructor(name?: string) {
		console.log("玩家信息初始化")
	};

	set isMySelf(isMe: boolean) {
		this._isMySelf = isMe;
	}
	get isMySelf() {
		return this._isMySelf;
	}

	set mid(id: number) {
		if (id == null) {
			id = 0
		}
		this._mid = id;
	}
	get mid(): number {
		return this._mid;
	}

	set seatID(id: number) {
		if (id == null) {
			id = -1
		}
		this._seatID = id;
	}
	get seatID(): number {
		return this._seatID;
	}
	set serverSeatID(id: number) {
		if (id == null) {
			id = -1
		}
		this._serverSeatID = id;
	}
	get serverSeatID(): number {
		return this._serverSeatID;
	}


	set nickname(name: string) {
		if (name == null) {
			name = ""
		}
		this._nickname = name;
	}
	get nickname(): string {
		return this._nickname;
	}
	set sex(num: number) {
		if (num == null) {
			num = 0
		}
		this._sex = num;
	}
	get sex(): number {
		return this._sex;
	}
	set head(str: string) {
		if (str == null) {
			str = ""
		}
		this._head = str;
	}
	get head(): string {
		return this._head;
	}

	set money(num: number) {
		if (num == null) {
			num = 0
		}
		this._money = num;
	}
	get money(): number {
		return this._money;
	}
	set hp(num: number) {
		if (num == null) {
			num = 0
		}
		this._hp = num;
	}
	get hp(): number {
		return this._hp;
	}
	set exp(num: number) {
		if (num == null) {
			num = 0
		}
		this._exp = num;
	}
	get exp(): number {
		return this._exp;
	}
	set loseCount(num: number) {
		if (num == null) {
			num = 0
		}
		this._loseCount = num;
	}
	get loseCount(): number {
		return this._loseCount;
	}
	set winCount(num: number) {
		if (num == null) {
			num = 0
		}
		this._winCount = num;
	}
	get winCount(): number {
		return this._winCount;
	}
	set drawCount(num: number) {
		if (num == null) {
			num = 0
		}
		this._drawCount = num;
	}
	get drawCount(): number {
		return this._drawCount;
	}
	set ladderScore(num: number) {
		if (num == null) {
			num = 0
		}
		this._ladderScore = num;
	}
	get ladderScore(): number {
		return this._ladderScore;
	}
	set isAI(state: boolean) {
		if (state == null) {
			state = false
		}
		this._isAI = state;
	}
	get isAI(): boolean {
		return this._isAI;
	}


	set publicInfo(info) {
		this._publicInfo = info;
	}
	get publicInfo() {
		return this._publicInfo;
	}
	/** 更新玩家信息 */
	public updateInfo(infoMap) {
		if (!infoMap) {
			return
		}
		if (infoMap["ai"] != null && infoMap["ai"] != undefined) {
			this.isAI = infoMap["ai"]
		}

		if (infoMap["money"] != null && infoMap["money"] != undefined) {
			this.money = infoMap["money"];
		}
		if (infoMap["exp"] != null && infoMap["exp"] != undefined) {
			this.exp = infoMap["exp"]
		}
		if (infoMap["result"] != null && infoMap["result"] != undefined) {
			if (infoMap["result"] > 0) {
				this._winCount = this._winCount + 1
				this._publicInfo["winCount"] = this.winCount
			} else if (infoMap["result"] == 0) {
				this._drawCount = this._drawCount + 1
				this._publicInfo["drawCount"] = this.drawCount

			} else if (infoMap["result"] < 0) {
				this._ladderScore = this._ladderScore + 1
				this._publicInfo["ladderScore"] = this.ladderScore
			}
		}
	}
	dump() {
		console.log(`============这是玩家 ${this.mid} 的个人信息输出============`)
		console.log("本地座位号:" + this._seatID)
		console.log("服务端座位号:" + this._serverSeatID)
		console.log("Mid:" + this.mid)
		console.log("性别:" + this.sex)
		console.log("昵称:" + this._nickname)
		console.log("金币:" + this.money)
		console.log("Hp:" + this.hp)
		Logger.dump(this.publicInfo)
		console.log(`============*********************************============`)
	}
}

