
import { _decorator, Animation, AnimationClip, Label, Layers, Node, Prefab, sp, Sprite, SpriteFrame, tween, UITransform, v3, Vec3, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PrivateChatVoiceCtr } from '../../base/module/PrivateChatVoiceCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { chatBubblePrefabCtr } from './chatBubblePrefabCtr';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';
import { BHRes, BHUIID } from './common/BHRes';
import { BHTxt } from './common/BHTxt';
import { Common } from './common/idl/Common';
import { headCardNumPrefabCtr } from './headCardNumPrefabCtr';
import { userOptTipsCtr } from './userOptTipsCtr';
import { userOutCardStatePrefabCtr } from './userOutCardStatePrefabCtr';
import { userPrivatePrefabCtr } from './userPrivatePrefabCtr';
import { userStateNodeCtr } from './userStateNodeCtr';
const { ccclass, property, menu } = _decorator;

/**
 * Name = gameUserHeadPrefabCtr
 * URL = db://assets/resources/game_gj/gameUserHeadPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:03:00 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('userPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/userPrefabCtr')

export class userPrefabCtr extends BaseComponent {

	//机器人默认头像节点
	@property(Node)
	robotHeadNode: Node = null!;

	//身份帽子精灵
	@property(Sprite)
	crownSprite: Sprite = null!;

	//身份帽子精灵
	@property([SpriteFrame])
	crownSFList: SpriteFrame[] = [];

	//身份帽子精灵
	@property(Sprite)
	roleIconSprite: Sprite = null!;

	//身份帽子精灵
	@property([SpriteFrame])
	roleIconSFList: SpriteFrame[] = [];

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

	//出牌状态
	@property(Node)
	outCardStatusNode: Node = null!;

	//上方玩家信息节点
	@property(Node)
	selfBgNode: Node = null!;

	//左方玩家信息节点
	@property(Node)
	normalBgNode: Node = null!;

	//玩家操作节点
	@property(Node)
	optTipsNode: Node = null!;

	//动画节点
	@property(Node)
	animNode: Node = null!;

	//玩家状态节点
	@property(Node)
	userStateNode: Node = null!;

	//告警动画节点
	@property(Node)
	alarmSpineNode: Node = null!;

	//排名节点
	@property(Node)
	rankNode: Node = null!;
    // 资产icon
    @property(SpriteFrame)
    spriteFrameGold: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFramePrivate: SpriteFrame = null!;
    @property(SpriteFrame)
    spriteFrameMatch: SpriteFrame = null!;

    //私人房节点
    @property({ tooltip: "私人房节点", type: userPrivatePrefabCtr })
    private userPrivate: userPrivatePrefabCtr = null!;
	_numNodePosConf = {};

	//私有属性
	_mid: number = 0;
	_seatid: number = -1;
	//缓存玩家类
	_playerCache: Common.UserInfo = null;


	//系统抢主显示牌
	cardsList = [];
	//准备手势节点
	_nodeReady = null;

	//头像父节点
	allHeadNode: Node = null;

	//天梯节点
	@property(Node)
	nodeLadder: Node = null!;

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
		//玩家准备
		this.addModelListener(BHEvent.GAME_PLAYER_PREPARE, this.updatePrepare)
		//清除准备手势
		this.addModelListener(BHEvent.GAME_CLEAR_PREPARE, this.clearPrepareNode)
		//显示表情
		this.addModelListener(BHEvent.GAME_USER_FACE_SHOW, this.onFaceShow)
		//显示消息气泡
		this.addModelListener(BHEvent.GAME_USER_CHAT_SHOW, this.onChatBubble)
		//显示玩家状态消息
		this.addModelListener(BHEvent.GAME_USER_STATE_TXT_SHOW, this.onChatBubble)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(BHEvent.GAME_USER_AI_CHANGE, this.updateRobotHead)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//重连
		this.addModelListener(BHEvent.GAME_RECONNECT_SUCCESS, this.onReconnect);
		//刷新玩家操作提示位置
		this.addModelListener(BHEvent.GAME_UPDATE_OPT_TIP_POS, this.updateOptTipsPos);
		//收到玩家排名变化
		this.addModelListener(BHEvent.PLAYER_RANK_CHANGE, this.onPlayerRankChange);
		//有人出牌
		this.addModelListener(BHEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard);
		//显示结算界面
		this.addModelListener(BHEvent.GAME_DO_OVER, this.onGameOver)
		//更新玩家角色
		this.addModelListener(BHEvent.GAME_UPDATE_USER_ROLE, this.updateUserRole);
		// 广播游戏开始
		this.addModelListener(BHEvent.BROADCAST_GAME_START, this.onGameStart);
		// 广播发牌
        this.addModelListener(BHEvent.NET_RECEIVE_GAME_START_CARDS, this.onGameStartFapai);
	}
	//预加载资源
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		//进房动画
		this.getPreLoaderRes(GameRes.AniConf[BHConstant.ANI_TYPE.PLAYER_INTO].bundle, GameRes.AniConf[BHConstant.ANI_TYPE.PLAYER_INTO].path, AnimationClip);
		if (event) {
			//表情动画
			this.getPreLoaderRes(BHRes.Prefab_GameExpression.bundle, BHRes.Prefab_GameExpression.path, Prefab);
			//消息气泡
			this.getPreLoaderRes(BHRes.Prefab_GameChatBubble.bundle, BHRes.Prefab_GameChatBubble.path, Prefab);
			//准备手势
			this.getPreLoaderRes(BHRes.Prefab_GamePrepare.bundle, BHRes.Prefab_GamePrepare.path, Prefab);

		}
	}
	onLoad() {
		this.allHeadNode = this.node.parent;
		this.setSysPos();
		this.initUINode();
		this.updateRobotHead()


	};

	initUINode() {
		this.optTipsNode.active = true;

		this.updateShowPlayCardStatus();
	}
	start() {
		this.showAnim()
	};


	setSysPos() {
		let width = view.getVisibleSize().width;
		let height = view.getVisibleSize().height;
		this._numNodePosConf = {
			[0]: new Vec3(40, 28, 0),
			[1]: new Vec3(-90, 28),
			[2]: new Vec3(-90, 28, 0),
			[3]: new Vec3(-290, 35, 0),
			[4]: new Vec3(45, 28, 0),
			[5]: new Vec3(45, 28, 0),
		}
	}

	/** 根据用户座位号获取操作提示的位置信息 */
	getUserOptTipsPos(isCenter = true) {
		let pos = null;
		if (isCenter) {
			pos = {
				[0]: new Vec3(0, -50, 0),
				[1]: new Vec3(300, 50, 0),
				[2]: new Vec3(300, 50, 0),
				[3]: new Vec3(0, 150, 0),
				[4]: new Vec3(-300, 50, 0),
				[5]: new Vec3(-300, 50, 0),
			}
		}
		else {
			pos = {
				[0]: new Vec3(-200, -50, 0),
				[1]: new Vec3(320, 50, 0),
				[2]: new Vec3(320, 50, 0),
				[3]: new Vec3(200, 150, 0),
				[4]: new Vec3(-320, 50, 0),
				[5]: new Vec3(-320, 50, 0),
			}

		}
		let parentPos = pos[this._seatid];
		if (parentPos && this.allHeadNode?.isValid) {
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
		this.getPreLoaderRes(GameRes.AniConf[BHConstant.ANI_TYPE.PLAYER_INTO].bundle, GameRes.AniConf[BHConstant.ANI_TYPE.PLAYER_INTO].path, AnimationClip, (res) => {
			anim.defaultClip = res;
			anim.play();
			anim.on(Animation.EventType.FINISHED, () => {
				self.animNode.active = false;
			})
		})
	}

	//更新当前玩家mid
	updatePlayer(mid) {
		if (!mid || !GCache.Desk) {
			return
		}
		this.reset();

		let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(mid)
		if (!playerObj) {
			return
		}
		this._playerCache = playerObj
		this._mid = this._playerCache.userId
		let seatId = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);
		if (this._seatid != seatId) {
			this._seatid = seatId;
			this.updateUserPos() 
		} else {
            if (this._seatid == 0) {
                this.updatePlayerInfo(this.selfBgNode);
            } else {
                this.updatePlayerInfo(this.normalBgNode);
            }
        }
        
        this.userPrivate.updatePlayer(this._mid)
		this.updatePrepare(null, mid);

		this.updateShowPlayCardStatus();

		this.onPlayerRankChange(null, mid, playerObj.rank);

        let data = {
            "seatid": playerObj.seatId,
            "mid": playerObj.userId,
            "isAi": playerObj.isAi
        }
        this.updateRobotHead(true, data)

        if (playerObj.cards && playerObj.cardCount > 0) {
            this.onGameStartFapai();
        }
		this.updateUserLadder();

		this.setLadderNodeShow(GCache.Desk?.getRoomStates() <= 2);

		if(playerObj.isMen) {
			EventManager.dispatch(BHEvent.GAME_USER_STATE_CHANGE, PlayerMgr.getInstance().getLocalSeatIdByUid(playerObj.userId), BHConstant.USER_STATE_SHOW_TYPE.MEN, true);
		}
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
			mid: playerObj.userId,
			nick: PlayerMgr.getInstance().getUserNick(playerObj.gameUserInfo),
			icon: PlayerMgr.getInstance().getUserAvatar(playerObj.gameUserInfo),
			sex: playerObj.gameUserInfo.sex,
		});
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
				this.nodeLadder.position = new Vec3(-82, -66, 0);
				break;
			case 2:
				this.nodeLadder.position = new Vec3(-82, -66, 0);
				break;
			case 3:
				this.nodeLadder.position = new Vec3(148, -66, 0);
				break;
			case 4:
				this.nodeLadder.position = new Vec3(148, -66, 0);
				break;
			default:
				this.nodeLadder.position = new Vec3(146, 34, 0);
				break;
		}
		// this.nodeLadder.active = true;
    }


	//更新玩家位置
	updateUserPos() {
		let pos = BHConstant.playerHeadPos[this._seatid];
		this.node.position = pos;
		switch (this._seatid) {
			case 0:
				// this.leftBgNode.position = new Vec3(-85, -5, 0);
				this.selfBgNode.active = true;
				this.normalBgNode.active = false;
				this.updatePlayerInfo(this.selfBgNode);
				break;
			case 1:
			case 2:
			case 3:
			case 4:
			case 5:
				// this.rightBgNode.position = new Vec3(85, -5, 0);
				this.normalBgNode.active = true;
				this.updatePlayerInfo(this.normalBgNode);
				break;
		}
		this.updateOptTipsPos();

		this.updateHead()

		this.setUserRankPos(this.rankNode);
			
		let comp
		comp =this.userStateNode.getComponent(userStateNodeCtr)
		if(comp) {
			comp.reset();
			comp.setSeat(this._seatid);
		}

		// if(this._seatid == 3) {
		// 	this.alarmSpineNode.position = v3(-26, -29);
		// }

		if(this._seatid == 0 || this._seatid == 3 || this._seatid == 4) {
			this.roleIconSprite.node.position.multiply3f(-1, 1, 1);
			this.crownSprite.node.scale = v3(-1, 1, 1);
		}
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
		let name = PlayerMgr.getInstance().getUserNick(this._playerCache.gameUserInfo);
		let coin = this._playerCache.money;
		node.getChildByName("Layout").getChildByName("coin").getComponent(Label).string = Utils.formatMoney(coin ,{maxLen:4, isSimplify: true});
		let maxLen = 4;
		if (Utils.string_isAllOneBytes(name)) {
			maxLen = 8;
		}
		node.getChildByName("name").getComponent(Label).string = Utils.string_subString(name, maxLen, false, "");
		
        let conisNode = node.getChildByName("Layout");
        if (GCache.SelectGame.isInMatchRoom()) {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFrameMatch;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFramePrivate;
        } else {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFrameGold;
        }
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
                let resConf = BHRes.Spine_Emoji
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
		this.getPreLoaderRes(BHRes.Prefab_GameChatBubble.bundle, BHRes.Prefab_GameChatBubble.path, Prefab, (node) => {
			let chatIndex = this.chatBubbleNode.children.length;
			data.chatIndex = chatIndex;
			this.chatBubbleNode.addChild(node);
			let comp = node.getComponent(chatBubblePrefabCtr)
			if (comp) {
				comp.setData(data);
			}
		})

		// 没有index，不记录聊天历史
		if(!data.index || data.index < 0) {
			return;
		}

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
        for (const key in BHTxt.GameChatText) {
            if (Object.prototype.hasOwnProperty.call(BHTxt.GameChatText, key)) {
                const arr = BHTxt.GameChatText[key];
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
        let audioName = audioType + '_' + (audioIndex + 1);
        let gender = data.sex;
        if (gender == 2) {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: BHRes.QuickChatXiaoYa.bundle, path: BHRes.QuickChatXiaoYa.path + audioName });
        } else {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: BHRes.QuickChatXiaoBo.bundle, path: BHRes.QuickChatXiaoBo.path + audioName });
        }
	}

	onClick(e: any) {
		let palyer = PlayerMgr.getInstance().findPlayerWithUserId(this._mid);
		let data = {
            uid: palyer.userId,
            posID: palyer.seatId,
        }
		EventManager.dispatch(BHEvent.GAME_OPEN_POPUP, BHUIID.GameUserInfoPrefab, data)

	}

	//设置玩家准备手势位置
	setUserPreparePos(node: any) {
		let pos =BHConstant.playerHeadPos[this._seatid];
		if (this._seatid == 1) {
			node.position = new Vec3(- pos.x / 2 + 120, 0, 0);
		}
		if (this._seatid == 2) {
			node.position = new Vec3(- pos.x / 2 + 120, 0, 0);
		}
		// else if (this._seatid == 3) {
		// 	node.position = new Vec3(-pos.x, -25, 0);
		// }
		else if (this._seatid == 3) {
			node.position = new Vec3(-pos.x / 2 - 120, 0, 0);
		}
		else if (this._seatid == 4) {
			node.position = new Vec3(-pos.x / 2 - 120, 0, 0);
		}
		else if (this._seatid == 0) {
			node.position = new Vec3(-pos.x, 260, 0);
		}
	}

	//设置玩家准备手势位置
	setUserRankPos(node: any) {
		let pos =BHConstant.playerHeadPos[this._seatid];
		if (this._seatid == 1) {
			node.position = new Vec3(-120, 0, 0);
		}
		if (this._seatid == 2) {
			node.position = new Vec3(-120, 0, 0);
		}
		// else if (this._seatid == 3) {
		// 	node.position = new Vec3(-pos.x, -25, 0);
		// }
		else if (this._seatid == 3) {
			node.position = new Vec3(160, 0, 0);
		}
		else if (this._seatid == 4) {
			node.position = new Vec3(160, 0, 0);
		}
		else if (this._seatid == 0) {
			node.position = new Vec3(-pos.x, 260, 0);
		}
	}

	//清除准备手势
	clearPrepareNode() {
		this.prepareNode.active = false;
		if (this.prepareNode.children) {
			this.prepareNode.removeAllChildren();
		}
			
		this.reset();
	}

	//刷新托管头像
	updateRobotHead(event = null, data = null) {
		if (!event) {
			this.robotHeadNode.active = false;
			return
		}
		if (!data || data.mid != this._mid) {
			return
		}
		this.robotHeadNode.active = data["isAi"] == 1;
	}

	//更新玩家默认头像
	updateHead() {
		if (!this._playerCache) {
			return;
		}
		let sex = this._playerCache?.gameUserInfo?.sex;
        let url = PlayerMgr.getInstance().getUserAvatar(this._playerCache?.gameUserInfo)
        let spriteLoad = this.headNode.getComponent(SpriteLoad);
		if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(BHRes.Picture_UserBigHead_girl.bundle, BHRes.Picture_UserBigHead_girl.path);
                } else {
                    spriteLoad.setLocalLoad(BHRes.Picture_UserBigHead_boy.bundle, BHRes.Picture_UserBigHead_boy.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(BHRes.Picture_UserBigHead_girl.bundle, BHRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(BHRes.Picture_UserBigHead_boy.bundle, BHRes.Picture_UserBigHead_boy.path);
            }
        }
	}

	//玩家显示准备手势
	updatePrepare(event = null, mid = null) {
        this.userPrivate.updatePrepare(event, mid)
		if (this._mid == 0) {
			return;
		}
		if (mid != null && mid != this._mid) {
			return;
		}
		let isReady = PlayerMgr.getInstance().getPlayerReadyStatus(this._mid);
		if (isReady && RoomMgr.getInstance().getRoomStat() < GConstants.GamePlayState.PLAY) {
			this.prepareNode.active = true;
			if(this.prepareNode.children.length == 0) {
				this.getPreLoaderRes(BHRes.Prefab_GamePrepare.bundle, BHRes.Prefab_GamePrepare.path, Prefab, (node) => {
					this.prepareNode.addChild(node);
					this.setUserPreparePos(node);
				})
			}
		} else {
			this.prepareNode.removeAllChildren();
			this.prepareNode.active = false;
		}

		this.reset();

	}

	playerExit(event, mid) {
		if (Utils.number_valueOf(this._mid) == Utils.number_valueOf(mid)) {
			this.node.destroy();
		}
	}

	updateShowPlayCardStatus() {
		// 添加玩家出牌状态节点
		this.getPreLoaderRes(BHRes.Prefab_PlayerOutCardStatus.bundle, BHRes.Prefab_PlayerOutCardStatus.path, Prefab, (node) => {
			this.outCardStatusNode.removeAllChildren();

			this.outCardStatusNode.addChild(node);
			node.getComponent(userOutCardStatePrefabCtr).setUid(this.mid);
			this.setUserPreparePos(node);
		})
	}

	onPlayerRankChange(event, uid, rank, isReconnect = false) {
		let gameState = GCache.Desk.getRoomStates();
		if(gameState != GConstants.GameRoomState.STATUS_PLAYING) {
			return;
		}

		if(this._mid == uid) {
			
			if(rank <= 0) {
				return;
			}

			if(this.rankNode.children.length > 0) {
				return;
			}

			this.alarmSpineNode.active = false;

			let rankAnimName = [
				"touke",
				"erke",
				"sanke",
				"erluo",
				"daluo",
			]

			let resConf = BHRes.Spine_RankAnim
			let cb = (err, data) => {
				if (!err){
					let rankAnim = SpineAniUtils.createSpineNode(this.rankNode, data, "animation")
					rankAnim.position = v3(0, -30, 0)
				}
			}
			SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path + rankAnimName[rank - 1], this, null, cb)

			let strConfig = [
				"头科",
				"二科",
				"三科",
				"二落",
				"大落",
			]
			this.onChatBubble(null, {
				seatid: PlayerMgr.getInstance().getLocalSeatIdByUid(uid),
				msg: strConfig[rank - 1],
				index: -1
			});

			// 播放音效
			let sexStr = 'M';
			let player = PlayerMgr.getInstance().findPlayerWithUserId(uid);
			if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
				sexStr = "W";
			}
			EventManager.dispatch(BHEvent.SYS_PLAY_EFFECT, BHRes["Audio_La_" + rank + sexStr]);
		}
	}
	//有人出牌
	playerOutCard(event, param: Common.PlayInfo) {
		
		let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid);
		if(this._seatid != seatId) {
			return;
		}
		
		if(param.opdata.length >= BHConstant.BHOutCardShowNum) {
			this.getPreLoaderRes(BHRes.Prefab_HeadCardNum.bundle, BHRes.Prefab_HeadCardNum.path, Prefab, (res) => {
				res.parent = this.node;
				res.position = this._numNodePosConf[seatId];

				res.getComponent(headCardNumPrefabCtr).setInfo(param.opdata.length);

				tween(res)
				.delay(2)
				.removeSelf()
				.start()
			})
		}

		let user = PlayerMgr.getInstance().findPlayerWithUserId(param.uid)
		let leftNum = user.cards.length;
		if(leftNum == 0) {
			leftNum = user.cardCount;
		}
		let preNum = leftNum + param.opdata.length;

		// 小于10张，显示动画
		if(leftNum < 10 && preNum >= 10) {
			this.showCardLessThan10Anim();
		}
	}

	showCardLessThan10Anim() {
		let PokerLessConfig = [
			v3(50, 65, 0),
			v3(-50, -65, 0),
			v3(-50, -65, 0),
			v3(-50, -65, 0),
			v3(50, -65, 0),
			v3(50, -65, 0),
		]
		this.getPreLoaderRes(BHRes.Picture_HeadCardLessThan10.bundle, BHRes.Picture_HeadCardLessThan10.path, SpriteFrame, (res) => {
			let node = new Node();
			node.layer = Layers.Enum.UI_2D;
			node.addComponent(Sprite).spriteFrame = res;
			node.parent = this.node;
			node.position = PokerLessConfig[this._seatid];

			tween(node)
			.delay(2)
			.call(() => {
				this.alarmSpineNode.active = true;
			})
			.removeSelf()
			.start()
		});
	}

	onReconnect() {
		if(this._seatid < 0) {
			return;
		}
		let user = PlayerMgr.getInstance().findPlayerWithUserId(this._mid)

        if(!user?.cards) {
            return;
        }

		let leftNum = user.cards.length;
		if(leftNum == 0) {
			leftNum = user.cardCount;
		}
		// 小于10张，显示动画
		if(leftNum < 10 && leftNum > 0 && user.rank == 0) {
			this.showCardLessThan10Anim();
		}
	}
	/**开发发牌 */
    onGameStartFapai() {
		this.hideLadderNodes();
        this.userPrivate.onGameStartFapai();
    }

    onGameStart() {
		this.setLadderNodeShow(false);
        this.userPrivate.onGameStart();
    }

	onGameOver() {
		this.rankNode.removeAllChildren();

		this.alarmSpineNode.active = false;

		this.roleIconSprite.spriteFrame = this.roleIconSFList[BHConstant.PLAYER_ROLE_TYPE.NORMAL];
		this.crownSprite.spriteFrame = null;
		console.log("段位 onGameOver");
		this.setLadderNodeShow(true);
	}

	reset() {
		this.rankNode.removeAllChildren();

		this.alarmSpineNode.active = false;
			
		let comp
		comp =this.userStateNode.getComponent(userStateNodeCtr)
		if(comp) {
			comp.reset();
		}
	}

	updateUserRole(event, uid, data) {
		if(uid == this.mid) {
			this.crownSprite.spriteFrame = this.crownSFList[data - 1];

			let roomInfo = RoomMgr.getInstance().roomInfo
			if(data == BHConstant.PLAYER_ROLE_TYPE.GUARD && this.mid == roomInfo.king) {
				data += 1;
				this.crownSprite.spriteFrame = this.crownSFList[BHConstant.PLAYER_ROLE_TYPE.EMPIRE - 1];
			}
			this.roleIconSprite.spriteFrame = this.roleIconSFList[data];
		}
	}

	hideLadderNodes(){
		console.log("段位 hideLadderNodes");
		this.setLadderNodeShow(false);
	}

    // 天梯节点是否显示
    setLadderNodeShow(isShow:boolean=false){
        this.nodeLadder.active = isShow;
    }
}

