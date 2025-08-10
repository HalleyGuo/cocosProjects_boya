/**
 * Name = GameMatchPrefabCtr
 * URL = db://assets/package/game/scripts/GameMatchPrefabCtr.ts
 * Time = Fri Apr 12 2024 14:44:31 GMT+0800 (中国标准时间)
 * Author = harvyson
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 * 
 */

import { EventTouch, Label, Node, Sprite, SpriteFrame, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { UIID } from '../../base/config/UIConfig';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PopupController } from '../../base/proj/controllers/PopupController';
import { GameEvent } from '../common/GameEvent';
const { ccclass, property, menu } = _decorator;
 
@ccclass('GameMatchPrefabCtr')
@menu('prefab/game/GameMatchPrefabCtr')
export class GameMatchPrefabCtr extends BaseComponent {
    /** 比赛等待提示 */
    @property({ tooltip: "比赛等待提示", type: Node })
    private nodeMatchWaitView: Node | null = null;

    /** 比赛信息 */
    @property({ tooltip: "比赛信息", type: Node })
    private nodeMatchInfoView: Node | null = null;
    
    /** 比赛信息背景 */
    @property({ tooltip: "比赛信息背景", type: Node })
    private nodeMatchInfoBg: Node | null = null;

    /** 比赛信息详情 */
    @property({ tooltip: "比赛信息详情", type: Node })
    private nodeMatchInfoDetail: Node | null = null;

    /** 比赛基本信息 */
    @property({ tooltip: "比赛基本信息", type: Label })
    private labelMatchInfoBasic: Label | null = null;

    /** 比赛标题 */
    @property({ tooltip: "比赛标题", type: Label })
    private labelMatchInfoTitle: Label | null = null;

    /** 比赛开赛人数*/
    @property({ tooltip: "比赛开赛人数", type: Label })
    private labelMatchInfoPlayerNum: Label | null = null;

    /** 比赛奖励人数 */
    @property({ tooltip: "比赛奖励人数", type: Label })
    private labelMatchInfoAwardNum: Label | null = null;

    /** 比赛用时 */
    @property({ tooltip: "比赛用时", type: Label })
    private labelMatchInfoTime: Label | null = null;

    /** 比赛阶段 */
    @property({ tooltip: "比赛阶段", type: Label })
    private labelMatchInfoStage: Label | null = null;

    /** 按钮箭头 */
    @property({ tooltip: "按钮箭头", type: Sprite })
    private spriteArrow: Sprite | null = null;

    /** 按钮箭头图片 */
    @property({ tooltip: "按钮箭头图片", type: SpriteFrame })
    private spriteFrameArrowLeft: SpriteFrame | null = null;

    /** 按钮箭头图片 */
    @property({ tooltip: "按钮箭头图片", type: SpriteFrame })
    private spriteFrameArrowRight: SpriteFrame | null = null;

     /** 比赛信息详情弹窗 */
     @property({ tooltip: "比赛信息详情弹窗", type: Node })
     private nodeMatchInfoDialog: Node | null = null;
 
     /** 比赛晋级信息 */
     @property({ tooltip: "比赛晋级信息", type: Label })
     private labelMatchNeed: Label | null = null;
 


    /** 计时 */
    private _timeHandler: number = 0;

    // 定义需要监听的事件
    event_defents = {
        [AppEvent.DEVICE_ORIENTATION_CHANGE]: "updateView",
        [AppEvent.UPDATE_MATCH_GAME_INFO]: "updateView",
        [AppEvent.UPDATE_MATCH_DETAIL]: "updateView",
        [AppEvent.BROADCAST_MATCH_WAIT_TABLE]: "updateView",
        [AppEvent.UPDATE_MATCH_WAIT_TABLE]: "updateViewWaitTable",
        [GameEvent.VIEW_BROADCAST_GAME_START]: "onGameStart",
    }

    onLoad() {
        this.initData();
        this.initView();
        this.updateView();
    };


    start() {

    };

    initData() {
    }

