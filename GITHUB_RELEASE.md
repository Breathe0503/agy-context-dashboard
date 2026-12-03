# Antigravity Dashboard v1.0.13

## v1.0.13 更新内容

- **Desktop / IDE / CLI 内存、缓存与 I/O 边界治理（[#175](https://github.com/wycocoyu/agy-context-dashboard/issues/175)、[#162](https://github.com/wycocoyu/agy-context-dashboard/issues/162)、[#177](https://github.com/wycocoyu/agy-context-dashboard/pull/177)）**：为 `UsageLedger`、`MetricsStore`、`host-i18n`、`ide/runtime.mjs`、`audit.mjs` 与 `ipc-host.cjs` 增加 LRU 缓存上限、文件尾读（256 KiB）与 `widget.log` 截断上限（2 MiB），改用懒编译分桶正则消除重复扫描与正则分配，将 `InsightsScanner` 改为分片流式读写，并在隐藏弹窗/面板时卸载捕获监听与定时器、对未就绪调试端口实施退避与静态指纹缓存。
- **Windows 手动压缩包安装检查更新误报修复（[#176](https://github.com/wycocoyu/agy-context-dashboard/issues/176)、[#179](https://github.com/wycocoyu/agy-context-dashboard/pull/179)）**：检查 Win32 `st_reparse_tag` 标志位，放行 CompactOS/WOF、OneDrive 云文件占位等透明非代理重解析点（同时继续拒绝真实符号链接与 junction），并在 Windows Python 探测中跳过 `PATH` 前排的非原生 MSYS2/Cygwin POSIX Python。
- **侧边栏流式全页滚动与 Insights 会话分页（[#178](https://github.com/wycocoyu/agy-context-dashboard/pull/178)）**：移除 580px 卡片外壳改为侧边栏流式滚动，恢复宽屏 860px 居中最大宽度并同步吸顶高度，为 Insights 新增会话分页。
- **移动端 CLI 状态栏开关与 4MB 输入上限（[#171](https://github.com/wycocoyu/agy-context-dashboard/pull/171)）**：新增 `--hide-claude` 与 `--show-model` 适配窄屏终端，将状态栏 stdin 上限提升至 4 MiB 并完善参数透传。
- **品牌命名统一与免责声明（[#167](https://github.com/wycocoyu/agy-context-dashboard/pull/167)）**：将剩余界面标签统一为 Antigravity Dashboard（保持插件 ID 不变），保留上游 AG Pulse 版权声明并补充非官方扩展说明。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.13.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.13.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.13

- **Bounded caches, GC churn, DOM observers & I/O across Desktop/IDE/CLI ([#175](https://github.com/wycocoyu/agy-context-dashboard/issues/175), [#162](https://github.com/wycocoyu/agy-context-dashboard/issues/162), [#177](https://github.com/wycocoyu/agy-context-dashboard/pull/177))**: Enforced LRU caps across `UsageLedger`, `MetricsStore`, `host-i18n`, `ide/runtime.mjs`, `audit.mjs`, and `ipc-host.cjs` (including 256 KiB tail reads and 2 MiB `widget.log` caps), switched DOM translation to lazy indexed buckets without per-string regex allocations, streamed `InsightsScanner` shard reads/writes, detached modal capture listeners and panel timers when hidden, and throttled status/config writes with `statSync` stamps.
- **Windows manual ZIP update location & POSIX Python fixes ([#176](https://github.com/wycocoyu/agy-context-dashboard/issues/176), [#179](https://github.com/wycocoyu/agy-context-dashboard/pull/179))**: Inspected Win32 `st_reparse_tag` in `compat/update-lock.py` so transparent storage/sync reparse filters (CompactOS/WOF, OneDrive Cloud Files, deduplication) are accepted while symlinks/junctions remain rejected, and filtered out non-native MSYS2/Cygwin POSIX Python binaries in `sidecars/panel/updater.mjs`.
- **Full-sidebar flow scroll & Insights session pagination ([#178](https://github.com/wycocoyu/agy-context-dashboard/pull/178))**: Removed the 580px card shell in favor of full-sidebar flow scrolling, restored the 860px wide-viewport centered max-width, and added pagination to Insights sessions.
- **Mobile CLI statusline flags & 4 MiB input cap ([#171](https://github.com/wycocoyu/agy-context-dashboard/pull/171))**: Added `--hide-claude` and `--show-model` for narrow terminals, raised the CLI payload limit to 4 MiB, and fixed flag forwarding.
- **Brand normalization & disclaimer ([#167](https://github.com/wycocoyu/agy-context-dashboard/pull/167))**: Normalized remaining visible labels to Antigravity Dashboard while preserving upstream AG Pulse copyright notices and adding an unofficial extension disclaimer.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.13.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.13.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
