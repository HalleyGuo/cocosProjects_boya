# Cocos Creater

## 开发规范

### 编码规范

- 所有 ts 文件命名时使用文件名和类名一致,如类名 场景文件 LoginScene 那么文件名即 LoginScene.meta 相对应的脚本组件为 LoginSceneCtr.ts

- 类名、变量名尽可能使用有意义的英文，类名使用帕斯卡命名法，变量名使用骆驼式命名法.

- 函数与函数间、以及一些定义之间加上空行

- 对外接口必须写上完整注释与参数含义 返回值

- 特殊单词简写采用大写，例如 UI,IM

- 常量、消息号定义时用大写，单词间 \_ 分割 eg:BROADCAST_USER_OPERATION = 0x5012, --广播玩家可以有的操作

- 函数参数不超过三个，超过三个的采用 数组 作为参数集合(不定类型：name:any 不定参数:name?:String)

- 函数内的临时变量、文件内的局部函数都加上 let 限定词

- 函数与函数间、以及一些定义之间加上空行

- 每一个资源或代码文件都会在该目录下生成唯一的.meta的文件与之对应,移动删除时应将对应的.meta文件一起移动 复制时则不需要,复制完成后则需要重新打开Creater,由Creater自动生成唯一.meta文件

### git 提交规范
- ***creater独有的.meta文件不要忘记提交 此为唯一文件的标识

- 遵循 Gitflow 工作流(https://morningspace.github.io/tech/git-workflow-4/)

- 每次开发都创建相应的分支进行工作,分支带上相应的前缀

  - feature 新功能 eg: feature/login
  - bugfix bug 修复 eg: bugfix/action
  - refactor 代码重构 eg: refactor/IM
  - docs 文档整理 eg: docs/account

- 每次提交按照 功能点/改动内容/核心算法 等分清文件所属，不要一次提交大量的文件

- 每次提交的 commit 应该清晰明了，并附带上相应的前缀

  - fix: 表示修复 bug
  - feat: 新增功能
  - refactor: 重构优化
  - docs: 文档变革，只是修改了文档注释，不涉及代码内容变化，包含格式
  - v: v 标签表示版本，例如 v1.0.1:

- 不要直接合并，使用 rebase 都相应分支代码，再合并. 例如为了开发某个功能基于 develop 创建了 feature/Feed 分支. 开完完成相应功能，不要直接合并到 develop 分支. 而是先 rebase develop, 此时把多余的 commit 合并，比如 login 功能开发完，测试的时候，有很多零碎的提交，就需要 Squash all,把 commit 合并。最后再 merge 到 develop

### 框架解析

### 分包配置
  - resource : 8
  - hall : 5
  - game : 5
  - gameres：6
  - login : 1
  - activity : 7
  
	