
import { _decorator, Animation, AnimationClip, Label, Node, Prefab, sp, Sprite, SpriteAtlas, SpriteFrame, UITransform, Vec3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { AppSound } from '../../base/config/AppSound';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { resLoader } from '../../base/framework/loader/ResLoader';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { PrivateChatVoiceCtr } from '../../base/module/PrivateChatVoiceCtr';
import { PlayerMgr } from '../cache/PlayerMgr';
import { GameEvent } from '../common/GameEvent';
import { Player } from './cache/Player';
import { chatBubblePrefabCtr } from './chatBubblePrefabCtr';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes, DGZUIID } from './common/DGZRes';
import { DGZTxt } from './common/DGZTxt';
import { userOptTipsCtr } from './userOptTipsCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = gameUserHeadPrefabCtr
 * URL = db://assets/resources/game_dgz/gameUserHeadPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:03:00 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('userPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/userPrefabCtr')

export class userPrefabCtr extends BaseComponent {

	//机器人默认头像节点
	@property(Node)
	robotHeadNode: Node = null!;

	//级牌标识节点
	@property(Node)
	smallCardNode: Node = null!;

	//庄家标识节点
	@property(Node)
	benkerNode: Node = null!;

    //房主标识节点
	@property(Node)
	masterNode: Node = null!;

	//表情父节点
	@property(Node)
	expressionNode: Node = null!;

	//消息气泡父节点
	@property(Node)
	chatBubbleNode: Node = null!;

	//头像节点
	@property(Node)
	headNode: Node = null!;

	//头像父节点
	@property(Node)
	headMaskNode: Node = null!;

	//准备手势父节点
	@property(Node)
	prepareNode: Node = null!;

	//叫分节点
	@property(Node)
	callScoreNode: Node = null!;

	//叫分不叫节点
	@property(Node)
	callScoreNoNode: Node = null!;

	//叫分分数标签
	@property(SpriteLabel)
	callScoreLabel: SpriteLabel = null!;

	//右方玩家信息节点
	@property(Node)
	rightBgNode: Node = null!;

	//上方玩家信息节点
	@property(Node)
	topBgNode: Node = null!;

	//左方玩家信息节点
	@property(Node)
	leftBgNode: Node = null!;

	//玩家操作节点
	@property(Node)
	optTipsNode: Node = null!;

	//动画节点
	@property(Node)
	animNode: Node = null!;

    // 资产icon
    @property(SpriteFrame)
    spriteFrameGold: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFramePrivate: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFrameMatch: SpriteFrame = null!;

	//天梯节点
	@property(Node)
	nodeLadder: Node = null!;


	//私有属性
	_mid: number = 0;
	_seatid: number = -1;
	//缓存玩家类
	_playerCache: Player = null;


	//系统抢主显示牌
	cardsList = [];
	//准备手势节点
	_nodeReady = null;

	//头像父节点
	allHeadNode: Node = null;

	/**
	 * 类初始化
	 */
	constructor() {
		super();
		this.preLoadRes();
	}

	get mid() {
		return this._mid;
	}

	get seatId() {
		return this._seatid;
	}

