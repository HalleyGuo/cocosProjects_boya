
/** 网络环境 */
export enum GameNetType {
    NET_DEV, //开发环境
    NET_TEST,  //测试环境
    NET_ONLINE, //外网
}

export const ClientInfo = {
    deviceInfo: {
        platformVer: "",
        machineid: "",
        machineModel: "",
        phoneModel: "",
        guid: "",
        IMSI: "",
        ICCID: "",
        IMEI: "",
        phoneCardType: -1,
        netWorkType: -1,
        signDeviceId: "",
        signMacAddress: "",
        signGuid: "",
        factoryId: "",
        bundleId: "",
        CurrentGameID: 0,
        GameVersions: {},
        GameIds: [],
        AppId: 903000,
        isIOS: false,
        WX_AppID: "wx636a7299a4793fc0",
        WX_PayOfferId: "1450245702",
        AppName: "打滚子",
        HasLaizi: true, // 是否有癞子牌
        Laizi_value:"0x21", // 幺鸡做癞子牌
        HasBugang: true, // 是否有补杠
        SettleDaPaixingNum: 3, // 结算大牌型界面触发倍数（番数)
        unitText:"番",
        app_author_info: "粤网文 [2018]9499-3381号\n新广出审[2016]3699号\nISBN 978-7-7979-2246-3 \n著作权登记号：2016SR284106",//  版号信息
        ladderFeature:false,    //是否支持天梯分
        squareName:"",    //广场名字
        adunitId: "", //激励视频广告ID
        is_support_match: true, // 是否支持比赛
        is_support_private: true, // 是否支持私人房
        regionTx: "大连", // 区域
        PlayerNum: 4, // 玩家数量
        Txgg_Account_Id: 34211454,  // 腾讯广告账户id
        Txgg_Action_Set_Id: 1202025180, // 腾讯广告数据源id
        user_action_set_id: 0, // 腾讯广告SDK账户id
        secret_key: '', // 腾讯广告SDK密钥
        access_token: '', // 腾讯广告API token
    }, // 设备相关
    /** 调试开关 */
	DEBUG: false,
    /** 当前服务器 */
	CurrowServer: GameNetType.NET_ONLINE,
    /** 版本 */
	AppVer: "1.2.34",
    /** 应用名称 */
    get AppName() {
        return ClientInfo.deviceInfo.AppName
    },
    /** 版号信息 */
    get AuthorInfo(){
        return ClientInfo.deviceInfo.app_author_info;
    },
    /** 大厅版本号 */
	HallVer: 2034,
    // 子游戏id
    get CurrentGameID() {
        return ClientInfo.deviceInfo.CurrentGameID
    },
    /** 小程序APPID */
    get WX_AppID(){
        return ClientInfo.deviceInfo.WX_AppID;
    },
    /** 支付应用ID */
    get WX_PayOfferId(){
        return ClientInfo.deviceInfo.WX_PayOfferId;
    },
    /** 支付环境（0:正式 1:沙箱） */
    WX_PayEnv: 0,
    /** 大渠道ID */
    ChannelId: "",
    /** 渠道Key */
    ChannelKey: "",
	/** 平台ID */
	//45003000\203001
	// PlatFormAppID: 45003000, //1603000; 丹东; 203001; 大连  1603000; 丹东  903000; 济南; 2703000; 红河  603000; 自贡 2003000; 曲靖
    /** 区域ID */
    RegionId: 0,
    /** 激励视频广告ID */
    AdVideoUnitId: "",    
    /** 平台ID */
    get isIOS() {
        return ClientInfo.deviceInfo.isIOS
    },
    /** 平台ID */
    get PlatFormAppID() {
        return ClientInfo.deviceInfo.AppId
    },
    /**操作系统版本*/
    get SysVer() {
        return ClientInfo.deviceInfo.platformVer
    },
    /**物理网卡地址*/
    get MachineId() {
        return ClientInfo.deviceInfo.machineid
    },
    /**物理网卡型号*/
    get MachineModel() {
        return ClientInfo.deviceInfo.machineModel
    },
    /**设备机型*/
    get PhoneModel() {
        return ClientInfo.deviceInfo.phoneModel
    },
    /**设备ID*/
    get Guid() {
        return ClientInfo.deviceInfo.guid
    },
    /**设备imsi*/
    get IMSI() {
        return ClientInfo.deviceInfo.IMSI
    },
    /**设备iccid*/
    get ICCID() {
        return ClientInfo.deviceInfo.ICCID
    },
    /**设备iMEI*/
    get IMEI() {
        return ClientInfo.deviceInfo.IMEI
    },

    /**设备SSAID*/
    get SSAID() {
        return ClientInfo.deviceInfo.guid
    },

    /**运营商类型*/
    get PhoneCardType() {
        return ClientInfo.deviceInfo.phoneCardType
    },
    /**网络类型*/
    get NetWorkType() {
        return ClientInfo.deviceInfo.netWorkType
    },
    /**客户端安全码【安卓客户端必填】*/
    get SignDeviceId() {
        return ClientInfo.deviceInfo.signDeviceId
    },
    /**客户端安全码(针对物理网卡地址)*/
    get SignMacAddress() {
        return ClientInfo.deviceInfo.signMacAddress
    },
    /**客户端安全码(针对Guid)*/
    get SignGuid() {
        return ClientInfo.deviceInfo.signGuid
    },
    /**iOS厂商ID*/
    get FactoryId() {
        return ClientInfo.deviceInfo.factoryId
    },
    /**包名*/
    get BundleId() {
        return ClientInfo.deviceInfo.bundleId
    },
    /**是否支持癞子牌*/
    get HasLaizi() {
        return ClientInfo.deviceInfo.HasLaizi
    },
    /**癞子牌的牌值*/
    get Laizi_value() {
        return ClientInfo.deviceInfo.Laizi_value
    },
    /**是否需要显示补杠牌*/
    get HasBugang() {
        return ClientInfo.deviceInfo.HasBugang
    },
    /**玩家人数*/
    get PlayerNum() {
        return ClientInfo.deviceInfo.PlayerNum
    },
    updateADInfo(data){
        // 读取后台配置的广告相关的参数
        if(data["ad_id"]){
            ClientInfo.deviceInfo.Txgg_Account_Id = Number(data["ad_id"]);  // 腾讯广告账户id
        }
        if(data["ad_source_id"]){
            ClientInfo.deviceInfo.Txgg_Action_Set_Id = Number(data["ad_source_id"]); // 腾讯广告数据源id 
            ClientInfo.deviceInfo.user_action_set_id = Number(data["ad_source_id"]); // 腾讯广告投放SDK数据源id
        }
        if(data["ad_sdk_key"]?.length > 0){
            ClientInfo.deviceInfo.secret_key = data["ad_sdk_key"]; // 腾讯广告投放SDK secret_key
        }
        if(data["ad_account_id"]?.length > 0){
            ClientInfo.deviceInfo.adunitId = data["ad_account_id"]; // 激励视频广告ID
        }
        if(data["ad_access_token"]?.length > 0){
            ClientInfo.deviceInfo.access_token = data["ad_access_token"]; // 腾讯广告投放API access_token
        }
    },
}