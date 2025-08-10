:: 根据渠道拷贝资源文件
set curPath=%cd%
@REM :: 获取当前目录的名称
@REM set "lj=%~p0"
@REM set "lj=%lj:\= %"
@REM for %%a in (%lj%) do set fload=%%a
 
:: 项目的根目录
for %%I in ("%CD%\..") do set RootPath=%%~fI

echo curPath=%curPath%
echo RootPath=%RootPath%
:: 渠道名称： 飞小鸡： fxjmj ； 个旧麻将： gejiumj ； 普洱麻将： puermj； 楚雄麻将： chuxiongmj ； 卡心五： kxwmj
set channelName=kxwmj

del /s/q %RootPath%\assets\package\sound\audio_game\chatxiaobo
del /s/q %RootPath%\assets\package\sound\audio_game\chatxiaoya
del /s/q %RootPath%\assets\package\sound\audio_game\xiaobo
del /s/q %RootPath%\assets\package\sound\audio_game\xiaoya
del /s/q %RootPath%\assets\package\sound\audio_game\px\xiaobo
del /s/q %RootPath%\assets\package\sound\audio_game\px\xiaoya

:: 替换渠道差异文件
xcopy %cd%\%channelName%\assets %RootPath%\assets /s/e/y
xcopy %cd%\%channelName%\build-templates %RootPath%\build-templates /s/e/y
pause