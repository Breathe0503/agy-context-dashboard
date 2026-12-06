export function percent(fraction) {
  return typeof fraction === 'number' && Number.isFinite(fraction) ? `${(fraction * 100).toFixed(1)}%` : '—';
}
export function rate(number) {
  return typeof number === 'number' && Number.isFinite(number) ? number.toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) : '—';
}
export function count(number) {
  return typeof number === 'number' && Number.isFinite(number) ? number.toLocaleString('en-US') : '—';
}
export function smallCount(number) {
  return typeof number === 'number' && Number.isFinite(number) ? (Math.abs(number) < 10000 ? String(number) : number.toLocaleString('en-US')) : '—';
}
export function elapsed(seconds) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return '—';
  if (seconds < 60) return `${seconds.toFixed(2)} 秒`;
  const whole = Math.round(seconds), h = Math.floor(whole / 3600), m = Math.floor(whole % 3600 / 60), s = whole % 60;
  return `${h ? `${h}小时` : ''}${m}分${s}秒`;
}
export function countdown(resetAt, now = Date.now(), compact = false) {
  const end = Date.parse(resetAt);
  if (!Number.isFinite(end)) return '—';
  if (end <= now) return '等待刷新';
  const left = Math.ceil((end - now) / 1000), d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
  const pad = n => String(n).padStart(2, '0');
  return `${d ? `${d}天 ` : ''}${pad(h)}:${pad(m)}${compact && d ? '' : `:${pad(s)}`}`;
}
export function resetDate(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai' }).format(date) : '—';
}
export function heatmapLevel(value, max) {
  const v = Number(value), m = Number(max);
  if (!Number.isFinite(v) || v <= 0 || !Number.isFinite(m) || m <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil(Math.sqrt(Math.min(1, v / m)) * 4)));
}
export function apportionContextCells(segments, totalCells = 100) {
  if (!Array.isArray(segments) || !Number.isInteger(totalCells) || totalCells <= 0) return [];
  const visible = segments.filter(s => s && typeof s.id === 'string' && Number.isFinite(s.fraction) && s.fraction > 0 && Number.isFinite(s.tokens) && s.tokens > 0);
  if (!visible.length) return [];
  const fracSum = visible.reduce((sum, s) => sum + s.fraction, 0);
  if (fracSum <= 0) return [];
  const rows = visible.map((s, index) => {
    const exact = (s.fraction / fracSum) * totalCells;
    const base = Math.floor(exact);
    return { id: s.id, tokens: s.tokens, fraction: s.fraction, exact, cells: base, rem: exact - base, index };
  });
  // Guarantee every positive non-remaining category occupies at least 1 cell when budget permits.
  if (rows.length <= totalCells) {
    for (const r of rows) {
      if (r.id !== 'remaining' && r.cells === 0) {
        r.cells = 1;
        r.rem = -1;
      }
    }
  }
  let assigned = rows.reduce((sum, r) => sum + r.cells, 0);
  if (assigned < totalCells) {
    const order = [...rows].sort((a, b) => (b.rem - a.rem) || (b.exact - a.exact) || (a.index - b.index));
    for (let i = 0; i < totalCells - assigned; i++) order[i % order.length].cells += 1;
  } else if (assigned > totalCells) {
    const order = [...rows].sort((a, b) => {
      const aRem = a.id === 'remaining' ? 1 : 0, bRem = b.id === 'remaining' ? 1 : 0;
      return (bRem - aRem) || (b.cells - a.cells) || (a.rem - b.rem) || (a.index - b.index);
    });
    let excess = assigned - totalCells;
    for (const r of order) {
      if (excess <= 0) break;
      const minKeep = r.id === 'remaining' ? 0 : 1;
      const cut = Math.min(excess, Math.max(0, r.cells - minKeep));
      r.cells -= cut;
      excess -= cut;
    }
  }
  return rows.map(({ id, tokens, fraction, cells }) => ({ id, tokens, fraction, cells }));
}
export function adjustCompositionWidths(segments, minPct = 1.6) {
  if (!Array.isArray(segments)) return [];
  const visible = segments.filter(s => s && Number.isFinite(s.fraction) && s.fraction > 0 && Number.isFinite(s.tokens) && s.tokens > 0);
  if (!visible.length) return [];
  const widths = visible.map(s => Math.min(100, s.fraction * 100));
  if (visible.length === 1) return widths;
  const floor = Math.max(0, Math.min(minPct, 100 / visible.length));
  let deficit = 0;
  for (let i = 0; i < visible.length; i++) {
    if (visible[i].id !== 'remaining' && widths[i] > 0 && widths[i] < floor) {
      deficit += floor - widths[i];
      widths[i] = floor;
    }
  }
  if (deficit > 0) {
    // Prefer deducting from remaining space first, then largest segments above floor.
    const remIdx = visible.findIndex(s => s.id === 'remaining');
    if (remIdx >= 0 && widths[remIdx] > 0) {
      const take = Math.min(deficit, widths[remIdx]);
      widths[remIdx] -= take;
      deficit -= take;
    }
    if (deficit > 0) {
      const donors = widths
        .map((w, i) => ({ i, spare: Math.max(0, w - floor) }))
        .filter(d => d.spare > 0 && visible[d.i].id !== 'remaining');
      const totalSpare = donors.reduce((s, d) => s + d.spare, 0);
      if (totalSpare > 0) {
        const ratio = Math.min(1, deficit / totalSpare);
        for (const d of donors) widths[d.i] -= d.spare * ratio;
      }
    }
  }
  const sum = widths.reduce((s, w) => s + w, 0);
  if (sum > 100) {
    const scale = 100 / sum;
    for (let i = 0; i < widths.length; i++) widths[i] *= scale;
  }
  return widths;
}
export function extractTopContextItems(composition, limit = 5) {
  const drilldown = composition?.customization?.drilldown;
  if (!Array.isArray(drilldown) || !drilldown.length || limit <= 0) return [];
  const maxTokens = Number.isFinite(composition?.maxTokens) && composition.maxTokens > 0 ? composition.maxTokens : 0;
  const sanitizePath = value => {
    const raw = String(value || '').trim();
    const m = raw.match(/^(?:\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)([\\/].*)$/);
    return m ? `~${m[1]}` : raw;
  };
  const items = [];
  for (const grp of drilldown) {
    const groupId = String(grp?.id || grp?.name || 'other');
    const children = Array.isArray(grp?.children) ? grp.children : [];
    for (const child of children) {
      if (!child || !Number.isFinite(child.tokens) || child.tokens <= 0) continue;
      const display = sanitizePath(child.name);
      const base = display.split(/[\\/]/).filter(Boolean).at(-1) || display;
      items.push({
        name: base,
        path: display,
        groupId,
        tokens: child.tokens,
        share: maxTokens > 0 ? child.tokens / maxTokens : 0,
      });
    }
  }
  items.sort((a, b) => (b.tokens - a.tokens) || a.name.localeCompare(b.name));
  return items.slice(0, limit);
}
export function buildContextReport({ composition, model = '', labels = {} } = {}) {
  if (!composition || !Number.isFinite(composition.maxTokens) || composition.maxTokens <= 0) return '';
  const used = Number.isFinite(composition.usedTokens) ? composition.usedTokens : 0;
  const max = composition.maxTokens;
  const pct = ((used / max) * 100).toFixed(1);
  const free = Math.max(0, max - used);
  const fmt = n => Number(n).toLocaleString('en-US');
  const lines = [];
  const header = model ? `Context Report · ${String(model).replace(/[\r\n]+/g, ' ').trim()}` : 'Context Report';
  lines.push(header);
  lines.push(`Window: ${fmt(used)} / ${fmt(max)} tokens (${pct}% used · ${fmt(free)} free)`);
  const segs = Array.isArray(composition.segments) ? composition.segments.filter(s => s && s.id !== 'remaining' && s.tokens > 0) : [];
  if (segs.length) {
    lines.push('Breakdown:');
    for (const s of segs) {
      const label = labels[s.id] || s.id;
      const sp = s.fraction > 0 ? `${(s.fraction * 100).toFixed(1)}%` : '<0.1%';
      lines.push(`- ${label}: ${fmt(s.tokens)} (${sp})`);
    }
  }
  const top = extractTopContextItems(composition, 5);
  if (top.length) {
    lines.push('Top config items:');
    for (const item of top) {
      const grp = labels[item.groupId] || item.groupId;
      lines.push(`- [${grp}] ${item.name}: ${fmt(item.tokens)}`);
    }
  }
  return lines.join('\n');
}

