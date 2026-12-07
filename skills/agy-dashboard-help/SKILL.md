---
name: agy-dashboard-help
description: 'Help with the Antigravity Dashboard plugin: change its settings, explain its features, diagnose install problems, or draft a sanitized GitHub issue.'
---

# Antigravity Dashboard Help (`agy-dashboard-help`)

Route the request to one workflow, read only that reference file, and do not load the others.

| User wants | Read |
| --- | --- |
| Change language, bar placement/style, quota display or another setting | `references/preferences.md` |
| Know what the plugin can do | `references/features.md` |
| Fix a missing bar, a debug-port message, plugin conflicts or a broken CLI status line | `references/diagnostics.md` |
| Report a bug or request a feature | `references/issue-filing.md` |

## Rules

1. Answer feature questions only from `references/features.md` and the repository docs it links. If something is not documented there, say so instead of guessing.
2. Before changing anything, say which setting you will change and to which value. Change only that key.
3. Run only the read-only commands listed in the references. Never run `install`, `uninstall`, `disable`, `package` or `launch --relaunch` unless the user asks for that exact action.
4. Never print or copy emails, tokens, conversation text, prompts or home-directory paths. Replace `/home/<name>`, `/Users/<name>` and `C:\Users\<name>` with `~`.
5. Never open an issue or post anywhere without the user's explicit confirmation of the final text.
