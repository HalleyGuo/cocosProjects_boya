import * as fs from 'fs-extra';
import { join } from 'path';
import { gameCfg } from './builder';


async function deleteFolderFiles(filePath: string): Promise<void> {
    try {
        if (!await fs.existsSync(filePath)) {
            console.log("build-copy-subgame-res: 文件不存在", filePath)
            return;
        }

        let stat  = await fs.statSync(filePath);
        if (stat.isDirectory()){
            const files = await fs.readdir(filePath);

            for (const file of files) {
                const path = join(filePath, file)
                if ((await fs.statSync(path)).isDirectory()) {
                    await deleteFolderFiles(path);
                } else {
                    await fs.removeSync(path);
                }
            }
            await fs.rmdirSync(filePath);
        }else{
            await fs.removeSync(filePath);
        }

    } catch (err) {
        console.error(`build-copy-subgame-res: Error deleting files from folder: ${filePath}`, err);
    }
}

export async function copyRes(gameName:string){
    if (!gameName){
        console.log("build-copy-subgame-res: gameName is null")
        return
    }
    
    let cfg = (gameCfg as any).removePath || []
    
    let rootPath = join(__dirname, '../../../')
    for (let i = 0; i < cfg.length; i++) {
        let path = cfg[i]
        await deleteFolderFiles(join(rootPath, path))
    }
    await Editor.Message.request("asset-db", "refresh-asset", "db://assets")

    fs.copySync(rootPath + "channel/" + gameName, rootPath)
    await Editor.Message.request("asset-db", "refresh-asset", "db://assets")
}
