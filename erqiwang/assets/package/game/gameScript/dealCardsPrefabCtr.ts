import { Node, UITransform, _decorator, instantiate, tween, v3, view } from 'cc';
import { Utils } from '../../../utils/Utils';
import { EventManager } from '../../base/framework/manager/EventManager';
import { BaseComponent } from '../../base/framework/vc/BaseComponent';
import { DGZConstant } from './common/DGZConstant';
import { DGZEvent } from './common/DGZEvent';
import { DGZRes } from './common/DGZRes';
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
        let VisibleWidth = view.getVisibleSize().width;
        let widthBoarder = (VisibleWidth >= 1440) ? 57 : 20;
        let width = VisibleWidth - widthBoarder * 2;
        let pos = [];
        for(let index = 0; index < 3; ++index) {
            if(index ==0) {
                pos[0] =v3(-width / 2, -200, 0);
            }
            else {
                pos[index] = DGZConstant.outPutCardPos[index];
            }
        }

        // 分发间隔
        let timeDist = 0.05;
        let moveTime = 0.17;
        
        let trans = this.cardBkgNode.getComponent(UITransform);
        let cardWidth = trans.width
        let count = this._cardNum == 1 ? this._cardNum : (this._cardNum - 1);
        let spacing = (width - cardWidth)/count;

        let playerNum = DGZConstant.DgzPlayerMaxNum;

        // 播放发牌音效
        EventManager.dispatch(DGZEvent.SYS_PLAY_EFFECT, DGZRes.Audio_Deal_Card);
        
        // 3个人，每人分发牌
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

