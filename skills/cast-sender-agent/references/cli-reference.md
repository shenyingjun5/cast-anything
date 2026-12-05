# CLI 参考

默认控制运行中的Desktop Host，不自动启动App。部分 CLI 包含显式 `--standalone` 兼容引擎；它与该进程的生命周期绑定。

先按install.md配对；以下业务命令假设已设置`LABI_CAST_AGENT_PROFILE=codex`，也可逐条加`--agent-profile codex`。只读元信息可匿名查询，但设备／内容／控制不接受匿名调用。

```text
cast-sender-cli auth pair --agent-profile codex --client-name Codex --scopes read-device,connect-cast,control,content,capture-window
cast-sender-cli status
cast-sender-cli devices list
cast-sender-cli devices discover
cast-sender-cli connect --cast-code CODE
cast-sender-cli session
cast-sender-cli cast document --file /absolute/report.pdf --page-index 0
cast-sender-cli document select --job-id ID --page-index 20
cast-sender-cli cast image --file /absolute/a.heic --file /absolute/b.png
cast-sender-cli images state --group-id ID
cast-sender-cli images layout --group-id ID --windows 2 --queue-revision REV
cast-sender-cli images next --group-id ID
cast-sender-cli images viewport --group-id ID --image-id ID --zoom 2
cast-sender-cli cast video --file /absolute/video.mp4
cast-sender-cli control seek --position-ms 30000
cast-sender-cli volume get
cast-sender-cli volume set --value 40
cast-sender-cli mirror sources --kind window
cast-sender-cli mirror start --kind window --source-id ID --quality auto --system-audio true
cast-sender-cli mirror source --kind window --source-id OTHER_ID
cast-sender-cli mirror pause
cast-sender-cli mirror resume
cast-sender-cli events list --limit 64
cast-sender-cli events watch --duration-ms 60000 --interval-ms 1000
cast-sender-cli panel show
cast-sender-cli stop
cast-sender-cli disconnect
cast-sender-cli mcp --stdio
```

镜像Auto默认1080p+Auto；720p／1080p显式Manual。有效尺寸、transport、codec由SDK裁决。来源ID来自当前平台枚举，不能跨设备或按同名标题猜测。

写命令可显式`--target 'JSON'`，否则CLI只抓取一次当前target；`--request-id`绑定同一意图，换参数拒绝。`--no-wait`只返回收据。`operation get --operation-id ID`读取终态，不能把accepted当成功呈现。

events watch输出NDJSON，每行一个完整响应；默认60秒、最长10分钟，间隔250..10000ms。退出只停止观察。它只读有界journal，不采集／恢复／Stop。after必须原样使用Host游标；丢失事件需读session，不重发旧写命令。

结构化错误使用error.code/kind/retryable，不解析人类文案判断类型。运行包可用工具始终以 status 为准。
