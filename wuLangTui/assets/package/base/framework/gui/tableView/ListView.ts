
/*
    与tableview区别。listview支持网格显示，而且每个cell的大小都一样。tableview的cell可以不都一样。
    如果cell大小都一样，建议直接用ListView

  使用方法：
    ListView的节点上要有scrollview组件
    1：赋值 itemPrefab
    2：使用 setData 方法设置数据数组即可
    (父节点SIZE_CHANGED会触发item重新计算位置操作，建议setData在size变更之后设置，例如父节点挂有widget组件的时候，在onLoad里启用定时器在下一帧设置)

    然后做好cell的item（item上挂一个继承自TableCell的脚本并重写 updateData 方法）
*/

import { CCFloat, CCInteger, Component, Node, NodeEventType, Prefab, ScrollView, UITransform, _decorator, instantiate } from "cc";
import { TableCell } from "./TableCell";
const { ccclass, property, requireComponent } = _decorator;

@ccclass('ListView')
@requireComponent(ScrollView)
export default class ListView extends Component {
    @property(Prefab)
    itemPrefab: Prefab;

    @property({type: CCInteger, tooltip:"一行有几个，如果设置为0，则自动计算"})
    row:number = 1;

    @property({type: CCInteger || CCFloat, tooltip:"固定方向的间距，即不能滚动的方向的cell的间距。-1为自动计算"})
    spaceFixDirction:number  = -1;

    @property({type: CCInteger || CCFloat, tooltip:"滚动的方向(跟固定方向垂直的方向)的cell的间距"})
    spaceScrollDirction:number = 0;

    //-1为特殊值，自适应
    headFixDirctionSpace:number = -1;
    headScrollDirction:number = -1;
    

    itemSize = null;
    private _scrollView: ScrollView;
    
    private _isVertical: boolean;
    private _data: any[] = [];
    private _usedCells: Node[] = [];
    private _freedCells: Node[] = [];
    originCfg:any = {};
    content: Node;
    scrollOffset: number;

    _delegate: any = null;
    set delegate(delegate){
        this._delegate = delegate;
        this._usedCells.forEach((cell)=>{
            this._getTableCellComponent(cell).delegate = delegate;
        })
        this._freedCells.forEach((cell)=>{
            this._getTableCellComponent(cell).delegate = delegate;
        })
    }
    get delegate(){
        return this._delegate;
    }

    protected onLoad(): void {
        this._scrollView = this.getComponent(ScrollView)
        this._isVertical = this._scrollView.vertical
        this.content = this._scrollView.content

        this.node.on(Node.EventType.TRANSFORM_CHANGED, this._resetShowingCell, this)
        this.content.on(NodeEventType.TRANSFORM_CHANGED, this._resetShowingCell, this)
        this.content.parent.on(NodeEventType.SIZE_CHANGED, this.resetOnSizeChanged, this)

        this.originCfg = {
            row: this.row,
            headScrollDirction: this.headScrollDirction,
            spaceFixDirction: this.spaceFixDirction,
            headFixDirctionSpace: this.headFixDirctionSpace,
        }
        this.resetOnSizeChanged()
    }
    
    resetOnSizeChanged(){
        let cellSize = this.itemPrefab.data.getComponent(UITransform).contentSize
        this.itemSize = cellSize
        
        let trans = this.content.parent.getComponent(UITransform)
        if (this.originCfg.row <= 0){
            this.row = this._isVertical ? Math.floor(trans.width / cellSize.width) : Math.floor(trans.height / cellSize.height)
        }

        if (this.originCfg.headScrollDirction === -1){
            this.headScrollDirction = this.spaceScrollDirction/2
        }
        if (this.originCfg.spaceFixDirction === -1){
            let leftSpace =  this._isVertical ? trans.width - cellSize.width * this.row : trans.height - cellSize.height * this.row
            this.spaceFixDirction = leftSpace / this.row
        }
        if (this.originCfg.headFixDirctionSpace === -1){
            this.headFixDirctionSpace = this.spaceFixDirction/2
        }
        this.setData(this._data)
    }

    getCellByIndex(index: number): TableCell{
        for (let i = 0; i < this._usedCells.length; i++){
        let cell = this._usedCells[i]
            let cellComp = this._getTableCellComponent(cell)
            if (cellComp && cellComp.index === index){
                return cellComp
            }
        }
    }

