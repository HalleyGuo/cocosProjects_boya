/**
 * Name = PrivateJoinPrefabCtr
 * URL = db://assets/package/private/scripts/PrivateJoinPrefabCtr.ts
 * Time = Mon Oct 23 2023 16:29:46 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Button, EventTouch, Label, Node, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import { inf_GameSceneType, inf_PrivateRoomData, inf_PrivateRoomSearchInfo, inf_PrivateRoomSearchType } from '../../base/framework/InterfaceDefines';
import { DelegateComponent } from '../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;
 
@ccclass('PrivateJoinPrefabCtr')
@menu('prefab/private/PrivateJoinPrefabCtr')
export class PrivateJoinPrefabCtr extends BaseComponent {
    /** 输入节点 */
    @property({ tooltip: "输入节点", type: Node })
    private nodeInputView: Node | null = null;

    /** 房间号 */
    @property({ tooltip: "房间号", type: Label })
    private labelText: Label | null = null;

    /** 显示文字列表 */
    private textShowList: string[] = null;

    /** 显示文字索引 */
    private textShowIndex: number = 0;

    /** 场景 */
    private scene: inf_GameSceneType = inf_GameSceneType.Hall;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_SEARCH_PRIVATE_ROOM]: "onUpdateSearchPrivateRoom",
    }

    onLoad() {
        this.initData();
        this.initView();
        this.updateView();
    };


    start() {

    };

    /** 初始化数据 */
    initData() {
        let componet = this.node.getComponent(DelegateComponent);
		if (componet) {
            let params = componet.getParams();
            if (params && params["scene"]) {
                this.scene = params["scene"]
            }
		}
    }

    /** 初始化界面 */
    initView() {
        this.initViewShow();
        this.initViewInput();
    };

    initViewShow() {
        this.resetViewShow();
    };

    initViewInput() {
        let children = this.nodeInputView.children;
        let numInput = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "重输", "0", "删除"]
        numInput.forEach((value,index)=>{
            if (children[index]) {
                let textNode = children[index].getChildByName("text")
                if (textNode) {
                    let label = textNode.getComponent(Label)
                    label.string = numInput[index] || "";
                } 
                children[index].getComponent(Button).clickEvents[0].customEventData = numInput[index] || "";
            }
        })
    }

    resetViewShow() {
        this.textShowIndex = 0;
        this.textShowList = ["", "", "", ""];
        this.labelText.string = "请输入4位房间号";
    }

    /** 更新界面 */
    updateView() {

    };

    /** 点击输入按钮 */
    onClickItem(event: EventTouch, custom: string) {
        if (custom == "重输") {
            this.resetViewShow();
        } else if (custom == "删除") {
            if (Utils.isNotNull(this.textShowList[this.textShowIndex - 1])) {
                this.textShowList[this.textShowIndex - 1] = "";
                this.labelText.string = this.textShowList.join("")
                this.textShowIndex -= 1
            }

            if (this.textShowIndex <= 0) {
                this.resetViewShow();
            }
        } else {
            if (Utils.isNotNull(this.textShowList[this.textShowIndex])) {
                this.textShowList[this.textShowIndex] = custom;
                this.labelText.string = this.textShowList.join("")
                this.textShowIndex += 1;
            }
    
            if (this.textShowIndex >= 4) {
                let searchInfo: inf_PrivateRoomSearchInfo = {
                    searchType: inf_PrivateRoomSearchType.Join,
                    searchKeyword: this.textShowList.join("")
                }
                EventManager.dispatch(AppEvent.NET_REQ_SEARCH_PRIVATE_ROOM, searchInfo);
            }
        } 
    };

    /** 更新搜索房间 */
    onUpdateSearchPrivateRoom(event, data: inf_PrivateRoomData) {
        if (Utils.isNull(data)) {
            this.resetViewShow();
        } else {

            if (this.scene == inf_GameSceneType.Private) {
                let userList = GCache.PrivateData.getPrivateRoomInviteUserIdList();
                if (userList.length > 1) {
                    let param = {
                        txt_desc: Utils.string_format("您现在正在组队房间，是否离开去加入\n房号【{0}】的房间？", data.tableId),
                        alignLeftTop: false,
                        notshowClose: true,
                        buttonsMap: [
                            {
                                label: GConstants.BtnConf.Label_Confirm,
                                click: () => {
                                    // 点击回调
                                    
                                    let inviteKey = GCache.PrivateData.getPrivateRoomInviteInfoKey();
                                    EventManager.dispatch(AppEvent.NET_REQ_PRIVATE_ROOM_INVITE, inviteKey, "leave")
                                    
                                    EventManager.dispatch(AppEvent.NET_REQ_ENTER_PRIVATE_ROOM, data, this.scene);
                                    
                                }
                            },
                            {
                                label: GConstants.BtnConf.Label_Cancel,
                                click: () => {
                                    this.resetViewShow();
                                }
                            },
                        ],
                        title: ""
                    }
                    PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
                } else {
                    EventManager.dispatch(AppEvent.NET_REQ_ENTER_PRIVATE_ROOM, data, this.scene);
                }
            } else {
                EventManager.dispatch(AppEvent.NET_REQ_ENTER_PRIVATE_ROOM, data, this.scene);
            }
        }
    }

    onClickCreateNew(){
        this.node.destroy()
        AppControler.getInstance().reportClickEvent("hall_17")
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        EventManager.dispatch(AppEvent.RESET_PRIVATE_ROOM_INVITE);
    }

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        this.node.destroy();
    };

    /** 销毁 */
    onDestroy() {
        this.textShowList = [];
    };
}