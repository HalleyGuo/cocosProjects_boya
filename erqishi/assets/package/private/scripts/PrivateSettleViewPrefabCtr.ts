/**
 * Name = PrivateSettleViewPrefabCtr
 * URL = db://assets/package/private/scripts/PrivateSettleViewPrefabCtr.ts
 * Time = Mon Nov 06 2023 19:51:34 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, Label, Node, RichText, ScrollView, Sprite, SpriteFrame, _decorator, instantiate } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
import { Utils } from '../../../utils/Utils';
import { AppEvent } from '../../base/config/AppEvent';
import { GameRes } from '../../base/config/GameRes';
import { inf_PrivateRoomSettleViewInfo } from '../../base/framework/InterfaceDefines';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { nodeHeadPrefabCtr } from '../../base/framework/vc/nodeHeadPrefabCtr';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateSettleViewPrefabCtr')
@menu('prefab/private/PrivateSettleViewPrefabCtr')
export class PrivateSettleViewPrefabCtr extends BaseComponent {
    /** 精灵帧 */
    @property({ tooltip: "精灵帧", type: SpriteFrame })
    private spriteFrameWin: SpriteFrame | null = null;

    /** 精灵帧 */
    @property({ tooltip: "精灵帧", type: SpriteFrame })
    private spriteFrameLose: SpriteFrame | null = null;
    
    /** 玩家列表节点 */
    @property({ tooltip: "玩家列表节点", type: Node })
    private nodeListView: Node | null = null;

    /** 玩家积分列表Item节点 */
    @property({ tooltip: "玩家积分列表Item节点", type: Node })
    private nodeListViewScoreItem: Node | null = null;

    /** 时间节点 */
    @property({ tooltip: "时间节点", type: Label })
    private labelTime: Label | null = null;

    /** 局数节点 */
    @property({ tooltip: "局数节点", type: RichText })
    private labelRound: RichText | null = null;

    @property({ tooltip: "关闭节点", type: Node })
    private btnClose: Node | null = null;
    
    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }

    onLoad() {
        this.initView();
        // this.updateView();
    };


    start() {

    };
    

    /** 初始化界面 */
    initView() {
        this.nodeListViewScoreItem.active = false;
        this.nodeListView.active = false;
    };

    /** 更新界面 */
    updateView(settleData: inf_PrivateRoomSettleViewInfo) {
        if (Utils.isNull(settleData)) {
            return;
        }

        this.updateViewTopView(settleData);
        this.updateViewListView(settleData);
    };

    /** 更新界面 */
    updateViewTopView(settleData: inf_PrivateRoomSettleViewInfo) {
        let date = Utils.timeToDataArray(settleData.time, true);
        if (Utils.isNotNull(date)) {
            let timeStr = Utils.string_format("{0}月{1}日  {2}:{3}", date["month"], date["day"], date["hour"], date["minutes"]);
            this.labelTime.string = timeStr;
        }

        this.labelRound.string = Utils.string_format("<color=#FCF4D6>共进行 </color><color=#6EDF86>{0}</color><color=#FCF4D6> 次对局</color>", settleData.roundsCurrent);
    }

    /** 更新界面 */
    updateViewListView(settleData: inf_PrivateRoomSettleViewInfo) {
        this.nodeListView.children.forEach((value: Node, index, array) => {
            value.active = index < ClientInfo.PlayerNum;
            let data = settleData.recordList[index];
            if (Utils.isNotNull(data)) {
                let nodeHeadPrefab = value.getChildByName("nodeHeadPrefab").getComponent(nodeHeadPrefabCtr);
                if(Utils.string_isEmpty(data.userInfo.avatar)){
                    // 使用本地图片
                    nodeHeadPrefab.updateHeadIcon({
                        type: 0, // 本地图片
                        bundle: data.userInfo.sex == 2 ? GameRes.Picture_UserBigHead_girl.bundle : GameRes.Picture_UserBigHead_boy.bundle,
                        path: data.userInfo.sex == 2 ? GameRes.Picture_UserBigHead_girl.path : GameRes.Picture_UserBigHead_boy.path
                    })
                } else {
                    // 使用网络图片
                    nodeHeadPrefab.updateHeadIcon({
                        type: 1, // 远程图片
                        url: data.userInfo.avatar,
                    }); // 更新头像
                }

                value.getChildByName("labelName").getComponent(Label).string = Utils.string_subString(data.userInfo.nickName || "", 6);
                value.getChildByName("labelUserId").getComponent(Label).string = Utils.string_format("ID:{0}", data.userId);
                value.getChildByName("nodeWiner").active = data.isWiner;

                let labelScore = value.getChildByName("labelScore").getComponent(Label);
                if (data.currscore >= 0){ 
                    labelScore.string =  Utils.string_format("+{0}", data.currscore);
                    labelScore.color = new Color(220, 226, 116, 255);
                } else {
                    labelScore.string =  Utils.string_format("{0}", data.currscore);
                    labelScore.color = new Color(192, 197, 225, 255);
                }
                
                let bgSprite = value.getComponent(Sprite);
                bgSprite.spriteFrame = data.isUser? this.spriteFrameWin: this.spriteFrameLose;

                let listViewScore = value.getChildByName("listViewScore");;
                this.updateViewListViewScore(listViewScore, data.list);
            } else {
                value.getChildByName("nodeHeadPrefab").active = false;
                value.getChildByName("nodeWiner").active = false;
                value.getChildByName("iconScore").active = false;
            }
        })

        this.nodeListView.active = true;
    };

    /** 更新界面 */
    updateViewListViewScore(listViewScore: Node, dataList: {wlscore: number,leftScore: number}[]) {
        if (Utils.table_isEmpty(dataList)) {
            return;
        }

        let scrollView = listViewScore.getComponent(ScrollView);

        dataList.forEach((value, index, array) => {
            let item = instantiate(this.nodeListViewScoreItem);
            let labelRound = item.getChildByName("labelRound").getComponent(Label);
            let labelScore = item.getChildByName("labelScore").getComponent(Label);
            let line = item.getChildByName("line");
            labelRound.string = Utils.string_format("第{0}局", index + 1);

            if (value.wlscore >=0) {
                labelScore.string = Utils.string_format("+{0}", value.wlscore);
                labelScore.color = new Color(251, 233, 159, 255);
                labelRound.color = new Color(251, 233, 159, 255);
            } else {
                labelScore.string = Utils.string_format("{0}", value.wlscore);
                labelScore.color = new Color(222, 228, 250, 255);
                labelRound.color = new Color(222, 228, 250, 255);
            }
            line.active = index < array.length - 1;
            item.active = true;
            scrollView.content.addChild(item)
        })
    };

    onClickClose(){
        EventManager.dispatch(AppEvent.APP_NOTIFY_CLOSE_SETTLE_DETAIL)
    }

    /** 销毁 */
    onDestroy() {

    };
}