/**
 * Name = giftVisitorPrefabCtr
 * URL = db://assets/package/giftbag/script/giftVisitorPrefabCtr.ts
 * Time = Mon Dec 04 2023 11:11:35 GMT+0800 (中国标准时间)
 * Author = flychenliuwang
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { _decorator, EventTouch, instantiate, Label, Node, ProgressBar, Sprite, SpriteAtlas } from 'cc';
import { APPState } from '../../../config/GameConfig';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { UIID } from '../../base/config/UIConfig';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { Platform } from '../../base/platform/Platform';
import { AppControler } from '../../base/proj/controllers/AppControler';
import { PopupController } from '../../base/proj/controllers/PopupController';
const { ccclass, property, menu } = _decorator;

/**
 * 游戏圈活动
 */
@ccclass('giftClubPrefabCtr')
@menu('prefab/activity/giftClubPrefabCtr')
export class giftClubPrefabCtr extends BaseComponent {

    @property({ tooltip: "克隆节点", type: Node })
    private cloneItem: Node | null = null;

    @property({ tooltip: "礼包图集", type: SpriteAtlas })
    private giftAtlas: SpriteAtlas | null = null;

    @property({ tooltip: "数字图集", type: SpriteAtlas })
    private numberAtlas: SpriteAtlas | null = null;

    @property({ tooltip: "任务Layout", type: Node })
    private taskLayoutNode: Node | null = null;

    @property({ tooltip: "背景节点", type: Node })
    private bgNode: Node | null = null;

    @property({ tooltip: "数字克隆节点", type: Node })
    private numCloneItem: Node | null = null;

    @property({ tooltip: "跳转按钮节点", type: Node })
    private jumpBtnNode: Node | null = null;

    private _giftClubConf = {}

    private _giftClubAuth = 0;

    private _wxBtnArr = []

    private _wxBtnObj = {}


    event_defents = {
        [AppEvent.ACTIVITY_UPDATE_CLUB]: "onUpdateView",
        //重连成功
        [AppEvent.LOGIN_STATE_CHANGE]: 'networkChange',
        //前后台事件
        [AppEvent.SYS_SHOW_OR_HIDE]: 'processApplicationActions',
    }

