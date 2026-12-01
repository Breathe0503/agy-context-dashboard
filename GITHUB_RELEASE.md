# Antigrative Dashboard v1.0.11

## v1.0.11 更新内容

- **主侧边栏一体化「AGY Dashboard」面板与设置入口（[#154](https://github.com/wycocoyu/agy-context-dashboard/issues/154), [#157](https://github.com/wycocoyu/agy-context-dashboard/pull/157)）**：将 `AGY Dashboard` 入口移至 Antigravity 主设置侧边栏 Customizations 下方，内嵌 Dashboard 与设置统一工作区，修复宽屏图表尺寸适配，并将 `sidebarDashboard` 加入偏好设置白名单。
- **校准 4 级智能 `/compact` 压缩建议与开关（[#148](https://github.com/wycocoyu/agy-context-dashboard/issues/148)）**：新增基于上下文指标校准的 4 级 `/compact` 建议评估、同步上下文告警颜色及单次提醒气泡，并提供 `compactAdvisor` 开关（默认关闭）。
- **配额 RPC 拉取开关（[#153](https://github.com/wycocoyu/agy-context-dashboard/issues/153), [#156](https://github.com/wycocoyu/agy-context-dashboard/pull/156)）**：新增 `quotaFetch` 开关以按需禁用底层配额 RPC 请求，并修复状态条内 `onQuotaFetchChanged` 回调调用。
- **Windows 稳定性与测试加固（[#157](https://github.com/wycocoyu/agy-context-dashboard/pull/157), [#163](https://github.com/wycocoyu/agy-context-dashboard/pull/163), [#164](https://github.com/wycocoyu/agy-context-dashboard/pull/164)）**：修复 Windows 下 transcript 与 SQLite worker 问题及定时器退出行为，加固 sidecar 锁 NTFS 重试、debug 重启及 Python 提示，并稳定跨日定价与 Windows 并发测试断言超时。

## 安装与升级

- **桌面端扩展包**：下载 `antigrative-dashboard-1.0.11.zip`，运行 `python3 manage.py install` 或 `python3 manage.py upgrade`（详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.11.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.11

- **Unified sidebar AGY Dashboard + Settings workspace ([#154](https://github.com/wycocoyu/agy-context-dashboard/issues/154), [#157](https://github.com/wycocoyu/agy-context-dashboard/pull/157))**: Moved the `AGY Dashboard` entry to the Antigravity main Settings sidebar below Customizations, embedded the unified Dashboard + Settings workspace with wide-screen chart sizing fixes, and whitelisted `sidebarDashboard` in preferences.
- **Calibrated 4-tier Smart `/compact` Advisor & toggle ([#148](https://github.com/wycocoyu/agy-context-dashboard/issues/148))**: Added calibrated 4-tier Smart `/compact` Advisor scoring, synced context alert colors, and a single-shot advisor bubble with a `compactAdvisor` toggle (defaulting to off).
- **Quota RPC fetch toggle ([#153](https://github.com/wycocoyu/agy-context-dashboard/issues/153), [#156](https://github.com/wycocoyu/agy-context-dashboard/pull/156))**: Added the `quotaFetch` preference toggle to disable underlying quota RPC calls and fixed the `onQuotaFetchChanged` callback in `compat/inline-widget.cjs`.
- **Windows stability & test hardening ([#157](https://github.com/wycocoyu/agy-context-dashboard/pull/157), [#163](https://github.com/wycocoyu/agy-context-dashboard/pull/163), [#164](https://github.com/wycocoyu/agy-context-dashboard/pull/164))**: Fixed Windows transcript/SQLite worker bugs and sync timer exit, hardened sidecar lock NTFS retries, debug relaunch, and Python hints, pinned pre-cutover Argon/Carbon pricing test dates, and stabilized Windows concurrent settle timeouts.

## Install or update

- **Desktop App bundle**: Download `antigrative-dashboard-1.0.11.zip` and run `python3 manage.py install` or `python3 manage.py upgrade` (see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.11.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
