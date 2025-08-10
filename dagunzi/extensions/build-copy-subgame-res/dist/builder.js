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
exports.gameCfg = exports.configs = exports.unload = exports.load = void 0;
const fs = __importStar(require("fs-extra"));
const path_1 = require("path");
const load = function () {
    console.debug('cocos-build-template load');
};
exports.load = load;
const unload = function () {
    console.debug('cocos-build-template unload');
};
exports.unload = unload;
exports.configs = {
    '*': {
        hooks: './hooks',
        doc: 'editor/publish/custom-build-plugin.html',
        options: {
            needCopy: {
                label: '是否拷贝',
                description: '不拷贝，则下面选项不影响打包。拷贝则会将channel下对应的资源替换到项目',
                default: "",
                render: {
                    ui: 'ui-select',
                    items: [
                        { label: "拷贝", value: "true" },
                        { label: "不拷贝", value: "fal" },
                    ]
                },
                verifyRules: ['required', "ruleTest"]
            },
            selectGame: {
                label: 'i18n:cocos-build-template.options.selectTest',
                description: 'i18n:cocos-build-template.options.selectTest',
                default: '',
                render: {
                    ui: 'ui-select',
                    items: []
                },
                verifyRules: ['required', "ruleTest"]
            },
        },
        verifyRuleMap: {
            ruleTest: {
                message: '必填',
                func(val, buildOptions) {
                    if (val) {
                        return true;
                    }
                    return false;
                },
            },
        },
    },
};
exports.gameCfg = {};
function loadCfg() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const data = yield fs.readJsonSync((0, path_1.join)(__dirname, "../cfg.json"));
            Object.assign(exports.gameCfg, data);
            exports.configs["*"].options.selectGame.render.items = data.gameCfg;
            console.log("build-copy-subgame-res:load cfg success!");
        }
        catch (err) {
            console.error(`build-copy-subgame-res: Error reading JSON file: ${(0, path_1.join)(__dirname, "../cfg.json")}`, err);
        }
    });
}
loadCfg();