const DRILLDOWN_ALIAS = new Map([
  ['group-rules', 'rules'],
  ['group-skills', 'skills'],
  ['group-subagents', 'subagents'],
  ['group-mcp', 'mcpTools'],
]);

export function compositionDrilldownItems(composition, categoryId) {
  if (!composition || typeof composition !== 'object' || !categoryId) return null;
  const canonicalId = DRILLDOWN_ALIAS.get(categoryId) || categoryId;
  const drilldown = composition.customization?.drilldown;
  if (Array.isArray(drilldown)) {
    const group = drilldown.find(g => g && g.id === canonicalId && Array.isArray(g.children) && g.children.length > 0);
    if (group) {
      const totalTokens = group.tokens > 0
        ? group.tokens
        : group.children.reduce((sum, item) => sum + (item.tokens || 0), 0);
      const items = group.children.map(item => {
        const cleanName = typeof item?.name === 'string' ? item.name.trim().slice(0, 200) : '';
        const parts = cleanName.split(/[\\/]/).filter(Boolean);
        const displayName = parts.length ? parts.at(-1) : cleanName;
        const childCount = Array.isArray(item?.children) ? item.children.length : 0;
        const tokens = Number.isFinite(item?.tokens) ? item.tokens : 0;
        return {
          name: cleanName,
          displayName,
          tokens,
          share: totalTokens > 0 ? tokens / totalTokens : 0,
          childCount,
          ...(childCount ? { children: item.children } : {}),
        };
      });
      return { kind: 'items', id: canonicalId, totalTokens, items };
    }
  }
  if (canonicalId === 'chatMessages' && Array.isArray(composition.chatBreakdown) && composition.chatBreakdown.length > 0) {
    const totalTokens = composition.chatBreakdown.reduce((sum, b) => sum + (b.tokens || 0), 0);
    return {
      kind: 'breakdown',
      id: canonicalId,
      totalTokens,
      items: composition.chatBreakdown.map(b => ({
        id: b.id,
        tokens: b.tokens,
        share: b.share,
      })),
    };
  }
  return null;
}

