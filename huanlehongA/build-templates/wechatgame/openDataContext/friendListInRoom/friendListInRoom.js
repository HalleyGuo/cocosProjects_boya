const AbyUtils = require('../AbyUtils');
const Layout = require('../engine').default;
const BaseClass = require('../BaseClass');
const bodyData = require('../bodyData');
const friendListData = require('../friendListData');


function anonymous(it) {
    var iconUrl = 'openDataContext/friendRankList/img/icon@.png';
    var rankUrl = 'openDataContext/friendRankList/img/@.png';
    var out = '<view class="containerInRoom" id="main">';
    var arr1 = it.data;
    if (arr1 && arr1.length > 0) {
        out += '<view class="friendListInRoom"><scrollview class="listInRoom" scrollY="true">';
        var item, index = -1,
            l1 = arr1.length - 1;
        while (index < l1) {
            item = arr1[index += 1];
            if(index < l1){
              out += '<view class="listItemInRoom">';
            }else{
              out += '<view class="listItemInRoom lastItemInRoom">';
            }
            out += '<image class="avatarUrl" src="' + (item.avatarUrl) + '"></image>\
                    <text class="nickName" value="' + (item.nickname) + '"></text>\
                      <view class="rankBg">\
                        <image class="iconImg" src="' + (iconUrl.replace("@", item.level + 1)) + '"></image>\
                      </view>\
                      <image class="btnInvideInRoom" src="comm/btn_invite.png"></image>\
                  </view>';
        }
        out += '</scrollview></view>';
    }else{
        out += '<view class="friendListInRoom loadingMain">\
                  <image class="noData" src="openDataContext/friendRankList/img/noData.png"></image>\
                </view>';
    }
    out += '</view>';
    return out;
}

function loadingText() {
    var out =  '<view class="containerInRoom" id="main">\
                    <view class="friendListInRoom loadingMain">\
                      <text class="loadingText" value="加载中..."></text>\
                    </view>\
                </view>';
    return out;
}


class friendListInRoom extends BaseClass {
    constructor() {
        super("friendListInRoom")
    }
    // 天梯积分配置
    _rankConfig = [];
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
            this._rankConfig = param["rankConfg"];

            this.loadAllData(callback);
        }
    }

    /** 对外：获取所有好友的界面数据 */
    reloadUI(param, callback) {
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

            allData.forEach( item => {
              let temp = item;
              if(temp.KVDataList.length > 0){
                temp.KVDataList.forEach( kv => {
                  if(kv.key === "ttScoreRank"){
                      temp.ttRankScore = kv.value;  // 将天梯积分放外面，方便后续排序
                      temp.level = self.getUserLevel(temp.ttRankScore);  // 获取积分等级
                  }
                });
              }else{
                temp.ttRankScore = 0;
                temp.level = self.getUserLevel(temp.ttRankScore);
              }

              if(temp.nickname.length > 6){
                temp.nickname = temp.nickname.substring(0,6) + "...";
              }

              if(!friendsListOpenID[temp["openid"]]){
                friendsListOpenID[temp["openid"]] = true;
                if (self._initParam["myopenID"] && self._initParam["myopenID"] == temp["openid"]) {//过滤自己
                } else {
                  loadUIData.push(temp)
                }
              }
          });

          // 降序排序
          loadUIData.sort((a, b)=>{
              return b.ttRankScore - a.ttRankScore;
          })
          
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
        } else {
            // 已加载则直接渲染数据
            doEndCallFunc(this._allData);
        }
    }

    // 获取用户等级
    getUserLevel(score){
      let level = 0;
      for(let i = 0; i < this._rankConfig.length - 1; i++){
          let item = this._rankConfig[i];
          if(score >= item["startRange"] && score <= item["endRange"]){
              level = item["level"];
              break;
          }
      }
      return Number(level);
  }

    //注册按钮事件
    registerItemEvent() {
        let self = this;
        let btnInvide = Layout.getElementsByClassName("listItemInRoom");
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
        let btnInvide = Layout.getElementsByClassName("listItemInRoom");
        let self = this;
        btnInvide.forEach((item, key) => {
            self.__removeClickEvent(item);
        })
    }

    //邀请按钮点击事件
    onClickInvide(e, data) {
        if(this._shareCanvasEnable){
            let share = this._initParam["shareOptions"];
            share["imageUrl"] = "comm/img_share_common.jpg"
            if (data["openid"] && share) {
                bodyData.shareMessageToFriend(data["openid"], share)
            }
        }
    }
    
    // 共享画布是否响应
    enable(data){
        this._shareCanvasEnable = data == "true" ? true : false;
    }
}

module.exports = new friendListInRoom();