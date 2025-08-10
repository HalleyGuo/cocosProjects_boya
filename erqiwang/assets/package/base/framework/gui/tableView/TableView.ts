
/*
    与tableview区别。listview支持网格显示，而且每个cell的大小都一样。tableview的cell可以不都一样。
    如果cell大小都一样，建议直接用ListView

  使用方法：
    tabeleview的节点上要有scrollview组件
    1：赋值 itemPrefab
    2：使用 setData 方法设置数据数组即可
    (父节点SIZE_CHANGED会触发item重新计算位置操作，建议setData在size变更之后设置，例如父节点挂有widget组件的时候，在onLoad里启用定时器在下一帧设置)

    然后做好cell的item（item上挂一个继承自TableCell的脚本并重写 updateData 方法）
    cell的getSize方法默认根节点的大小。如果更改，或者高度是根据数据内容动态计算的，需要重写该方法。一般不用改

    如果需要分段加载或者实时增加数据，则使用insertData增加数据指定位置即可
*/

import { CCInteger, Component, Node, NodeEventType, Prefab, ScrollView, UITransform, Vec2, _decorator, instantiate } from "cc";
import { TableCell } from "./TableCell";
const { ccclass, property, requireComponent } = _decorator;
@ccclass('TableView')
@requireComponent(ScrollView)
export default class TableView extends Component {
    @property(Prefab)
    itemPrefab: Prefab;
    @property(CCInteger)
    space = 0;

    _data = [];
    _freedCells:Node[] = [];
    _usedCells:Node[] = [];
    _cellsPositions:Vec2[] = [];
    _scrollView: ScrollView;
    _isVertical: boolean;
    scrollOffset: Vec2;
    content:Node;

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
        this.content = this._scrollView.content
        this._isVertical = this._scrollView.vertical

