有问题可以联系：quynhgiap381@gmail.com

<div align="center">

<img src="docs/assets/hero-zh.png?v=1.0.1" width="100%" alt="Antigravity Dashboard：生成速度、Token 缓存、剩余额度与上下文控件，就在输入框旁。">

# AGY Context Dashboard (Antigravity Dashboard)

参考 DSH 设计的 Antigravity (`agy`) 上下文构成、Token 速率、缓存命中率、共享额度与全局洞察仪表盘；悬停胶囊展开精细统计，右侧边栏四视图一站式管理每日/每周活动、按模型用量、当前会话与全局洞察。<br>
缩略信息常驻；鼠标悬停，才展开详细统计。

[![Latest Release](https://img.shields.io/github/v/release/wycocoyu/agy-context-dashboard?style=flat-square&labelColor=252936&color=91adff)](https://github.com/wycocoyu/agy-context-dashboard/releases/latest)
[![Platforms](https://img.shields.io/badge/host-Windows%20%7C%20Linux%20%7C%20macOS-83d8b9?style=flat-square&labelColor=252936)](COMPATIBILITY.md)
[![Antigravity 2.21.1 / 2.33.0+ / 2.34.0+](https://img.shields.io/badge/Antigravity-2.21.1%20%2F%202.33.0%2B%20%2F%202.34.0%2B-c5a0ff?style=flat-square&labelColor=252936)](COMPATIBILITY.md)
[![Languages](https://img.shields.io/badge/languages-English%20%7C%20%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87%20%7C%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-f2b880?style=flat-square&labelColor=252936)](#统计口径与技术文档)
[![MIT](https://img.shields.io/badge/license-MIT-d4d9e6?style=flat-square&labelColor=252936)](LICENSE)

[看看效果](#看看效果) · [IDE](#antigravity-ide) · [CLI](#antigravity-cli-状态栏) · [开始安装](#安装) · [启用与停用](#可插拔) · [开源致谢](#宿主界面汉化与开源致谢) · [常见问题](#常见问题) · [English](README.en.md)

</div>

> [!NOTE]
> **项目定位**：本项目专注于 Antigravity（`agy`）的上下文管理，核心围绕额度监控、上下文构成与 `compact`（压缩）能力。后续将重点探索合规的 Context Harness 工程化优化（严格遵守官方政策，不篡改宿主应用），不会把主要精力放在主题皮肤、自定义配色等纯外观功能设计上。

> [!TIP]
> **三语言界面 + 一键宿主汉化**：插件支持 `English / 简体中文 / 繁體中文`；侧栏顶部 `汉` 按钮可无侵入实时汉化 Antigravity 桌面宿主，不改 `app.asar`，关闭即还原。

**最新版本：** v1.0.2 修复空对话加载配额后自动展开完整底栏。[发行说明与完整变更记录 →](CHANGELOG.md)

## 看看效果

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark-zh.webp?v=1.0.3" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-light-zh.webp?v=1.0.3" />
  <img src="docs/assets/hero-light-zh.webp?v=1.0.3" width="100%" alt="Antigravity Dashboard 交互动效演示：悬停展开四类详情卡与侧栏标签切换。" />
</picture>

<sub>以上动效由离线渲染舞台直接运行本仓库前端源码逐帧录制，示例数据均为虚构。</sub>

</div>

<img src="docs/assets/responsive-zh.png?v=1.0.1" width="100%" alt="v1.0.1 主对话窄窗口四图标布局，以及子代理输入框旁的独立统计。">

<table>
<tr><th width="50%">生成速度与 Token 缓存（显式命中率与就地开关）</th><th width="50%">独立额度预测与 8 分类上下文构成</th></tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/speed-zh.png?v=1.0.1" width="100%" alt="生成速度详情卡：会话解码、端到端速率、TTFT 与解码峰值"><br><img src="docs/assets/widget-zh.png?v=1.0.1" width="100%" alt="Token 用量与缓存详情卡：带显式缓存命中率标识与状态栏命中率就地开关"></td>
<td width="50%" valign="top"><img src="docs/assets/quota-zh.png?v=1.0.1" width="100%" alt="独立剩余额度卡：Gemini、Claude、Argon 5h 与周额度倒计时及耗尽预测"><br><img src="docs/assets/context-zh.png?v=1.0.1" width="100%" alt="上下文窗口详情卡：宿主 8 分类构成、压缩次数、趋势折线、布局切换与设置入口"></td>
</tr>
</table>

<table>
<tr><th width="50%">右侧边栏 · 当前会话（四视图入口）</th><th width="50%">右侧边栏 · 全局洞察（跨会话总览）</th></tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/panel-session-zh.png?v=1.0.1" width="100%" alt="侧边栏四标签页与当前会话 Token 用量、预估费用及缓存命中率"></td>
<td width="50%" valign="top"><img src="docs/assets/panel-insights-zh.png?v=1.0.1" width="100%" alt="全局洞察视图：Credits 额度、总消耗、预估费用、近 7 天柱状图与热力图"></td>
</tr>
</table>

<sub>使用当前控件与侧边栏源码和示意宿主布局渲染，数值为示例。主对话与子代理统计分别展示，账号额度共享；44% 上下文读取最近请求开始时的估计值，不是累计输入。实际插件的数据来自本机 Antigravity 接口，中英文及宿主汉化开关会持久化保存。</sub>

### 它还处理了这些细节

- **用量与缓存。** 紧凑显示总 Token 与明确的**缓存命中率**胶囊，悬停查看未缓存输入、缓存读取、输出和缓存写入。
- **用真实数据。** 余额读取账户接口，不根据生成字数推测，重置到期也不会自动改成 100%。
- **跟随对话与子代理。** 切换对话不沿用上一段速率；Token／缓存包含当前代理及其下级子代理（[统计口径及边界](docs/USAGE.md#delegated-tasks-boost--teamwork--subagents)）。
- **适合紧凑窗口。** 完整数值放不下时保留速度、缓存、额度环与上下文四个可点击图标。
- **语言与主题。** 中英文及繁体中文选择跨重启保留；跟随 Antigravity 的深浅模式与自定义配色。
- **稳定且不外传。** 悬浮卡与额度菜单在数据刷新时保持稳定；更新后自动连接；后台只使用本机 loopback 接口，数据不上传。[完整说明、悬停时序与更多截图 →](docs/FEATURES.md)

## Antigravity IDE

前往 [最新稳定 Release](https://github.com/wycocoyu/agy-context-dashboard/releases/latest) 下载 `antigrative-dashboard-ide-<version>.vsix`，在 IDE 扩展页选择「从 VSIX 安装」，无需先装桌面 App。完全退出 IDE 后，用带 `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1` 参数的方式启动（可把参数加到快捷方式末尾）。Windows IDE **2.5.5** 与 **2.6.0** 已适配并有自动化验证；Linux/macOS 仅有自动化覆盖。VS Code、Visual Studio、JetBrains、Zed、Xcode 暂不支持。详见 [IDE 安装、更新、诊断和数据清理](ide/README.md)。上方演示图是桌面 App 控件，不是 IDE 界面截图。

## Antigravity CLI 状态栏

独立的 CLI 官方状态栏适配：显示上下文占用、缓存读取 Token、状态及分组额度（`Gemini`、`Argon` 周额度及共享 `3p` `Claude`）。预览：`node cli/statusline.mjs --preview --language zh-CN`；安装：`python manage.py install-cli`（Linux/macOS 用 `python3`）。需要 Node.js 20+ 和支持官方接口的 CLI。已测试的 CLI 版本、模型，以及缓存率不可用的情况见 [CLI 使用及撤回](docs/CLI.md)；官方输入没有流式耗时，因此不显示 tok/s。

## 安装

按宿主选择入口：**桌面 App**（见下）、**独立 IDE**（[VSIX](#antigravity-ide)）或 **CLI**（[状态栏](#antigravity-cli-状态栏)）。

### 一句话让 Antigravity 自动安装（推荐）

把下面这句话发给 Antigravity，即可自动识别当前宿主（桌面 App / CLI / 独立 IDE）并完成安装：

```text
帮我安装并启用这个 Antigravity 插件（源码或解压目录请放在 ~/.gemini/config/plugins 之外的独立目录）：https://github.com/wycocoyu/agy-context-dashboard
```

如需严格约束安装步骤与 SHA256 校验，使用[完整提示词](docs/AGENT_INSTALL.md)。

### 桌面 App

适用于 **Windows / Linux / macOS 的 Antigravity 桌面 App（兼容 2.21.1 / 2.22.0 及 2.33.0+）+ Python 3.10+**。三系统共用同一个 release ZIP，无 pip / npm 第三方依赖。各平台验证范围见 [COMPATIBILITY.md](COMPATIBILITY.md)。

前往 [最新 Release](https://github.com/wycocoyu/agy-context-dashboard/releases/latest) 下载 `antigrative-dashboard-<version>.zip` 解压，或克隆仓库，放到**独立目录**（如 `~/src/` 或 `%USERPROFILE%\src\`，**切勿放在 `~/.gemini/config/plugins/` 内**，否则会产生同名插件冲突并导致内置检查更新被拒绝）：

```powershell
git clone https://github.com/wycocoyu/agy-context-dashboard.git
cd agy-context-dashboard   # 若使用 Release ZIP 解压，目录名为 antigrative-dashboard
python manage.py install --with-launcher
```

Linux / macOS 使用 `python3 manage.py install --with-launcher` 或 `sh install.sh`，下方命令同样把 `python` 换成 `python3`；无需 sudo。PowerShell 用户也可以运行 `./install.ps1`。安装器把运行时部署到 `~/.gemini/config/plugins/antigravity-pulse`，后台自动发现渲染端口并重连。

> 模型选择旁的内嵌位置没有公开插件挂载接口，由标准 sidecar 通过本地渲染调试端口挂载控件，默认安装不修改 `resources/app.asar`。未来宿主改变时可能需要适配；原生侧面板作为备用入口。

**Antigravity Desktop 2.33.0+ 需要调试端口。** 从 2.33.0 起，宿主默认不再开启渲染器调试端口，常规 Dock / 快捷方式启动与应用内自动更新重启都会丢失命令行参数。插件不改 `app.asar`，而是提供可选的调试启动器和侧边栏一键重开，以 `--remote-debugging-port=0 --remote-debugging-address=127.0.0.1` 启动宿主：

- 安装时加 `--with-launcher`，或随时执行 `python3 manage.py install-launcher` 生成启动器：**macOS** `~/Applications/Antigravity (Debug).app`，**Windows** `%LOCALAPPDATA%\AntigravityPulse\Launch Antigravity (Debug).cmd`，**Linux** `~/.local/share/applications/antigravity-pulse-debug.desktop`。`python3 manage.py uninstall-launcher` 只移除本插件创建的启动器。
- `python3 manage.py launch` 带调试参数启动；加 `--relaunch` 会先等旧主进程完全退出再重开。
- 缺少调试端口时内嵌条进入 `missing-debug-port` 状态，侧边栏提供**一键以调试模式重开**；**自动重开**（`autoRelaunchDebug`）默认开启，可在同一面板关闭。

2.33.0+ 请完全退出后用调试启动器或 `launch --relaunch` 打开；2.32 及更早版本正常重开即可。打开对话后，模型选择右侧就会出现额度与速率条。恢复细节与更新行为见 [docs/ROBUSTNESS.md](docs/ROBUSTNESS.md)、[docs/UPDATES.md](docs/UPDATES.md)。

## 可插拔

用右上角开关展开右侧辅助栏，点击 **＋ → Extensions → Antigravity Dashboard** 打开侧边栏面板。四个顶层视图：**每日/每周活动**、**按模型用量**（含额度池汇总与缓存命中率列）、**当前会话**（速度 / 缓存 / 上下文卡片、`审计` 弹窗、USD 估算费用）以及**全局洞察**（Credits、近 7 天柱状图、热力图与高频项目/技能/工具排行）。头部 `汉` 按钮可热切换宿主界面汉化。

在项目目录运行（Linux / macOS 将 `python` 替换为 `python3`）：

| 操作 | 命令 | 行为 |
| --- | --- | --- |
| 安装 / 更新插件 | `python manage.py install` | 复制运行时适配器，保留其他配置和历史统计 |
| 停用 / 启用 | `python manage.py disable` / `enable` | 缩略条在下一次轮询隐藏 / 启动插件并重新显示控件 |
| 查看状态 | `python manage.py status` | 检查安装、开关、控件连接状态，以及 `debugPortAvailable`、`launcher` 与 `debugPortHint` |
| 卸载 | `python manage.py uninstall` | 移除本插件目录及由本插件创建的调试启动器，保留历史统计与旧版备份 |

首次安装、更新插件代码或卸载之后需要完整重启 App，启停不需要。`./uninstall.ps1` 等同于卸载命令。备份与诊断日志会保留，遇到未知修改时卸载器拒绝覆盖。`python manage.py install --panel-only` 只安装 sidecar 面板，不含内嵌缩略条。

### Remote SSH 远程窗口支持

在 Remote SSH 窗口中默认零配置通过渲染层 Connect-RPC 直连显示远程指标（不可达时自动降级保留共享额度），也支持可选 SSH 回环隧道转发：

1. **远程 Linux 端**：`python3 manage.py install --panel-only --remote-bridge-port 17891`
2. **本机 `~/.ssh/config`**：添加 `LocalForward 127.0.0.1:17891 127.0.0.1:17891`
3. **本机客户端**：`python3 manage.py set-remote-endpoint user@your-host 17891`

## 统计口径与技术文档

核心指标全部仅保存白名单数值与统计摘要（不落盘对话正文、凭据或密钥），完整算法与边界见专题文档：

| 主题 | 说明 | 文档 |
| --- | --- | --- |
| 速率与计时质量 | 会话/最近 TPS、E2E、TTFT 与短窗口过滤规则 | [docs/TPS.md](docs/TPS.md) |
| 上下文窗口 | 宿主 8 分类构成、压缩趋势与容量来源 | [docs/CONTEXT_LIMITS.md](docs/CONTEXT_LIMITS.md) |
| 长对话采集 | 偏移分页流式跳过正文与 192 MiB 堆预算控制 | [docs/LONG_CONVERSATIONS.md](docs/LONG_CONVERSATIONS.md) |
| 本地用量与持久化 | `history-v1` / `usage-v1` 账本路径与清理说明 | [docs/USAGE.md](docs/USAGE.md) |
| 稳定性与恢复 | 调试端口自愈、更新回滚与异常恢复矩阵 | [docs/ROBUSTNESS.md](docs/ROBUSTNESS.md) |

## 宿主界面汉化与开源致谢

侧边栏顶部 `汉` 按钮与上下文详情底部的「宿主界面汉化」开关可无侵入实时汉化 Antigravity 桌面宿主（基于 CDP + `WeakMap` 原文缓存，关闭即无损还原）。词典（`compat/host-i18n-dict.json`）整合融合自以下 **MIT** 开源项目，在此致谢：[`yiheng8023/antigravity-chinese`](https://github.com/yiheng8023/antigravity-chinese)、[`antigravity-cn-community/Antigravity-Chinese-Localization`](https://github.com/antigravity-cn-community/Antigravity-Chinese-Localization) 与 [`ruxiayu/antigravity-zh-cn`](https://github.com/ruxiayu/antigravity-zh-cn)。

## 兼容性

- **桌面端**：实机验证 Windows 11（Antigravity `2.21.1` / `2.22.0` / `2.33.0+` / `2.34.0+`）；Linux / macOS 已通过自动化检查与路径适配（[完整兼容性与边界 →](COMPATIBILITY.md)）。
- **独立 IDE**：单独 VSIX 支持 Antigravity IDE `2.5.5` / `2.6.0`（不支持 DSH `dsh plugin add`）。
- **App 更新后**：适配器保存在用户插件目录，App 更新不会覆盖。2.33.0+ 应用内更新重启会丢失调试参数，见[调试端口一节](#桌面-app)与[鲁棒性分析](docs/ROBUSTNESS.md)；不要把旧归档覆盖新版应用。
- **手动更新插件**：在 **上下文详情 → 右下角「检查更新」** 检查稳定发行版，更新器校验官方包与 SHA-256，保留设置和用量记录，失败时保留回滚材料。IDE 和 CLI 仍使用各自安装方式。详见 [docs/UPDATES.md](docs/UPDATES.md)。

## 常见问题

- **安装后没出现？** 确认已完全退出主进程再启动 App，不只是关闭窗口。执行 `python3 manage.py status`（Windows 用 `python`），查看 `debugPortAvailable`、`inlineIntegration` 与 `debugPortHint`；提示 `missing-debug-port` 时按[调试端口一节](#桌面-app)处理。也可检查 `~/.gemini/antigravity/sidecar_data/antigravity-pulse/panel/logs/sidecar.log` 和 `data/integration-state.json`；日志不要直接公开，其中宿主产生的日志可能含本机信息。
- **为什么新对话没有 tok/s？** 还没有请求统计时刻意隐藏，防止显示旧会话速率，完成一次模型响应后出现。
- **为什么 Gemini、Argon 与 Claude 的余额不同？** 服务端按组返回独立配额：第一方 `Gemini` 组、单独报告的 `Argon` 周额度组，以及共享 `3p` 组（界面统一显示为 `Claude`）。控件默认跟随当前模型；在额度卡中可切换查看另一组，手动选择其他组时会显示组名避免混淆。

## 开发与发行

```powershell
npm test
python -m unittest discover -s tests -v
python manage.py package
```

ZIP 与 SHA256 文件输出到 `dist/`。打包使用文件白名单，不包含账号配置、凭据、日志、SDK 缓存或 App 归档。

[开发说明 →](docs/DEVELOPMENT.md) · [贡献指南 →](CONTRIBUTING.md) · [版本记录 →](CHANGELOG.md)

## 许可

Antigravity Dashboard 源码使用 [MIT](LICENSE) 许可证。项目不分发 Antigravity 的二进制、SDK 或 App 备份。Antigravity 名称属于其各自权利人，本项目与其无官方隶属关系。

### 免责声明与服务条款提示

本项目为独立的非官方开源扩展，与 Google 或 Antigravity 官方无任何隶属、合作或背书关系。尽管默认安装不修改宿主核心文件 `resources/app.asar`，但本插件仍通过本地回环（`127.0.0.1`）渲染调试端口、本机只读遥测采集及桌面界面动态挂载等方式与 Google Antigravity 客户端交互。上述方式是否符合 Google Antigravity 当前或未来更新的服务条款（Terms of Service）与使用政策，请由使用者自行评估并承担全部使用与合规风险；如有顾虑，请优先仅使用原生侧边栏视图或关闭可选的运行时挂载功能。

## Star History

<a href="https://www.star-history.com/#wycocoyu/agy-context-dashboard&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=wycocoyu/agy-context-dashboard&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=wycocoyu/agy-context-dashboard&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=wycocoyu/agy-context-dashboard&type=date&legend=top-left" />
 </picture>
</a>

---

> **Fork 与独立演进说明：** 本仓库 **`wycocoyu/agy-context-dashboard`** Fork 自原作者仓库 [`ATtacK030130/antigrative-dashboard`](https://github.com/ATtacK030130/antigrative-dashboard)，目前已在原 [MIT 协议](LICENSE) 下从 `v0.8.12` 基线起与原作者分开设计、独立演进，同时完整保留原版权署名及现有用户配置、`history-v1`、`usage-v1` 与 IDE 存储路径兼容性。

