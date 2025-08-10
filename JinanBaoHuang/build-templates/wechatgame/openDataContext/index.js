const friemdStyle = require('./friendList/style')
const friendList = require('./friendList/friendList')

const friendInRoomStyle = require('./friendListInRoom/styleInRoom')
const friendInRoomList = require('./friendListInRoom/friendListInRoom');

const friendRankListStyle = require('./friendRankList/style')
const friendRankList = require('./friendRankList/friendRankList');

const friendBaconListStyle = require('./friendBaconList/style')
const friendBaconList = require('./friendBaconList/friendBaconList');

const friendInHallStyle = require('./friendListInHall/style')
const friendInHall = require('./friendListInHall/friendListInHall');

const friendListData = require('./friendListData');
const bodyData = require('./bodyData');

const Layout = require('./engine').default;

let __env = GameGlobal.wx || GameGlobal.tt || GameGlobal.swan;
let sharedCanvas = __env.getSharedCanvas();
let sharedContext = sharedCanvas.getContext('2d');

let timer = '';
//UI功能配置
const UIConfig = {
    ["friendList"]: { UI: friendList, Style: friemdStyle },
    ["friendListInRoom"]: { UI: friendInRoomList, Style: friendInRoomStyle },
    ["friendRankList"]: { UI: friendRankList, Style: friendRankListStyle },
    ["friendBaconRankList"]: { UI: friendBaconList, Style: friendBaconListStyle },
    ["friendListInHall"]: { UI: friendInHall, Style: friendInHallStyle },
}
/** 开放数据域的数据缓存 */
const OpenDataCache = {
    /** 当前绘制的UI */
    currowUI: null,
}

//初始化
function staretInit(key, funcName, param = null) {
    if (key == null) {
        return false;
    }
    if (funcName == null) {
        funcName = "init";
    }
    if (UIConfig[key].UI[funcName]) {
        UIConfig[key].UI[funcName](param, (allData) => {
        })
    }
}
//UI绘制  key =friendBaconRankList ,funcname=reloadUI ,param=data
function startDraw(key, funcName, param = null) {
    if (key == null) {
        return false;
    }
    if (funcName == null) {
        funcName = "reloadUI";
    }
    let currowKey = key + "-" + funcName;
    OpenDataCache.currowUI = currowKey;

    if (UIConfig[key].UI[funcName]) {
        UIConfig[key].UI[funcName](param, (uiData) => {
            if (uiData && OpenDataCache.currowUI == currowKey) {
                Layout.init(uiData, UIConfig[key].Style);
                Layout.layout(sharedContext);
                UIConfig[key].UI.registerItemEvent && UIConfig[key].UI.registerItemEvent();
            }
        })
    } else {
        Layout.init(UIConfig[key].UI, UIConfig[key].Style);
        Layout.layout(sharedContext);
        UIConfig[key].UI.registerItemEvent && UIConfig[key].UI.registerItemEvent();
    }
}

//UI销毁
function startDestrory(key, param = null) {
    if (key == null) {
        return false;
    }
    OpenDataCache.currowUI = null;
    if (UIConfig[key]) {
        UIConfig[key].UI.uninstallItemEvent && UIConfig[key].UI.uninstallItemEvent(Layout);
    }
    Layout.clear();
}
//更新UI位置
function updateViewPort(data) {
    Layout.updateViewPort({
        x: data.x,
        y: data.y,
        width: data.width,
        height: data.height,
    });
}

function timestampToTime(timestamp) {
    var date = new Date(timestamp);
    var Y = date.getFullYear() + "-";
    var M =
        (date.getMonth() + 1 < 10
            ? "0" + (date.getMonth() + 1)
            : date.getMonth() + 1) + "-";
    var D = (date.getDate() < 10 ? "0" + date.getDate() : date.getDate()) + " ";
    var h = date.getHours() + ":";
    var m = date.getMinutes() + ":";
    var s = date.getSeconds();
    return Y + M + D + h + m + s;
}

//接收到主域的消息
__env.onMessage(data => {
    //{reload:true}
    //{myOpenId: "o4PgX45CM4y4zagMRBdyhcIpPkdo", size: {…}, UIKey: "friendBaconRankList", baconRankKey: "baconRank", reloadUI: true}
    console.log("接收到主域的消息", data);
    if (data.type === 'engine' && data.event === 'viewport') {
        //显示 只更新位置
        // updateViewPort(data);
    } else if (data.UIKey && UIConfig[data.UIKey]) {
        if (data.enable) {
            UIConfig[data.UIKey].UI["enable"](data.enable);
            return;
        }
        // 先清除界面
        if (data.reloadUI) {
            Layout.clear();
        }
        // 更新响应绘制位置（layout之前先updateViewPort）
        if (data.size) {
            updateViewPort(data.size);
        }

        if (data.RankKey) { // 天梯排行榜
            startDraw(data.UIKey, "reloadUI", data);
        } else if (data.baconRankKey) {
            // console.log("收到主域消息--data=:", data);
            startDraw(data.UIKey, "reloadUI", data);
        } else if (data.init == true) {
            staretInit(data.UIKey, "init", data["param"]);
        } else if (data.reloadUI == true) {
            startDraw(data.UIKey, "reloadUI", data["param"]);
        } else if (data.close == true) {
            startDestrory(data.UIKey);
        }
    } else if (data.preLoad) {
        friendListData.init();
    } else if (data.reLoad) {
        friendListData.reLoad();
    }
});
