---
name: agy-handoff
description: 'Compact the current Antigravity session into a high-signal, redacted handoff document in the OS temp directory with exact source-session pointers for seamless pickup in a new session. Trigger when context occupancy is high or the user invokes Handoff to New Session.'
---

# Antigravity Session Handoff (`agy-handoff`)

Write a concise, verifiable handoff document so a fresh Antigravity session can continue immediately without relitigating settled decisions, repeating failed approaches, or losing critical details.

## Workflow

1. **Inspect live workspace state (safe stop)**:
   - Run lightweight read-only checks (`git status --short`, current branch or worktree path, recent commits, and any active background tasks or listening ports).
   - Never perform destructive or external write actions (`git push`, deleting branches, posting external comments) unless the user explicitly instructed you to.
2. **Save to the OS temp directory (never dirty the repo)**:
   - Write the handoff file to `$TMPDIR/agy-handoff-<YYYYMMDD>-<slug>.md` (fallback `/tmp/agy-handoff-<YYYYMMDD>-<slug>.md` on macOS/Linux, `%TEMP%\agy-handoff-<YYYYMMDD>-<slug>.md` on Windows).
   - **Never duplicate** content already captured in specs, plans, ADRs, issues, PRs, commits, or diffs — reference them by exact file path, commit SHA, or URL instead.
   - **Redact all secrets and personal paths**: replace API keys, tokens, cookies, passwords, and PII with `[REDACTED]`, and home directories with `~`.
   - If the user provided a **Handoff Goal**, tailor the entire document tightly around that goal.
3. **Include these required sections**:
   - **Source Session & Backtrack Pointers**: Original session ID, `conversation://<cid>`, and `~/.gemini/antigravity/brain/<cid>/.system_generated/logs/transcript.jsonl` so the next session can retrieve any omitted detail verbatim.
   - **Goal & Acceptance Criteria**: Concrete outcome the next session should finish.
   - **Settled Decisions**: Confirmed user decisions the next session should respect without re-asking.
   - **Ruled-Out Dead Ends**: Approaches already tried and rejected (with evidence) so the next session does not retry them.
   - **Verified Live State**: Current branch/worktree, modified files, and key verification commands with real exit codes.
   - **Suggested Skills**: Specific skills the incoming session should load (if any).
   - **First Concrete Next Step**: Exact first action to run, with a reminder to trust settled decisions while re-verifying live git/runtime state before editing.
4. **Return a copy-ready starter prompt**:
   - End your reply with a short fenced prompt the user can paste directly into a new Antigravity session, referencing the temp handoff file path, the handoff goal, and `conversation://<cid>`.
