const Layout = require('../engine').default;
const BaseClass = require('../BaseClass');
const friendListData = require('../friendListData');
const AbyUtils = require('../AbyUtils');
const bodyData = require('../bodyData');

// 模板
function anonymous(all, myself, type, sentlist, myFriendBeSentRecords, mySendTimes, rebateData, isOpen) {
    var iconUrl = 'openDataContext/friendRankList/img/icon@.png';
    var rankUrl = 'openDataContext/friendRankList/img/@.png';
    var textUrl = 'openDataContext/friendRankList/img/txt@.png';
    var out = '<view class="container" id="main">';
    // 列表
    out +='<view class="list">';
    var arr1 = all
    if (arr1 && arr1.length > 0) {
        out +='<scrollview class="friendRankList" scrollY="true">';
        var item, index = -1, l1 = arr1.length - 1;
        while (index < l1) {
            item = arr1[index += 1];
            if(index == 0){
              out += '<view class="listItem"><image class="activeBg" src="openDataContext/friendRankList/img/bgRankFirst.png"><view class="rank"><image class="' + ("rankIcon" + (index + 1) ) + '" src="' + (rankUrl.replace("@", index + 1)) + '"></image>';
            }else if(index <= 2){
                out += '<view class="listItem"><image class="activeBg"><view class="rank"><image class="' + ("rankIcon" + (index + 1) ) + '" src="' + (rankUrl.replace("@", index + 1)) + '"></image>';
            }else{
                out += '<view class="listItem"><image class="activeBg"><view class="rank"><text class="rankNum" value="' + (index + 1) + '"></text>';
            }   
            out += '</view><image class="avatarUrl" src="' + (item.avatarUrl) + '"></image>\
                        <text class="nickName" value="' + (item.nickname) + '"></text>\
                        <view class="rankBg">\
                          <image class="iconImg" src="' + (iconUrl.replace("@", item.level + 1)) + '"></image>';
                          if(item.currentRank > 0 && item.currentRank <= 200){
                            out += '<image class="textRyImg" src="' + (textUrl.replace("@", item.level + 2)) + '"></image>';
                          }else{
                            out += '<image class="textImg" src="' + (textUrl.replace("@", item.level + 1)) + '"></image>';
                          }
                          out += '<text class="rankScore" value="' + (myself.openid == item.openid ? item.ttRankScore + "分" : "") + '"></text>\
                        </view>';
              if(isOpen){
                out += '<image class="' + (myself.openid == item.openid ? "sendBtn" : "ybBtn sendBtn") +'" src="'+ (sentlist[item.openid] ? "openDataContext/friendRankList/img/img_sent.png" : (myFriendBeSentRecords[item.openid] || mySendTimes >= 3 ? "openDataContext/friendRankList/img/img_sendBan.png" : (rebateData[item.openid] ? "openDataContext/friendRankList/img/img_rebate.png" : "openDataContext/friendRankList/img/img_send.png"))) + '"></image>';
              }
              out += '</image></view>';
        }
        out += '</scrollview>';
    }else{
      out += '<view class="friendRankList"><image class="noData" src="openDataContext/friendRankList/img/noData.png"></image></view>';
    }
    
    out += '<view class="myRank">'
    
    if(myself.rank == 0){
        out += '<view class="myListItem"><view class="rank"><text class="noInRank" value="未上榜"></text>';
    }else{
        out += '<view class="myListItem"><view class="rank"><text class="rankNum myRankNum" value="' + myself.rank + '"></text>';
    }   
    out += '</view><image class="avatarUrl" src="' + (myself.avatarUrl) + '"></image>\
                <text class="nickName myNickName" value="' + (myself.nickname) + '"></text>\
                <view class="rankBg">\
                  <image class="iconImg" src="' + (iconUrl.replace("@", myself.level + 1)) + '"></image>';
                  if(myself.currentRank > 0 && myself.currentRank <= 200){
                    out += '<image class="textRyImg" src="' + (textUrl.replace("@", myself.level + 2)) + '"></image>';
                  }else{
                    out += '<image class="textImg" src="' + (textUrl.replace("@", myself.level + 1)) + '"></image>';
                  }
                  out += '<text class="rankScore myRankScore" value="' + (myself.ttRankScore + "分") + '"></text>\
                </view>';
    out += '</view></view></view></view>';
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


class friendRankList extends BaseClass {
    constructor() {
        super("friendRankList")
    }

    // 天梯积分配置
    _rankConfig = [];
    /** 游戏好友 */
    _allData = [];
    /** 游戏好友 */
    _loadStatus = 0; // 0: 未加载  1：加载中  2：已加载
    /** 初始化参数 */
    _initParam = null;
    /** 定时器句柄 */
    _timer = '';
    /** 我的操作记录 */
    _myCloudStorage = {"receiveRecords":[],"sendRecords":[],"sendCount":0};
    /** 我的赠送记录 */
    _mySendRecords = {};
    /** 我的好友赠送记录 */
    _myFriendRecords = [];
    /** 我的好友被赠送次数 */
    _myFriendBeSentRecords = {};
    /** 我的天梯数据*/
    _myScore = {};
    /** 赠送按钮是否响应*/
    _btnEnable = true;
    /** 共享画布是否响应标识 */
    _shareCanvasEnable = true;
    /** 互动开关 */
    _isOpen = 0;

     /** 加载所有好友数据 */
     loadAllData(callback) {
      let self = this;
      let doEndCallFunc = function (resultGameArray) {
          self._allData = resultGameArray;
          if (callback && typeof (callback) == "function") {
              callback(self._allData)
          }
      }

      // 获取赠送的托管数据
      bodyData.getFriendCloudStorage([new Date().toDateString()], (res)=>{
        if (res) {
          self._myFriendRecords = res && res.data;
          self._myFriendRecords.forEach((item, index) => {
            if(item.openid == self._initParam["userInfo"]["myOpenId"]){
              // 我自己的互动数据
              if(item.KVDataList && item.KVDataList.length){
                self._myCloudStorage = JSON.parse(item['KVDataList'][0]['value'])
                if(!self._myCloudStorage.sendRecords){
                  self._myCloudStorage.sendRecords = [];
                }
              }else{
                self._myCloudStorage = {"receiveRecords":[],"sendRecords":[],"sendCount":0};
              }
            }
            // 处理所有人的互动数据
            if(item.KVDataList && item.KVDataList.length){
              let value = JSON.parse(item['KVDataList'][0]['value'])
              self._myFriendBeSentRecords[item.openid] = value.receiveRecords.length >= 3;
            }else{
              self._myFriendBeSentRecords[item.openid] = false;
            }
          })
        }
        // 获取好友排名数据
        friendListData.init(doEndCallFunc, ['ttScoreRank']);
      });
    }

    /** 对外：初始化操作 */
    init(param, callback) {
        this._allData = null;
        this._allUIData = null;
        this._gameFriend = [];
        this._initParam = param;
        this._isOpen = param && param['open'] | 0;
        this._shareCanvasEnable = true;
        this.loadAllData(callback);
    }

    /** 渲染界面 */
    reloadUI(param, callback) {
        this._rankConfig = param["rankConfg"];
        let gameFriends = [];
        let myScore = {};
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
              if(item.KVDataList.length > 0){
                let temp = {};
                item.KVDataList.forEach( kv => {
                  if(kv.key === "ttScoreRank"){
                      temp = Object.assign(temp, item);
                      temp.ttRankScore = kv.value;  // 将天梯积分放外面，方便后续排序
                      temp.level = self.getUserLevel(temp.ttRankScore);  // 获取积分等级
                  }else if(kv.key === "ttRank"){
                    temp.currentRank = kv.value;
                  }
                });
                if(temp.ttRankScore){
                  gameFriends.push(temp)
                }
              }else{
                let temp = item;
                temp.ttRankScore = 0;
                temp.level = self.getUserLevel(temp.ttRankScore);
                gameFriends.push(temp)
              }
          });
            // 降序排序
            gameFriends.sort((a, b)=>{
                return b.ttRankScore - a.ttRankScore;
            })

            for(let i = 0; i< gameFriends.length; i++){
              if(gameFriends[i]["nickname"].length > 6){
                gameFriends[i]["nickname"] = gameFriends[i]["nickname"].substring(0,6) + "...";
              }
              if(gameFriends[i]["openid"] == param["userInfo"]["myOpenId"]){
                myScore = gameFriends[i];
                myScore["rank"] = i + 1;
              }
            }

            if(Object.keys(myScore).length === 0){
                myScore["rank"] = 0;
                myScore["ttRankScore"] = 0;
                myScore["level"] = self.getUserLevel(myScore.ttRankScore);
                myScore["avatarUrl"] = param["userInfo"]["myHeadImgUrl"];
                myScore["nickname"] = param["userInfo"]["myNickName"];
                if(myScore["nickname"].length > 6){
                  myScore["nickname"] = myScore["nickname"].substring(0,6) + "...";
                }
            }

            // 只取前50名
            if(gameFriends.length > 50){
                gameFriends.length = 50;
            }
            console.log('gameFriends', gameFriends)
            self._allUIData = { data: gameFriends };
            // 获取赠送记录数据
            self._mySendRecords = {}
            self._myCloudStorage.sendRecords.forEach(function(item){
              self._mySendRecords[item['toOpenid']] = true
            })
            // 获取回赠数据
            let rebateData = {}
            self._myCloudStorage.receiveRecords.forEach(item => {
              if(!self._mySendRecords[item['fromOpenid']]){
                rebateData[item['fromOpenid']] = true
              }
            })
            self._myScore = myScore;
            let uiData = anonymous(gameFriends, myScore, param['type'], self._mySendRecords, self._myFriendBeSentRecords, Object.keys(self._mySendRecords).length, rebateData, self._isOpen);
            if (callback && typeof (callback) == "function") {
              Layout.clear();  
              callback(uiData);
            }
        }
        
        this.init(param, doEndCallFunc)
    }

    // 获取用户等级
    getUserLevel(score){
      let level = 0;
      for(let i = this._rankConfig.length - 1; i >= 0; i--){
          let item = this._rankConfig[i];
          if(score >= item["startRange"]){
              level = item["level"];
              break;
          }
      }
      return Number(level);
    }

    registerItemEvent() {
        let self = this;
        let btnInvide = Layout.getElementsByClassName("sendBtn");
        let clickFunc = AbyUtils.handler(this, this.onClickInvide);
        btnInvide.forEach((item, key) => {
            if (item.id != null && self._allUIData && self._allUIData.data && self._allUIData.data[Number(key)]) {
                let _data = self._allUIData.data[Number(key)];
                self.__registerClickEvent(item, clickFunc, _data, key);
            }
        })
    }

    //邀请按钮点击事件
    onClickInvide(e, data, index) {
      if(!this._shareCanvasEnable){
        // 当前页面未展示，禁止点击事件
        return;
      }
      if(!this._btnEnable){
        // 避免快速多次点击
        return;
      }
      let self = this;
      if(this._mySendRecords[data['openid']]){
        // 赠送过了
        return;
      }

      if(Object.keys(self._mySendRecords).length >= 3){
        // 今日赠送次数已用完
        return;
      }

      this._btnEnable = false;

      // 获取赠送的托管数据
      bodyData.getFriendCloudStorage([new Date().toDateString()], (res)=>{
        if (res) {
          self._myFriendRecords = res && res.data;
          self._myFriendRecords.forEach((item, index) => {
            // 处理所有人的互动数据
            if(item.KVDataList && item.KVDataList.length){
              let value = JSON.parse(item['KVDataList'][0]['value'])
              self._myFriendBeSentRecords[item.openid] = value.receiveRecords.length >= 3;
            }else{
              self._myFriendBeSentRecords[item.openid] = false;
            }
          })
        }
        
        if(this._myFriendBeSentRecords[data['openid']]){
          // 该好友被赠送次数已达上限了
          let sendBtns = Layout.getElementsByClassName("sendBtn");
          if(sendBtns[index].src == "openDataContext/friendRankList/img/img_send.png" || sendBtns[index].src == "openDataContext/friendRankList/img/img_rebate.png"){
            sendBtns[index].src = "openDataContext/friendRankList/img/img_sendBan.png"
          }
          return;
        }
        
        bodyData.modifyFriendInteractiveStorage({
            key: '1',
            opNum: 1,
            operation: 'add',
            toUser: data.openid,
            title: self._myScore["nickname"] + '给你点赞啦，快去邮箱领银币吧！',
            imageUrl: "comm/img_shareYB.jpg",
            success: function(res){
              let sendBtns = Layout.getElementsByClassName("sendBtn");
              // 记录赠送信息
              self._mySendRecords[data['openid']] = true
              // 改变被赠送者按钮状态为“已赠送”
              sendBtns[index].src = "openDataContext/friendRankList/img/img_sent.png"
              // 校验自己的赠送次数是否用完
              if(Object.keys(self._mySendRecords).length >= 3){
                sendBtns.forEach(item => {
                  if(item.src == "openDataContext/friendRankList/img/img_send.png" || item.src == "openDataContext/friendRankList/img/img_rebate.png"){
                    item.src = "openDataContext/friendRankList/img/img_sendBan.png"
                  }
                })
              }
            },
            fail: function(res){
              console.log('modifyFriendInteractiveStorage fail', res);
            },
            complete: function(res){
              self._btnEnable = true;
            }
        })
      });   
    }

    // 共享画布是否响应
    enable(data){
      this._shareCanvasEnable = data == "true" ? true : false;
  }
    
}

module.exports = new friendRankList();