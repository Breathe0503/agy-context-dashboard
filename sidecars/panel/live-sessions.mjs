// Aggregates currently running Antigravity sessions and extracts lightweight
// tail activity (current tool/thinking, step checklist progress, and subagent rollup).

const cleanLine = (value, max = 120) =>
  String(value || '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

function parseToolArgs(tc) {
  if (!tc || typeof tc !== 'object') return null;
  if (tc.args && typeof tc.args === 'object') return tc.args;
  if (tc.arguments && typeof tc.arguments === 'object') return tc.arguments;
  const raw = tc.argumentsJson || tc.arguments || tc.argsJson;
  if (typeof raw === 'string' && raw.trim().startsWith('{')) {
    try { return JSON.parse(raw); } catch { return null; }
  }
  return null;
}

function classifyToolCall(name, args) {
  const n = String(name || '').toLowerCase();
  if (!n) return null;
  if (n === 'run_command' || n.includes('run_checks') || n.includes('terminal')) {
    const detail = cleanLine(args?.toolSummary || args?.CommandLine || args?.command || '', 96);
    return { kind: 'command', detail };
  }
  if (n === 'update_focus' || n === 'update_steps') {
    const detail = cleanLine(args?.focus || '', 96);
    return { kind: 'status', detail };
  }
  if (n === 'invoke_subagent') {
    const detail = cleanLine(args?.Role || args?.TypeName || args?.Prompt || '', 96);
    return { kind: 'tool', detail };
  }
  const detail = cleanLine(args?.toolSummary || args?.Path || args?.path || args?.pattern || name, 96);
  return { kind: 'tool', detail };
}

function extractStepProgressFromSteps(steps) {
  if (!Array.isArray(steps) || !steps.length) return null;
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    const calls = Array.isArray(step?.plannerResponse?.toolCalls) ? step.plannerResponse.toolCalls : [];
    for (let j = calls.length - 1; j >= 0; j--) {
      const tc = calls[j];
      if (String(tc?.name || '').toLowerCase() !== 'update_steps') continue;
      const args = parseToolArgs(tc);
      const list = Array.isArray(args?.steps) ? args.steps : null;
      if (!list || !list.length) continue;
      const done = list.filter(item => item?.status === 'done').length;
      const active = list.find(item => item?.status === 'in_progress') || list.find(item => item?.status === 'pending') || list[list.length - 1];
      const current = cleanLine(active?.title || '', 80);
      return { done, total: list.length, current };
    }
  }
  return null;
}

export function extractLiveActivity(steps) {
  const stepProgress = extractStepProgressFromSteps(steps);
  if (!Array.isArray(steps) || !steps.length) {
    return { activity: { kind: 'running', detail: '' }, stepProgress };
  }
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (!step || typeof step !== 'object') continue;
    const type = String(step.type || '').replace(/^CORTEX_STEP_TYPE_/, '');
    if (type === 'RUN_COMMAND') {
      const cmd = cleanLine(step?.runCommand?.commandLine || step?.metadata?.toolCall?.name || '', 96);
      return { activity: { kind: 'command', detail: cmd }, stepProgress };
    }
    if (type === 'PLANNER_RESPONSE') {
      const calls = Array.isArray(step?.plannerResponse?.toolCalls) ? step.plannerResponse.toolCalls : [];
      if (calls.length) {
        for (let j = calls.length - 1; j >= 0; j--) {
          const parsed = classifyToolCall(calls[j]?.name, parseToolArgs(calls[j]));
          if (parsed) return { activity: parsed, stepProgress };
        }
      }
      const thought = cleanLine(step?.plannerResponse?.thinking || step?.plannerResponse?.response || '', 96);
      return { activity: { kind: 'thinking', detail: thought }, stepProgress };
    }
    const toolName = cleanLine(step?.metadata?.toolCall?.name || '', 48);
    if (toolName) {
      const parsed = classifyToolCall(toolName, null);
      if (parsed) return { activity: parsed, stepProgress };
    }
  }
  return { activity: { kind: 'running', detail: '' }, stepProgress };
}

export function isRunningStatus(status) {
  return String(status || '').toUpperCase().includes('RUNNING');
}

export function buildRunningSessions({ summaries = [], sessions = null, tailCache = null, now = Date.now(), limit = 12 } = {}) {
  if (!Array.isArray(summaries) || !summaries.length) return [];
  const subByParent = new Map();
  for (const s of summaries) {
    if (!s?.isSubagent) continue;
    const parentId = (s.parentConversationId || s.rootConversationId || '').toLowerCase();
    if (!parentId) continue;
    let bucket = subByParent.get(parentId);
    if (!bucket) { bucket = []; subByParent.set(parentId, bucket); }
    bucket.push(s);
  }
  const roots = summaries
    .filter(s => s && !s.isSubagent && !s.isSidecar && !s.hideFromList && isRunningStatus(s.status))
    .slice(0, limit);

  return roots.map(s => {
    const key = String(s.id || '').toLowerCase();
    const cachedSession = sessions?.get?.(key)?.data || null;
    const tail = tailCache?.get?.(key) || null;
    const subs = subByParent.get(key) || [];
    const runningSubs = subs.filter(item => isRunningStatus(item.status));
    const startedMs = Date.parse(s.createdAt || s.modifiedAt || '');
    const durationSec = Number.isFinite(startedMs) ? Math.max(0, Math.floor((now - startedMs) / 1000)) : null;
    const tpsRaw = cachedSession?.latest?.tps ?? cachedSession?.tps ?? null;
    const tps = typeof tpsRaw === 'number' && Number.isFinite(tpsRaw) && tpsRaw > 0 ? Number(tpsRaw.toFixed(1)) : null;
    const ctxPctRaw = cachedSession?.context?.percent ?? null;
    const contextPercent = typeof ctxPctRaw === 'number' && Number.isFinite(ctxPctRaw) ? Math.round(ctxPctRaw) : null;
    return {
      id: s.id,
      title: cleanLine(s.title || '', 80) || 'Untitled',
      startedAt: s.createdAt || s.modifiedAt || null,
      modifiedAt: s.modifiedAt || null,
      durationSec,
      stepCount: Number.isFinite(s.stepCount) ? s.stepCount : 0,
      tps,
      contextPercent,
      activity: tail?.activity || { kind: 'running', detail: '' },
      stepProgress: tail?.stepProgress || null,
      subagentTotal: subs.length,
      subagentRunning: runningSubs.length,
      subagents: subs.slice(0, 8).map(sub => ({
        id: sub.id,
        title: cleanLine(sub.title || '', 64) || 'Subagent',
        role: sub.agentRole || 'worker',
        running: isRunningStatus(sub.status),
        stepCount: Number.isFinite(sub.stepCount) ? sub.stepCount : 0,
      })),
    };
  });
}
