# Antigravity Dashboard v1.0.18

## v1.0.18 更新内容

- **圆角药丸默认样式轻提示与设置高亮直达（[#205](https://github.com/wycocoyu/agy-context-dashboard/issues/205)）**：在默认圆角药丸（`pill`）样式下，首次打开上下文浮卡底部新增一行可永久关闭的轻提示「新默认圆角药丸 · 点此切换经典样式」，点击即可直达设置并高亮 `胶囊样式` 行 `2.8s`（点击、关闭或切换经典样式后自动永久收起）。
- **实时运行会话浮层更直观的「隐藏 / 设置」高亮直达按钮（[#203](https://github.com/wycocoyu/agy-context-dashboard/issues/203)）**：将默认开启的实时运行会话浮卡右上角按钮文案升级为 `隐藏 / 设置`（含悬停提示），点击直接定位并高亮设置中的「实时运行会话」开关 `2.8s`，方便一键隐藏关闭。
- **包含 v1.0.17 全部更新**：圆角胶囊状态栏与独立位置/样式开关、琥珀闪电速率样式、全局运行中会话浮层、上下文构成 `[百分比 | Token | 两者]` 分段控件与 2 列对齐网格、默认关闭配额耗尽预测及 `[剩余 | 已用]` 全局联动。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.18.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.18.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.18

- **Dismissible first-run Rounded Pill switch tip with Settings highlight jump ([#205](https://github.com/wycocoyu/agy-context-dashboard/issues/205))**: Added a compact, permanently dismissible footer tip (`New default: Rounded pill · Switch to Classic`) under the default `pill` style that jumps directly to **Bar style** (`barVisualStyle`) in Settings and highlights the row for `2.8s` (auto-dismissing when clicked, closed, or switched to `classic`).
- **Clearer `Hide / Settings` highlight shortcut on Live Running Sessions ([#203](https://github.com/wycocoyu/agy-context-dashboard/issues/203))**: Updated the default-on Live Running Sessions popover header action to `Hide / Settings` with a localized tooltip that jumps straight to and highlights the **Live running sessions** toggle for `2.8s`.
- **Includes everything from v1.0.17**: Unified rounded pill style with decoupled placement (`inline` / `footer` / `topbar`), amber Lightning (`bolt`) speed style, global Live Running Sessions popover, segmented `[Percent | Tokens | Both]` 2-column descending context composition, default-off quota forecast with reset summary, and synced `[Left | Used]` quota bar mode.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.18.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.18.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
