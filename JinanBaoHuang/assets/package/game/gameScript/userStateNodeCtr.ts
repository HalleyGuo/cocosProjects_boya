
import { _decorator, isValid, Layers, Layout, Node, Sprite, SpriteFrame, UITransform, v2, v3 } from 'cc';
import { GamePackage } from '../../base/config/GameRes';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { BHConstant } from './common/BHConstant';
import { BHEvent } from './common/BHEvent';

const { ccclass, property, menu } = _decorator;

/**
 * Name = preparePrefabCtr
 * URL = db://assets/package/game/script/preparePrefabCtr.ts
 * Time = Mon May 09 2022 17:32:27 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

const User_State_Img = {
	[BHConstant.USER_STATE_SHOW_TYPE.MEN]: ["statusMen", "statusMenBeat"],
	[BHConstant.USER_STATE_SHOW_TYPE.SHAO]: ["statusShao","statusShaoBeat"],
	[BHConstant.USER_STATE_SHOW_TYPE.POINT]: ["statusPoint"],
	[BHConstant.USER_STATE_SHOW_TYPE.XUAN]: ["statusXuan","statusXuanBeat"],
	[BHConstant.USER_STATE_SHOW_TYPE.LA]: ["statusLuo"],
}

const resPath = "image/room/";

@ccclass('userStateNodeCtr')

//方便编辑器识别的菜单项目
@menu('prefab/game_gj/userStateNodeCtr')
export class userStateNodeCtr extends BaseComponent {
	_stateNodeList: Node[] = [];

	_seatId = 0;

	_init_postion = null; // 记录初始位置

	protected onInitModuleEvent() {
		//玩家退出
		this.addModelListener(BHEvent.GAME_USER_STATE_CHANGE, this.onUserStateChange)
		//显示结算界面
		this.addModelListener(BHEvent.GAME_DO_OVER, this.onGameOver)//显示结算界面
		this.addModelListener(BHEvent.GAME_RECONNECT_SUCCESS, this.onGameOver)
	}
	
	setSeat(seatId) {
		if(this._init_postion == null){
			this._init_postion = this.node.position;
		}
		this._seatId = seatId;
		this.node.position = this._init_postion;
		if(seatId == 0) {
			this.node.getComponent(UITransform).anchorPoint = v2(0, 1);
			this.node.position = v3(227+ 132, -20.8);
			let layoutComp = this.getComponent(Layout);
			layoutComp.type = Layout.Type.HORIZONTAL;
			layoutComp.alignHorizontal = true;
			layoutComp.spacingX = 5.4;
		}
		else if(seatId == 1 || seatId == 2) {
			this.node.position.multiply(v3(-1, 1, 1));
		}
	}

	showState(stateType, isGray) {
		if(!User_State_Img[stateType] || User_State_Img[stateType].length < (isGray ? 2 : 1)) {
			this.print("showState, param error", stateType, isGray);
			return;
		}
		
		let stateNode = null;
		// this._stateNodeList.forEach(node => {
		// 	if(node["stateType"] == stateType) {
		// 		stateNode = node;
		// 	}
		// });
		if(!stateNode) {
			stateNode = new Node();
			stateNode.parent = this.node;
			stateNode.layer = Layers.Enum.UI_2D;
			stateNode["stateType"] = stateType;

			this._stateNodeList.push(stateNode);
		}

		let imgName = User_State_Img[stateType][isGray ? 1 : 0]
		this.getPreLoaderRes(GamePackage.GAME_REMOTE, resPath + imgName + "/spriteFrame", SpriteFrame, (res) => {
			if(isValid(stateNode)) {
				stateNode.addComponent(Sprite).spriteFrame = res;
			}
		})
	}

	onUserStateChange(event, seatId, state, isGray) {
		if(seatId == this._seatId) {
			this.showState(state, isGray);
		}
	}


	onLoad() {

	};

	start() {

	};

	//销毁
	onDestroy() {

	};

	reset() {
		this.node.destroyAllChildren();
		this._stateNodeList = [];
	}

	onGameOver() {
		this.reset();
	}

}

