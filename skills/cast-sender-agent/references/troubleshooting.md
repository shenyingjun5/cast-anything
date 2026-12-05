# 故障处理

| 现象 | 处理 |
| --- | --- |
| Desktop 不可达 | 核对兼容 Desktop 正在运行、CLI 来自匹配安装位置；不要静默切换 standalone。 |
| `APP_HOST_PACKAGE_MISMATCH` | 当前 CLI 与运行中的 Desktop 来自不同安装包。用运行中的 App 在「设置 → Agent 访问 → CLI 与 MCP 配置」重新导出路径。CLI 使用该包自带的绝对路径，必要时更新 `CAST_SENDER_CLI`。 |
| 工具不可用 | 重新读取 `get_status`，核对版本和授权。 |
| 找不到设备或名称重复 | 重新发现并核对网络；多个匹配项请用户确认唯一目标。 |
| 目录权限不足 | 在 Desktop 按提示由用户授权所需目录，不绕过权限。 |
| 请求超时或结果未知 | 先查原 operation 和 session；相同意图重试保持原 request ID、参数与 target，不盲目重发写操作。 |
| MCP 无工具 | 核对配对、profile、授权和 `mcp --stdio` 配置。 |
| 无法打开控制面板 | 核对 `show_cast_controls` 是否可用。宿主无法内嵌时，查看 `web_control.available` 和 `reason`。缺少可用链接时继续用工具控制。 |

Resolver 通过 `--version` 识别 CLI。用 `status` 核对当前 Host，再用 `mcp doctor` 的 `ready` 检查配置是否就绪。

系统凭据库需要确认时由用户处理；不要读取 token 或绕过系统确认。