        this.node.on(Node.EventType.SIZE_CHANGED, this._resetShowingCell, this)
        this.content.on(NodeEventType.TRANSFORM_CHANGED, this._resetShowingCell, this)
        this.setData(this._data)
    }

    getCellByIndex(index: number): any{
        for (let i = 0; i < this._usedCells.length; i++){
            let cell = this._usedCells[i]
            let cellComp = this._getTableCellComponent(cell)
            if (cellComp && cellComp.index === index){
                return cell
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

        this._usedCells.forEach((cell)=>{
            this._setItemPosToUnusePos(cell)
            this._freedCells.push(cell)
        })
        this._usedCells = []
        
        let tempStartPos = new Vec2(this.space/2, this.space/2)
        this._cellsPositions[0] = tempStartPos
        let itemStartPos
        for (let i = 1; i <= this._data.length; i++) {
            itemStartPos = this._getCellSize(i-1)
            if (i === this._data.length){
                this._cellsPositions[i] = itemStartPos.add(tempStartPos).add(new Vec2(this.space/2, this.space/2))
            }else{
                this._cellsPositions[i] = itemStartPos.add(tempStartPos).add(new Vec2(this.space, this.space))
            }
            tempStartPos = this._cellsPositions[i]
        }

        this._updateContentSizeAndResetShowingCell(true)
    }

    getCellComponentByIndex(index){
        for (let i = 0; i < this._usedCells.length; i++) {
            const cell = this._getTableCellComponent(this._usedCells[i]);
            if (cell.index == index){
                return cell
            }
        }
    }

    //先注释掉，数据更新了，cell的高度也可能更新
    // index:更新的下标  num: 更新的个数，index = 1，num=2则代表从下标1的cell开始连续更新两个cell
    updateCellByIndex(index:number, num = 1){
        let endIdx = Math.min(index + num - 1, this._data.length - 1)
        for (let i = 0; i < this._usedCells.length; i++) {
            const cell = this._getTableCellComponent(this._usedCells[i]);
            if (cell.index >= index && cell.index <= endIdx){
                cell.updateData(this._data[cell.index], this._data)
            }
        }
        
        //更新cell的位置
        let tempPos = this._cellsPositions[endIdx + 1]
        for (let i = index; i <= endIdx; i++) {
            let size:Vec2 = this._getCellSize(i)
            if (i === this._data.length - 1){
                size.add(new Vec2(this.space/2, this.space/2))
            }else{
                size.add(new Vec2(this.space, this.space))
            }
            this._cellsPositions[i+1] = size.add(this._cellsPositions[i])
        }

        if (tempPos !== this._cellsPositions[endIdx + 1]){
            let dis = new Vec2(this._cellsPositions[endIdx + 1]).subtract(tempPos)

            for (let i = endIdx + 2; i <= this._cellsPositions.length - 1; i++) {
                this._cellsPositions[i].add(dis)
            }
            this._updateContentSizeAndResetShowingCell(true)
        }
        for (let i = 0; i < this._usedCells.length; i++) {
            this._setItemPosByIndex(this._getTableCellComponent(this._usedCells[i]).index, this._usedCells[i])
        }
    }

    // data 插入的数据组， 要插入的位置下标
    insertData(data:Array<any>, startIdx = 0){
        if (data.length <= 0){
            return
        }

        startIdx = Math.min(startIdx, this._data.length)
        let arr = []
        let tempS = new Vec2(this._cellsPositions[startIdx])
        this._data.splice(startIdx, 0, ...data)
        for (let i = 0; i <= data.length - 1; i++) {
            arr[i] = tempS
            let itemS = this._getCellSize(startIdx + i)
            if (i == data.length - 1 && startIdx == this._data.length){
                tempS = new Vec2(itemS).add(tempS).add(new Vec2(this.space/2, this.space/2))
            }else{
                tempS = new Vec2(itemS).add(tempS).add(new Vec2(this.space, this.space))
            }
        }
        
        let deltaH = new Vec2(tempS.x - arr[0].x, tempS.y - arr[0].y)
        for (let i = startIdx; i < this._cellsPositions.length; i++) {
            this._cellsPositions[i].add(deltaH)
        }

        this._cellsPositions.splice(startIdx, 0, ...arr)

        this._usedCells.forEach(cell => {
            this._setItemPosToUnusePos(cell)
            this._freedCells.push(cell)
        });
        this._usedCells = []
        this._updateContentSizeAndResetShowingCell(true)
    }

    _updateContentSizeAndResetShowingCell(forceUpdate = null){
        let pSize = this.content.parent.getComponent(UITransform)
        let w = !this._isVertical ? this._cellsPositions[this._cellsPositions.length-1].x : pSize.width;
        let h = this._isVertical ? this._cellsPositions[this._cellsPositions.length-1].y : pSize.height;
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

    _getScrollOffset(): Vec2{
        let content = this.content.getComponent(UITransform)
        const parent = content.node.parent.getComponent(UITransform)
        let offset
        let pos = content.node.getPosition()
        if (this._isVertical){
            offset = content.height * (1-content.anchorY) - parent.height * (1-parent.anchorY) + pos.y
            return new Vec2(0, offset)
        }else{
            offset = content.width * content.anchorX - parent.width * parent.anchorX - pos.x
            return new Vec2(offset, 0)
        }
    }

    //滚动时候用_resetShowingCell的二分法，如果cell比较多，比较耗性能
    _onScrolling(){
        if (this._cellsPositions.length <= 0){
            return
        }

        // if (this._usedCells.length <= 0){
        //     this._resetShowingCell()
        //     return
        // }

        let oldOffest = this.scrollOffset
        let scrollOffset = this._getScrollOffset()
        this.scrollOffset = scrollOffset

        //根据方向查找显示的index
        let frontCell = this._getTableCellComponent(this._usedCells[0])
        let backCell = this._getTableCellComponent(this._usedCells[this._usedCells.length-1])
        let startIdx = frontCell.index
        let endIdx = backCell.index

        if (oldOffest > scrollOffset){
            for (let i = frontCell.index; i >= 0; i--){
                if (this._checkIndexShow(i, scrollOffset)){
                    startIdx = i
                }else{
                    break
                }
            }

            for (let i = backCell.index; i > startIdx; i--){
                if (this._checkIndexShow(i, scrollOffset)){
                    endIdx = i
                    break
                }
            }
        }else{
            for (let i = backCell.index; i < this._data.length; i++){
                if (this._checkIndexShow(i, scrollOffset)){
                    endIdx = i
                }else{
                    break
                }
            }

            for (let i = frontCell.index; i < endIdx; i++){
                if (this._checkIndexShow(i, scrollOffset)){
                    startIdx = i
                    break
                }
            }
        }
        this._updateShowingCell(startIdx, endIdx)
    }

    _checkIndexShow(index, offset){
        let size = this.content.parent.getComponent(UITransform).contentSize
        let length = this._isVertical ? size.height: size.width
        let search = this._isVertical ? offset.y : offset.x
        let key = this._isVertical ? "y" : "x"

        let cellStart = this._cellsPositions[index][key];
        let cellEnd
        if (index + 1 == this._cellsPositions.length){
            cellEnd = this._cellsPositions[index + 1][key] - this.space/2;
        }else{
            cellEnd = this._cellsPositions[index + 1][key] - this.space;
        }

        return (cellStart <= search + length && cellEnd >= search)

    }

    _updateShowingCell(startIdx, endIdx){
        for (let i = this._usedCells.length - 1; i >= 0; i--) {
            const cell = this._usedCells[i];
            let index = this._getTableCellComponent(cell).index
            if (index < startIdx || index > endIdx){
                this._setItemPosToUnusePos(cell)
                this._freedCells.push( this._usedCells.splice(i, 1)[0] )
            }
        }
        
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

    _resetShowingCell(){
        if (!this.itemPrefab || this._data.length <= 0) {
            return
        }
        let parent = this.content.parent.getComponent(UITransform)
        
        let scrollOffset = this._getScrollOffset()
        this.scrollOffset = scrollOffset
        let startIdx = this._indexFromOffset(scrollOffset, true)

        let endOffset = new Vec2(parent.width, parent.height).add(scrollOffset)
        let endIdx = this._indexFromOffset(endOffset, false)

        this._updateShowingCell(startIdx, endIdx)
    }

    _indexFromOffset(offset, isTop)
    {
        let low = 0;
        let high = this._data.length - 1;
        let search = this._isVertical ? offset.y:  offset.x
        let key = this._isVertical ? "y": "x"

        if (offset < this._cellsPositions[0][key]) return 0
        if (offset > this._cellsPositions[this._cellsPositions.length - 1][key]) return this._data.length - 1;

        while (high >= low)
        {
            let index = Math.floor(low + (high - low) / 2);
            let cellStart = this._cellsPositions[index][key];
            let cellEnd = this._cellsPositions[index + 1][key];
            if (isTop){
                cellStart = cellStart - this.space;
                cellEnd = cellEnd - this.space;
            }

            if (search >= cellStart && search <= cellEnd)
            {
                return index;
            }
            else if (search < cellStart)
            {
                high = index - 1;
            }
            else
            {
                low = index + 1;
            }
        }

        if (low <= 0) {
            return 0;
        }

        return this._data.length - 1;
    }

    _updateCellAtIndex(idx)
    {
        let countOfItems = this._data.length
        if (0 == countOfItems || idx > countOfItems-1)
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

        let width = this._cellsPositions[index + 1].x - this._cellsPositions[index].x
        let height = this._cellsPositions[index + 1].y - this._cellsPositions[index].y
        if (index == this._data.length - 1){
            width -= this.space/2
            height -= this.space/2
        }else{
            width -= this.space
            height -= this.space
        }
        let contentAp = content.anchorPoint
        let contentSize = content.contentSize
        let x, y
        if (!this._isVertical)
		{
            x = this._cellsPositions[index].x
            x = width * ap.x - contentSize.width *contentAp.x + x
            //y值计算为使cell竖向居中显示
            y = contentSize.height *(1-contentAp.y) - height * (1-ap.y) - (contentSize.height - height)/2
		}
		else
		{
            //x值计算为使cell横向居中显示
            x = contentSize.width *(1-contentAp.x) - width * (1-ap.x) - (contentSize.width - width)/2
            y = this._cellsPositions[index].y
            y = contentSize.height *(1-contentAp.y) - height * (1-ap.y) - y
        }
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
            x =  - size.width - 100
            x = x - (contentSize.width *contentAp.x - size.width * ap.x)
            y = 0
        }else{
            y = - size.height - 100
            y = (contentSize.height *(1-contentAp.y) - size.height * (1-ap.y)) - y
            x = 0
        }
        cell.setPosition(x, y)
    }

    _getTableCellComponent(cell:Node){
        if (cell){
            return cell.getComponent(TableCell)
        }
    }

    _getCellSize(index:number){
        let cell = this.itemPrefab.data.getComponent(TableCell) as TableCell
        return cell.getCellSize(this._data[index])
    }
}
