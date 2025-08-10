
import { Color, Label, Layout, Node, ProgressBar, Sprite, SpriteAtlas, Vec3, _decorator, instantiate, tween } from 'cc';
import { Utils } from '../../../../../utils/Utils';
import { GCache } from '../../../../base/cache/GCache';
import { AppEvent } from '../../../../base/config/AppEvent';
import { GConstants } from '../../../../base/config/GameConstant';
import SpriteLoad from '../../../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../../base/framework/vc/BaseComponent';
import { AppControler } from '../../../../base/proj/controllers/AppControler';
import { GlobalCmdHeadPHP } from '../../../../base/proj/gnet/GlobalCmd';
import { GameEvent } from '../../gameScript/common/GameEvent';
import { ddzUserPrefabCtr } from '../../gameScript/ddzUserPrefabCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = GameBoxDialogPrefabCtr
 * URL = db://assets/package/ddz/scripts/GameBoxDialogPrefabCtr.ts
 * Time = Fri Sep 09 2022 10:51:07 GMT+0800 (中国标准时间)
 * Author = Tomoe
 * 菜单栏
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('GameBoxDialogPrefabCtr')
@menu('prefab/ddz/GameBoxDialogPrefabCtr')
export class GameBoxDialogPrefabCtr extends BaseComponent {
    
    @property({ tooltip: "中部tip节点", type: Node })
	public nodeTip: Node | null = null;

    @property({ tooltip: "中部tip文字", type: Label })
	public textTip: Label | null = null;

    @property({ tooltip: "弹窗节点", type: Node })
	public nodeDialog: Node | null = null;

    @property({ tooltip: "局数节点", type: Node })
	public nodeRounds: Node | null = null;

    @property({ tooltip: "奖励数量节点", type: Label })
	public nodeReward: Label | null = null;

    @property({ tooltip: "万字节点", type: Node })
	public nodeWan: Node | null = null;

    @property({ tooltip: "奖励名称节点", type: Label })
	public nodeName: Label | null = null;

    @property({ tooltip: "进度条2", type: ProgressBar })
	public progressBar2: ProgressBar | null = null;

    @property({ tooltip: "进度条2文字", type: Label })
	public progressBar2Text: Label | null = null;

    @property({ tooltip: "图集", type: SpriteAtlas })
    public imageAsset: SpriteAtlas | null = null;

    @property({ tooltip: "奖励动画节点", type: Node })
	public nodeRewardAni: Node | null = null;
    
    @property({ tooltip: "用于复制动画的节点", type: Node })
	public nodeCloneItem: Node | null = null;

    @property({ tooltip: "活动节点", type: Node })
	public nodeGameBoxIcon: Node | null = null;

    @property({ tooltip: "用户头像节点", type: Node })
	public nodeUser: Node | null = null;

    private activityData: any = {};

    private awardIcon: string = "";

    protected onInitModuleEvent() {
        // 对局宝箱配置更新
        this.addModelListener(AppEvent.EVENT_UPDATE_GAME_BOX_CONFIG, this.updateView);
        // 对局宝箱奖励返回
        this.addModelListener(AppEvent.EVENT_GAME_BOX_REWARD, this.onGameBoxReward);
        // 打开退出弹窗
        this.addModelListener(AppEvent.EVENT_SHOW_IS_EXIT_GAME, this.showDialog);
        // 游戏开始
        this.addModelListener(GameEvent.VIEW_BROADCAST_GAME_START, this.onGameStart);
        // 游戏结束
        this.addModelListener(GameEvent.VIEW_BROADCAST_GAME_OVER, this.hideDialog);
    }

    onLoad() {
        
    }
    
