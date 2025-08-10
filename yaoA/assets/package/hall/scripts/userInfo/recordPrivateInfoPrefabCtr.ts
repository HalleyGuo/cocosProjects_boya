/**
 * Name = recordPrivateInfoPrefabCtr
 * URL = db://assets/package/hall/scripts/hallrecordPrivateInfoPrefabCtr.ts
 * Time = Wed Dec 13 2023 11:00:52 GMT+0800 (中国标准时间)
 * Author = 张小三
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, Label, Layout, Node, _decorator, find, instantiate } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GameRes } from '../../../base/config/GameRes';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('recordPrivateInfoPrefabCtr')
export class recordPrivateInfoPrefabCtr extends BaseComponent {
    
    /** 牌局条目用户节点 */
    @property({ tooltip: "牌局条目用户节点", type: Node })
	private pokerListUserItem: Node | null = null;

    /** 牌局条目节点 */
    @property({ tooltip: "排名条目节点", type: Node })
    private pokerListItem: Node | null = null;

    /** 对局列表节点 */
    @property({ tooltip: "对局列表节点", type: Node })
	private contentPokerInfo: Node | null = null;

    // 定义需要监听的事件
    event_defents = {
        // [AppEvent.xxxx]: "funcName",
    }
    
    private _prefabData = null;

    private _resGirlUrlObj = {
        bundle: GameRes.Picture_UserBigHead_girl.bundle, 
        path: GameRes.Picture_UserBigHead_girl.path,
        ignore_isValid: true
    }

    private _resBoyUrlObj = {
        bundle: GameRes.Picture_UserBigHead_boy.bundle, 
        path: GameRes.Picture_UserBigHead_boy.path,
        ignore_isValid: true
    }

    onLoad() {
        
    };

    /** 处理战绩详情数据 */
    start() {
        this.dealInfoView();
    };

    /** 处理牌局界面 */
    dealInfoView(){
        this._prefabData = GCache.PrivateData.getPrivetePokerInfo();
        let rounds = this._prefabData.curr_count;
        for(let i = rounds; i > 0; i--){
            let listItem = instantiate(this.pokerListItem);
            listItem.getChildByName('spriteRound').getChildByName("textRound").getComponent(Label).string = i;
            let userListNode = listItem.getChildByName("nodeUserList");
            if (this._prefabData.data.length <= 4) {
                userListNode.getComponent(Layout).spacingX = 30;
            } else {
                userListNode.getComponent(Layout).spacingX = 0;
            }

            this._prefabData.data.forEach(item => {
                let userItemNode = instantiate(this.pokerListUserItem);
                let userHead = find("nodeHeadBox/mask/userHead", userItemNode);
                this.updateUserHead(userHead, item["sex"], item["icon"]);
                userItemNode.getChildByName("spriteHomeowner").active = item["is_roomer"] == 1;
                userItemNode.getChildByName("textUserNick").getComponent(Label).string = Utils.string_subString(item["nick"], 4);
                if(item["is_self"] == 1){
                    userItemNode.getChildByName("spriteOwner").active = true
                    userItemNode.getChildByName("textUserNick").getComponent(Label).color = new Color("#FF9C53");
                }else{
                    userItemNode.getChildByName("spriteOwner").active = false
                    userItemNode.getChildByName("textUserNick").getComponent(Label).color = new Color("#4C64A0");
                }
                let textNode = userItemNode.getChildByName("textScore").getComponent(Label);
                if(item["scores"][i - 1] >= 0){
                    textNode.string = `+${item["scores"][i - 1]}分`;
                    textNode.color = new Color("#FF8E33");
                }else{
                    textNode.string = `${item["scores"][i - 1]}分`;
                    textNode.color = new Color("#87B2FF");
                }
                userItemNode.active = true;
                userListNode.addChild(userItemNode);
            });
            listItem.active = true;
            this.contentPokerInfo.addChild(listItem);
        }
    };

    /** 更新用户头像 */
    updateUserHead(head: Node, sex: number, url: string) {
        let spriteLoad = head.getComponent(SpriteLoad);
        if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(this._resGirlUrlObj.bundle, this._resGirlUrlObj.path);
                } else {
                    spriteLoad.setLocalLoad(this._resBoyUrlObj.bundle,this._resBoyUrlObj.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(this._resGirlUrlObj.bundle, this._resGirlUrlObj.path);
            } else {
                spriteLoad.setLocalLoad(this._resBoyUrlObj.bundle,this._resBoyUrlObj.path);
            }
        }
    }

    /**
	 * 点击关闭
	 */
	onClickClose() {
		EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
		this.node.destroy();
	}
}