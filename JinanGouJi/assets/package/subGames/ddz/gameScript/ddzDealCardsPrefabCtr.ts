import { Node, UITransform, _decorator, instantiate, tween, v3, view } from 'cc';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { BaseComponent } from '../../../base/framework/vc/BaseComponent';
import { DDZConstant } from './common/DDZConstant';
import { DDZEvent } from './common/DDZEvent';
import { DDZRes } from './common/DDZRes';
const { ccclass, property } = _decorator;
@ccclass('ddzDealCardsPrefabCtr')
export class ddzDealCardsPrefabCtr extends BaseComponent {
    
    _cardNum = 0;
    _callback = null;

	@property(Node)
	cardBkgNode: Node = null!;

    start() {
        this.playAnim();
    }

    setData(cardNum: number, callback) {
        this._cardNum = cardNum;
        this._callback = callback;
    }

    playAnim() {
        let width = view.getVisibleSize().width;
        let pos = [];
        for(let index = 0; index < 6; ++index) {
            if(index ==0) {
                pos[0] =v3(-width / 2 + 50, -200, 0);
            }
            else {
                pos[index] = DDZConstant.outPutCardPos[index];
            }
        }

        // 分发间隔
        let timeDist = 0.03;
        let moveTime = 0.1;
        
        let trans = this.cardBkgNode.getComponent(UITransform);
        let cardWidth = trans.width
        let count = this._cardNum == 1 ? this._cardNum : (this._cardNum - 1);
        let spacing = (width - 100 - cardWidth)/count;

        let playerNum = DDZConstant.GjPlayerMaxNum;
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
                    let newPos = v3(spacing * cardIndex + 0.5 * cardWidth + toPos.x, toPos.y, toPos.z);

                    tween(cardNode)
                    .call(() => {
                        cardNode.setSiblingIndex((this._cardNum - cardIndex) * playerNum - index - 1);
                    })
                    .delay(timeDist * cardIndex)
                    .call(() => {
                        if(cardIndex % 10 == 0) {
                            // 播放发牌音效
                            EventManager.dispatch(DDZEvent.SYS_PLAY_EFFECT, DDZRes.Audio_Deal_Card);
                        }
                    })
                    .to(moveTime, {position: newPos})
                    .set({scale: v3(0.7, 0.7, 0.7)})
                    .call(() => {
                        cardNode.setSiblingIndex(0);
                    })
                    .start()
                }
                else {
                    tween(cardNode)
                    .call(() => {
                        cardNode.setSiblingIndex((this._cardNum - cardIndex) * playerNum - index - 1);
                    })
                    .delay(timeDist * cardIndex)
                    .to(moveTime, {position: toPos})
                    .call(() => {
                        cardNode.setSiblingIndex(0);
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

