# Diagnostics

Run these from the plugin source folder (the checkout or unpacked release). They only read state.

```bash
python3 manage.py status       # desktop App (use `python` on Windows)
python3 manage.py status-cli   # CLI status line
```

Both print JSON. Read these fields of `status`:

| Field | Meaning |
| --- | --- |
| `installed`, `enabled` | Plugin present and switched on |
| `hostVersion`, `hostRequiresDebugFlag` | Antigravity version; whether it needs the loopback debug flag |
| `debugPortAvailable`, `debugPortHint` | No debug port means the inline bar cannot attach; the hint gives the fix |
| `conflictingPluginDirectories`, `mixedSourceInPluginDirectory`, `pluginConflictHint` | Duplicate or source-polluted plugin folders |
| `launchConfiguration`, `launcher` | Whether the debug-port launch entry exists |
| `cli` | CLI adapter state, including `stale` |

## Common cases

- **Bar missing, `debugPortAvailable: false`**: Antigravity was not started with the loopback debug flags. Show the `debugPortHint` text and let the user choose to run `install-launcher` or `launch --relaunch`.
- **Conflicts or mixed source**: show `pluginConflictHint`. Do not move or delete folders yourself.
- **`installed: false`**: ask whether to run `manage.py install`; follow `docs/AGENT_INSTALL.md`.
- **CLI `stale: true`**: the CLI adapter is older than the source version; re-installing needs the user's confirmation.

Anything that changes state (`install`, `enable`, `disable`, `uninstall`, `install-launcher`, `launch`) is the user's decision. Explain the effect first.
