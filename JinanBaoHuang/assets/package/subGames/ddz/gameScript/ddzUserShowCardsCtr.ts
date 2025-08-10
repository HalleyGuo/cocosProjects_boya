
import { Layers, Node, Sprite, SpriteAtlas, UITransform, _decorator, v3 } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';
import { PokerHelper } from './common/PokerHelper';
const { ccclass, property } = _decorator;

/**
 * Name = ddzUserShowCardsCtr
 * URL = db://assets/package/subGame/ddz/gameScript/ddzUserShowCardsCtr.ts
 * Time = Tue Jul 19 2022 14:18:26 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('ddzUserShowCardsCtr')
export class ddzUserShowCardsCtr extends BaseComponent {

	//上方玩家信息节点
	@property(Node)
	cardLayout: Node = null!;

    //小牌资源
    _smallCardRes = null;

	_seatId = 0;


    onLoad() {
    };
    /** 初始化模块事件 */
    protected onInitModuleEvent() {
        //重置手牌
        this.addModelListener(DDZEvent.GAME_PLAYER_SHOW_CARDS, this.onShowCards);
        //开始发牌
        this.addModelListener(DDZEvent.GAME_PLAYER_OUT_CARDS, this.onPlayerOutCards);
		this.addModelListener(DDZEvent.GAME_DO_OVER, this.onGameOver)

    }
	
	setSeat(seatId) {
		this._seatId = seatId;

        if(this._seatId == 0) {
            this.cardLayout.active = false;
        }
        if(this._seatId == 1) {
            this.cardLayout.getComponent(UITransform).anchorX = 1;
            this.getComponent(UITransform).anchorX = 1;
            this.node.position = v3(49.347, 124.997, 1);
        }
    }

    //销毁
    onDestroy() {

    };

    showCardList(cardsMap) {
        cardsMap = PokerHelper.SortCardsNew(cardsMap);

        this.cardLayout.destroyAllChildren();

        this.getSmallCardsRes((res) => {
            cardsMap.forEach(card => {
                let localMap = PokerHelper.key2Local(card);
                let node = new Node();
                node.layer = Layers.Enum.UI_2D;
                let newSprite = node.addComponent(Sprite);
                let value = localMap[1];
                if(value > 13 && value < 16) {
                    value -= 13;
                }
                if(value > 15) {
                    value -= 15;
                }
                let sfName = Utils.string_format("card_{0}_{1}", localMap[0] + 1, value)
                newSprite.spriteFrame = res.spriteFrames[sfName];
                node.parent = this.cardLayout;
            })
        })
    }

    getSmallCardsRes(callFunc) {
        if(this._smallCardRes) {
            callFunc(this._smallCardRes);
        }
        else {
			this.getPreLoaderRes(DDZRes.Atlas_Game_Card_Small.bundle, DDZRes.Atlas_Game_Card_Small.path, SpriteAtlas, (res) => {
				this._smallCardRes = res;
                callFunc(this._smallCardRes);
			})
        }
    }

    onShowCards(event, userId) {
        let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(userId);
        if(seatId == this._seatId && seatId != 0) {
            let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(userId);
            if(playerInfo && playerInfo.cards) {
                this.showCardList(playerInfo.cards);
            }
        }
    }
    onPlayerOutCards(event, resp) {
        if(resp.userId > 0) {
            let seatId = PlayerMgr.getInstance().getLocalSeatIdByUid(resp.userId);
            if(seatId == this._seatId && this._seatId != 0) {
                let playerInfo = PlayerMgr.getInstance().findPlayerWithUserId(resp.userId);
                if(playerInfo && playerInfo.isShowCard) {
                    let cards = playerInfo.cards;
                    if(playerInfo.cards) {
                        this.showCardList(cards);
                    }
                }
            }
        }
    }

    onGameOver(event) {
        this.cardLayout.destroyAllChildren();
    }
}

