# 兼容性与状态

| 环境 | 已有路径与覆盖范围 |
| --- | --- |
| macOS Desktop | 兼容的直装包可提供随包 CLI、stdio MCP、对话内控制面板和本机 Web 控制。Cast-SDK 历史调试包有面板实机、接收端状态与配置升级证据。 |
| Windows Desktop | Cast-SDK 已在 Windows 11 内部调试包验证原生 CLI、stdio MCP、图片／文档／视频和屏幕／窗口镜像。该包的镜像源声明不支持暂停，命令返回结构化不支持。Windows 的浏览器和真实 MCP Apps 宿主、最终安装器和其他系统版本分别验收。 |
| HarmonyOS 电脑 | Desktop Agent Host、CLI、MCP 与控制面板尚无该路径的验收记录。 |
| Mac App Store | 源码已有本机 HTTP MCP 路径，正式签名、沙箱、文件与采集权限需在 Store 制品上验证。 |
| 独立 Runtime | 持久、无 Desktop 的 Runtime 仍在规划。部分 CLI 的显式 `--standalone` 兼容模式随 CLI 进程退出。 |

支持 MCP Apps 的宿主可加载内嵌控件。Cast-SDK 历史批次有 Codex 面板验收；WorkBuddy 已验证的交互路径为本机 Web。实际客户端版本、Host 版本和权限决定可用入口。

以运行中 Host 的 `get_status` 和实际声明的工具为准；未声明或未授权的能力不可调用。接收端格式和呈现也需实际核对。