    getData(){
        return this._data
    }

    setData(data: Array<any>){
        this._data = data
        if (!this._scrollView){
            return
        }
        // if (this._isVertical){
        //     this._scrollView.verticalScrollBar.enabled = this._data.length > 0
        // }else{
        //     this._scrollView.horizontalScrollBar.enabled = this._data.length > 0
        // }

        this._usedCells.forEach((cell)=>{
            this._setItemPosToUnusePos(cell)
            this._freedCells.push(cell)
        })
        this._usedCells = []

        this._updateContentSizeAndResetShowingCell(true)
    }

    _updateContentSizeAndResetShowingCell(forceUpdate = null){
        if(this.itemSize){
            let pSize = this.content.parent.getComponent(UITransform)
            let w, h;
            let totalRow = Math.ceil(this._data.length / this.row)
            if (this._isVertical){
                w = pSize.width
                h = this.headScrollDirction * 2 + totalRow * (this.spaceScrollDirction + this.itemSize.height) - this.spaceScrollDirction
            }else{
                w = this.headScrollDirction * 2 + totalRow * (this.spaceScrollDirction + this.itemSize.width) - this.spaceScrollDirction
                h = pSize.height
            }
    
            w = Math.max(w, pSize.width)
            h = Math.max(h, pSize.height)
    
            let content = this.content.getComponent(UITransform)
            if (w == content.width && h == content.height){
                if (forceUpdate){
                    this._resetShowingCell()
                }
            }else{
                content.setContentSize(w, h)
                this._resetShowingCell()
            }
        }
    }

    _resetShowingCell(){
 
        if (!this.itemPrefab || this._data.length <= 0 || !this.itemSize) {
            return
        }
        // if (!this.itemPrefab) {
        //     return
        // }
        
        let scrollOffset = this._getScrollOffset()
        this.scrollOffset = scrollOffset
        let [startIdx, endIdx] = this._getShowStartAndEndIndex(scrollOffset)
        this._updateShowingCell(startIdx, endIdx)
    }

    _getScrollOffset(): number{
        let content = this.content.getComponent(UITransform)
        const parent = this.content.parent.getComponent(UITransform)
        let pos = this.content.getPosition()
        if (this._isVertical){
            return content.height * (1-content.anchorY) - parent.height * (1-parent.anchorY) + pos.y
        }else{
            return content.width * content.anchorX - parent.width * parent.anchorX - pos.x
        }
    }

    _getShowStartAndEndIndex(offset){
        let itemH = this.itemSize[this._isVertical ? 'height' : 'width']
        let sRowIdx = (offset - this.headScrollDirction) /  (itemH + this.spaceScrollDirction)
        sRowIdx = Math.floor(sRowIdx)
        let left = (offset - this.headScrollDirction) % (itemH + this.spaceScrollDirction)
        if (left >= itemH) {
            sRowIdx ++
        }

        const parent = this.content.parent.getComponent(UITransform)
        let endOffset = offset + (this._isVertical ? parent.height : parent.width)
        let eRowIdx = (endOffset - this.headScrollDirction) / (this.itemSize[this._isVertical ? 'height' : 'width'] + this.spaceScrollDirction)
        eRowIdx = Math.floor(eRowIdx) + 1

        sRowIdx = sRowIdx * this.row
        sRowIdx = Math.min(this._data.length - 1, sRowIdx)
        sRowIdx = Math.max(0, sRowIdx)
        eRowIdx = eRowIdx * this.row - 1
        eRowIdx = Math.min(this._data.length - 1, eRowIdx)
        eRowIdx = Math.max(0, eRowIdx)
        return [sRowIdx, eRowIdx]
    }

