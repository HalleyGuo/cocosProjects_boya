/**
 * Name = GamePrivateRecordPrefabCtr
 * URL = db://assets/package/game/scripts/GamePrivateRecordPrefabCtr.ts
 * Time = Tue Oct 31 2023 15:51:43 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 *  房间内当前轮的对局记录信息
 */

import { Color, EventTouch, Label, Layout, Node, ScrollView, UITransform, _decorator, find, instantiate } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomSettleInfo } from '../../base/framework/InterfaceDefines';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;

interface TabContentInfo {
    node: Node,
    load: boolean,
    loadFunc: string
}
 
@ccclass('GamePrivateRecordPrefabCtr')
@menu('prefab/game/GamePrivateRecordPrefabCtr')
export class GamePrivateRecordPrefabCtr extends BaseComponent {
    
    /** 对局信息节点 */
    @property({ tooltip: "对局信息节点", type: Node })
    private nodeGameInfo: Node | null = null;

    @property({ tooltip: "顶部tab标题", type: Node })
    private tabTx: Node | null = null;

    @property({ tooltip: "顶部tab1", type: Node })
    private nodeTabToggle_1: Node | null = null;
    @property({ tooltip: "顶部tab2", type: Node })
    private nodeTabToggle_2: Node | null = null;
    @property({ tooltip: "顶部tab3", type: Node })
    private nodeTabToggle_3: Node | null = null;
    
    /** 对局信息Item节点 */
    @property({ tooltip: "对局信息Item节点", type: Node })
    private nodeGameInfoItem: Node | null = null;

    /** 对局信息List节点 */
    @property({ tooltip: "对局信息List节点", type: ScrollView })
    private nodeGameInfoList: ScrollView | null = null;

    /** 对局详情节点 */
    @property({ tooltip: "对局详情节点", type: Node })
    private nodePokerInfo: Node | null = null;

    /** 对局详情Item节点 */
    @property({ tooltip: "对局详情Item节点", type: Node })
    private nodePokerInfoItem: Node | null = null;

    /** 对局详情List节点 */
    @property({ tooltip: "对局详情List节点", type: ScrollView })
    private nodePokerInfoList: ScrollView | null = null;

    /** 对局详情空节点 */
    @property({ tooltip: "对局详情空节点", type: Node })
    private nodePokerInfoEmpty: Node | null = null;

    /** 积分排行节点 */
    @property({ tooltip: "积分排行节点", type: Node })
    private nodeRankInfo: Node | null = null;

    /** 积分排行局数Label */
    @property({ tooltip: "积分排行局数Label", type: Label })
    private labelRankInfoRound: Label | null = null;

    /** 积分排行List节点 */
    @property({ tooltip: "积分排行List节点", type: ScrollView })
    private nodeRankInfoList: ScrollView | null = null;
    
    /** 积分排行空节点 */
    @property({ tooltip: "积分排行空节点", type: Node })
    private nodeRankInfoEmpty: Node | null = null;
    
    /** 当前选择tab */
    private _curSeletedTab: string = "";

    /** tab分页内容列表 */
    private _tabContentList: TabContentInfo[] = null;

    /** 私人房结算数据 */
    private _settleData: inf_PrivateRoomSettleInfo = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this._settleData = GCache.PrivateData.getPrivateRoomSettleInfo();

        this.nodeGameInfoItem.active = false;
        this.nodePokerInfoItem.active = false;
        this.nodeGameInfo.active = false;
        this.nodePokerInfo.active = false;
        this.nodeRankInfo.active = false;

