/**
 * Name = Config
 * URL = db://assets/config/Config.ts
 * Time = Wed Apr 06 2022 16:07:18 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 */

import { ResolutionPolicy, sp } from "cc";
import { EDITOR } from "cc/env";
import { ClientInfo, GameNetType } from "./ClientInfo";

/** 网络地址配置 */
export interface inf_AppUrlConf {
    /** 自定义命名 */
    Name: string,
    /** socket地址 */
    Socket: any,
    /** wb地址 */
    Web: any,
    /** 下载地址 */
    DownLoad?: string,
    /** H5地址 */
    H5?: string,
}

/** 系统应用配置 */
export const SystemConf = {
    //设计分辨率
    DEV_SIZE: { width: 1280, height: 720 },
    //微信平台右边UI空隙
    WX_RIGHT_SPANCE_X: 100,
}

/** 游戏内的开关配置 */
export const GameSwitchConf = {
    // HeadUpload: false, // true: 屏蔽头像上传
    CustomizeChatSwitch: true, // true：屏蔽自定义聊天入口
    // NickSwitch: false, // true：昵称过滤
    // NickModify: true, // 是否允许修改昵称
    // slotGameSwitch : true, // 小游戏是否关闭
    // ReportSwitch: false, // true：开启点击失败上报，false：默认不上报
    // LocationSwitch: false, // 定位相关功能
    GameOverShare: true,         //游戏结算分享开关
    ShopFlag : true,            //商城开关，true：显示商城并且可支付
    GameActivitySwitch: true, // 游戏内是否显示活动入口
}

/**应用显隐 */
export enum APPState {
    SHOW,
    HIDE,
}

/**应用配置 */
export class GameConfig {

    private static _instance = null;
    public static get instance(): GameConfig {
        if (!this._instance || this._instance == null) {
            this._instance = new GameConfig();
        }
        return this._instance;
    }

    /** 地址配置 */
    public static ServerUrlConf: { [key: number]: inf_AppUrlConf } = {
        /** 测试服 */
        [GameNetType.NET_TEST]: {
            /** 自定义命名 */
            Name: "测试服",
            /** Web地址 */
            Web: "http://192.168.201.78/dfqp/index.php",
            /** socket */
            Socket: "ws://192.168.203.219:10102",
        },
        /** 预发布 */
        [GameNetType.NET_DEV]: {
            Name: "预发布",
			Web: "http://192.168.201.78/dfqp/index.php",
			Socket: "wss://dfnewaccess01.boyaa.com/",
        },
        /** 正式服 */
        [GameNetType.NET_ONLINE]: {
            Name: "正式服",
			Web: "https://mvsnspus01.ifere.com/ddfqp/index.php",
			Socket: "wss://dfnewac01.ifere.com/",
        }
    }
    /** 游戏帧率 */
    private _AppFPS = 60;
    /** 应用显示状态 */
    private _ApplicationState: APPState = APPState.SHOW;
    /** 适配模式 */
    private _ResolutionPolicyType = ResolutionPolicy.UNKNOWN;

    //应用显示状态
    set ApplicationState(state: APPState) {
        this._ApplicationState = state
    }
    //获取应用显示状态
    get ApplicationState() {
        return this._ApplicationState
    }
    /** 设置适配模式 */
    set ResolutionPolicyType(type) {
        this._ResolutionPolicyType = type;
    }
    //获取适配模式
    get ResolutionPolicyType() {
        return this._ResolutionPolicyType;
    }
    /** 获取当前网络地址配置 */
    get AppUrlConf(): inf_AppUrlConf {
        return GameConfig.ServerUrlConf[ClientInfo.CurrowServer];
    }
    /** 设置游戏帧率 */
    set FPS(num: number) {
        this._AppFPS = num;
    }
    /** 设置游戏帧率 */
    get FPS() {
        return this._AppFPS;
    }

    /** 是否线上 */
    isOnlineServer(): boolean {
        return ClientInfo.CurrowServer == GameNetType.NET_ONLINE;
    }
    

    //当前类日志输出
    public print = function (...args: any[]) {
        console.log(`【${this._className}】`, ...args);
    }
}

if (EDITOR) {
    // 重写update方法 达到在编辑模式下 自动播放动画的功能
    sp.Skeleton.prototype['update'] = function (dt) {
        if (EDITOR) {
            ['engine']["_animatingInEditMode"] = 1;
            ['engine']["animatingInEditMode"] = 1;
        }
        if (this.paused) return;
        dt *= this.timeScale * sp['timeScale'];
        if (this.isAnimationCached()) {
            // Cache mode and has animation queue.
            if (this._isAniComplete) {
                if (this._animationQueue.length === 0 && !this._headAniInfo) {
                    let frameCache = this._frameCache;
                    if (frameCache && frameCache.isInvalid()) {
                        frameCache.updateToFrame();
                        let frames = frameCache.frames;
                        this._curFrame = frames[frames.length - 1];
                    }
                    return;
                }
                if (!this._headAniInfo) {
                    this._headAniInfo = this._animationQueue.shift();
                }
                this._accTime += dt;
                if (this._accTime > this._headAniInfo.delay) {
                    let aniInfo = this._headAniInfo;
                    this._headAniInfo = null;
                    this.setAnimation(0, aniInfo.animationName, aniInfo.loop);
                }
                return;
            }
            this._updateCache(dt);
        } else {
            this._updateRealtime(dt);
        }
    }
}