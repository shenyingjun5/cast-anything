# 兼容性与状态

macOS 和 Windows 的 Desktop Host 已有实现；CLI 和 MCP stdio 控制正在运行的兼容 Desktop。实际安装包、权限和工具可用性必须核对，不能把源码实现当成已验证安装包。独立持久运行时仍在规划；显式 standalone 兼容模式与 CLI 进程生命周期绑定，且不是每个 CLI 都包含。Mac App Store 需单独验证正式签名与沙箱包。

以运行中 Host 的 `get_status` 和实际声明的工具为准；未声明或未授权的能力不可调用。接收端格式和呈现也需实际核对。
