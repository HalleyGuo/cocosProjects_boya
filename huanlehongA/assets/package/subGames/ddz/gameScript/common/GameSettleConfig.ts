

// 算钱的玩法:如,杠钱\番钱\查叫...
const SettleMoneyType = 
{
    Gang : "gang",  //总杠
    OnceGang : "onceGang", //单次杠
    Fan : "fan",
    ChaJiao : "cha_jiao",
    HuaZhu : "hua_zhu",
    PaoQian : "pao_qian",
    MaiDuanMen : "mai_duan_men",
    ChouJiang : "chou_jiang",
    GenZhuang : "gen_zhuang",
    SiLaiZi : "si_lai_zi",
    PeiZhuang : "pei_zhuang",
    MaiMa : "mai_ma",
    DouDiZhu : "dou_di_zhu",
    GangTrans : "gang_qian_zhuan_yi",
    GangReturn : "tui_gang_qian",
    HuangZhuangMoney : "huang_zhuang_qian",
     // 鸡钱
    YaoJi           : "yao_ji",            // 幺鸡
    FanPaiJi        : "fan_pai_ji",        // 翻牌鸡
    ChongFengJi     : "chong_feng_ji",     // 冲锋鸡
    ZeRenJi         : "ze_ren_ji",         // 责任鸡
    JinJi           : "jin_ji",            // 金鸡
    JinChongFenJi   : "jin_chong_feng_ji", // 金冲锋鸡
    JinZeRenJi      : "jin_ze_ren_ji",     // 金责任鸡
    BaoJi           : "bao_ji",            // 包鸡
    WuGuJi          : "wu_gu_ji",          // 乌骨鸡
    ChongFengWuGuJi : "chong_feng_wu_gu_ji",         // 冲锋乌骨鸡
    JinChongFengWuGuJi : "jin_chong_feng_wu_gu_ji",  // 金冲锋乌骨鸡
    ZeRenWuGuJi        : "ze_ren_wu_gu_ji",          // 责任乌骨鸡
    JinZeRenWuGuJi     : "jin_ze_ren_wu_gu_ji",      // 金责任乌骨鸡
    JinWuGuJi          : "jin_wu_gu_ji",     // 金乌骨鸡
    BenJi              : "ben_ji",           // 本鸡
    ShangXiaJi         : "shang_xia_ji",     // 上下鸡
    WaWaJi             : "wa_wa_ji",         // 挖挖鸡
    XingQiJi           : "xing_qi_ji",       // 星期鸡
    YinJi              : "yin_ji",           // 银鸡
    RouBingJi          : "rou_bing_ji",      // 肉饼鸡
    ZhanJi             : "zhan_ji",          // 站鸡
    JinZhanJi          : "jin_zhan_ji",      // 金站鸡
     // 其他钱
    GuanSi          : "guan_si",           // 关死
    ChiPao          : "chi_pao",           // 吃炮
    DiFan           : "di_fan",            // 底番 
    YuanQue         : "yuan_que",          // 原缺
    ChaQue          : "cha_que",           // 查缺  
    ErciXiaZhu      : "erci_zhu_qian",     // 二跑
    OutLaiZi        : "out_lai_zi",        // 出癞子
    ShouQuanChongFengJi : "shou_quan_chong_feng_ji",  //首圈冲锋鸡
    ErQuanChongFengJi  : "er_quan_chong_feng_ji",  //二圈冲锋鸡
    JinShouQuanChongFengJi : "jin_shou_quan_chong_feng_ji", //金首圈冲锋鸡
    JinErQuanChongFengJi : "jin_er_quan_chong_feng_ji", //金二圈冲锋鸡
    BaoTing         : "bao_ting",  //首爆嘴
    MaiPai         : "mai_pai",  //买牌

}

// 结算界面,前端会显示的数据
const CheckItemList = {
    [SettleMoneyType.Gang] : "杠钱" ,   
    [SettleMoneyType.OnceGang] : "杠钱" ,
    [SettleMoneyType.PaoQian] : "点钱" ,
    [SettleMoneyType.ChaJiao] : "查叫" ,
    [SettleMoneyType.MaiDuanMen] : "买断门" ,
    [SettleMoneyType.ChouJiang] : "抽奖" ,
    [SettleMoneyType.GenZhuang] : "跟庄" ,
    [SettleMoneyType.SiLaiZi] : "四癞子" ,
    [SettleMoneyType.PeiZhuang] : "赔庄" ,
    [SettleMoneyType.MaiMa] : "买马" ,
    [SettleMoneyType.DouDiZhu] : "斗地主",
    [SettleMoneyType.HuangZhuangMoney] : "荒庄钱",

    [SettleMoneyType.YaoJi] : "幺鸡",
    [SettleMoneyType.FanPaiJi] : "翻牌鸡",
    [SettleMoneyType.ChongFengJi] : "冲锋鸡",
    [SettleMoneyType.ZeRenJi] : "责任鸡",
    [SettleMoneyType.JinJi] : "金鸡",
    [SettleMoneyType.JinChongFenJi] : "金冲锋鸡",
    [SettleMoneyType.JinZeRenJi] : "金责任鸡",
    [SettleMoneyType.BaoJi] : "包鸡",
    [SettleMoneyType.WuGuJi] : "乌骨鸡",
    [SettleMoneyType.ChongFengWuGuJi] : "冲锋乌骨鸡",
    [SettleMoneyType.JinChongFengWuGuJi] : "金冲锋乌骨鸡",
    [SettleMoneyType.ZeRenWuGuJi] : "责任乌骨鸡",
    [SettleMoneyType.JinZeRenWuGuJi] : "金责任乌骨鸡",
    [SettleMoneyType.JinWuGuJi] : "金乌骨鸡",
    [SettleMoneyType.BenJi] : "本鸡",
    [SettleMoneyType.ShangXiaJi] : "上下鸡",
    [SettleMoneyType.WaWaJi] : "挖挖鸡",
    [SettleMoneyType.XingQiJi] : "星期鸡",
    [SettleMoneyType.YinJi] : "银鸡",
    [SettleMoneyType.RouBingJi] : "肉饼鸡",
    [SettleMoneyType.ZhanJi] : "站鸡",
    [SettleMoneyType.JinZhanJi] : "金站鸡",

    [SettleMoneyType.GuanSi] : "关死",

    [SettleMoneyType.ChiPao] : "吃炮",
    
    [SettleMoneyType.DiFan] : "底番",
    [SettleMoneyType.YuanQue] : "原缺",
    [SettleMoneyType.ChaQue] : "查缺",
    [SettleMoneyType.ErciXiaZhu] : "二跑",
    [SettleMoneyType.OutLaiZi] : "出癞子",
    [SettleMoneyType.ShouQuanChongFengJi] : "首圈冲锋鸡",
    [SettleMoneyType.ErQuanChongFengJi] : "二圈冲锋鸡",
    [SettleMoneyType.JinShouQuanChongFengJi] : "金首圈冲锋鸡",
    [SettleMoneyType.JinErQuanChongFengJi] : "金二圈冲锋鸡",
    [SettleMoneyType.BaoTing] : "首爆嘴",
    [SettleMoneyType.MaiPai] : "买牌",
}

export const GameSettleConfig = {
    SettleMoneyType: SettleMoneyType,
    CheckItemList: CheckItemList,
}