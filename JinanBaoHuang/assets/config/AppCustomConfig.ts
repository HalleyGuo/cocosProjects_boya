import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**打滚子 */
    DGZ = 1,
    /**济南够级 */
    GJ = 2,
    /**济南保皇 */
    BH = 3,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.BH]: (isIos)=>{
        // 保皇
        ClientInfo.deviceInfo.AppId = isIos ? 47901000 : 47903000;
        ClientInfo.deviceInfo.CurrentGameID = 905; // 默认的游戏id    
        ClientInfo.deviceInfo.GameIds = [905, 203]; // 游戏id列表
        ClientInfo.deviceInfo.GameVersions = {'905':1, '203':349}; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wx13ca70bf7c0225a0"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450272838"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "保皇"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2016]1143号 ISBN 978-7-89988-966-4  著作权登记号：2015SR163372"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "济南广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "番";
        ClientInfo.deviceInfo.adunitId = "adunit-9d4dac02c3a2c4f0"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 47214660; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1205514306; // 腾讯广告数据源id
        ClientInfo.deviceInfo.is_support_private = true; // 是否支持私人房
        ClientInfo.deviceInfo.PlayerNum = 5; // 玩家人数
        ClientInfo.deviceInfo.user_action_set_id = 0; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.secret_key = ''; // 腾讯广告投放SDK secret_key
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.BH;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}