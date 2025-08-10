/**
 * 子游戏配置说明文件配置文件
    1、selectGame.ts，调用接口SubGameConfig.ignoreGameLevels过滤需要忽略的子游戏玩法
    2、UIConfig.ts调用
        SubGameConfig.mergeSubGameUIConfigData(UIConfigData); // 合并界面预制体路径配置
        SubGameConfig.mergeGameListUIConfig(GameListUIConfig); // 合并游戏列表配置
    3、GameRes.ts调用
        SubGameConfig.mergeSubGamePackage(GamePackage); // 合并分包包名配置
        SubGameConfig.mergeGameResPreLoad(GameResPreLoad); // 合并分包预加载资源配置
        
 */
export namespace SubGameConfig {
    /** UI出现的类型 */
    export enum inf_LayerType1 {
        Game = "LayerGame",     //游戏界面
        UI = "LayerUI",         //ui界面(相同路径的预制体可同时存在)
        PopUp = "LayerPopUp",   //弹窗(底部有黑色蒙版 屏蔽往下传递点击 多个节点可同时存在 不区分路径)
        Dialog = "LayerDialog", //弹窗(继承LayerPopUp) 该层的节点将一次只显示一个
        DialogTip = "LayerDialogTip", //弹窗(继承LayerPopUp) 该层的节点将一次只显示一个 dialog的子级
        Alert = "LayerAlert",   //系统弹窗(继承LayerPopUp) 该层的节点将一次只显示一个
        Animal = "LayerDialogAnimal",   //动画弹窗(继承LayerPopUp) 该层的节点将一次只显示一个
        NetWindow = "LayerNet",//网络弹窗(继承LayerPopUp)该层的弹窗一次只能显示一个 且删除时会删除队列
        Notify = "LayerNotify", //通知(吐司)同一个路径 会存入队列中 依次弹出
        Guide = "LayerGuide"    //引导层 普通node
    }

    /** UI配置结构体 */
    export interface inf_UIConfig1 {
        /** 预制体路径(必填) */
        prefab: string;
        /** 包名(非必填 默认resource) */
        bundle?: string;
        /** ui类型 */
        layer?: inf_LayerType1;
        animation?: number;
        isSingle?: boolean;
    }


    /** UI配置的数据结构体 */
    export interface inf_UIDataConfig1 {
        /** uiid */
        uiID: any,
        /** 菜单id */
        menuID?: any,
        /** 红点ID */
        reddotID?: any,
        /** 弹窗ID */
        popID?: any,
    }


    // 分包配置
    export const SubGamePackage = {
        SUBGAME_DDZ: "subGame_ddz",
        SUBGAME_DDZ_REMOTE: "subGame_ddz_remote",
    }

    export const ResConfig = {
        //游戏场景界面，子游戏斗地主
        Prefab_GameScene_SubGame_DDZ: { bundle: SubGamePackage.SUBGAME_DDZ_REMOTE, path: "prefab/gameScenePrefab" },
    }

    export class SUBGAMEUIID {
        /** 游戏场景界面，子游戏斗地主*/
        static GameScenePrefab_SubGame_DDZ = 9999;
    }

    // 合并分包配置
    export function mergeSubGamePackage(config){
        Object.keys(SubGamePackage).forEach(key => {
            config[key] = SubGamePackage[key]
        })
    }

    // ====================================================================================
    // 子游戏的预加载资源配置
    let SubGameListUIConfig = {
        [203] : {
            gameUI: SUBGAMEUIID.GameScenePrefab_SubGame_DDZ,
            pkg: 5, // 斗地主的场景ID
        }
    }
    export function mergeGameListUIConfig(config){
        // 合并子游戏的预加载资源配置
        Object.keys(SubGameListUIConfig).forEach(key => {
            config[key] = SubGameListUIConfig[key]
        })
    }

    // ====================================================================================

    let SubGameUIConfigData: { [key: number]: inf_UIConfig1 } = {
        /** 斗地主游戏场景所需要的预制体资源*/
        [SUBGAMEUIID.GameScenePrefab_SubGame_DDZ]: { layer: inf_LayerType1.UI, prefab: ResConfig.Prefab_GameScene_SubGame_DDZ.path, bundle: ResConfig.Prefab_GameScene_SubGame_DDZ.bundle },
    }
    export function mergeSubGameUIConfigData(config){
        // 合并子游戏的预加载资源配置
        Object.keys(SubGameUIConfigData).forEach(key => {
            config[key] = SubGameUIConfigData[key]
        })
    }

    // ====================================================================================
    // 预加载资源配置
    let SubGameResPreLoad = {
        [5]: { // 斗地主场景ID
            package: [SubGamePackage.SUBGAME_DDZ],
            prefab: [
                ResConfig.Prefab_GameScene_SubGame_DDZ,
            ],
        }
    }
    export function mergeGameResPreLoad(config){
        // 合并子游戏的预加载资源配置
        Object.keys(SubGameResPreLoad).forEach(key => {
            config[key] = SubGameResPreLoad[key]
        })
    }

    // 游戏对应需要忽略的玩法ID
    let igonreTabIds = {
        [203] : [5,999], //斗地主游戏需要过滤的玩法标签
    }
    export function number_valueOf(param, d: any = 0) {
        let num = Number(param)
        if (isNaN(num)) {
            return d
        }
        return num
    }

    // 需要忽略的游戏场次
    export function ignoreGameLevels(gameId, tab_id){
        tab_id = number_valueOf(tab_id);
        gameId = number_valueOf(gameId);
        if(igonreTabIds[gameId]){
            let result = igonreTabIds[gameId].filter((id) => id == tab_id);
            return result?.length > 0;
        }
    }

    /**
     * 是否为游戏任务
     * @param id 
     * @returns 
     */
    export function isGameTask(id){
        if(id == 4 || id == 5){
            return true
        }
        return false;
    }
}