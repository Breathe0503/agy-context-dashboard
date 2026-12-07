import { fileURLToPath } from 'node:url';
import { normalizeConversationId } from './delegation.mjs';

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const HANDOFF_TRAJECTORY_PROJECTION = {
  trajectory: {
    metadata: {
      workspaces: {
        '*': {
          workspaceFolderAbsoluteUri: 'scalar',
          gitRootAbsoluteUri: 'scalar',
          branchName: 'scalar',
          projectId: 'scalar',
          repository: {
            computedName: 'scalar',
          },
        },
      },
    },
    steps: {
      0: {
        userInput: {
          userConfig: {
            plannerConfig: {
              planModel: 'scalar',
              requestedModel: { model: 'scalar' },
            },
          },
        },
      },
    },
  },
};

export function redactHandoffText(raw) {
  return String(raw || '')
    .replace(/(\b(?:Bearer|Basic)\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1[REDACTED]')
    .replace(/\b(?:sk-[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9_]{16,}|AIza[0-9A-Za-z_-]{20,}|xox[baprs]-[A-Za-z0-9-]{12,})\b/g, '[REDACTED]')
    .replace(/(\b(?:api[_-]?key|token|secret|password|passwd|authorization)\s*[:=]\s*["']?)[^\s"';,&]{6,}/gi, '$1[REDACTED]')
    .replace(/(?:\/Users\/[^/\s"']+|\/home\/[^/\s"']+|[A-Za-z]:\\Users\\[^\\\s"']+)/g, '~');
}

function sanitizeLine(raw, maxLen = 240) {
  return redactHandoffText(String(raw || '').replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, maxLen);
}

function pickLocale(locale) {
  const isTw = locale === 'zh-TW';
  const isZh = locale === 'zh-CN' || isTw;
  return (cn, en, tw) => (isTw && tw ? tw : (isZh ? cn : en));
}

function workspaceUriToDisplayPath(uri) {
  if (typeof uri !== 'string' || !uri.trim()) return '';
  let raw = uri.trim();
  if (/^file:\/\//i.test(raw)) {
    try { raw = fileURLToPath(raw); } catch { raw = raw.replace(/^file:\/\//i, ''); }
  }
  return sanitizeLine(raw, 220);
}

export function formatTaskAddress({ workspaceUri = '', branchName = '', repoName = '' } = {}) {
  const pathPart = workspaceUriToDisplayPath(workspaceUri);
  const branch = sanitizeLine(branchName, 80);
  const repo = sanitizeLine(repoName, 120);
  const meta = [];
  if (branch) meta.push(`branch: ${branch}`);
  if (repo) meta.push(`repo: ${repo}`);
  if (pathPart && meta.length) return `${pathPart} (${meta.join(', ')})`;
  if (pathPart) return pathPart;
  return meta.join(', ');
}

export function buildIncomingHandoffPrompt({ sourceConversationId = '', goal = '', taskAddress = '', locale = 'en' } = {}) {
  const pick = pickLocale(locale);
  const cleanGoal = sanitizeLine(goal, 320) || pick('继续', 'Continue', '繼續');
  const cid = normalizeConversationId(sourceConversationId) || '';
  const cleanTask = sanitizeLine(taskAddress, 260);
  const parts = [
    pick(
      '请加载并使用内置 `agy-handoff` Skill 承接上一会话继续工作：先核对当前目录的实时 Git 与文件状态，并按需抽读原会话对话记录中的最近摘要或尾部几轮以恢复已定决策与未完成事项，不要重复已完成的工作，随后直接围绕下面的交接目的推进。',
      'Use the bundled `agy-handoff` skill in incoming takeover mode: inspect live git and workspace state first, read bounded context from the source session transcript (latest context summary or recent turns) to recover settled decisions and open items without repeating completed work, and proceed directly with the handoff goal below.',
      '請載入並使用內建 `agy-handoff` Skill 承接上一個工作階段繼續工作：先核對目前目錄的即時 Git 與檔案狀態，並按需抽讀原工作階段對話紀錄中的最近摘要或尾部幾輪以恢復已定決策與未完成事項，不要重複已完成的工作，隨後直接圍繞下面的交接目的推進。',
    ),
    `${pick('交接目的', 'Handoff goal', '交接目的')}: ${cleanGoal}`,
  ];
  if (cid) {
    parts.push(`${pick('原会话 ID', 'Source session ID', '原工作階段 ID')}: ${cid}`);
    parts.push(`${pick('会话链接', 'Session link', '工作階段連結')}: conversation://${cid}`);
  }
  if (cleanTask) {
    parts.push(`${pick('任务地址', 'Task address', '任務位址')}: ${cleanTask}`);
  }
  if (cid) {
    parts.push(`${pick('对话记录', 'Transcript', '對話紀錄')}: ~/.gemini/antigravity/brain/${cid}/.system_generated/logs/transcript.jsonl`);
  }
  return parts.join('\n');
}

export function extractAvailableModels(userStatus) {
  const configData = userStatus?.userStatus?.cascadeModelConfigData || userStatus?.cascadeModelConfigData || {};
  const list = Array.isArray(configData.clientModelConfigs) ? configData.clientModelConfigs : [];
  const models = [];
  const seen = new Set();
  for (const item of list) {
    const id = typeof item?.modelOrAlias?.model === 'string' ? item.modelOrAlias.model.trim() : '';
    const label = typeof item?.label === 'string' ? item.label.replace(/[\x00-\x1f\x7f]+/g, ' ').trim().slice(0, 80) : '';
    if (!id || !label || seen.has(id)) continue;
    seen.add(id);
    const tag = typeof item?.tagTitle === 'string' ? item.tagTitle.replace(/[\x00-\x1f\x7f]+/g, ' ').trim().slice(0, 24) : '';
    const disabled = item?.disabled === true;
    models.push({ id, label, ...(tag ? { tag } : {}), ...(disabled ? { disabled: true } : {}) });
    if (models.length >= 32) break;
  }
  const firstEnabled = models.find(m => !m.disabled) || models[0];
  const defaultModelId = typeof configData.defaultOverrideModelConfig?.modelOrAlias?.model === 'string'
    ? configData.defaultOverrideModelConfig.modelOrAlias.model.trim()
    : (firstEnabled?.id || '');
  return { models, defaultModelId };
}

export function resolveModelSelection(requested, models, fallbackId = '') {
  const req = typeof requested === 'string' ? requested.trim() : '';
  if (req) {
    const byId = models.find(m => m.id === req);
    if (byId) return { id: byId.id, label: byId.label };
    const lower = req.toLowerCase();
    const byExactLabel = models.find(m => m.label.toLowerCase() === lower);
    if (byExactLabel) return { id: byExactLabel.id, label: byExactLabel.label };
    const tokens = lower.split(/[\s()_-]+/).filter(Boolean);
    if (tokens.length) {
      const byTokens = models.find(m => {
        const lbl = m.label.toLowerCase();
        return tokens.every(tok => lbl.includes(tok));
      });
      if (byTokens) return { id: byTokens.id, label: byTokens.label };
    }
    if (/^(?:MODEL_[A-Za-z0-9_.-]+|pro|flash|flash_lite)$/i.test(req)) {
      return { id: req, label: req };
    }
  }
  if (fallbackId) {
    const fb = models.find(m => m.id === fallbackId);
    if (fb) return { id: fb.id, label: fb.label };
    return { id: fallbackId, label: fallbackId };
  }
  if (models.length) return { id: models[0].id, label: models[0].label };
  return { id: 'pro', label: 'Pro' };
}

function buildHandoffTitle(sourceTitle, goal, locale) {
  const pick = pickLocale(locale);
  const cleanGoal = sanitizeLine(goal, 48);
  const defaultWord = pick('继续', 'Continue', '繼續');
  const cleanSource = sanitizeLine(sourceTitle, 44);
  const prefix = pick('交接', 'Handoff', '交接');
  if (cleanGoal && cleanGoal.toLowerCase() !== defaultWord.toLowerCase()) {
    return `${prefix} | ${cleanGoal}`.slice(0, 64);
  }
  if (cleanSource) {
    return `${prefix} | ${cleanSource}`.slice(0, 64);
  }
  return `${prefix} | ${defaultWord}`;
}

export async function listHandoffModels({ client, conversationId = null } = {}) {
  if (!client || typeof client.call !== 'function') {
    return { ok: false, models: [], defaultModelId: '', currentModelId: '' };
  }
  const sourceCid = normalizeConversationId(conversationId);
  const [statusRes, trajRes] = await Promise.all([
    client.call('GetUserStatus', {}).catch(() => null),
    sourceCid
      ? client.call('GetCascadeTrajectory', { cascadeId: sourceCid }, true, {
          projection: HANDOFF_TRAJECTORY_PROJECTION,
          maxRetainedBytes: 64 * 1024,
        }).catch(() => null)
      : Promise.resolve(null),
  ]);
  const { models, defaultModelId } = extractAvailableModels(statusRes);
  const step0 = trajRes?.trajectory?.steps?.[0] || trajRes?.trajectory?.steps?.['0'] || null;
  const planModel = step0?.userInput?.userConfig?.plannerConfig?.planModel
    || step0?.userInput?.userConfig?.plannerConfig?.requestedModel?.model
    || '';
  const currentModelId = typeof planModel === 'string' && planModel.trim() ? planModel.trim() : defaultModelId;
  return { ok: true, models, defaultModelId, currentModelId };
}

export async function spawnHandoffConversation({
  client,
  sourceConversationId = null,
  goal = '',
  model = '',
  locale = 'en',
} = {}) {
  const sourceCid = normalizeConversationId(sourceConversationId);
  const pick = pickLocale(locale);
  const cleanGoal = sanitizeLine(goal, 320) || pick('继续', 'Continue', '繼續');

  if (!client || typeof client.call !== 'function') {
    const fallbackPrompt = buildIncomingHandoffPrompt({ sourceConversationId: sourceCid || '', goal: cleanGoal, locale });
    return { ok: false, error: 'Antigravity client unavailable', fallbackPrompt };
  }

  const [convRes, statusRes, trajRes] = await Promise.all([
    sourceCid && typeof client.callConversation === 'function'
      ? client.callConversation('GetConversation', { conversationId: sourceCid }).catch(() => null)
      : Promise.resolve(null),
    client.call('GetUserStatus', {}).catch(() => null),
    sourceCid
      ? client.call('GetCascadeTrajectory', { cascadeId: sourceCid }, true, {
          projection: HANDOFF_TRAJECTORY_PROJECTION,
          maxRetainedBytes: 64 * 1024,
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const workspacesRaw = trajRes?.trajectory?.metadata?.workspaces;
  const workspaces = Array.isArray(workspacesRaw) ? workspacesRaw : (workspacesRaw && typeof workspacesRaw === 'object' ? Object.values(workspacesRaw) : []);
  const ws = workspaces.find(w => w && typeof w === 'object') || null;
  const workspaceUri = typeof ws?.workspaceFolderAbsoluteUri === 'string' && ws.workspaceFolderAbsoluteUri.trim()
    ? ws.workspaceFolderAbsoluteUri.trim()
    : (typeof ws?.gitRootAbsoluteUri === 'string' ? ws.gitRootAbsoluteUri.trim() : '');
  const branchName = typeof ws?.branchName === 'string' ? ws.branchName.trim() : '';
  const repoName = typeof ws?.repository?.computedName === 'string' ? ws.repository.computedName.trim() : '';
  const projectId = (typeof convRes?.metadata?.projectId === 'string' && convRes.metadata.projectId.trim())
    || (typeof ws?.projectId === 'string' && ws.projectId.trim())
    || '';
  const environmentId = typeof convRes?.metadata?.environmentId === 'string' ? convRes.metadata.environmentId.trim() : '';
  const sourceTitle = convRes?.annotations?.title || convRes?.state?.summary || '';

  const step0 = trajRes?.trajectory?.steps?.[0] || trajRes?.trajectory?.steps?.['0'] || null;
  const inheritedPlanModel = step0?.userInput?.userConfig?.plannerConfig?.planModel
    || step0?.userInput?.userConfig?.plannerConfig?.requestedModel?.model
    || '';

  const { models, defaultModelId } = extractAvailableModels(statusRes);
  const selectedModel = resolveModelSelection(model, models, inheritedPlanModel || defaultModelId);
  const taskAddress = formatTaskAddress({ workspaceUri, branchName, repoName });
  const title = buildHandoffTitle(sourceTitle, cleanGoal, locale);
  const prompt = buildIncomingHandoffPrompt({
    sourceConversationId: sourceCid || '',
    goal: cleanGoal,
    taskAddress,
    locale,
  });

  // Primary path: official ConversationService/CreateConversation preserves exact projectId & worktree environmentId.
  let lastError = null;
  if (typeof client.callConversation === 'function' && projectId) {
    try {
      const payload = {
        projectId,
        ...(environmentId ? { environmentId } : {}),
        title,
        ...(selectedModel.id ? { model: selectedModel.id } : {}),
        prompt: [{ text: prompt }],
      };
      const created = await client.callConversation('CreateConversation', payload);
      const newCid = normalizeConversationId(created?.conversation?.id || created?.id || created?.conversationId);
      if (newCid && GUID.test(newCid)) {
        return {
          ok: true,
          conversationId: newCid,
          title: created?.conversation?.annotations?.title || title,
          modelId: selectedModel.id,
          modelLabel: selectedModel.label,
          url: `conversation://${newCid}`,
          method: 'CreateConversation',
        };
      }
      lastError = 'CreateConversation returned no conversation ID';
    } catch (err) {
      lastError = err?.message || 'CreateConversation failed';
    }
  }

  // Fallback path: native StartCascade + SendUserCascadeMessage (same Connect RPCs as agy-spawn).
  try {
    const startPayload = {
      source: 'CORTEX_TRAJECTORY_SOURCE_CASCADE_CLIENT',
      ...(workspaceUri ? { workspaceUris: [workspaceUri] } : {}),
      ...(projectId ? { projectEnvConfig: { projectId } } : {}),
    };
    const started = await client.call('StartCascade', startPayload);
    const newCid = normalizeConversationId(started?.cascadeId);
    if (!newCid || !GUID.test(newCid)) {
      throw new Error('StartCascade returned no cascadeId');
    }
    const sendPayload = {
      cascadeId: newCid,
      items: [{ text: prompt }],
      ...(selectedModel.id ? { cascadeConfig: { plannerConfig: { planModel: selectedModel.id } } } : {}),
    };
    await client.call('SendUserCascadeMessage', sendPayload);
    if (typeof client.callConversation === 'function' && title) {
      await client.callConversation('UpdateConversation', {
        conversationId: newCid,
        annotations: { title },
      }).catch(() => null);
    }
    return {
      ok: true,
      conversationId: newCid,
      title,
      modelId: selectedModel.id,
      modelLabel: selectedModel.label,
      url: `conversation://${newCid}`,
      method: 'StartCascade',
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || lastError || 'Failed to launch new conversation',
      fallbackPrompt: prompt,
    };
  }
}
