# Antigravity Dashboard v1.0.21

## v1.0.21 更新内容

- **移交新会话（Beta）与原生两级联动模型选择器（[#214](https://github.com/wycocoyu/agy-context-dashboard/issues/214)）**：在上下文卡片「压缩」按钮旁与侧边面板新增「移交新会话（Beta）」入口，上下文达到 `80%` 时弹出清爽的琥珀色状态点提醒气泡；点击后弹出轻量 Top-Layer 目的输入与两级联动模型 / 思考深度选择器（按模型家族分组、自动置灰不可用项），通过 Antigravity 原生 Connect RPC 直接拉起同目录 / 同 worktree 新会话并发送四段式脱敏交接指令，不碰当前聊天输入框；内置「打开新会话」按钮直击侧边栏内层锚点秒切对话；配套升级版 `agy-handoff` Skill 默认物理停用（`SKILL.md.disabled`，安装 0 额外技能占用），支持在设置中按需独立开关。
- **胶囊底栏无边框悬停样式、药丸保轮数与悬停明细浮层修复（[#214](https://github.com/wycocoyu/agy-context-dashboard/issues/214)）**：默认 `pill` 底栏升级为静止透明无边框、悬停或展开时浮现柔和底色；修复默认 `pill` 模式下窄宽与发送态因双倍间距提前丢 `· N轮` 的问题并让竖线分隔符严格居中；将构成悬停明细、移交浮窗与 80% 气泡全部提升至 Top Layer 彻底消除卡片遮挡，同时修复 60+ 项技能长列表被压扁裁切的问题。
- **`agy-powertools` 共存隔离与侧边栏入口稳定性增强（[#216](https://github.com/wycocoyu/agy-context-dashboard/issues/216)、[#217](https://github.com/wycocoyu/agy-context-dashboard/pull/217)）**：加固与 `agy-powertools` 并存时的宿主汉化与 DOM 隔离，修复其他插件在锚点后插入入口时侧边栏导航按钮抖动或移位的问题。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.21.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.21.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.21

- **Handoff to New Session (Beta) with native 2-level model picker & opt-in `agy-handoff` skill ([#214](https://github.com/wycocoyu/agy-context-dashboard/issues/214))**: Added a `Handoff (Beta)` trigger beside `Compact` and a non-blocking `80%` context waterline bubble (with refreshed amber warning palette) opening a Top-Layer goal & native-style 2-level cascading model/thinking-effort selector; launches a fresh same-directory/same-worktree session directly via Antigravity Connect RPCs without touching the current composer, sends a structured 4-section redacted takeover prompt with bounded `transcript.jsonl` / `transcript_full.jsonl` guidance, routes `Open session` straight to the inner sidebar `<a href="/c/<id>">` SPA anchor, and ships the upgraded `mattpocock/skills/handoff`-inspired `agy-handoff` skill disabled by default (`SKILL.md.disabled`, zero unsolicited skill tokens on install) with an independent Settings toggle.
- **Borderless hover-reveal pill bar, pill rounds preservation & Top-Layer drilldown list fixes ([#214](https://github.com/wycocoyu/agy-context-dashboard/issues/214))**: Refined default `pill` styling to transparent/borderless at rest with soft hover/expanded pill reveal; fixed `pill` CSS specificity and double-gap inflation so `· N turns` stays visible at normal and active-send widths with centered dividers; promoted composition drilldown, handoff, and waterline popovers to Top Layer (`popover="manual"`) and fixed 60+ item vertical row clipping with scrollable flex columns (`min-height: 22px`).
- **`agy-powertools` coexistence, i18n isolation & sidebar stability ([#216](https://github.com/wycocoyu/agy-context-dashboard/issues/216), [#217](https://github.com/wycocoyu/agy-context-dashboard/pull/217))**: Hardened coexistence and host i18n isolation alongside `agy-powertools`, and kept the sidebar `navBtn` stable when other plugins insert entries after the anchor.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.21.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.21.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
