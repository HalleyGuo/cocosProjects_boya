import { Node, Prefab, Sprite, Vec3, _decorator, color, instantiate, tween, v3 } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
import { eqsCardPrefabCtr } from './eqsCardPrefabCtr';
const { ccclass, property } = _decorator;
@ccclass('dealCardsPrefabCtr')
export class dealCardsPrefabCtr extends BaseComponent {
    
    _cardNum = 0;
    _lastCard = 0;
    _callback = null;
    _isReconnect = false;

	@property(Node)
	cardBkgNode: Node = null!;

    onInitModuleEvent() {
		//初始化牌桌
		this.addModelListener(GJEvent.GAME_INIT_DESK, this.clearDesk);
    }

    start() {
        if(this._isReconnect) {
            this.node.position = v3(-80, 0, 0);

            this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab, (res) => {
                let lastCardNode = instantiate(res);
                lastCardNode.getComponent(eqsCardPrefabCtr).init(this._lastCard, GJConstant.EqsCardShowType.OUT_CARD);
                this.node.addChild(lastCardNode)
                lastCardNode.position = v3(0, 190, 0);
                lastCardNode.setSiblingIndex(0);
            })

            return;
        }
        this.playAnim();
    }

    setData(cardNum: number, lastCard: number = 0, callback, isReconnect = false) {
        this._cardNum = Utils.number_valueOf(cardNum);
        this._lastCard = Utils.number_valueOf(lastCard);
        this._callback = callback;
        this._isReconnect = isReconnect;
    }

    playAnim() {
        let pos = [];
        for(let index = 0; index < 3; ++index) {
            if(index ==0) {
                pos[index] = v3(0, -280, 0).add(GJConstant.outPutCardPos[index]);
            }
            else {
                pos[index] = GJConstant.outPutCardPos[index];
            }
        }

        this.node.parent.setSiblingIndex(10);

        // 分发间隔
        let timeDist = 0.07;
        let moveTime = 0.15;

        // 播放发牌音效
        EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Deal_Card);

        let playerNum = GJConstant.GjPlayerMaxNum;
        // 6个人，每人分发牌
        for(let index = 0; index < playerNum; ++index) {
            for(let cardIndex = 0; cardIndex < this._cardNum; ++cardIndex) {
                // 
                let cardNode = instantiate(this.cardBkgNode);
                cardNode.active = true;
                cardNode.parent = this.node;

                cardNode.eulerAngles = v3(0, 0, 90);
                if(index == 0) {
                    cardNode.position = v3(0, -110, 0).add(cardNode.position);
                    cardNode.active = false;

                    cardNode.eulerAngles = v3(0, 0, 0);
                }
                let toPos = pos[index];
                tween(cardNode)
                .call(() => {
                })
                .delay(timeDist * cardIndex)
                .call(() => {
                    cardNode.active = true;
                    cardNode.setSiblingIndex(this._cardNum * playerNum - 1);
                    // if(index == 0 && cardIndex % 5 == 0) {
                    // }
                })
                .to(moveTime, {position: toPos}, {
                    onUpdate: (target: Vec3, ratio: number) => {        // onUpdate 接受当前缓动的进度
                        cardNode.getComponent(Sprite).color = color(255, 255, 255, (1 - ratio * 0.7) * 255)
                },})
                .removeSelf()
                .start()
            }
        }

        tween(this.node)
        .delay(this._cardNum * timeDist + moveTime)
        // .removeSelf()
        .call(() => {
            this._callback && this._callback();

            this.getPreLoaderRes(GJRes.Prefab_GamePoker.bundle, GJRes.Prefab_GamePoker.path, Prefab, (res) => {
                let lastCardNode = instantiate(res);
                lastCardNode.getComponent(eqsCardPrefabCtr).init(this._lastCard, GJConstant.EqsCardShowType.OUT_CARD);
                this.node.addChild(lastCardNode)
                lastCardNode.position = v3(0, 190, 0);
                lastCardNode.setSiblingIndex(0);

                tween(lastCardNode)
                .to(0.2, {scale: v3(1.2, 1.2, 1.2)})
                .to(0.2, {scale: v3(1, 1, 1)})
                .start()
            });

            this.node.parent.setSiblingIndex(0);
        })
        .delay(1)
        .by(0.15, {position: v3(-80, 0, 0)})
        // .removeSelf()
        .start()
    }

    clearDesk() {
        this.node.removeFromParent();
    }
}

