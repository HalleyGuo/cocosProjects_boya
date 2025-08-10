import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**打滚子 */
    DGZ = 1,
    /**二七王 */
    EQW = 2,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.DGZ]: (isIos)=>{
        // 打滚子
        ClientInfo.deviceInfo.AppId = isIos ? 45001000 : 45003000;
        ClientInfo.deviceInfo.CurrentGameID = 202; // 默认的游戏id    
        ClientInfo.deviceInfo.GameIds = [202, 203]; // 游戏id列表
        ClientInfo.deviceInfo.GameVersions = {'202':1, '203':349}; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wxd583f39e38cd1083"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450035642"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "打滚子"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "粤网文 [2018]9499-3381号  新广出审[2015]831号  ISBN  978-7-89988-389-1  著作权登记号：2015SR057931"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "大连广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "番";
        ClientInfo.deviceInfo.adunitId = "adunit-b1e3077a695317f8"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 27006033; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1201748761; // 腾讯广告数据源id
        ClientInfo.deviceInfo.user_action_set_id = 1201748761; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.secret_key = '6c52c59d5459e6cbce786cb82e147a5e'; // 腾讯广告投放SDK secret_key
    },
    [ChannelType.EQW]: (isIos)=>{
        // 打滚子
        ClientInfo.deviceInfo.AppId = isIos ?  52201000 : 52203000;
        ClientInfo.deviceInfo.CurrentGameID = 1802; // 默认的游戏id    
        ClientInfo.deviceInfo.GameIds = [1802, 203]; // 游戏id列表
        ClientInfo.deviceInfo.GameVersions = {'1802':1, '203':349}; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wxb0d0643fe7c406e9"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450368286"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "二七王"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2016]3388号  ISBN 978-7-7979-1945-6  著作权登记号：2016SR229265"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "南昌广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "番";
        ClientInfo.deviceInfo.regionTx = "南昌"; // 区域
        ClientInfo.deviceInfo.adunitId = ""; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 0; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 0; // 腾讯广告数据源id
        ClientInfo.deviceInfo.user_action_set_id = 0; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.secret_key = '0'; // 腾讯广告投放SDK secret_key
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.EQW;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}