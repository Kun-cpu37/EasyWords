# 易背单词 · 电脑版

一个面向初中（仁爱版）英语的**桌面背单词软件**，用 Electron + 原生 HTML/CSS/JS 写成，单文件页面驱动，装完即用、离线可背。

![platform](https://img.shields.io/badge/platform-Windows%2010%2F11-blue) ![electron](https://img.shields.io/badge/Electron-45-47848F) ![license](https://img.shields.io/badge/license-MIT-green)

## 下载安装

不想自己打包的话，直接下现成的安装程序：

**[⬇ 易背单词 1.4.1 安装包（Windows 10/11 x64）](https://github.com/Kun-cpu37/yibei-words/releases/latest)**

双击安装，会自动创建桌面快捷方式。

## 功能

- **六册词书**：七上 / 七下 / 八上 / 八下 / 九上 / 九下，单词表、短语表、句子、课文、收藏本分页管理
- **单元切换**：单词表顶部一排 U1…Un 胶囊按钮，点一下平滑跳到该单元，当前单元高亮
- **三种"遮字"模式**：一键关闭英文+中文（只看音标）、一键关闭中文、一键关闭英文（只看句子），配合背诵 / 默写
- **背诵卡片**：翻转看释义、发音、例句、星标收藏
- **单元 / 全册进度**：已掌握、待背数量与百分比
- **AI 小助手**：右侧独立一列，可填入自己的大模型 API（OpenAI 兼容），随手问词义、语法、造句
- **界面**：OPPO ColorOS 风格的大圆角白卡 + 极淡暖橙微光跟随鼠标，无边框窗口、深浅两套配色
- **本地优先**：全部词库与进度存在本机，不联网也能背；安装包为 NSIS 安装程序，支持覆盖升级

## 运行与打包

```bash
# 安装依赖
npm install

# 开发运行（需要本机已装 Electron 45 或让 electron 从 node_modules 解析）
npm start

# 打 Windows 安装包（NSIS）
npm run dist
```

> 打包默认走 electron-builder 的 `nsis` target，产物输出到 `release/`。
> `package.json` 里的 `build.electronDist` 是作者本机的离线 Electron 目录，**已移除**；想用离线的 Electron 发行包，可自行加回该字段并指向本地解压目录。

## 目录结构

```
src/
  main.js       # 主进程：窗口、无边框、IPC、更新检查
  preload.js    # 预加载脚本，暴露安全的 window 接口
  ai.js         # AI 小助手的请求转发
ui/
  index.html    # 整个界面与词库数据（单页应用）
  app_icon.png  # 应用图标
  audio/        # 单词读音（不随仓库分发，见下）
build/
  icon.ico      # 安装包图标
  installer.nsh # NSIS 自定义脚本
```

## 关于读音与音频

程序的读音逻辑是：先查词 → 音频映射 → 播放 `ui/audio/<id>.mp3`，查不到才回退系统 TTS。

仓库**不包含**任何教材配套录音或第三方 TTS 音频：这些音频的版权属于原出版方 / 各发音服务商，不便随开源代码一起分发。

想要真人发音，请把**你自己合法获得、有权使用**的音频按 `ui/audio/` 下的命名放进去即可：

```
ui/audio/r8u1_001.mp3   # 八上 U1 第 1 个词
```

> **音频使用须知**
> - 只放自己录音、自己购买或已获授权的音频，**不要**把教材配套录音、网课截取音频、其他软件的语音包拷进来。
> - **不要**把这类第三方音频再次上传到本仓库、其他公开仓库、网盘或任何分发渠道，也不要在 issue / PR 里附带音频文件。
> - 音频版权风险与法律责任由放入音频的使用者自负，与本项目作者及 MIT 许可无关。
> - 拿不到可用音频时，软件会自动回退系统语音朗读，功能不受影响。

没有音频时软件仍可正常使用，只是改用系统语音朗读。

词表整理自仁爱版初中英语教材，仅供个人学习使用。

## 许可

[MIT](LICENSE) © 2026 kun

教材文本与配套音频的权利归原出版方所有，不在本许可范围内。
