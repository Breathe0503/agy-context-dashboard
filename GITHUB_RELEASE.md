# Antigravity Dashboard v1.0.34

## v1.0.34 更新内容

- **对话流折叠块自动展开开关：总开关 + 5 类子开关（[#347](https://github.com/wycocoyu/agy-context-dashboard/issues/347)）**：新增默认关闭的 `autoExpandBlocks` 总开关与 `autoExpandKinds` 多选子开关组，覆盖 `Hook Json`（`hooks`）、工作阶段 `Worked for`（`work`）、工具/进度/子代理分组（`tools`）、`Ran` 命令与系统行（`commands`）以及默认保持关闭的思考过程（`thinking`）。内嵌设置浮卡与 Control Center 均提供 12 语种同步开关，支持外层展开后串联展开内层节点，并通过 `WeakSet` 保留用户手动收起状态、避让模态弹窗与不可见节点。
- **Antigravity 2.40 Unified 钥匙串切号适配与重授权兼容（[#348](https://github.com/wycocoyu/agy-context-dashboard/issues/348)）**：支持对新版 `gemini` / `antigravity-unified` 槽位（含 `unified: true` 标记）执行捕获、写入与回读校验，同时保留未迁移环境的 `gemini` / `antigravity` 回退。当宿主处于 unified 模式而保险库条目仍为旧格式凭证时，切换熔断（`UNIFIED_REAUTH_REQUIRED`）并展示迁移提示横幅与「旧版格式」徽标引导重新授权；Re-auth 同步适配 `agy login --no-browser`（兼容回退 `agy acp --login`），解决新版 CLI 拒绝 `acp --login` 的问题。
- **状态条自定义浏览器回归测试稳定性修复（[#345](https://github.com/wycocoyu/agy-context-dashboard/pull/345)）**：点击设置按钮时保持卡片悬停态，消除偶发竞态。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.34.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.34.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。
- **CLI 状态栏**：运行 `python3 manage.py install-cli`（或 `python3 manage.py install --with-cli`）。
- **右键菜单汉化（可选）**：安装后运行 `python3 manage.py host-menu-patch --apply`（macOS 需终端有 App 管理权限；宿主每次升级覆盖 asar 后重跑一次即可）。

---

## What changed in v1.0.34

- **Opt-in auto-expand for collapsed chat blocks with per-kind toggles ([#347](https://github.com/wycocoyu/agy-context-dashboard/issues/347))**: Adds a master `autoExpandBlocks` toggle (off by default) paired with five `autoExpandKinds` sub-switches — `hooks` (`Hook Json`), `work` (`Worked for`), `tools` (tool, progress, and subagent groups), `commands` (`Ran` command headers and system rows), and `thinking` (off by default even when the master toggle is enabled). Both the inline settings card and Control Center expose synchronized 12-locale controls, chaining outer-to-inner expansion while preserving manual collapses (`WeakSet`), modal guards, and visibility checks.
- **Antigravity 2.40 unified keychain switching, legacy mismatch guard, and CLI login compatibility ([#348](https://github.com/wycocoyu/agy-context-dashboard/issues/348))**: Supports reading, capturing, writing, and read-back verifying the `gemini` / `antigravity-unified` keychain slot (`unified: true` payloads) while retaining `gemini` / `antigravity` fallback for pre-migration hosts. When a unified host encounters a legacy-shaped vault entry, switching fails closed (`UNIFIED_REAUTH_REQUIRED`) with a migration banner and legacy-format badge guiding Re-auth, and CLI re-auth uses `agy login --no-browser` (falling back to `agy acp --login` on older CLIs).
- **Bar customize UI regression timing stabilization ([#345](https://github.com/wycocoyu/agy-context-dashboard/pull/345))**: Keeps the open card hovered when clicking the settings toggle in the shared browser regression check.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.34.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.34.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
- **CLI status line**: Run `python3 manage.py install-cli` (or `python3 manage.py install --with-cli`).
- **Context-menu localization (optional)**: After installing, run `python3 manage.py host-menu-patch --apply` (on macOS the terminal needs App Management permission; re-run after every host update).
