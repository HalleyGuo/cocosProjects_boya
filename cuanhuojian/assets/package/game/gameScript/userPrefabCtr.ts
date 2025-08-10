
import { _decorator, Animation, AnimationClip, instantiate, Label, Node, Prefab, sp, Sprite, SpriteAtlas, SpriteFrame, Tween, tween, UITransform, v3, Vec3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { AppEvent } from '../../base/config/AppEvent';
import { GConstants } from '../../base/config/GameConstant';
import { GamePackage, GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { EventManager } from '../../base/framework/manager/EventManager';
import { SpineAniUtils } from '../../base/framework/manager/SpineAniUtils';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { SpriteLabel } from '../../base/framework/vc/SpriteLabel';
import { PrivateChatVoiceCtr } from '../../base/module/PrivateChatVoiceCtr';
import { PlayerMgr } from './cache/PlayerMgr';
import { RoomMgr } from './cache/RoomMgr';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJPokerhHelper } from './common/GJPokerhHelper';
import { GJRes, GJUIID } from './common/GJRes';
import { GJTxt } from './common/GJTxt';
import { Common } from './common/idl/Common';
import { userOptTipsCtr } from './userOptTipsCtr';
import { userPrivatePrefabCtr } from './userPrivatePrefabCtr';
import { cardPrefabCtr } from './cardPrefabCtr';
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

	//天梯节点
	@property(Node)
	nodeLadder: Node = null!;
	//边框精灵
	@property(Sprite)
	frameSprite: Sprite = null!;
	//边框精灵图片列表
	@property([SpriteFrame])
	frameSFList: SpriteFrame[] = [];

	//旗帜精灵
	@property(Sprite)
	flagSprite: Sprite = null!;
	//旗帜精灵图片列表
	@property([SpriteFrame])
	flagSFList: SpriteFrame[] = [];

    @property(SpriteLabel)
    pokerCount: SpriteLabel = null!;
    @property([SpriteAtlas])
    pokerCountAtlasList: SpriteAtlas[] = [];
	// _numNodePosConf = {};

    @property(Node)
    pangGuanNode: Node = null!;
    @property(Node)
    teammateNode: Node = null!;
	//立棍精灵
	@property(Sprite)
	liGunSprite: Sprite = null!;
	//立棍精灵图片列表
	@property([SpriteFrame])
	liGunSFList: SpriteFrame[] = [];

    //手牌节点
	@property(Node)
	cardNode: Node = null!;

    //牌
	@property({ tooltip: "牌", type: Prefab })
	cardPrefab: Prefab = null!;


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
		//刷新玩家操作提示位置
		this.addModelListener(GJEvent.GAME_UPDATE_OPT_TIP_POS, this.updateOptTipsPos);
		//收到玩家排名变化
		this.addModelListener(GJEvent.PLAYER_RANK_CHANGE, this.onPlayerRankChange);
		// //有人出牌
		// this.addModelListener(GJEvent.GAME_PLAYER_OUT_CARDS, this.playerOutCard);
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
		// 旁观
        this.addModelListener(GJEvent.GAME_PLAYER_PANGGUAN, this.onPlayerPangGuan);
		// 立棍状态变化
        this.addModelListener(GJEvent.GAME_PLAYER_LIGUN_STATUS, this.onPlayerLiGunStatus);
        // 明牌
        this.addModelListener(GJEvent.GAME_PLAYER_MINGPAI, this.onPlayerMingPai);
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
		this.optTipsNode.active = true;
        this.pokerCount.node.parent.active = false;

		this.updateShowPlayCardStatus();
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
		let seatId = PlayerMgr.getInstance().getLocalSeatId(playerObj.seatId);
		if (this._seatid != seatId || (this._mid != mid)) {
            this.clearPrepareNode();
            this._mid = this._playerCache.userId
			this._seatid = seatId;
			this.updateUserPos() 
		} else {
            this._mid = this._playerCache.userId
			this._seatid = seatId;
            
            if (this._seatid == 0) {
                this.updatePlayerInfo(this.selfBgNode);
            } else {
                this.updatePlayerInfo(this.normalBgNode);
            }
        }

		this.teammateNode.active = this._seatid == 2;
        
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

        this.onUpdateLiangPaiData();
        this.updateMingPai();
		
		// if(playerObj.dianStat == GJConstant.PlayDianStat.SUCC) {
		// 	EventManager.dispatch(GJEvent.GAME_USER_STATE_CHANGE, PlayerMgr.getInstance().getLocalSeatIdByUid(playerObj.userId), GJConstant.USER_STATE_SHOW_TYPE.POINT, false);
		// }

		// if(playerObj.xuanStat == GJConstant.PlayXuanStat.OPEN ||
		// 	playerObj.xuanStat == GJConstant.PlayXuanStat.SECRET
		// ) {
		// 	EventManager.dispatch(GJEvent.GAME_USER_STATE_CHANGE, PlayerMgr.getInstance().getLocalSeatIdByUid(playerObj.userId), GJConstant.USER_STATE_SHOW_TYPE.XUAN, false);
		// }
		// else if(playerObj.xuanStat == GJConstant.PlayXuanStat.OPEN_FAIL ||
		// 	playerObj.xuanStat == GJConstant.PlayXuanStat.SECRET_FAIL
		// ) {
		// 	EventManager.dispatch(GJEvent.GAME_USER_STATE_CHANGE, PlayerMgr.getInstance().getLocalSeatIdByUid(playerObj.userId), GJConstant.USER_STATE_SHOW_TYPE.XUAN, true);
		// }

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
			nick: playerObj.gameUserInfo.nickName,
			icon: playerObj.gameUserInfo.avatar_b,
			sex: playerObj.gameUserInfo.sex,
		});
	}


	//更新玩家位置
	updateUserPos() {
		let pos = GJConstant.playerHeadPos[this._seatid];
		this.node.position = pos;
		switch (this._seatid) {
			case 0:
                this.pokerCount.node.parent.active = false;
				this.selfBgNode.active = true;
				this.normalBgNode.active = false;
                this.liGunSprite.node.getComponent(UITransform).anchorX = 0;
                this.liGunSprite.node.position = new Vec3(65, 37, 0);
				this.updatePlayerInfo(this.selfBgNode);
				break;
			case 1:
                this.pokerCount.node.parent.position = new Vec3(16, 83, 0);
                this.normalBgNode.active = true;
                this.liGunSprite.node.getComponent(UITransform).anchorX = 1;
                this.liGunSprite.node.position = new Vec3(-29, 83, 0);
				this.updatePlayerInfo(this.normalBgNode);
				break;
			case 2:
                this.pokerCount.node.parent.position = new Vec3(98, 34, 0);
				this.normalBgNode.active = true;
				this.liGunSprite.node.getComponent(UITransform).anchorX = 0;
				this.liGunSprite.node.position = new Vec3(60, -14, 0);
				this.cardNode.position = new Vec3(80, -70, 0);
				this.updatePlayerInfo(this.normalBgNode);
				break;
			case 3:
                this.pokerCount.node.parent.position = new Vec3(-16, 83, 0);
                this.liGunSprite.node.getComponent(UITransform).anchorX = 0;
                this.liGunSprite.node.position = new Vec3(29, 83, 0);
                this.normalBgNode.active = true;
				this.updatePlayerInfo(this.normalBgNode);
				break;
		}

		this.frameSprite.spriteFrame = this.frameSFList[this._seatid % 2];
		this.flagSprite.spriteFrame = this.flagSFList[this._seatid % 2];

		this.updateOptTipsPos();

		this.updateHead()

		this.setUserPreparePos(this.rankNode);

		this.updateUserLadder();
			
		let comp
		comp =this.userStateNode.getComponent("userStateNodeCtr")
		if(comp) {
			comp.reset();
			comp.setSeat(this._seatid);
		}

		if(this._seatid == 3) {
			this.alarmSpineNode.position = v3(-26, -29);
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

        // this.broadcastMasterInfo(null);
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
        
        let pos = GJConstant.playerHeadPos[this._seatid];
        let posClock = GJConstant.clockPos[this._seatid];
		if (this._seatid == 1) {
			this.nodeLadder.position = new Vec3(posClock.x - pos.x - 40, posClock.y - pos.y - 50, 0);
		}
		else if (this._seatid == 2) {
			this.nodeLadder.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y - 50, 0);
		}
		else if (this._seatid == 3) {
			this.nodeLadder.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y - 50, 0);
		}
		else if (this._seatid == 0) {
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
		if (!data || data["seatid"] != this._seatid) {
			return
		}
		this.getPreLoaderRes(GJRes.Prefab_GameChatBubble.bundle, GJRes.Prefab_GameChatBubble.path, Prefab, (node) => {
			let chatIndex = this.chatBubbleNode.children.length;
			data.chatIndex = chatIndex;
			this.chatBubbleNode.addChild(node);
			let comp = node.getComponent("chatBubblePrefabCtr")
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
		if(palyer){
			let data = {
				uid: palyer.userId,
				posID: palyer.seatId,
			}
			EventManager.dispatch(GJEvent.GAME_OPEN_POPUP, GJUIID.GameUserInfoPrefab, data)
		}
	}

	//设置玩家准备手势位置
	setUserPreparePos(node: any) {
		let pos = GJConstant.playerHeadPos[this._seatid];
        let posClock = GJConstant.clockPos[this._seatid];
		if (this._seatid == 1) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._seatid == 2) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._seatid == 3) {
			node.position = new Vec3(posClock.x - pos.x, posClock.y - pos.y, 0);
		}
		else if (this._seatid == 0) {
			node.position = new Vec3(posClock.x - pos.x, 250, 0);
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
        this.userPrivate.updatePrepare(event, mid)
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
		this.getPreLoaderRes(GJRes.Prefab_PlayerOutCardStatus.bundle, GJRes.Prefab_PlayerOutCardStatus.path, Prefab, (node) => {
			this.outCardStatusNode.removeAllChildren();

			this.outCardStatusNode.addChild(node);
			node.getComponent("userOutCardStatePrefabCtr").setUid(this.mid);
			this.setUserPreparePos(node);
		})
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

			// let rankAnimName = [
			// 	"touke",
			// 	"erke",
			// 	"sanke",
			// 	"sike",
			// 	"erluo",
			// 	"daluo",
			// ]

			// let resConf = GJRes.Spine_RankAnim
			// let cb = (err, data) => {
			// 	if (!err){
			// 		let rankAnim = SpineAniUtils.createSpineNode(this.rankNode, data, "animation")
			// 		rankAnim.position = v3(0, -30, 0)
			// 	}
			// }
			// SpineAniUtils.loadSkeleDataInBundle(resConf.bundle, resConf.path + rankAnimName[rank - 1], this, null, cb)

			// let strConfig = [
			// 	"头科",
			// 	"二科",
			// 	"三科",
			// 	"四科",
			// 	"二落",
			// 	"大落",
			// ]
			// this.onChatBubble(null, {
			// 	seatid: PlayerMgr.getInstance().getLocalSeatIdByUid(uid),
			// 	msg: strConfig[rank - 1],
			// 	index: -1
			// });

			// 播放音效
			// let sexStr = 'M';
			// let player = PlayerMgr.getInstance().findPlayerWithUserId(uid);
			// if(player && player.gameUserInfo && player.gameUserInfo.sex == 2) {
			// 	sexStr = "W";
			// }
			// EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes["Audio_La_" + rank + sexStr]);
		}
	}
	// //有人出牌
	// playerOutCard(event, param: Common.PlayInfo) {
		
	// 	let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(param.uid);
	// 	if(this._seatid != seatId) {
	// 		return;
	// 	}
		
	// 	if(param.cards.length >= GJConstant.GJOutCardShowNum) {
	// 		this.getPreLoaderRes(GJRes.Prefab_HeadCardNum.bundle, GJRes.Prefab_HeadCardNum.path, Prefab, (res) => {
	// 			res.parent = this.node;
	// 			res.position = this._numNodePosConf[seatId];

	// 			res.getComponent("headCardNumPrefabCtr").setInfo(param.cards.length);

	// 			tween(res)
	// 			.delay(2)
	// 			.removeSelf()
	// 			.start()
	// 		})
	// 	}

	// 	let user = PlayerMgr.getInstance().findPlayerWithUserId(param.uid)
	// 	let leftNum = user.leftCards.length;
	// 	if(leftNum == 0) {
	// 		leftNum = user.cardCount;
	// 	}
	// 	let preNum = leftNum + param.cards.length;

	// 	// 小于10张，显示动画
	// 	if(leftNum < 10 && preNum >= 10) {
	// 		let PokerLessConfig = [
	// 			v3(50, 65, 0),
	// 			v3(-50, -65, 0),
	// 			v3(-50, -65, 0),
	// 			v3(-50, -65, 0),
	// 			v3(50, -65, 0),
	// 			v3(50, -65, 0),
	// 		]
	// 		this.getPreLoaderRes(GJRes.Picture_HeadCardLessThan10.bundle, GJRes.Picture_HeadCardLessThan10.path, SpriteFrame, (res) => {
	// 			let node = new Node();
	// 			node.layer = Layers.Enum.UI_2D;
	// 			node.addComponent(Sprite).spriteFrame = res;
	// 			node.parent = this.node;
	// 			node.position = PokerLessConfig[seatId];

	// 			tween(node)
	// 			.delay(2)
	// 			.call(() => {
	// 				this.alarmSpineNode.active = true;
	// 			})
	// 			.removeSelf()
	// 			.start()
	// 		});
	// 	}
	// }
    onPlayerCardInfo(event, param) {
        // this.print("剩余牌数变化 uid", this._mid)
        let playerObj = PlayerMgr.getInstance().findPlayerWithUserId(this._mid)
		if (!playerObj) {
			return
		}

        // this.print("剩余牌数变化 数量", playerObj.cardCount)
        if (playerObj.cardCount >= 1 && playerObj.cardCount <= 5) {
            let cardCount = Math.max(0, playerObj.cardCount)
            let count = Number(this.pokerCount.string);
            this.pokerCount.string = "";
            this.pokerCount.spriteAtlas = this.pokerCountAtlasList[1];
            this.pokerCount.string = String(cardCount);
            
            if (count > 5) {
                Tween.stopAllByTarget(this.pokerCount.node);
                tween(this.pokerCount.node)
                    .to(0.3, { scale: new Vec3(1.2, 1.2, 1.2) })
                    .to(0.3, { scale: new Vec3(1, 1, 1) })
                    .union()
                    .repeatForever()
                    .start();
            }

			if(playerObj.cardCount <= 2 && param && param.userId == this._mid) {
				// 播放音效
				let sexStr = "M";
				if(playerObj && playerObj.gameUserInfo && playerObj.gameUserInfo.sex == 2) {
					sexStr = "W";
				}
				let audioEffect = Utils.string_format(GJRes.Audio_Card_Left2.path, sexStr);
				if(playerObj.cardCount == 1) {
					audioEffect = Utils.string_format(GJRes.Audio_Card_Left1.path, sexStr);
				}
				let res = {
					bundle: GamePackage.GAME_REMOTE,
					path: audioEffect
				}
				EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, res);
			}
        } else {
            let cardCount = Math.max(0, playerObj.cardCount)

            Tween.stopAllByTarget(this.pokerCount.node);
            this.pokerCount.node.scale = new Vec3(1, 1, 1);
            this.pokerCount.spriteAtlas = this.pokerCountAtlasList[0];
            this.pokerCount.string = String(cardCount);
        }

        this.updateMingPai();
    }

	/**开发发牌 */
    onGameStartFapai() {
        // this.print("剩余牌数变化 onGameStartFapai", this._mid);
        this.pokerCount.node.parent.active = this._mid != GCache.User.getUserMid();
        this.onPlayerCardInfo(null, null);
		this.hideLadderNodes();
        this.userPrivate.onGameStartFapai();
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
        this._liangPaiData = [];
		this.setLadderNodeShow(false);
        this.userPrivate.onGameStart();
		this.pangGuanNode.active = false;
		this.pokerCount.node.parent.getComponent(Sprite).grayscale = false;
		this.liGunSprite.spriteFrame = null;
        this.cardNode.destroyAllChildren();
    }

	onGameOver() {
		this.rankNode.removeAllChildren();
		this.setLadderNodeShow(true);
		this.alarmSpineNode.active = false;
        this.robotHeadNode.active = false;
        this.pokerCount.node.parent.active = false;
        this._liangPaiData = [];
        this.userPrivate.onGameOver();
		this.pangGuanNode.active = false;
		this.pokerCount.node.parent.getComponent(Sprite).grayscale = true;
		this.liGunSprite.spriteFrame = null;
        this.cardNode.destroyAllChildren();
	}

	reset() {
		this.rankNode.removeAllChildren();

		this.alarmSpineNode.active = false;
			
		let comp
		comp =this.userStateNode.getComponent("userStateNodeCtr")
		if(comp) {
			comp.reset();
		}
        
	}

	onPlayerPangGuan(event, param) {
		if(param.userId == this._mid) {
			this.pangGuanNode.active = true;
			this.pokerCount.node.parent.getComponent(Sprite).grayscale = true;
		}
	}

	onPlayerLiGunStatus(event, param) {
		if(param.userId == this._mid) {
			let statusIndex = -1;
			if(param.stage == 1) {
				statusIndex = 0;
			}
			else if(param.stage == 3) {
				statusIndex = 1;
			}

			this.liGunSprite.spriteFrame = this.liGunSFList[statusIndex];
		}
	}

    onPlayerMingPai(event, param) {
        if(param.userId == this._mid) {
            this.updateMingPai();
		}
    }

    private updateMingPai() {
        if (this._mid != GCache.User.getUserMid()) {
            this.cardNode.destroyAllChildren();
            let player = PlayerMgr.getInstance().findPlayerWithUserId(this._mid)
            if (player && player.isShowCard && player.cards) {
                let scale = 0.22;
                player.cards.forEach((value, index, array) => {
                    let cardMap = GJPokerhHelper.key2Local(value)
                    let card = instantiate(this.cardPrefab);
                    card.scale = v3(scale, scale, scale);
                    card.getComponent(cardPrefabCtr).cardMap = cardMap;
                    this.cardNode.addChild(card);

                    let offset = this._seatid == 1 ? (-(7-1) * 18) : 0;
                    if (index >= 7) {
                        card.setPosition(v3((index-7) * 18 + offset, -30, 0))
                    } else {
                        card.setPosition(v3(index * 18 + offset, 0, 0))
                    }
                });
            }
        }
    }
}

