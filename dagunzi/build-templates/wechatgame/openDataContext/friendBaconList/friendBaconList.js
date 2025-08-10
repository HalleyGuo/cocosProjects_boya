const AbyUtils = require('../AbyUtils');
const Layout = require('../engine').default;
const BaseClass = require('../BaseClass');
const bodyData = require('../bodyData');
const friendListData = require('../friendListData');

function truncateString(str, num = 6) {
    if (str.length > num) {
        return str.slice(0, num) + "...";
    } else {
        return str;
    }
}

// 模板1
function anonymous(all, myself) {
    // console.log("模板:", all, myself)
    var out = '<view class="container" id="main"><view class="list"><scrollview class="friendRankList" scrollY="true">';
    let yueju = 'openDataContext/friendBaconList/img/reserve2.png'
    let avataBg = 'openDataContext/friendBaconList/img/avatar.png'
    let line = 'openDataContext/friendBaconList/img/line.png'
    for (let i = 0; i < all.length; i++) {
        let obj = all[i]
        // console.log("obj:", obj)
        let avata = obj['avatarUrl']
        let nick = truncateString(obj['nickname'])
        let bacon = obj['ttRankScore'] + '斤'
        let isMe = obj['isMe']
        out += "<view class='listItem'>";

        let medalIcon = 'openDataContext/friendBaconList/img/';
        let medal = ''
        let rank = i + 1
        if (rank >= 1 && rank <= 3) {
            medalIcon += rank + '.png';
            medal = '<image class="abc" src="' + medalIcon + '"></image>'
        } else {
            medal = '<text class="ranktext" value="' + rank + '"></text>'
        }

        //最左边节点123
        let prefix1 = '<view class="mingci">' + medal + '</view>';
        let prefix = '<view class="mingci"><text class="ranktext" value="89"></text></view>';
        out += prefix1

        //左边节点1
        let str = '<view class="leftside">' + '<image class="avatar" src="' + avata + '">' + '</image>' + '</view>'
        out += str
        //中间节点
        out += '<view class="middleSide"><text class="nick" value="' + nick + '"></text><text class="bacon" value="已换购: ' + bacon + '"></text></view>';
        //右边节点
        if (isMe == 0) {
            out += '<view class="rightSide"><image class="reserve" src="' + yueju + '"></image></view>'
        }
        out += '<view class="bottomSide"><image class="line" src="' + line + '"></image></view>'

        out += '</view >'
    }
    out += '</scrollview></view></view>';
    return out;
}


function loadingText() {
    var out = '<view class="container" id="main">\
                    <view class="friendRankList loadingMain">\
                        <text class="loadingText" value="加载中..."></text>\
                    </view>\
                </view>';
    return out;
}


class friendBaconRankList extends BaseClass {
    constructor() {
        super("friendBaconRankList")
    }
    /** 游戏好友 */
    _allData = [];
    /** 共享画布是否响应标识 */
    _shareCanvasEnable = true;
    /** 游戏好友 */
    _loadStatus = 0; // 0: 未加载  1：加载中  2：已加载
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
        friendListData.init(doEndCallFunc);
    }

    /** 对外：初始化操作 */
    init(param, callback) {
        this._initParam = param || {};
        this._allData = null;
        this._allUIData = null;
        this._gameFriend = [];
        this._shareCanvasEnable = true;
        this.loadAllData(callback);
    }

    /** 渲染界面 */
    reloadUI(param, callback) {
        let gameFriends = [];
        let myScore = {};
        // 首次调用先显示文字
        if (this._allData === null) {
            // 先显示加载中文字
            let loadingUI = loadingText();
            if (callback && typeof (callback) == "function") {
                callback(loadingUI);
            }
        }
        let self = this;



        let doEndCallFunc = (userData) => {
            let list = userData || [];
            let period = parseInt(param['period'])
            list.forEach(item => {
                if (item.KVDataList.length > 0) {
                    let flag = 0;
                    for (let i = 0; i < item.KVDataList.length; i++) {
                        if (item.KVDataList[i].key == "baconRank") {
                            let temp = item;
                            let obj = item.KVDataList[i];
                            if (obj.value.length > 0) {
                                if (period < 1) {
                                    temp.ttRankScore = obj.value;
                                } else {
                                    let tArr = obj.value.split('_')
                                    if (tArr[0] == period) {
                                        temp.ttRankScore = tArr[1];
                                    } else {
                                        temp.ttRankScore = 0;
                                    }
                                }
                            } else {
                                temp.ttRankScore = 0;
                            }
                            temp.isMe = 0;
                            temp["shareOptions"] = param['param']["shareOptions"];
                            gameFriends.push(temp)
                            flag = 1;
                            break;
                        }
                    }
                    if (flag == 0) {
                        let temp = item;
                        temp.ttRankScore = 0;
                        temp.isMe = 0;
                        temp["shareOptions"] = param['param']["shareOptions"];
                        gameFriends.push(temp)
                    }

                } else {
                    let temp = item;
                    temp.ttRankScore = 0;
                    temp.isMe = 0;
                    temp["shareOptions"] = param['param']["shareOptions"];
                    gameFriends.push(temp)
                }
            });

            // 降序排序
            gameFriends.sort((a, b) => {
                return b.ttRankScore - a.ttRankScore;
            })
            for (let i = 0; i < gameFriends.length; i++) {
                if (gameFriends[i]["openid"] == param["myOpenId"]) {
                    gameFriends[i]['ttRankScore'] = param['baconNum']
                    gameFriends[i]["isMe"] = 1;
                    myScore = gameFriends[i];
                    myScore["rank"] = i + 1;
                    break;
                }
            }

            gameFriends.sort((a, b) => {
                return b.ttRankScore - a.ttRankScore;
            })
            // 只取前50名
            if (gameFriends.length > 50) {
                gameFriends.length = 50;
            }
            self._allUIData = { data: gameFriends };
            let uiData = anonymous(gameFriends, myScore);
            if (callback && typeof (callback) == "function") {
                Layout.clear();
                callback(uiData);
            }
        }

        this.init(param, doEndCallFunc)

    }




    // 时间戳转日期格式
    timestampToTime() {
        var date = new Date();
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

    // 共享画布是否响应
    enable(data) {
        this._shareCanvasEnable = data == "true" ? true : false;
    }

    //邀请按钮点击事件1
    onClickInvide(e, data) {
        if (data['isMe'] == 1) {
            return
        }
        if (this._shareCanvasEnable) {
            data["shareOptions"]["imageUrl"] = "comm/img_share_common.jpg"
            if (data["openid"] && data["shareOptions"]) {
                bodyData.shareMessageToFriend(data["openid"], data["shareOptions"])
            }
        }
    }

    //卸载按钮事件
    uninstallItemEvent() {
        let btnInvide = Layout.getElementsByClassName("listItem");
        let self = this;
        btnInvide.forEach((item, key) => {
            self.__removeClickEvent(item);
        })
    }

}

module.exports = new friendBaconRankList();