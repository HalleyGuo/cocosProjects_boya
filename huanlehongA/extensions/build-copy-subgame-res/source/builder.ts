
import * as fs from 'fs-extra';
import { join } from 'path';
import { BuildPlugin } from '../@types';


export const load: BuildPlugin.load = function() {
    console.debug('cocos-build-template load');
};

export const unload: BuildPlugin.load = function() {
    console.debug('cocos-build-template unload');
};


export const configs: BuildPlugin.Configs = {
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
                        {label:"拷贝", value:"true"},
                        {label:"不拷贝", value:"fal"},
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

export let gameCfg = {}

async function loadCfg() {
    try {
        const data = await fs.readJsonSync(join(__dirname, "../cfg.json"));
        Object.assign(gameCfg, data)
        configs["*"].options.selectGame.render.items = data.gameCfg
        console.log("build-copy-subgame-res:load cfg success!");
    } catch (err) {
        console.error(`build-copy-subgame-res: Error reading JSON file: ${join(__dirname, "../cfg.json")}`, err);
    }
}

loadCfg()
