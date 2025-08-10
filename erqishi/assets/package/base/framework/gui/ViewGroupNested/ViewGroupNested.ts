import { Component, Event, EventMouse, EventTouch, Node, _decorator, instantiate } from "cc";

const { ccclass, property } = _decorator;

class EventTouchNew extends EventTouch {
    sham?: boolean
}

class EventMouseNew extends EventMouse {
    sham?: boolean
}

@ccclass
export default class ViewGroupNested extends Component {
    private events: Event[] = [];

    isCancel: boolean = false;

    // 以下方法如果返回true，则不会处理事件。（可以结合event和lastEvent，对点击事件进行判断）
    touchStart:Function = null;
    touchMove:Function = null;
    touchEnd:Function = null;
    touchCancel:Function = null;

    onLoad() {
        this.node.on(Node.EventType.TOUCH_START, this.onTouchHandle, this, true);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchHandle, this, true);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchHandle, this, true);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchHandle, this, true);
        this.node.on(Node.EventType.MOUSE_WHEEL, this._onMouseWheel, this, true);
    }

    private onTouchHandle(event: EventTouchNew) {
        if (event.sham || event.simulate || event.target === this.node) return;

        if (event.getType() == Node.EventType.TOUCH_START){
            this.isCancel = false
            this.touchStart && this.touchStart(event)
        }else if (this.isCancel){
            return
        }
        
        let shouldCancel = false;
        if (event.getType() == Node.EventType.TOUCH_MOVE && typeof(this.touchMove) == "function" &&  this.touchMove(event)){
            shouldCancel = true;
        }else if (event.getType() == Node.EventType.TOUCH_END &&  typeof(this.touchEnd) == "function" && this.touchEnd(event)){
            shouldCancel = true;
        }else if (event.getType() == Node.EventType.TOUCH_CANCEL &&  typeof(this.touchCancel) == "function" && this.touchCancel(event)){
            
        }

        let type
        if (shouldCancel){
            type = Node.EventType.TOUCH_CANCEL
            this.isCancel = true
        }else{
            type = event.getType()
        }
        let newEvent: EventTouchNew = new EventTouchNew(event.getTouches(), event.bubbles, type);
        newEvent.touch = event.touch;
        newEvent.sham = true;

        this.events.push(newEvent);
    }

    _onMouseWheel(event: EventMouseNew, captureListeners?: Node[]){
        if (event.sham || event.target === this.node) return;
        
        let newEvent: EventMouseNew = instantiate(event)
        newEvent.sham = true;
        this.events.push(newEvent);
    }

    update() {
        if (this.events.length === 0) return;

        for (let index = 0; index < this.events.length; index++) {
            this.node.dispatchEvent(this.events[index]);
        }
        this.events.length = 0;
    }
}