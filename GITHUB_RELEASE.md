# Antigravity Dashboard v1.0.19

## v1.0.19 更新内容

- **上下文构成悬停明细浮层与默认「条形 + 两者」布局（[#204](https://github.com/wycocoyu/agy-context-dashboard/issues/204)）**：内联上下文浮窗与侧边栏面板全面支持虚线下划线提示，鼠标悬停或键盘聚焦 `规则 / 技能 / MCP 工具 / 子代理 / 对话消息` 即可弹出可滚动的条目 Token 明细浮层；收紧 2 列图例间距，并将内联卡片视图顺序与默认值调整为 `条形 | 清单`（默认 `条形` + `两者`）。
- **用量统计按 Key 增量重绘、贝塞尔平滑面积图与表格排序（[#207](https://github.com/wycocoyu/agy-context-dashboard/issues/207)）**：汇总卡片、模型图例、Y 轴、额度池条与模型统计表改用按 Key 原地 DOM 复用，消除刷新与排序跳闪；新增 `柱状 | 曲线` 切换（单调防过冲三次贝塞尔渐变面积图 + 自动峰值气泡 + 跨度 >90 天一键切热力图）、3 色「新输入 / 缓存读取 / 输出」占比细条，以及模型表原地排序（总 Token / 缓存命中 / 输出 / 请求数）。
- **实时运行会话尾巴投影修复、待确认阻塞态与后台进程展示（[#211](https://github.com/wycocoyu/agy-context-dashboard/issues/211)）**：为尾部 16 步轮询引入 256 KB 预算上限的专用 `LIVE_TAIL_PROJECTION`，恢复 Antigravity `2.38.0` 活跃会话的步骤进度清单与命令/工具详情，并新增待确认阻塞警示条与后台进程胶囊。
- **默认开启思考动效（0ms 响应 + 点击高亮直达设置）与热力图休闲小游戏（[#212](https://github.com/wycocoyu/agy-context-dashboard/issues/212)）**：提供 `Matrix / Music / Bird / Fish / ASCII / Dots` 6 种纯 Shadow DOM 动效（默认 `matrix`），结合输入框停止按钮实现 `0ms` 运行态响应、设置页实时预览、宽窄屏自适应「推理中」标签、点击动效一键高亮跳转设置，以及默认关闭的热力图贪吃蛇 / 方块小游戏。
- **每轮回复耗时统计、原生顶栏挂载与侧边栏 5-Tab 精简（[#210](https://github.com/wycocoyu/agy-context-dashboard/issues/210)）**：每轮回复统计条新增执行耗时与详情气泡；顶置状态栏无缝挂载进原生标题栏工具区并具备溢出防裁切密度分级；侧边栏精简为 5 个页签并独立 `Sessions` 页签与全局用量汇总。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.19.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.19.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.19

- **Context composition hover drilldown popovers & `Bar + Both` defaults ([#204](https://github.com/wycocoyu/agy-context-dashboard/issues/204))**: Added dotted-underline hover/focus drilldown popovers across both the inline context card and sidebar panel to inspect concrete `Rules`, `Skills`, `MCP tools`, `Subagents`, and `Chat messages` token entries on demand, tightened 2-column legend spacing, and updated inline context defaults to `Bar | List` (`Bar` first, defaulting to `Bar` + `Both`).
- **Usage dashboard keyed DOM patching, smooth Bézier area chart & table sorting ([#207](https://github.com/wycocoyu/agy-context-dashboard/issues/207))**: Upgraded summary cards, legend pills, Y-axis, pool strip, and model table to keyed in-place DOM patching for flicker-free updates; added a `Bars | Curve` switcher with monotonic cubic Bézier gradient area chart, automatic peak badge, and `>90d` heatmap shortcut; added a 3-color `New input / Cache read / Output` ratio strip and in-place table sorting (`Tokens / Cache hit / Output / Calls`).
- **Live Running Sessions tail projection, waiting blockers & background processes ([#211](https://github.com/wycocoyu/agy-context-dashboard/issues/211))**: Added a 256 KB bounded `LIVE_TAIL_PROJECTION` for trailing 16-step polling to restore `update_steps` checklists and tool/command details on Antigravity `2.38.0`, plus waiting-confirmation blocker banners and background process pills.
- **Default-on thinking animations (0ms detection + click-to-highlight Settings jump) & opt-in heatmap mini-game ([#212](https://github.com/wycocoyu/agy-context-dashboard/issues/212))**: Shipped 6 pure Shadow DOM animations (`Matrix / Music / Bird / Fish / ASCII / Dots`, default `matrix`) with live Settings preview, instant `0ms` composer Stop-button running detection, responsive thinking label, click-to-highlight Settings jump, and an opt-in (default `off`) Snake / Blocks heatmap mini-game.
- **Per-turn execution duration footer, native titlebar topbar mount & 5-tab sidebar ([#210](https://github.com/wycocoyu/agy-context-dashboard/issues/210))**: Added wall-clock/active turn duration and detail popover to reply telemetry footers; mounted topbar placement cleanly into the native pane titlebar with `no-drag` and overflow-aware density tiers; streamlined the sidebar to 5 tabs with a dedicated `Sessions` tab and global usage totals.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.19.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.19.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
