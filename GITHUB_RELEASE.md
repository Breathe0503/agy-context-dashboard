# Antigravity Dashboard v1.0.17

## v1.0.17 更新内容

- **圆角胶囊状态栏、独立位置与样式开关及琥珀闪电速率样式（[#205](https://github.com/wycocoyu/agy-context-dashboard/issues/205)）**：将栏位位置（`barPlacement`：默认输入框内联 `inline` / 底部独占行 `footer` / 顶栏 `topbar`）与视觉样式（`barVisualStyle`：默认圆角胶囊 `pill` / 经典 `classic`）解耦，拉开胶囊内图标与分割线间距并加窄屏保底；修复同宿主重挂闪烁并新增琥珀色 **闪电（`bolt`）** 速率卡片样式。
- **全局运行中会话浮层（Live Running Sessions）、独立开关与双跳转（[#203](https://github.com/wycocoyu/agy-context-dashboard/issues/203)）**：新增非阻塞运行中会话聚合模块 `live-sessions.mjs`，在有活跃任务时自动浮现 `● N` 呼吸徽标（空闲占 `0px`），悬浮/钉选展开 `468px` 运行中会话卡片，展示当前步骤/工具状态与可展开子 Agent/Swarm 汇总，支持一键切回宿主对话或点击 `详情 ›` 跳转仪表盘深挖，并提供持久化 `liveSessions` 开关与设置高亮直达按钮。
- **上下文构成 `[百分比 | Token | 两者]` 分段切换、降序分段条与 2 列对齐网格（[#204](https://github.com/wycocoyu/agy-context-dashboard/issues/204)）**：内嵌上下文浮卡加宽至 `392px`，将循环切换按钮改为显式 `[百分比 | Token | 两者]` 分段控件；内嵌与侧边栏上下文构成统一升级为按占比降序排列的 `7px` 圆角分段条 + 2 列对齐网格，并微调深浅色 `--pulse-seg-*` 对比度。
- **配额耗尽预测默认关闭与重置摘要、`[剩余 | 已用]` 圆环/条形联动及移除像素猫样式（[#199](https://github.com/wycocoyu/agy-context-dashboard/issues/199)）**：新增默认关闭的 `quotaForecast` 开关（默认隐藏耗尽预警徽标，在进度条下方直接展示倒计时与具体重置时间），打通 `[剩余 | 已用]` 模式在内嵌配额圆环弧线、百分比、悬浮进度条、同池分组与仪表盘的全局联动，并彻底移除旧像素猫（`cat`）速率样式（已有配置平滑回退到默认 `minimal`）。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.17.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.17.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.17

- **Unified rounded pill style, decoupled placement (`inline` / `footer` / `topbar`) & amber Lightning (`bolt`) speed style ([#205](https://github.com/wycocoyu/agy-context-dashboard/issues/205))**: Decoupled `barPlacement` (`inline` default / `footer` / `topbar`) from `barVisualStyle` (`pill` default / `classic`), widened pill chip padding and hairline divider spacing with narrow-width floors, fixed the `sameMount` flicker loop preserving `--pulse-native-room`, and added the amber **Lightning (`bolt`)** speed card style across the inline widget and dashboard panel.
- **Global Live Running Sessions popover, toggle & dual jump ([#203](https://github.com/wycocoyu/agy-context-dashboard/issues/203))**: Added non-blocking `live-sessions.mjs` aggregation across local endpoints, an auto-hiding `● N` live pulse chip (`0px` when idle), a pinnable `468px` Live Running Sessions popover with active step/tool status and expandable subagent/Swarm rollups, 1-click host conversation switching plus `Details ›` dashboard drilldown, a persisted `liveSessions` toggle (default on), and a highlighted Settings shortcut.
- **Context composition segmented `[Percent | Tokens | Both]` toggle, 2-column descending bar grid & refined palette ([#204](https://github.com/wycocoyu/agy-context-dashboard/issues/204))**: Widened the inline context popover to `392px`, replaced the single cycling value button with explicit `[Percent | Tokens | Both]` segmented controls, upgraded both inline and sidebar context composition to a descending `7px` rounded segmented bar with a compact 2-column aligned grid, and refined dark/light `--pulse-seg-*` contrast.
- **Default-off quota forecast with reset summary, `[Left | Used]` ring/bar mode toggle & pixel-cat style removal ([#199](https://github.com/wycocoyu/agy-context-dashboard/issues/199))**: Added a persisted `quotaForecast` toggle defaulting to off (hiding the depletion-pace badge by default while showing `{countdown} · {resetAt}` below quota bars), synchronized `[Left | Used]` (`quotaBarMode`) across the inline quota ring arc, inline percentages, hover bars, sibling pools, and dashboard bars, and removed the legacy pixel-cat (`cat`) speed rasterizer (saved preferences fall back cleanly to `'minimal'`).

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.17.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.17.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
