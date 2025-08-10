import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**打滚子 */
    DGZ = 1,
    /**济南够级 */
    GJ = 2,
    /**丹东红十 */
    HS = 3,
    /**欢乐红A */
    HA = 4,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.HA]: (isIos)=>{
        // 欢乐红A
        ClientInfo.deviceInfo.AppId = isIos ? 49601000 : 49603000;
        ClientInfo.deviceInfo.CurrentGameID = 31406; // 默认的游戏id 
        ClientInfo.deviceInfo.GameIds = [31406,203]; // 当前支持的游戏ID 
        ClientInfo.deviceInfo.GameVersions = {'31406':24, '203': 349}; // 默认的游戏版本号     
        ClientInfo.deviceInfo.WX_AppID = "wx04d6a7ad4a907357"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450302590"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "欢乐红A"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2017]1629号 ISBN 978-7-7979-5132-6  著作权登记号：2016SR404633"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "丹东广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-c5e93228194ca538"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 50670709; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1207046633; // 腾讯广告数据源id
        ClientInfo.deviceInfo.user_action_set_id = 1207046633; // 腾讯广告投放SDK数据源id
        ClientInfo.deviceInfo.secret_key = 'f45ce99541a303e65acbc38983b9f318'; // 腾讯广告投放SDK secret_key
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.HA;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}