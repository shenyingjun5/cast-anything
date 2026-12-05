# Runtime and availability

| Component | Status and role |
| --- | --- |
| Agent skill | Instructions and CLI discovery helpers. It does not provide a media engine or grant access. The skill release is distributed through this repository's [Releases](https://github.com/shenyingjun5/cast-anything/releases). |
| Desktop-hosted mode | The existing macOS and Windows Desktop implementations host casting. CLI and MCP stdio connect to the running Desktop; availability and platform support depend on the installed build. Official installer release and final package verification are separate from implementation. |
| Standalone CLI | Some CLI builds offer an explicit compatibility mode. It is bound to the CLI process and is not a durable independent runtime. A lightweight CLI may not include it. It is never a silent fallback for Desktop. |
| Independent runtime | Durable macOS and Windows runtimes are planned, not released functionality. |
| Mac App Store | A separate distribution path requires its own signed, sandboxed package verification. Do not assume the direct Desktop CLI is available inside a Store app. |

The running host's `get_status` and advertised tools are the source of truth. A client disconnect or CLI exit in Desktop-hosted mode does not itself stop the Desktop session. The agent should refresh session identity before writes, preserve the original target on retries, and inspect the operation or session if a result is uncertain.

Skill ZIPs and future verified installers share this repository's Releases page. Each component has its own versioned tag. Installer releases will identify the supported operating system and architecture and include integrity checks and setup instructions.
