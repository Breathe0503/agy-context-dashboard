---
name: agy-handoff
description: 'Take over an Antigravity session in a fresh same-directory conversation (reading bounded context from the source session ID, link, task address, and transcript without bloating context) or export a redacted handoff document to the OS temp directory. Trigger when a new session receives a Handoff takeover prompt or when the user manually requests a session handoff.'
---

# Antigravity Session Handoff (`agy-handoff`)

Supports two workflows cleanly:
- **Mode 1 — Incoming Session Takeover (default when launched directly into a new same-directory session)**: recover settled decisions and unfinished work from the source session without bloating the fresh context window, then execute the handoff goal immediately.
- **Mode 2 — Manual Outgoing Export**: compress the current session into a redacted temp file and offer a user-confirmed launch into a new same-directory session.

## Mode 1: Incoming Session Takeover

Use this mode when the initial prompt contains a **Source Session ID** (`conversation://<source-cid>`), **Task Address**, and **Transcript** path.

1. **Inspect live workspace state first**:
   - Run lightweight read-only checks (`git status --short`, current branch/worktree path, `git log -n 5 --oneline`). Trust live git and filesystem state over older chat assumptions.
2. **Recover bounded context from the source session (never load a huge transcript blindly)**:
   - Inspect `~/.gemini/antigravity/brain/<source-cid>/.system_generated/logs/transcript.jsonl` with a bounded check:
     - First check for the latest `<CONTEXT_SUMMARY>` block if the source session was compacted.
     - Otherwise inspect only the recent tail (e.g. last 20–30 lines / recent user requests and final assistant replies) rather than dumping megabytes of raw tool logs.
   - Extract: settled user decisions, ruled-out dead ends, current open objective, and any referenced Issue/PR/task URLs.
3. **Continue directly with the handoff goal**:
   - Never redo already-completed commits or settled decisions.
   - Start with a brief 2–3 line confirmation of the recovered context (Source Session ID, current branch/worktree, and active goal), then immediately proceed with the requested handoff goal (`Continue` or custom goal).

## Mode 2: Manual Outgoing Export

Use this mode when invoked manually inside an existing high-context session to summarize before switching.

1. **Inspect live workspace & session metadata (safe stop)**:
   - Check `git status --short`, current repo/worktree directory, branch, recent commits, and any active Issue/PR/task URLs.
   - When `$ANTIGRAVITY_LS_ADDRESS` and `$ANTIGRAVITY_CSRF_TOKEN` are set, read `GetConversation` (`metadata.projectId`, `metadata.environmentId`, `annotations.title`) and `GetUserStatus` (`clientModelConfigs`).
2. **Write a redacted handoff doc to the OS temp directory**:
   - Save to `$TMPDIR/agy-handoff-<YYYYMMDD>-<slug>.md` (fallback `/tmp/agy-handoff-<YYYYMMDD>-<slug>.md`, Windows `%TEMP%\agy-handoff-<YYYYMMDD>-<slug>.md`).
   - Redact all secrets/tokens to `[REDACTED]` and home directories to `~`.
   - Include **Source Session & Task Links** (`Source Session ID`, `Session Link`, `Task Address / Workspace`, `Transcript Path`), **Goal**, **Settled Decisions**, **Ruled-Out Dead Ends**, **Verified Live State**, and **First Concrete Next Step**.
3. **Output a copy-ready starter prompt and require explicit user click before creating a new session**:
   - Never call `CreateConversation` automatically before the user confirms via `ask_question` (with model options).
   - Once confirmed, call `POST http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/CreateConversation` with `projectId`, `environmentId` (when present), `title`, explicit `model`, and `prompt`, then return `[<title>](conversation://<new-cid>)`.
