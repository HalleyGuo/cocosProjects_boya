//使用时需要新建个脚本继承自该脚本，并重写 updateData 方法

import { Component, UITransform, Vec2, _decorator } from "cc";
const { ccclass } = _decorator;

@ccclass("TableCell")
export class TableCell extends Component{
    _index = -1

    delegate:any = null

    _data:any = null

    get index(){
        return this._index
    }

    set index(index){
        this._index = index
    }

    getCellSize(data):Vec2 {
        let size = this.node.getComponent(UITransform).contentSize
        return new Vec2(size.width, size.height)
    }

    updateData(data, allData){
        this._data = data
    }
}
