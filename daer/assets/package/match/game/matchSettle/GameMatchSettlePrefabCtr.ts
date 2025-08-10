/**
 * Name = GameMatchSettlePrefabCtr
 * URL = db://assets/package/match/game/matchOver/GameMatchSettlePrefabCtr.ts
 * Time = Thu Apr 18 2024 11:23:46 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { Color, EventTouch, Label, Node, Prefab, Sprite, SpriteFrame, Widget, _decorator, instantiate, screen } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { AppEvent } from '../../../base/config/AppEvent';
import { AppSound } from '../../../base/config/AppSound';
import { GConstants } from '../../../base/config/GameConstant';
import { UIID } from '../../../base/config/UIConfig';
import { inf_MatchAwardInfo, inf_MatchData, inf_MatchDetailDataAwardItem } from '../../../base/framework/InterfaceDefines';
import SpriteLoad from '../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../../base/framework/vc/SpriteLabel';
import { Platform } from '../../../base/platform/Platform';
import { AppControler } from '../../../base/proj/controllers/AppControler';
import { PopupController } from '../../../base/proj/controllers/PopupController';
import { GameMatchSettleAwardItemPrefabCtr } from './GameMatchSettleAwardItemPrefabCtr';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameMatchSettlePrefabCtr')
@menu('prefab/match/game/GameMatchSettlePrefabCtr')
export class GameMatchSettlePrefabCtr extends BaseComponent {
    /** 返回按钮 */
    @property({ tooltip: "返回按钮", type: Node })
    private btnBack: Node | null = null;
    
    /** 标题 */
    @property({ tooltip: "标题", type: Label })
    private labelTitle: Label | null = null;

    /** 排名 */
    @property({ tooltip: "排名", type: Node })
    private nodeRank: Node | null = null;

    /** 奖励 */
    @property({ tooltip: "奖励", type: Node })
    private awardView: Node | null = null;

    /** 奖励为空 */
    @property({ tooltip: "奖励为空", type: Node })
    private awardEmptyView: Node | null = null;

    /** 奖励预制体 */
    @property({ tooltip: "奖励预制体", type: Prefab })
    private awardItemPrefab: Prefab | null = null;

    /** 提示 */
    @property({ tooltip: "提示", type: Node })
    private tipsView: Node | null = null;

    /** 背景 */
    @property({ tooltip: "背景", type: Sprite })
    private spriteBg: Sprite | null = null;

    /** 图片(第) */
    @property({ tooltip: "图片(第)", type: Sprite })
    private spriteDi: Sprite | null = null;

    /** 图片(名) */
    @property({ tooltip: "图片(名)", type: Sprite })
    private spriteMing: Sprite | null = null;

    /** 输赢图片 */
    @property({ tooltip: "输赢图片", type: SpriteFrame })
	private spriteFrameBgWin: SpriteFrame | null = null;
    @property({ tooltip: "输赢图片", type: SpriteFrame })
	private spriteFrameBgLose: SpriteFrame | null = null;
    @property({ tooltip: "输赢图片", type: SpriteFrame })
	private spriteFrameDiWin: SpriteFrame | null = null;
    @property({ tooltip: "输赢图片", type: SpriteFrame })
	private spriteFrameDiLose: SpriteFrame | null = null;
    @property({ tooltip: "输赢图片", type: SpriteFrame })
	private spriteFrameMingWin: SpriteFrame | null = null;
    @property({ tooltip: "输赢图片", type: SpriteFrame })
	private spriteFrameMingLose: SpriteFrame | null = null;

    /** 冠亚季军 */
    @property({ tooltip: "冠亚季军", type: Sprite })
    private spriteRankIcon: Sprite | null = null;
    
    /** 冠亚季军图片 */
    @property({ tooltip: "冠军图片", type: SpriteFrame })
	private spriteFrameRank1: SpriteFrame | null = null;
    @property({ tooltip: "亚军图片", type: SpriteFrame })
	private spriteFrameRank2: SpriteFrame | null = null;
    @property({ tooltip: "季军图片", type: SpriteFrame })
	private spriteFrameRank3: SpriteFrame | null = null;


    private signupAgain: boolean = false;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.UPDATE_MATCH_LIST]: "updateMatchList",
    }

    onLoad() {
        this.initView()
        this.updateView()
    };


    start() {

    };

    /** 初始化界面 */
    initView() {
        this.node.active = false;

        let rect = AppControler.getInstance().getTopBarRect()
		if(rect != null){
			this.btnBack.getComponent(Widget).top = rect.top; // 左上角菜单 位置 15 
		}
    };

    /** 更新界面 */
    updateView() {
        let data = GCache.MatchData.getMatchAward();
        if (Utils.isNull(data)) {
            return;
        }
        
        this.updateViewWinLose(data);
        this.updateViewTitle(data);
        this.updateViewRank(data);
        this.updateViewAward(data);
        this.updateViewTips(data);
        
        this.node.active = true;
    };

    updateViewWinLose(data: inf_MatchAwardInfo) {
        if (data.hasAward == 1) {
            this.spriteBg.spriteFrame = this.spriteFrameBgWin;
            this.spriteDi.spriteFrame = this.spriteFrameDiWin;
            this.spriteMing.spriteFrame = this.spriteFrameMingWin;

            this.labelTitle.color = new Color("#FFF371");
        } else {
            this.spriteBg.spriteFrame = this.spriteFrameBgLose;
            this.spriteDi.spriteFrame = this.spriteFrameDiLose;
            this.spriteMing.spriteFrame = this.spriteFrameMingLose;

            this.labelTitle.color = new Color("#C7C6FF");
        }
    }

    updateViewTips(data: inf_MatchAwardInfo) {
        let matchData = GCache.MatchData.getMatchRoom();
        if (matchData.fee.length > 0 && matchData.fee[0].length > 0) {
            this.tipsView.active = true;
            let icon = this.tipsView.getChildByName("icon");
            let text = this.tipsView.getChildByName("text");
            let url = GCache.PropsConf.getPropIconUrlByID(matchData.fee[0][0].type);
            icon.getComponent(SpriteLoad).setRemoteUrl(url);
            text.getComponent(Label).string = Utils.string_format("x{0}", matchData.fee[0][0].num);
        } else {
            this.tipsView.active = false;
        }
    }

    updateViewTitle(data: inf_MatchAwardInfo) {
        let matchData = GCache.MatchData.getMatchRoom();
        let str = Utils.string_format("在【{0}】中击败{1}名对手，荣获：", matchData.mname, data.playerNum - data.rank);
        this.labelTitle.string = str;
    }

    updateViewAward(data: inf_MatchAwardInfo) {
        if (data.hasAward == 1) {
            this.awardEmptyView.active = false;
            this.awardView.active = true;

            this.awardView.destroyAllChildren();

            
            let awardList = this.getMatchAwardList(data);
            awardList.forEach((value, index, array) => {
                let item = instantiate(this.awardItemPrefab);
                item.getComponent(GameMatchSettleAwardItemPrefabCtr).setData(value, index, array);
                this.awardView.addChild(item);
            })

        } else {
            this.awardEmptyView.active = true;
            this.awardView.active = false;
        }

    }

    getMatchAwardList(data: inf_MatchAwardInfo): inf_MatchDetailDataAwardItem[] {
        let matchData = GCache.MatchData.getMatchRoom();
        let matchDataDetail = GCache.MatchData.getMatchDetail(matchData.id);
        if (!Utils.isNull(matchDataDetail)) {
            for (let i = 0; i < matchDataDetail.award.length; i++) {
                let award = matchDataDetail.award[i];
                if (data.rank <= award.sort) {
                    return award.awardsList;
                }
            }
        }

        return [];
    };

    updateViewRank(data: inf_MatchAwardInfo) {
        this.nodeRank.getComponent(SpriteLabel).string = String(data.rank);

        if (data.rank == 1) {
            this.spriteRankIcon.node.active = true;
            this.spriteRankIcon.spriteFrame = this.spriteFrameRank1;
        } else if (data.rank == 2) {
            this.spriteRankIcon.node.active = true;
            this.spriteRankIcon.spriteFrame = this.spriteFrameRank2;
        } else if (data.rank == 3) {
            this.spriteRankIcon.node.active = true;
            this.spriteRankIcon.spriteFrame = this.spriteFrameRank3;
        } else {
            this.spriteRankIcon.node.active = false;
        }
    };

    /** 关闭 */
    onClickClose(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        this.node.destroy();
        EventManager.dispatch(AppEvent.NET_REQ_LOGOUT_IN_GAME_FORCE);
    };

    /** 分享 */
    onClickShare(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        if (Platform.isWXPlatform()){
            if (window["canvas"]?.toTempFilePath){
                let scale = 720 / (1150*4/5)
                this.node.setScale(scale, scale)
                this.scheduleOnce(() => {
                    let canvas = window["canvas"]
						let ratio = screen.devicePixelRatio

						// 当前的屏幕大小px
						let windowHeight = Platform.windowHeight * ratio;
						let windowWidth = Platform.windowWidth * ratio;
						if (windowHeight > windowWidth){
							[windowHeight, windowWidth] = [windowWidth, windowHeight]
						}
						
						let height = windowHeight
						let width = height / 4 * 5

						canvas.toTempFilePath({
							x: Math.max(0, (windowWidth - width) / 2),
							y: 0,
							width: width,
							height: height,
							destWidth: Math.min(1000, width),
							destHeight: Math.min(800, height),
                            success: (res) => {
                                EventManager.dispatch(AppEvent.EVENT_REQ_WXIN_SHARE, {
                                    imageUrl: res.tempFilePath,
                                    title: "这游戏最近大家都在玩，快来试试~",
                                })
                            },
                            complete: (res) => {
                                this.node.setScale(1, 1)
                            }
						})
                }, 0.1);
            }
		}
    };

    /** 再来一局 */
    onClickAgain(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        let matchData = GCache.MatchData.getMatchRoom();
        if (matchData.type == GConstants.MatchType.FIXED_TIME_MATCH) {
            this.signupAgain = true;
            EventManager.dispatch(AppEvent.NET_REQ_MATCH_LIST);
        }
    };

    updateMatchList(event) {
        if (!this.signupAgain) {
            return;
        }
        this.signupAgain = false;

        let data = GCache.MatchData.getClosestMatchCanSiginup(GCache.MatchData.getMatchRoom());
        if (Utils.isNull(data)) {
            let calback = function() {
            }
            
            let str = "<color=#808080>没有下一场比赛</color>"
            PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "溫馨提示", data: str, callback: calback}, null, null, true)
        } else {
            if (GCache.MatchData.checkMatchTime(data)) {
                if (data.isVideoMatch == 1) {
                    Platform.playerAdVideo(Utils.handler(this, this.__doCallBackWatchADs), data)
                } else if (GCache.MatchData.checkThreshold(data)) {
                    let checkFee = GCache.MatchData.checkFeeList(data);
                    if (checkFee) {
                        EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, data);
                    } else {
                        let calback = function() {
                        }
                        
                        let str = "<color=#808080>报名费不足</color>"
                        PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "溫馨提示", data: str, callback: calback}, null, null, true)
                    }
                } else {
                    let str = "<color=#808080>您的资产低于报名门槛，无法报名成功！</color>";
                    PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str}, null, null, true)
                }
            } else {
                let str = "<color=#808080>您已报名同时间内其他比赛</color>";
                PopupController.getInstance().onOpenView("", UIID.MatchHallTipsPrefab, {type: 1, title: "温馨提示", data: str}, null, null, true)
            }


        }
    }

    /**
     * 看完视频广告发奖励
     * @param status 是否成功
     * @returns 
     */
    __doCallBackWatchADs(status: boolean, matchData: inf_MatchData) {
        if (status != true) {
            EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "err:看广告失败" });
            return;
        }

        EventManager.dispatch(AppEvent.NET_REQ_MATCH_SIGNUP, matchData);
    }

    /** 销毁 */
    onDestroy() {

    };
}