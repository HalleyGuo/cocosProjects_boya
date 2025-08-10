import { AssetManager, Component, Node, Scene, SceneAsset, _decorator, director } from 'cc';
import { resourceLoader } from '../../utils/ResourceLoader';
const { ccclass, property, menu } = _decorator;



/**
 * Name = mainSceneCtr
 * URL = db://assets/launcher/mainSceneCtr.ts
 * Time = Sat Apr 02 2022 17:39:10 GMT+0800 (中国标准时间)
 * Author = xueya
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('mainSceneCtr')

//方便编辑器识别的菜单项目
@menu('scenes/mainSceneCtr')

export class mainSceneCtr extends Component {

    //游戏根节点
    @property(Node)
    gui: Node = null!;

    //bg
    @property(Node)
    bg: Node = null!;

    //logo
    @property(Node)
    logo: Node = null!;


    nextScene: string;

    onLoad() {
        // SchedulerManager.instance.unscheduleAll();
        //通知:sys周期变化
        // EventManager.dispatch(AppEvent.SYS_APP_LIFE, GConstants.AppRunLife.MainScence);
        // EventManager.dispatch(AppEvent.SYS_SHOW_OR_HIDE, APPState.SHOW)
        this.bg.active = true
        this.logo.active = true
        // this.initBase();
        this.nextScene = "runScene"
        //预加载
        // director.preloadScene(this.nextScene);
    };

    start() {
        // LayerManager.reload(this.gui)
        this.scheduleOnce(()=>{
            this.lodeBasePackage();
        })
    };

    //销毁
    onDestroy() {
    };

    lodeBasePackage(){
        resourceLoader.loadBundle("base", (err, bundle: AssetManager.Bundle) => {
            if (err) {
                console.log("加载base包失败",err)
                return;
            }
            console.log("加载base包成功")
            this.enterGameScene();
        });
    }

    //进入场景
    enterGameScene() {
        // resourceLoader.loadBundle("base");
        // director.preloadScene(this.nextScene, (error: null | Error, sceneAsset?: SceneAsset) => {
        //     if (!error) {
        //         director.loadScene(this.nextScene, (error: null | Error, scene?: Scene) => {
        //             if (scene) {
        //                 console.log(`进入场景成功`)
        //             }
        //         })
        //     } else { 
        //         console.log(`进入场景失败`)
        //     }
        // });
        
        resourceLoader.load("login", "prefab/loginPrefab")
        director.preloadScene(this.nextScene, (error: null | Error, sceneAsset?: SceneAsset) => {
            if (!error) {
                director.loadScene(this.nextScene, (error: null | Error, scene?: Scene) => {
                    if (scene) {
                        console.log(`进入场景成功`)
                    }
                })
            } else { 
                console.log(`进入场景失败`)
            }
        });
    };
}
