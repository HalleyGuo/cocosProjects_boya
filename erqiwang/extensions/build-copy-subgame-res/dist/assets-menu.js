"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onDBMenu = exports.onAssetMenu = exports.onCreateMenu = void 0;
const builder_1 = require("./builder");
const copyRes_1 = require("./copyRes");
function onCreateMenu(assetInfo) {
}
exports.onCreateMenu = onCreateMenu;
;
function onAssetMenu(assetInfo) {
    let menu = [];
    let cfg = builder_1.gameCfg.gameCfg || [];
    cfg.forEach(element => {
        menu.push({
            label: element.label,
            click() {
                (0, copyRes_1.copyRes)(element.value);
            },
        });
    });
    return [
        {
            label: '拷贝游戏资源',
            enabled: true,
            submenu: menu
        },
    ];
}
exports.onAssetMenu = onAssetMenu;
;
function onDBMenu(assetInfo) {
    return onAssetMenu(assetInfo);
}
exports.onDBMenu = onDBMenu;
