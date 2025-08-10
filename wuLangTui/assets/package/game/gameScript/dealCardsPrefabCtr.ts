import { Node, UITransform, _decorator, instantiate, tween, v3, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { GJConstant } from './common/GJConstant';
import { GJEvent } from './common/GJEvent';
import { GJRes } from './common/GJRes';
const { ccclass, property } = _decorator;
@ccclass('dealCardsPrefabCtr')
export class dealCardsPrefabCtr extends BaseComponent {
    
    _cardNum = 0;
    _callback = null;

	@property(Node)
	cardBkgNode: Node = null!;

    start() {
        this.playAnim();
    }

    setData(cardNum: number, callback) {
        this._cardNum = Utils.number_valueOf(cardNum);
        this._callback = callback;
    }

    playAnim() {
        let width = view.getVisibleSize().width;
        let pos = [];
        
        let trans = this.cardBkgNode.getComponent(UITransform);
        let cardWidth = trans.width * 0.7;
        for(let index = 0; index < 6; ++index) {
            if(index ==0) {
                pos[0] =v3(0, -187, 0);
            }
            else {
                pos[index] = GJConstant.outPutCardPos[index];
            }
        }

        // 分发间隔
        let timeDist = 0.1;
        let moveTime = 0.2;
        let count = this._cardNum == 1 ? this._cardNum : (this._cardNum - 1);
        
        let halfCount = Math.floor((count - 1) / 2) + 1;
        let spacing = (width - 100 - cardWidth)/(halfCount);
        if(spacing >= 85) {
            spacing = 85;
        }

        let playerNum = GJConstant.GjPlayerMaxNum;
        // 6个人，每人分发牌
        for(let index = 0; index < playerNum; ++index) {
            for(let cardIndex = 0; cardIndex < this._cardNum; ++cardIndex) {
                // 
                let cardNode = instantiate(this.cardBkgNode);
                cardNode.active = true;
                cardNode.parent = this.node;
                // cardNode.position = v3(0, 60, 0);
                let toPos = pos[index];
                if(index == 0) {
                    let realIndex = cardIndex;
                    if(realIndex >= halfCount) {
                        realIndex -= halfCount;
                    }
                    let realY = 0;
                    if(cardIndex >= halfCount) {
                        realY = -80;
                    }
                    let newPos = v3(spacing * (-(halfCount) / 2 + realIndex) + toPos.x, toPos.y + realY, toPos.z);

                    tween(cardNode)
                    .call(() => {
                        cardNode.setSiblingIndex(this._cardNum * playerNum - cardIndex * playerNum - index - 1);
                    })
                    .delay(timeDist * cardIndex)
                    .call(() => {
                        if(cardIndex % 10 == 0) {
                            // 播放发牌音效
                            EventManager.dispatch(GJEvent.SYS_PLAY_EFFECT, GJRes.Audio_Deal_Card);
                        }
                    })
                    .to(moveTime, {position: newPos})
                    .set({scale: v3(0.7, 0.7, 0.7)})
                    .call(() => {
                        cardNode.setSiblingIndex(cardIndex * playerNum + index);
                    })
                    .start()
                }
                else {
                    tween(cardNode)
                    .call(() => {
                        cardNode.setSiblingIndex(this._cardNum * playerNum - cardIndex * playerNum - index - 1);
                    })
                    .delay(timeDist * cardIndex)
                    .to(moveTime, {position: toPos})
                    .call(() => {
                        cardNode.setSiblingIndex(cardIndex * playerNum + index);
                    })
                    .start()
                }
            }
        }

        tween(this.node)
        .delay(this._cardNum * timeDist + moveTime)
        .removeSelf()
        .call(this._callback)
        .start()
    }
}

