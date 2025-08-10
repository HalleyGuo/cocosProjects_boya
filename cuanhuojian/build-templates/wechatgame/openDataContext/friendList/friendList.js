const AbyUtils = require('../AbyUtils');
const Layout = require('../engine').default;
const BaseClass = require('../BaseClass');
const bodyData = require('../bodyData');
const friendListData = require('../friendListData');
/*
<view class="container" id="main">
  <view class="friendList">
        <scrollview class="list" scrollY="true">
            {{~it.data :item:index}}
                    <view class="listItem">
                  	
                    {{? index % 2 === 1 }}
                    <view class="viewItem viewItemOld">
                    {{?}}
                    {{? index % 2 === 0 }}
                    <view class="viewItem">
                    {{?}}
                    <view class="listHeadImg" >
                      <image class=' HeadwarpBg'  src="{{= item.headFrame }}" ></image>
                      <image class=' HeadImg' src="{{= item.avatarUrl }}"></image>
                     </view>
                      <text class="textItemName" value="{{= item.nickname}}"></text>
                      <view class="listRightItem">
                            <view class="listTextItem">
                                  <text class="textRightTopDesc" value="{{= item.lastOnLineTime}}"></text>
                            </view>                             
                            <view class="listBtnItem">
                                  <image class="btnInvide" src="{{= item.imgInvide }}"></image>
                            </view>    
                      </view>
                    </view>
               </view>
            {{~}}
        </scrollview>
    </view>
</view>

*/

// 上述模板经过模板引擎编译成版本函数，可通过 olado.github.io/doT/index.html 在线获得
function anonymous(it) {
  var out = '<view class="container" id="main">';
    var arr1 = it.data;
    if (arr1 && arr1.length > 0) {
        out += '<view class="friendList"><scrollview class="list" scrollY="true">';
        var item, index = -1,
            l1 = arr1.length - 1;
        while (index < l1) {
            item = arr1[index += 1];
            out += '<view class="listItem">\
                        <image class="bgItem">\
                            <image class="avatarUrl" src="' + (item.avatarUrl) + '"></image>\
                            <text class="nicknameInHall" value="' + (item.nickname) + '"></text>\
                            <image class="btnInvideInHall" src="comm/btn_game.png"></image>\
                        </image>\
                    </view>';
        }
        out += '</scrollview></view>';
    }else{
        out += '<view class="friendList loadingMain">\
                    <text class="loadingText" value="暂无游戏好友,"></text>\
                    <text class="loadingText" value="快去邀请好友吧~"></text>\
                </view>';
    }
    out += '</view>';
    return out;
}

function loadingText() {
    var out =  '<view class="container" id="main">\
                    <view class="friendList loadingMain">\
                        <text class="loadingText" value="加载中..."></text>\
                    </view>\
                </view>';
    return out;
}


class friendList extends BaseClass {
    constructor() {
        super("friendList")
    }

    /** 游戏好友 */
    _allData = [];
    /** 共享画布是否响应标识 */
    _shareCanvasEnable = true;
    /** 游戏好友 */
    _loadStatus = 0; // 0: 未加载  1：加载中  2：已加载
    /** 初始化参数 */
    _initParam = [];
    /** 定时器句柄 */
    _timer = '';


    /** 加载所有好友数据 */
    loadAllData(callback) {
        let self = this;
      
        let doEndCallFunc = function (resultGameArray) {
            self._loadStatus = 2;
            self._allData = resultGameArray;
            if (callback && typeof (callback) == "function") {
                callback(self._allData)
            }
        }

        self._loadStatus = 1;
        friendListData.init(doEndCallFunc);
    }

    /** 对外：初始化操作 */
    init(param, callback) {
        if(this._loadStatus != 2){
            this._initParam = param || {};
            this._allData = null;
            this._allUIData = null;
            this._shareCanvasEnable = true;
            this.loadAllData(callback);
        }
    }

    /** 对外：获取所有好友的界面数据 */
    reloadUI(param, callback) {
        this.enable("true");
        // 首次调用先显示文字
        if(this._allData === null){
            // 先显示加载中文字
            let loadingUI = loadingText();
            if (callback && typeof (callback) == "function") {
                callback(loadingUI);
            }
        }
        // this.enable("true");
        let self = this;
        //使用新的分享数据
        if (AbyUtils.table_isEmpty(self._initParam && self._initParam["shareOptions"])) {
            if(!self._initParam){
                self._initParam = {}
            }
            self._initParam["shareOptions"] = AbyUtils.table_verify(param["shareOptions"]);
        } else {
            if (AbyUtils.table_isEmpty(param["shareOptions"]) == false) {
                self._initParam["shareOptions"] = AbyUtils.table_verify(param["shareOptions"]);
            }
        }

        //使用新的openID
        if (AbyUtils.string_isNull(self._initParam["myopenID"])) {
            self._initParam["myopenID"] = param["myopenID"];
        } else {
            if (AbyUtils.string_isNull(param["myopenID"]) == false) {
                self._initParam["myopenID"] = param["myopenID"];
            }
        }


        let doEndCallFunc = function (allData) {
            let uiData = null;
            let loadUIData = [];
            let friendsListOpenID = {};

            for (let i = 0; i < allData.length; i++) {
                if(!friendsListOpenID[allData[i]["openid"]]){
                    friendsListOpenID[allData[i]["openid"]] = true;
                    let willLoadData = {};
                    willLoadData["nickname"] = allData[i]["nickname"];
                    willLoadData["openid"] = allData[i]["openid"];
                    willLoadData["avatarUrl"] = allData[i]["avatarUrl"];
                    willLoadData["shareOptions"] = self._initParam["shareOptions"];
                    
                    if (self._initParam["myopenID"] && self._initParam["myopenID"] == willLoadData["openid"]) {//过滤自己
                    } else {
                        loadUIData.push(willLoadData)
                    }
                }
            }

            self._allUIData = { data: loadUIData };
            uiData = anonymous(self._allUIData)
          
            if (callback && typeof (callback) == "function") {
                Layout.clear();  
                callback(uiData);
            }
        }

    
        if (this._loadStatus != 2) {
            // 未加载则去获取数据
            this.init(param, doEndCallFunc)
        }else {
            // 已加载则直接渲染数据
            doEndCallFunc(this._allData)
        }
    }

    //注册按钮事件
    registerItemEvent() {
        let self = this;
        let btnInvide = Layout.getElementsByClassName("listItem");
        let clickFunc = AbyUtils.handler(this, this.onClickInvide);

        btnInvide.forEach((item, key) => {
            if (item.id != null && self._allUIData && self._allUIData.data && self._allUIData.data[Number(key)]) {
                let _data = self._allUIData.data[Number(key)];
                self.__registerClickEvent(item, clickFunc, _data);
            }
        })
    }

    //卸载按钮事件
    uninstallItemEvent() {
        let btnInvide = Layout.getElementsByClassName("listItem");
        let self = this;
        btnInvide.forEach((item, key) => {
            self.__removeClickEvent(item);
        })
    }

    //邀请按钮点击事件
    onClickInvide(e, data) {
        if(this._shareCanvasEnable){
            data["shareOptions"]["imageUrl"] = "comm/img_share_common.jpg"
            if (data["openid"] && data["shareOptions"]) {
                bodyData.shareMessageToFriend(data["openid"], data["shareOptions"])
            }
        }
    }

    // 共享画布是否响应
    enable(data){
        this._shareCanvasEnable = data == "true" ? true : false;
    }

    // 时间戳转日期格式
    timestampToTime(timestamp) {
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
}

module.exports = new friendList();