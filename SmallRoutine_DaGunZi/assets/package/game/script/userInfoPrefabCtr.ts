
import { Button, EventTouch, instantiate, Label, Node, Sprite, UITransform, Vec3, _decorator } from 'cc';
import { GCache } from '../../../cache/GCache';
import SpriteFrameLoad from '../../../framework/gui/sprite/SpriteFrameLoad';
import { DelegateComponent } from '../../../framework/layer/DelegateComponent';
import { resLoader } from '../../../framework/loader/ResLoader';
import { Utils } from '../../../framework/Utils';
import { BaseComponent } from '../../../framework/vc/BaseComponent';
import { Player } from '../cache/Player';
import { DGZConstant } from '../common/DGZConstant';
import { DGZEvent } from '../common/DGZEvent';
import { DGZRes } from '../common/DGZRes';
import { DGZTxt } from '../common/DGZTxt';
const { ccclass, property, menu } = _decorator;

/**
 * Name = gameUserInfoPrefabCtr
 * URL = db://assets/resources/game_dgz/gameUserInfoPrefabCtr.ts
 * Time = Mon Apr 25 2022 11:02:37 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('userInfoPrefabCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_dgz/userInfoPrefabCtr')

export class gameUserInfoPrefabCtr extends BaseComponent {
	//性别图片节点
	@property(Node)
	sexNode: Node = null!;
	//头像节点
	@property(Node)
	headNode: Node = null!;
	//用户昵称
	@property(Label)
	userName: Label = null!;
	//用户ID
	@property(Label)
	userID: Label = null!;
	//用户银币
	@property(Label)
	userCoin: Label = null!;
	//用户胜率
	@property(Label)
	userWin: Label = null!;
	//用户段位
	@property(Node)
	userLevel: Node = null!;
	//道具提示节点
	@property(Node)
	itemTip: Node = null!;

	//道具列表
	@property({ tooltip: "道具面板", type: Node })
	propsList: Node = null!;
	//单个道具
	@property({ tooltip: "单个道具", type: Node })
	nodeItemProp: Node = null!;


	//私有属性
	_mid: number = 0;
	//是否是我自己
	_isMySelf: boolean = false;
	//缓存玩家类
	_playerCache: Player = null;

	/**模块事件定义 */
	protected onInitModuleEvent() {
		//用户信息有更新
		this.addModelListener(DGZEvent.USER_UPDATE_INFO, this.updatePlayerInfo)
		//道具信息有更新
		this.addModelListener(DGZEvent.USER_UPDATE_PROPS, this.updatePlayerProps)
	}

	onLoad() {
		let comp = this.node.getComponent(DelegateComponent)
		if (comp) {
			let mid = comp.getParams()
			this.updatePlayer(mid)
		}

		this.updateLevelState();
		this.updateItemState();

	};

	start() {

	};

	//段位展示状态刷新
	updateLevelState() {
		this.userLevel.active = DGZConstant.DgzLevelShowState
	}

	// 道具展示状态刷新
	updateItemState() {
		let state = DGZConstant.DgzItemShowState
		//道具列表暂时隐藏
		this.propsList.active = state;
		//道具暂未上架提示
		this.itemTip.active = !state;
		this.itemTip.getComponent(Label).string = DGZTxt.room_item_tips;
	}

	//更新当前玩家mid
	updatePlayer(mid) {
		if (!mid) {
			return
		}
		let playerObj = GCache.Desk.getPlayerByMID(mid)
		if (!playerObj) {
			return
		}
		this._playerCache = playerObj["Player"]
		this._mid = this._playerCache.mid
		this._isMySelf = this._mid == GCache.User.getUserMid();

		this.updatePlayerInfo();
		this.updatePlayerProps();
	}
	//更新用户信息
	updatePlayerInfo(event = null) {
		//玩家钱币
		this.userCoin.string = Utils.string_matchStr(this._playerCache.money);
		//玩家昵称
		this.userName.string = this._playerCache.nickname;
		//玩家ID
		this.userID.string = "" + this._playerCache.mid;
		//玩家头像与性别
		this.changeSex(this._playerCache.sex, this._playerCache.head);
		let winNum = this._playerCache.winCount;
		let allNum = this._playerCache.loseCount + winNum;
		let winningPprobability = Math.round((winNum / allNum) * 100);
		if (winningPprobability) {
			//玩家胜率和胜场
			this.userWin.string = `${winningPprobability}%(${winNum}胜)`
		}

	}
	//更新道具信息
	updatePlayerProps(event = null) {
		this.propsList.active = true;
		this.propsList.removeAllChildren();

		let poprsData = [];
		for (let key in DGZConstant.PROPS_TYPE_SHOW) {
			if (Object.prototype.hasOwnProperty.call(DGZConstant.PROPS_TYPE_SHOW, key)) {
				key = Utils.number_valueOf(key, -1);
				let type = DGZConstant.PROPS_TYPE_SHOW[key];
				let props = GCache.User.getPropsInfoByType(type)
				if (props) {
					poprsData.push(poprsData);
				}
			}
		}
		if (poprsData.length == 0) {
			return;
		}
		for (let index = 0; index < poprsData.length; index++) {
			let itemData = poprsData[index];
			//有效数量
			let num = GCache.User.getPropsNumInfoByType(itemData["type"]);

			let item = instantiate(this.nodeItemProp);
			this.propsList.addChild(item);

			item["Data"] = itemData;

			let desc = item.getChildByName("desc");
			let icon = item.getChildByName("icon");

			desc.getComponent(Label).string = `x${num}`

			if (this._isMySelf) {
				item.getComponent(Button).interactable = false;
				item.getComponent(Sprite).grayscale = true;
			} else {
				item.getComponent(Button).interactable = true;
				item.getComponent(Sprite).grayscale = false;
			}
		}
	}

	changeSex(value: number, head?) { //修改默认头像和性别
		if (!this._playerCache) {
			return
		}
		let node = this.headNode.getComponent(SpriteFrameLoad);
		let sexNode = this.sexNode.getComponent(SpriteFrameLoad);
		let headArray = this._playerCache.head;
		console.log(headArray, "玩家头像")
		if (value == 2) {
			node.reloadRes(DGZRes.Picture_UserBigHead_girl.bundle, DGZRes.Picture_UserBigHead_girl.path);
			sexNode.reloadRes(DGZRes.Picture_UserSex_girl.bundle, DGZRes.Picture_UserSex_girl.path);
		} else {
			node.reloadRes(DGZRes.Picture_UserBigHead_boy.bundle, DGZRes.Picture_UserBigHead_boy.path);
			sexNode.reloadRes(DGZRes.Picture_UserSex_boy.bundle, DGZRes.Picture_UserSex_boy.path);
		}
		let len = this.userName.getComponent(UITransform).width;
		this.sexNode.position = new Vec3(80 + len / 2, 0, 0);

		if (headArray && headArray != "") {

			let self = this
			resLoader.loadRemote(headArray, { ext: '.jpg' }, (err, imageAsset) => {
				if (!imageAsset) { //资源可能还在加载中
					return
				}
				if (!self.node || !self.node.isValid) {
					return;
				}
				self.headNode.removeAllChildren()
				let spriteFrame = Utils.image_ImageAssetToSpriteFrame(imageAsset)
				if (spriteFrame) {
					this.headNode.getComponent(Sprite).spriteFrame = spriteFrame;
				}

			})
		}
	}


	//点击了关闭
	onClickClose(event: EventTouch) {
		this.node.destroy();
	}
	//道具的点击事件
	onClickProps(event: EventTouch) {
		let node = event.getCurrentTarget();
		if (!node["Data"]) {
			return;
		}
		//此处要发送道具使用
	}
	//销毁
	onDestroy() {

	};

}

