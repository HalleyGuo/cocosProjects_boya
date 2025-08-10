import { _decorator, EventTouch, instantiate, Label, Node, Sprite, SpriteAtlas, SpriteFrame, Toggle } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import ButtonSimple from '../../base/framework/gui/button/ButtonSimple';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GlobalCmdHead, GlobalCmdHeadPHP } from '../../base/proj/gnet/GlobalCmd';
import { PlayerMgr } from './cache/PlayerMgr';
import { GJConstant } from './common/GJConstant';
import { GJRes } from './common/GJRes';
import { Common } from './common/idl/Common';
const { ccclass, property, menu } = _decorator;

/**
 * Name = GameHeadInfoPrefabCtr
 * URL = db://assets/package/game/scripts/GameHeadInfoPrefabCtr.ts
 * Time = Fri Sep 09 2022 11:45:37 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('GameHeadInfoPrefabCtr')
@menu('prefab/game/GameHeadInfoPrefabCtr')
export class GameHeadInfoPrefabCtr extends BaseComponent {

    //头像节点
    @property({ tooltip: "头像节点", type: Node })
    private headNode: Node | null = null;

    //头像框节点
    @property({ tooltip: "头像框节点", type: Node })
    private headFrameNode: Node | null = null;

    //性别节点
    @property({ tooltip: "性别", type: Node })
    private sexNode: Node | null = null;
    @property({ tooltip: "性别tx", type: Node })
    private sexTx: Node | null = null;

    //昵称
    @property({ tooltip: "昵称", type: Label })
    private nameLabel: Label | null = null;

    //用户ID
    @property({ tooltip: "用户ID", type: Label })
    private playIdLabel: Label | null = null;

    @property({ tooltip: "天梯icon", type: Sprite })
    private ladderIcon: Sprite | null = null;

    @property({ tooltip: "天梯等级 icon", type: Sprite })
    private ladderLevel: Sprite | null = null;

    @property({ tooltip: "天梯分数", type: Label })
    private ladderScore: Label | null = null;

    //钱币类型
    @property({ tooltip: "钱币类型", type: Node })
    private moneyCoin: Node | null = null;

    //积分类型
    @property({ tooltip: "积分类型", type: Node })
    private scoreCoin: Node | null = null;

    //比赛积分类型
    @property({ tooltip: "比赛积分类型", type: Node })
    private scoreCoinMatch: Node | null = null;

    //钱币数量
    @property({ tooltip: "钱币数量", type: Label })
    private moneyLabel: Label | null = null;

    //克隆道具
    @property({ tooltip: "克隆道具", type: Node })
    private cloneProp: Node | null = null;

    //性别男
    @property({ tooltip: "性别男", type: SpriteFrame })
    private manPic: SpriteFrame | null = null;

    //性别女
    @property({ tooltip: "性别女", type: SpriteFrame })
    private womanPic: SpriteFrame | null = null;

    //复制按钮
    @property({ tooltip: "复制按钮", type: Node })
    private btnCopy: Node | null = null;

    //踢人按钮
    @property({ tooltip: "踢人按钮", type: Node })
    private btnKick: Node | null = null;

    @property({ tooltip: "免费道具layer", type: Node })
    private freeProp: Node | null = null;

    @property({ tooltip: "互动道具layer", type: Node })
    private interactiveProp: Node | null = null;

    @property({ tooltip: "游戏战绩节点", type: Node })
    private gameRateNode: Node | null = null;

    @property(Node)
	continueToggle: Node = null!; // 连续使用
    @property(Label)
	totalNums: Label = null!; // 总局数

	@property(Label)
	totalRate: Label = null!; // 牌局胜率
    
	@property(Label)
	privateNums: Label = null!; // 私人房局数
	@property(Label)
	privateRate: Label = null!; // 私人房胜率
	@property(Node)
	continues: Node = null!; // 十连发节点

    @property(Node)
    vipNode: Node = null;
    @property(Label)
    vipLevel: Label = null;



    @property({ tooltip: "图集", type: SpriteAtlas })
    private imageAsset: SpriteAtlas | null = null;
    @property({ tooltip: "道具icon图集", type: SpriteAtlas })
    private propIconAsset: SpriteAtlas | null = null;
    
    //玩家id
    private _uid: number;
    //玩家座位号
    private _posID: number;

    //玩家缓存
    private _player: Common.UserInfo = null;

    private _currowPropParam = {
        num: 1,
        payInfo: null
    };

    private _propInfo;

    /**初始化添加事件绑定 */
    protected onInitModuleEvent(): void {
        //玩家基本信息有更新
        this.addModelListener(AppEvent.USER_UPDATE_INFO, this.updateUserInfo);
        //玩家资产有更新
        this.addModelListener(AppEvent.USER_UPDATE_PROPERTY, this.updateCoin);
        //玩家退出
        // this.addModelListener(GameEvent.VIEW_BROADCAST_PLAYER_EXIT, this.receiveUserExitRoom);
        //互道道具配置有更新
        this.addModelListener(AppEvent.UPDATE_INTERACTIVE_PROP_CONFIG, this.updatePropConfig);
        //添加道具购买结果
        this.addModelListener(AppEvent.NOTIFY_EXCHANGE_RESULT, this.notifyExchangeRes)
    }

    /**
     * 更新胜率信息
     */
    updateWinRateInfo(){
        let userInfo = PlayerMgr.getInstance().findPlayerWithUserId(this._uid)
        let gameUserInfo = userInfo?.gameUserInfo
        if(gameUserInfo){
            let win = Utils.number_valueOf(gameUserInfo.winCount) + Utils.number_valueOf(gameUserInfo.drawCount);
            let total = win + Utils.number_valueOf(gameUserInfo.loseCount);
            this.totalNums.string = total + ""
            this.totalRate.string = (total === 0 ? "0.00%" : (win*100 / total).toFixed(2) + "%") + `(${win}胜)`
    
            total = gameUserInfo.friendTotal
            win = gameUserInfo.friendWin
            if( Utils.number_valueOf(total, 0)  <= 0){
                // 低版本未透传数据时，显示为空
                this.privateNums.string = "0";
                this.privateRate.string = "0.00%(0胜)";
            }else{
                this.privateNums.string = total + ""
                this.privateRate.string = (total === 0 ? "0.00%" : (win*100 / total).toFixed(2) + "%") + `(${win}胜)`
            }
        }
	}


    onLoad() {
        this.getComp();
        this.checkBaseData();
        this.initView();
        this.updateUserInfo();
        this.updateVipView();
    };
    
    start() {
        this.updateFreeProps();
        this.updatInteractiveProps();
        this.updateWinRateInfo();
        this.continues.active = (this._uid != GCache.User.getUserMid()); // 其它玩家能看到十连发的显示
        if(this.continues.active){
            this.continueToggle.getComponent(Toggle).isChecked = true;
        }
    };

    /** 更新玩家数据 */
    updateUserPlayer() {
        this._player = PlayerMgr.getInstance().findPlayerWithUserId(this._uid)
        if (this._player) {
            this._posID = this._player.seatId;
        } else {
            this._posID = null;
        }
    }

    private checkPrivate(){
        if(!ClientInfo.deviceInfo.is_support_private){
			// 没有私人房，隐藏私人房战绩信息
            let childs = ["lab3","privateNums","lab4","privateRate"]
            for(let i = 0;i<childs.length;i++){
                this.gameRateNode.getChildByName(childs[i]).active = false;
            }
		}
    }
    
    initView() {
        this.checkPrivate();
        this.cloneProp.active = false;
        let kickEnable = false;

        if (GCache.SelectGame.isInMatchRoom()) {
            this.moneyCoin.active = false;
            this.scoreCoin.active = false;
            this.scoreCoinMatch.active = true;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            let masterInfo = GCache.PrivateData.getPrivateRoomMasterInfo();
            if (Utils.isNotNull(masterInfo) && GCache.User.getUserMid() == masterInfo.userId) {
                kickEnable = true;
            }
            this.moneyCoin.active = false;
            this.scoreCoin.active = true;
            this.scoreCoinMatch.active = false;
        } else {
            this.moneyCoin.active = true;
            this.scoreCoin.active = false;
            this.scoreCoinMatch.active = false;
        }
        this.btnCopy.active = !kickEnable;
        this._updateKickBtn(kickEnable)
    }

    _updateKickBtn(isActive){
        if(this._uid == GCache.User.getUserMid()){
            isActive = false; // 自己不显示踢人按钮
        }
        this.btnKick.active = isActive;
    }

    getComp() {
        let comp = this.node.getComponent(DelegateComponent)
        if (comp) {
            let param = comp.getParams();
            if (Utils.isNull(param) == false) {
                this._uid = param.uid;
            }
        }
    }

    /**
     * 检验用户基础信息
     * @returns 
     */
    checkBaseData() {
        if (!this._uid) {
            return;
        }
        this.updateUserPlayer();
        if (!this._player) {
            return;
        }
    }
    /** 更新玩家信息 */
    updateUserInfo(event = null, uid = null) {
        if (event != null && uid != this._uid) {
            return;
        }
        this.updateUserPlayer();
        if (!this._player) {
            return;
        }
        this.updateHead();
        this.updateUserHeadBox();
        this.updateCoin();
        this.updateLadderIcon();
        this.updateWinRateInfo();
    }

    /**
     * 更新玩家界面信息
     * @returns 
     */
    updateHead() {
        if (!this._player) {
            return;
        }
        let gameUserInfo = this._player.gameUserInfo;
        let sex = Utils.number_valueOf(gameUserInfo.sex);
        sex = sex > 0 ? sex : 1;
        this.sexNode.active = true;
        this.sexTx.getComponent(Label).string = sex == 2 ? "性别:女" : "性别:男";

        let spriteLoad = this.headNode.getComponent(SpriteLoad);
        let url = gameUserInfo.avatar_b || gameUserInfo.avatar_s
        if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
                } else {
                    spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);
            }
        }

        if (sex == 2) {//女
            this.sexNode.getComponent(Sprite).spriteFrame = this.womanPic;
        } else { //男
            this.sexNode.getComponent(Sprite).spriteFrame = this.manPic;
        }

        //昵称
        let maxLen = 6;
        if (Utils.string_isAllOneBytes(gameUserInfo.nickName)) {
            maxLen = 10;
        }
        this.nameLabel.string = `${Utils.string_subString(gameUserInfo.nickName, maxLen)}`;
        this.playIdLabel.string = String(this._player.userId);
    }

    //更新用户头像框
    updateUserHeadBox() {
        // if (!this._player) {
        //     return;
        // }
        // let gameUserInfo = this._player.gameUserInfo;
        // let spriteLoad = this.headFrameNode.getComponent(SpriteLoad);
        // if (Utils.string_isHttp(gameUserInfo ? gameUserInfo["headBox"] : "")) {
        //     spriteLoad.setRemoteUrl(gameUserInfo["headBox"]);
        // }
    }

    /**
     * 更新玩家银币
     * @param event 
     * @param uid 
     * @returns 
     */
    updateCoin(event = null, uid = null) {
        if (event != null && uid != this._uid) {
            return;
        }
        this.updateUserPlayer();
        if (!this._player) {
            return;
        }
        this.moneyLabel.string = Utils.formatMoney(this._player.money,{maxLen:4, isSimplify: true})
    }

    updateLadderIcon(){
        let userInfo = PlayerMgr.getInstance().findPlayerWithUserId(this._uid)
        let score = userInfo.gameUserInfo.ladderScore || 0
        let config = GCache.LadderData.getLadderConfig(score)
        if (!Utils.table_isEmpty(config)){
            let iconData = GCache.LadderData.getLadderRankIconByLevel(config.level)
            this.ladderIcon.getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path)
            let currentRank = userInfo.gameUserInfo?.ladderRank || 0
            let txtData = GCache.LadderData.getLadderRankTxtByLevel(config.level, currentRank);
            this.ladderLevel.getComponent(SpriteLoad).setLocalLoad(txtData.bundle, txtData.path)
            // if(this._uid == GCache.User.getUserMid()){
            //     this.ladderScore.string = `${score}/${config.endRange}`; //只有自己才显示天梯具体分数
            // }else{
            //     this.ladderScore.string = '';
            // }
            this.ladderScore.string = `${score}/${config.endRange}`; //显示天梯具体分数
        }
    }

    getPropConfig(_type){
        let dataList = Utils.clone(GJConstant.EmojiProp);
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
     * 点击关闭
     * @param event 
     */
    onClickClose(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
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
            console.log("互动道具信息-----",info)
            let propsId = info.propID;
            let fromId = GCache.User.getUserMid()
            fromId = Utils.number_valueOf(fromId)
            let isChecked = this.continueToggle.getComponent(Toggle).isChecked
            // let obj = {
            //     from: fromId,
            //     to: this._uid,
            //     num: isChecked == true ? 10 : 1, // 使用数量
            //     propsId: propsId
            // }
            let obj = {
                activeMids: `${PlayerMgr.getInstance().getMyPlayerInfo().seatId},${this._posID}`, // 对哪个位置使用 ep:0对1位置使用道具
                propsType: propsId, // 道具ID
                propsNum: isChecked == true ? 10 : 1, // 使用数量,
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
        // 不可对自己使用
        if(this._uid == GCache.User.getUserMid()){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "互动道具无法对自己使用！" });
            return false;
        }

        // 校验道具数量是否足够
        let isChecked = this.continueToggle.getComponent(Toggle).isChecked
        if(isChecked == true && info.num < 10){
            // this.continueToggle.getComponent(Toggle).isChecked = false;
            // EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "互动道具数量不足，无法使用十连发！"});
            this.buyPropsInGame(info, 10 - info.num);
            return false;
        }else if(info.num <= 0){
            this.buyPropsInGame(info, 1);
            return false;
        }
        return true;
    }

    // 游戏内购买道具
    buyPropsInGame(propInfo, num) {   
        let roomState = GCache.Desk.getRoomStates();
        if(roomState >= 2 && roomState <= 4){
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '游戏准备后，不可再购买道具！' });
            return;
        }   
        // 道具信息
        let name = propInfo.name;
        this._propInfo = propInfo;
        let payInfo = GCache.ShopInfo.getPriceByResType(GConstants.ShopSmallTabType.PROPS, propInfo.propID);
        if(payInfo.isEmpty){
            return;
        }
        let config = {
            num: num,
            payInfo: payInfo,
        }
        this._currowPropParam = config;
        console.log("购买道具的参数 config", config)
        let param = {
            title: '温馨提示',
            txt_desc: `是否消耗${payInfo.price * num}银币购买${num}个${name}？`,
            notshowClose: false,
            alignLeftTop: false,
            buttonsMap: [
                {
                    label: GConstants.BtnConf.Label_Cancel,
                    click: () => {
                        PopupController.getInstance().onCloseView("", UIID.NoticeDialog);
                    }
                },
                {
                    label: GConstants.BtnConf.Label_Confirm,
                    click: () => {
                        PopupController.getInstance().onCloseView("", UIID.NoticeDialog);                      
                        this.payForProp();
                    }
                }
            ]
        }
        PopupController.getInstance().onOpenView("", UIID.NoticeDialog, param);
    }

    /** 购买道具 */
    payForProp() {
        let res = this.checkProperty();
        if (!res) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '银币不足，无法购买使用' });
            return;
        }
        this.startExchange();
    }

    /** 检查资产是否满足条件 */
    checkProperty() {
        let minMoney = 0;
        let info = GCache.SelectGame.getCurRoomInfo()
		if(info){
			minMoney = info.min_money * 1.5; // 最低门槛
            if ((GCache.User.getUserMoneyByID(GConstants.PropertyType.SILVER_COIN) - minMoney) >= (this._currowPropParam.payInfo.price * this._currowPropParam.num)) {
                return true;
            }else {
                return false;
            }
		}
        return false;
    }

    /** 开始兑换 */
    startExchange() {
        let itemData = {
            gid: this._currowPropParam.payInfo.goodsID,  //商品ID
            gnum: this._currowPropParam.num,    //兑换的数量
            isShowGetPropDialog: false, //是否显示获得道具弹窗
        }
        console.log('银币兑换道具参数', itemData)
        EventManager.dispatch(AppEvent.NET_CMD_REQ_BUY_MALL_PROP, itemData);
    }

    /** 道具购买结果 */
    notifyExchangeRes(event, res) {
        res = Utils.table_verify(res);
        if (res["state"] == true) {
            // 请求房间互动道具配置
            EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG, param: {}});
        }else{
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: '购买失败，请稍后重试~' });
        }
    }

    /**
     * 玩家退出房间 关闭界面
     * @param event 
     * @param posID 
     */
    receiveUserExitRoom(event, posID) {
        if (posID != null && posID == this._posID) {
            this.node.destroy();
        }
    }

    /**
     * 复制ID
     * @param e 
     */
    onClickCopy(e: any) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let uid = String(this._uid)
        Platform.copyClipboard(uid);
    }

    /**
     * 点击10连抽
     * @param e 
     */
    onClickContinueToggle(evetn,custom) {
        let isChecked = this.continueToggle.getComponent(Toggle).isChecked;
        this.continueToggle.getComponent(Toggle).isChecked = !isChecked
    }

    /**
     * 踢出
     * @param e 
     */
    onClickKick(e: any) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        let data = {
            sUid: GCache.User.getUserMid(),
            sName: GCache.User.getUserName(),
            tUid: this._uid,
            tName: this._player.gameUserInfo.nickName,
        }

        let sendMsg = {
			cmd: GlobalCmdHead.CLIENT_COMMAND_JIFEN_ROOM_KICK_USER,
			body: data,
		}
		EventManager.dispatch(AppEvent.NET_SEND_MSG, sendMsg)
        
        this.node.destroy();
    }

    updateVipView(){
        let userInfo = PlayerMgr.getInstance().findPlayerWithUserId(this._uid)
        let gameUserInfo = userInfo?.gameUserInfo;
        if(Utils.table_isEmpty(GCache.User.getVipConfigData())){
            this.vipNode.active = false;
            return;
        }
        if(gameUserInfo && gameUserInfo['vipLevel'] > -1){
            this.vipLevel.string = String(gameUserInfo['vipLevel']);
        }else{
            this.vipLevel.string = '0';
        }
        this.vipNode.active = true;
	}

    updatePropConfig(){
        if(this._currowPropParam.payInfo){
            let propsId = this._propInfo.propID;
            let fromId = GCache.User.getUserMid()
            fromId = Utils.number_valueOf(fromId)
            let isChecked = this.continueToggle.getComponent(Toggle).isChecked
            let obj = {
                activeMids: `${PlayerMgr.getInstance().getMyPlayerInfo().seatId},${this._posID}`, // 对哪个位置使用 ep:0对1位置使用道具
                propsType: propsId, // 道具ID
                propsNum: isChecked == true ? 10 : 1, // 使用数量,
            };
            EventManager.dispatch(AppEvent.REQ_USE_CONSUME_PROPS, obj);
            this.node.destroy();
        }
    }

    //销毁
    onDestroy() {

    };

}

