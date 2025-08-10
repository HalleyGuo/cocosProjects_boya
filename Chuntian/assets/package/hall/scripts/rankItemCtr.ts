import { Label, Node, Sprite, _decorator } from 'cc';
import { Utils } from '../../../utils/Utils';
import { GCache } from '../../base/cache/GCache';
import { GConstants } from '../../base/config/GameConstant';
import { GameRes } from '../../base/config/GameRes';
import SpriteLoad from '../../base/framework/gui/sprite/SpriteLoad';
import { TableCell } from '../../base/framework/gui/tableView/TableCell';
const { ccclass, property } = _decorator;
/**
 *  活动item
 */
@ccclass('rankItemCtr')
export class rankItemCtr extends TableCell {

    @property(Node)
    activeBg: Node = null;

    @property(Node)
    rank: Node = null;
    
    @property(Node)
    header: Node = null;

    @property(Label)
    nick: Label = null;

    @property(Node)
    rankIcon: Node = null;

    @property(Label)
    rankScore: Label = null;

    @property({ tooltip: "属性说明", type: Sprite })
    private ladderTextIcon: Sprite;
    
    start() {
        
    }

    updateData(data : any, isSelf: boolean = false) {
        this.rank.children.forEach((node) => {
            node.active = false;
        });
        if(this.activeBg){
            this.activeBg.active = false;
        }
        if (data.rank > 0 && data.rank < 4){
            this.rank.getChildByName('rank' + data.rank).active = true;
            if(this.activeBg){
                this.activeBg.active = data.rank == 1;
            }
        }else if(data.rank == 0){
            this.rank.getChildByName('noInRank').active = true;
        }else{
            let text = this.rank.getChildByName('text');
            text.getComponent(Label).string = data.rank.toString();
            text.active = true;
        }
        let maxLen = 6;
        if (Utils.string_isAllOneBytes(data.nick)) {
            maxLen = 10;
        }
        this.nick.string = Utils.string_subString(data.nick, maxLen);
        if(data.mid == GCache.User.getUserMid()){
            this.rankScore.string = `${data.score}分`;
        }else{
            this.rankScore.string = "";
        }
        

        let iconData = GCache.LadderData.getLadderRankIconByLevel(data.degree)
        this.rankIcon.getComponent(SpriteLoad).setLocalLoad(iconData.bundle, iconData.path)

        let txtData = GCache.LadderData.getLadderRankTxtByLevel(data.degree, data.degree == GConstants.RankConstant.RANK_TOP_LEVEL && data.rank <= GConstants.RankConstant.RANK_TOP_NUM && data.rank > 0);
        this.ladderTextIcon.getComponent(SpriteLoad).setLocalLoad(txtData.bundle, txtData.path);
        
        let spriteLoad = this.header.getComponent(SpriteLoad);
        spriteLoad.setRemoteUrl(data.icon, () => {
            if (data.sex == 2) {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_girl.bundle, GameRes.Picture_UserBigHead_girl.path);
            } else {
                spriteLoad.setLocalLoad(GameRes.Picture_UserBigHead_boy.bundle, GameRes.Picture_UserBigHead_boy.path);
            }
        })
    }


    onDestroy(): void {
    }
}


