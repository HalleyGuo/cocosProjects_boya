"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.copyRes = void 0;
const fs = __importStar(require("fs-extra"));
const path_1 = require("path");
const builder_1 = require("./builder");
function deleteFolderFiles(filePath) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            if (!(yield fs.existsSync(filePath))) {
                console.log("build-copy-subgame-res: 文件不存在", filePath);
                return;
            }
            let stat = yield fs.statSync(filePath);
            if (stat.isDirectory()) {
                const files = yield fs.readdir(filePath);
                for (const file of files) {
                    const path = (0, path_1.join)(filePath, file);
                    if ((yield fs.statSync(path)).isDirectory()) {
                        yield deleteFolderFiles(path);
                    }
                    else {
                        yield fs.removeSync(path);
                    }
                }
                yield fs.rmdirSync(filePath);
            }
            else {
                yield fs.removeSync(filePath);
            }
        }
        catch (err) {
            console.error(`build-copy-subgame-res: Error deleting files from folder: ${filePath}`, err);
        }
    });
}
function copyRes(gameName) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!gameName) {
            console.log("build-copy-subgame-res: gameName is null");
            return;
        }
        let cfg = builder_1.gameCfg.removePath || [];
        let rootPath = (0, path_1.join)(__dirname, '../../../');
        for (let i = 0; i < cfg.length; i++) {
            let path = cfg[i];
            yield deleteFolderFiles((0, path_1.join)(rootPath, path));
        }
        yield Editor.Message.request("asset-db", "refresh-asset", "db://assets");
        fs.copySync(rootPath + "channel/" + gameName, rootPath);
        yield Editor.Message.request("asset-db", "refresh-asset", "db://assets");
    });
}
exports.copyRes = copyRes;