    _updateShowingCell(startIdx, endIdx){
        for (let i = this._usedCells.length - 1; i >= 0; i--) {
            const cell = this._usedCells[i];
            let index = this._getTableCellComponent(cell).index
            if (index < startIdx || index > endIdx){
                this._freedCells.push( this._usedCells.splice(i, 1)[0] )
            }
        }

        this._freedCells.forEach(cell => {
            //不使用的需要把位置重设 (如果设置active，cell上如果有按钮，会导致其他问题，所以这里设置位置)
            this._setItemPosToUnusePos(cell)
        });

        if (this._usedCells.length > 0){
            let tempStartIdx = 1, tempEnedIdx = 0
            tempStartIdx = this._getTableCellComponent(this._usedCells[0]).index
            tempEnedIdx = this._getTableCellComponent(this._usedCells[this._usedCells.length - 1]).index

            for (let i = startIdx; i < tempStartIdx; i++)
            {
                this._updateCellAtIndex(i);
            }
    
            for (let i = tempEnedIdx + 1; i <= endIdx; i++)
            {
                this._updateCellAtIndex(i);
            }
        }else{
            for (let i = startIdx; i <= endIdx; i++)
            {
                this._updateCellAtIndex(i);
            }
        }
    }


    _updateCellAtIndex(idx)
    {
        let countOfItems = this._data.length
        if (0 == countOfItems || idx > countOfItems-1 || !this.itemSize)
        {
            return;
        }

        let cell = this._getDequeueCell();
        let cellComponet = this._getTableCellComponent(cell)
        this._setIndexForCell(idx, cell);

        if (this._usedCells.length <= 0){
            this._usedCells.push(cell)
        }else{
            // 按index顺序插入_usedCells
            let isPushed = false
            for (let i = 0; i < this._usedCells.length; i++) {
                const tempCell = this._getTableCellComponent(this._usedCells[i]);
                if (cellComponet.index < tempCell.index){
                    isPushed = true
                    this._usedCells.splice(i, 0, cell)
                    break
                }
            }
            if (!isPushed){
                this._usedCells.push(cell)
            }
        }
    }

    _getDequeueCell(){
        let cell = null
        if(this._freedCells.length > 0){
            cell = this._freedCells.pop()
        }
        if(!cell){
            cell = instantiate(this.itemPrefab)
            if (cell){
                this._getTableCellComponent(cell).delegate = this.delegate
                cell.parent = this.content
            }
        }
        return cell
    }

    _setIndexForCell(index, cell:Node){  
        this._setItemPosByIndex(index, cell)

        let cellComponet = this._getTableCellComponent(cell)
        cellComponet.index = index
        if (cellComponet.updateData){
            cellComponet.updateData(this._data[index], this._data)
        }
    }

    _setItemPosByIndex(index, cell:Node) {
        let content = this.content.getComponent(UITransform)
        let cellTrans = cell.getComponent(UITransform)
        let ap = cellTrans.anchorPoint
        let size = cellTrans.contentSize
        let contentAp = content.anchorPoint
        let contentSize = content.contentSize

        let rowIdx = Math.ceil((index + 1) / this.row) - 1
        let x, y;
        let idx = index % this.row
        if (this._isVertical){
            x = this.headFixDirctionSpace + idx * (this.spaceFixDirction + this.itemSize.width)
            y = this.headScrollDirction + rowIdx * (this.spaceScrollDirction + this.itemSize.height)
        }else{
            y = this.headFixDirctionSpace + idx * (this.spaceFixDirction + this.itemSize.height)
            x = this.headScrollDirction + rowIdx * (this.spaceScrollDirction + this.itemSize.width)
        }
        x = x - (contentSize.width *contentAp.x - size.width * ap.x)
        y = (contentSize.height *(1-contentAp.y) - size.height * (1-ap.y)) - y

        cell.setPosition(x, y);
    }

    _setItemPosToUnusePos(cell:Node) {
        let content = this.content.getComponent(UITransform)
        let cellTrans = cell.getComponent(UITransform)
        let ap = cellTrans.anchorPoint
        let size = cellTrans.contentSize
        let contentAp = content.anchorPoint
        let contentSize = content.contentSize

        let x, y;
        if (this._isVertical){
            x =  - this.itemSize.width - 100
            x = x - (contentSize.width *contentAp.x - size.width * ap.x)
            y = 0
        }else{
            y = - this.itemSize.height - 100
            y = (contentSize.height *(1-contentAp.y) - size.height * (1-ap.y)) - y
            x = 0
        }
        cell.setPosition(x, y)
        if(typeof(cell["reset"]) == "function"){
            cell["reset"]();
        }
    }

    _getTableCellComponent(cell:Node){
        if (cell){
            return cell.getComponent(TableCell)
        }
    }
}
