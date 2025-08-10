
import { _decorator, Animation, AnimationClip, Label, Node, Prefab, sp, Sprite, SpriteAtlas, SpriteFrame, tween, Tween, UITransform, v3, Vec3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { PrivateChatVoiceCtr } from '../../base/module/PrivateChatVoiceCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { callTypePrefabCtr } from './callTypePrefabCtr';
import { cardTypePrefabCtr } from './cardTypePrefabCtr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes, GJUIID } from './common/GJRes';
import { GJTxt } from './common/GJTxt';
import { Common } from './common/idl/Common';
import { gameRankPrefabCtr } from './gameRankPrefabCtr';
import { userOutCardStatePrefabCtr } from './userOutCardStatePrefabCtr';
import { userPrivatePrefabCtr } from './userPrivatePrefabCtr';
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
    // //房主标识节点
	// @property(Node)
	// masterNode: Node = null!;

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

	//天梯节点
	@property(Node)
	nodeLadder: Node = null!;
	//边框精灵
	@property(Sprite)
	frameSprite: Sprite = null!;
	//边框精灵图片列表
	@property([SpriteFrame])
	frameSFList: SpriteFrame[] = [];

    @property(SpriteLabel)
    pokerCount: SpriteLabel = null!;
    @property([SpriteAtlas])
    pokerCountAtlasList: SpriteAtlas[] = [];
    @property(Node)
    teammateNode: Node = null!;

	//私有属性
	_mid: number = 0;
	/**服务端的座位号 */
	_seatid: number = -1;
	/**本地座位号 */
	_localSeatId: number = -1;
	//缓存玩家类
	_playerCache: Common.UserInfo = null;


	//系统抢主显示牌
	cardsList = [];
	//准备手势节点
	_nodeReady = null;

	//头像父节点
	allHeadNode: Node = null;

	//玩家请求定庄类型
	@property(Node)
	callTypeNode: Node = null!;

	//定庄结果节点
	@property(Node)
	callResultNode: Node = null!;
	//定庄结果类型
	@property([SpriteFrame])
	callResultSFlist: SpriteFrame[] = [];

	//玩家游戏名次
	@property(Node)
	gameRankNode: Node = null!;

	//玩家出牌牌型
	@property(Node)
	outCardTypeNode: Node = null!;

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

	/**
	 * 服务端的座位号
	 */
	get seatId() {
		return this._seatid;
	}

	/**获取本地座位号 */
	getLocalSeatId() {
		return this._localSeatId;
	}

	protected onInitModuleEvent() {
		//玩家准备
		this.addModelListener(GJEvent.GAME_PLAYER_PREPARE, this.updatePrepare)
		//清除准备手势
		this.addModelListener(GJEvent.GAME_CLEAR_PREPARE, this.clearPrepareNode)
		//显示表情
		this.addModelListener(GJEvent.GAME_USER_FACE_SHOW, this.onFaceShow)
		//显示消息气泡
		this.addModelListener(GJEvent.GAME_USER_CHAT_SHOW, this.onChatBubble)
		//显示玩家状态消息
		this.addModelListener(GJEvent.GAME_USER_STATE_TXT_SHOW, this.onChatBubble)
		//托管状态更新:更新机器人默认头像
		this.addModelListener(GJEvent.GAME_USER_AI_CHANGE, this.updateRobotHead)
		//重连时预加载资源
		this.addModelListener(AppEvent.GAME_RECONNECT_RESLOAD, this.preLoadRes);
		//收到玩家排名变化
		this.addModelListener(GJEvent.PLAYER_RANK_CHANGE, this.onPlayerRankChange);
		//显示结算界面
        this.addModelListener(GJEvent.GAME_REAL_START, this.onGameStart)
		this.addModelListener(GJEvent.GAME_DO_OVER, this.onGameOver)
		//收到玩家手牌信息
        this.addModelListener(GJEvent.GAME_USER_PLAY_CARD_INFO, this.onPlayerCardInfo);
        // 广播发牌
        this.addModelListener(GJEvent.GAME_START_FAPAI, this.onGameStartFapai);
        this.addModelListener(GJEvent.GAME_UPDATE_DATA_LIANG_PAI, this.onUpdateLiangPaiData)
		// 重连成功
        this.addModelListener(GJEvent.GAME_RECONNECT_SUCCESS, this.onReconnectSuccess);
		// // 定庄
		// this.addModelListener(GJEvent.NET_RECEIVE_GAME_DING_ZHUANG, this.onDingZhuang);
		// 游戏开始
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_START, this.onReceiveGameStart)
		// 游戏结束
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_OVER, this.onReceiveGameOver)
		// 游戏名次
		this.addModelListener(GJEvent.NET_RECEIVE_GAME_RANK, this.onReceiveGameRank)
		// 广播重连之后庄家玩家
		this.addModelListener(GJEvent.EVENT_RECO_USER_CALL_TYPE, this.onReconnectUserCallTypeResult)
		
	}
	//预加载资源
	preLoadRes(event = null) {
		if (!GCache.firstRunLoadSuccess) {
			return;
		}
		//进房动画
		this.getPreLoaderRes(GameRes.AniConf[GJConstant.ANI_TYPE.PLAYER_INTO].bundle, GameRes.AniConf[GJConstant.ANI_TYPE.PLAYER_INTO].path, AnimationClip);
		if (event) {
			//表情动画
			this.getPreLoaderRes(GJRes.Prefab_GameExpression.bundle, GJRes.Prefab_GameExpression.path, Prefab);
			//消息气泡
			this.getPreLoaderRes(GJRes.Prefab_GameChatBubble.bundle, GJRes.Prefab_GameChatBubble.path, Prefab);
			//准备手势
			this.getPreLoaderRes(GJRes.Prefab_GamePrepare.bundle, GJRes.Prefab_GamePrepare.path, Prefab);

		}
	}
	onLoad() {
		this.allHeadNode = this.node.parent;
		// this.setSysPos();
		this.initUINode();
		this.updateRobotHead()


	};

	initUINode() {
        this.pokerCount.node.parent.active = false;
		// this.updateShowPlayCardStatus();
	}
	start() {
		this.showAnim()
	};


	// setSysPos() {
	// 	let width = view.getVisibleSize().width;
	// 	let height = view.getVisibleSize().height;
	// 	this._numNodePosConf = {
	// 		[0]: new Vec3(-width / 2 + 60, -height / 2 + 50, 0),
	// 		[1]: new Vec3(width / 2 - 80, 90, 0),
	// 		[2]: new Vec3(0, height / 2 - 70, 0),
	// 		[3]: new Vec3(-width / 2 + 80, 90, 0),
	// 	}
	// }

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
		let parentPos = pos[this._localSeatId];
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
		this.getPreLoaderRes(GameRes.AniConf[GJConstant.ANI_TYPE.PLAYER_INTO].bundle, GameRes.AniConf[GJConstant.ANI_TYPE.PLAYER_INTO].path, AnimationClip, (res) => {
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
		// 转换本地座位号
		this._localSeatId = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);
		let seatId = playerObj.seatId;
		if (this._seatid != seatId || (this._mid != mid)) {
            this.clearPrepareNode();
            this._mid = this._playerCache.userId
			this._seatid = seatId;
			this.updateUserPos() 
		} else {
            this._mid = this._playerCache.userId
			this._seatid = seatId;
            
            if (this._localSeatId == 0) {
                this.updatePlayerInfo(this.selfBgNode);
            } else {
                this.updatePlayerInfo(this.normalBgNode);
            }
        }

		this.teammateNode.active = this._localSeatId == 2;
        
        // this.userPrivate.updatePlayer(this._mid)
		this.updatePrepare(null, mid);

		this.updateShowPlayCardStatus();

		this.onPlayerRankChange(null, mid, playerObj.rank);

        let data = {
            "seatid": playerObj.seatId,
            "mid": playerObj.userId,
            "isAi": playerObj.isAi
        }
        this.updateRobotHead(true, data)

        this.onUpdateLiangPaiData();
		

        if(GCache.SelectGame.isInPrivateRoom()){
			// 设置私人房语音监听
			let voice = this.node.getChildByName("PrivateChatVoicePrefab")
			if(voice){
				voice.getComponent(PrivateChatVoiceCtr).setUserMid( mid );
				voice.getComponent(PrivateChatVoiceCtr).setseatPos( this._localSeatId );
			}
            
		}

		// 储存用户信息用于聊天记录
		GCache.PrivateData.setChatHistoryUserData({
			mid: playerObj.userId,
			nick: playerObj.gameUserInfo.nickName,
			icon: playerObj.gameUserInfo.avatar_b,
			sex: playerObj.gameUserInfo.sex,
		});
	}


	//更新玩家位置
	updateUserPos() {
		let pos = v3(GJConstant.playerHeadPos[this._localSeatId]);
		this.node.position = pos;
		switch (this._localSeatId) {
			case 0:
				this.selfBgNode.active = true;
                this.pokerCount.node.parent.active = false;
				this.normalBgNode.active = false;
				this.updatePlayerInfo(this.selfBgNode);
				break;
			case 1:
                this.pokerCount.node.parent.position = new Vec3(16, 83, 0);
                this.normalBgNode.active = true;
				this.updatePlayerInfo(this.normalBgNode);
				break;
			case 2:
                this.pokerCount.node.parent.position = new Vec3(98, 34, 0);
               	this.normalBgNode.active = true;
				this.updatePlayerInfo(this.normalBgNode);
				break;
			case 3:
                this.pokerCount.node.parent.position = new Vec3(-16, 83, 0);
                this.normalBgNode.active = true;
				this.updatePlayerInfo(this.normalBgNode);
				break;
		}

		this.frameSprite.spriteFrame = this.frameSFList[this._localSeatId % 2];

		this.updateHead()

		this.setUserPreparePos(this.rankNode);

		this.updateUserLadder();
			
		let comp
		comp =this.userStateNode.getComponent("userStateNodeCtr")
		if(comp) {
			comp.reset();
			comp.setSeat(this._localSeatId);
		}

		if(this._localSeatId == 3) {
			this.alarmSpineNode.position = v3(-26, -29);
		}
	}

	//更新玩家信息
	updatePlayerInfo(node) {
		let name = this._playerCache.gameUserInfo.nickName;
		let coin = this._playerCache.money;
		let conisNode = node.getChildByName("Layout");
		node.getChildByName("Layout").getChildByName("coin").getComponent(Label).string = Utils.formatMoney(coin ,{maxLen:4, isSimplify: true});
		let maxLen = 4;
		if (Utils.string_isAllOneBytes(name)) {
			maxLen = 8;
		}
		node.getChildByName("name").getComponent(Label).string = Utils.string_subString(name, maxLen, false, "");

        if (GCache.SelectGame.isInMatchRoom()) {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFrameMatch;
        } else if (GCache.SelectGame.isInPrivateRoom()) {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFramePrivate;
        } else {
            conisNode.getChildByName("gold").getComponent(Sprite).spriteFrame = this.spriteFrameGold;
        }
	}

	/**刷新天梯信息 */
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
        
        let pos = v3(GJConstant.playerHeadPos[this._localSeatId]);
        let posClock = v3(GJConstant.clockPos[this._localSeatId]);
		if (this._localSeatId == 1) {
			this.nodeLadder.position = new Vec3(posClock.x - pos.x - 40, posClock.y - pos.y - 50, 0);
		}
		else if (this._localSeatId == 2) {
			this.nodeLadder.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y - 50, 0);
		}
		else if (this._localSeatId == 3) {
			this.nodeLadder.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y - 50, 0);
		}
		else if (this._localSeatId == 0) {
            this.nodeLadder.position = new Vec3(146, 34, 0);
		}
    }

	// 天梯节点是否显示
    setLadderNodeShow(isShow:boolean=false){
        this.nodeLadder.active = isShow;
    }

	/**隐藏天梯节点 */
	hideLadderNodes(){
		this.setLadderNodeShow(false);
	}

	onReconnectSuccess(){
        if (GCache.Desk?.isPlayIng() == true) {
            this.onGameStartFapai();
        }
	}

	//显示表情--------复制的预制体节点会出问题，但能显示
	onFaceShow(event: any, data) {
		if (!data || data["seatid"] != this._localSeatId) {
			return
		}
		let index = data.index;

		let aniName = GConstants.ChatEmojiAniConf[index]
        if (aniName) {
            //表情
            this.expressionNode.active = true;
            let movex = 0;
            let emojiSpine = this.expressionNode.getChildByName("emojiSpine");
            if (!emojiSpine) {
                let resConf = GJRes.Spine_Emoji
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
		if (!data || data["seatid"] != this._localSeatId) {
			return
		}

		// 快捷语音，只播放音效
		let quickChatConfig = null;
		GJTxt.quickChatConfig.forEach(config => {
			if(data.msg == config.chat_str) {
				quickChatConfig = config;
			}
		});
		if(quickChatConfig) {
			let gender = data.sex;
			if (gender == 2) {
				EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: GJRes.QuickChatXiaoYa.bundle, path: GJRes.QuickChatXiaoYa.path + quickChatConfig.effectStr });
			} else {
				EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: GJRes.QuickChatXiaoBo.bundle, path: GJRes.QuickChatXiaoBo.path + quickChatConfig.effectStr });
			}
			// return;
		}


		this.getPreLoaderRes(GJRes.Prefab_GameChatBubble.bundle, GJRes.Prefab_GameChatBubble.path, Prefab, (node) => {
			let chatIndex = this.chatBubbleNode.children.length;
			data.chatIndex = chatIndex;
			this.chatBubbleNode.addChild(node);
			let comp = node.getComponent("chatBubblePrefabCtr")
			if (comp) {
				comp.setData(data);
			}
		});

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
		for (const key in GJTxt.GameChatText) {
			if (Object.prototype.hasOwnProperty.call(GJTxt.GameChatText, key)) {
				const arr = GJTxt.GameChatText[key];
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
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: GJRes.QuickChatXiaoYa.bundle, path: GJRes.QuickChatXiaoYa.path + audioName });
        } else {
            EventManager.dispatch(AppEvent.SYS_PLAY_EFFECT, { bundle: GJRes.QuickChatXiaoBo.bundle, path: GJRes.QuickChatXiaoBo.path + audioName });
        }
	}

	onClick(e: any) {
		let palyer = PlayerMgr.getInstance().findPlayerWithUserId(this._mid);
		let data = {
            uid: palyer.userId,
            posID: palyer.seatId,
        }
		EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, GJUIID.GameUserInfoPrefab, data)

	}

	//设置玩家准备手势位置
	setUserPreparePos(node: any) {
		let pos = v3(GJConstant.playerHeadPos[this._localSeatId]);
        let posClock = v3(GJConstant.clockPos[this._localSeatId]);
		if (this._localSeatId == 1) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._localSeatId == 2) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._localSeatId == 3) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._localSeatId == 0) {
			node.position = new Vec3(posClock.x - pos.x, 275, 0);
		}
	}

	//清除准备手势
	clearPrepareNode() {
		this.prepareNode.active = false;
		if (this.prepareNode.children) {
			this.prepareNode.destroyAllChildren();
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
		let sex = this._playerCache.gameUserInfo.sex;
		let url = this._playerCache.gameUserInfo.avatar_b || this._playerCache.gameUserInfo.avatar_s;
        let spriteLoad = this.headNode.getComponent(SpriteLoad);
		if (Utils.string_isHttp(url)) {
            spriteLoad.setRemoteUrl(url, () => {
                if (sex == 2) {
                    spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
                } else {
                    spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);
                }
            })
        } else {
            if (sex == 2) {
                spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_girl.bundle, GJRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(GJRes.Picture_UserBigHead_boy.bundle, GJRes.Picture_UserBigHead_boy.path);
            }
        }
	}

	//玩家显示准备手势
	updatePrepare(event = null, mid = null) {
        // this.userPrivate.updatePrepare(event, mid)
		if (this._mid == 0) {
			return;
		}
		if (mid != null && mid != this._mid) {
			return;
		}
        
        let isReady = PlayerMgr.getInstance().getPlayerReadyStatus(this._mid);
        let gameState = GCache.Desk.getRoomStates();
        if (isReady && gameState != GConstants.GameRoomState.STATUS_START && gameState != GConstants.GameRoomState.STATUS_PLAYING) {
            this.prepareNode.active = true;
            if(this.prepareNode.children.length == 0) {
                this.getPreLoaderRes(GJRes.Prefab_GamePrepare.bundle, GJRes.Prefab_GamePrepare.path, Prefab, (node) => {
                    if (this.prepareNode && this.prepareNode.isValid) {
                        let isReady = PlayerMgr.getInstance().getPlayerReadyStatus(this._mid);
                        let gameState = GCache.Desk.getRoomStates();
                        if (isReady && gameState != GConstants.GameRoomState.STATUS_START && gameState != GConstants.GameRoomState.STATUS_PLAYING) {
                            this.prepareNode.addChild(node);
                            this.setUserPreparePos(node);
                        } else {
                            node.destroy();
                            this.prepareNode.active = false;
                        }
                    } 

                })
            }
			this.gameRankNode.active = false;
        } else {
            this.prepareNode.destroyAllChildren();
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
		let statusNode = this.outCardStatusNode.getChildByName("userOutCardStatePrefabCtr");
		if(statusNode){
			statusNode.getComponent(userOutCardStatePrefabCtr).setUid(this.mid);
		}else{
			this.getPreLoaderRes(GJRes.Prefab_PlayerOutCardStatus.bundle, GJRes.Prefab_PlayerOutCardStatus.path, Prefab, (node) => {
				this.outCardStatusNode.destroyAllChildren();
				this.outCardStatusNode.addChild(node);
				node.name = "userOutCardStatePrefabCtr"
				node.getComponent(userOutCardStatePrefabCtr).setUid(this.mid);
				this.setUserPreparePos(node);
			})
		}
	}

	onPlayerRankChange(event, uid, rank, isReconnect = false) {
		let gameState = GCache.Desk.getRoomStates();
		if(gameState != GConstants.GameRoomState.STATUS_PLAYING) {
			return;
		}

		if(this._mid == uid) {
			
			if(rank == undefined || rank <= 0) {
				return;
			}

			if(this.rankNode.children.length > 0) {
				return;
			}

			this.alarmSpineNode.active = false;
		}
	}

    onPlayerCardInfo(event, param) {
        // this.print("剩余牌数变化 uid", this._mid)
        let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(this._mid)
		if (!playerObj) {
			return
		}

		// this.pokerCount.node.parent.active = true;
        // this.print("剩余牌数变化 数量", playerObj.cardCount)
        if (playerObj.cardCount >= 1 && playerObj.cardCount <= 5) {
            let cardCount = Math.max(0, playerObj.cardCount)
            let count = Number(this.pokerCount.string);
            this.pokerCount.string = "";
            this.pokerCount.spriteAtlas = this.pokerCountAtlasList[1];
            // this.pokerCount.string = String(cardCount);
            
            if (count > 5) {
                Tween.stopAllByTarget(this.pokerCount.node);
                tween(this.pokerCount.node)
                    .to(0.3, { scale: new Vec3(1.2, 1.2, 1.2) })
                    .to(0.3, { scale: new Vec3(1, 1, 1) })
                    .union()
                    .repeatForever()
                    .start();
            }
        } else {

            Tween.stopAllByTarget(this.pokerCount.node);
            this.pokerCount.node.scale = new Vec3(1, 1, 1);
            this.pokerCount.spriteAtlas = this.pokerCountAtlasList[0];
        }
		let cardCount = Math.max(0, playerObj.cardCount)
		this.pokerCount.string = String(cardCount);

    }

	/**开发发牌 */
    onGameStartFapai() {
        // this.print("剩余牌数变化 onGameStartFapai", this._mid);
        this.pokerCount.node.parent.active = this._mid != GCache.User.getUserMid();
        this.onPlayerCardInfo(null, null);
		this.hideLadderNodes();
        // this.userPrivate.onGameStartFapai();
    }

    onUpdateLiangPaiData() {
        let liangPaiInfo = RoomMgr.getInstance().getGameData("c_liangPaiInfo");
        this.print("onCheckShowLiangPai liangPaiInfo", liangPaiInfo)
        if (liangPaiInfo) {
            let info = liangPaiInfo[String(this._mid)]
            this.print("onCheckShowLiangPaiinfo", info)
            if (info) {
                if (!Utils.table_isEmpty(info.revelData)) {
                    this.onPlayerShowLiangPai(null, this._mid, info.revelData);
                }
            }
        }
        
    }

    private _liangPaiData: number[] = [];
    onPlayerShowLiangPai(event, uid: number, revelData: number[]) {
        if (this._mid == uid) {
            let map: {[key: number]: boolean} = {};
            this._liangPaiData.forEach((value, index, array) => {
                map[value] = true;
            });

            revelData.forEach((value, index, array) => {
                map[value] = true;
            });
            this._liangPaiData = [];
            for (let key in map) {
                if (map[key]) {
                    this._liangPaiData.push(Number(key));
                }
            }

            let state = 0;
            if (this._liangPaiData.length == 1 && this._liangPaiData[0] == 0x2a) {
                state = 0;
            } else if (this._liangPaiData.length == 1 && this._liangPaiData[0] == 0x0a) {
                state = 1;
            } else {
                state = 2;
            }
        }
    }

    onGameStart() {
        // this._liangPaiData = [];
		// this.setLadderNodeShow(false);
        // this.userPrivate.onGameStart();
		this.pokerCount.node.parent.getComponent(Sprite).grayscale = false;
    }

	onGameOver() {
		// this.rankNode.destroyAllChildren();
		// this.setLadderNodeShow(true);
		// this.alarmSpineNode.active = false;
        this.robotHeadNode.active = false;
        this.pokerCount.node.parent.active = false;
		this.pokerCount.node.parent.getComponent(Sprite).grayscale = true;
        // this._liangPaiData = [];
        // this.userPrivate.onGameOver();
		this.onClearOperation(null); // 清空玩家的出牌状态
	}

	reset() {
		this.rankNode.destroyAllChildren();
		this.onClearOperation(null); // 清空玩家的出牌状态
		this.alarmSpineNode.active = false;
			
		let comp
		comp =this.userStateNode.getComponent("userStateNodeCtr")
		if(comp) {
			comp.reset();
		}
        
	}

	onDingZhuang(event, data) {
		// let localSeatId = PlayerMgr.getInstance().getLocalSeatId(data.lastCallSeatId)
		console.log("操作---定庄", data,this._seatid, this._mid)
		if(data.lastCallSeatId == this._seatid){
			this.callTypeNode.active = true;
            if(this.callTypeNode.children.length == 0) {
                this.getPreLoaderRes(GJRes.Prefab_GameCallType.bundle, GJRes.Prefab_GameCallType.path, Prefab, (node) => {
                    if (this.callTypeNode && this.callTypeNode.isValid) {
						node.getComponent(callTypePrefabCtr)?.setCallType(data.lastCallType);
						this.callTypeNode.addChild(node);
						this.setNodePos(node);
                    } 
                })
            }else{
				if (this.callTypeNode && this.callTypeNode.isValid) {
					this.callTypeNode.children[0].getComponent(callTypePrefabCtr)?.setCallType(data.lastCallType);
				}
			}
		}
	}

	//设置节点位置
	setNodePos(node: any) {
		let pos = v3(GJConstant.playerHeadPos[this._localSeatId]);
        let posClock = v3(GJConstant.clockPos[this._localSeatId]);
		if (this._localSeatId == 1) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		} else if (this._localSeatId == 2) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		} else if (this._localSeatId == 3) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		} else if (this._localSeatId == 0) {
			node.position = new Vec3(posClock.x - pos.x, 250, 0);
		}
	}

	onReceiveGameStart(event, data){
		this.setLadderNodeShow(false);
		// 清除申请定庄的节点
		// this.callTypeNode.active = false;
		// if (this.callTypeNode.children) {
		// 	this.callTypeNode.destroyAllChildren();
		// }
			
		this.reset();

		// 设置庄家icon
		// for(let i = 0; i < data.playerInfo.length; i++){
		// 	let playerInfo = data.playerInfo[i];
		// 	if (this._seatid == playerInfo.seatId && playerInfo.callType != -1) {
		// 		this.callResultNode.getComponent(Sprite).spriteFrame = this.callResultSFlist[playerInfo.callType - 1];
		// 		let pos = GJConstant.callResultPos[this._localSeatId];
		// 		this.callResultNode.position = new Vec3(pos.x, pos.y, pos.z);
		// 		this.callResultNode.active = true;
		// 		break;
		// 	}
		// }
	}

	onReceiveGameOver(event, data){
		this.setLadderNodeShow(true);
		this.alarmSpineNode.active = false;
        this.robotHeadNode.active = false;
		this.callTypeNode.active = false;
		this.callResultNode.active = false;
		this.addSchedulerOnce(1, () => {
			// 结算界面出来后1s后再隐藏排名
		    this.gameRankNode.active = false;
		})
	}

	onReceiveGameRank(event, data){
		console.log("操作----onReceiveGameRank 广播玩家名次", data, this._seatid, this._mid);

		if(data.seatId == this._seatid){
			this.gameRankNode.active = true;
            if(this.gameRankNode.children.length == 0) {
                this.getPreLoaderRes(GJRes.Prefab_GameRank.bundle, GJRes.Prefab_GameRank.path, Prefab, (node) => {
                    if (this.gameRankNode && this.gameRankNode.isValid) {
						node.getComponent(gameRankPrefabCtr)?.setRank(data.rank);
						this.gameRankNode.addChild(node);
						this.setHwNodePos(node, 40);
                    } 
                })
            }else{
				if (this.gameRankNode && this.gameRankNode.isValid) {
					this.gameRankNode.children[0].getComponent(gameRankPrefabCtr)?.setRank(data.rank);
				}
			}
		}
	}

	onPlayerOutCard(event, data){
		if (data.preSeatId == this._seatid && data.cardType >= 8 && data.cardType <= 11) {
			if(this.outCardTypeNode.children.length == 0) {
				this.getPreLoaderRes(GJRes.Prefab_CardType.bundle, GJRes.Prefab_CardType.path, Prefab, (node) => {
					this.outCardTypeNode.destroyAllChildren();
					this.outCardTypeNode.addChild(node);
					node.getComponent(cardTypePrefabCtr)?.setCardType(data.cardType);
					this.setHwNodePos(node);
				})
			}else{
				if (this.outCardTypeNode && this.outCardTypeNode.isValid) {
					this.outCardTypeNode.children[0].getComponent(cardTypePrefabCtr)?.setCardType(data.cardType);
				}
			}
			this.outCardTypeNode.active = true;
		}else{
			this.hideOutCardTypeNode()
		}
	}
	/**隐藏牌型tip提示 */
	hideOutCardTypeNode(){
		this.outCardTypeNode.active = false;
	}

	/**
	 * 清空上一轮的出牌状态
	 * @param event 
	 */
	onClearOperation(event,delay:number = 0){
		let node = this.outCardStatusNode.getChildByName("userOutCardStatePrefabCtr");
		if(node){
			node.getComponent(userOutCardStatePrefabCtr).onOperationClear(event,this.mid, delay);
		}
	}

	/**
	 * 更新玩家的出牌状态
	 * @param status 
	 */
	onStatusChange(status){
		console.log("操作---------上家点击了不出", this.mid,this._seatid, this._localSeatId)
		// let node = this.outCardStatusNode.getChildByName("userOutCardStatePrefabCtr");
		// if(node){
		// 	node.getComponent(userOutCardStatePrefabCtr).onStatusChange(null,this.mid,status);
		// }
	}

	//设置位置
	setHwNodePos(node: any, offset = 0) {
		let pos = v3(GJConstant.playerHeadPos[this._localSeatId]);
        let posClock = v3(GJConstant.clockPos[this._localSeatId]);
		if (this._localSeatId == 1) {
			node.position = new Vec3(posClock.x - pos.x, -40 + offset, 0);
		} else if (this._localSeatId == 2) {
			node.position = new Vec3(posClock.x - pos.x, -60, 0);
		} else if (this._localSeatId == 3) {
			node.position = new Vec3(posClock.x - pos.x, -40 + offset, 0);
		} else if (this._localSeatId == 0) {
			node.position = new Vec3(posClock.x - pos.x, 230, 0);
		}
	}

	// 重连后设置庄家icon
	onReconnectUserCallTypeResult(event, data){
		if (this._seatid == data.seatId) {
			this.callResultNode.getComponent(Sprite).spriteFrame = this.callResultSFlist[data.callType - 1];
			let pos = GJConstant.callResultPos[this._localSeatId];
			this.callResultNode.position = new Vec3(pos.x, pos.y, pos.z);
			this.callResultNode.active = true;
		}
	}

}

