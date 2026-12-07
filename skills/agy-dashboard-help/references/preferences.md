# Changing preferences

Preferences live in a small JSON file named `preferences.json`:

| OS | Desktop App / CLI |
| --- | --- |
| Linux | `${XDG_DATA_HOME:-~/.local/share}/AntigravityPulse/preferences.json` |
| macOS | `~/Library/Application Support/AntigravityPulse/preferences.json` |
| Windows | `%LOCALAPPDATA%\AntigravityPulse\preferences.json` |

The standalone IDE keeps its own copy in its own data directory. Ask which surface the user means if it is not clear.

## How to change a setting

1. Read the file. If it does not exist, the plugin is using defaults.
2. Change only the requested key and keep every other key, including `schema` and `revision`. Write valid JSON.
3. The dashboard Settings dialog is the supported way to see a change live. After a file edit, tell the user to reopen the dashboard or restart Antigravity if the change does not appear.
4. Invalid values are rejected by the plugin, so use only the values below.

## Keys and allowed values

| Key | Values | Meaning |
| --- | --- | --- |
| `language` | `"en"`, `"zh-CN"`, `"zh-TW"` | Dashboard language |
| `hostUiLocalization` | `true`, `false` | Simplified Chinese for the host UI |
| `barPlacement` | `"inline"`, `"footer"`, `"topbar"` | Where the bar sits |
| `barVisualStyle` | `"pill"`, `"classic"` | Bar look |
| `stripMode` | `"full"`, `"minimal"` | Full or minimal strip |
| `speedStyle` | `"minimal"`, `"bolt"` | Speed card style |
| `quotaDisplay` | `"both"`, `"auto"`, `"compact"`, `"weekly"` | Which quota windows show |
| `quotaFetch` | `true`, `false` | `false` stops the quota requests to the host |
| `quotaForecast` | `true`, `false` | Depletion-pace forecast badge |
| `themeMode` | `"auto"`, `"light"`, `"dark"` | Theme |
| `contextChipMode` | `"rounds"`, `"label"`, `"compact"` | Context chip text |
| `cacheChipMode` | `"both"`, `"tokens"`, `"hit"` | Cache chip text |
| `liveSessions` | `true`, `false` | Live Running Sessions chip |
| `turnFooter` | `true`, `false` | Per-turn reply footer |
| `sidebarDashboard` | `true`, `false` | Sidebar dashboard entry |
| `thinkingStatus` | `true`, `false` | Thinking status animation |
| `thinkingLoader` | `"matrix"`, `"music"`, `"bird"`, `"fish"`, `"ascii"`, `"dots"` | Animation style |
| `activityMiniGame` | `"off"`, `"snake"`, `"blocks"`, `"random"` | Heatmap mini-game |
| `handoff` | `true`, `false` | Handoff to New Session (Beta) button |
| `handoffSkill` | `true`, `false` | Bundled `agy-handoff` skill |

`barOrder` and `barHidden` take lists of `speed`, `cache`, `quota`, `context`. `barOrder` must list all four once; `barHidden` must leave at least one visible. `barColors` is an object of `#rgb` / `#rrggbb` values. For these three, point the user to the Settings dialog instead of editing the file.

## Examples

- "Switch to Chinese": set `"language": "zh-CN"`.
- "Put the bar in the top bar": set `"barPlacement": "topbar"`.
- "Stop fetching quota": set `"quotaFetch": false`.

The CLI status line language and display flags are set at install time (`manage.py install-cli --language ... --hide-claude --show-model`); see `docs/CLI.md`. Do not run that without the user's confirmation.
