/**
 * Name = recordPrivateItemPrefabCtr
 * URL = db://assets/package/hall/scripts/hallrecordPrivateItemPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, EventTouch, Label, Node, Vec3, _decorator, find } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GameRes } from '../../../base/config/GameRes';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../../base/framework/gui/tableView/TableCell';
import { EventManager } from '../../../base/framework/manager/EventManager';
const { ccclass, property, menu } = _decorator;
 
@ccclass('recordPrivateItemPrefabCtr')
export class recordPrivateItemPrefabCtr extends TableCell {
    @property({ tooltip: "属性说明", type: Label })
    private textDate: Label | null = null;

    @property({ tooltip: "属性说明", type: Label })
    private textPlayName: Label | null = null;

    @property({ tooltip: "属性说明", type: Label })
    private textRounds: Label | null = null;

    @property({ tooltip: "属性说明", type: Label })
    private textScore: Label | null = null;

    @property({ tooltip: "属性说明", type: Node })
    private nodeUsers: Node | null = null;

    @property({ tooltip: "属性说明", type: Node })
    private btnPokerInfo: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }
    data: any;

    onLoad() {
        
    };

    updateData(data : any) {
        let date = Utils.timeToDataArray(data['end_time'], true);
        let dateText = `${date["month"]}/${date["day"]} ${date["hour"]}:${date["minutes"]}`;
        this.textDate.string = dateText;
        if(data["my_score"] >=0){
            this.textScore.string = `+${data["my_score"]}分`;
            this.textScore.color = new Color("#FF8E33");
        }else{
            this.textScore.string = `${data["my_score"]}分`;
            this.textScore.color = new Color("#87B2FF");
        }
        let userNum = Utils.table_length(data["players"]);
        let scale = new Vec3(1, 1, 1)
        if (userNum > 4) {
            scale = new Vec3(0.85, 0.85, 0.85);
        }

        let userListNode = this.nodeUsers;
        for(let i = 0; i < userListNode.children.length; i++){
            let userNode = userListNode.children[i];
            userNode.scale = scale;
            let userNodeData = data["players"][i];
            if (userNodeData) {
                userNode.getChildByName("spriteHomeowner").active = userNodeData["is_roomer"] == 1;
                userNode.getChildByName("textUserNick").getComponent(Label).string = Utils.string_subString(userNodeData["nick"], 4);
                if(userNodeData["is_self"] == 1){
                    userNode.getChildByName("spriteOwner").active = true
                    userNode.getChildByName("textUserNick").getComponent(Label).color = new Color("#FF9C53");
                }else{
                    userNode.getChildByName("spriteOwner").active = false
                    userNode.getChildByName("textUserNick").getComponent(Label).color = new Color("#4C64A0");
                }
                // 设置头像
                let spriteLoad = find("nodeHeadBox/mask/userHead", userNode).getComponent(SpriteLoad);
                let userSex = userNodeData["sex"];
                if (Utils.string_isHttp(userNodeData["icon"])) {
                    spriteLoad.setRemoteUrl(userNodeData["icon"], () => {
                        if (userSex == 2) {
                            spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
                        } else {
                            spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
                        }
                    })
                } else {
                    if (userSex == 2) {
                        spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
                    } else {
                        spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
                    }
                }
                userNode.active = true;
                userListNode.addChild(userNode);
            } else {
                userNode.active = false;
            }
        }
        this.btnPokerInfo["tableKey"] = data["table_key"];
    };

    /** 查看战绩详情 */
    onClickRecordInfo(event: EventTouch){
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        // 通知PrivateController获取对应战绩的详情数据
        let tableKey: string = event.target["tableKey"];
        EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_RECORD_DETAIL, {tableKey: tableKey, from: "hall"});
    };
}