
import { _decorator, EventTouch, instantiate, Label, Node, Sprite, SpriteAtlas, UITransform, Vec3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import ButtonSimple from '../../base/framework/gui/button/ButtonSimple';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { BHConstant } from './common/BHConstant';
import { BHRes } from './common/BHRes';
import { GameEvent } from './common/GameEvent';
import { Common } from './common/idl/Common';
const { ccclass, property, menu } = _decorator;

/**
 * Name = gameUserInfoPrefabCtr
 * URL = db://assets/resources/game_gj/gameUserInfoPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:02:37 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('userInfoPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/userInfoPrefabCtr')

export class gameUserInfoPrefabCtr extends BaseComponent {
	//性别图片节点
	@property(Node)
	sexNode: Node = null!;
	//头像节点
	@property(Node)
	headNode: Node = null!;
	//用户昵称
	@property(Label)
	userName: Label = null!;
	//用户ID
	@property(Label)
	userID: Label = null!;
	//用户银币
	@property(Label)
	userCoin: Label = null!;
	//用户胜率
	@property(Label)
	userWin: Label = null!;
	//用户段位
	@property(Node)
	userLevel: Node = null!;

    //克隆道具
    @property({ tooltip: "克隆道具", type: Node })
    private cloneProp: Node | null = null;

    @property({ tooltip: "免费道具layer", type: Node })
    private freeProp: Node | null = null;
    @property({ tooltip: "互动道具layer", type: Node })
    private interactiveProp: Node | null = null;

    @property({ tooltip: "图集", type: SpriteAtlas })
    private imageAsset: SpriteAtlas | null = null;
	
    @property({ tooltip: "道具icon图集", type: SpriteAtlas })
    private propIconAsset: SpriteAtlas | null = null;



	//私有属性
	_mid: number = 0;
	//是否是我自己
	_isMySelf: boolean = false;
	//缓存玩家类
	_playerCache: Common.UserInfo = null;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//用户信息有更新
		this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updatePlayerInfo)
        //玩家资产有更新
        this.addModelListener(GameEvent.USER_UPDATE_PROPERTY, this.updateCoin);
	}

	onLoad() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let mid = comp.getParams()
			this.updatePlayer(mid)
		}

		this.updateLevelState();

	};

	start() {
        this.cloneProp.active = false;
        this.updateFreeProps();
        this.updatInteractiveProps();
	};

	//段位展示状态刷新
	updateLevelState() {
		this.userLevel.active = BHConstant.GjLevelShowState
	}

	//更新当前玩家mid
	updatePlayer(mid) {
		if (!mid) {
			return
		}
		let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(mid)
		if (!playerObj) {
			return
		}
		this._playerCache = playerObj;
		this._mid = this._playerCache.userId
		this._isMySelf = this._mid == GCache.User.getUserMid();

		this.updatePlayerInfo();
	}
	//更新用户信息
	updatePlayerInfo(event = null) {
		//玩家钱币
		this.userCoin.string = Utils.formatMoney(this._playerCache.money,{maxLen:4, isSimplify: true});
        let maxLen = 6;
		let userName = PlayerMgr.getInstance().getUserNick(this._playerCache.gameUserInfo);
        if (Utils.string_isAllOneBytes(userName)) {
            maxLen = 10;
        }
        userName = Utils.string_subString(userName, maxLen);
		//玩家昵称
		this.userName.string = userName;
		//玩家ID
		this.userID.string = "" + this._playerCache.userId;
		//玩家头像与性别
       let avata = PlayerMgr.getInstance().getUserAvatar(this._playerCache.gameUserInfo, true)
		this.changeSex(this._playerCache.gameUserInfo.sex, avata);
		// let winNum = this._playerCache.win;
		// let allNum = this._playerCache.loseCount + winNum;
		// let winningPprobability = Math.round((winNum / allNum) * 100);
		// if (winningPprobability) {
		// 	//玩家胜率和胜场
		// 	this.userWin.string = `${winningPprobability}%(${winNum}胜)`
		// }

	}

	changeSex(value: number, head?) { //修改默认头像和性别
		if (!this._playerCache) {
			return
		}
		let node = this.headNode.getComponent(SpriteLoad);
		let sexNode = this.sexNode.getComponent(SpriteLoad);
		let headArray = PlayerMgr.getInstance().getUserAvatar(this._playerCache.gameUserInfo, true);
		console.log(headArray, "玩家头像")
		if (value == 2) {
			sexNode.setLocalLoad(BHRes.Picture_UserSex_girl.bundle, BHRes.Picture_UserSex_girl.path);
		} else {
			sexNode.setLocalLoad(BHRes.Picture_UserSex_boy.bundle, BHRes.Picture_UserSex_boy.path);
		}
		let len = this.userName.getComponent(UITransform).width;
		this.sexNode.position = new Vec3(80 + len / 2, 0, 0);

		if (headArray && headArray != "") {
			node.setRemoteUrl(headArray, () => {
                if (value == 2) {
                    node.setLocalLoad(BHRes.Picture_UserBigHead_girl.bundle, BHRes.Picture_UserBigHead_girl.path);
                } else {
                    node.setLocalLoad(BHRes.Picture_UserBigHead_boy.bundle, BHRes.Picture_UserBigHead_boy.path);
                }
            })
		}else{
            if (value == 2) {
                node.setLocalLoad(BHRes.Picture_UserBigHead_girl.bundle, BHRes.Picture_UserBigHead_girl.path);
            } else {
                node.setLocalLoad(BHRes.Picture_UserBigHead_boy.bundle, BHRes.Picture_UserBigHead_boy.path);
            }
        }
	}


	//点击了关闭
	onClickClose(event: EventTouch) {
		this.node.destroy();
	}
	//道具的点击事件
	onClickProps(event: EventTouch) {
		let node = event.getCurrentTarget();
		if (!node["Data"]) {
			return;
		}
		//此处要发送道具使用
	}
	//销毁
	onDestroy() {

	};

    getPropConfig(_type){
        let dataList = Utils.clone(BHConstant.EmojiProp);
        let config = GCache.SelectGame.getPopConfig()
        console.log("getPropConfig---------互动道具配置：",config)
        let info = [];
        let list = []
        if(_type == "free"){
            list = config?.free
        }else{
            list = config?.notfree
        }
        if(list){
            for(let i = 0, len = dataList.length; i < len; i++){
                let data = dataList[i];
                data.propID = Number(data.propID)
                for(let j = 0, len1 = list.length; j < len1; j++){
                    if(data.propID == Number(list[j].type)){
                        data.num = list[j].allow_num + list[j].free_num; //拥有的数量
                        info.push(Utils.mergeObject(data, list[j]))
                        break;
                    }
                }
            }
            info.sort((a, b) => {
                return a.sort - b.sort;
            })
        }
        return info;
    }

    /**
     * 免费道具列表
     */
    updateFreeProps() {
        let dataList = this.getPropConfig("free");
        console.log("免费互动道具配置：", dataList)
        let maxLen = this.freeProp.children.length; // 当前显示的行数
        if (dataList.length > maxLen) {
            maxLen = dataList.length;
        }
        for (let i = 0; i < maxLen; i++) {
            let info = dataList[i];
            if (info != null) {
                let itemNode = this.freeProp.children[i];
                if (itemNode == null) {
                    itemNode = instantiate(this.cloneProp);
                    this.freeProp.addChild(itemNode);
                }
                let img_item = itemNode.getChildByName("img_item");
                let spriteFrame = this.propIconAsset.getSpriteFrame(info.icon)
                if (spriteFrame) {
                    let spriteComponent = img_item.getComponent(Sprite);
                    spriteComponent.sizeMode = 0;
                    spriteComponent.spriteFrame = spriteFrame;
                    img_item.active = true;
                }
                // 道具数量
                this._setPropNums(itemNode,info);
                itemNode["PropData"] = info;
                itemNode.active = true;
                itemNode.getComponent(ButtonSimple).setCustomEventData("free")
            } else {
                if (this.freeProp.children[i]) {
                    this.freeProp.children[i].destroy();
                }
            }
        }
    }

    /**
     * 设置道具的数量
     * @param item 
     * @param info 
     */
    _setPropNums(item, info){
        let numbg = item.getChildByName("numbg").getComponent(Sprite);
        let numtx = item.getChildByName("numTx").getComponent(Label);
        let num = info.num; // 读取配置中默认的免费次数
        numbg.spriteFrame = this.imageAsset.spriteFrames[num > 0 ? "num_bg" : "gary_num_bg"]
        numtx.string = num >= 100 ? "99" : (num + "");
    }

    /**更新互动道具列表 */
    updatInteractiveProps() {
        let dataList = this.getPropConfig("notfree");
        console.log("非免费互动道具配置：", dataList)
        this.interactiveProp.children.forEach((item) => {
            item.destroy();
        })
        for (let i = 0, len = dataList.length; i < len; i++) {
            let info = dataList[i];
            if (info != null) {
                let itemNode = instantiate(this.cloneProp);
                this.interactiveProp.addChild(itemNode);
                let img_item = itemNode.getChildByName("img_item");
                let spriteFrame = this.propIconAsset.getSpriteFrame(info.icon)
                if (spriteFrame) {
                    let spriteComponent = img_item.getComponent(Sprite);
                    spriteComponent.sizeMode = 0;
                    spriteComponent.spriteFrame = spriteFrame;
                    img_item.active = true;
                }
                // 道具数量
                this._setPropNums(itemNode,info);
                itemNode["PropData"] = info;
                itemNode.active = true;
                itemNode.getComponent(ButtonSimple).setCustomEventData("interactive")
            } else {
                if (this.interactiveProp.children[i]) {
                    this.interactiveProp.children[i].destroy();
                }
            }
        }
    }

    /**
     * 更新玩家银币
     * @param event 
     * @param uid 
     * @returns 
     */
    updateCoin(event = null, uid = null) {
		this.userCoin.string = Utils.formatMoney(GCache.User.getUserMoneyByID(0),{maxLen:4, isSimplify: true});
    }
    /**
     * 点击互动道具
     * @param event 
     * @returns 
     */
    onClickProp(event: EventTouch, custom: string) {
        let node = event.currentTarget;
        if (node["PropData"] == null) {
            return;
        }
        let info = node["PropData"];
        if(this._checkCanUse(info)){
			EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
            console.log("互动道具信息-----",info)
            let propsId = info.propID;
            let fromId = GCache.User.getUserMid()
            fromId = Utils.number_valueOf(fromId)
            // let obj = {
            //     from: fromId,
            //     to: this._uid,
            //     num: isChecked == true ? 10 : 1, // 使用数量
            //     propsId: propsId
            // }
            let obj = {
                activeMids: `${PlayerMgr.getInstance().myPlayerInfo.seatId},${PlayerMgr.getInstance().findPlayerWithUserId(this._mid).seatId}`, // 对哪个位置使用 ep:0对1位置使用道具
                propsType: propsId, // 道具ID
                propsNum: 1, // 使用数量,
            };
           
            // EventManager.dispatch(FXJEvent.GAME_REQ_EMOJI_PROPS_MSG, propsId, obj);
            EventManager.dispatch(AppEvent.REQ_USE_CONSUME_PROPS, obj);
            console.log("点击发送道具:onClickProp")
            this.node.destroy();
        }
    }

    /**检查是否可以使用互动道具
     * 1、道具数量不足时不可使用
     * 2、不可对自己使用
     */
    _checkCanUse(info){
        // 判断数据数量是否足够
        if(info.num <= 0){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: this._mid == GCache.User.getUserMid() ? "您还未拥有该互动道具，请去商城进行购买。" : "该道具数量不足，请在商城购买后使用。"});
            return false;
        }
        // 不可对自己使用
        if(this._mid == GCache.User.getUserMid()){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "互动道具无法对自己使用！" });
            return false;
        }
        return true;
    }

}

