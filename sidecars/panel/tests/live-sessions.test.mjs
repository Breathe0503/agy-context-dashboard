import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { extractLiveActivity, buildRunningSessions } from '../live-sessions.mjs';
import { validatedInput } from '../../../compat/runtime-ui.mjs';
import { PreferencesStore } from '../../../compat/preferences.mjs';

test('extractLiveActivity parses latest command, thinking, and update_steps checklist progress', () => {
  const steps = [
    {
      type: 'CORTEX_STEP_TYPE_PLANNER_RESPONSE',
      plannerResponse: {
        toolCalls: [
          {
            name: 'update_steps',
            argumentsJson: JSON.stringify({
              steps: [
                { title: 'Check branch', status: 'done' },
                { title: 'Verify live Bento v2', status: 'in_progress' },
                { title: 'Clean up', status: 'pending' },
              ],
            }),
          },
        ],
      },
    },
    {
      type: 'CORTEX_STEP_TYPE_RUN_COMMAND',
      runCommand: { commandLine: 'python3 -m pytest tests/test_live.py' },
    },
  ];
  const parsed = extractLiveActivity(steps);
  assert.equal(parsed.activity.kind, 'command');
  assert.match(parsed.activity.detail, /pytest/);
  assert.deepEqual(parsed.stepProgress, { done: 1, total: 3, current: 'Verify live Bento v2' });

  const thinking = extractLiveActivity([
    { type: 'CORTEX_STEP_TYPE_PLANNER_RESPONSE', plannerResponse: { thinking: 'Analyzing lock contention in worker' } },
  ]);
  assert.equal(thinking.activity.kind, 'thinking');
  assert.match(thinking.activity.detail, /lock contention/);
  assert.equal(thinking.stepProgress, null);
});

test('buildRunningSessions filters active roots, rolls up subagents, and merges cached metrics', () => {
  const now = Date.parse('2026-12-05T18:00:00.000Z');
  const summaries = [
    {
      id: '11111111-1111-1111-1111-111111111111',
      title: 'Main running task',
      createdAt: '2026-12-05T17:30:00.000Z',
      modifiedAt: '2026-12-05T17:59:50.000Z',
      status: 'CASCADE_RUN_STATUS_RUNNING',
      stepCount: 42,
      isSubagent: false,
      isSidecar: false,
      hideFromList: false,
    },
    {
      id: '22222222-2222-2222-2222-222222222222',
      title: 'Scout helper',
      status: 'CASCADE_RUN_STATUS_RUNNING',
      stepCount: 10,
      isSubagent: true,
      parentConversationId: '11111111-1111-1111-1111-111111111111',
      agentRole: 'worker',
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      title: 'Finished helper',
      status: 'CASCADE_RUN_STATUS_IDLE',
      stepCount: 8,
      isSubagent: true,
      parentConversationId: '11111111-1111-1111-1111-111111111111',
      agentRole: 'worker',
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      title: 'Completed root',
      status: 'CASCADE_RUN_STATUS_IDLE',
      stepCount: 12,
      isSubagent: false,
    },
  ];
  const sessions = new Map([
    ['11111111-1111-1111-1111-111111111111', { data: { latest: { tps: 74.14 }, context: { percent: 65.2 } } }],
  ]);
  const tailCache = new Map([
    ['11111111-1111-1111-1111-111111111111', { activity: { kind: 'command', detail: 'npm test' }, stepProgress: { done: 2, total: 3, current: 'Run tests' } }],
  ]);
  const list = buildRunningSessions({ summaries, sessions, tailCache, now });
  assert.equal(list.length, 1);
  assert.equal(list[0].title, 'Main running task');
  assert.equal(list[0].durationSec, 1800);
  assert.equal(list[0].tps, 74.1);
  assert.equal(list[0].contextPercent, 65);
  assert.equal(list[0].subagentTotal, 2);
  assert.equal(list[0].subagentRunning, 1);
  assert.equal(list[0].subagents.length, 2);
  assert.equal(list[0].activity.kind, 'command');
  assert.equal(list[0].stepProgress.current, 'Run tests');
});

test('runtime bridge passes includeLiveSessions explicitly and inline widget exposes live popover & dual jump', async () => {
  assert.equal(validatedInput({ conversationId: null, includeLiveSessions: true }).includeLiveSessions, true);
  assert.equal(validatedInput({ conversationId: null }).includeLiveSessions, undefined);

  const widgetSrc = await readFile(new URL('../../../compat/inline-widget.cjs', import.meta.url), 'utf8');
  assert.ok(widgetSrc.includes('id="live-sessions-chip"') && widgetSrc.includes('id="live-card"'));
  assert.ok(widgetSrc.includes('id="live-pin-btn"') && widgetSrc.includes('function navigateToConversation(') && widgetSrc.includes('function openSessionDetail('));
  assert.ok(widgetSrc.includes('data-i18n="liveSessionsHideBtn"') && widgetSrc.includes("focusSetting:'liveSessions'"));
  assert.ok(widgetSrc.includes("pillStyleTip.id='pill-style-tip'") && widgetSrc.includes('id="pill-style-tip-btn"') && widgetSrc.includes("focusSetting:'barVisualStyle'") && widgetSrc.includes("null,'barVisualStyle'"));

  const hostSettingsSrc = await readFile(new URL('../../../compat/host-settings.cjs', import.meta.url), 'utf8');
  assert.ok(hostSettingsSrc.includes('openDashboardForConversation(') && hostSettingsSrc.includes('ag-pulse-inspect-conversation'));
  assert.ok(hostSettingsSrc.includes('data-live-sessions-choice'));

  const panelCss = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
  assert.ok(panelCss.includes('.composition-legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'));
});

test('PreferencesStore persists liveSessions and quotaForecast boolean toggles independently', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'ag-pulse-live-pref-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const store = new PreferencesStore({ file: join(dir, 'preferences.json') });
  assert.equal((await store.get()).liveSessions, undefined);
  assert.equal((await store.get()).quotaForecast, undefined);
  await store.set({ liveSessions: false, quotaForecast: true });
  let saved = await store.get();
  assert.equal(saved.liveSessions, false);
  assert.equal(saved.quotaForecast, true);
  await store.set({ liveSessions: true, quotaForecast: false });
  saved = await store.get();
  assert.equal(saved.liveSessions, true);
  assert.equal(saved.quotaForecast, false);
  await assert.rejects(store.set({ liveSessions: 'off' }));
  await assert.rejects(store.set({ quotaForecast: 'on' }));
});
