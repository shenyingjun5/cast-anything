# Cast Anything roadmap

Status as of 2026-12-05. The current public release is the [Agent Skill v0.1.0 prerelease](https://github.com/shenyingjun5/cast-anything/releases/tag/skill/cast-sender-agent/v0.1.0). Cast-SDK acceptance below refers to specific Desktop development builds and receivers. Check the installed host for current capabilities.

## Shared CLI and MCP contract

| Workflow | CLI | MCP | Cast-SDK validation to reuse |
| --- | --- | --- | --- |
| Discover and connect | `status`, `devices list`, `devices discover`, `connect`, `session` | `get_status`, `get_devices`, `discover_devices`, `select_device`, `get_session` | Desktop pairing, scoped access, and the shared discovery and connection path. Check target identity when several displays match. |
| Photos and documents | `inspect`, `cast image`, `images …`, `cast document`, `document select` | `inspect_content`, `cast_images`, `get_image_state`, `set_image_layout`, `control_images`, `cast_document`, `select_document_page` | macOS receiver and interactive panel evidence. Windows 11 internal tests rendered PDF, DOCX, and PPTX and verified photo layout, stable selection, zoom, and reset. |
| Video and volume | `cast video`, `control play/pause/seek`, `volume get/set` | `cast_video`, `control_playback`, `get_receiver_volume`, `set_receiver_volume` | Windows 11 verified five finite-video rounds, including natural end, replay, and stop. macOS verified seek/pause/resume and panel rate synchronization with the receiver. |
| Screen and window mirroring | `mirror sources/capabilities/start/state/source/audio` | `list_mirror_sources`, `get_mirror_capabilities`, `start_mirror`, `get_mirror_state`, `control_mirror` | Both desktop platforms have receiver evidence. Source switching, audio, and pause/resume depend on the source and receiver. The tested Windows source reported that live suspend was unavailable. |
| Operations and observation | `operation get/cancel`, `events list/watch`, `stop`, `disconnect` | `get_operation`, `cancel_operation`, `get_events`, `cast://desktop/state`, `stop`, `disconnect` | Reuse the same session identity, request ID, operation receipt, and SDK state checks. Cast-SDK verified stale-target rejection and session continuity after MCP EOF. |
| Playlists and optional controls | `media state/set/next/previous`, `panel show` | `get_media_playback`, `set_media_playback`, `show_cast_controls` | macOS verified actual MCP Apps controls and the Web panel. On 2026-12-08, Windows WorkBuddy 5.12.3 returned a clickable H5 link in a real chat against E6. A fresh link opened in WorkBuddy's built-in browser, showed page 6 of 8, and advanced the same document to page 7. |

The [CLI reference](../skills/cast-sender-agent/references/cli-reference.md) and [MCP reference](../skills/cast-sender-agent/references/mcp-reference.md) describe the public invocation patterns. Reuse the command and state contract across compatible hosts. Qualify capture permission, transport, formats, and receiver behavior on the target build.

## Open work

| Work | Completion evidence |
| --- | --- |
| Validate the public Skill with current installers | Load the packaged Skill in a clean client, resolve and pair the bundled CLI on macOS and Windows, then run discovery, a file cast, one control action, and stop against a receiver. Verify revoke and compare the final installer bytes with the tested builds before release. |
| Qualify the npm/npx distribution | `npm exec` and `npx` use the same `setup` entry point for Runtime discovery and per-agent MCP registration. Complete the cold-install acceptance with an approved signed Windows installer, pin its release metadata in the npm artifact, and qualify the exact public tarball. |
| Complete panel coverage by host and channel | Verify Windows Web and a real MCP Apps host separately, including unsupported UI, link unavailable, and stale session cases. Validate the Mac App Store HTTP path on its signed sandbox build, including file and capture permissions. |
| Deliver a persistent independent runtime | Implement and qualify the runtime without the Desktop App. Reuse the CLI/MCP command contract, session and operation semantics, and control panel assets. Verify start, reconnect, stop, permission handling, and installer lifecycle. The process-bound `--standalone` mode is a separate compatibility path. |
| Qualify HarmonyOS PC | Run the consumer AppGallery, app-hosted Runtime, WorkBuddy, H5 and CLI milestones below, and publish support only for the qualified paths. |

The current Skill update documents the shared commands, current and compatibility panel resource URIs, and the Web-to-text fallback. The [runtime overview](runtime.md) describes which component owns each interface.

## HarmonyOS PC release and Skill roadmap

Consumer installation starts in Huawei AppGallery. The first PC integration uses the existing LabiCast sender application and its native casting runtime. A future lightweight Runtime app would need its own supported distribution, signing, lifecycle and acceptance. Developer-signed installs and enterprise distribution have separate eligibility. [Huawei consumer installation](https://consumer.huawei.com/cn/support/content/zh-cn16078442/) · [Huawei enterprise distribution](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides/permissions-for-enterprise-apps/)

| Milestone | Acceptance |
| --- | --- |
| Host and distribution | On a consumer PC, verify the exact AppGallery listing, installed app cold launch and actual WorkBuddy version. Check authenticated loopback MCP, native command launch and file sharing separately. |
| Shared session and H5 | The existing PC HAP exposes a single session to its UI and the local H5. Use a separate receiver to verify document casting, page synchronization, stale controls and stop. |
| WorkBuddy and CLI | Verify MCP discovery, clickable H5 and real receiver controls in a new WorkBuddy chat. Publish stdio and CLI support only when the corresponding command can run and authenticate on a normal consumer machine. |
| Skill and packaged release | Offer the verified AppGallery listing when the App is missing, or open the installed App and check `get_status`. Reuse the loaded connector, explain any required host reload or first-use approval, and retain the App's file and capture permission flows. Use npm/npx for a client or connector setup only when the host can execute it. The native App is installed by AppGallery. |

Use the existing session and controls contract for tools, the MCP App client and local H5. The initial release covers the paths validated with the exact signed PC HAP. [WorkBuddy connector documentation](https://open.workbuddy.cn/docs/connector)