    updateView(){
        this.activityData = GCache.Activity.getGameBoxConf();
        if(Utils.table_isEmpty(this.activityData) || GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
            return;
        }
        this.awardIcon = this.activityData.award_icon;
        // 局数
        this.createNumSprImg(this.nodeRounds, {atlas: this.imageAsset, str: String(this.activityData.total_num - this.activityData.finish_num), prefix: "num_green_"}); 
        // 奖励
        let rewardConf = GCache.PropsConf.getPropsInfoById(this.activityData.award?.type ? this.activityData.award.type : 0);
        this.nodeReward.string = `${rewardConf.item_name} * ${this.setScoreFormat(this.activityData.award?.num, true)}`;
        // if(this.activityData.award?.num > 10000){
        //     this.nodeWan.active = true;
        // }else{
        //     this.nodeWan.active = false;
        // }

        // 进度条2
        this.progressBar2.progress = this.activityData.finish_num / this.activityData.total_num;;
        this.progressBar2Text.string = `${this.activityData.finish_num}/${this.activityData.total_num}`;
        // 设置图片
        this.nodeCloneItem.getComponent(SpriteLoad).setRemoteUrl(this.activityData.award_icon);
    }

    // 监听对局宝箱奖励推送
    onGameBoxReward(event, data) {
        let award = data;
        let currentLevel = GCache.SelectGame.getCurRoomInfo()?.level || -1;
        console.log("对局宝箱奖励推送", award, currentLevel);
        if(award && award['send_award'] == 1 && currentLevel == award['level']){
            let rewardConf = GCache.PropsConf.getPropsInfoById(award['type'] ? award['type'] : 0);
            let rewardText = `恭喜获得 ${rewardConf["item_name"]}*${award["num"]} 奖励`;
            
            let goodType = parseInt(award['type']);
            if (goodType == GConstants.PropertyType.SILVER_COIN) {
                let goodNum = parseInt(award['num']);
                let money = GCache.User.getUserMoneyByID(goodType);
                GCache.User.updateUserMoneyByID(goodType, money + goodNum);
            }
            this.showTips(rewardText);
            this.showRewardAni();
            // 刷新房间互动道具配置
            EventManager.dispatch(AppEvent.NET_REQ_CONFIG, { cmd: GlobalCmdHeadPHP.PHP_INTERACTIVE_PROP_CONFIG, param: {}});
        }
        // EventManager.dispatch(AppEvent.NET_REQ_GAME_BOX_CONFIG); // 请求宝箱配置
    }

    // 监听游戏开始
    onGameStart(event, data) {
        if(data && data.isReconn){
            // 忽略重连
            return;
        }
        if(Utils.table_isEmpty(this.activityData) || GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom()){
            return;
        }

        // 判断当前局数是不是小于等于设置局数，是则弹窗
        let remainRounds = this.activityData.total_num - this.activityData.finish_num;
        if(remainRounds <= this.activityData.tip){
            this.showTips(`再打${remainRounds}局，领取奖励`);
        }
    }

    // 设置数量格式,保留一位小数
    setScoreFormat(score: number, showUnit: boolean=true) {
        let text = '0';
        if(score > 10000){
            let a = Math.floor(score / 10000);
            let b = Math.floor((score % 10000) / Math.pow(10, 3));
            if (score % 10000 == 0) {
                text = showUnit ? `${a}万` : `${a}`
            } else {
                if(b == 0){
                    text = showUnit ? `${a}万` : `${a}`
                }else{
                    text = showUnit ? `${a}.${b}万` : `${a}.${b}`
                }
            }
        }else{
            text = String(score);
        }
        return text;
    }

    /** 创建数字图片集合 */
    createNumSprImg(parent: Node, param:{atlas: SpriteAtlas, str: string, prefix?:string, color?: Color, diff?: number}) {
        if(!parent || !parent.isValid){
            return;
        }
		parent.destroyAllChildren();
		let numList = String(param.str).split("");
		if(parent.getComponent(Layout) && param.diff){
			parent.getComponent(Layout).spacingX = param.diff; // 设置间隔
		}
		for (let i = 0; i < numList.length; i++) {
			if(numList[i] == ","){
				numList[i] = "dou";
			}else if(numList[i] == "."){
				numList[i] = "dian";
			}else if(numList[i] == "万"){
				numList[i] = "wan";
			}
			let prefix = param.prefix || ""  	//精灵帧名字前缀。如果名字为 "win_1"，"win_2"等，则prefix为"win_"
			let sprNode = Utils.create_2DSprite(param.atlas.getSpriteFrame(prefix + numList[i]), numList[i]);
			// 设置颜色
			if(param.color){
				sprNode.getComponent(Sprite).color = param.color;
			}
			parent.addChild(sprNode);
		}
	}

