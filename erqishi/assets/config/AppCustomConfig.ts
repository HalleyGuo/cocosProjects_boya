import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**打滚子 */
    DGZ = 1,
    /**济南够级 */
    GJ = 2,
    /**丹东红十 */
    HS = 3,
    /**窜火箭 */
    CHJ = 5,
    /**贰柒拾 */
    EQS = 7,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.CHJ]: (isIos)=>{
        // 窜火箭
        ClientInfo.deviceInfo.AppId = isIos ? 49201000 : 49203000;
        ClientInfo.deviceInfo.CurrentGameID = 1703; // 默认的游戏id  
        ClientInfo.deviceInfo.GameIds = [1703, 203]; // 游戏id列表 
        ClientInfo.deviceInfo.GameVersions = {'1703':24, '203': 349}; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wxe79d77bff1d7ad8a"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450292051"; // 支付应用ID   
        ClientInfo.deviceInfo.regionTx = "辽宁";
        ClientInfo.deviceInfo.AppName = "窜火箭"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2017]582号 ISBN 978-7-7979-4191-4  著作权登记号：2016SR312658"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;     
        ClientInfo.deviceInfo.squareName = "盘锦广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-e114a7479363a898"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 49371524; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1206497017; // 腾讯广告数据源id
        ClientInfo.deviceInfo.user_action_set_id = 1206497017; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.secret_key = '6cadf98c568d8f9bef047372d7cc193e'; // 腾讯广告投放SDK secret_key
    },
    [ChannelType.EQS]: (isIos)=>{
        // 贰柒拾
        ClientInfo.deviceInfo.AppId = isIos ? 50801000 : 50803000;
        ClientInfo.deviceInfo.CurrentGameID = 9; // 默认的游戏id   
        ClientInfo.deviceInfo.GameIds = [9, 203]; // 游戏id列表 
        ClientInfo.deviceInfo.GameVersions["9"]  = 1
        ClientInfo.deviceInfo.GameVersions["203"]  = 349; // 默认的游戏版本号 
        ClientInfo.deviceInfo.WX_AppID = "wx2bf2e3f57c7b9745"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450347764"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "博雅贰柒拾"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2015]399号 ISBN 978-7-89988-295-5  著作权登记号：2014SR076683"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "四川广场";
        ClientInfo.deviceInfo.regionTx = "四川"// 区域
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-271e4aae5c6c6253"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 57451304; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1211615502; // 腾讯广告数据源id
        ClientInfo.deviceInfo.secret_key = '84c7810e147f12a46744a0a7dc0364e0'; // 腾讯广告投放SDK secret_key
        ClientInfo.deviceInfo.user_action_set_id = 1211615502; // 腾讯广告投放SDK数据源id
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.EQS;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}