    onLoad() {
        this.initView();
        // this.updateView();
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_CLUB);
    };


    start() {
        AppControler.getInstance().reportClickEvent("activity_1")
    };

    /** 初始化界面 */
    initView() {
        this.cloneItem.active = false
        this.numCloneItem.active = false
    };

    /** 处理数据 */
    detailData() {
        this._giftClubConf = GCache.Activity.getGiftClubConf();
        this._giftClubAuth = GCache.Activity.getGiftClubAuth();
    }

    private onUpdateView(event, data) {
        this.detailData();
        if (Utils.table_isEmpty(this._giftClubConf)) {
            if (data && Number(data["errorType"]) == 610) {
                AppControler.getInstance().showToast("活动已过期")
            }
            this.onClickClose(null, "");
            return;
        }
        this.updateView();
    }

    /** 更新界面 */
    updateView() {
        console.log("游戏圈有数据更新");
        this.detailData();
        if (Utils.table_isEmpty(this._giftClubConf)) {
            return;
        }
        console.log("游戏圈有数据更新", this._giftClubConf);
        let maxNum = Utils.table_verify(this._giftClubConf['data'], true).length
        let currentNum = this.taskLayoutNode.children.length;

        this.destroyWxButton();

        // this.renderJumpBtn()

        if (currentNum < maxNum) {
            for (let i = currentNum; i < maxNum; i++) {
            let node = instantiate(this.cloneItem);
            this.taskLayoutNode.addChild(node);
        }
        } else if (currentNum > maxNum) {
            for (let i = (currentNum - 1); i >= maxNum; i--) {
                let node = this.taskLayoutNode.children[i];
                if (node) {
                    node.removeFromParent();
                }
            }
        }
        this._wxBtnObj = []
        for (let i in this._giftClubConf["data"]) {
            let node: Node = this.taskLayoutNode.children[i];
            this.updateItem(node, i);
        }

        this.scheduleOnce(() => {
            console.log("游戏圈延时5秒")
            this.renderWxBtn()
        }, 0)

    };


    renderWxBtn() {
        for (let index in this._wxBtnObj) {
            let btnNode = this._wxBtnObj[index]
            let nodeSize = Utils.node_PositionSizeToScreen(btnNode)
            console.log("游戏圈创建按钮:", 1111)
            console.log("游戏圈w:h:", nodeSize.size.width, nodeSize.size.height)
            let wxButton = Platform.createGameClubButton({
                // 测试专用
                type: "text",
                text: "",
                style: {
                    left: nodeSize.pos.x,
                    top: nodeSize.pos.y,
                    width: nodeSize.size.width,
                    height: nodeSize.size.height,
                    borderColor: '#00000000',
                    backgroundColor: '#00000000',
                    // backgroundColor: "",//透明
                    color: "#ffffff",
                },
            })

            wxButton.onTap((res) => {
                console.log("游戏圈onTap-res(点击朋友圈按钮): ", res, JSON.stringify(res));
                AppControler.getInstance().reportClickEvent("activity_2")
            })

            console.log("游戏圈layout创建按钮:", wxButton)
            wxButton.show()
            this._wxBtnArr.push(wxButton)
        }
    }

    //渲染跳转按钮
    renderJumpBtn() {
        console.log("游戏圈开始创建大按钮")
        if (!Platform.isWindows() && this._giftClubAuth == 1) {
            let nodeSize = Utils.node_PositionSizeToScreen(this.jumpBtnNode)
            let wxButton = Platform.createGameClubButton({
                type: "text",
                text: "",
                style: {
                    left: nodeSize.pos.x,
                    top: nodeSize.pos.y,
                    width: nodeSize.size.width,
                    height: nodeSize.size.height,
                    borderColor: '#00000000',
                    backgroundColor: "",//透明
                    color: "#ffffff",
                },

                // 测试专用
                // icon: 'green',
                // style: {
                //     left: nodeSize.pos.x,
                //     top: nodeSize.pos.y,
                //     width: nodeSize.size.width,
                //     height: nodeSize.size.height,
                // },
            })

            wxButton.onTap((res) => {
                console.log("游戏圈onTap-res(点击朋友圈按钮): ", res, JSON.stringify(res));
            })

            console.log("游戏圈创建按钮:", wxButton)
            console.log("游戏圈大按钮:大按钮成功")
            wxButton.show()
            this._wxBtnArr.push(wxButton)
        }
    }

    //渲染单项数据
    //不设置文本、边框色和背景色，这样可以创建一个看起来透明的按钮，通过style定位盖住游戏自身的按钮
    updateItem(node: Node, idx) {
        node.active = true
        let conf = this._giftClubConf["data"][idx]
        node.getChildByName("coinbg").getChildByName("coin").getComponent(SpriteLoad).setRemoteUrl(conf['img'])
        let text = "x/z"
        text = text.replace("x", conf["finish_num"])
        text = text.replace("z", conf["num"])
        node.getChildByName("tasknum").getComponent(Label).string = text
        node.getChildByName("tasknum").active = true
        node.getChildByName("desc").getComponent(Label).string = conf['name']
        node.getChildByName("desc").active = true
        node.getChildByName("descCenter").active = false
        let status = conf["status"]
        let progess = conf["num"] > 0 ? conf["finish_num"] / conf["num"] : 0;
        let tmpStatus = status

        console.log("游戏圈----------conf=",conf)
        node.getChildByName("progress").active = true
        node.getChildByName("progress").getComponent(ProgressBar).progress = progess
        if (conf["type"] == 3) {
            node.getChildByName("progress").active = false
            node.getChildByName("desc").active = false
            let descCenter = node.getChildByName("descCenter")
            descCenter.getComponent(Label).string = conf['name']
            descCenter.active = true
            node.getChildByName("tasknum").active = false
            tmpStatus = status == 0 ? "join" : status
        }

        //根据状态展示按钮
        let imgName = "btn" + tmpStatus
        node.getChildByName("btn").getComponent(Sprite).spriteFrame = this.giftAtlas.spriteFrames[imgName]
        node["Index"] = idx
        node["Status"] = status
        node["Type"] = conf["type"]
        console.log("游戏圈开始创建按钮:", 33333)
        let btnNode = node.getChildByName("btn")
        if (!Platform.isWindows() && status == 0 && (this._giftClubAuth == 1 || Platform.WxAuthSettingClub == 1)) {
            // 需要跳转游戏圈
            this._wxBtnObj[idx] = btnNode;
        }

        //奖励图片展示
        let numsNode = node.getChildByName("coinbg").getChildByName("coinnum")
        numsNode.removeAllChildren()
        let tmpNum = 'x' + conf['award_num'];
        for (let i = 0; i < tmpNum.length; i++) {
            let tmpNode = instantiate(this.numCloneItem);
            tmpNode.active = true
            numsNode.addChild(tmpNode)
            let prefix = tmpNum[i]
            tmpNode.getComponent(Sprite).spriteFrame = this.numberAtlas.spriteFrames[prefix]
        }
    }

    /** 点击按钮 */
    onClickOp(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        let obj = event.currentTarget.parent
        if (obj["Index"] == null || obj["Status"] == null) {
            return
        }
        let idx = obj["Index"]
        let conf = this._giftClubConf["data"][idx]
        let status = conf["status"]
        if (!Platform.isWindows() && this._giftClubAuth < 1 && status == 0) {
            let param = {
                txt_desc: "前往授权游戏圈数据，参与游戏圈活动？",
                alignLeftTop: false,
                notshowClose: true,
                buttonsMap: [
                    {
                        label: GConstants.BtnConf.Label_Confirm,
                        click: () => {
                            console.log("游戏圈我要离开")
                            PopupController.getInstance().onCloseView("", UIID.PopWindow)
                            if (Platform.isWXPlatform()) {
                                Platform.openSetting(false, () => {
                                    Platform.reqPlatformGameClubData(() => {
                                        //1 已授权  0 未授权 -1 拒绝授权
                                        if (Platform.WxAuthSettingClub == 1) {
                                            console.log("游戏圈square1")
                                        } else if (Platform.WxAuthSettingClub == -1) {
                                            console.log("游戏圈square2")
                                        }
                                    });
                                })
                            }
                        }
                    },
                    {
                        label: GConstants.BtnConf.Label_Cancel,
                        click: () => {
                            console.log("游戏圈我取消")
                            PopupController.getInstance().onCloseView("", UIID.PopWindow)
                        }
                    },
                ],
                title: ""
            }
            PopupController.getInstance().onOpenView("", UIID.PopWindow, param)

            return
        }
        let type = conf["type"]
        if (status == 0) {
            //会覆盖微信的按钮`
            return
        } else if (status == 1) {
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_CLUB_REWARD, type)
            return
        }
    }



    /**网络变化*/
    networkChange(event: string, state) {
        console.log("游戏圈网络变化", event, state)
        if (state == GConstants.UserLoginState.LoginSuccess) {
            console.log("游戏圈网络变化开始")
            EventManager.dispatch(AppEvent.NET_REQ_GIFT_CLUB);
        } else {
            console.log("游戏圈断开登录了暂停===>")
        }
        return
    }


    /**前后台事件 */
    processApplicationActions(event: string, state: APPState) {
        console.log("游戏圈切换前后台重新请求")
        EventManager.dispatch(AppEvent.NET_REQ_GIFT_CLUB);
    }



    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
    };

    destroyWxButton() {
        if (!Platform.isWindows()) {
            if (Utils.isNotNull(this._wxBtnArr)) {
                for (const btn of this._wxBtnArr) {
                    console.log("游戏圈开始销毁222")
                    btn.destroy()
                }
            }
            this._wxBtnArr = []
        }
    }



    /** 销毁 */
    onDestroy() {
        console.log("游戏圈开始销毁1")
        this.destroyWxButton();
    };

    onClickJump(event: EventTouch) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        if (this._giftClubAuth < 1) {
            let param = {
                txt_desc: "前往授权游戏圈数据，参与游戏圈活动？",
                alignLeftTop: false,
                notshowClose: true,
                buttonsMap: [
                    {
                        label: GConstants.BtnConf.Label_Confirm,
                        click: () => {
                            console.log("游戏圈我要离开")
                            PopupController.getInstance().onCloseView("", UIID.PopWindow)
                            if (Platform.isWXPlatform()) {
                                console.log("游戏圈授权 1")
                                Platform.openSetting(false, () => {
                                    console.log("游戏圈授权 2")
                                    Platform.reqPlatformGameClubData(() => {
                                        console.log("游戏圈授权 3", Platform.WxAuthSettingClub)
                                        //1 已授权  0 未授权 -1 拒绝授权
                                        if (Platform.WxAuthSettingClub == 1) {
                                            console.log("游戏圈square1")
                                        } else if (Platform.WxAuthSettingClub == -1) {
                                            console.log("游戏圈square2")
                                        }
                                    });
                                })
                            }
                        }
                    },
                    {
                        label: GConstants.BtnConf.Label_Cancel,
                        click: () => {
                            console.log("游戏圈我取消1")
                            PopupController.getInstance().onCloseView("", UIID.PopWindow)
                        }
                    },
                ],
                title: ""
            }
            PopupController.getInstance().onOpenView("", UIID.PopWindow, param)
            return
        }
    }
}