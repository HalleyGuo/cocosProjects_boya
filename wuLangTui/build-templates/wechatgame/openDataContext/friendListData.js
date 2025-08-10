const bodyData = require('./bodyData');

const friendListData = {

    /** 数据加载状态 0：未加载  1：加载中  2：已加载*/
    loadStatus: 0,
    /** 所有的数据 */
    allData: {},
    /** 定时器 */
    timer: '',

    /** 对外：初始化操作 */
    init(callback) {
        let self = this;
        let endback = function (res) {
            if (res) {
                self.allData = res && res.data || [];
                callback && callback(self.allData);
                // console.log('好友数据self.allData', self.allData);
            }
            self.loadStatus = 2;
        }

        if (this.loadStatus == 0) {
            this.loadStatus = 1;
            bodyData.getFriendCloudStorage(['ttScoreRank', 'ttRank', 'baconRank'], endback, () => {
                self.loadStatus = 0;
            })
        } else if (this.loadStatus == 2) {
            callback && callback(this.allData);
        } else {
            if (this.timer) {
                clearInterval(this.timer)
            }
            this.timer = setInterval(() => {
                if (self.loadStatus == 2) {
                    callback && callback(self.allData);
                    clearInterval(self.timer);
                    self.timer = '';
                }
            }, 300)
        }
    },

    /** 对外：重新加载数据 */
    reLoad(callback) {
        let self = this;
        let endback = function (res) {
            if (res) {
                self.allData = res && res.data || [];
                callback && callback(self.allData);
            }
        }
        bodyData.getFriendCloudStorage(['ttScoreRank', 'ttRank', 'baconRank'], endback);
    },



    /** 获取数据 */
    getData() {
        return this.allData;
    },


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
}

module.exports = friendListData;