# Antigravity Dashboard v1.0.25

## v1.0.25 更新内容

- **Remote SSH 左侧仪表盘白屏修复与双端偏好/宿主汉化（`汉`）双向同步（[#253](https://github.com/wycocoyu/agy-context-dashboard/issues/253)、[#255](https://github.com/wycocoyu/agy-context-dashboard/pull/255)）**：调整 `resolvePanelBaseUrl()` 优先复用当前远程窗口宿主挂载的 `sidecar-iframe`（并支持冷启动延迟挂载自动刷新），彻底解决 Remote SSH 窗口打开左侧「agy 仪表盘」触发 404 白屏的问题；同时在面板 iframe 与外层宿主窗口之间建立校验来源的双向 `postMessage` 偏好同步，远程窗口启动自动继承本机中文与预设壁纸，在远端面板点击 `汉` 即可实时汉化外层 Antigravity 界面。
- **活跃会话跳转与明细拆分、仪表盘 iframe 复用与可复制会话 ID（[#244](https://github.com/wycocoyu/agy-context-dashboard/issues/244)）**：彻底区分「点击跳转对应对话」与「点击查看 Token 明细」，复用已加载的仪表盘 iframe 免重载，优化查看中会话提示并在标题旁新增可一键复制的 `会话 ID：xxxx` 标签。
- **上下文卡片反馈入口与可开关 GitHub 快捷图标（[#245](https://github.com/wycocoyu/agy-context-dashboard/issues/245)、[#247](https://github.com/wycocoyu/agy-context-dashboard/pull/247)–[#254](https://github.com/wycocoyu/agy-context-dashboard/pull/254)）**：在上下文卡片底部新增纯文本反馈链接，在缓存/额度卡片与设置头部新增可开关紧凑 GitHub 图标与悬停跳转设置高亮浮层（统一使用安全 DOM API 构建）。
- **实验性账号切换器关闭态零探测硬边界**：关闭期间底层完全懒加载，不读取钥匙串、不扫描本地目录也不读写多账号快照，并同步更新中英文 README 说明。

## 安装与升级

- **桌面端扩展包**：将 `antigrative-dashboard-1.0.25.zip` 解压到 `~/.gemini/config/plugins/` 之外的独立目录，运行 `python3 manage.py install`（Windows 用 `python manage.py install` 或 `./install.ps1`；已安装用户也可直接在面板点击「检查更新」，详情见 [README.md](README.md)）。
- **IDE 扩展包**：下载 `antigrative-dashboard-ide-1.0.25.vsix`，在 IDE 扩展视图选择「从 VSIX 安装」。

---

## What changed in v1.0.25

- **Remote SSH left-nav dashboard fix & bidirectional UI preferences / Host UI Chinese (`汉`) sync ([#253](https://github.com/wycocoyu/agy-context-dashboard/issues/253), [#255](https://github.com/wycocoyu/agy-context-dashboard/pull/255))**: Prioritized the Remote SSH window's own host-mounted `sidecar-iframe` over the local CDP-injected `panelUrl` (with automatic refresh on delayed mounting), fixing the HTTP 404 blank screen on the left-nav **agy Dashboard**; added source-validated bidirectional `postMessage` synchronization for shared UI preferences so remote panels automatically inherit local language and preset wallpaper, and clicking `汉` inside a remote panel translates the outer Antigravity UI immediately.
- **Live Running Sessions navigation split, dashboard iframe reuse & copyable Conversation ID ([#244](https://github.com/wycocoyu/agy-context-dashboard/issues/244))**: Separated direct conversation jumping from token-detail inspection, reused the loaded embedded dashboard iframe via `postMessage` without reloading `src`, clarified the inspected-session banner, and placed a copyable `会话 ID：xxxx` chip beside the session title.
- **Footer feedback link & toggleable card GitHub shortcuts ([#245](https://github.com/wycocoyu/agy-context-dashboard/issues/245), [#247](https://github.com/wycocoyu/agy-context-dashboard/pull/247)–[#254](https://github.com/wycocoyu/agy-context-dashboard/pull/254))**: Added a text-only feedback link to the context card footer, compact toggleable GitHub icons on cache/quota cards and Settings built via DOM APIs, and a hover settings-jump highlight popover.
- **Account switcher true default-off shutoff**: Enforced lazy module loading with zero OS keychain, snapshot, or disk probes while the experimental local account switcher is turned off, with updated bilingual README documentation.

## Install or update

- **Desktop App bundle**: Extract `antigrative-dashboard-1.0.25.zip` to a standalone folder outside `~/.gemini/config/plugins/` and run `python3 manage.py install` (`python manage.py install` or `./install.ps1` on Windows, or use **Check for updates** in the panel; see [README.en.md](README.en.md)).
- **IDE extension**: Download `antigrative-dashboard-ide-1.0.25.vsix` and choose **Install from VSIX…** in the IDE Extensions view.
