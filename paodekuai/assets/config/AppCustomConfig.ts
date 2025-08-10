import { ClientInfo } from "./ClientInfo";

enum ChannelType {
    /**打滚子 */
    DGZ = 1,
    /**济南够级 */
    GJ = 2,
    /**丹东红十 */
    HS = 3,
    /**欢乐跑得快 */
    PDK = 4,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.DGZ]: (isIos)=>{
        // 打滚子
        ClientInfo.deviceInfo.AppId = isIos ? 45001000 : 45003000;
        ClientInfo.deviceInfo.CurrentGameID = 202; // 默认的游戏id    
        ClientInfo.deviceInfo.GameVersion = 1; // 默认的游戏版本号  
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
    },
    [ChannelType.GJ]: (isIos)=>{
        // 济南够级
        ClientInfo.deviceInfo.AppId = isIos ? 46901000 : 46903000;
        ClientInfo.deviceInfo.CurrentGameID = 900; // 默认的游戏id    
        ClientInfo.deviceInfo.GameVersion = 1; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wx636a7299a4793fc0"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450245702"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "济南够级"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2016]1140号 ISBN 978-7-89988-963-3  著作权登记号：2015SR163855"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "大连广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "番";
        ClientInfo.deviceInfo.adunitId = "adunit-36e700f2cc9d854e"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 44269336; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1203557659; // 腾讯广告数据源id
        ClientInfo.deviceInfo.is_support_private = true; // 是否支持私人房
        ClientInfo.deviceInfo.PlayerNum = 6; // 玩家人数
    },
    [ChannelType.HS]: (isIos)=>{
        // 丹东红十
        ClientInfo.deviceInfo.AppId = isIos ? 47801000 : 47803000;
        ClientInfo.deviceInfo.CurrentGameID = 210; // 默认的游戏id    
        ClientInfo.deviceInfo.GameVersion = 24; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wxe7545ac3ffe365c0"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450267409"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "丹东红十"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2017]1628号 ISBN 978-7-7979-5130-2  著作权登记号：2016SR376253"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "丹东广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-94d43978d7eb8226"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 46672778; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1205138571; // 腾讯广告数据源id
    },
    [ChannelType.PDK]: (isIos)=>{
        // 丹东红十
        ClientInfo.deviceInfo.AppId = isIos ? 48901000 : 48903000;
        ClientInfo.deviceInfo.CurrentGameID = 38; // 默认的游戏id    
        ClientInfo.deviceInfo.GameVersion = 24; // 默认的游戏版本号  
        ClientInfo.deviceInfo.WX_AppID = "wx2a77f648a6194fc5"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450292069"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "欢乐跑得快"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2017]8084号 ISBN 978-7-498-01099-5  著作权登记号：2017SR374059"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "云南广场";
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-e2b6c765fa046c2d"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 49620948; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1206583891; // 腾讯广告数据源id
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.PDK;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}