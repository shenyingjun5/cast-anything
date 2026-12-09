# Cast Anything

### Give your AI agent a big screen.

Cast screens, photos, videos, and documents to the big screen with AI agents.

**Windows · macOS · HarmonyOS · Rust · CLI · MCP · Agent Skills**

English | [简体中文](docs/zh-CN.md)

## What is Cast Anything?

Cast Anything is an AI-native, cross-platform screen mirroring and media casting toolkit powered by LabiCast.

It enables AI agents to discover nearby displays, mirror computer screens, cast local media, present documents, and control casting sessions through natural language, CLI, or MCP.

Connect your AI agent to the screens around you — from smart TVs and Apple TV to dedicated LabiCast receivers.

No full desktop application is required when using the standalone runtime.

## Install for an agent

Use the Cast Anything npm tarball with `npx` or `npm exec`. The `setup` command finds the Runtime, connects it to the selected local agent, and prints the reload instructions. See the [installation guide](skills/cast-sender-agent/references/install.md) for commands and current Runtime installer availability.

## Just ask your AI

- "Mirror my screen to the living room TV."
- "Play this video on my Apple TV."
- "Show these photos on the big screen."
- "Cast the presentation you just created to the meeting room TV."
- "Go to the next slide."
- "Pause the video."
- "Find all available TVs nearby."

## Key Features

- **Cross-platform** — Supports Windows, macOS, and HarmonyOS PCs.
- **Screen Mirroring** — Mirror your computer screen to compatible receivers in real time.
- **Photo Casting** — Send local photos and image collections to the big screen.
- **Video Casting** — Play local videos on compatible TVs with playback controls.
- **Document Casting** — Present supported documents, slides, and PDFs.
- **Universal Connectivity** — Connect to compatible Android TVs, smart TVs, Apple TV, and LabiCast receivers.
- **AI-Native** — Built for AI agents through Agent Skills, CLI, and MCP.
- **Interactive Controls** — Control casting directly inside supported AI clients or through a local web interface.
- **Lightweight Runtime** — Built in Rust, without requiring the full desktop application.
- **Local-First** — Local media and screen streams stay on your local network during standard local casting.

## One Runtime, Multiple Interfaces

Use Cast Anything through:

- AI Agent Skills
- MCP Server
- Command Line Interface
- Interactive MCP UI
- Browser-based Control Panel
- LabiCast Desktop

All interfaces share the same local casting runtime and session state.

## Compatibility

**Sender Platforms**

Windows, macOS, HarmonyOS PC.

**Receiver Platforms**

Compatible smart TVs, Android TV devices, Apple TV, and LabiCast receivers.

**Casting Protocols**

DLNA, AirPlay, and LabiCast's native casting protocol.

Available features depend on the sender platform, receiver capabilities, and selected protocol.

## Powered by LabiCast

Cast Anything brings the cross-platform casting capabilities of LabiCast to AI agents and developers.

Built with Rust. Designed for AI. Made for the big screen.

Learn more: [https://www.zknowai.com](https://www.zknowai.com)