    // 显示弹窗
    showDialog() {
        // 剩余局数小于等于设置的值时，显示弹窗，否则按原先逻辑退出游戏
        if((this.activityData.total_num - this.activityData.finish_num <= this.activityData.tip) && !(GCache.SelectGame.isInMatchRoom() || GCache.SelectGame.isInPrivateRoom())){
            AppControler.getInstance().reportClickEvent("activity_gameBox_1");
            this.nodeDialog.active = true;
        }else{
            // 退出游戏
            EventManager.dispatch(AppEvent.EVENT_SURE_EXIT_GAME);
        }
    }

    // 隐藏弹窗
    hideDialog() {
        this.nodeDialog.active = false;
    }

    // 关闭弹窗
    onClickCloseBtn() {
        AppControler.getInstance().reportClickEvent("activity_gameBox_2");
        this.nodeDialog.active = false;
        EventManager.dispatch(AppEvent.EVENT_SURE_EXIT_GAME); // 退出游戏
    }
    
    // 显示提示
    showTips(text) {
        this.textTip.string = String(text);
        this.nodeTip.setScale(0.85, 0.85, 0.85);
        this.nodeTip.active = true;
        tween(this.nodeTip).to(0.15, { scale: new Vec3(1, 1, 1) }, { easing: 'sineIn' }).start();
        this.scheduleOnce(()=>{
            this.hideTips();
        }, 2)
    }

    // 隐藏提示
    hideTips() {
        tween(this.nodeTip).to(0.2, { scale: new Vec3(0.5, 0.5, 0.5) }, { easing: 'sineIn' }).call(() => {
            this.nodeTip.active = false;
        }).start();
    }

    // 显示奖励动画
    showRewardAni() {
        // if(!(this.nodeGameBoxIcon && this.nodeGameBoxIcon.isValid)){
        //     return;
        // }
        let startPos = this.nodeGameBoxIcon?.getPosition(); // 起始位置
        this.nodeCloneItem.setPosition(startPos || new Vec3(0, 0, 0));
        
        let endNode = null;
        for (let i = 0; i < this.nodeUser.children.length; i++) {
            let userNode = this.nodeUser.children[i];
            let NodeUserCtr = userNode.getComponent(ddzUserPrefabCtr);
            if (NodeUserCtr._mid == GCache.User.getUserMid()) {
                endNode = userNode;
            }
        }
        
        if(endNode){
            let endPos = endNode.getPosition(); // 结束位置
            for(let i = 10; i > 0; i--){
                let itemNode = instantiate(this.nodeCloneItem);
                itemNode.getComponent(SpriteLoad).setRemoteUrl(this.awardIcon);
                itemNode.setScale(0.85, 0.85, 0.85);
                itemNode.active = true;
                this.nodeRewardAni.addChild(itemNode);
                tween(itemNode).delay(i * 0.1).to(0.1, { scale: new Vec3(1, 1, 1) }, { easing: 'sineIn' }).to(1, { position: endPos, scale: new Vec3(0.7, 0.7, 0.7) }).call(() => {
                    itemNode.destroy();
                }).start();
            }
        }
    }

    // 点击退出按钮
    onClickExitBtn() {
        AppControler.getInstance().reportClickEvent("activity_gameBox_3");
        this.nodeDialog.active = false;
        // 退出游戏
        EventManager.dispatch(AppEvent.EVENT_SURE_EXIT_GAME);
    }

    // 点击继续按钮
    onClickContinueBtn() {
        AppControler.getInstance().reportClickEvent("activity_gameBox_4");
        this.nodeDialog.active = false;
    }

    // 销毁
    onDestroy() {
        
    };
}