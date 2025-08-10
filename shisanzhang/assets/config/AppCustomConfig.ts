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
    /**要A */
    YA = 5,
    /**十三张 */
    SSZ = 6,
}

/**app自定义配置 */
let ClientConfig ={
    [ChannelType.DGZ]: (isIos)=>{
        // 打滚子
        ClientInfo.deviceInfo.AppId = isIos ? 45001000 : 45003000;
        ClientInfo.deviceInfo.CurrentGameID = 202; // 默认的游戏id  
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
    [ChannelType.HA]: (isIos)=>{
        // 欢乐红A
        ClientInfo.deviceInfo.AppId = isIos ? 49601000 : 49603000;
        ClientInfo.deviceInfo.CurrentGameID = 31406; // 默认的游戏id  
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
    [ChannelType.YA]: (isIos)=>{
        // 要A
        ClientInfo.deviceInfo.AppId = isIos ? 50001000 : 50003000;
        ClientInfo.deviceInfo.CurrentGameID = 3203; // 默认的游戏id   
        ClientInfo.deviceInfo.GameIds = [3203, 203]; // 游戏id列表 
        ClientInfo.deviceInfo.GameVersions["3203"]  = 1
        ClientInfo.deviceInfo.GameVersions["203"]  = 349; // 默认的游戏版本号 
        ClientInfo.deviceInfo.WX_AppID = "wx8877d5f9f04b90e4"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450321279"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "要A"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2017]3117号 ISBN 978-7-7979-6524-8  著作权登记号：2016SR389602"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "丹东广场";
        ClientInfo.deviceInfo.regionTx = "抚顺"// 区域
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-c833887156a70c5c"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 53204951; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1208965886; // 腾讯广告数据源id
        ClientInfo.deviceInfo.secret_key = 'cf97572797bdef27ab30f90891636d74'; // 腾讯广告投放SDK secret_key
        ClientInfo.deviceInfo.user_action_set_id = 1208965886; // 腾讯广告投放SDK数据源id
    },
    [ChannelType.SSZ]: (isIos)=>{
        // 要A
        ClientInfo.deviceInfo.AppId = isIos ? 50201000 : 50203000;
        ClientInfo.deviceInfo.CurrentGameID = 24202; // 默认的游戏id   
        ClientInfo.deviceInfo.GameIds = [24202, 203]; // 游戏id列表 
        ClientInfo.deviceInfo.GameVersions["24202"]  = 1
        ClientInfo.deviceInfo.GameVersions["203"]  = 349; // 默认的游戏版本号 
        ClientInfo.deviceInfo.WX_AppID = "wx8fd9a06a4adffff6"; // 小程序APPID
        ClientInfo.deviceInfo.WX_PayOfferId = "1450328721"; // 支付应用ID   
        ClientInfo.deviceInfo.AppName = "博雅十三张"; // 小程序应用名称     
        ClientInfo.deviceInfo.app_author_info = "新广出审[2017]1992号 ISBN 978-7-7979-5635-2  著作权登记号：2019SR1112944"; //  版号信息
        ClientInfo.deviceInfo.ladderFeature = true;    
        ClientInfo.deviceInfo.squareName = "丹东广场";
        ClientInfo.deviceInfo.regionTx = "广西"// 区域
        ClientInfo.deviceInfo.SettleDaPaixingNum = 3;
        ClientInfo.deviceInfo.unitText = "倍";
        ClientInfo.deviceInfo.adunitId = "adunit-342755d06344f1d2"; // 激励视频广告ID
        ClientInfo.deviceInfo.Txgg_Account_Id = 54003196; // 腾讯广告账户id
        ClientInfo.deviceInfo.Txgg_Action_Set_Id = 1209446580; // 腾讯广告数据源id
        ClientInfo.deviceInfo.secret_key = '6f72cbc1c9df52f8b7143c7396562ca2'; // 腾讯广告投放SDK secret_key
        ClientInfo.deviceInfo.user_action_set_id = 1209446580; // 腾讯广告投放SDK数据源id
    },
}

// 设置当前的地区
let cur_channelType = ChannelType.SSZ;

export class AppCustomConfig {
	public static initCustomConfig(isIos: boolean) {
        // 初始化地区配置
        ClientConfig[cur_channelType](isIos);
    }

}