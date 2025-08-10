
import { Animation, AnimationClip, Label, Node, Prefab, sp, Sprite, SpriteAtlas, SpriteFrame, tween, UITransform, Vec3, view, _decorator } from 'cc';
import { ClientInfo } from '../../../config/ClientInfo';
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
import { PrivateChatVoiceCtr } from '../../base/framework/vc/PrivateChatVoiceCtr';
import { PlayerMgr } from '../cache/PlayerMgr';
import { GameEvent } from '../common/GameEvent';
import { Player } from './cache/Player';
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

	//不扣了节点
	@property(Node)
	buKouNode: Node = null!;

	//对家操作节点
	@property(Node)
	otherKouNode: Node = null!;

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


	//用户位置坐标节点
	_playerNodePosConf = {};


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
		//显示表情
		this.addModelListener(DGZEvent.GAME_USER_FACE_SHOW, this.onFaceShow)
		//显示消息气泡
		this.addModelListener(DGZEvent.GAME_USER_CHAT_SHOW, this.onChatBubble)
		//亮主成功
		this.addModelListener(DGZEvent.GAME_DO_BANK_SUCCESS, this.liangzhuSuccess)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(DGZEvent.GAME_USER_AI_CHANGE, this.updateRobotHead)
		//刷新级牌和庄家显示
		this.addModelListener(DGZEvent.GAME_UPDATE_BANKER, this.upDateLevel);
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//玩家刷新显示不扣了
		this.addModelListener(DGZEvent.GAME_PALYER_NOPLACEKING, this.updateBuKou);
		//对家扣/gai
		this.addModelListener(DGZEvent.GAME_OTHER_OPT, this.otherKou);
		//刷新玩家操作提示位置
		this.addModelListener(DGZEvent.GAME_UPDATE_OPT_TIP_POS, this.updateOptTipsPos);
        
        this.addModelListener(DGZEvent.USER_UPDATE_INFO, this.updateUserInfo);

        // 广播私人房房主信息
        this.addModelListener(DGZEvent.BROADCAST_PRIVATE_ROOM_MASTER_INFO, this.broadcastMasterInfo);

		// 广播游戏开始
        this.addModelListener(DGZEvent.BROADCAST_GAME_START, this.onGameStart);
        // 游戏结束
        this.addModelListener(DGZEvent.NET_RECEIVE_GAME_CLEAR_DATA, this.onGameOver);
		// 重连成功
        this.addModelListener(AppEvent.NET_RECEIVE_GAME_RECONNECT_SUCCESS, this.hideLadderNodes);
        // 广播发牌
        this.addModelListener(DGZEvent.NET_RECEIVE_GAME_START_CARDS, this.hideLadderNodes);
		/**房主变更，更新准备状态 */
		this.addModelListener(GameEvent.PRIVATE_CACEL_READY, this.updatePrepare)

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
		this.setSysPos();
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


	setSysPos() {
		let width = view.getDesignResolutionSize().width;
		let height = view.getDesignResolutionSize().height;
		this._playerNodePosConf = {
			[0]: new Vec3(-width / 2 + 60, -height / 2 + 50, 0),
			[1]: new Vec3(width / 2 - 80, 90, 0),
			[2]: new Vec3(230, height / 2 - 70, 0),
			[3]: new Vec3(-width / 2 + 80, 90, 0),
		}
	}

	/** 根据用户座位号获取操作提示的位置信息 */
	getUserOptTipsPos(isCenter = true) {
		let pos = null;
		if (isCenter) {
			pos = {
				[0]: new Vec3(0, -50, 0),
				[1]: new Vec3(300, 50, 0),
				[2]: new Vec3(0, 150, 0),
				[3]: new Vec3(-300, 50, 0),
			}
		}
		else {
			pos = {
				[0]: new Vec3(-200, -50, 0),
				[1]: new Vec3(320, 50, 0),
				[2]: new Vec3(200, 150, 0),
				[3]: new Vec3(-320, 50, 0),
			}

		}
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


	//亮主成功
	liangzhuSuccess(event, param, isSysAuto = false, respData?) {
		if (!param || this._seatid != 0) {
			return;
		}

		if (isSysAuto == true) {
			//toui:提示随机选庄
			EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: DGZTxt.option_rob_sys_random });
			//显示亮主牌
			EventManager.dispatch(DGZEvent.GAME_LIANGZHU_CARD, param, true, respData);

		}
		else if (isSysAuto == false) {
			let bankerLocalSeatID = GCache.Desk.bankerLocalSeatID;
			let bankerObj = GCache.Desk.getPlayerByLocalSeatID(bankerLocalSeatID);
			if (bankerObj && bankerObj["Player"]) {
				if (bankerObj["Player"].sex == 2) {
					EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Liangzhu_W);
				} else {
					EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Liangzhu_M);
				}
			}
			//toui:亮主
			EventManager.dispatch(DGZEvent.GAME_PLAYER_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_OPT_LIANGZHU, param.seat);
			//显示亮主牌
			EventManager.dispatch(DGZEvent.GAME_LIANGZHU_CARD, param);

		}
		let timeout = this.addScheduler(2, () => {
			this.stopScheduler(timeout);
			//隐藏亮主牌
			EventManager.dispatch(DGZEvent.GAME_REMOVE_LIANGZHU_CARD, param);
			let data = {
				"mapArray": GCache.Desk.bottomCardsMap,
			}
			//toui:屏幕中间显示底牌
			EventManager.dispatch(DGZEvent.GAME_PLACE_SHOW_CENTER_CARD, data)
			if (isSysAuto == false) {
				//toui:提示准备扣底
				EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: DGZTxt.option_banker_koudi });
			}


		})

		EventManager.dispatch(DGZEvent.GAME_OPTION_HIDE, DGZConstant.OPT_STATE.FINISH_BANKED);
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
		let pos = this._playerNodePosConf[this._seatid];
		this.node.position = pos;
		switch (this._seatid) {
			case 1:
				// this.rightBgNode.position = new Vec3(-0, -80, 0);
				this.topBgNode.active = true;
				this.updatePlayerInfo(this.topBgNode);
				break;
			case 2:
				// this.topBgNode.position = new Vec3(-85, -5, 0);
				this.topBgNode.active = true;
				this.updatePlayerInfo(this.topBgNode);
				break;
			case 3:
				// this.leftBgNode.position = new Vec3(0, -80, 0);
				this.topBgNode.active = true;
				this.updatePlayerInfo(this.topBgNode);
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
	//更新玩家信息
	updatePlayerInfo(node) {
		let name = this._playerCache.nickname;
		let coin = this._playerCache.money;
		let conisNode = node.getChildByName("coins");
		conisNode.getChildByName("coin").getComponent(Label).string = Utils.formatMoney(coin ,{maxLen:4, isSimplify: true});;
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
		let currentRank = 0;
		if(level == GConstants.RankConstant.RANK_TOP_LEVEL){
			currentRank = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.CurrentRank) || 0;
		}
		let txtData = GCache.LadderData.getLadderRankTxtByLevel(level, currentRank > 0 && currentRank <= GConstants.RankConstant.RANK_TOP_NUM);
        this.nodeLadder.getChildByName("ladderIcon").getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path);
        this.nodeLadder.getChildByName("ladderTxt").getComponent(SpriteLoad).setLocalLoad(txtData.bundle, txtData.path);
		switch (this._seatid) {
			case 1:
				this.nodeLadder.position = new Vec3(-28, -118, 0);
				break;
			case 2:
				// this.nodeLadder.position = new Vec3(-65, -70, 0);
				break;
			case 3:
				this.nodeLadder.position = new Vec3(35, -118, 0);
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

	//显示消息气泡
	onChatBubble(event: any, data) {
		if (!data || data["seatid"] != this._seatid) {
			return
		}
		this.getPreLoaderRes(DGZRes.Prefab_GameChatBubble.bundle, DGZRes.Prefab_GameChatBubble.path, Prefab, (node) => {
			this.chatBubbleNode.addChild(node);
			let comp = node.getComponent("chatBubblePrefabCtr")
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
        for (const key in GConstants.PrivateChatText) {
            if (Object.prototype.hasOwnProperty.call(GConstants.PrivateChatText, key)) {
                const arr = GConstants.PrivateChatText[key];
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
		let data = {
            uid: palyer.userId,
            posID: palyer.seatId,
        }
		EventManager.dispatch(DGZEvent.GAME_OPEN_POPUP, DGZUIID.GameUserInfoPrefab, data)
	}

	//设置玩家准备手势位置
	setUserPreparePos(node: any) {
		let pos = this._playerNodePosConf[this._seatid];
		if (this._seatid == 1) {
			node.position = new Vec3(-130, 0, 0);
		}
		else if (this._seatid == 2) {
			node.position = new Vec3(-pos.x, -100, 0);
		}
		else if (this._seatid == 3) {
			node.position = new Vec3(130, 0, 0);
		}
		else if (this._seatid == 0) {
			node.position = new Vec3(-pos.x, 100, 0);
		}
	}

	//清除准备手势
	clearPrepareNode() {
		this.prepareNode.active = false;
		if (this.prepareNode.children) {
			this.prepareNode.removeAllChildren();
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

	//对家扣/改提示动画
	otherKou(event, param, seat, isSend = true) { //0为扣令,1为改主
		if (param == null || param == undefined) {
			return
		}
		// if (this._seatid != DGZConstant.SEAT_LOCAL_MINE) {
		// 	return;
		// }

		if(seat != this._seatid) {
			return;
		}
		let pos = this.getUserOptTipsPos()
		if (seat != this._seatid) {
			this.otherKouNode.position = new Vec3(pos.x, pos.y + 250, 0);
		} else {
			this.otherKouNode.position = new Vec3(pos.x, pos.y, 0);

		}
		switch (param) {
			case 0:
				this.getPreLoaderRes(DGZRes.Picture_DuiJiaKou.bundle, DGZRes.Picture_DuiJiaKou.path, SpriteFrame, (res) => {
					this.otherKouNode.getComponent(Sprite).spriteFrame = res;
				})
				break;
			case 1:
				this.getPreLoaderRes(DGZRes.Picture_DuiJiaGai.bundle, DGZRes.Picture_DuiJiaGai.path, SpriteFrame, (res) => {
					this.otherKouNode.getComponent(Sprite).spriteFrame = res;
				})
				break;
			default:
				break;
		}
		this.otherKouNode.active = true;
		tween(this.otherKouNode)
			.to(0.5, { scale: new Vec3(0.6, 0.6, 0) })
			.call(() => {
				this.otherKouNode.active = false
			})
			.start()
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


	//玩家刷新显示不扣了
	updateBuKou(event, mid = null, isShow = true) {
		console.log("玩家刷新显示不扣了" , isShow);
		if (!isShow) {
			this.buKouNode.active = false;
			return;
		}
		if (this._mid != mid || mid == null) {
			return
		}
		if (this._mid == mid && this._seatid == 0) {
			//toui 等待其它玩家扣王
			EventManager.dispatch(DGZEvent.GAME_OPT_TIPS_SHOW, DGZConstant.OPT_TIPS.TIP_WAIT_OTHER_KOUWANG);
		}
		this.setUserPreparePos(this.buKouNode);
		this.buKouNode.active = true;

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

