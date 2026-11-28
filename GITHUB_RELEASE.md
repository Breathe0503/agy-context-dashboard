# Antigrative Dashboard v1.0.10

## v1.0.10 更新内容

- **修复 Windows 超长对话（>8 MiB）SQLite 归档 `MAX_PATH` 报错与 Node 22 GC 问题（[#143](https://github.com/wycocoyu/agy-context-dashboard/issues/143), [#144](https://github.com/wycocoyu/agy-context-dashboard/pull/144)）**：缩短 `UsageLedger.mergeDisk()` 与 `ingestRows()` 同目录临时文件名（减少约 85–93 字符，远低于 Windows `260` 字符上限），并在 `usage-disk-worker.mjs` 的 `.iterate()` 循环中保留 `StatementSync` 引用，防止 Node 22 下被 V8 GC 提前回收。
- **修复桌面端打开右侧内嵌浏览器时「插件更新」及用量弹窗右侧被遮挡问题（[#141](https://github.com/wycocoyu/agy-context-dashboard/issues/141), [#147](https://github.com/wycocoyu/agy-context-dashboard/pull/147)）**：识别宿主内置浏览器占位区（`[data-browser-hole]`、`webview`）与分栏边界，将 `#plugin-update-dialog`、`#usage-dashboard`、设置弹窗及悬浮卡片约束在左侧未遮挡对话区内居中显示，关闭分栏后自动恢复全窗居中。
- **修复 Antigravity IDE 2.6 点击回复尾部设置齿轮后状态条消失问题（[#142](https://github.com/wycocoyu/agy-context-dashboard/issues/142), [#147](https://github.com/wycocoyu/agy-context-dashboard/pull/147)）**：将设置定位与语言引导中的 `scrollIntoView()` 替换为弹窗内部 `scrollTop` 计算，避免牵动外层 VS Code `webview` 容器偏移，并将 `agentOverlayProbe()` 边界容差由 `3px` 放宽至 `8px`。

## 安装与升级

- **桌面端扩展包**：下载 `antigrative-dashboard-1.0.10.zip`，运行 `python3 manage.py install` 或 `python3 manage.py upgrade`（详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.10.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.10

- **Windows `MAX_PATH` SQLite ledger migration & Node 22 `StatementSync` GC fix ([#143](https://github.com/wycocoyu/agy-context-dashboard/issues/143), [#144](https://github.com/wycocoyu/agy-context-dashboard/pull/144))**: Shortened per-conversation temporary staging names in `UsageLedger.mergeDisk()` and `ingestRows()` to stay well below Windows `MAX_PATH` (`260` chars including `-journal`), and retained `StatementSync` references across `.iterate()` loops in `usage-disk-worker.mjs`.
- **Desktop App right-side embedded browser & split-pane dialog bounds fix ([#141](https://github.com/wycocoyu/agy-context-dashboard/issues/141), [#147](https://github.com/wycocoyu/agy-context-dashboard/pull/147))**: Detected Electron built-in browser holes (`[data-browser-hole]`, `webview`) and split-column bounds so `#plugin-update-dialog`, `#usage-dashboard`, `#pulse-settings-dialog`, and `.card` stay centered/clamped within the unobstructed chat pane instead of under the native `WebContentsView`.
- **Antigravity IDE 2.6 turn-footer settings scroll isolation ([#142](https://github.com/wycocoyu/agy-context-dashboard/issues/142), [#147](https://github.com/wycocoyu/agy-context-dashboard/pull/147))**: Replaced `Element.scrollIntoView()` with container-local `scrollTop` updates (`scrollWithin()`) so opening Settings from a reply footer never shifts the outer VS Code `webview` host, and widened `agentOverlayProbe()` tolerance from `3px` to `8px`.

## Install or update

- **Desktop App bundle**: Download `antigrative-dashboard-1.0.10.zip` and run `python3 manage.py install` or `python3 manage.py upgrade` (see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.10.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
