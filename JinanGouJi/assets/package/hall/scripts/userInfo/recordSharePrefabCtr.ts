import { _decorator, Component, instantiate, Label, Node, screen } from 'cc';
import { ClientInfo } from '../../../../config/ClientInfo';
import { Utils } from '../../../../utils/Utils';
import { GCache } from '../../../base/cache/GCache';
import { GConstants } from '../../../base/config/GameConstant';

import { AppEvent } from '../../../base/config/AppEvent';
import { DelegateComponent } from '../../../base/framework/layer/DelegateComponent';
import { EventManager } from '../../../base/framework/manager/EventManager';
import { Platform } from '../../../base/platform/Platform';
import { recordGameItemPrefabCtr } from './recordGameItemPrefabCtr';
import { recordPrivateItemPrefabCtr } from './recordPrivateItemPrefabCtr';
// import { RecordPrivateItemSharePrefabCtr } from './recordPrivateItemSharePrefabCtr';
const { ccclass, property } = _decorator;

@ccclass('recordSharePrefabCtr')
export class recordSharePrefabCtr extends Component {
    @property(Label)
	private nameLbl: Label;
    @property(Label)
	private countLbl: Label;
    @property(Label)
	private rateLbl: Label;
    
    @property(Node)
	private itemNode: Node;
    @property(Node)
	private gameItemNode: Node;
    @property(Node)
	private privateItemNode: Node;

    @property(Node)
	private bg: Node;
    
    onLoad() {
        this.initLabels()
        this.initItems()
        this.scheduleOnce(() => {
            this.doShare()
        }, 0.1)
    }

    initLabels(){
        this.nameLbl.string = GCache.User.getUserName()
        let total = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayTotal) || 0
		let win = GCache.User.getGamePlayRecordByKey(ClientInfo.CurrentGameID, GConstants.UserGameRecodeKey.TodayWin) || 0
		this.countLbl.string = total
		this.rateLbl.string = total === 0 ? "0.00%" : (win*100 / total).toFixed(2) + "%"
    }

    initItems(){
        let type = "1"
        let comp = this.node.getComponent(DelegateComponent)
        if (comp) {
            let param = comp.getParams();
            type = param?.type || "1"
        }
        
        let Item
        let data 
        if (type == "1"){
            Item = this.gameItemNode
            data = GCache.PrivateData.getGameRecordList()
        }else{
            Item = this.privateItemNode
            data = GCache.PrivateData.getPriveteRecordList()
        }

        data.forEach((itemData)=>{
            let item = instantiate(Item)
            this.itemNode.addChild(item)
            item.active = true
            if (type == "1"){
                item.getComponent(recordGameItemPrefabCtr).updateData(itemData)
            }else{
                item.getComponent(recordPrivateItemPrefabCtr).updateData(itemData)
            }
        })
    }

    doShare(){
        if (Platform.isWXPlatform()){
            if (window["canvas"]?.toTempFilePath){
                let posAndSize = Utils.node_PositionSizeToScreen(this.bg)
                let ratio = screen.devicePixelRatio
                Platform.saveToAlbum({
                    x: posAndSize.pos.x * ratio,
                    y: posAndSize.pos.y * ratio - 10,
                    width: posAndSize.size.width * ratio,
                    height: posAndSize.size.height * ratio,
                    destWidth: Math.min(500, posAndSize.size.width * ratio),
                    destHeight: Math.min(400, posAndSize.size.height * ratio),
                    successCallBack: (res) => {
                        EventManager.dispatch(AppEvent.SYS_TOAST_TIP, { content: "已保存到相册" });
                        this.node.destroy()
                    },
                    failCallBack: (res) => {
                        this.node.destroy()
                    }
                })
            }
		}else{
            this.node.destroy()
        }
    }

    onDestroy(): void {

    }
}


