# Filing an issue

Repository: https://github.com/wycocoyu/agy-context-dashboard. Templates: Bug Report and Feature Request in `.github/ISSUE_TEMPLATE/`.

## Steps

1. Ask what happened, what the user expected, and how to reproduce it. For a feature request, ask for the problem it solves.
2. Search first: `gh issue list -R wycocoyu/agy-context-dashboard --search "<keywords>" --state all`. If one matches, show it to the user instead of opening a new one.
3. Collect environment details:
   - OS, and whether it is Remote SSH
   - Surface: desktop App, IDE extension, CLI status line, or installer/updater
   - Plugin version (`version` in `plugin.json`) and Antigravity host version (`hostVersion` from `manage.py status`)
   - Output of `manage.py status` (or `status-cli`)
4. Sanitize everything before it goes in the text:
   - Remove emails, tokens, account names, prompts and conversation content.
   - Replace home-directory paths with `~`.
   - Check `pluginDirectory`, `directory`, `settings` and `path` values in the status JSON.
5. Draft the issue with the template's fields, show the full text, and wait for the user to approve it.
6. Only after approval, and only if the user wants it submitted from this machine, run `gh issue create -R wycocoyu/agy-context-dashboard --title "..." --body-file <file>`. Otherwise hand the text to the user to paste.
