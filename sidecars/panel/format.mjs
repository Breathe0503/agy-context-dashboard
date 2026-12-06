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

export function buildHandoffDocument({ session = null, composition = null, audit = null, goal = '', locale = 'en', labels = {} } = {}) {
  const isTw = locale === 'zh-TW', isZh = locale === 'zh-CN' || isTw;
  const pick = (cn, en, tw) => (isTw && tw ? tw : (isZh ? cn : en));
  const fmt = n => Number(n).toLocaleString('en-US');
  const lines = [];
  lines.push(pick('# 会话交接文档', '# Session Handoff', '# 工作階段交接文件'));
  lines.push('');
  lines.push(pick(
    '> 由 Antigravity Dashboard 在本地零额度自动生成并完成路径与凭据脱敏。动手前请先核对当前工作区状态。',
    '> Generated locally by Antigravity Dashboard (zero LLM calls, paths & secrets redacted). Verify workspace state before making edits.',
    '> 由 Antigravity Dashboard 於本機零額度自動產生並完成路徑與憑證去敏。動手前請先核對目前工作區狀態。',
  ));
  lines.push('');

  const cleanGoal = redactHandoffText(String(goal || '').trim());
  lines.push(pick('## 1. 交接目的', '## 1. Handoff Goal', '## 1. 交接目的'));
  lines.push(cleanGoal || pick(
    '接续上一会话的未完成工作，基于下方已记录的文件改动与验证状态继续推进。',
    'Continue unfinished work from the previous session using the touched files and verification context below.',
    '接續上一工作階段的未完成工作，依下方已記錄的檔案改動與驗證狀態繼續推進。',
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

  lines.push(pick('## 2. 会话快照', '## 2. Session Snapshot', '## 2. 工作階段快照'));
  if (model) lines.push(`- ${pick('模型', 'Model', '模型')}: ${model}`);
  if (used !== null && max) {
    const extras = [];
    if (rounds !== null) extras.push(pick(`${rounds} 轮`, `${rounds} turns`, `${rounds} 輪`));
    if (compactions) extras.push(pick(`压缩 ${compactions} 次`, `${compactions} compactions`, `壓縮 ${compactions} 次`));
    lines.push(`- ${pick('上下文水位', 'Context Window', '上下文水位')}: ${fmt(used)} / ${fmt(max)} tokens (${pct})${extras.length ? ` · ${extras.join(' · ')}` : ''}`);
  }
  if (hitRate) lines.push(`- ${pick('缓存命中率', 'Cache Hit Rate', '快取命中率')}: ${hitRate}`);
  if (workspace) lines.push(`- ${pick('工作区', 'Workspace', '工作區')}: \`${workspace}\``);
  lines.push('');

  const files = Array.isArray(audit?.files) ? audit.files : [];
  if (files.length) {
    const modified = files.filter(f => (f?.edits || 0) > 0 || (f?.writes || 0) > 0);
    const chosen = (modified.length ? [...modified, ...files.filter(f => !modified.includes(f))] : files).slice(0, 12);
    lines.push(pick('## 3. 涉及文件', '## 3. Touched Files', '## 3. 涉及檔案'));
    for (const f of chosen) {
      const p = sanitizeHandoffPath(f.path || f.name);
      const ops = [];
      if (f.edits > 0) ops.push(`edit ×${f.edits}`);
      if (f.writes > 0) ops.push(`write ×${f.writes}`);
      if (f.reads > 0) ops.push(`read ×${f.reads}`);
      const diffParts = [];
      if (f.additions > 0) diffParts.push(`+${f.additions}`);
      if (f.deletions > 0) diffParts.push(`-${f.deletions}`);
      const meta = [...ops, ...(diffParts.length ? [diffParts.join('/')] : [])].join(', ');
      lines.push(`- \`${p}\`${meta ? ` (${meta})` : ''}`);
    }
    lines.push('');
  }

  const cmds = Array.isArray(audit?.commands) ? audit.commands : [];
  if (cmds.length) {
    lines.push(pick('## 4. 近期命令与验证', '## 4. Recent Commands & Checks', '## 4. 近期指令與驗證'));
    for (const c of cmds.slice(-8)) {
      const status = c.exitCode === 0 ? 'exit 0' : (c.exitCode !== null && c.exitCode !== undefined ? `exit ${c.exitCode}` : (c.status || 'unknown'));
      const cmdText = redactHandoffText(String(c.command || '').replace(/[\r\n]+/g, ' ').trim()).slice(0, 140);
      if (!cmdText) continue;
      lines.push(`- \`[${status}]\` \`${cmdText}\``);
    }
    lines.push('');
  }

  const segs = Array.isArray(composition?.segments) ? composition.segments.filter(s => s && s.id !== 'remaining' && s.tokens > 0).sort((a, b) => b.tokens - a.tokens).slice(0, 5) : [];
  const topCfg = extractTopContextItems(composition, 3);
  if (segs.length || topCfg.length) {
    lines.push(pick('## 5. 上下文占用要点', '## 5. Context Highlights', '## 5. 上下文佔用要點'));
    for (const s of segs) {
      const label = labels[s.id] || s.id;
      const sp = s.fraction > 0 ? `${(s.fraction * 100).toFixed(1)}%` : '<0.1%';
      lines.push(`- ${label}: ${fmt(s.tokens)} (${sp})`);
    }
    if (topCfg.length) {
      const topLine = topCfg.map(it => `[${labels[it.groupId] || it.groupId}] ${it.name} (${fmt(it.tokens)})`).join(', ');
      lines.push(`- ${pick('主要静态配置', 'Top static config', '主要靜態設定')}: ${topLine}`);
    }
    lines.push('');
  }

  lines.push(pick('## 6. 续跑指引', '## 6. Continuation Instructions', '## 6. 續跑指引'));
  lines.push(pick(
    '1. 先运行 `git status` 或快速查看涉及文件确认当前工作区真态，不要盲信旧上下文猜测。\n2. 聚焦上方「交接目的」继续推进；除非改动了对应代码，否则无需重复已通过的检查。',
    '1. Check `git status` and inspect touched files to confirm current workspace state before acting.\n2. Focus on the Handoff Goal above without re-running passing checks unless relevant files changed.',
    '1. 先執行 `git status` 或快速檢視涉及檔案確認目前工作區真態，切勿盲信舊上下文猜測。\n2. 聚焦上方「交接目的」繼續推進；除非改動了對應程式碼，否則無需重複已通過的檢查。',
  ));
  return lines.join('\n').trim() + '\n';
}
