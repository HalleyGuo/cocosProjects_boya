import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**丹东五狼腿 */
    WLT = 1,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.WLT]: (isIos)=>{
        // 大连红五
        ClientInfo.deviceInfo.AppId = isIos ? 50701000 : 50703000;
        ClientInfo.deviceInfo.CurrentGameID = 24; // 默认的游戏id   
        ClientInfo.deviceInfo.GameIds = [24, 203]; // 游戏id列表 
        ClientInfo.deviceInfo.GameVersions = {'24':1, '203': 349}; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wxce95f8a992f64a72"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450354372"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "五狼腿"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2016]3391号 ISBN 978-7-7979-1951-7  著作权登记号：2016SR265697"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "丹东广场";
        ClientInfo.deviceInfo.regionTx = "丹东"// 区域
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-b6c0344e3730bd25"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 57451073; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1211615483; // 腾讯广告数据源id
        ClientInfo.deviceInfo.secret_key = '8f7e989a184aa045a730fa8f162f7ecb'; // 腾讯广告投放SDK secret_key
        ClientInfo.deviceInfo.user_action_set_id = 1211615483; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.is_support_match = false; // 是否支持比赛
        ClientInfo.deviceInfo.is_support_private = false; // 是否支持私人房
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.WLT;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}