    /** 初始化界面 */
    initView() {
        this.nodeMatchInfoView.active = false;
        
        let data = GCache.MatchData.getMatchReconnect();
        if (Utils.isNotNull(data) && data.isPlaying == 0) {
            this.nodeMatchWaitView.active = true;
        } else {
            this.nodeMatchWaitView.active = false;
        }
    };

    /** 更新界面 */
    updateView() {
        this.updateViewMatchInfo();
    };

    updateViewMatchInfo() {
        let matchData = GCache.MatchData.getMatchRoom();
        if (Utils.isNull(matchData)) {
            this.print("updateViewMatchInfo", "缺少比赛数据")
            return;
        }

        
        let baseScoreData = GCache.MatchData.getMatchUserBaseScore();
        if (Utils.isNull(baseScoreData)) {
            this.print("updateViewMatchInfo", "缺少底分数据")
            return;
        }
        
        let rankData = GCache.MatchData.getMatchUserRank();
        if (Utils.isNull(rankData)) {
            this.print("updateViewMatchInfo", "缺少排名数据")
            return;
        }
        
        let stage = this.getMatchUserStage();
        if (stage == 1) {
            let stageData = GCache.MatchData.getMatchStage();
            if (Utils.isNull(stageData)) {
                this.print("updateViewMatchInfo", "缺少阶段数据")
                return;
            }

            this.print("updateViewMatchInfo", "数据完整")
            
            let str = Utils.string_format("底注：{0}\n淘汰：低于{1}\n晋级：前{2}名\n排名：{3}/{4}\n进度：{5}/{6}", 
                baseScoreData.baseScore, baseScoreData.weedoutScore, stageData.daliInfo.promotionNum, rankData.rank, matchData.allapplynum, rankData.rankTotal, matchData.allapplynum);
            this.labelMatchInfoBasic.string = str;
            this.labelMatchInfoStage.string = "打立出局";


            this.labelMatchNeed.string = Utils.string_format("{0}/{1}, 前{2}名晋级", rankData.rank, matchData.allapplynum, stageData.daliInfo.promotionNum);
            this.nodeMatchInfoView.active = true;
            
        } else {
            let stageData = GCache.MatchData.getMatchStage();
            if (Utils.isNull(stageData)) {
                this.print("updateViewMatchInfo", "缺少阶段数据")
                return;
            }
            
            let stageDataDingJu = GCache.MatchData.getMatchStageDingJu();
            if (Utils.isNull(stageDataDingJu)) {
                this.print("updateViewMatchInfo", "缺少定局阶段数据")
                return;
            }

            this.print("updateViewMatchInfo", "数据完整")

            let promotionNum = 0;
            for (let i = 0; i < stageData.roundInfo.length; i++) {
                if (i + 1 == stageDataDingJu.roundNum) {
                    promotionNum = stageData.roundInfo[i].number;
                    break;
                }
            }

            let str = Utils.string_format("底注：{0}\n赛程：共{1}轮\n晋级：前{2}名\n排名：{3}/{4}\n进度：第{5}轮", 
                baseScoreData.baseScore, stageDataDingJu.roundNumTotal, promotionNum, rankData.rank, rankData.rankTotal, stageDataDingJu.roundNum);
            this.labelMatchInfoBasic.string = str;
            this.labelMatchInfoStage.string = Utils.string_format("第{0}轮", stageDataDingJu.roundNum);
    
            this.labelMatchNeed.string = Utils.string_format("{0}/{1}, 前{2}名晋级", rankData.rank, rankData.rankTotal, promotionNum);
            this.nodeMatchInfoView.active = true;
        }
        
        // this.updateViewMatchInfoPos();
        
        let timeStr = Utils.timeParse(matchData.stime, "{3}:{4}", true);
        this.labelMatchInfoTitle.string = Utils.string_format("{0}  {1}", timeStr, matchData.mname);
        this.labelMatchInfoPlayerNum.string = String(matchData.requestnum);

        let stime = matchData.stime;
        let serverTime = GCache.User.getServerTime();
        this.setDataTimeCount(serverTime - stime);
        this.stopScheduler(this._timeHandler);
        this._timeHandler = this.addScheduler(1, () => { 
            let serverTime = GCache.User.getServerTime();
            this.setDataTimeCount(serverTime - stime);
        });
        
        let matchDataDetail = GCache.MatchData.getMatchDetail(matchData.id);
        if (Utils.isNull(matchDataDetail)) {
            return;
        }
        this.labelMatchInfoAwardNum.string = String(matchDataDetail.awardcount);
    };

