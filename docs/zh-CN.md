# 中文快速上手

Cast Anything 帮助 AI Agent 在获得授权后，将本地图片、视频、PDF 或指定屏幕、窗口投到兼容的大屏，并控制当前会话。

1. 在 [Releases](https://github.com/shenyingjun5/cast-anything/releases) 的 `skill/cast-sender-agent/v0.1.0` 下载 `cast-sender-agent.zip` 和 `cast-sender-agent.zip.sha256`。校验后，将 `cast-sender-agent` 目录解压到 `~/.agents/skills/`，Windows 对应 `%USERPROFILE%\.agents\skills\`。如果 Skill 未出现，重启 Codex。 [Codex Skill 存放位置](https://learn.chatgpt.com/docs/build-skills)
2. 还需安装兼容的蜡笔投屏 Desktop 及配套 CLI。[官方产品页面](https://zknowai.com/zh-CN/products/labicast/)列有 Desktop 下载；请核对实际安装版本包含 Agent 访问入口与匹配 CLI。正式安装包验证后将以独立标签发布在同一个 Releases 页面；以该页面实际发布情况为准。仅安装技能不会安装投屏。
3. 打开 Desktop，在「设置 → Agent 访问」启用入口，为 Agent 单独配对，只批准需要的权限和文件夹。通过 App 的 CLI 与 MCP 配置把同一 profile 接入 Codex。详见[安装和配对](../skills/cast-sender-agent/references/install.md)。
4. 例如对 Codex 说：「使用 `$cast-sender-agent` 把这份 PDF 投到客厅电视。」有多个匹配设备时先确认。格式和控制能力以安装版本、授权和接收端实际支持为准。

将技能上传到 ChatGPT 工作区，不等于在电脑上安装或连接本地投屏能力；仍需要本地运行时和配置好的连接。运行方式与状态见[运行时说明](runtime.md)。
