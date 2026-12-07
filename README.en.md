<div align="center">

<img src="docs/assets/hero.png?v=1.0.1" width="100%" alt="Antigravity Dashboard: speed, cache, quota and context controls beside the input.">

# AGY Context Dashboard (Antigravity Dashboard)

DSH-style Antigravity (`agy`) context composition, token throughput, cache hit rate, quota pace, and global insights dashboard beside the model selector and inside the Side Panel.<br>
Keep the summary visible. Hover or switch tabs for full details.

[![Latest Release](https://img.shields.io/github/v/release/wycocoyu/agy-context-dashboard?style=flat-square&labelColor=252936&color=91adff)](https://github.com/wycocoyu/agy-context-dashboard/releases/latest)
[![Platforms](https://img.shields.io/badge/host-Windows%20%7C%20Linux%20%7C%20macOS-83d8b9?style=flat-square&labelColor=252936)](COMPATIBILITY.md)
[![Antigravity 2.21.1 / 2.33.0+ / 2.34.0+](https://img.shields.io/badge/Antigravity-2.21.1%20%2F%202.33.0%2B%20%2F%202.34.0%2B-c5a0ff?style=flat-square&labelColor=252936)](COMPATIBILITY.md)
[![Languages](https://img.shields.io/badge/languages-English%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87%20%7C%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-f2b880?style=flat-square&labelColor=252936)](#architecture--metrics-docs)
[![MIT](https://img.shields.io/badge/license-MIT-d4d9e6?style=flat-square&labelColor=252936)](LICENSE)

[Preview](#preview) · [IDE](#antigravity-ide) · [CLI](#antigravity-cli-status-line) · [Install](#install) · [Enable or remove](#plug-and-unplug) · [Acknowledgements](#host-ui-chinese-and-acknowledgements) · [FAQ](#faq) · [中文](README.md)

</div>

> [!NOTE]
> **Project Scope**: This project focuses exclusively on Antigravity (`agy`) context management, including quota tracking, context composition, and `compact` workflows. Future work will center on policy-compliant Context Harness engineering and optimization without patching or violating official host policies, rather than spending effort on skins, color themes, or other cosmetic UI features.

> [!TIP]
> **3-Language UI + 1-Click Host UI Chinese**: Supports `English / 简体中文 / 繁體中文`. Click `汉` in the Side Panel header to translate the Antigravity Desktop UI live without patching `app.asar` (turning it off restores exact English).

**Latest:** v1.0.2 expands the full inline strip in empty conversations once quota loads. [Release notes and full changelog →](CHANGELOG.md)

## Preview

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark-en.webp?v=1.0.3" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-light-en.webp?v=1.0.3" />
  <img src="docs/assets/hero-light-en.webp?v=1.0.3" width="100%" alt="Antigravity Dashboard interactive motion demo: hover cards and Side Panel tab switching." />
</picture>

<sub>Rendered frame-by-frame from current widget & sidecar source with illustrative data.</sub>

</div>

<img src="docs/assets/responsive.png?v=1.0.1" width="100%" alt="v1.0.1 four-icon compact layout in a narrow main chat and separate statistics beside a subagent input.">

<table>
<tr><th width="50%">Speed and cache pill (explicit hit rate & quick toggle)</th><th width="50%">Split quota pace & 8-category context breakdown</th></tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/speed.png?v=1.0.1" width="100%" alt="Generation speed card: session decode, E2E speed, TTFT (P50 / Latest), peak decode"><br><img src="docs/assets/widget.png?v=1.0.1" width="100%" alt="Token usage and cache card with explicit Cache hit rate pill and inline bar toggle"></td>
<td width="50%" valign="top"><img src="docs/assets/quota.png?v=1.0.1" width="100%" alt="Dedicated quota card: five-hour and weekly balances, countdowns and exhaustion forecast"><br><img src="docs/assets/context.png?v=1.0.1" width="100%" alt="Context window card: host 8-category composition, compaction trend, strip mode, and Settings entry"></td>
</tr>
</table>

<table>
<tr><th width="50%">Side Panel · Session view (4-tab navigation)</th><th width="50%">Side Panel · Global Insights view</th></tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/panel-session.png?v=1.0.1" width="100%" alt="Side Panel four top-level tabs and Session token usage with USD cost estimate"></td>
<td width="50%" valign="top"><img src="docs/assets/panel-insights.png?v=1.0.1" width="100%" alt="Global Insights tab: Prompt/Flow credits, total sessions, estimated cost, 7-day trend and activity heatmap"></td>
</tr>
</table>

<sub>Desktop widget and Side Panel screenshots rendered directly from current source with illustrative host layouts and data; these are not IDE screenshots. Main and subagent samples use separate statistics; quotas are account-wide. The 44% context sample uses the latest request-start estimate, not cumulative input. Language and Host UI Chinese preferences persist across restarts.</sub>

### Small details that matter

- **Token usage, DSH-style.** Compact total tokens and an explicit **Cache hit rate** pill; hover for uncached input, cache reads, output and cache writes.
- **Real account data.** Remaining quota comes from the account API, not an estimate; an expired window does not turn into 100%.
- **Conversation- and subagent-aware.** Switching chats never carries over the previous chat's speed; token and cache totals include the selected agent and its subagents ([accounting and limits](docs/USAGE.md#delegated-tasks-boost--teamwork--subagents)).
- **Compact windows.** Full values shrink to four clickable icons (speed, cache, quota, context) when space is tight.
- **Languages and theme.** English, Simplified and Traditional Chinese, saved across restarts; follows Antigravity's light/dark mode and custom colors.
- **Stable and private.** Hover cards and quota menus stay put while data refreshes; survives app updates; the collector only talks to loopback endpoints and uploads nothing. [All details, hover timing and screenshots →](docs/FEATURES.md)

## Antigravity IDE

Download `antigrative-dashboard-ide-<version>.vsix` from the [latest stable release](https://github.com/wycocoyu/agy-context-dashboard/releases/latest) and choose **Install from VSIX…** in the IDE's Extensions view. No desktop App is needed. Fully quit the IDE, then start it with `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1` (add the flags to your shortcut for later launches). Windows IDE **2.5.5** and **2.6.0** are supported with automated verification; Linux/macOS have automated coverage only. VS Code, Visual Studio, JetBrains, Zed and Xcode are not supported. See [IDE installation, update, diagnostics and data cleanup](ide/README.md).

## Antigravity CLI status line

An independent adapter for the official Antigravity CLI `statusLine` interface shows context occupancy, cache read tokens, state, and grouped quotas (`Gemini`, `Argon` weekly, shared `3p` `Claude`). Preview with `node cli/statusline.mjs --preview`; install with `python manage.py install-cli` (`python3` on Linux/macOS). It needs Node.js 20+ and a CLI that supports the interface. Tested CLI versions, models and the cases where the cache percentage is unavailable are in [CLI usage and rollback](docs/CLI.md); tok/s is not shown because the CLI payload has no streaming duration.

## Install

Pick the entry point for your host: **desktop App** (below), **standalone IDE** ([VSIX](#antigravity-ide)) or **CLI** ([status line](#antigravity-cli-status-line)).

### 1-Line Agent Install (Recommended)

Paste this line into Antigravity to auto-detect your host (Desktop App / CLI / Standalone IDE) and install:

```text
Install and enable this Antigravity plugin for me (keep the cloned/extracted folder outside ~/.gemini/config/plugins): https://github.com/wycocoyu/agy-context-dashboard
```

For strict step-by-step verification and SHA256 checks, use the [full agent prompt](docs/AGENT_INSTALL.md).

### Desktop App

Supported: **Windows, Linux and macOS; Antigravity desktop App (2.21.1 / 2.22.0 and 2.33.0+); Python 3.10+**. One release ZIP works on all three systems, with no third-party pip or npm packages. See [COMPATIBILITY.md](COMPATIBILITY.md) for the per-platform verification scope.

Download `antigrative-dashboard-<version>.zip` from the [latest release](https://github.com/wycocoyu/agy-context-dashboard/releases/latest) and extract it, or clone the repository, into a **standalone folder outside `~/.gemini/config/plugins/`** (a copy inside it creates a duplicate plugin ID conflict and blocks in-app updates):

```powershell
git clone https://github.com/wycocoyu/agy-context-dashboard.git
cd agy-context-dashboard   # or cd antigrative-dashboard when extracted from the release ZIP
python manage.py install --with-launcher
```

On Linux / macOS use `python3 manage.py install --with-launcher` or `sh install.sh` (and `python3` for the commands below). Never run the installer with sudo. PowerShell users can also run `./install.ps1`. The installer deploys the runtime into `~/.gemini/config/plugins/antigravity-pulse`; the sidecar discovers the renderer port and reconnects on its own.

> The inline model-row position has no public plugin mounting API, so the sidecar attaches the widget through the local renderer debugging endpoint. The install does not modify `resources/app.asar`. This is unofficial; future host changes may require an adapter update, and the native side panel remains a fallback.

**Antigravity Desktop 2.33.0+ needs the debugging port.** Starting in 2.33.0 the host no longer enables the renderer debugging port by default, and regular Dock/shortcut launches and automatic update restarts drop command-line flags. The plugin does not touch `app.asar`; it provides an opt-in debug launcher and a Side Panel relaunch action that pass `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`:

- `--with-launcher` on install, or `python3 manage.py install-launcher` at any time, creates the launcher: **macOS** `~/Applications/Antigravity (Debug).app`, **Windows** `%LOCALAPPDATA%\AntigravityPulse\Launch Antigravity (Debug).cmd`, **Linux** `~/.local/share/applications/antigravity-pulse-debug.desktop`. `python3 manage.py uninstall-launcher` removes only a launcher this plugin created.
- `python3 manage.py launch` starts the App with the flags; add `--relaunch` to wait for the old main process to exit first.
- Without the port the inline strip shows `missing-debug-port` and the Side Panel offers **1-click Relaunch with Debug Port**. **Auto-relaunch** (`autoRelaunchDebug`) is on by default and can be turned off in the same panel.

On 2.33.0+ fully quit the App and open it through the launcher or `launch --relaunch`; on 2.32 and earlier a regular restart is enough. Open a conversation and the strip appears beside the model selector. Recovery details and update behaviour: [docs/ROBUSTNESS.md](docs/ROBUSTNESS.md), [docs/UPDATES.md](docs/UPDATES.md).

## Plug and unplug

Open the App Side Panel with the right-pane toggle, then **+ → Extensions → Antigravity Dashboard**. Its four tabs are **Daily/Weekly**, **By model** (quota pools and per-model **Cache hit**), **Session** (Speed/Cache/Context cards, `Audit` viewer, USD cost estimate) and **Insights** (credits, 7-day trend, heatmap, top projects/skills/tools). The `汉` header button toggles host UI Chinese live.

Run these from the project directory (`python3` on Linux / macOS):

| Action | Command | What happens |
| --- | --- | --- |
| Install or update | `python manage.py install` | Copy the runtime adapter; keep other settings and saved statistics |
| Disable / enable | `python manage.py disable` / `enable` | Hide the strip on its next poll / start the plugin and show it again |
| Inspect | `python manage.py status` | Installation, enabled state, runtime health, `debugPortAvailable`, `launcher`, `debugPortHint` |
| Uninstall | `python manage.py uninstall` | Remove the plugin and any launcher it created; keep saved statistics and verified backups |

First install, plugin code updates and uninstall need a full App restart; enable and disable do not. `./uninstall.ps1` runs the uninstall command. Backups and diagnostic logs are kept, and the uninstaller refuses to overwrite an archive with unknown modifications. `python manage.py install --panel-only` installs only the sidecar panel, without the inline strip.

### Remote SSH Window Support

Remote SSH windows read sanitized telemetry directly through the renderer's Connect-RPC client with zero remote setup (falling back to shared quota when unavailable). Optional loopback forwarding:

1. **Remote Linux host**: `python3 manage.py install --panel-only --remote-bridge-port 17891`
2. **Local `~/.ssh/config`**: Add `LocalForward 127.0.0.1:17891 127.0.0.1:17891`
3. **Local desktop**: `python3 manage.py set-remote-endpoint user@your-host 17891`

## Architecture & Metrics Docs

Only whitelisted numeric statistics and model/status summaries are stored (never prompts, replies, emails, or credentials):

| Topic | Summary | Doc |
| --- | --- | --- |
| Throughput & timing quality | Session/latest TPS, E2E, TTFT, and short-window filtering | [docs/TPS.md](docs/TPS.md) |
| Context window | 8-category host composition, compaction trends, and capacity sources | [docs/CONTEXT_LIMITS.md](docs/CONTEXT_LIMITS.md) |
| Long conversations | Offset pagination, payload skipping, and 192 MiB heap budget | [docs/LONG_CONVERSATIONS.md](docs/LONG_CONVERSATIONS.md) |
| Local usage & persistence | `history-v1` / `usage-v1` ledger paths and cleanup | [docs/USAGE.md](docs/USAGE.md) |
| Reliability & recovery | Debug-port self-healing, update rollback, and edge cases | [docs/ROBUSTNESS.md](docs/ROBUSTNESS.md) |

## Host UI Chinese and Acknowledgements

The Side Panel `汉` toggle and the Context Card **Host UI Chinese** switch translate the Antigravity Desktop UI live without patching `app.asar` (turning it off restores exact English). The dictionary ([`compat/host-i18n-dict.json`](compat/host-i18n-dict.json)) adapts audited entries from three **MIT-licensed** projects: [`yiheng8023/antigravity-chinese`](https://github.com/yiheng8023/antigravity-chinese), [`antigravity-cn-community/Antigravity-Chinese-Localization`](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization) and [`ruxiayu/antigravity-zh-cn`](https://github.com/ruxiayu/antigravity-zh-cn).

## Compatibility

- **Desktop App**: Verified on Windows 11 (`2.21.1`, `2.22.0`, `2.33.0+`, `2.34.0+`); Linux and macOS have automated checks and native path adapters ([Full compatibility →](COMPATIBILITY.md)).
- **Standalone IDE**: Dedicated VSIX supports Antigravity IDE `2.5.5` / `2.6.0` (cannot be installed via `dsh plugin add`).
- **App updates**: the adapter lives in the user plugin directory, so an app update cannot overwrite it. On 2.33.0+ an in-app update restart drops the debug flags; see [the debugging-port step](#desktop-app) and [robustness analysis](docs/ROBUSTNESS.md). Never copy an old app archive over a newer installation.
- **Manual plugin updates**: open **context details → bottom-right Check for updates**. The updater verifies the archive and checksum, keeps settings and usage, and keeps rollback material on failure. IDE and CLI packages are installed separately. See [docs/UPDATES.md](docs/UPDATES.md).

## FAQ

- **The strip did not appear after installation.** Fully quit the main app process and reopen it. Run `python3 manage.py status` (use `python` on Windows) and check `debugPortAvailable`, `inlineIntegration` and `debugPortHint`; for `missing-debug-port`, follow [the debugging-port step](#desktop-app). Also inspect `~/.gemini/antigravity/sidecar_data/antigravity-pulse/panel/logs/sidecar.log` and `data/integration-state.json`, and review raw host logs for local information before publishing them.
- **Why is TPS missing in a new conversation?** There are no request metrics yet, so TPS is hidden instead of showing the previous chat's speed. It appears after a model response finishes.
- **Why do Gemini, Argon, and Claude have different quotas?** The service returns independent quota groups: `Gemini`, dedicated `Argon` weekly buckets when reported, and the shared `3p` group (shown as `Claude`). The default follows the selected model; inspect another group from a quota card, where an explicit label shows which one you picked.

## Development and releases

```powershell
npm test
python -m unittest discover -s tests -v
python manage.py package
```

ZIP and SHA256 files are generated in `dist/`. Packaging uses an allowlist and excludes credentials, account settings, logs, SDK caches, and application archives.

[Development guide →](docs/DEVELOPMENT.md) · [Contributing →](CONTRIBUTING.md) · [Changelog →](CHANGELOG.md)

## License

Source is available under [MIT](LICENSE). Antigravity binaries, SDK resources, and application backups are not distributed. Product names belong to their respective owners; this project is not affiliated with or endorsed by Antigravity.

### Disclaimer & Terms of Service

This project is an independent, unofficial open-source extension and is not affiliated with, endorsed by, or sponsored by Google or Antigravity. Although default installation does not patch `resources/app.asar`, the extension still interacts with the Google Antigravity client through local loopback (`127.0.0.1`) renderer debugging endpoints, read-only local telemetry inspection, and runtime UI mounting. Users are solely responsible for reviewing Google Antigravity's current and future Terms of Service and Acceptable Use Policies and assume all operational and compliance risks from using this extension. If you prefer a strictly minimal footprint, use the native Side Panel view only or disable optional runtime features.

## Star History

<a href="https://www.star-history.com/#wycocoyu/agy-context-dashboard&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=wycocoyu/agy-context-dashboard&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=wycocoyu/agy-context-dashboard&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=wycocoyu/agy-context-dashboard&type=date&legend=top-left" />
 </picture>
</a>

---

> **Fork & Independent Design Notice:** This repository (**`wycocoyu/agy-context-dashboard`**) is a fork of the original author's repository [`ATtacK030130/antigrative-dashboard`](https://github.com/ATtacK030130/antigrative-dashboard). Starting from the `v0.8.12` baseline under the original [MIT License](LICENSE), it has diverged in design and is now developed independently from the upstream repository, while preserving original copyright attribution as well as compatibility with existing user settings, `history-v1`, `usage-v1`, and IDE storage paths.