    // updateViewMatchInfoPos() {
    //     let nothWidth = 0;
        
    //     if(sys.getSafeAreaRect && sys.getSafeAreaRect()){
    //         let rect = sys.getSafeAreaRect();
    //         if (rect?.x) {
    //             nothWidth = rect.x;
    //         }
    //     }

    //     this.labelMatchInfoBasic.updateRenderData();
    //     let uiTransformStr = this.labelMatchInfoBasic.node.getComponent(UITransform);
    //     let width = uiTransformStr.width + 20;
    //     let widthView = 160;
    //     if (width > widthView) {
    //         widthView = width;
    //     }
        
    //     let widgetInfoView = this.nodeMatchInfoView.getComponent(Widget)
    //     let widgetInfoDetail = this.nodeMatchInfoDetail.getComponent(Widget)
    //     let uiTransformView = this.nodeMatchInfoView.getComponent(UITransform);
        
    //     uiTransformView.width = widthView;
        
    //     widgetInfoView.left = nothWidth;
    //     widgetInfoDetail.left = widthView;
        
    //     // this.updateViewDetail();
    // }

    getMatchUserStage() {
        let userStage = GCache.MatchData.getMatchUserStage();
        if (!Utils.isNull(userStage)) {
            return userStage.stage;
        }
        return 1;
    }

    setDataTimeCount(detal: number) {
        let time = Math.max(detal, 0);
        let hour = Math.floor(time % (24 * 3600) / 3600);
        let min = Math.floor(time % 3600 / 60);
        let sec = time % 60;
        this.labelMatchInfoTime.string = Utils.string_format("{0}:{1}", min >= 10? "" + min : "0" + min, sec >= 10? "" + sec : "0" + sec);
    }

    /** 奖励 */
    onClickDetail(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        // this.nodeMatchInfoDetail.active = !this.nodeMatchInfoDetail.active;
        // this.updateViewDetail();
    };

    // updateViewDetail() {
    //     let leftView = 0//this.nodeMatchInfoView.getComponent(Widget).left;
    //     let widthView = this.nodeMatchInfoView.getComponent(UITransform).width;
    //     if (this.nodeMatchInfoDetail.active) {
    //         let left = this.nodeMatchInfoDetail.getComponent(Widget).left;
    //         let width = this.nodeMatchInfoDetail.getComponent(UITransform).width;
    //         this.nodeMatchInfoBg.getComponent(UITransform).width = leftView + left + width + 8;
    //         this.spriteArrow.spriteFrame = this.spriteFrameArrowLeft;
    //     } else {
    //         this.nodeMatchInfoBg.getComponent(UITransform).width = leftView + widthView;
    //         this.spriteArrow.spriteFrame = this.spriteFrameArrowRight;
    //     }
    // }

    /** 奖励 */
    onClickAward(event: EventTouch, custom: string) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);

        let matchData = GCache.MatchData.getMatchRoom();
        let matchDetail = GCache.MatchData.getMatchDetail(matchData.id);
        if (Utils.table_isEmpty(matchDetail)) {
            return;
        }
        PopupController.getInstance().onOpenView("", UIID.MatchRulePrefab, {tab: 0, matchDetail: matchDetail}, null, null, true);
    };

    updateViewWaitTable(event, visible: boolean = false) {
        this.nodeMatchWaitView.active = visible;
    }

    onGameStart() {
        this.nodeMatchWaitView.active = false;
    }

    onClickOpenDetial() {
        this.nodeMatchInfoDialog.active = true;
    }

    onClickCloseDetial() {
        this.nodeMatchInfoDialog.active = false;
    }

    /** 销毁 */
    onDestroy() {

    };
}