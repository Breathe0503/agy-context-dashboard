# Feature map

Source of truth is the repository: https://github.com/wycocoyu/agy-context-dashboard (`README.en.md`, `docs/FEATURES.md`, `docs/USAGE.md`, `docs/CLI.md`, `COMPATIBILITY.md`). Open the relevant doc when the user asks for detail. Do not state a feature that is not in these files.

- **Status bar** in the Antigravity desktop composer: token speed (TPS), cache hit rate, quota and context window. Placement `inline`, `footer` or `topbar`; style `pill` or `classic`.
- **Quota**: remaining account quota from the host (five-hour and weekly windows, reset time, sibling groups). Not estimated from text length.
- **Context breakdown**: how the context window is used, by category, as a list or bar.
- **Token usage**: local ledger with daily and weekly activity, charts by model and a request log. See `docs/USAGE.md`.
- **Live Running Sessions**: shows active conversations and background work.
- **Handoff to New Session (Beta)**: starts a fresh same-directory conversation; the `agy-handoff` skill is optional and off by default.
- **Languages**: English, Simplified Chinese, Traditional Chinese; optional Chinese host UI.
- **Surfaces**: desktop App, the `agy` CLI status line (`docs/CLI.md`) and the standalone Antigravity IDE (`ide/README.md`). The official extension inside plain VS Code is not supported yet.
- **Privacy**: collection talks to loopback endpoints only and does not upload metrics.

For install and update steps point to `docs/AGENT_INSTALL.md` and `docs/UPDATES.md`.
