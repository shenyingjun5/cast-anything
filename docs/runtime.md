# Runtime and availability

| Component | Status and role |
| --- | --- |
| Agent Skill | Guides discovery, tool selection, operation checks, and when to offer controls. The ZIP contains instructions, references, and CLI discovery helpers. [Skill prerelease](https://github.com/shenyingjun5/cast-anything/releases/tag/skill/cast-sender-agent/v0.1.0) |
| Desktop-hosted mode | The existing macOS and Windows Desktop implementations host casting. CLI and MCP stdio connect to the running Desktop; availability and platform support depend on the installed build. Official installer release and final package verification are separate from implementation. |
| MCP Apps | The MCP server exposes the session-bound HTML resource on demand. A compatible AI client renders it and relays button actions to the same casting tools. |
| Local browser control | The Desktop runtime serves the shared panel through its enabled loopback HTTP listener. The runtime issues a short-lived control link for the current session. |
| Standalone CLI | Some CLI builds offer an explicit compatibility mode. It is bound to the CLI process and is not a durable independent runtime. A lightweight CLI may not include it. It is never a silent fallback for Desktop. |
| Independent runtime | Durable macOS and Windows runtimes are planned, not released functionality. |
| Mac App Store | A separate distribution path requires its own signed, sandboxed package verification. Do not assume the direct Desktop CLI is available inside a Store app. |

The running host's `get_status` and advertised tools are the source of truth. A client disconnect or CLI exit in Desktop-hosted mode does not itself stop the Desktop session. The agent should refresh session identity before writes, preserve the original target on retries, and inspect the operation or session if a result is uncertain.

The MCP App and local Web panel share HTML, JavaScript, and controls. The MCP App sends actions through the AI client's MCP Apps bridge. The Web panel sends actions through the loopback HTTP bridge. The Desktop runtime owns authorization, session state, and playback for both. A browser-only client can use an authorized local link returned by `show_cast_controls` or `panel show`; text and tools remain available when the runtime provides no link.

Skill ZIPs and future verified installers share this repository's Releases page. Each component has its own versioned tag. Installer releases will identify the supported operating system and architecture and include integrity checks and setup instructions.

## npm Runtime installer catalog

The npm package runs the same `setup` command through npm and npx. Setup checks the native Runtime CLI, registers the selected local MCP host, then reports whether a reload is required. The host always launches the installed native CLI from its stable path.

For a Windows Runtime release, add one approved entry keyed by Node's architecture (`x64` or `arm64`) to `setup/runtime-releases.json`. Each entry records the exact GitHub release `tag`, installer `file`, length in `bytes`, `sha256`, and Windows leaf certificate `signerThumbprint`. Verify the installer uses the per-user `LabiCastRuntime` directory and supports unattended `/S` before populating the catalog. Rebuild the npm tarball and retest the exact catalog and installer bytes. An empty catalog lets the preview use an already installed Runtime.

See the [roadmap](roadmap.md) for completed validation and open work.