	protected onInitModuleEvent() {
		//玩家退出
		// this.addModelListener(DGZEvent.GAME_PLAYER_EXIT, this.playerExit)
		//玩家准备
		this.addModelListener(DGZEvent.GAME_PLAYER_PREPARE, this.updatePrepare)
		//清除准备手势
		this.addModelListener(DGZEvent.GAME_CLEAR_PREPARE, this.clearPrepareNode)
		//隐藏玩家叫分
		this.addModelListener(DGZEvent.GAME_HIDE_PLAYER_CALL_SCORE, this.hideCallScoreNode)
		//显示玩家叫分
		this.addModelListener(DGZEvent.GAME_SHOW_PLAYER_CALL_SCORE, this.onShowCallScoreNode)
		//显示表情
		this.addModelListener(DGZEvent.GAME_USER_FACE_SHOW, this.onFaceShow)
		//显示消息气泡
		this.addModelListener(DGZEvent.GAME_USER_CHAT_SHOW, this.onChatBubble)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(DGZEvent.GAME_USER_AI_CHANGE, this.updateRobotHead)
		//刷新级牌和庄家显示
		this.addModelListener(DGZEvent.GAME_UPDATE_BANKER, this.upDateLevel);
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//刷新玩家操作提示位置
		this.addModelListener(DGZEvent.GAME_UPDATE_OPT_TIP_POS, this.updateOptTipsPos);
        
        this.addModelListener(DGZEvent.USER_UPDATE_INFO, this.updateUserInfo);
		//显示主牌信息
        this.addModelListener(DGZEvent.GAME_SHOW_MAIN_CARD_INFO, this.onShowZhuCardInfo);

        // 广播私人房房主信息
        this.addModelListener(DGZEvent.BROADCAST_PRIVATE_ROOM_MASTER_INFO, this.broadcastMasterInfo);

		// 广播游戏开始
        this.addModelListener(DGZEvent.BROADCAST_GAME_START, this.onGameStart);
       	// 重连成功
        this.addModelListener(AppEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS, this.hideLadderNodes);
       	/**房主变更，更新准备状态 */
		this.addModelListener(GameEvent.PRIVATE_CACEL_READY, this.updatePrepare)
		/**显示庄标签 */
	 	this.addModelListener(DGZEvent.SHOW_BANK_ICON, this.onBenkerIcon)
		// 资产更新
		this.addModelListener(GameEvent.USER_UPDATE_PROPERTY, this.updatePropty);

	}
	//预加载资源
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		//进房动画
		this.getPreLoaderRes(GameRes.AniConf[DGZConstant.ANI_TYPE.PLAYER_INTO].bundle, GameRes.AniConf[DGZConstant.ANI_TYPE.PLAYER_INTO].path, AnimationClip);
		if (event) {
			//表情动画
			this.getPreLoaderRes(DGZRes.Prefab_GameExpression.bundle, DGZRes.Prefab_GameExpression.path, Prefab);
			//消息气泡
			this.getPreLoaderRes(DGZRes.Prefab_GameChatBubble.bundle, DGZRes.Prefab_GameChatBubble.path, Prefab);
			//准备手势
			this.getPreLoaderRes(DGZRes.Prefab_GamePrepare.bundle, DGZRes.Prefab_GamePrepare.path, Prefab);

		}
	}
	onLoad() {
		this.allHeadNode = this.node.parent;
		this.initUINode();
		this.updateRobotHead()

		resLoader.preload(DGZRes.Picture_DuiJiaKou.bundle, DGZRes.Picture_DuiJiaKou.path, SpriteFrame);

	};

	initUINode() {
		this.optTipsNode.active = true;
	}
	start() {
		this.showAnim()
		this.setSmallCardPos();
		this.setBenkerPos();

		//修复重连不显示庄家问题
		this.onBenkerIcon();
	};

	/** 根据用户座位号获取操作提示的位置信息 */
	getUserOptTipsPos(isCenter = true) {
		let pos = DGZConstant.outPutCardPos;

		let parentPos = pos[this._seatid];
		if (parentPos) {
			let uiTrans = this.allHeadNode.getComponent(UITransform);
			let worldPos = uiTrans.convertToWorldSpaceAR(parentPos);
			let selfUITrans = this.node.getComponent(UITransform);
			let resPos = selfUITrans.convertToNodeSpaceAR(worldPos);
			return resPos;
		}
		return parentPos;
	}


	//进房动画
	showAnim() {
		let anim = this.animNode.getComponent(Animation);
		this.animNode.active = true;
		let self = this;
		this.getPreLoaderRes(GameRes.AniConf[DGZConstant.ANI_TYPE.PLAYER_INTO].bundle, GameRes.AniConf[DGZConstant.ANI_TYPE.PLAYER_INTO].path, AnimationClip, (res) => {
			anim.defaultClip = res;
			anim.play();
			anim.on(Animation.EventType.FINISHED, () => {
				self.animNode.active = false;
			})
		})
	}

	setBenkerPos() {
		let pos = this.node.getChildByName("Mask").position;
		// this.benkerNode.position = new Vec3(pos.x + 40, pos.y + 30, 0);
	}

	setSmallCardPos() {
		let pos = this.node.getChildByName("Mask").position;
		this.smallCardNode.position = new Vec3(pos.x + 40, pos.y - 35, 0);
	}

    updateUserInfo(event, info) {
        if (info && info["mid"] && info["mid"] == this._mid) {
            this.updateUserPos();
		}
    }

	//更新当前玩家mid
	updatePlayer(mid) {
		if (!mid || !GCache.Desk) {
			return
		}
		let playerObj = GCache.Desk.getPlayerByMID(mid)
		console.log('语音playerObj',playerObj)
		if (!playerObj) {
			return
		}
		this._playerCache = playerObj["Player"]
		this._mid = this._playerCache.mid
		if (this._seatid != this._playerCache.seatID) {
			this._seatid = this._playerCache.seatID;
			this.updateUserPos()
		}
		this.updatePrepare();

		if(GCache.SelectGame.isInPrivateRoom()){
			// 设置私人房语音监听
			let voice = this.node.getChildByName("PrivateChatVoicePrefab")
			if(voice){
				voice.getComponent(PrivateChatVoiceCtr).setUserMid( mid );
				voice.getComponent(PrivateChatVoiceCtr).setseatPos( this._seatid );
			}

            
		}

		// 储存用户信息用于聊天记录
		GCache.PrivateData.setChatHistoryUserData({
			mid: playerObj["Player"].mid,
			nick: playerObj["Player"].nickname,
			icon: playerObj["Player"].head,
			sex: playerObj["Player"].sex,
		});
	}


	//更新玩家位置
	updateUserPos() {
		let pos = DGZConstant.playerHeadPos[this._seatid];
		if(pos == null){
			return;
		}
		this.node.position = pos;
		if(this._seatid != 0) {
			this.topBgNode.active = true;
			this.updatePlayerInfo(this.topBgNode);
		}
		
		switch (this._seatid) {
			case 0:
                this.benkerNode.position = new Vec3(452, -15, 0);
				break;
			case 1:
                this.benkerNode.position = new Vec3(-34, 31, 0);
				break;
			case 2:
                this.benkerNode.position = new Vec3(34, 31, 0);
				break;
		}

		this.updateOptTipsPos();

		this.updateHead();

		this.updateUserLadder();

		this.setLadderNodeShow(!GCache.Desk?.getGameStates());
	}

	//更新玩家操作提示显示的位置
	updateOptTipsPos(event = null, isCenter = true) {
		let comp = this.optTipsNode.getComponent(userOptTipsCtr);
		comp.setMID(this._mid);
		comp.setSeatID(this._seatid);
		comp.updatePosition(this.getUserOptTipsPos(isCenter));
	}
	
	updatePropty(event, mid){
		if(this._mid == mid){
			let playerObj = GCache.Desk.getPlayerByMID(mid)
			if (!playerObj) {
				return
			}
			this._playerCache = playerObj["Player"];
			let conisNode = this.topBgNode.getChildByName("coins");
			let coin = this._playerCache.money;
			conisNode.getChildByName("coin").getComponent(Label).string = Utils.formatMoney(coin ,{maxLen:4, isSimplify: true});
		}
	}

	//更新玩家信息
	updatePlayerInfo(node) {
		let name = this._playerCache.nickname;
		let coin = this._playerCache.money;
		let conisNode = node.getChildByName("coins");
		conisNode.getChildByName("coin").getComponent(Label).string = Utils.formatMoney(coin ,{maxLen:4, isSimplify: true});
		let maxLen = 6;
		if (Utils.string_isAllOneBytes(name)) {
			maxLen = 10;
		}
		node.getChildByName("name").getComponent(Label).string = Utils.string_subString(name, maxLen, false, "");

        if (GCache.SelectGame.isInMatchRoom()) {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFrameMatch;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFramePrivate;
        } else {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFrameGold;
        }

        this.broadcastMasterInfo(null);
	}

	updateUserLadder(){
        if (!this._mid) {
            return;
        }
        let level = 0;
        let player = PlayerMgr.getInstance().findPlayerWithUserId(this._mid);
        if(player != null && player.gameUserInfo != null && player.gameUserInfo.ladderScore != null){
            let config = GCache.LadderData.getLadderConfig(player?.gameUserInfo.ladderScore || 0)
            level = config.level
        }
        let iconData = GCache.LadderData.getLadderRankIconByLevel(level)
		let currentRank = player.gameUserInfo?.ladderRank || 0
		let txtData = GCache.LadderData.getLadderRankTxtByLevel(level, currentRank);
        this.nodeLadder.getChildByName("ladderIcon").getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path);
        this.nodeLadder.getChildByName("ladderTxt").getComponent(SpriteLoad).setLocalLoad(txtData.bundle, txtData.path);
		switch (this._seatid) {
			case 1:
				this.nodeLadder.position = new Vec3(-60, -118, 0);
				break;
			case 2:
				this.nodeLadder.position = new Vec3(35, -118, 0);
				break;
			case 3:
				// this.nodeLadder.position = new Vec3(35, -118, 0);
				break;
			default:
				this.nodeLadder.position = new Vec3(146, 34, 0);
				break;
		}
		// this.nodeLadder.active = true;
    }

	//刷新级别和庄家显示
	upDateLevel(event, isNotShow: boolean = false) {
		if (isNotShow == true) {
			this.benkerNode.active = false
			this.smallCardNode.active = false;
			return;
		}
		let pos = this.node.getChildByName("Mask").position;
		if (this._seatid == 1) {
			// this.benkerNode.position = new Vec3(pos.x - 40, pos.y + 30, 0);
			this.smallCardNode.position = new Vec3(pos.x + 40, pos.y - 35, 0);
		} else if (this._seatid == 3) {
			// this.benkerNode.position = new Vec3(pos.x + 40, pos.y + 30, 0);
			this.smallCardNode.position = new Vec3(pos.x - 40, pos.y - 35, 0);
		}
		this.onBenkerIcon();
		this.onSmallCardIcon();
	}


	//更新头像庄家标识
	onBenkerIcon() {
		let seatid = GCache.Desk.bankerLocalSeatID;
		if (seatid == this._seatid) {
			for (let playerNode of this.allHeadNode.children) {
				if (playerNode.name == "UserPrefab") {
					playerNode.getChildByName("benker_icon").active = false;
				}

			}
			this.benkerNode.active = true;
		}
	}

	//更新头像级牌标识
	onSmallCardIcon() {
		let seat = GCache.Desk.bankerLocalSeatID;
		if (this._seatid != seat) {
			return;
		}
		for (let playerNode of this.allHeadNode.children) {
			if (playerNode.name == "UserPrefab") {
				playerNode.getChildByName("smallCardNode").active = false;
			}
		}
		let mainColor = GCache.Desk.mainColor;
		let mainNum = GCache.Desk.bankerLevel;
		let path = `card_${mainColor}_${mainNum}`
		this.getPreLoaderRes(DGZRes.Atlas_Game_Card_Small.bundle, DGZRes.Atlas_Game_Card_Small.path, SpriteAtlas, (res) => {
			this.smallCardNode.getComponent(Sprite).spriteFrame = res.spriteFrames[path];

			this.smallCardNode.active = true;
		})

	}

	//显示表情--------复制的预制体节点会出问题，但能显示
	onFaceShow(event: any, data) {
		if (!data || data["seatid"] != this._seatid) {
			return
		}
		let index = data.index;

		// this.getPreLoaderRes(DGZRes.Prefab_GameExpression.bundle, DGZRes.Prefab_GameExpression.path, Prefab, (node) => {
		// 	let comp = node.getComponent("expressionPrefabCtr");
		// 	comp.expressionStr = `expression${index}`;
		// 	this.expressionNode.addChild(node);

		// })
		let aniName = GConstants.ChatEmojiAniConf[index]
        if (aniName) {
            //表情
            this.expressionNode.active = true;
            let movex = 0;
            let emojiSpine = this.expressionNode.getChildByName("emojiSpine");
            if (!emojiSpine) {
                let resConf = DGZRes.Spine_Emoji
                let cb = (err, data) => {
                    if (!err && this.expressionNode && this.expressionNode.isValid){
                        let node = SpineAniUtils.createSpineNode(this.expressionNode, data, aniName, null, false)
                        if(node){
                            node.name = "emojiSpine"
                            let spine = node.getComponent(sp.Skeleton)
                            spine.setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
                                this.expressionNode.active = false;
                            });
                        }
                    }
                }
                SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path, this, null, cb.bind(this))
            }else {
                let spine = emojiSpine.getComponent(sp.Skeleton)
                spine.setAnimation(0, aniName, false)
            }

            // 储存聊天表情记录
            let info = {};
            info['mid'] = this._mid;
            info["operate"] = "emoji";
            info["param"] = {
                "index": index
            };
            GCache.PrivateData.setChatHistoryMsgData(info);
        } else {
            console.warn("Err:不支持的快捷表情", data)
        }
	}

	//显示主牌信息
	onShowZhuCardInfo(event: any, data) {
		if (!data || data.userId != this._mid) {
			return
		}
		this.getPreLoaderRes(DGZRes.Prefab_GameChatBubble.bundle, DGZRes.Prefab_GameChatBubble.path, Prefab, (node) => {
			this.chatBubbleNode.addChild(node);

			let msg = "当前无主"
			if(data.haveMain == 1) {
				msg = "当前" + data.mainCont + "张主，主对" + data.mainDoubleCont + "对";
			}
			let msgData = {
				msg: msg,
				seatid: GCache.Desk.getPlayerLocalSeatIDByMid(data.userId)
			}
			let comp = node.getComponent(chatBubblePrefabCtr)
			if (comp) {
				comp.setData(msgData);
			}
		})
	}

	//显示消息气泡
	onChatBubble(event: any, data) {
		if (!data || data["seatid"] != this._seatid) {
			return
		}
		this.getPreLoaderRes(DGZRes.Prefab_GameChatBubble.bundle, DGZRes.Prefab_GameChatBubble.path, Prefab, (node) => {
			this.chatBubbleNode.addChild(node);
			let comp = node.getComponent(chatBubblePrefabCtr)
			if (comp) {
				comp.setData(data);
			}
		})

		// 储存聊天语音记录
		let info = {};
		info['mid'] = this._mid;
		info["operate"] = "quickMsg";
		info["param"] = {
			"text": data.msg
		};
		GCache.PrivateData.setChatHistoryMsgData(info);

        let msg = data.msg;
        //根据msg 去索引得到音效名
        let audioType = '';
        let audioIndex = -1;
        for (const key in DGZTxt.GameChatText) {
            if (Object.prototype.hasOwnProperty.call(DGZTxt.GameChatText, key)) {
                const arr = DGZTxt.GameChatText[key];
                if (Utils.isArray(arr)) {
                    let tmpIndex = arr.indexOf(msg);
                    if (tmpIndex != -1) {
                        audioType = key;
                        audioIndex = tmpIndex;
                        break;
                    }
                }
            }
        }
        if (Utils.string_isEmpty(audioType) || audioIndex == -1) {
            return;
        }
		if(audioType == "classic"){
			++ audioIndex;
		}
        let audioName = audioType + '_' + audioIndex;
        let gender = data.sex;
        if (gender == 2) {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.QuickChatXiaoYa.bundle, path: DGZRes.QuickChatXiaoYa.path + audioName });
        } else {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: DGZRes.QuickChatXiaoBo.bundle, path: DGZRes.QuickChatXiaoBo.path + audioName });
        }
	}

	onClick(e: any) {
        EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, AppSound.CommClick);
        
        if(GCache.SelectGame.isInMatchRoom()){
            // 比赛不可查看个人信息详情
            return;
        }
		let palyer = PlayerMgr.getInstance().findPlayerWithUserId(this._mid);
		if(palyer){
			let data = {
				uid: palyer.userId,
				posID: palyer.seatId,
			}
			EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.GameUserInfoPrefab, data)
		}
	}

	//设置玩家准备手势位置
	setUserPreparePos(node: any) {
		let pos = DGZConstant.playerHeadPos[this._seatid];
		let posClock = DGZConstant.clockPos[this._seatid];
		if (this._seatid == 1) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		// else if (this._seatid == 2) {
		// 	node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		// }
		else if (this._seatid == 2) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._seatid == 0) {
			node.position = new Vec3(posClock.x - pos.x, 290, 0);
		}
	}

	//清除准备手势
	clearPrepareNode() {
		this.prepareNode.active = false;
		if (this.prepareNode.children) {
			this.prepareNode.removeAllChildren();
		}
	}

	//隐藏叫分节点手势
	hideCallScoreNode(event, userId) {
		if(!userId || this._mid == userId) {
			this.callScoreNode.active = false;
		}
	}

	//隐藏叫分节点手势
	onShowCallScoreNode(event, userId, score) {
		if(userId == this._mid) {
			this.setUserPreparePos(this.callScoreNode);

			this.callScoreNode.active = true;
			this.callScoreLabel.string = score.toString() + "f";
			this.callScoreNoNode.active = score == 0;
			this.callScoreLabel.node.active = score > 0;
		}
	}

	//刷新托管头像
	updateRobotHead(event = null, data = null) {
		if (!event) {
			this.robotHeadNode.active = false;
			return
		}
		if (!data || data["seatid"] != this._seatid) {
			return
		}
		this.robotHeadNode.active = data["isAi"];
	}

	//更新玩家默认头像
	updateHead() {
		if (!this._playerCache) {
			return;
		}
		let sex = this._playerCache.sex;
		let headUrl = this._playerCache.head;
		let spriteLoad = this.headNode.getComponent(SpriteLoad);
		if (headUrl != "") {
			spriteLoad.setRemoteUrl(headUrl, () => {
				if (sex == 2) {
					spriteLoad.setLocalLoad(DGZRes.Picture_UserBigHead_girl.bundle, DGZRes.Picture_UserBigHead_girl.path);
				} else {
					spriteLoad.setLocalLoad(DGZRes.Picture_UserBigHead_boy.bundle, DGZRes.Picture_UserBigHead_boy.path);
				}
			})
		}else{
			if (sex == 2) {
				spriteLoad.setLocalLoad(DGZRes.Picture_UserBigHead_girl.bundle, DGZRes.Picture_UserBigHead_girl.path);
			} else {
				spriteLoad.setLocalLoad(DGZRes.Picture_UserBigHead_boy.bundle, DGZRes.Picture_UserBigHead_boy.path);
			}
		}
	}

	//玩家显示准备手势
	updatePrepare(event = null, mid = null) {
		if (this._mid == 0) {
			return;
		}
		if (mid != null && mid != this._mid) {
			return;
		}
		let isReady = GCache.Desk.getPlayerReadyStateByMid(this._mid);
		if (isReady && GCache.Desk.getRoomStates() < GConstants.GameRoomState.STATUS_START) {
			this.prepareNode.active = true;
			this.getPreLoaderRes(DGZRes.Prefab_GamePrepare.bundle, DGZRes.Prefab_GamePrepare.path, Prefab, (node) => {
				this.prepareNode.addChild(node);
				this.setUserPreparePos(node);
			})
		} else {
			this.prepareNode.removeAllChildren();
			this.prepareNode.active = false;
		}
	}

	playerExit(event, mid) {
		if (Utils.number_valueOf(this._mid) == Utils.number_valueOf(mid)) {
			this.node.destroy()
		}
	}

    broadcastMasterInfo(event) {
        let masterInfo = GCache.PrivateData.getPrivateRoomMasterInfo();
        if (Utils.isNotNull(masterInfo) && this._mid == masterInfo.userId) {
            this.masterNode.active = true;
        } else {
            this.masterNode.active = false;
        }
    }

	onGameStart() {
        this.setLadderNodeShow(false);
    }

	hideLadderNodes(){
		this.setLadderNodeShow(false);
	}

    // 天梯节点是否显示
    setLadderNodeShow(isShow:boolean=false){
        this.nodeLadder.active = isShow;
    }

    onGameOver(){
        this.setLadderNodeShow(true);
    }

	//销毁
	onDestroy() {
	};

}

