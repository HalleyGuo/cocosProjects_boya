import { AssetManager, Component, Node, _decorator, assetManager, js, sp } from 'cc';
import { Utils } from '../../../../utils/Utils';
import { LayerManager } from '../layer/LayerManager';
const { ccclass } = _decorator;

/**
 * Name = SpineAniUtils
 * URL = db://assets/framework/manager/SpineAniUtils.ts
 * Time = Tue Sep 20 2022 14:20:23 GMT+0800 (中国标准时间)
 * Author = Tomoe
 *
 * Life: onLoad-->onEnable->start->update->lateUpdate->onDisable->onDestroy
 */

@ccclass('SpineAniUtils')
export class SpineAniUtils {

	/** 骨骼动画资源映射 */
	private static callBackCache = js.createMap(true);
	
	/**
	 * 加载骨骼动画目录
	 * @param bundle 包名
	 * @param Path 
	 * @param delegete 如果delegate被destory了，就不回调了
	 * @param upFunc 进度更新
	 * @param cb 完成回调
	 */
	public static loadSkeleDataInBundle(bundleName: string, path: string, delegete:Component, upFunc: Function = null, cb: Function = null) {
		if (!path) {
			return;
		}

		let loadSkeletonData = function (bundle: AssetManager.Bundle) {
			bundle.load(path, sp.SkeletonData,
				(finished: number, total: number, item) => {
					if (upFunc) {
						upFunc(finished, total, item);
					}
				},
				(err, data: any) => {
					let error = null
					if (err) {
						console.log(err);
						error = err;
					}

					let needCb = true
					if (delegete){
						if (!delegete.isValid){
							needCb = false
						}
					}
					if (needCb && cb) {
						cb(error, data);
					}
				}
			);
		}

		if (assetManager.bundles.has(bundleName)) {
			let bundle = assetManager.bundles.get(bundleName)

			let uuid = bundle.getInfoWithPath(path, sp.SkeletonData)?.uuid
			if (assetManager.assets.has(uuid)) {
				let asset = assetManager.assets.get(uuid)
				if (cb) {
					cb(null, asset);
				}
			}else{
				loadSkeletonData(bundle)
			}
		}else {
		// 自动加载bundle
			assetManager.loadBundle(bundleName, (err, bundle) => {
				if (err) {
					console.log("加载包名出错", err);
					if (cb) {
						cb(err, bundle);
					}
					return;
				}

				loadSkeletonData(bundle)
			})
		}
	}

	/**
	 * 设置动画节点
	 * @param aniNode 要添加的父节点
	 * @param skinData sp.SkeletonData
	 * @param trackIndex {播放的帧位置}
	 * @param name 动画名
	 * @param loop 是否循环 默认 false 不循环
	 * @param premultipliedAlpha 是否预乘 默认 false 不预乘
	 * @param skin 皮肤
	 * @param pos Vec3类型 添加的位置
	 */
	public static createSpineNode(parentNode:Node = null, skinData:sp.SkeletonData, name: string = null, trackIndex: number = 0, loop: boolean = false, premultipliedAlpha: boolean = false, skin: string = null): Node {
		parentNode = parentNode || LayerManager.AnimNode;
		if(parentNode && parentNode.isValid){
			let node: Node = Utils.create_2DNode(name);
			parentNode.addChild(node)
			node.addComponent(sp.Skeleton);
			let skeleton = node.getComponent(sp.Skeleton);
			skeleton.skeletonData = skinData;
			skeleton.premultipliedAlpha = premultipliedAlpha;
			if (skin) {
				skeleton.setSkin(skin);
			}
			if (name) {
				trackIndex = trackIndex || 0;
				skeleton.setAnimation(trackIndex, name, loop);
			}
			return node;
		}
	}
}