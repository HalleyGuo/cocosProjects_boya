import { AssetInfo } from "../@types/packages/asset-db/@types/public";
import { gameCfg } from "./builder";
import { copyRes } from "./copyRes";

export function onCreateMenu(assetInfo: AssetInfo) {
    
};

export function onAssetMenu(assetInfo: AssetInfo) {
	let menu = []
	let cfg = (gameCfg as any).gameCfg || []
	cfg.forEach(element => {
		menu.push({
			label: element.label,
			click() {
			  copyRes(element.value)
			},
		})
	});

	return [
		{
			label: '拷贝游戏资源',
			enabled: true,
			submenu:menu
		},
	];
};

export function onDBMenu(assetInfo: AssetInfo) {
	return onAssetMenu(assetInfo)
}