# 安装和连接

1. 从 [Releases](https://github.com/shenyingjun5/cast-anything/releases) 下载技能发布包和 SHA-256 校验文件，校验后把 `cast-sender-agent` 目录放到本地 Codex 的 `~/.agents/skills/`。Windows 对应 `%USERPROFILE%\.agents\skills\`。
2. 需要兼容的 macOS 或 Windows 蜡笔投屏 Desktop 及对应 CLI。[官方产品页面](https://zknowai.com/zh-CN/products/labicast/)列有 Desktop 下载；请核对实际安装版本包含 Agent 访问入口及匹配 CLI。正式安装包验证并发布后见同一 Releases 页面；已有安装版本必须实际包含并支持该入口。运行 `scripts/resolve-cast-sender.sh` 或 `scripts/resolve-cast-sender.ps1` 定位通过健康检查的 CLI；也可将 `CAST_SENDER_CLI` 设为实际 CLI 的绝对路径。
3. 在运行中的 Desktop「设置 → Agent 访问」开启入口，为每个 Agent 使用独立 profile。按实际需要选择 scopes，示例：

   `cast-sender-cli auth pair --agent-profile codex --client-name Codex --scopes read-device,connect-cast,control,content`

   用户在 App 核对配对编号，批准需要的范围、文件夹和期限。需要投指定窗口时，由用户单独授权相应采集范围。
4. 在 Desktop「设置 → Agent 访问 → CLI 与 MCP 配置」为同一 profile 导出配置，并按客户端说明手动安装。配置使用 CLI 绝对路径和参数 `--agent-profile codex mcp --stdio`，也可运行 `cast-sender-cli --agent-profile codex mcp config` 查看配置。
5. 连接后先调用 `get_status`。Desktop 未运行时，按用户意图打开它；不自动重编或改用 standalone。具体工具以运行版本和授权为准。

凭据存于系统凭据库，不读取或输出 token。系统录屏、网络等权限由用户决定。App 移动后重新导出 CLI 路径。Mac App Store 版本需单独验证，不能假定 App 内有可执行 CLI。上传技能到 ChatGPT 工作区不会在本机安装或连接投屏能力。
