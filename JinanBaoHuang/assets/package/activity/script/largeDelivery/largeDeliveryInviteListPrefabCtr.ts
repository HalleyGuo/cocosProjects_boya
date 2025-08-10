/**
 * Name = largeDeliveryInviteListPrefabCtr
 * URL = db://assets/package/activity/scripts/largeDeliveryInviteListPrefabCtr.ts
 * Time = Thu Nov 16 2023 11:25:48 GMT+0800 (中国标准时间)
 * Author = slly
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, _decorator, find, instantiate } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GameRes } from '../../../base/config/GameRes';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('largeDeliveryInviteListPrefabCtr')
@menu('prefab/activity/largeDeliveryInviteListPrefabCtr')
export class largeDeliveryInviteListPrefabCtr extends BaseComponent {
    /** 属性说明 */
    @property({ tooltip: "关闭按钮", type: Node })
    private btnClose: Node | null = null;

    @property({ tooltip: "内容节点", type: Node })
    private nodeList: Node | null = null;

    @property({ tooltip: "用户项节点", type: Node })
    private nodeUserItem: Node | null = null;


    // 定义需要监听的事件
    event_defents = {
        // 返回配置数据
        [AppEvent.UPDATE_GIFT_LARGE_DELIVERY_LIST]: "initView",
    }


    onLoad() {
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_LARGE_DELIVERY_LIST);
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this.nodeList.destroyAllChildren();
        let inviteListData = Utils.nullToDefault(GCache.Activity.getGiftLargeDeliveryInviteList(), []);
        let dataLength = inviteListData.length;
        this.node.getChildByName('spriteNoList').active = dataLength == 0;
        for(let i = 0; i < dataLength; i++ ){
            let userData = inviteListData[i];
            let userNode = instantiate(this.nodeUserItem);
            let userHead = find('nodeHeadBox/mask/userHead', userNode);
            this.updateUserHead(userHead, userData['sex'], userData['icon']);
            userNode.getChildByName('labelUserNick').getComponent(Label).string = Utils.string_subString(userData['nick'], 8);
            userNode.getChildByName('labelUserID').getComponent(Label).string = Utils.string_format("ID: {0}", userData['mid']);
            if(userData['isnew'] == 1){
                // 新邀请用户
                find('nodeStatus/labelSucc', userNode).active = true;
                let date = Utils.timeToDataArray(userData['ctime'], true);
                let dateText = `${date["month"]}月${date["day"]}日 ${date["hour"]}:${date["minutes"]}`;
                userNode.getChildByName('labelTime').getComponent(Label).string = dateText;
                
            }else{
                find('nodeStatus/labelFail', userNode).active = true;
            }
            userNode.active = true;
            this.nodeList.addChild(userNode);
        }
    };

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

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick)
        this.node.destroy()
    };

    /** 销毁 */
    onDestroy() {

    };
}