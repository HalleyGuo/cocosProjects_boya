import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**济南够级 */
    GJ = 1,
}

/**app自定义配置 */
let ClientConfig ={

    [ChannelType.GJ]: (isIos)=>{
        // 济南够级
        ClientInfo.deviceInfo.AppId = isIos ? 46901000 : 46903000;
        ClientInfo.deviceInfo.CurrentGameID = 900; // 默认的游戏id    
        ClientInfo.deviceInfo.GameIds = [900,203]; // 当前支持的游戏ID 
        ClientInfo.deviceInfo.GameVersions = {'900':1, '203': 349}; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wx636a7299a4793fc0"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450245702"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "济南够级"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2016]1140号 ISBN 978-7-89988-963-3  著作权登记号：2015SR163855"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "济南广场";
        ClientInfo.deviceInfo.regionTx = "山东";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "番";
        ClientInfo.deviceInfo.adunitId = "adunit-36e700f2cc9d854e"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 44269336; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1203557659; // 腾讯广告数据源id
        ClientInfo.deviceInfo.is_support_private = true; // 是否支持私人房
        ClientInfo.deviceInfo.PlayerNum = 6; // 玩家人数
        ClientInfo.deviceInfo.user_action_set_id = 0; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.secret_key = ''; // 腾讯广告投放SDK secret_key
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.GJ;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}