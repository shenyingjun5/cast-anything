# 安装和连接

从 [Releases](https://github.com/shenyingjun5/cast-anything/releases) 下载并校验技能包，按宿主的 Skill 安装方式加载。在 Codex 中放到 `~/.agents/skills/`，Windows 对应 `%USERPROFILE%\.agents\skills\`。

## 鸿蒙电脑

先确认执行环境是本机鸿蒙电脑。可信宿主的平台信息、系统设置中明确的 HarmonyOS 电脑身份或用户明确指出的本机设备都可作为判断依据。一般的 `linux`／Unix 标识或远程执行环境不能单独证明当前机器是鸿蒙电脑。平台不明确时先核实，再选择对应的安装路径。

先检查当前 Agent 已加载的 Cast Anything／蜡笔投屏连接器。可用时调用 `get_status`，以宿主实际公布的工具和会话状态为准。连接器不可用不代表 App 未安装。通过宿主支持的应用列表检查安装状态。如果 App 已安装但未运行，引导打开电脑端「蜡笔投屏」并重新检查连接。不能检查安装状态时，提示用户在电脑的应用列表检查并打开；仅使用经当前设备及宿主验证的应用链接进行自动唤起。

确认未安装时，引导用户在鸿蒙电脑的华为应用市场搜索「蜡笔投屏」，选择发送端电脑应用并按市场流程安装。应用市场中显示的实际名称和详情页以设备上的结果为准。安装后打开应用，按宿主实际提供的方式检查连接器是否已加载。宿主提供自动配置时只配置当前 Agent；需要重载才提示重开聊天或宿主，出现首次信任时按宿主提示完成。随后实际调用 `get_status` 确认工具可用。

鸿蒙电脑的本机 MCP 传输、CLI 执行、应用链接冷启动和 App 内 H5 入口仍在验收。只有当前安装版本实际公布并能够调用对应工具时才使用。若连接器不可用，说明当前连接状态并给出 App 内已提供的控制入口；尚未验证或未提供时如实说明。请求 H5 时先读取当前会话，并按 [MCP 参考](mcp-reference.md#可选控制面板) 使用实际返回的同机链接。

## npm 和 npx 安装

Cast Anything 的 `setup` 会准备 Runtime 并自动登记当前本机 Agent 的 MCP。支持 WorkBuddy、Codex、Claude Code 和 Cursor。从本机 Agent 内运行时，`setup` 会尝试识别宿主。从普通终端运行时用 `--agent` 指定，或设置 `CAST_ANYTHING_AGENT`。当前可使用本地或 GitHub Releases 提供的 `.tgz` 制品。公开 npm 发布后才能直接用包名。

```text
npx --yes --package "./cast-anything-0.1.0-alpha.0.tgz" -- cast-anything setup --agent workbuddy
npm exec --yes --package "./cast-anything-0.1.0-alpha.0.tgz" -- cast-anything setup --agent workbuddy
```

需要长期使用 `cast-anything` 命令时，可执行 `npm install -g ./cast-anything-0.1.0-alpha.0.tgz`，再执行 `cast-anything setup --agent workbuddy`。`setup --json` 返回 Runtime、配置结果和重载提示。

Windows 会先检查已安装的独立 Runtime。缺少 Runtime 时，只有当前 npm 制品内列出本机架构的官方签名安装器，才会下载、校验大小、SHA-256 和发布者签名，再按用户安装。此预览可复用已有 Windows Runtime，批准的冷安装制品见 [Releases](https://github.com/shenyingjun5/cast-anything/releases)。已安装在其他目录的 Runtime 用 `--runtime-cli` 指定绝对路径。WorkBuddy 首次信任仍在 WorkBuddy 完成。

## 独立 Runtime 和直接配置

使用已安装、来源已核对的官方 Runtime CLI。候选路径以安装回执为准。Windows 按用户安装的路径示例是 `%LOCALAPPDATA%\Programs\LabiCastRuntime\cast-sender-cli.exe`。如未知，运行当前技能的 `scripts/resolve-cast-sender.ps1` 或 `scripts/resolve-cast-sender.sh`，再用解析出的绝对路径运行 `--version`，确认响应中 `data.host_kind` 为 `runtime`。`CAST_SENDER_CLI` 可指向已知安装位置。缺少 Runtime 时，先查 [Releases](https://github.com/shenyingjun5/cast-anything/releases) 是否已提供本平台和架构的官方安装包及校验信息。没有合格制品时说明当前缺少的安装包。

在 Skill 目录执行以下命令。需要 Node.js 20.10 或以上。把 `workbuddy` 替换为实际要连接的宿主，把第二个参数替换成已安装 Runtime CLI 的绝对路径。

```text
node scripts/configure-agent-mcp.mjs workbuddy "<absolute Runtime CLI path>"
node scripts/configure-agent-mcp.mjs workbuddy "<absolute Runtime CLI path>" --apply
```

第一条只检查，第二条写入用户级 `cast-anything` 条目。同一条目重复运行不会重写配置。JSON 文件写入前会保存原字节，现有其他条目和字段保留。同名但指向不同程序或参数时，先在宿主设置中核对现有条目。客户端的连接器信任由宿主管理。

| 宿主参数 | 用户配置 | 写入后 |
| --- | --- | --- |
| `workbuddy` | `~/.workbuddy/mcp.json` 的 `mcpServers` | 重启 WorkBuddy，或在「发现 → 插件 → 我的 → 添加 → 自定义连接器」保存配置触发重载。若提示首次信任，只信任 Cast Anything，再新建聊天。 |
| `codex` | `codex mcp add` 写入 `~/.codex/config.toml`，支持 `CODEX_HOME` | 新建 Codex 聊天或重开 CLI 会话。新会话未加载时重启 Codex。 |
| `claude-code` | `~/.claude.json` 顶层 `mcpServers` | 重开 Claude Code 会话，然后用 `/mcp` 检查。 |
| `cursor` | `~/.cursor/mcp.json` 的 `mcpServers` | 重载 Cursor 窗口，然后在 MCP 设置检查并开新聊天。 |

Windows 上 `~` 是当前系统用户目录。若脚本返回 `disabled`，在宿主的 MCP 设置启用该条目。在重载后的聊天中调用 `get_status` 确认连接。当前聊天已有 CLI 时，可继续同机 CLI 操作。

### 手动录入

没有 Node.js 时，可用宿主设置新增名为 `cast-anything` 的 stdio MCP，`command` 填 Runtime CLI 的绝对路径，参数依序填 `mcp`、`--stdio`。JSON 宿主可按以下结构把一条配置合并到 `mcpServers`。

```json
{
  "mcpServers": {
    "cast-anything": {
      "type": "stdio",
      "command": "<absolute Runtime CLI path>",
      "args": ["mcp", "--stdio"]
    }
  }
}
```

Codex 用户也可直接运行 `codex mcp add cast-anything -- "<absolute Runtime CLI path>" mcp --stdio`。Claude Code 用户可运行 `claude mcp add --transport stdio --scope user cast-anything -- "<absolute Runtime CLI path>" mcp --stdio`。其他宿主请使用其公开的本机 stdio MCP 配置入口。CLI 和 MCP 都使用同一个本机 Runtime 会话，旧版 Desktop 的配对凭据不用于独立 Runtime。

宿主说明见 [WorkBuddy 连接器](https://open.workbuddy.cn/docs/connector)、[Codex MCP](https://developers.openai.com/codex/mcp)、[Claude Code MCP](https://code.claude.com/docs/en/mcp) 和 [Cursor MCP](https://cursor.com/guides/coding-agent-mcp)。

## 旧版 Desktop Host

如果只能使用带 Agent 访问入口的旧版 [蜡笔投屏 Desktop](https://zknowai.com/zh-CN/products/labicast/)，按以下流程连接现有 Desktop Host。

1. 在运行中的 Desktop「设置 → Agent 访问」开启入口，为每个 Agent 使用独立 profile。按实际需要选择 scopes。

   `cast-sender-cli auth pair --agent-profile codex --client-name Codex --scopes read-device,connect-cast,control,content`

   用户在 App 核对配对编号，批准需要的范围、文件夹和期限。需要投指定窗口时，由用户单独授权相应采集范围。
2. 在 Desktop「设置 → Agent 访问 → CLI 与 MCP 配置」为同一 profile 导出配置，并按客户端说明手动安装。配置使用 CLI 绝对路径和参数 `--agent-profile codex mcp --stdio`，也可运行 `cast-sender-cli --agent-profile codex mcp config` 查看配置。
3. 连接后先调用 `get_status`。具体工具以运行版本和授权为准。

凭据存于系统凭据库，不读取或输出 token。系统录屏、网络等权限由用户决定。App 移动后重新导出 CLI 路径。Mac App Store 版本需单独验证，不能假定 App 内有可执行 CLI。上传技能到 ChatGPT 工作区不会在本机安装或连接投屏能力。