function sanitizeHandoffPath(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const m = s.match(/^(?:\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)([\\/].*)$/);
  return m ? `~${m[1]}` : s;
}

function redactHandoffText(raw) {
  return String(raw || '')
    .replace(/(\b(?:Bearer|Basic)\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1[REDACTED]')
    .replace(/\b(?:sk-[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9_]{16,}|AIza[0-9A-Za-z_-]{20,}|xox[baprs]-[A-Za-z0-9-]{12,})\b/g, '[REDACTED]')
    .replace(/(\b(?:api[_-]?key|token|secret|password|passwd|authorization)\s*[:=]\s*["']?)[^\s"';,&]{6,}/gi, '$1[REDACTED]')
    .replace(/(?:\/Users\/[^/\s"']+|\/home\/[^/\s"']+|[A-Za-z]:\\Users\\[^\\\s"']+)/g, '~');
}

const NOISE_FILE_RE = /(?:^|[\\/])(?:\.system_generated|node_modules)[\\/]|\/\.gemini\/antigravity\/brain\/[^/]+\/scratch\//i;
const NOISE_CMD_RE = /^(?:ls|pwd|which|echo|cat|head|tail|mkdir|ln|cd|rm\s+-rf?\s+node_modules)\b|--help\b/i;

export function buildHandoffSkillPrompt({ conversationId = '', goal = '', locale = 'en' } = {}) {
  const isTw = locale === 'zh-TW', isZh = locale === 'zh-CN' || isTw;
  const pick = (cn, en, tw) => (isTw && tw ? tw : (isZh ? cn : en));
  const cleanGoal = redactHandoffText(String(goal || '').replace(/[\r\n]+/g, ' ').trim()).slice(0, 320);
  const cid = typeof conversationId === 'string' && /^[0-9a-f-]{8,64}$/i.test(conversationId.trim()) ? conversationId.trim() : '';
  const parts = [
    pick(
      '请加载并使用内置 `agy-handoff` Skill，把当前会话压缩成一份高信噪比、已脱敏的交接文档写入系统临时目录（不污染本仓 Git），并输出可直接粘贴进新会话的接盘引导语。',
      'Use the bundled `agy-handoff` skill to write a concise, redacted handoff document to the OS temp directory (without dirtying git) and return a copy-ready starter prompt for a new session.',
      '請載入並使用內建 `agy-handoff` Skill，將目前工作階段壓縮成一份高信噪比、已去敏的交接文件寫入系統暫存目錄（不污染本倉 Git），並輸出可直接貼上至新工作階段的接手引導語。',
    ),
  ];
  if (cleanGoal) parts.push(`${pick('交接目的', 'Handoff goal', '交接目的')}: ${cleanGoal}`);
  if (cid) {
    parts.push(`${pick('原会话锚点', 'Source session', '原工作階段錨點')}: conversation://${cid} (transcript: ~/.gemini/antigravity/brain/${cid}/.system_generated/logs/transcript.jsonl)`);
  }
  return parts.join('\n');
}

export function buildHandoffDocument({ session = null, composition = null, audit = null, conversationId = '', goal = '', locale = 'en', labels = {} } = {}) {
  const isTw = locale === 'zh-TW', isZh = locale === 'zh-CN' || isTw;
  const pick = (cn, en, tw) => (isTw && tw ? tw : (isZh ? cn : en));
  const fmt = n => Number(n).toLocaleString('en-US');
  const cid = typeof (conversationId || session?.conversationId) === 'string'
    ? String(conversationId || session?.conversationId).trim()
    : '';
  const lines = [];
  lines.push(pick('# 会话交接快照（0-Token 兜底）', '# Session Handoff Snapshot (0-Token Fallback)', '# 工作階段交接快照（0-Token 備援）'));
  lines.push('');
  lines.push(pick(
    '> 由 Antigravity Dashboard 本地零额度生成并完成路径与凭据脱敏。需要完整决策脉络时请使用内置 `agy-handoff` Skill 或按下方原会话指针回溯。',
    '> Generated locally with zero LLM calls (paths & secrets redacted). For settled decisions or missing context, use the bundled `agy-handoff` skill or backtrack via the source session pointers below.',
    '> 由 Antigravity Dashboard 本機零額度產生並完成路徑與憑證去敏。需要完整決策脈絡時請使用內建 `agy-handoff` Skill 或依下方原工作階段指標回溯。',
  ));
  lines.push('');

  const cleanGoal = redactHandoffText(String(goal || '').trim());
  lines.push(pick('## 1. 交接目的', '## 1. Handoff Goal', '## 1. 交接目的'));
  lines.push(cleanGoal || pick(
    '接续上一会话的未完成工作，基于下方已记录的文件改动、验证状态与原会话指针继续推进。',
    'Continue unfinished work from the previous session using the touched files, verification checks, and source-session pointers below.',
    '接續上一工作階段的未完成工作，依下方已記錄的檔案改動、驗證狀態與原工作階段指標繼續推進。',
  ));
  lines.push('');

  const ctx = session?.context || null;
  const model = String(ctx?.model || session?.model || '').replace(/[\r\n]+/g, ' ').trim();
  const used = Number.isFinite(composition?.usedTokens) ? composition.usedTokens : (Number.isFinite(ctx?.usedTokens) ? ctx.usedTokens : null);
  const max = Number.isFinite(composition?.maxTokens) && composition.maxTokens > 0 ? composition.maxTokens : (Number.isFinite(ctx?.maxTokens) && ctx.maxTokens > 0 ? ctx.maxTokens : null);
  const pct = used !== null && max ? `${((used / max) * 100).toFixed(1)}%` : null;
  const hitRate = typeof session?.cache?.hitRate === 'number' && Number.isFinite(session.cache.hitRate) ? `${(session.cache.hitRate * 100).toFixed(1)}%` : null;
  const rounds = Number.isInteger(session?.stepBreakdown?.turns) ? session.stepBreakdown.turns : null;
  const compactions = Number.isInteger(session?.transcriptStats?.compactionMarkers) ? session.transcriptStats.compactionMarkers : null;
  const cwdRaw = audit?.commands?.find(c => c?.cwd)?.cwd || '';
  const workspace = cwdRaw ? sanitizeHandoffPath(cwdRaw).split(/[\\/]/).filter(Boolean).at(-1) : '';

  lines.push(pick('## 2. 原会话溯源与快照', '## 2. Source Session & Backtrack Pointers', '## 2. 原工作階段溯源與快照'));
  if (cid) {
    lines.push(`- ${pick('会话 ID', 'Session ID', '工作階段 ID')}: \`${cid}\``);
    lines.push(`- ${pick('原会话链接', 'Conversation URI', '原工作階段連結')}: \`conversation://${cid}\``);
    lines.push(`- ${pick('原始日志回溯', 'Transcript Log', '原始日誌回溯')}: \`~/.gemini/antigravity/brain/${cid}/.system_generated/logs/transcript.jsonl\``);
  }
  if (workspace) lines.push(`- ${pick('工作区', 'Workspace', '工作區')}: \`${workspace}\``);
  if (model) lines.push(`- ${pick('模型', 'Model', '模型')}: ${model}`);
  if (used !== null && max) {
    const extras = [];
    if (rounds !== null) extras.push(pick(`${rounds} 轮`, `${rounds} turns`, `${rounds} 輪`));
    if (compactions) extras.push(pick(`压缩 ${compactions} 次`, `${compactions} compactions`, `壓縮 ${compactions} 次`));
    lines.push(`- ${pick('上下文水位', 'Context Window', '上下文水位')}: ${fmt(used)} / ${fmt(max)} tokens (${pct})${extras.length ? ` · ${extras.join(' · ')}` : ''}`);
  }
  if (hitRate) lines.push(`- ${pick('缓存命中率', 'Cache Hit Rate', '快取命中率')}: ${hitRate}`);
  lines.push('');

  const rawFiles = Array.isArray(audit?.files) ? audit.files : [];
  const cleanFiles = rawFiles.filter(f => f && !NOISE_FILE_RE.test(String(f.path || f.name || '')));
  const modified = cleanFiles.filter(f => (f?.edits || 0) > 0 || (f?.writes || 0) > 0);
  const chosenFiles = (modified.length ? modified : cleanFiles).slice(0, modified.length ? 10 : 5);
  if (chosenFiles.length) {
    lines.push(pick(
      modified.length ? '## 3. 已改动文件' : '## 3. 近期查阅文件',
      modified.length ? '## 3. Modified Files' : '## 3. Key Read Files',
      modified.length ? '## 3. 已改動檔案' : '## 3. 近期查閱檔案',
    ));
    for (const f of chosenFiles) {
      const p = sanitizeHandoffPath(f.path || f.name);
      const ops = [];
      if (f.edits > 0) ops.push(`edit ×${f.edits}`);
      if (f.writes > 0) ops.push(`write ×${f.writes}`);
      if (!modified.length && f.reads > 0) ops.push(`read ×${f.reads}`);
      const diffParts = [];
      if (f.additions > 0) diffParts.push(`+${f.additions}`);
      if (f.deletions > 0) diffParts.push(`-${f.deletions}`);
      const meta = [...ops, ...(diffParts.length ? [diffParts.join('/')] : [])].join(', ');
      lines.push(`- \`${p}\`${meta ? ` (${meta})` : ''}`);
    }
    lines.push('');
  }

  const rawCmds = Array.isArray(audit?.commands) ? audit.commands : [];
  const usefulCmds = rawCmds
    .filter(c => {
      const text = String(c?.command || '').trim();
      return text && !NOISE_CMD_RE.test(text);
    })
    .slice(-6);
  if (usefulCmds.length) {
    lines.push(pick('## 4. 关键命令与验证', '## 4. Key Commands & Verification', '## 4. 關鍵指令與驗證'));
    for (const c of usefulCmds) {
      const status = c.exitCode === 0 ? 'exit 0' : (c.exitCode !== null && c.exitCode !== undefined ? `exit ${c.exitCode}` : (c.status || 'unknown'));
      const cmdText = redactHandoffText(String(c.command || '').replace(/[\r\n]+/g, ' ').trim()).slice(0, 140);
      if (cmdText) lines.push(`- \`[${status}]\` \`${cmdText}\``);
    }
    lines.push('');
  }

  lines.push(pick('## 5. 接盘指引', '## 5. Pickup Instructions', '## 5. 接手指引'));
  lines.push(pick(
    '1. 动码前先运行 `git status` 与 `git log -n 3` 复核当前分支与工作区真态。\n2. 若需要原会话里的具体讨论细节或决策依据，请按第 2 节的 `transcript.jsonl` 路径精准检索。\n3. 聚焦第 1 节「交接目的」继续推进。',
    '1. Run `git status` and `git log -n 3` to verify live workspace state before editing.\n2. If any earlier decision or detail is missing, inspect the `transcript.jsonl` pointer in Section 2.\n3. Focus directly on the Handoff Goal in Section 1.',
    '1. 動碼前先執行 `git status` 與 `git log -n 3` 複核目前分支與工作區真態。\n2. 若需要原工作階段裡的具體討論細節或決策依據，請依第 2 節的 `transcript.jsonl` 路徑精準檢索。\n3. 聚焦第 1 節「交接目的」繼續推進。',
  ));
  return lines.join('\n').trim() + '\n';
}
