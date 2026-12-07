# Antigravity Dashboard v1.0.22

## v1.0.22 更新内容

- **实时运行会话「本会话」高亮、底栏细线图标与侧边「会话列表」升级（[#226](https://github.com/wycocoyu/agy-context-dashboard/issues/226)）**：为实时运行会话浮窗中的当前会话新增淡主题色背景选中态、柔边框与左侧 3px 指示条，并将中文标签由 `本窗` 优化为 `本会话`（繁中 `本工作階段`）；收敛非当前项悬停标题色，修复悬停后点击底栏实时会话按钮反而关闭弹窗的问题；将底栏突兀的实心蓝点替换为与右侧芯片同笔触的 `13px` 细线双环活动图标并优化 pill 模式间距；在侧边面板「会话列表」Tab 顶部新增实时运行分组区，同时给历史会话列表中的当前会话加上一致的选中高亮。
- **内置按需 `agy-dashboard-help` 帮助技能与运行态 `dashboard-cli`（[#209](https://github.com/wycocoyu/agy-context-dashboard/issues/209)、[#225](https://github.com/wycocoyu/agy-context-dashboard/pull/225)）**：随插件打包轻量 `agy-dashboard-help` Skill，并提供独立的运行态 `compat/dashboard-cli.mjs`，支持直接读取/热更新偏好设置与离线诊断。
- **自动隐藏无权限额度池与移交模型过滤（[#199](https://github.com/wycocoyu/agy-context-dashboard/issues/199)、[#224](https://github.com/wycocoyu/agy-context-dashboard/pull/224)）**：当官方接口已返回有效额度池时自动隐藏账号无权限的空池，并在「移交新会话」模型选择器中同步过滤无权限禁用模型。
- **精简冗余设置**：移除「自定义思考动效」与「活动热力图小游戏」相关入口与渲染代码（净减 700+ 行），旧版 `preferences.json` 残留字段静默忽略不报错。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.22.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.22.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.22

- **Live Running Sessions current-session highlight, refined live chip icon & Sessions tab live section ([#226](https://github.com/wycocoyu/agy-context-dashboard/issues/226))**: Highlighted the current session row with an accent-tinted background, soft border, and 3px left indicator bar while calming non-current hover titles; refined the Chinese badge from `本窗` to `本会话` (`本工作階段` in Traditional Chinese); fixed the hover-then-click close race on the live chip; replaced the heavy solid blue dot with a 13px fine-stroke dual-ring icon and balanced pill bar spacing; embedded a Live Running Sessions section and current-session highlight inside the sidebar **Sessions** tab.
- **Bundled on-demand `agy-dashboard-help` skill & runtime `dashboard-cli` ([#209](https://github.com/wycocoyu/agy-context-dashboard/issues/209), [#225](https://github.com/wycocoyu/agy-context-dashboard/pull/225))**: Bundled the lightweight `agy-dashboard-help` skill alongside standalone `compat/dashboard-cli.mjs` for live preferences management and offline diagnostics.
- **Unentitled quota pool & Handoff model filtering ([#199](https://github.com/wycocoyu/agy-context-dashboard/issues/199), [#224](https://github.com/wycocoyu/agy-context-dashboard/pull/224))**: Automatically hide unentitled quota pools when active pools exist, and hide disabled unentitled models in the Handoff model picker.
- **UI & preferences cleanup**: Removed custom thinking animations and the activity heatmap mini-game (-700 lines) while safely ignoring legacy keys in existing `preferences.json` files.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.22.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.22.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
