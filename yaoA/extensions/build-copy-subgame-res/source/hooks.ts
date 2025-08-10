import { BuildHook, IBuildResult, IBuildTaskOption } from '../@types';
import { copyRes } from './copyRes';

interface IOptions {
    needCopy: string;
    selectGame: string;
}

const PACKAGE_NAME = 'build-copy-subgame-res';

interface ITaskOptions extends IBuildTaskOption {
    packages: {
        'build-copy-subgame-res': IOptions;
    };
}

function log(...arg: any[]) {
    return console.log(`[${PACKAGE_NAME}] `, ...arg);
}

export const throwError: BuildHook.throwError = true;

export const load: BuildHook.load = async function() {
    
};

export const onBeforeBuild: BuildHook.onBeforeBuild = async function(options: ITaskOptions, result: IBuildResult) {
    if (options.packages[PACKAGE_NAME].needCopy === "true"){
        await copyRes(options.packages[PACKAGE_NAME].selectGame)
    }else if (options.packages[PACKAGE_NAME].needCopy !== "fal"){
        console.log("build-copy-subgame-res: Error 是否拷贝选项错误");
    }
};

export const onBeforeBuildAssets: BuildHook.onBeforeCompressSettings = async function(options: ITaskOptions, result: IBuildResult) {
    // throw new Error('Test onError');
};

export const onBeforeCompressSettings: BuildHook.onBeforeCompressSettings = async function(options: ITaskOptions, result: IBuildResult) {
    
};

export const onAfterCompressSettings: BuildHook.onAfterCompressSettings = async function(options: ITaskOptions, result: IBuildResult) {
    
};

export const onAfterBuild: BuildHook.onAfterBuild = async function(options: ITaskOptions, result: IBuildResult) {

};

export const unload: BuildHook.unload = async function() {
    console.log(`[${PACKAGE_NAME}] Unload cocos plugin example in builder.`);
};

export const onError: BuildHook.onError = async function(options, result) {
    // Todo some thing
    console.warn(`${PACKAGE_NAME} run onError`);
};

export const onBeforeMake: BuildHook.onBeforeMake = async function(root, options) {
    console.log(`onBeforeMake: root: ${root}, options: ${options}`);
};

export const onAfterMake: BuildHook.onAfterMake = async function(root, options) {
    console.log(`onAfterMake: root: ${root}, options: ${options}`);
};