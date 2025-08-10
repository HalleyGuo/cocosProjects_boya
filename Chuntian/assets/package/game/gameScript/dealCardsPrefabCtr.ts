import { Node, UITransform, _decorator, instantiate, tween, v3, view } from 'cc';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { PlayerMgr } from './cache/PlayerMgr';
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
        this._cardNum = cardNum;
        this._callback = callback;
    }

    playAnim() {
        let width = view.getVisibleSize().width;

        // 分发间隔
        let timeDist = 0.03;
        let moveTime = 0.1;
        
        let trans = this.cardBkgNode.getComponent(UITransform);
        let spacing = 60;
        let pos = [];
        for(let index = 0; index < 6; ++index) {
            if(index ==0) {
                pos[0] =v3(-spacing * 4.5, -200, 0);
            }
            else {
                pos[index] = GJConstant.outPutCardPos[index];
            }
        }

        // 5个人，每人分发牌
        for(let index = 0; index < 5; ++index) {
            let seatId = PlayerMgr.getInstance().getServerSeatId(index);
            let playerInfo = PlayerMgr.getInstance().findPlayerWithSeatId(seatId);
            if(!playerInfo || playerInfo.isObseverUser == 1) {
                continue;
            }
            for(let cardIndex = 0; cardIndex < this._cardNum; ++cardIndex) {
                // 
                let cardNode = instantiate(this.cardBkgNode);
                cardNode.active = true;
                cardNode.parent = this.node;
                // cardNode.position = v3(0, 60, 0);
                let toPos = pos[index];
                if(index == 0) {
                    let newPos = v3(spacing * cardIndex + toPos.x, toPos.y, toPos.z);

                    tween(cardNode)
                    .call(() => {
                        cardNode.setSiblingIndex((this._cardNum - cardIndex) * 6 - index - 1);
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
                        cardNode.setSiblingIndex(0);
                    })
                    .start()
                }
                else {
                    tween(cardNode)
                    .call(() => {
                        cardNode.setSiblingIndex((this._cardNum - cardIndex) * 6 - index - 1);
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