        this._tabContentList = [
            {node: this.nodeRankInfo, load: false, loadFunc: "initViewRankInfo"},
            {node: this.nodePokerInfo, load: false, loadFunc: "initViewPokerInfo"},
            {node: this.nodeGameInfo, load: false, loadFunc: "initViewGameInfo"}
        ];
        this._curSeletedTab = "1";
    };

    initViewGameInfo() {
        let roomData = GCache.PrivateData.getPrivateRoomData();
        if (Utils.isNull(roomData)) {
            return;
        }

        let config = GCache.PrivateData.getPrivateRoomConfigByGameId(roomData.gameId);
        if (Utils.isNull(config)) {
            return;
        }

        let gameInfoList = GCache.PrivateData.getPrivateRoomGameInfo(roomData.gameId, config, roomData.param)
        if (!Utils.table_isEmpty(gameInfoList)) {
            gameInfoList.forEach((value, index, array) => {
                let item = instantiate(this.nodeGameInfoItem);
                let textConfigName = item.getChildByName("textConfigName").getComponent(Label);
                textConfigName.string = Utils.string_format("{0}:", value["itemName"] || "") ;

                let textConfigInfo = item.getChildByName("textConfigInfo").getComponent(Label);
                textConfigInfo.string = value["itemStr"] || "";
                textConfigInfo.updateRenderData(true)
                
                let h = textConfigInfo.getComponent(UITransform).height + 10
                item.getComponent(UITransform).height = h

                item.active = true;
                this.nodeGameInfoList.content.addChild(item);
                
            })

        }
    }
    initViewPokerInfo() {
        let data = this._settleData;

        if (!Utils.isNull(data) && !Utils.table_isEmpty(data.recordList)) {
            this.nodePokerInfoEmpty.active = false;
            this.nodePokerInfoList.node.active = true;

            this.nodePokerInfoList.content.destroyAllChildren();
            let dataMaster = GCache.PrivateData.getPrivateRoomMasterInfo();
            let roundsCount = data.recordList[0].roundsCount;
            for (let i = 0; i < roundsCount; i++) {
                let item = instantiate(this.nodePokerInfoItem);
                item.getChildByName("bg_round").getChildByName("textRound").getComponent(Label).string = String(roundsCount - i);
                let nodeUserList = item.getChildByName("nodeUserList");
                let itemUserList = nodeUserList.children;
                itemUserList.forEach((itemUser, index, array) => {
                    let value = data.recordList[index];

                    if (Utils.isNull(value)) {
                        itemUser.active = false;
                    } else {
                        let userHead = find("nodeHeadBox/mask/userHead", itemUser);
                        this.updateUserHead(userHead, value.userInfo.sex, value.userInfo.avatar);
                        itemUser.getChildByName("textUserNick").getComponent(Label).string = Utils.string_subString(value.userInfo.nickName, 6);
    
        
                        itemUser.getChildByName("spriteOwner").active = dataMaster.userId == value.userId;
                        if(value.userId == GCache.User.getUserMid()){
                            itemUser.getChildByName("spriteSelf").active = true
                            itemUser.getChildByName("textUserNick").getComponent(Label).color = new Color(232, 136, 76, 255);
                        }else{
                            itemUser.getChildByName("spriteSelf").active = false
                            itemUser.getChildByName("textUserNick").getComponent(Label).color = new Color(153, 110, 76, 255);
                        }
        
                        let textNode = itemUser.getChildByName("textScore").getComponent(Label);
        
                        if(value.list[roundsCount - i - 1].wlscore >= 0){
                            textNode.string = `+${value.list[roundsCount - i - 1].wlscore}分`;
                            textNode.color = new Color(232, 136, 76, 255);
                        }else{
                            textNode.string = `${value.list[roundsCount - i - 1].wlscore}分`;
                            textNode.color = new Color(153, 110, 76, 255);
                        }
                        itemUser.active = true;
                    }
                })

                if (data.recordList.length <= 4) {
                    nodeUserList.getComponent(Layout).spacingX = 60;
                } else {
                    nodeUserList.getComponent(Layout).spacingX = 20;
                }

                item.active = true;
                this.nodePokerInfoList.content.addChild(item);
            }
        } else {
            this.nodePokerInfoEmpty.active = true;
            this.nodePokerInfoList.node.active = false;
        }
    }

    /** 更新用户头像 */
    updateUserHead(head: Node, sex: number, url: string) {
        let spriteLoad = head.getComponent(SpriteLoad);
        if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
                } else {
                    spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
            }
        }
    }

    initViewRankInfo() {
        let data = this._settleData;
        
        if (!Utils.isNull(data) && !Utils.table_isEmpty(data.recordList)) {
            this.labelRankInfoRound.string = `对局数:${data.roundsCurrent}/${data.roundsTotal}`;
            
            let children = this.nodeRankInfoList.content.children;
    
            let dataMaster = GCache.PrivateData.getPrivateRoomMasterInfo();
    
            let recordList = [];
            data.recordList.forEach((value, index, array) => {
                recordList.push(value);
            })

            recordList.sort((a, b) => {return b.currscore - a.currscore})
            
            children.forEach((item, index, array) => {
                let value = recordList[index];
    
                if (Utils.isNull(value)) {
                    item.active = false;
                } else {
                    item.getChildByName("spriteHomeowner").active = dataMaster.userId == value.userId;
                    if(value.userId == GCache.User.getUserMid()){
                        item.getChildByName("spriteSelf").active = true
                        item.getChildByName("textUserNick").getComponent(Label).color = new Color(232, 136, 76, 255);
                    }else{
                        item.getChildByName("spriteSelf").active = false
                        item.getChildByName("textUserNick").getComponent(Label).color = new Color(153, 110, 76, 255);
                    }
                
                    find("nodeWin/textWinRounds", item).getComponent(Label).string = String(value.winCount);
                    find("nodeLose/textLoseRounds", item).getComponent(Label).string = String(value.loseCount);
    
                    if (Utils.isNotNull(value.userInfo)) {
                        let userInfo = value.userInfo;
                        let userHead = find("nodeHeadBox/mask/userHead", item);
                        this.updateUserHead(userHead, userInfo.sex, userInfo.avatar);
                        item.getChildByName("textUserNick").getComponent(Label).string = Utils.string_subString(userInfo.nickName, 6);
                    }

                    item.getChildByName("textUserScore").getComponent(Label).string = Utils.string_format("{0}分", value.currscore);
                    
                    item.active = true;
                }
            })
    
            this.nodeRankInfoEmpty.active = false;
            this.nodeRankInfoList.node.active = true;
        } else {
            this.nodeRankInfoEmpty.active = true;
            this.nodeRankInfoList.node.active = false;
        }

    }

    /** 重置界面 */
    resetViewTabContent() {
        this._tabContentList.forEach((value: TabContentInfo, index: number, array: TabContentInfo[]) => {
            value.node.active = false;
        })
    };

    /** 更新界面 */
    updateView() {
        this.resetViewTabContent();
        this.updateViewTabContent(this._curSeletedTab);
    };
    
    updateViewTabContent(gameKey: string) { 
        this._curSeletedTab = gameKey;

        let index = Utils.number_valueOf(gameKey) - 1;
        if (this._tabContentList[index]) {
            this._tabContentList[index].node.active = true;

            if (!this._tabContentList[index].load) {
                let loadFunc = this._tabContentList[index].loadFunc
                if(this[loadFunc] && typeof(this[loadFunc]) == "function") {
                    this[loadFunc]();
                    this._tabContentList[index].load = true;
                }
            }
        }
    }

    /** 点击分页 */
    onClickTabItem(event: Event, custom: string) {
        console.log("onClickTabItem", event, custom);
        if (this._curSeletedTab == custom) {
            return;
        }
        this._setTabTxColor(this._curSeletedTab, "#454545")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.resetViewTabContent();
        this.updateViewTabContent(custom);
        this._setTabTxColor(this._curSeletedTab, "#FFFFFF")
    }
    
    /**
     * 设置顶部tab栏的文字颜色
     * @param index 
     * @param color 
     */
    _setTabTxColor(index,color){
        if(this["nodeTabToggle_" + index]){
            let labTx = this["nodeTabToggle_" + index].getChildByName("Text");
            if(labTx){
                labTx.getComponent(Label).color = new Color().fromHEX(color) 
            }
        }
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {

    };
}