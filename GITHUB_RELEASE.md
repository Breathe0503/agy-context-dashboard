# Antigravity Dashboard v1.0.15

## v1.0.15 更新内容

包含尚未公开发布的 v1.0.14 全部修复。v1.0.14 因 macOS UI 验证失败未生成正式发布。

- **发布前界面验证同步（[#188](https://github.com/wycocoyu/agy-context-dashboard/pull/188)）**：明确准备悬停和菜单交互的前置状态，等待响应式表格完成溢出分类，保留原有行为断言，并支持候选分支运行完整三端验证。

- **同名影子插件冲突拦截、源码防误删与更新诊断细分（[#184](https://github.com/wycocoyu/agy-context-dashboard/issues/184)、[#176](https://github.com/wycocoyu/agy-context-dashboard/issues/176)、[#185](https://github.com/wycocoyu/agy-context-dashboard/pull/185)）**：拒绝从 `~/.gemini/config/plugins/` 及其子目录内执行安装或启用（零锁文件/零 `.pyc` 写入，并对共享 `plugins` 根目录给出保留其他插件的专门指引），拦截同级重复 `antigravity-pulse` 目录，保护混入源码的标准目录免被覆盖或递归卸载，在 `manage.py status` 输出冲突目录与修复提示，并将更新器位置错误细分为 `plugin-conflict`、`non-native-location`、`linked-location` 与 `runtime-missing` 三语提示，同时兼容大小写不敏感卷的中断恢复。
- **用量图表悬浮卡片侧向避让与多模型行数收敛（[#180](https://github.com/wycocoyu/agy-context-dashboard/issues/180)、[#181](https://github.com/wycocoyu/agy-context-dashboard/pull/181)）**：将用量看板悬停提示卡置于柱条旁侧并限制高密度模型明细行数，避免遮挡柱状图、顶部控件与底部额度池条。
- **全仓品牌命名、请求头与安装文档一致性清理（[#167](https://github.com/wycocoyu/agy-context-dashboard/issues/167)、[#185](https://github.com/wycocoyu/agy-context-dashboard/pull/185)）**：修正残留 `Antigrative Dashboard` 拼写错词、私有包名与 HTTP `User-Agent`，移除不存在的 `manage.py upgrade` 命令与钉死旧版本号，补充独立目录安装规范，同时完整保留内部插件 ID 与存量在线更新兼容。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.15.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.15.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.15

Includes all fixes from the unpublished v1.0.14 candidate. The v1.0.14 tag did not produce a public release because macOS UI verification failed.

- **Release UI verification setup ([#188](https://github.com/wycocoyu/agy-context-dashboard/pull/188))**: Prepare hover and menu interactions explicitly, wait for responsive table overflow classification, retain existing behavior assertions, and allow candidate branches to run the full three-OS verification matrix.

- **Shadow plugin conflict preflight, mixed-checkout protection & localized updater diagnostics ([#184](https://github.com/wycocoyu/agy-context-dashboard/issues/184), [#176](https://github.com/wycocoyu/agy-context-dashboard/issues/176), [#185](https://github.com/wycocoyu/agy-context-dashboard/pull/185))**: Blocked `install` and `enable` inside `~/.gemini/config/plugins/` with zero `.pyc` or lock writes (plus safe shared-root instructions), rejected sibling duplicate `antigravity-pulse` manifests, protected mixed/nested source checkouts during `install`/`enable`/`uninstall`, surfaced `conflictingPluginDirectories` in `manage.py status`, added trilingual `plugin-conflict` / `non-native-location` / `linked-location` / `runtime-missing` updater diagnostics, and normalized case-insensitive volume recovery paths.
- **Usage chart hover tooltip placement & dense row cap ([#180](https://github.com/wycocoyu/agy-context-dashboard/issues/180), [#181](https://github.com/wycocoyu/agy-context-dashboard/pull/181))**: Placed the Usage dashboard hover tooltip beside the hovered bar and capped high-cardinality model rows so bars, controls, and pool strips stay unobstructed.
- **Repository naming, User-Agent & documentation cleanup ([#167](https://github.com/wycocoyu/agy-context-dashboard/issues/167), [#185](https://github.com/wycocoyu/agy-context-dashboard/pull/185))**: Fixed remaining `Antigrative Dashboard` typos, aligned private package names, HTTP `User-Agent` headers, and demo slugs, removed nonexistent `manage.py upgrade` docs and stale version pins, and preserved `antigravity-pulse` internal ID and release asset wire compatibility.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.15.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.15.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
