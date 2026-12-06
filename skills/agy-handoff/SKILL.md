---
name: agy-handoff
description: 'Compress the current long Antigravity session into a high-signal, redacted handoff document with exact source-session pointers for seamless continuation in a new session. Trigger when context occupancy is high or the user invokes Handoff to New Session.'
---

# Antigravity Session Handoff (`agy-handoff`)

Create a concise, verifiable handoff document so a fresh Antigravity session can continue work immediately without relitigating settled decisions or losing critical details.

## Workflow

1. **Check live workspace state (safe stop)**:
   - Run lightweight read-only checks (`git status --short`, current branch / worktree path, recent commits if relevant) and note any active background processes or listening ports.
   - Never run destructive or external write actions (`git push`, deleting branches, posting external comments) unless explicitly instructed.
2. **Write the handoff document to the OS temp directory**:
   - Save to `/tmp/agy-handoff-<short-slug>.md` (or `%TEMP%\agy-handoff-<short-slug>.md` on Windows) so the user's repository stays clean.
   - Redact all secrets, API keys, cookies, tokens, and personal home directory usernames (replace with `[REDACTED]` / `~`).
   - Prefer exact paths, commit SHAs, issue/PR URLs, and line anchors over pasting large code blocks.
3. **Include the required sections**:
   - **Source Session & Backtrack Pointers**: Original conversation ID, `conversation://<cid>`, and `~/.gemini/antigravity/brain/<cid>/.system_generated/logs/transcript.jsonl` (so the next session can look up any omitted detail verbatim).
   - **Goal & Acceptance Criteria**: Focus tightly on the user's stated handoff goal (if provided).
   - **Settled Decisions**: Decisions already confirmed by the user so the next session does not re-ask or reverse them.
   - **Ruled-Out Dead Ends**: Approaches already tried and rejected (with the reason/evidence) to prevent repeating failed paths.
   - **Verified Live State**: Current branch/worktree, modified files, and key verification commands with real exit codes.
   - **First Concrete Next Step**: The exact first action the new session should take, plus a reminder: *trust settled decisions, but re-verify runtime/git state before editing*.
4. **Return a copy-ready starter prompt**:
   - End your reply with a short fenced block the user can paste directly into a new Antigravity session, referencing the temp handoff file path, the handoff goal, and the `conversation://<cid>` backtrack pointer.
