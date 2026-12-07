---
name: agy-handoff
description: 'Compact the current Antigravity session into a high-signal, redacted handoff document in the OS temp directory, present a copy-ready starter prompt, and offer a one-click confirmation with model selection to launch the new session directly via ConversationService. Trigger when context occupancy is high or the user invokes Handoff to New Session.'
---

# Antigravity Session Handoff (`agy-handoff`)

Compress the current session into a concise, verifiable handoff document so a fresh Antigravity session can continue immediately without relitigating settled decisions, repeating dead ends, or losing critical details.

## Workflow

1. **Inspect live workspace & session context (safe stop)**:
   - Run lightweight read-only checks (`git status --short`, current repository/worktree directory, current branch, recent commits, active Issue/PR/task URLs referenced in this session, and any active background tasks or listening ports).
   - Never run destructive or external write actions (`git push`, deleting branches, posting external comments) unless explicitly instructed.
   - When `$ANTIGRAVITY_LS_ADDRESS` and `$ANTIGRAVITY_CSRF_TOKEN` are set, read:
     - Current conversation metadata via `POST http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/GetConversation` (`x-antigravity-csrf-token: $ANTIGRAVITY_CSRF_TOKEN`, `{"conversationId": "$ANTIGRAVITY_CONVERSATION_ID"}`) to capture `metadata.projectId`, `metadata.environmentId` (if present), and `annotations.title`.
     - Live available models (best-effort) via `POST http://$ANTIGRAVITY_LS_ADDRESS/exa.language_server_pb.LanguageServerService/GetUserStatus` (`x-codeium-csrf-token: $ANTIGRAVITY_CSRF_TOKEN`, `{}`) → `userStatus.cascadeModelConfigData.clientModelConfigs` (`label` + `modelOrAlias.model`).
2. **Write a redacted handoff document to the OS temp directory**:
   - Save to `$TMPDIR/agy-handoff-<YYYYMMDD>-<slug>.md` (fallback `/tmp/agy-handoff-<YYYYMMDD>-<slug>.md` on macOS/Linux, `%TEMP%\agy-handoff-<YYYYMMDD>-<slug>.md` on Windows) so the workspace repository stays clean.
   - **Never duplicate** content already tracked in specs, plans, ADRs, issues, PRs, commits, or diffs — reference them by exact file path, commit SHA, or URL instead.
   - **Redact all secrets and personal paths**: replace API keys, tokens, cookies, passwords, and PII with `[REDACTED]`, and home directories with `~`.
   - Include these sections:
     - **Source Session & Task Links**:
       - Source Session ID (`conversationId`)
       - Session Link (`conversation://<cid>`)
       - Task URL / Workspace (sanitized repo/worktree directory, current branch, and any active Issue, PR, ticket, or doc URL from this session)
       - Transcript Path (`~/.gemini/antigravity/brain/<cid>/.system_generated/logs/transcript.jsonl`)
     - **Goal & Acceptance Criteria**: Focus tightly on the user's handoff goal (default: continue the current unfinished task).
     - **Settled Decisions**: Confirmed user decisions to trust without re-asking.
     - **Ruled-Out Dead Ends**: Rejected approaches (with evidence) so the next session does not repeat them.
     - **Verified Live State**: Current branch/worktree, modified files, and key verification commands with real exit codes.
     - **Suggested Skills**: Specific skills the incoming session should load (if any).
     - **First Concrete Next Step**: Exact first action, reminding the incoming agent to trust settled decisions while re-verifying live git/runtime state before editing.
3. **Output a copy-ready starter prompt**:
   - Show the temp handoff file link and a short fenced starter prompt ready to paste into a new session (explicitly including the temp file path, handoff goal, Source Session ID, Session Link `conversation://<cid>`, and Task URL / Workspace).
4. **Require explicit user click + model selection via `ask_question` before creating the new session**:
   - **Never call `CreateConversation` automatically before the user clicks to confirm.**
   - If `$ANTIGRAVITY_LS_ADDRESS`, `$ANTIGRAVITY_CSRF_TOKEN`, and the `ask_question` tool are available, call `ask_question` with **one** concise question asking whether to send the starter prompt to a new conversation in the same directory/project and which model to use (in the user's language).
   - Provide 3–4 single-click options:
     1. `(Recommended)` Send to new same-directory session with the **current session's model** (matched from `clientModelConfigs`, or `Pro (pro)` if unavailable).
     2. Send to new same-directory session with a distinct alternative model from `clientModelConfigs` (e.g., another model family / tier) or `Flash (flash)`.
     3. Send to new same-directory session with `Flash (flash)` (omit if already Option 2).
     4. Do not send now — I will copy manually.
   - If `$ANTIGRAVITY_LS_ADDRESS` or `ask_question` is unavailable, stop cleanly after Step 3.
5. **Create & send to the new same-directory conversation only after user click confirmation**:
   - If the user declines, stop cleanly.
   - Only when the user clicks a send option (or enters a custom model/note in `Other`), call `POST http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/CreateConversation` with headers `Content-Type: application/json`, `Connect-Protocol-Version: 1`, `x-antigravity-csrf-token: $ANTIGRAVITY_CSRF_TOKEN` and JSON payload:
     - `projectId`: from `GetConversation` (fallback `$ANTIGRAVITY_PROJECT_ID`).
     - `environmentId`: include only when `GetConversation` returned a non-empty `environmentId` (preserves the exact same worktree/directory environment).
     - `title`: concise continuation title.
     - `model`: matched `modelOrAlias.model` ID from `GetUserStatus`, or official tier alias (`"pro"`, `"flash"`, `"flash_lite"`). Always pass `model` explicitly so it does not silently downgrade to `"flash"`.
     - `prompt`: `[{"text": "<starter prompt>"}]` (append any extra user note from `Other` if provided).
   - If `CreateConversation` returns non-200 for a specific model ID, retry once with the corresponding tier alias (`"pro"` or `"flash"`). If it still fails, report the error cleanly and point back to the copy-ready prompt from Step 3.
   - On success, return a clickable link `[<title>](conversation://<new-cid>)` so the user can jump directly into the new session.
