import os
import subprocess
import sys

tpExe = "C:/Program Files/CodeAndWeb/TexturePacker/bin/TexturePacker.exe"
tpExe = "\"" + tpExe + "\""

dirPath = ""

sourceRootPath = os.path.dirname(__file__)  #Directory where the assets are located
outPutRootPath = os.path.abspath(os.path.join(os.path.dirname(__file__), "..\\assets"))  # File Name without extension
rgb =  "RGBA8888"     # Quality factor
Scale = 1    # factor
Max = 1024  #-Size factor
TextureType = "png" # Type (PNG, PVR.CCZ)
Textureformat = "png"  

def getRelativePath(path1, path2):
    common_prefix = getCommonPrefix(path1, path2)
    path1_remaining = path1[len(common_prefix):]
    path2_remaining = path2[len(common_prefix):]
    if path1_remaining and path2_remaining:
        print("该资源不在散图根目录下")
        return None
    else:
        return path1_remaining or path2_remaining or ""

def getCommonPrefix(path1, path2):
    common_prefix = ''
    arr1 = path1.split("\\")
    arr2 = path2.split("\\")
    for i in range(min(len(arr1), len(arr2))):
        if arr1[i] == arr2[i]:
            common_prefix += arr2[i] + "\\"
        else:
            break
    return common_prefix

def pack_textures(operatePath):
    str1 = operatePath.replace("/", "\\")
    str2 = sourceRootPath.replace("/", "\\")
    # print(str1, str2)
    relative_path = getRelativePath(str1, str2)
    if relative_path is None:
        return
    relative_path = relative_path.replace("/", "\\")
    if relative_path.endswith("\\"):
        relative_path = relative_path[:-1]

    outPath = outPutRootPath + "\\" + relative_path

    print("合图输出路径：", outPath)
    cmd = f"{tpExe} --format cocos2d --maxrects-heuristics best  --enable-rotation  --shape-padding 1 --trim "
    cmd += f"--data \"{outPath}.plist\" --sheet \"{outPath}.{TextureType}\" {operatePath}"

    subprocess.run(cmd, shell=True)

def hasFolderInFolder(operatePath):
    fileList = os.listdir(operatePath)
    for file in fileList:
        filePath = os.path.join(dirPath, file)
        if os.path.isdir(filePath):
            return True
    return False
        
if __name__ == "__main__":
    while True:
        dirPath = input("请拖拽文件夹，或者输入文件夹路径:")

        if os.path.exists(dirPath):
            if os.path.isdir(dirPath):
                if hasFolderInFolder(dirPath):
                    print("该文件夹下有子文件夹")
                else:
                    pack_textures(dirPath)
            else:
                print(dirPath + "is not a folder")
        else:
            print(dirPath + "is not exist")

    