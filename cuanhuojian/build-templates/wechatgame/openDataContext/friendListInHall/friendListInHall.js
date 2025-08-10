const Layout = require('../engine').default;
const BaseClass = require('../BaseClass');
const friendListData = require('../friendListData');
const AbyUtils = require('../AbyUtils');
const bodyData = require('../bodyData');

// 模板
function anonymous(all) {
    var out = '<view class="containerInHall" id="mainInHall">';
    out +='<view class="listInHall"><scrollview class="friendListInHall" scrollY="true">';
    var arr1 = all
    if (arr1) {
        var item, index = -1, l1 = arr1.length - 1;
        while (index < l1) {
            item = arr1[index += 1];
            out += '<view class="listItem"><image class="avatarUrl" src="' + (item.avatarUrl) + '"></image></view>';
        }
    }
    out += '</scrollview></view></view>';
return out;
}

function loadingText() {
    var out =  '<view class="container" id="main">\
                    <view class="friendRankList loadingMain">\
                        <text class="loadingText" value="加载中..."></text>\
                    </view>\
                </view>';
    return out;
}


class friendListInHall extends BaseClass {
    constructor() {
        super("friendListInHall")
    }


    /** 游戏好友 */
    _allData = [];
    _gameFriend = [];
    /** 初始化参数 */
    _initParam = null;
    /** 定时器句柄 */
    _timer = '';

     /** 加载所有好友数据 */
     loadAllData(callback) {
      let self = this;
      let doEndCallFunc = function (resultGameArray) {
          self._allData = resultGameArray;
          if (callback && typeof (callback) == "function") {
              callback(self._allData)
          }
      }

      // 获取好友排名数据
      friendListData.init(doEndCallFunc, ['ttScoreRank']);
    }

    /** 对外：初始化操作 */
    init(param, callback) {
        this._allData = null;
        this._allUIData = null;
        this._gameFriend = [];
        this._initParam = param;
        this._shareCanvasEnable = true;
        this.loadAllData(callback);
    }

    /** 渲染界面 */
    reloadUI(param, callback) {
        this._rankConfig = param["rankConfg"];
        let gameFriends = [];
        // 首次调用先显示文字
        if(this._allData === null){
            // 先显示加载中文字
            let loadingUI = loadingText();
            if (callback && typeof (callback) == "function") {
                callback(loadingUI);
            }
        }
        let self = this;
        
        let doEndCallFunc = (userData)=>{
            let list = userData || [];
            list.forEach( item => {

                if(item.nickname.length > 6){
                    item.nickname = item.nickname.substring(0,6) + "...";
                }

                if(item.KVDataList.length > 0){
                  item.KVDataList.forEach( kv => {
                    if(kv.key === "ttScoreRank"){
                        let temp = item;
                        temp.ttRankScore = kv.value;  // 将天梯积分放外面，方便后续排序
                        gameFriends.push(temp)
                    }
                  });
                }else{
                  let temp = item;
                  temp.ttRankScore = 0;
                  gameFriends.push(temp)
                }
            });
            // 降序排序
            gameFriends.sort((a, b)=>{
                return b.ttRankScore - a.ttRankScore;
            })

            // 只取前50名
            if(gameFriends.length > 50){
                gameFriends.length = 50;
            }

            self._allUIData = { data: gameFriends };
            
            let uiData = anonymous(gameFriends);
            if (callback && typeof (callback) == "function") {
              Layout.clear();  
              callback(uiData);
            }
        }
        
        this.init(param, doEndCallFunc)
    }
    
    registerItemEvent() {
       
    }
    // 共享画布是否响应
    enable(data){
      this._shareCanvasEnable = data == "true" ? true : false;
  }
    
}

module.exports = new friendListInHall();